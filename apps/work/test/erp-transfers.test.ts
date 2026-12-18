// Transfer orders between sites (batch B2; defs/purchasing.ts tr_order, src/worker/erp/transfers.ts): approved by someone
// other than the maker, shipped once into the receiving warehouse's in-transit location (still in stock at its value,
// reserved for the order, never available), received in parts by the putaway rules or into a chosen location, and goods
// lost on the road written off by a warehouse manager who did not ship them.
import { describe, expect, it } from 'vitest';
import { signup, uniqueEmail, type Client } from './helpers';
import { abnValid } from '../src/worker/company/verify';

function newAbn(): string {
  for (;;) {
    const n = String(10 + Math.floor(Math.random() * 89)) + String(Math.floor(Math.random() * 1e9)).padStart(9, '0');
    if (abnValid(n)) return n;
  }
}

const erp = (co: string, path = '') => `/api/erp/c/${co}${path}`;
const obj = (co: string, path = '') => erp(co, `/x/o/tr_order${path}`);

async function team(label: string) {
  const owner = await signup(`${label} Owner`);
  const res = await owner.req('POST', '/api/company/companies', { kind: 'business', name: `${label} Group`, legalName: '', abn: newAbn(), acn: '', email: uniqueEmail('accounts'), phone: '(02) 9876 5432', addressLine1: '12 Example Street', addressLine2: '', suburb: 'Sydney', state: 'NSW', postcode: '2000', website: '' });
  const data = (await res.json()) as any;
  if (res.status !== 201) throw new Error(`create company ${res.status}: ${JSON.stringify(data)}`);
  const co = data.company.id as string;
  const people = {} as Record<'manager' | 'manager2' | 'operator' | 'viewer', Client>;
  for (const [key, role] of [['manager', 'warehouse_manager'], ['manager2', 'warehouse_manager'], ['operator', 'warehouse_operator'], ['viewer', null]] as const) {
    const p = await signup(`${label} ${key}`);
    const inv = await owner.json('POST', `/api/company/c/${co}/invitations`, { email: p.email, role: 'member', tasksRole: 'member', crmRole: null, finRole: null });
    await p.json('POST', `/api/company/invitations/${decodeURIComponent(inv.url.split('/join/')[1])}/accept`, {});
    if (role) await owner.json('PUT', erp(co, `/roles/${p.userId}`), { roles: [role] });
    people[key] = p;
  }
  await owner.json('PUT', erp(co, '/erp-settings'), { adjustmentApprovalCents: 100_000_000 });
  const main = await owner.json('POST', erp(co, '/warehouses'), { code: 'MAIN', name: 'Main store' });
  const west = await owner.json('POST', erp(co, '/warehouses'), { code: 'WEST', name: 'West site' });
  const loc = (warehouseId: string, code: string, extra: Record<string, unknown> = {}) => owner.json('POST', erp(co, '/locations'), { warehouseId, code, name: code, level: 'bin', ...extra });
  const m1 = await loc(main.id, 'M1');
  const m2 = await loc(main.id, 'M2');
  const mq = await loc(main.id, 'MQ', { kind: 'quarantine' });
  const w1 = await loc(west.id, 'W1');
  const w2 = await loc(west.id, 'W2');
  const product = (name: string) => owner.json('POST', erp(co, '/products'), { name, type: 'purchased_item', standardCostCents: 200 });
  const stockIn = (productId: string, locationId: string, quantity: number) => owner.json('POST', erp(co, '/adjustments'), { productId, locationId, quantity, unitCostCents: 200, reason: 'Opening stock' });
  const stock = async (productId: string) => owner.json('GET', erp(co, `/products/${productId}/stock`));
  return { owner, co, ...people, main, west, m1, m2, mq, w1, w2, product, stockIn, stock };
}

const at = (s: any, code: string) => s.rows.filter((r: any) => r.locationCode === code).reduce((n: number, r: any) => n + r.onHand, 0);

