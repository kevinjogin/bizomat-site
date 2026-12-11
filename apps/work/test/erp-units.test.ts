// Units of measure (batch B2; shared/erp-uom.ts, worker/erp/uom.ts, defs/purchasing.ts uom_conversion): a product's own
// pack is approved by someone else; standard units convert on their own; an order line in another unit is received into
// stock in the stock unit at the price per stock unit, with the factor fixed at its first receipt; returns leave stock in
// the stock unit and are priced in the order's unit.
import { describe, expect, it } from 'vitest';
import { signup, uniqueEmail, type Client } from './helpers';
import { abnValid } from '../src/worker/company/verify';
import { factorFor, normUnit, standardFactor } from '../src/shared/erp-uom';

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
  const people = {} as Record<'buyer' | 'manager' | 'operator' | 'viewer', Client>;
  for (const [key, role] of [['buyer', 'buyer'], ['manager', 'procurement_manager'], ['operator', 'warehouse_manager'], ['viewer', null]] as const) {
    const p = await signup(`${label} ${key}`);
    const inv = await owner.json('POST', `/api/company/c/${co}/invitations`, { email: p.email, role: 'member', tasksRole: 'member', crmRole: null, finRole: null });
    await p.json('POST', `/api/company/invitations/${decodeURIComponent(inv.url.split('/join/')[1])}/accept`, {});
    if (role) await owner.json('PUT', erp(co, `/roles/${p.userId}`), { roles: [role] });
    people[key] = p;
  }
  return { owner, co, ...people };
}

describe('standard units', () => {
  it('convert within a kind and never across kinds', () => {
    expect(standardFactor('g', 'kg')).toBe(0.001);
    expect(standardFactor('kilograms', 'g')).toBe(1000);
    expect(standardFactor('km', 'm')).toBe(1000);
    expect(standardFactor('dozen', 'ea')).toBe(12);
    expect(standardFactor('kg', 'm')).toBeNull();
    expect(standardFactor('box', 'each')).toBeNull();
    expect(normUnit('  Litres ')).toBe('l');
    expect(factorFor('Box', 'each', new Map([['box', 12]]))).toMatchObject({ factor: 12, source: 'product' });
    expect(factorFor('bag', 'kg', new Map())).toMatchObject({ factor: 1, source: 'none' });
  });
});

