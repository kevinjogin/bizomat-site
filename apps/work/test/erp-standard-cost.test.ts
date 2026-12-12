// Standard cost (batch B2; defs/costing.ts sc_change, worker/erp/standard-cost.ts, hooks.ts and actions.ts): a change
// rolls made products up from their released bill of materials and routing (a sub-assembly at its new standard when it
// is on the same change), keeps typed costs for bought ones, is applied only by someone other than its maker and only
// while the standards it replaces are the ones it shows, sets each product's standard and keeps the history; the
// variance report compares a closed manufacturing order with the standard in force when it closed.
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
const today = () => new Date().toISOString().slice(0, 10);
const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
type Who = 'engineer' | 'approver' | 'pm' | 'fc' | 'storeman' | 'wop' | 'op' | 'viewer';

async function team(label: string) {
  const owner = await signup(`${label} Owner`);
  const res = await owner.req('POST', '/api/company/companies', { kind: 'business', name: `${label} Works`, legalName: '', abn: newAbn(), acn: '', email: uniqueEmail('accounts'), phone: '(02) 9876 5432', addressLine1: '12 Example Street', addressLine2: '', suburb: 'Sydney', state: 'NSW', postcode: '2000', website: '' });
  const data = (await res.json()) as any;
  if (res.status !== 201) throw new Error(`create company ${res.status}: ${JSON.stringify(data)}`);
  const co = data.company.id as string;
  const people = {} as Record<Who, Client>;
  for (const [key, role] of [['engineer', 'engineer'], ['approver', 'engineering_approver'], ['pm', 'production_manager'], ['fc', 'finance_controller'], ['storeman', 'warehouse_manager'], ['wop', 'warehouse_operator'], ['op', 'production_operator'], ['viewer', null]] as const) {
    const p = await signup(`${label} ${key}`);
    const inv = await owner.json('POST', `/api/company/c/${co}/invitations`, { email: p.email, role: 'member', tasksRole: 'member', crmRole: null, finRole: null });
    await p.json('POST', `/api/company/invitations/${decodeURIComponent(inv.url.split('/join/')[1])}/accept`, {});
    if (role) await owner.json('PUT', erp(co, `/roles/${p.userId}`), { roles: [role] });
    people[key] = p;
  }
  return { owner, co, ...people };
}

async function releaseBoms(drafter: Client, approver: Client, co: string, boms: [string, [string, number, number?][]][]) {
  for (const [productId, lines] of boms) {
    const rev = (await drafter.json('GET', erp(co, `/products/${productId}`))).revisions[0];
    for (const [componentId, quantity, scrapPct] of lines) await drafter.json('POST', erp(co, `/revisions/${rev.id}/lines`), { componentId, quantity, scrapPct: scrapPct ?? 0 });
  }
  const eco = await drafter.json('POST', erp(co, '/change-orders'), { title: 'First release', reason: 'Ready to make', productIds: boms.map((b) => b[0]) });
  await drafter.json('POST', erp(co, `/change-orders/${eco.id}/submit`), {});
  await approver.json('POST', erp(co, `/change-orders/${eco.id}/approve`), { note: 'Checked' });
  await approver.json('POST', erp(co, `/change-orders/${eco.id}/release`), {});
}

async function routing(drafter: Client, releaser: Client, co: string, productId: string, ops: Record<string, unknown>[]) {
  const r = await drafter.json('POST', erp(co, '/routings'), { productId });
  for (const op of ops) await drafter.json('POST', erp(co, `/routings/${r.id}/operations`), op);
  await releaser.json('POST', erp(co, `/routings/${r.id}/release`), { note: 'Released' });
  return r;
}

const byProduct = (lines: any[], id: string) => lines.find((l) => l.product === id);

