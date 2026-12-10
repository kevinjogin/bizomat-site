// Quote to cash, batch B1 (src/shared/erp-objects/defs/commerce.ts, hooks.ts, sales.ts creditCheck): costed estimates
// priced from their lines and approved by someone else; blanket orders that refuse releases beyond the agreement;
// credit holds and limits that stop a sales order being confirmed; installed equipment with its warranty end date and
// claims judged in or out of warranty.
import { describe, expect, it } from 'vitest';
import { env } from 'cloudflare:test';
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
const create = (c: Client, co: string, object: string, data: Record<string, unknown>, lines?: unknown[]) => c.json('POST', obj(co, object), { data, ...(lines ? { lines } : {}) });
const step = (c: Client, co: string, object: string, id: string, s: string, note?: string) => c.req('POST', obj(co, object, `/${id}/step/${s}`), { note });

async function team(label: string) {
  const owner = await signup(`${label} Owner`);
  const res = await owner.req('POST', '/api/company/companies', { kind: 'business', name: `${label} Group`, legalName: '', abn: newAbn(), acn: '', email: uniqueEmail('accounts'), phone: '(02) 9876 5432', addressLine1: '12 Example Street', addressLine2: '', suburb: 'Sydney', state: 'NSW', postcode: '2000', website: '' });
  const data = (await res.json()) as any;
  if (res.status !== 201) throw new Error(`create company ${res.status}: ${JSON.stringify(data)}`);
  const co = data.company.id as string;
  const people = {} as Record<'sales' | 'controller' | 'service', Client>;
  for (const [key, roles] of [['sales', ['sales_manager']], ['controller', ['finance_controller', 'procurement_manager']], ['service', ['service_agent']]] as const) {
    const p = await signup(`${label} ${key}`);
    const inv = await owner.json('POST', `/api/company/c/${co}/invitations`, { email: p.email, role: 'member', tasksRole: 'member', crmRole: 'manager', finRole: 'finance_manager' });
    await p.json('POST', `/api/company/invitations/${decodeURIComponent(inv.url.split('/join/')[1])}/accept`, {});
    await owner.json('PUT', erp(co, `/roles/${p.userId}`), { roles: [...roles] });
    people[key] = p;
  }
  const customer = await owner.json('POST', `/api/fin/orgs/${data.tools.finance}/contacts`, { name: 'Harbour Fabrication', kind: 'customer' });
  return { owner, co, finOrg: data.tools.finance as string, customer: `fin:${customer.id}`, finContactId: customer.id as string, ...people };
}

