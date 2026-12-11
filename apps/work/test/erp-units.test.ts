// Unit of measure conversions (batch B2; src/worker/erp/units.ts): a product stocked in each and bought by the box
// comes into stock as each at the box price divided by the box's size, open orders count in each, the size of a unit used
// by an open order cannot change, and a return to the supplier is priced per each.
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
const obj = (co: string, object: string, path = '') => erp(co, `/x/o/${object}${path}`);

async function team(label: string) {
  const owner = await signup(`${label} Owner`);
  const res = await owner.req('POST', '/api/company/companies', { kind: 'business', name: `${label} Group`, legalName: '', abn: newAbn(), acn: '', email: uniqueEmail('accounts'), phone: '(02) 9876 5432', addressLine1: '12 Example Street', addressLine2: '', suburb: 'Sydney', state: 'NSW', postcode: '2000', website: '' });
  const data = (await res.json()) as any;
  if (res.status !== 201) throw new Error(`create company ${res.status}: ${JSON.stringify(data)}`);
  const co = data.company.id as string;
  const people = {} as Record<'buyer' | 'manager' | 'controller' | 'operator' | 'viewer', Client>;
  for (const [key, role] of [['buyer', 'buyer'], ['manager', 'procurement_manager'], ['controller', 'finance_controller'], ['operator', 'warehouse_manager'], ['viewer', null]] as const) {
    const p = await signup(`${label} ${key}`);
    const inv = await owner.json('POST', `/api/company/c/${co}/invitations`, { email: p.email, role: 'member', tasksRole: 'member', crmRole: null, finRole: null });
    await p.json('POST', `/api/company/invitations/${decodeURIComponent(inv.url.split('/join/')[1])}/accept`, {});
    if (role) await owner.json('PUT', erp(co, `/roles/${p.userId}`), { roles: [role] });
    people[key] = p;
  }
  return { owner, co, ...people };
}

describe('units of measure', () => {
  it('receives a box as twelve each at a twelfth of its price', async () => {
    const t = await team('Um');
    await t.owner.json('PUT', erp(t.co, '/erp-settings'), { poApprovalLimitCents: 10_000_000, adjustmentApprovalCents: 10_000_000 });
    const wh = await t.operator.json('POST', erp(t.co, '/warehouses'), { code: 'MAIN', name: 'Main store' });
    const store = await t.operator.json('POST', erp(t.co, '/locations'), { warehouseId: wh.id, code: 'S', name: 'Store', level: 'store' });
    const s = await t.buyer.json('POST', erp(t.co, '/suppliers'), { legalName: 'Box Supplies', paymentTermsDays: 30 });
    await t.manager.json('POST', erp(t.co, `/suppliers/${s.id}/status`), { status: 'approved' });
    const bolt = await t.owner.json('POST', erp(t.co, '/products'), { name: 'Bolt', type: 'purchased_item', uom: 'each' });

    // who may set units, and what is refused
    expect((await t.buyer.req('PUT', erp(t.co, `/products/${bolt.id}/units`), { units: [{ uom: 'box', factor: 12 }] })).status).toBe(403);
    expect((await t.operator.req('PUT', erp(t.co, `/products/${bolt.id}/units`), { units: [{ uom: 'each', factor: 2 }] })).status).toBe(400);
    expect((await t.operator.req('PUT', erp(t.co, `/products/${bolt.id}/units`), { units: [{ uom: 'box', factor: 12 }, { uom: 'Box', factor: 10 }] })).status).toBe(400);
    await t.operator.json('PUT', erp(t.co, `/products/${bolt.id}/units`), { units: [{ uom: 'box', factor: 12 }] });
    expect((await t.viewer.json('GET', erp(t.co, `/products/${bolt.id}/units`))).units).toEqual([{ uom: 'box', factor: 12 }]);

    const po = await t.buyer.json('POST', erp(t.co, '/purchase-orders'), { supplierId: s.id, lines: [{ productId: bolt.id, quantity: 2, uom: 'box', unitPriceCents: 6_000 }] });
    await t.buyer.json('POST', erp(t.co, `/purchase-orders/${po.id}/submit`), {});
    const pov = await t.buyer.json('GET', erp(t.co, `/purchase-orders/${po.id}`));
    expect(pov.lines[0]).toMatchObject({ uom: 'box', stockFactor: 12 });
    // on order in each
    expect((await t.viewer.json('GET', erp(t.co, `/products/${bolt.id}/stock`))).totals.onOrder).toBe(24);
    // the box's size cannot change while the order is open
    expect((await t.operator.req('PUT', erp(t.co, `/products/${bolt.id}/units`), { units: [{ uom: 'box', factor: 10 }] })).status).toBe(409);

    await t.operator.json('POST', erp(t.co, `/purchase-orders/${po.id}/receipts`), { lines: [{ poLineId: pov.lines[0].id, received: 2, locationId: store.id }] });
    expect((await t.viewer.json('GET', erp(t.co, `/products/${bolt.id}/stock`))).totals).toMatchObject({ onHand: 24, onOrder: 0, valueCents: 12_000 });

    // a return is counted and priced in each
    expect((await t.buyer.req('POST', obj(t.co, 'pr_return'), { data: { purchaseOrder: po.id, reason: 'damaged' }, lines: [{ product: bolt.id, quantity: 25 }] })).status).toBe(400);
    const r = (await t.buyer.json('POST', obj(t.co, 'pr_return'), { data: { purchaseOrder: po.id, reason: 'damaged' }, lines: [{ product: bolt.id, quantity: 6 }] })).record;
    expect(r.data).toMatchObject({ creditValue: 3_000 });
  });
});
