// Purchase contracts and blanket purchase orders (batch B2; src/shared/erp-objects/defs/purchasing.ts,
// src/worker/erp/contracts-po.ts): a contract is activated by someone else; releases are real purchase orders at the
// agreed price that name the contract; released and remaining quantities come from those orders; releases beyond the
// agreed quantity, outside the dates, at another price or over the value limit are refused, at release and on submit.
import { describe, expect, it } from 'vitest';
import { signup, uniqueEmail, type Client } from './helpers';
import { abnValid } from '../src/worker/company/verify';
import { releaseRefusal, type Contract } from '../src/worker/erp/contracts-po';

function newAbn(): string {
  for (;;) {
    const n = String(10 + Math.floor(Math.random() * 89)) + String(Math.floor(Math.random() * 1e9)).padStart(9, '0');
    if (abnValid(n)) return n;
  }
}

const erp = (co: string, path = '') => `/api/erp/c/${co}${path}`;
const obj = (co: string, object: string, path = '') => erp(co, `/x/o/${object}${path}`);
const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);

async function team(label: string) {
  const owner = await signup(`${label} Owner`);
  const res = await owner.req('POST', '/api/company/companies', { kind: 'business', name: `${label} Group`, legalName: '', abn: newAbn(), acn: '', email: uniqueEmail('accounts'), phone: '(02) 9876 5432', addressLine1: '12 Example Street', addressLine2: '', suburb: 'Sydney', state: 'NSW', postcode: '2000', website: '' });
  const data = (await res.json()) as any;
  if (res.status !== 201) throw new Error(`create company ${res.status}: ${JSON.stringify(data)}`);
  const co = data.company.id as string;
  const people = {} as Record<'buyer' | 'manager' | 'viewer', Client>;
  for (const [key, role] of [['buyer', 'buyer'], ['manager', 'procurement_manager'], ['viewer', null]] as const) {
    const p = await signup(`${label} ${key}`);
    const inv = await owner.json('POST', `/api/company/c/${co}/invitations`, { email: p.email, role: 'member', tasksRole: 'member', crmRole: null, finRole: null });
    await p.json('POST', `/api/company/invitations/${decodeURIComponent(inv.url.split('/join/')[1])}/accept`, {});
    if (role) await owner.json('PUT', erp(co, `/roles/${p.userId}`), { roles: [role] });
    people[key] = p;
  }
  return { owner, co, ...people };
}

describe('purchase contracts: the release rule', () => {
  const k: Contract = { id: 'k', number: 'PCT-00001', status: 'active', supplier: 's', kind: 'blanket', currency: 'AUD', validFrom: '2026-01-01', validTo: '2026-12-31', valueCap: 100_000, lines: [{ product: 'p', agreedQty: 100, unitPrice: 500 }] };
  const none = { qty: new Map<string, number>(), value: 0, orders: 0 };
  const po = { supplierId: 's', orderDate: '2026-06-01', currency: 'AUD' };
  const line = (quantity: number, unitPriceCents = 500) => [{ productId: 'p', quantity, unitPriceCents, net: quantity * unitPriceCents }];
  it('keeps releases inside the agreement', () => {
    expect(releaseRefusal(k, none, po, line(100))).toBeNull();
    expect(releaseRefusal(k, { ...none, qty: new Map([['p', 60]]) }, po, line(50))).toMatch(/Only 40/);
    expect(releaseRefusal(k, none, po, line(10, 600))).toMatch(/agreed 5.00/);
    expect(releaseRefusal(k, none, { ...po, orderDate: '2027-01-02' }, line(1))).toMatch(/outside/);
    expect(releaseRefusal(k, none, { ...po, supplierId: 'x' }, line(1))).toMatch(/another supplier/);
    expect(releaseRefusal(k, none, { ...po, currency: 'USD' }, line(1))).toMatch(/in AUD/);
    expect(releaseRefusal({ ...k, status: 'draft' }, none, po, line(1))).toMatch(/not active/);
    expect(releaseRefusal({ ...k, valueCap: 1_000 }, none, po, line(3))).toMatch(/allows 10.00/);
    // a price agreement has no quantity to run out of
    expect(releaseRefusal({ ...k, kind: 'price', valueCap: null }, { ...none, qty: new Map([['p', 1_000]]) }, po, line(500))).toBeNull();
  });
});

