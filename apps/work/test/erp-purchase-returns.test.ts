// Purchase returns (batch B2; defs/purchasing.ts pr_return, hooks.ts, actions.ts ship and debit_note): goods sent back
// from a purchase order are approved by someone else, priced at the order's price, limited to what was received and not
// returned yet, taken out of stock once, given a debit note PDF under Files, and closed with the supplier's credit number.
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

describe('purchase returns in the ERP', () => {
  it('approves, sends back once, makes the debit note and records the credit', async () => {
    const t = await team('Pr');
    await t.owner.json('PUT', erp(t.co, '/erp-settings'), { poApprovalLimitCents: 10_000_000, adjustmentApprovalCents: 10_000_000 });
    const wh = await t.operator.json('POST', erp(t.co, '/warehouses'), { code: 'MAIN', name: 'Main store' });
    const store = await t.operator.json('POST', erp(t.co, '/locations'), { warehouseId: wh.id, code: 'S', name: 'Store', level: 'store' });
    const s = await t.buyer.json('POST', erp(t.co, '/suppliers'), { legalName: 'Return Parts', paymentTermsDays: 30 });
    await t.manager.json('POST', erp(t.co, `/suppliers/${s.id}/status`), { status: 'approved' });
    const a = await t.owner.json('POST', erp(t.co, '/products'), { name: 'Valve', type: 'purchased_item' });
    const other = await t.owner.json('POST', erp(t.co, '/products'), { name: 'Hose', type: 'purchased_item' });
    const po = await t.buyer.json('POST', erp(t.co, '/purchase-orders'), { supplierId: s.id, lines: [{ productId: a.id, quantity: 10, unitPriceCents: 1_000 }] });
    await t.buyer.json('POST', erp(t.co, `/purchase-orders/${po.id}/submit`), {});
    const pov = await t.buyer.json('GET', erp(t.co, `/purchase-orders/${po.id}`));
    await t.operator.json('POST', erp(t.co, `/purchase-orders/${po.id}/receipts`), { lines: [{ poLineId: pov.lines[0].id, received: 10, locationId: store.id }] });

    // only what was received, only products on the order
    expect((await t.buyer.req('POST', obj(t.co, 'pr_return'), { data: { purchaseOrder: po.id, reason: 'damaged' }, lines: [{ product: a.id, quantity: 11 }] })).status).toBe(400);
    expect((await t.buyer.req('POST', obj(t.co, 'pr_return'), { data: { purchaseOrder: po.id, reason: 'damaged' }, lines: [{ product: other.id, quantity: 1 }] })).status).toBe(400);
    expect((await t.viewer.req('POST', obj(t.co, 'pr_return'), { data: { purchaseOrder: po.id, reason: 'damaged' }, lines: [{ product: a.id, quantity: 3 }] })).status).toBe(403);
    const r = (await t.buyer.json('POST', obj(t.co, 'pr_return'), { data: { purchaseOrder: po.id, reason: 'damaged', supplierAuthority: 'RA-55' }, lines: [{ product: a.id, quantity: 3 }] })).record;
    expect(r.data).toMatchObject({ creditValue: 3_000 });
    // a second return cannot take more than the 7 left
    expect((await t.buyer.req('POST', obj(t.co, 'pr_return'), { data: { purchaseOrder: po.id, reason: 'excess' }, lines: [{ product: a.id, quantity: 8 }] })).status).toBe(400);

    // not sent before approval; the maker does not approve
    expect((await t.operator.req('POST', obj(t.co, 'pr_return', `/${r.id}/action/ship`), {})).status).toBeGreaterThanOrEqual(400);
    expect((await t.buyer.req('POST', obj(t.co, 'pr_return', `/${r.id}/step/approve`), {})).status).toBeGreaterThanOrEqual(400);
    await t.manager.json('POST', obj(t.co, 'pr_return', `/${r.id}/step/approve`), {});
    // a buyer does not move stock; the warehouse sends it back, once
    expect((await t.buyer.req('POST', obj(t.co, 'pr_return', `/${r.id}/action/ship`), {})).status).toBe(403);
    await t.operator.json('POST', obj(t.co, 'pr_return', `/${r.id}/action/ship`), {});
    expect((await t.viewer.json('GET', erp(t.co, `/products/${a.id}/stock`))).totals).toMatchObject({ onHand: 7, valueCents: 7_000 });
    expect((await t.operator.req('POST', obj(t.co, 'pr_return', `/${r.id}/action/ship`), {})).status).toBeGreaterThanOrEqual(400);
    expect((await t.viewer.json('GET', erp(t.co, `/products/${a.id}/stock`))).totals.onHand).toBe(7);

    // the debit note is a PDF under Files
    const dn = await t.buyer.json('POST', obj(t.co, 'pr_return', `/${r.id}/action/debit_note`), {});
    const file = await t.buyer.req('GET', erp(t.co, `/x/files/${dn.result.fileId}`));
    expect(file.status).toBe(200);
    expect(file.headers.get('Content-Type')).toBe('application/pdf');

    // closed with the supplier's credit note number
    expect((await t.buyer.req('POST', obj(t.co, 'pr_return', `/${r.id}/step/credit`), {})).status).toBe(400);
    const got = await t.buyer.json('GET', obj(t.co, 'pr_return', `/${r.id}`));
    await t.buyer.json('PATCH', obj(t.co, 'pr_return', `/${r.id}`), { data: { supplierCredit: 'CN-9012' }, version: got.record.version });
    await t.buyer.json('POST', obj(t.co, 'pr_return', `/${r.id}/step/credit`), {});
    expect((await t.viewer.json('GET', obj(t.co, 'pr_return', `/${r.id}`))).record.status).toBe('credited');
  });
});
