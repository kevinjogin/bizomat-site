// Putaway rules (src/worker/erp/putaway.ts; docs/erp/putaway-rules.md): the order (default location, the rules from the
// top, where it is stored the most, the receiving area), each way of putting away, room for the quantity, a goods
// receipt that follows the rules, who may set them up, the order kept when rules move, and the company's walls.
import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { signup, type Client } from './helpers';

const erp = (co: string, path: string) => `/api/erp/c/${co}${path}`;
const ownCompany = async (c: Client) => (await c.json('GET', '/api/maintenance/companies')).companies.find((x: any) => x.kind === 'own').id as string;

async function setup(label: string) {
  const p = await signup(label);
  const co = await ownCompany(p);
  await p.json('PUT', erp(co, '/erp-settings'), { adjustmentApprovalCents: 100_000_000 });
  const wh = await p.json('POST', erp(co, '/warehouses'), { code: 'MAIN', name: 'Main store' });
  const loc = (code: string, extra: Record<string, unknown> = {}) => p.json('POST', erp(co, '/locations'), { warehouseId: wh.id, code, name: code, level: 'bin', ...extra });
  const zone = await loc('ZA', { level: 'zone' });
  const b1 = await loc('ZA-1', { parentId: zone.id, capacity: 10 });
  const b2 = await loc('ZA-2', { parentId: zone.id, capacity: 40 });
  const recv = await loc('IN', { level: 'zone', kind: 'receiving' });
  const product = (name: string, extra: Record<string, unknown> = {}) => p.json('POST', erp(co, '/products'), { name, type: 'purchased_item', standardCostCents: 100, ...extra });
  const suggest = async (id: string, qty?: number) => p.json('GET', erp(co, `/inventory/putaway/try?productId=${id}${qty ? `&qty=${qty}` : ''}`));
  const rule = (body: Record<string, unknown>) => p.json('POST', erp(co, '/inventory/putaway-rules'), body);
  // stock in through an adjustment (no approval below the threshold)
  const stockIn = (productId: string, locationId: string, quantity: number) => p.json('POST', erp(co, '/adjustments'), { productId, locationId, quantity, unitCostCents: 100, reason: 'Opening stock' });
  return { p, co, wh, zone, b1, b2, recv, product, suggest, rule, stockIn };
}