describe('purchase contracts in the ERP', () => {
  it('activates by someone else, releases purchase orders at the agreed price and counts what remains', async () => {
    const t = await team('Pk');
    const s = await t.buyer.json('POST', erp(t.co, '/suppliers'), { legalName: 'Contract Steel', paymentTermsDays: 30 });
    await t.manager.json('POST', erp(t.co, `/suppliers/${s.id}/status`), { status: 'approved' });
    const rod = await t.owner.json('POST', erp(t.co, '/products'), { name: 'Steel rod', type: 'purchased_item' });
    const plate = await t.owner.json('POST', erp(t.co, '/products'), { name: 'Steel plate', type: 'purchased_item' });

    // a blanket order needs a quantity for each product; the viewer cannot make one
    const data = { supplier: s.id, kind: 'blanket', validFrom: day(-1), validTo: day(200), valueCap: 2_000_000 };
    expect((await t.buyer.req('POST', obj(t.co, 'pc_contract'), { data, lines: [{ product: rod.id, unitPrice: 1_000 }] })).status).toBe(400);
    expect((await t.viewer.req('POST', obj(t.co, 'pc_contract'), { data, lines: [{ product: rod.id, agreedQty: 100, unitPrice: 1_000 }] })).status).toBe(403);
    const k = (await t.buyer.json('POST', obj(t.co, 'pc_contract'), { data, lines: [{ product: rod.id, agreedQty: 100, unitPrice: 1_000 }, { product: plate.id, agreedQty: 10, unitPrice: 25_000 }] })).record;
    expect(k.data).toMatchObject({ agreedValue: 350_000, releasedValue: 0, releases: 0 });

    // not released while a draft; the buyer who made it does not activate it
    expect((await t.buyer.req('POST', obj(t.co, 'pc_contract', `/${k.id}/action/release`), { input: { product: rod.id, quantity: 10 } })).status).toBeGreaterThanOrEqual(400);
    expect((await t.buyer.req('POST', obj(t.co, 'pc_contract', `/${k.id}/step/activate`), {})).status).toBeGreaterThanOrEqual(400);
    await t.manager.json('POST', obj(t.co, 'pc_contract', `/${k.id}/step/activate`), {});

    // a release is a draft purchase order at the agreed price that names the contract
    const r1 = await t.buyer.json('POST', obj(t.co, 'pc_contract', `/${k.id}/action/release`), { input: { product: rod.id, quantity: 60, requiredDate: day(10) } });
    const po1 = r1.result.purchaseOrderId as string;
    const o1 = await t.buyer.json('GET', erp(t.co, `/purchase-orders/${po1}`));
    expect(o1.purchaseOrder).toMatchObject({ contractId: k.id, contractNumber: k.number, status: 'draft', subtotalCents: 60_000 });
    expect(r1.detail.record.data).toMatchObject({ releasedValue: 60_000, releases: 1 });

    // beyond the agreed quantity is refused, at release and when a draft is raised
    expect((await t.buyer.req('POST', obj(t.co, 'pc_contract', `/${k.id}/action/release`), { input: { product: rod.id, quantity: 50 } })).status).toBe(409);
    const r2 = await t.buyer.json('POST', obj(t.co, 'pc_contract', `/${k.id}/action/release`), { input: { product: rod.id, quantity: 30 } });
    const po2 = r2.result.purchaseOrderId as string;
    const lines2 = (await t.buyer.json('GET', erp(t.co, `/purchase-orders/${po2}`))).lines;
    expect((await t.buyer.req('PUT', erp(t.co, `/purchase-orders/${po2}`), { lines: [{ id: lines2[0].id, productId: rod.id, quantity: 45, unitPriceCents: 1_000 }] })).status).toBe(409);
    // nor at another price
    expect((await t.buyer.req('PUT', erp(t.co, `/purchase-orders/${po2}`), { lines: [{ id: lines2[0].id, productId: rod.id, quantity: 30, unitPriceCents: 1_200 }] })).status).toBe(409);
    // the order is submitted and approved as any order
    expect((await t.buyer.req('POST', erp(t.co, `/purchase-orders/${po2}/submit`), {})).status).toBe(200);

    // a cancelled release frees its quantity
    await t.buyer.json('POST', erp(t.co, `/purchase-orders/${po1}/cancel`), { reason: 'Moved to next month' });
    const again = await t.buyer.json('POST', obj(t.co, 'pc_contract', `/${k.id}/action/release`), { input: { product: rod.id, quantity: 70 } });
    const lines = (await t.viewer.json('GET', obj(t.co, 'pc_contract', `/${k.id}`))).lines;
    expect(lines.find((l: any) => l.product === rod.id)).toMatchObject({ releasedQty: 100, remainingQty: 0 });
    expect(again.detail.record.data).toMatchObject({ releases: 2, releasedValue: 100_000 });

    // a product that is not agreed is refused
    const other = await t.owner.json('POST', erp(t.co, '/products'), { name: 'Copper bar', type: 'purchased_item' });
    expect((await t.buyer.req('POST', obj(t.co, 'pc_contract', `/${k.id}/action/release`), { input: { product: other.id, quantity: 1 } })).status).toBe(409);
  });
});