describe('quote to cash', () => {
  it('prices an estimate from its lines and has someone else approve it', async () => {
    const t = await team('Qe');
    const est = await create(t.sales, t.co, 'qt_estimate', { customer: t.customer, enquiry: 'Twenty guard rails', quantity: 20, markupPct: 25 }, [
      { kind: 'material', description: 'Steel tube', quantity: 100, unit: 'm', unitCost: 1_200 },
      { kind: 'labour', description: 'Fabrication', quantity: 40, unit: 'h', unitCost: 9_000 },
      { kind: 'burden', description: 'Workshop overhead', quantity: 40, unit: 'h', unitCost: 2_500 },
      { kind: 'subcontract', description: 'Galvanising', quantity: 1, unitCost: 80_000 },
    ]);
    const d = est.record.data;
    expect(d).toMatchObject({ materialCost: 120_000, labourCost: 360_000, burdenCost: 100_000, subcontractCost: 80_000, totalCost: 660_000, price: 825_000, unitPrice: 41_250, marginPct: 20 });
    expect((await step(t.sales, t.co, 'qt_estimate', est.record.id, 'submit')).status).toBe(200);
    // the person who made it does not approve it
    expect((await step(t.sales, t.co, 'qt_estimate', est.record.id, 'approve')).status).toBeGreaterThanOrEqual(400);
    expect((await step(t.controller, t.co, 'qt_estimate', est.record.id, 'approve')).status).toBe(200);
  });

  it('refuses blanket releases beyond the agreement or outside its dates', async () => {
    const t = await team('Qb');
    const product = await t.owner.json('POST', erp(t.co, '/products'), { name: 'Guard rail', type: 'finished_product', priceCents: 50_000 });
    const base = { customer: t.customer, product: product.id, agreedQty: 100, unitPrice: 45_000, validFrom: '2026-12-01', validTo: '2027-11-30' };
    expect((await t.sales.req('POST', obj(t.co, 'so_blanket'), { data: base, lines: [{ date: '2027-01-15', quantity: 60 }, { date: '2027-03-15', quantity: 50 }] })).status).toBe(400);
    expect((await t.sales.req('POST', obj(t.co, 'so_blanket'), { data: base, lines: [{ date: '2028-01-15', quantity: 10 }] })).status).toBe(400);
    const b = await create(t.sales, t.co, 'so_blanket', base, [{ date: '2027-01-15', quantity: 40 }, { date: '2027-03-15', quantity: 30 }]);
    expect(b.record.data).toMatchObject({ scheduledQty: 70, releasedQty: 0, remainingQty: 100, agreedValue: 4_500_000 });
  });

  it('stops a sales order for a customer on hold or over the credit limit', async () => {
    const t = await team('Qc');
    const product = await t.owner.json('POST', erp(t.co, '/products'), { name: 'Bracket', type: 'finished_product', priceCents: 100_000 });
    const acct = await create(t.controller, t.co, 'cr_account', { customer: t.customer, creditLimit: 500_000, onHold: true, holdReason: 'Overdue since August' });
    // a second account for the same customer is refused
    expect((await t.controller.req('POST', obj(t.co, 'cr_account'), { data: { customer: t.customer, creditLimit: 1 } })).status).toBe(409);
    // sales managers do not set credit
    expect((await t.sales.req('POST', obj(t.co, 'cr_account'), { data: { customer: t.customer, creditLimit: 1 } })).status).toBe(403);
    const order = { finContactId: t.finContactId, lines: [{ productId: product.id, quantity: 3, taxCode: 'GST' }], confirm: true };
    const held = await t.sales.req('POST', erp(t.co, '/sales-orders'), order);
    expect(held.status).toBe(409);
    expect(((await held.json()) as any).error).toMatch(/credit hold/);
    await t.controller.json('PATCH', obj(t.co, 'cr_account', `/${acct.record.id}`), { data: { onHold: false, holdReason: '' } });
    // 3 x 1,000.00 plus GST is 3,300.00, over the 5,000.00 limit only once two such orders are confirmed
    expect((await t.sales.req('POST', erp(t.co, '/sales-orders'), order)).status).toBe(201);
    const over = await t.sales.req('POST', erp(t.co, '/sales-orders'), order);
    expect(over.status).toBe(409);
    expect(((await over.json()) as any).error).toMatch(/over their credit limit/);
  });

  it('works out warranty end dates and whether a claim is within warranty', async () => {
    const t = await team('Qw');
    const product = await t.owner.json('POST', erp(t.co, '/products'), { name: 'Hoist', type: 'finished_product' });
    const eq = await create(t.service, t.co, 'sv_installed', { customer: t.customer, product: product.id, serial: 'H-1001', installedOn: '2026-01-31', warrantyMonths: 12 });
    expect(eq.record.data.warrantyEnds).toBe('2027-01-31');
    const inside = await create(t.service, t.co, 'sv_warranty', { equipment: eq.record.id, faultDate: '2026-11-02', fault: 'Brake slips under load' });
    expect(inside.record.data.inWarranty).toBe(true);
    const outside = await create(t.service, t.co, 'sv_warranty', { equipment: eq.record.id, faultDate: '2027-03-01', fault: 'Cable worn' });
    expect(outside.record.data.inWarranty).toBe(false);
  });

  it('works out the first date a quantity can be promised', async () => {
    const t = await team('Qa');
    const product = await t.owner.json('POST', erp(t.co, '/products'), { name: 'Pump', type: 'purchased_item', priceCents: 10_000 });
    const supplier = await t.owner.json('POST', erp(t.co, '/suppliers'), { legalName: 'Pump Supplies Pty Ltd' });
    // someone other than whoever made the supplier approves it
    await t.controller.json('POST', erp(t.co, `/suppliers/${supplier.id}/status`), { status: 'approved' });
    const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
    const po = await t.owner.json('POST', erp(t.co, '/purchase-orders'), { supplierId: supplier.id, lines: [{ item: 'Pump', productId: product.id, quantity: 10, unitPriceCents: 6_000, requiredDate: day(10) }] });
    await t.owner.json('POST', erp(t.co, `/purchase-orders/${po.id}/submit`), {});
    // approved by someone other than whoever raised it, then sent
    await t.controller.json('POST', erp(t.co, `/purchase-orders/${po.id}/approve`), {});
    await t.owner.json('POST', erp(t.co, `/purchase-orders/${po.id}/sent`), {});
    // 4 already promised to a customer for day 20
    await t.sales.json('POST', erp(t.co, '/sales-orders'), { finContactId: t.finContactId, lines: [{ productId: product.id, quantity: 4, taxCode: 'GST', promisedDate: day(20) }], confirm: true });
    const five = await t.sales.json('GET', `${erp(t.co, `/products/${product.id}/atp`)}?qty=5`);
    expect(five).toMatchObject({ availableToday: 0, promisableToday: 0, promiseDate: day(10) });
    expect(five.events.map((e: any) => [e.kind, e.balance])).toEqual([['purchase', 10], ['sales', 6]]);
    // 7 would take stock promised to the first customer: not covered
    expect((await t.sales.json('GET', `${erp(t.co, `/products/${product.id}/atp`)}?qty=7`)).promiseDate).toBeNull();
    expect((await t.sales.req('GET', `${erp(t.co, `/products/${product.id}/atp`)}?qty=0`)).status).toBe(400);
  });

  it('gives a customer’s invited people their own orders and invoices, and nothing else', async () => {
    const t = await team('Qp');
    const product = await t.owner.json('POST', erp(t.co, '/products'), { name: 'Valve', type: 'finished_product', priceCents: 20_000 });
    const so = await t.sales.json('POST', erp(t.co, '/sales-orders'), { finContactId: t.finContactId, customerPo: 'HF-77', lines: [{ productId: product.id, quantity: 2, taxCode: 'GST' }], confirm: true });
    // off: nothing answers
    expect((await t.sales.req('POST', erp(t.co, '/customer-portal/invitations'), { customer: t.customer, email: uniqueEmail('cp') })).status).toBe(404);
    await env.DB.prepare("INSERT OR REPLACE INTO feature_flags (key, scope, scope_id, value, reason, updated_by, updated_at) VALUES ('customer_portal', 'company', ?, 'on', 'test', 'test', ?)").bind(t.co, Date.now()).run();
    // only sales managers invite
    expect((await t.controller.req('POST', erp(t.co, '/customer-portal/invitations'), { customer: t.customer, email: uniqueEmail('cp') })).status).toBe(403);
    const email = uniqueEmail('cp-buyer');
    const inv = await t.sales.json('POST', erp(t.co, '/customer-portal/invitations'), { customer: t.customer, email });
    const buyer = await signup('Harbour Buyer', email);
    const token = decodeURIComponent(inv.url.split('/customer-portal/join/')[1]);
    const someoneElse = await signup('Not Invited');
    expect((await someoneElse.req('POST', `/api/customer-portal/invitations/${encodeURIComponent(token)}/accept`, {})).status).toBe(403);
    const joined = await buyer.json('POST', `/api/customer-portal/invitations/${encodeURIComponent(token)}/accept`, {});
    const home = await buyer.json('GET', `/api/customer-portal/${joined.portal}`);
    expect(home.customer.name).toBe('Harbour Fabrication');
    expect(home.orders.map((o: any) => o.id)).toEqual([so.id]);
    expect(home.orders[0].reference).toBe('HF-77');
    const order = await buyer.json('GET', `/api/customer-portal/${joined.portal}/orders/${so.id}`);
    expect(order.lines).toHaveLength(1);
    // another customer's order is not found
    const other = await t.owner.json('POST', `/api/fin/orgs/${t.finOrg}/contacts`, { name: 'Other Customer', kind: 'customer' });
    const theirs = await t.sales.json('POST', erp(t.co, '/sales-orders'), { finContactId: other.id, lines: [{ productId: product.id, quantity: 1, taxCode: 'GST' }], confirm: true });
    expect((await buyer.req('GET', `/api/customer-portal/${joined.portal}/orders/${theirs.id}`)).status).toBe(404);
    expect((await someoneElse.req('GET', `/api/customer-portal/${joined.portal}`)).status).toBe(404);
    // an enquiry reaches the company
    await buyer.json('POST', `/api/customer-portal/${joined.portal}/enquiries`, { subject: 'Reorder', message: 'Two more valves please', orderId: so.id });
    const enq = await t.sales.json('GET', `${erp(t.co, '/customer-portal/enquiries')}?customer=${encodeURIComponent(t.customer)}`);
    expect(enq.enquiries[0]).toMatchObject({ subject: 'Reorder', soNumber: home.orders[0].number });
    // ended access closes the portal
    const people = await t.sales.json('GET', `${erp(t.co, '/customer-portal')}?customer=${encodeURIComponent(t.customer)}`);
    await t.sales.json('POST', erp(t.co, `/customer-portal/${people.people[0].id}/revoke`), {});
    expect((await buyer.req('GET', `/api/customer-portal/${joined.portal}`)).status).toBe(404);
  });
});