describe('standard cost changes', () => {
  it('rolls up, applies with segregation of duties, keeps the history and compares closed orders with it', async () => {
    const t = await team('Stdc');
    await t.owner.json('PUT', erp(t.co, '/erp-settings'), { adjustmentApprovalCents: 100_000_000, costingMethod: 'weighted_average' });
    const widget = await t.engineer.json('POST', erp(t.co, '/products'), { name: 'Widget', type: 'finished_product' });
    const frame = await t.engineer.json('POST', erp(t.co, '/products'), { name: 'Frame', type: 'subassembly', standardCostCents: 500 });
    const plate = await t.engineer.json('POST', erp(t.co, '/products'), { name: 'Plate', type: 'raw_material', standardCostCents: 300 });
    const bolt = await t.engineer.json('POST', erp(t.co, '/products'), { name: 'Bolt', type: 'purchased_item', standardCostCents: 10 });
    await releaseBoms(t.engineer, t.approver, t.co, [[widget.id, [[frame.id, 1], [bolt.id, 4, 5]]], [frame.id, [[plate.id, 1]]]]);
    const cut = await t.pm.json('POST', erp(t.co, '/work-centres'), { code: 'CUT', name: 'Cutting', labourRateCents: 6000, machineRateCents: 3000, overheadRateCents: 2000 });
    const assy = await t.pm.json('POST', erp(t.co, '/work-centres'), { code: 'ASSY', name: 'Assembly', labourRateCents: 5000, overheadPct: 50 });
    await routing(t.pm, t.approver, t.co, frame.id, [{ opNo: 10, name: 'Cut and weld', workCentreId: cut.id, setupMinutes: 30, runMinutes: 6, crew: 1 }]);
    await routing(t.pm, t.approver, t.co, widget.id, [{ opNo: 10, name: 'Assemble', workCentreId: assy.id, runMinutes: 9, crew: 2 }]);

    // a reader cannot make one; a product costed in another currency is refused
    const data = { effectiveDate: today(), lotSize: 10, reason: 'Annual review' };
    expect((await t.viewer.req('POST', obj(t.co, 'sc_change'), { data, lines: [{ product: widget.id }] })).status).toBe(403);
    const usd = await t.engineer.json('POST', erp(t.co, '/products'), { name: 'Imported part', type: 'purchased_item', currency: 'USD', standardCostCents: 100 });
    expect((await t.pm.req('POST', obj(t.co, 'sc_change'), { data, lines: [{ product: usd.id, materials: 120 }] })).status).toBe(400);
    expect((await t.pm.req('POST', obj(t.co, 'sc_change'), { data, lines: [{ product: widget.id }, { product: widget.id }] })).status).toBe(400);

    const made = await t.pm.json('POST', obj(t.co, 'sc_change'), { data, lines: [{ product: widget.id }] });
    const k = made.record;
    expect(byProduct(made.lines, widget.id)).toMatchObject({ currentCost: null, newCost: null, basis: null });

    // only the widget: the frame counts at its standard now (5.00). Materials 5.00 + 4 x 1.05 bolts at 0.10 = 5.42;
    // assembly 1.5 h for 10 units x 2 people x 50.00 = 150.00, 15.00 each; overheads 50% = 7.50 each. 27.92.
    let r = await t.pm.json('POST', obj(t.co, 'sc_change', `/${k.id}/action/roll_up`), { input: {} });
    expect(r.result).toMatchObject({ rolled: 1, added: 0, missing: [] });
    expect(byProduct(r.detail.lines, widget.id)).toMatchObject({ materials: 542, labour: 1500, machine: 0, outsourcing: 0, overheads: 750, newCost: 2792, basis: 'Rolled up' });

    // with the made parts under it: the frame is added and rolled up first. Plate 3.00; cutting (30 + 6 x 10) minutes for
    // 10 units = 1.5 h: labour 90.00, machine 45.00, overheads 30.00, so 9.00, 4.50 and 3.00 each: 19.50. The widget's
    // materials are then 19.50 + 0.42 = 19.92 and it costs 42.42.
    r = await t.pm.json('POST', obj(t.co, 'sc_change', `/${k.id}/action/roll_up`), { input: { addStructure: true } });
    expect(r.result).toMatchObject({ rolled: 2, added: 1 });
    expect(byProduct(r.detail.lines, frame.id)).toMatchObject({ currentCost: 500, materials: 300, labour: 900, machine: 450, overheads: 300, newCost: 1950, change: 1450, basis: 'Rolled up' });
    expect(byProduct(r.detail.lines, widget.id)).toMatchObject({ materials: 1992, newCost: 4242 });

    // a bought product's new cost is typed; rolling up again uses it for the widget (4 x 1.05 x 0.12 = 0.504)
    const lines = [...r.detail.lines.map((l: any) => ({ ...l })), { product: bolt.id, materials: 12 }];
    let v = await t.pm.json('PATCH', obj(t.co, 'sc_change', `/${k.id}`), { data: {}, lines });
    expect(byProduct(v.lines, bolt.id)).toMatchObject({ currentCost: 10, newCost: 12, change: 2, basis: 'Entered' });
    expect(byProduct(v.lines, frame.id).basis).toBe('Rolled up');
    r = await t.pm.json('POST', obj(t.co, 'sc_change', `/${k.id}/action/roll_up`), { input: {} });
    expect(byProduct(r.detail.lines, widget.id)).toMatchObject({ materials: 2000, newCost: 4250 });
    expect(byProduct(r.detail.lines, bolt.id)).toMatchObject({ newCost: 12, basis: 'Entered' });
    expect(r.detail.record.data).toMatchObject({ products: 3, currentTotal: 510, newTotal: 6212 });

    // changing a figure by hand marks the line as entered
    const edited = r.detail.lines.map((l: any) => (l.product === frame.id ? { ...l, labour: 1000 } : l));
    v = await t.pm.json('PATCH', obj(t.co, 'sc_change', `/${k.id}`), { data: {}, lines: edited });
    expect(byProduct(v.lines, frame.id)).toMatchObject({ newCost: 2050, basis: 'Entered' });
    expect(byProduct(v.lines, widget.id).basis).toBe('Rolled up');
    await t.pm.json('POST', obj(t.co, 'sc_change', `/${k.id}/action/roll_up`), { input: {} });

    // the maker does not apply their own change; an engineer may not approve at all
    expect((await t.pm.req('POST', obj(t.co, 'sc_change', `/${k.id}/step/apply`), {})).status).toBeGreaterThanOrEqual(400);
    expect((await t.engineer.req('POST', obj(t.co, 'sc_change', `/${k.id}/step/apply`), {})).status).toBe(403);
    // a standard changed on the product since the change was saved stops the approval until it is saved again
    await t.engineer.json('PATCH', erp(t.co, `/products/${bolt.id}`), { standardCostCents: 11 });
    expect((await t.fc.req('POST', obj(t.co, 'sc_change', `/${k.id}/step/apply`), {})).status).toBe(409);
    v = await t.pm.json('PATCH', obj(t.co, 'sc_change', `/${k.id}`), { data: {} });
    expect(byProduct(v.lines, bolt.id)).toMatchObject({ currentCost: 11, change: 1 });
    // a change dated in the future is not applied
    await t.pm.json('PATCH', obj(t.co, 'sc_change', `/${k.id}`), { data: { effectiveDate: day(5) } });
    expect((await t.fc.req('POST', obj(t.co, 'sc_change', `/${k.id}/step/apply`), {})).status).toBe(409);
    await t.pm.json('PATCH', obj(t.co, 'sc_change', `/${k.id}`), { data: { effectiveDate: today() } });

    const applied = await t.fc.json('POST', obj(t.co, 'sc_change', `/${k.id}/step/apply`), {});
    expect(applied.record.status).toBe('applied');
    for (const [p, cost] of [[widget, 4250], [frame, 1950], [bolt, 12]] as const) expect((await t.viewer.json('GET', erp(t.co, `/products/${p.id}`))).product.standardCostCents).toBe(cost);
    expect((await t.pm.req('PATCH', obj(t.co, 'sc_change', `/${k.id}`), { data: { reason: 'Late' } })).status).toBe(409);
    const hist = await t.viewer.json('GET', erp(t.co, `/products/${frame.id}/standard-costs`));
    expect(hist.history).toMatchObject([{ changeNumber: k.number, previousCents: 500, costCents: 1950, elements: { materials: 300, labour: 900, machine: 450, outsourcing: 0, overheads: 300 }, basis: 'Rolled up' }]);
    const boltHist = await t.viewer.json('GET', erp(t.co, `/products/${bolt.id}/standard-costs`));
    expect(boltHist.history).toMatchObject([{ previousCents: 11, costCents: 12, basis: 'Entered' }]);

    // another company sees none of it
    const other = await signup('Stdc Stranger');
    expect((await other.req('GET', erp(t.co, `/products/${frame.id}/standard-costs`))).status).toBeGreaterThanOrEqual(403);

    // a frame order made and closed: the variance report compares it with the frame's new standard (19.50 each)
    const wh = await t.storeman.json('POST', erp(t.co, '/warehouses'), { code: 'MAIN', name: 'Main store' });
    const store = await t.storeman.json('POST', erp(t.co, '/locations'), { warehouseId: wh.id, code: 'S', name: 'Store', level: 'store' });
    const fg = await t.storeman.json('POST', erp(t.co, '/locations'), { warehouseId: wh.id, code: 'FG', level: 'zone', kind: 'finished_goods', parentId: store.id });
    expect((await t.storeman.json('POST', erp(t.co, '/adjustments'), { productId: plate.id, locationId: store.id, quantity: 10, unitCostCents: 300, reason: 'Opening stock' })).status).toBe('posted');
    const mo = await t.pm.json('POST', erp(t.co, '/mos'), { productId: frame.id, quantity: 10, startDate: today(), requiredDate: day(7) });
    await t.pm.json('POST', erp(t.co, `/mos/${mo.id}/release`), { reserve: true });
    const mv = await t.viewer.json('GET', erp(t.co, `/mos/${mo.id}`));
    await t.wop.json('POST', erp(t.co, `/mos/${mo.id}/issue`), { lines: [{ materialId: mv.materials[0].id, locationId: store.id, quantity: 10 }] });
    const op10 = mv.operations[0];
    const opPath = (x: string) => erp(t.co, `/mos/${mo.id}/operations/${op10.id}/${x}`);
    await t.op.json('POST', opPath('start'), {});
    await t.op.json('POST', opPath('time'), { kind: 'labour', minutes: 120 });
    await t.op.json('POST', opPath('report'), { kind: 'good', quantity: 10 });
    await t.op.json('POST', opPath('complete'), {});
    await t.wop.json('POST', erp(t.co, `/mos/${mo.id}/receive`), { quantity: 10, locationId: fg.id });
    await t.pm.json('POST', erp(t.co, `/mos/${mo.id}/complete`), {});
    const closed = await t.pm.json('POST', erp(t.co, `/mos/${mo.id}/close`), {});
    const rep = await t.viewer.json('GET', erp(t.co, '/reports/standard-cost-variance'));
    const row = rep.rows.find((x: any) => x.id === mo.id);
    expect(row).toMatchObject({ completedQty: 10, standardUnitCents: 1950, standardCents: 19_500, actualCents: closed.actualCents, varianceCents: closed.actualCents - 19_500, source: 'history', changeNumber: k.number });
    expect(row.elements.find((e: any) => e.element === 'materials')).toMatchObject({ standardCents: 3000, actualCents: 3000, varianceCents: 0 });
    expect(rep.totals).toMatchObject({ orders: 1, compared: 1, standardCents: 19_500 });
    const csv = await t.viewer.req('GET', erp(t.co, '/reports/standard-cost-variance?format=csv'));
    expect((await csv.text()).split('\n')[0]).toContain('Standard each');
  });

  it('is cancelled with a reason and refuses a roll-up when nothing on it is made', async () => {
    const t = await team('Stdc2');
    const bolt = await t.engineer.json('POST', erp(t.co, '/products'), { name: 'Bolt', type: 'purchased_item', standardCostCents: 10 });
    const k = (await t.pm.json('POST', obj(t.co, 'sc_change'), { data: { effectiveDate: today(), lotSize: 1 }, lines: [{ product: bolt.id }] })).record;
    expect((await t.pm.req('POST', obj(t.co, 'sc_change', `/${k.id}/action/roll_up`), { input: {} })).status).toBe(409);
    // nothing typed: the approval needs a new standard on every line
    expect((await t.fc.req('POST', obj(t.co, 'sc_change', `/${k.id}/step/apply`), {})).status).toBe(409);
    expect((await t.pm.req('POST', obj(t.co, 'sc_change', `/${k.id}/step/cancel`), {})).status).toBe(400);
    expect((await t.pm.json('POST', obj(t.co, 'sc_change', `/${k.id}/step/cancel`), { note: 'Not needed' })).record.status).toBe('cancelled');
    expect((await t.viewer.json('GET', erp(t.co, `/products/${bolt.id}`))).product.standardCostCents).toBe(10);
  });
});
