// ERP replenishment (src/worker/erp/replenish.ts), the review of 25 Nov 2026 (docs/erp/replenishment-review-2026-11-25.md):
// a regression test for each confirmed defect. Two drafts at once never ask for one product twice; obsolete products are never ordered and phased-out ones only listed; a maximum
// below the reorder point is refused; an estimate never mixes currencies; the products not ordered are named; the
// requisition's reason records the figures it was raised on; and another company's products are never touched.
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
  const bin = await p.json('POST', erp(co, '/locations'), { warehouseId: wh.id, code: 'B1', name: 'Bin 1', level: 'bin' });
  const product = async (name: string, reorderPoint: number, maxQty: number | null, extra: Record<string, unknown> = {}) => {
    const x = await p.json('POST', erp(co, '/products'), { name, type: 'purchased_item', standardCostCents: 150, ...extra });
    await p.json('PUT', erp(co, `/products/${x.id}/stock-settings`), { reorderPoint, maxQty });
    return x;
  };
  return { p, co, bin, product };
}

const need = async (p: Client, co: string, id: string) => (await p.json('GET', erp(co, '/inventory/replenishment'))).products.find((x: any) => x.productId === id);

describe('ERP replenishment: the review of 25 Nov 2026', () => {
  it('drafts once when two people ask at the same moment', async () => {
    const t = await setup('Repl race');
    await t.product('Washer', 10, 100);
    const [a, b] = await Promise.all([t.p.req('POST', erp(t.co, '/inventory/replenishment'), {}), t.p.req('POST', erp(t.co, '/inventory/replenishment'), {})]);
    expect([a.status, b.status].sort()).toEqual([201, 409]);
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM erp_requisitions WHERE company_id = ? AND title LIKE 'Replenishment%'").bind(t.co).first<{ n: number }>();
    expect(n!.n).toBe(1);
  });

  it('never orders an obsolete product and only lists a phased-out one', async () => {
    const t = await setup('Repl lifecycle');
    const old = await t.product('Old part', 5, 50);
    const fading = await t.product('Fading part', 5, 50);
    await t.p.json('PATCH', erp(t.co, `/products/${old.id}`), { lifecycle: 'obsolete' });
    await t.p.json('PATCH', erp(t.co, `/products/${fading.id}`), { lifecycle: 'phased_out' });
    expect(await need(t.p, t.co, old.id)).toBeUndefined();
    expect(await need(t.p, t.co, fading.id)).toMatchObject({ suggestQty: null, note: 'Phased out: not ordered again' });
    expect((await t.p.req('POST', erp(t.co, '/inventory/replenishment'), {})).status).toBe(409);
  });

  it('refuses a maximum level below the reorder point', async () => {
    const t = await setup('Repl levels');
    const x = await t.p.json('POST', erp(t.co, '/products'), { name: 'Pin', type: 'purchased_item' });
    const res = await t.p.req('PUT', erp(t.co, `/products/${x.id}/stock-settings`), { reorderPoint: 40, maxQty: 20 });
    expect(res.status).toBe(400);
    expect(((await res.json()) as any).error).toBe('The maximum level is below the reorder point');
    // a level set before this rule (written straight to the table) is named, never ordered
    await t.p.json('PUT', erp(t.co, `/products/${x.id}/stock-settings`), { reorderPoint: 40, maxQty: 60 });
    await env.DB.prepare('UPDATE erp_product_stock SET max_qty = 20 WHERE company_id = ? AND product_id = ?').bind(t.co, x.id).run();
    expect(await need(t.p, t.co, x.id)).toMatchObject({ suggestQty: null, note: 'The maximum level (20) is below the reorder point: correct the stock settings' });
  });

  it('estimates only from a price in the requisition’s currency, names what it skips, and records the figures', async () => {
    const t = await setup('Repl money');
    const bolt = await t.product('Bolt', 10, 50);
    const screw = await t.product('Screw', 10, 40);
    const sup = await t.p.json('POST', erp(t.co, '/suppliers'), { legalName: 'Overseas Fasteners' });
    await t.p.json('PUT', erp(t.co, `/products/${bolt.id}/suppliers/${sup.id}`), { priceCents: 9, currency: 'USD', preferred: true });
    // a USD price is never used as an AUD estimate: the standard cost is used instead
    expect((await need(t.p, t.co, bolt.id)).unitCostCents).toBe(150);
    const made = await t.p.json('POST', erp(t.co, '/inventory/replenishment'), { productIds: [bolt.id, 'not-a-product'], today: '2026-11-25' });
    expect(made.lines).toBe(1);
    expect(made.skipped).toEqual([{ productId: 'not-a-product', number: null, reason: 'Not at or below its reorder point, or not a stocked product of this company' }]);
    const view = await t.p.json('GET', erp(t.co, `/requisitions/${made.id}`));
    expect(view.requisition.title).toBe('Replenishment to maximum levels, 2026-11-25');
    expect(view.requisition.reason).toContain(`${bolt.number} 0 available, 0 on order, reorder point 10, maximum 50`);
    expect(view.lines[0]).toMatchObject({ productId: bolt.id, quantity: 50 });
    // the screw was not asked for, so it is still to order
    expect((await need(t.p, t.co, screw.id)).suggestQty).toBe(40);
  });

  it('keeps to the company', async () => {
    const a = await setup('Repl walls A');
    const b = await setup('Repl walls B');
    const theirs = await b.product('Their part', 10, 50);
    const res = await a.p.req('POST', erp(a.co, '/inventory/replenishment'), { productIds: [theirs.id] });
    expect(res.status).toBe(409);
    expect((await b.p.req('GET', erp(a.co, '/inventory/replenishment'))).status).toBe(404);
  });
});