describe('ERP putaway rules', () => {
  it('keeps the location capacity and refuses a negative one', async () => {
    const t = await setup('Putaway capacity');
    const list = (await t.p.json('GET', erp(t.co, `/locations?warehouseId=${t.wh.id}`))).locations;
    expect(list.find((l: any) => l.id === t.b1.id).capacity).toBe(10);
    expect(list.find((l: any) => l.id === t.zone.id).capacity).toBeNull();
    await t.p.json('PATCH', erp(t.co, `/locations/${t.b1.id}`), { capacity: 12 });
    expect((await t.p.json('GET', erp(t.co, `/locations?warehouseId=${t.wh.id}`))).locations.find((l: any) => l.id === t.b1.id).capacity).toBe(12);
    expect((await t.p.req('PATCH', erp(t.co, `/locations/${t.b1.id}`), { capacity: -1 })).status).toBe(400);
  });

  it('follows the order: default location, rules from the top, where it is stored, the receiving area', async () => {
    const t = await setup('Putaway order');
    const bolt = await t.product('Bolt', { category: 'Fasteners' });
    // no rules: the receiving area
    expect((await t.suggest(bolt.id)).suggestion).toMatchObject({ locationId: t.recv.id });
    // a rule for its category, putting it away where there is most free space
    const r = await t.rule({ name: 'Fasteners to zone A', matchKind: 'category', matchValue: 'fasteners', locationId: t.zone.id, strategy: 'free_space' });
    expect(r).toMatchObject({ seq: 1, matchLabel: 'Category', active: true });
    const found = await t.suggest(bolt.id);
    expect(found.suggestion).toMatchObject({ locationId: t.b2.id, reason: 'Putaway rule 1: Fasteners to zone A (40 free)' });
    expect(found.steps.map((s: any) => s.chosen)).toEqual([false, true]);
    // a rule that does not match is passed over
    const nut = await t.product('Nut', { category: 'Hardware' });
    expect((await t.suggest(nut.id)).steps[1]).toMatchObject({ step: 'Rule 1: Fasteners to zone A', outcome: 'Does not match the product', chosen: false });
    // the product's own default location wins over every rule
    await t.p.json('PUT', erp(t.co, `/products/${bolt.id}/stock-settings`), { defaultLocationId: t.b1.id });
    expect((await t.suggest(bolt.id)).suggestion).toMatchObject({ locationId: t.b1.id, reason: 'The product’s default location' });
  });

  it('checks room for the quantity and tries the next rule when there is none', async () => {
    const t = await setup('Putaway room');
    const bolt = await t.product('Bolt', { category: 'Fasteners', family: 'Metric' });
    await t.rule({ name: 'With its own kind', matchKind: 'family', matchValue: 'Metric', locationId: t.zone.id, strategy: 'with_product' });
    await t.rule({ name: 'Free space', matchKind: 'any', locationId: t.zone.id, strategy: 'free_space' });
    await t.stockIn(bolt.id, t.b1.id, 8);
    // 2 fit beside the 8 already in ZA-1 (capacity 10)
    expect((await t.suggest(bolt.id, 2)).suggestion).toMatchObject({ locationId: t.b1.id, reason: 'Putaway rule 1: With its own kind (8 of the product there)' });
    // 5 do not: the next rule finds ZA-2
    const five = await t.suggest(bolt.id, 5);
    expect(five.suggestion).toMatchObject({ locationId: t.b2.id });
    expect(five.steps.find((s: any) => s.step === 'Rule 1: With its own kind').outcome).toBe('The places holding the product have no room');
    // 50 fit nowhere in the zone: where it is stored the most
    expect((await t.suggest(bolt.id, 50)).suggestion).toMatchObject({ locationId: t.b1.id, reason: 'Where it is stored the most (8 on hand)' });
    expect((await t.p.req('GET', erp(t.co, `/inventory/putaway/try?productId=${bolt.id}&qty=-3`))).status).toBe(400);
  });

  it('puts a goods receipt away by the rules, for the quantity received', async () => {
    const t = await setup('Putaway receipt');
    const plate = await t.product('Plate', { type: 'raw_material' });
    await t.rule({ name: 'Raw materials', matchKind: 'type', matchValue: 'raw_material', locationId: t.zone.id, strategy: 'free_space' });
    const sup = await t.p.json('POST', erp(t.co, '/suppliers'), { legalName: 'Putaway Steel' });
    await t.p.json('POST', erp(t.co, `/suppliers/${sup.id}/status`), { status: 'approved' });
    const po = await t.p.json('POST', erp(t.co, '/purchase-orders'), { supplierId: sup.id, lines: [{ productId: plate.id, quantity: 30, unitPriceCents: 500 }] });
    await t.p.json('POST', erp(t.co, `/purchase-orders/${po.id}/submit`), {});
    const pl = (await t.p.json('GET', erp(t.co, `/purchase-orders/${po.id}`))).lines[0];
    await t.p.json('POST', erp(t.co, `/purchase-orders/${po.id}/receipts`), { lines: [{ poLineId: pl.id, received: 30 }] });
    const at = await env.DB.prepare('SELECT location_id, on_hand FROM erp_stock WHERE company_id = ? AND product_id = ?').bind(t.co, plate.id).first<any>();
    expect(at).toMatchObject({ location_id: t.b2.id, on_hand: 30 });
  });

  it('checks each rule and its location, pauses, moves and archives with history', async () => {
    const t = await setup('Putaway setup');
    const quarantine = await t.p.json('POST', erp(t.co, '/locations'), { warehouseId: t.wh.id, code: 'Q', level: 'zone', kind: 'quarantine' });
    expect((await t.p.req('POST', erp(t.co, '/inventory/putaway-rules'), { name: 'Bad', matchKind: 'any', locationId: quarantine.id, strategy: 'fixed' })).status).toBe(400);
    expect((await t.p.req('POST', erp(t.co, '/inventory/putaway-rules'), { name: 'No value', matchKind: 'category', locationId: t.zone.id, strategy: 'free_space' })).status).toBe(400);
    expect((await t.p.req('POST', erp(t.co, '/inventory/putaway-rules'), { name: 'Service', matchKind: 'type', matchValue: 'service', locationId: t.zone.id, strategy: 'free_space' })).status).toBe(400);
    const a = await t.rule({ name: 'First', matchKind: 'any', locationId: t.b1.id, strategy: 'fixed' });
    const b = await t.rule({ name: 'Second', matchKind: 'any', locationId: t.b2.id, strategy: 'fixed' });
    const bolt = await t.product('Bolt');
    expect((await t.suggest(bolt.id)).suggestion.locationId).toBe(t.b1.id);
    await t.p.json('POST', erp(t.co, `/inventory/putaway-rules/${b.id}/move`), { direction: 'up' });
    const order = (await t.p.json('GET', erp(t.co, '/inventory/putaway-rules'))).rules.map((r: any) => [r.name, r.seq]);
    expect(order).toEqual([['Second', 1], ['First', 2]]);
    expect((await t.p.req('POST', erp(t.co, `/inventory/putaway-rules/${b.id}/move`), { direction: 'up' })).status).toBe(409);
    expect((await t.suggest(bolt.id)).suggestion.locationId).toBe(t.b2.id);
    // paused: passed over
    await t.p.json('PATCH', erp(t.co, `/inventory/putaway-rules/${b.id}`), { active: false });
    expect((await t.suggest(bolt.id)).suggestion.locationId).toBe(t.b1.id);
    await t.p.json('PATCH', erp(t.co, `/inventory/putaway-rules/${a.id}`), { archived: true });
    expect((await t.p.json('GET', erp(t.co, '/inventory/putaway-rules'))).rules.map((r: any) => r.name)).toEqual(['Second']);
    const events = await env.DB.prepare("SELECT action FROM erp_events WHERE company_id = ? AND entity_type = 'putaway_rule' ORDER BY created_at").bind(t.co).all<{ action: string }>();
    expect(events.results.map((e) => e.action)).toEqual(expect.arrayContaining(['putaway_rule.created', 'putaway_rule.moved', 'putaway_rule.updated', 'putaway_rule.archived']));
  });

  it('keeps to the company', async () => {
    const a = await setup('Putaway walls A');
    const b = await setup('Putaway walls B');
    // another company's location is never a rule's target
    expect((await a.p.req('POST', erp(a.co, '/inventory/putaway-rules'), { name: 'Theirs', matchKind: 'any', locationId: b.zone.id, strategy: 'free_space' })).status).toBe(404);
    const theirs = await b.rule({ name: 'Theirs', matchKind: 'any', locationId: b.zone.id, strategy: 'free_space' });
    expect((await a.p.req('PATCH', erp(a.co, `/inventory/putaway-rules/${theirs.id}`), { active: false })).status).toBe(404);
    expect((await b.p.req('GET', erp(a.co, '/inventory/putaway-rules'))).status).toBe(404);
    const theirProduct = await b.product('Their part');
    expect((await a.p.req('GET', erp(a.co, `/inventory/putaway/try?productId=${theirProduct.id}`))).status).toBe(404);
  });
});
