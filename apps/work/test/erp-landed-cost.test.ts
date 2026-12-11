// Landed cost (batch B2; src/worker/erp/landed-cost.ts, StockOps.addValue): charges on a purchase order are shared
// over the products received on it, by value or quantity, in whole cents that add up; applying them, by someone who did
// not make the record, adds the share of goods still held to their stock value in one value-only movement, and leaves
// out the share of goods already issued.
import { describe, expect, it } from 'vitest';
import { signup, uniqueEmail, type Client } from './helpers';
import { abnValid } from '../src/worker/company/verify';
import { shareCents } from '../src/worker/erp/landed-cost';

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

describe('landed cost: sharing', () => {
  it('shares whole cents in proportion and keeps the total', () => {
    expect(shareCents(2_500, [10_000, 15_000])).toEqual([1_000, 1_500]);
    expect(shareCents(100, [1, 1, 1])).toEqual([34, 33, 33]);
    expect(shareCents(100, [0, 0])).toEqual([0, 0]);
    expect(shareCents(7, [1, 2, 4]).reduce((n, v) => n + v, 0)).toBe(7);
  });
});

describe('landed cost in the ERP', () => {
  it('adds freight to the stock value of goods still held, applied by someone else', async () => {
    const t = await team('Lc');
    await t.owner.json('PUT', erp(t.co, '/erp-settings'), { poApprovalLimitCents: 10_000_000, adjustmentApprovalCents: 10_000_000 });
    const wh = await t.operator.json('POST', erp(t.co, '/warehouses'), { code: 'MAIN', name: 'Main store' });
    const bin = await t.operator.json('POST', erp(t.co, '/locations'), { warehouseId: wh.id, code: 'S', name: 'Store', level: 'store' });
    const s = await t.buyer.json('POST', erp(t.co, '/suppliers'), { legalName: 'Import Parts', paymentTermsDays: 30 });
    await t.manager.json('POST', erp(t.co, `/suppliers/${s.id}/status`), { status: 'approved' });
    const a = await t.owner.json('POST', erp(t.co, '/products'), { name: 'Valve', type: 'purchased_item' });
    const b = await t.owner.json('POST', erp(t.co, '/products'), { name: 'Gasket', type: 'purchased_item' });
    const po = await t.buyer.json('POST', erp(t.co, '/purchase-orders'), { supplierId: s.id, lines: [{ productId: a.id, quantity: 10, unitPriceCents: 1_000 }, { productId: b.id, quantity: 30, unitPriceCents: 500 }] });
    await t.buyer.json('POST', erp(t.co, `/purchase-orders/${po.id}/submit`), {});
    const pov = await t.buyer.json('GET', erp(t.co, `/purchase-orders/${po.id}`));
    await t.operator.json('POST', erp(t.co, `/purchase-orders/${po.id}/receipts`), { lines: pov.lines.map((l: any) => ({ poLineId: l.id, received: l.quantity, locationId: bin.id })) });
    // half the valves are used before the freight bill arrives
    await t.operator.json('POST', erp(t.co, '/adjustments'), { productId: a.id, locationId: bin.id, quantity: -5, reason: 'Used on site' });

    // the viewer does not make one; a charge needs an amount
    expect((await t.viewer.req('POST', obj(t.co, 'lc_voucher'), { data: { purchaseOrder: po.id }, lines: [{ kind: 'freight', description: 'Sea freight', amount: 2_500 }] })).status).toBe(403);
    expect((await t.buyer.req('POST', obj(t.co, 'lc_voucher'), { data: { purchaseOrder: po.id }, lines: [{ kind: 'freight', description: 'Sea freight', amount: 0 }] })).status).toBe(400);
    const v = (await t.buyer.json('POST', obj(t.co, 'lc_voucher'), { data: { purchaseOrder: po.id, method: 'value', reference: 'FRT-881' }, lines: [{ kind: 'freight', description: 'Sea freight', chargedBy: 'Harbour Freight', amount: 2_500 }] })).record;
    // shared by value: valves 1,000 (half still held: 500 to stock), gaskets 1,500
    expect(v.data).toMatchObject({ totalCharges: 2_500, addedToStock: 2_000, alreadyIssued: 500 });
    const preview = await t.buyer.json('POST', obj(t.co, 'lc_voucher', `/${v.id}/action/preview`), {});
    expect(preview.result.map((r: any) => [r.share, r.toStock, r.alreadyIssued])).toEqual([
      [1_500, 1_500, 0],
      [1_000, 500, 500],
    ]);

    // the person who made it does not apply it; a finance controller does
    expect((await t.buyer.req('POST', obj(t.co, 'lc_voucher', `/${v.id}/step/apply`), {})).status).toBeGreaterThanOrEqual(400);
    const valveBefore = (await t.viewer.json('GET', erp(t.co, `/products/${a.id}/stock`))).totals;
    expect(valveBefore).toMatchObject({ onHand: 5, valueCents: 5_000 });
    await t.controller.json('POST', obj(t.co, 'lc_voucher', `/${v.id}/step/apply`), {});
    expect((await t.viewer.json('GET', erp(t.co, `/products/${a.id}/stock`))).totals).toMatchObject({ onHand: 5, valueCents: 5_500 });
    expect((await t.viewer.json('GET', erp(t.co, `/products/${b.id}/stock`))).totals).toMatchObject({ onHand: 30, valueCents: 16_500 });
    // applied once: it cannot be applied again or changed
    expect((await t.controller.req('POST', obj(t.co, 'lc_voucher', `/${v.id}/step/apply`), {})).status).toBe(409);
    expect((await t.buyer.req('PATCH', obj(t.co, 'lc_voucher', `/${v.id}`), { data: { reference: 'x' } })).status).toBe(409);
  });
});