describe('transfer orders between sites', () => {
  it('approves, ships once into transit, receives in parts and closes', async () => {
    const t = await team('Trf');
    const bolt = await t.product('Bolt');
    const nut = await t.product('Nut');
    await t.stockIn(bolt.id, t.m1.id, 6);
    await t.stockIn(bolt.id, t.m2.id, 10);
    await t.stockIn(bolt.id, t.mq.id, 50);
    await t.stockIn(nut.id, t.m1.id, 4);

    // the same warehouse twice, a service, a location in the other warehouse and quarantine are refused
    expect((await t.operator.req('POST', obj(t.co), { data: { fromWarehouse: t.main.id, toWarehouse: t.main.id }, lines: [{ product: bolt.id, quantity: 1 }] })).status).toBe(400);
    expect((await t.operator.req('POST', obj(t.co), { data: { fromWarehouse: t.main.id, toWarehouse: t.west.id }, lines: [{ product: bolt.id, quantity: 1, fromLocation: t.w1.id }] })).status).toBe(400);
    expect((await t.operator.req('POST', obj(t.co), { data: { fromWarehouse: t.main.id, toWarehouse: t.west.id }, lines: [{ product: bolt.id, quantity: 1, fromLocation: t.mq.id }] })).status).toBe(400);
    expect((await t.viewer.req('POST', obj(t.co), { data: { fromWarehouse: t.main.id, toWarehouse: t.west.id }, lines: [{ product: bolt.id, quantity: 1 }] })).status).toBe(403);

    const made = (await t.operator.json('POST', obj(t.co), { data: { fromWarehouse: t.main.id, toWarehouse: t.west.id, reason: 'replenish' }, lines: [{ product: bolt.id, quantity: 12 }, { product: nut.id, quantity: 4, fromLocation: t.m1.id }] })).record;
    expect(made.number.startsWith('TRF-')).toBe(true);
    expect(made.data).toMatchObject({ summary: 'MAIN to WEST: 2 lines', totalQty: 16, shippedQty: 0 });

    // not shipped before approval; the maker does not approve; a warehouse manager does
    expect((await t.operator.req('POST', obj(t.co, `/${made.id}/action/ship`), {})).status).toBeGreaterThanOrEqual(400);
    expect((await t.operator.req('POST', obj(t.co, `/${made.id}/step/approve`), {})).status).toBe(403);
    await t.manager.json('POST', obj(t.co, `/${made.id}/step/approve`), {});

    // shipped once: most available first (M2 holds 10, then M1), never quarantine; value unchanged
    const before = await t.stock(bolt.id);
    const shipped = await t.operator.json('POST', obj(t.co, `/${made.id}/action/ship`), {});
    expect(shipped.detail.record.status).toBe('in_transit');
    expect(shipped.detail.record.data).toMatchObject({ shippedQty: 16, receivedQty: 0, inTransitQty: 16 });
    expect((await t.operator.req('POST', obj(t.co, `/${made.id}/action/ship`), {})).status).toBeGreaterThanOrEqual(400);
    const moving = await t.stock(bolt.id);
    expect(at(moving, 'M2')).toBe(0);
    expect(at(moving, 'M1')).toBe(4);
    expect(at(moving, 'TRANSIT')).toBe(12);
    // still on hand at its value, but not available: reserved for the order
    expect(moving.totals.onHand).toBe(before.totals.onHand);
    expect(moving.totals.valueCents).toBe(before.totals.valueCents);
    expect(moving.totals.available).toBe(before.totals.available - 12);

    // goods in transit cannot be released, moved or adjusted outside the order
    const res = (await t.owner.json('GET', erp(t.co, '/reservations'))).reservations.find((r: any) => r.heldBy?.kind === 'transfer_order');
    expect(res.heldBy.number).toBe(made.number);
    expect((await t.operator.req('POST', erp(t.co, `/reservations/${res.id}/release`), {})).status).toBe(409);
    const transitId = moving.rows.find((r: any) => r.locationCode === 'TRANSIT').locationId;
    expect((await t.operator.req('POST', erp(t.co, '/stock/transfer'), { productId: bolt.id, locationId: transitId, toLocationId: t.w1.id, quantity: 1 })).status).toBe(409);
    expect((await t.operator.req('POST', erp(t.co, '/stock/transfer'), { productId: bolt.id, locationId: t.m1.id, toLocationId: transitId, quantity: 1 })).status).toBe(409);
    expect((await t.operator.req('POST', erp(t.co, '/adjustments'), { productId: bolt.id, locationId: transitId, quantity: 1, reason: 'x' })).status).toBe(409);
    // the in-transit location is never offered as a reference
    expect((await t.operator.json('GET', erp(t.co, '/x/lookup/location?q=TRANSIT'))).options).toEqual([]);

    // a quantity needs its product when several are on the road; never more than is in transit
    expect((await t.operator.req('POST', obj(t.co, `/${made.id}/action/receive`), { input: { quantity: 2 } })).status).toBe(400);
    expect((await t.operator.req('POST', obj(t.co, `/${made.id}/action/receive`), { input: { product: bolt.id, quantity: 13 } })).status).toBe(400);
    expect((await t.operator.req('POST', obj(t.co, `/${made.id}/action/receive`), { input: { product: bolt.id, quantity: 2, location: t.m1.id } })).status).toBe(400);

    // part of it into a chosen location
    const part = await t.operator.json('POST', obj(t.co, `/${made.id}/action/receive`), { input: { product: bolt.id, quantity: 5, location: t.w2.id } });
    expect(part.detail.record.status).toBe('in_transit');
    expect(part.detail.record.data).toMatchObject({ receivedQty: 5, inTransitQty: 11 });
    expect(at(await t.stock(bolt.id), 'W2')).toBe(5);

    // the list of what is in transit
    const list = await t.viewer.req('POST', obj(t.co, `/${made.id}/action/in_transit`), {});
    expect(list.status).toBe(403);
    const shown = await t.manager.json('POST', obj(t.co, `/${made.id}/action/in_transit`), {});
    expect(shown.result.reduce((n: number, r: any) => n + r.inTransitQty, 0)).toBe(11);

    // the rest by the putaway rules: W1 is the bolt's default location there
    await t.owner.json('PUT', erp(t.co, `/products/${bolt.id}/stock-settings`), { defaultLocationId: t.w1.id });
    await t.owner.json('PUT', erp(t.co, `/products/${nut.id}/stock-settings`), { defaultLocationId: t.w1.id });
    const rest = await t.operator.json('POST', obj(t.co, `/${made.id}/action/receive`), {});
    expect(rest.detail.record.status).toBe('received');
    expect(rest.detail.record.data).toMatchObject({ shippedQty: 16, receivedQty: 16, inTransitQty: 0 });
    const done = await t.stock(bolt.id);
    expect(at(done, 'W1')).toBe(7);
    expect(at(done, 'TRANSIT')).toBe(0);
    expect(done.totals.onHand).toBe(before.totals.onHand);
    expect(done.totals.available).toBe(before.totals.available);
    expect(done.totals.valueCents).toBe(before.totals.valueCents);
    expect((await t.operator.req('POST', obj(t.co, `/${made.id}/action/receive`), {})).status).toBeGreaterThanOrEqual(400);
  });

  it('refuses to ship more than is available, and writes off goods lost on the road', async () => {
    const t = await team('Trl');
    const pump = await t.product('Pump');
    await t.stockIn(pump.id, t.m1.id, 3);
    const short = (await t.operator.json('POST', obj(t.co), { data: { fromWarehouse: t.main.id, toWarehouse: t.west.id }, lines: [{ product: pump.id, quantity: 5 }] })).record;
    await t.manager.json('POST', obj(t.co, `/${short.id}/step/approve`), {});
    const refused = await t.operator.req('POST', obj(t.co, `/${short.id}/action/ship`), {});
    expect(refused.status).toBe(409);
    expect(((await refused.json()) as any).error).toContain('only 3');
    expect(at(await t.stock(pump.id), 'M1')).toBe(3);

    const order = (await t.operator.json('POST', obj(t.co), { data: { fromWarehouse: t.main.id, toWarehouse: t.west.id }, lines: [{ product: pump.id, quantity: 3 }] })).record;
    await t.manager.json('POST', obj(t.co, `/${order.id}/step/approve`), {});
    // the manager who ships it does not write it off
    await t.manager.json('POST', obj(t.co, `/${order.id}/action/ship`), {});
    const before = await t.stock(pump.id);
    expect((await t.operator.req('POST', obj(t.co, `/${order.id}/action/write_off`), { input: { product: pump.id, quantity: 1, reason: 'Fell off the truck' } })).status).toBe(403);
    expect((await t.manager.req('POST', obj(t.co, `/${order.id}/action/write_off`), { input: { product: pump.id, quantity: 1, reason: 'Fell off the truck' } })).status).toBe(403);
    expect((await t.manager2.req('POST', obj(t.co, `/${order.id}/action/write_off`), { input: { product: pump.id, quantity: 1 } })).status).toBe(400);
    const off = await t.manager2.json('POST', obj(t.co, `/${order.id}/action/write_off`), { input: { product: pump.id, quantity: 1, reason: 'Fell off the truck' } });
    expect(off.detail.record.data).toMatchObject({ writtenOffQty: 1, inTransitQty: 2 });
    const after = await t.stock(pump.id);
    expect(after.totals.onHand).toBe(before.totals.onHand - 1);
    expect(after.totals.valueCents).toBe(before.totals.valueCents - 200);
    const got = await t.operator.json('POST', obj(t.co, `/${order.id}/action/receive`), { input: { location: t.w1.id } });
    expect(got.detail.record.status).toBe('received');
    expect(at(await t.stock(pump.id), 'W1')).toBe(2);
  });

  it('keeps transfer orders inside the company', async () => {
    const t = await team('Trw');
    const outsider = await signup('Trw Outsider');
    expect((await outsider.req('GET', obj(t.co))).status).toBe(404);
    const other = await team('Trx');
    // a warehouse of another company is not a choice
    expect((await t.operator.req('POST', obj(t.co), { data: { fromWarehouse: t.main.id, toWarehouse: other.west.id }, lines: [] })).status).toBe(400);
  });
});