describe('units of measure in the ERP', () => {
  it('approves a pack, receives orders into stock in the stock unit and returns in the order’s unit', async () => {
    const t = await team('Uom');
    await t.owner.json('PUT', erp(t.co, '/erp-settings'), { poApprovalLimitCents: 10_000_000, adjustmentApprovalCents: 10_000_000 });
    const wh = await t.operator.json('POST', erp(t.co, '/warehouses'), { code: 'MAIN', name: 'Main store' });
    const store = await t.operator.json('POST', erp(t.co, '/locations'), { warehouseId: wh.id, code: 'S', name: 'Store', level: 'store' });
    const s = await t.buyer.json('POST', erp(t.co, '/suppliers'), { legalName: 'Pack Supplies', paymentTermsDays: 30 });
    await t.manager.json('POST', erp(t.co, `/suppliers/${s.id}/status`), { status: 'approved' });
    const screw = await t.owner.json('POST', erp(t.co, '/products'), { name: 'Screw', type: 'purchased_item', uom: 'each', standardCostCents: 200 });
    const wire = await t.owner.json('POST', erp(t.co, '/products'), { name: 'Wire', type: 'raw_material', uom: 'm' });
    const bolt = await t.owner.json('POST', erp(t.co, '/products'), { name: 'Bolt', type: 'purchased_item', uom: 'each' });

    // the conversion: not to the stock unit itself, not between standard units, not by a reader
    expect((await t.buyer.req('POST', obj(t.co, 'uom_conversion'), { data: { product: screw.id, unit: 'Each', factor: 2 } })).status).toBe(400);
    expect((await t.buyer.req('POST', obj(t.co, 'uom_conversion'), { data: { product: screw.id, unit: 'dozen', factor: 12 } })).status).toBe(400);
    expect((await t.viewer.req('POST', obj(t.co, 'uom_conversion'), { data: { product: screw.id, unit: 'box', factor: 12 } })).status).toBe(403);
    const k = (await t.buyer.json('POST', obj(t.co, 'uom_conversion'), { data: { product: screw.id, unit: 'Box', factor: 12 } })).record;
    expect(k.data).toMatchObject({ unit: 'Box', factor: 12, stockUnit: 'each' });
    expect((await t.buyer.req('POST', obj(t.co, 'uom_conversion'), { data: { product: screw.id, unit: 'box', factor: 10 } })).status).toBe(400);
    const sum = await t.buyer.json('POST', obj(t.co, 'uom_conversion', `/${k.id}/action/convert`), { input: { quantity: 2 } });
    expect(sum.result).toMatchObject({ stockQty: 24, fromStock: 0.166667 });
    // the maker does not approve their own conversion
    expect((await t.buyer.req('POST', obj(t.co, 'uom_conversion', `/${k.id}/step/activate`), {})).status).toBeGreaterThanOrEqual(400);
    await t.manager.json('POST', obj(t.co, 'uom_conversion', `/${k.id}/step/activate`), {});
    const listed = await t.buyer.json('GET', erp(t.co, '/units'));
    expect(listed.conversions).toEqual([{ productId: screw.id, unit: 'Box', factor: 12, stockUnit: 'each' }]);

    // an order in boxes, in kilometres (standard) and in bags (nothing converts them)
    const po = await t.buyer.json('POST', erp(t.co, '/purchase-orders'), {
      supplierId: s.id,
      lines: [
        { productId: screw.id, quantity: 5, uom: 'box', unitPriceCents: 2_400 },
        { productId: wire.id, quantity: 2, uom: 'km', unitPriceCents: 50_000 },
        { productId: bolt.id, quantity: 1, uom: 'bag', unitPriceCents: 1_000 },
      ],
    });
    await t.buyer.json('POST', erp(t.co, `/purchase-orders/${po.id}/submit`), {});
    let pov = await t.buyer.json('GET', erp(t.co, `/purchase-orders/${po.id}`));
    expect(pov.lines.map((l: any) => [l.stockFactor, l.unitSource, l.stockUnit])).toEqual([[12, 'product', 'each'], [1000, 'standard', 'm'], [1, 'none', 'each']]);

    // two boxes go into stock as 24 each at $2.00 each; half a kilometre as 500 metres
    await t.operator.json('POST', erp(t.co, `/purchase-orders/${po.id}/receipts`), { lines: [{ poLineId: pov.lines[0].id, received: 2, locationId: store.id }, { poLineId: pov.lines[1].id, received: 0.5, locationId: store.id }] });
    expect((await t.viewer.json('GET', erp(t.co, `/products/${screw.id}/stock`))).totals).toMatchObject({ onHand: 24, valueCents: 4_800 });
    expect((await t.viewer.json('GET', erp(t.co, `/products/${wire.id}/stock`))).totals).toMatchObject({ onHand: 500, valueCents: 25_000 });
    const rc = await t.buyer.json('GET', erp(t.co, `/receipts?poId=${po.id}`));
    const rv = await t.buyer.json('GET', erp(t.co, `/receipts/${rc.receipts[0].id}`));
    expect(rv.lines.find((l: any) => l.productId === screw.id)).toMatchObject({ accepted: 2, stockQty: 24, stockUnit: 'each', unitCostCents: 200 });

    // retiring the conversion does not change a line already received: its factor was fixed at the first receipt
    expect((await t.buyer.req('POST', obj(t.co, 'uom_conversion', `/${k.id}/step/retire`), {})).status).toBe(400);
    await t.buyer.json('POST', obj(t.co, 'uom_conversion', `/${k.id}/step/retire`), { note: 'Supplier now packs in tens' });
    pov = await t.buyer.json('GET', erp(t.co, `/purchase-orders/${po.id}`));
    expect(pov.lines[0]).toMatchObject({ stockFactor: 12, unitSource: 'fixed' });
    await t.operator.json('POST', erp(t.co, `/purchase-orders/${po.id}/receipts`), { lines: [{ poLineId: pov.lines[0].id, received: 3, locationId: store.id }] });
    expect((await t.viewer.json('GET', erp(t.co, `/products/${screw.id}/stock`))).totals).toMatchObject({ onHand: 60, valueCents: 12_000 });

    // a return of one box is priced per box and takes 12 each out of stock
    const r = (await t.buyer.json('POST', obj(t.co, 'pr_return'), { data: { purchaseOrder: po.id, reason: 'damaged' }, lines: [{ product: screw.id, quantity: 1 }] })).record;
    expect(r.data).toMatchObject({ creditValue: 2_400 });
    await t.manager.json('POST', obj(t.co, 'pr_return', `/${r.id}/step/approve`), {});
    await t.operator.json('POST', obj(t.co, 'pr_return', `/${r.id}/action/ship`), {});
    expect((await t.viewer.json('GET', erp(t.co, `/products/${screw.id}/stock`))).totals).toMatchObject({ onHand: 48, valueCents: 9_600 });
  });
});
