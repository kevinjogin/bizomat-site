// Unit of measure conversions (batch B2; docs/erp/units.md). A product is stocked in its own unit; it can be bought in
// others, each with how many stock units it holds (a box of 12 each, a roll of 50 m). A purchase order line keeps the
// factor of its unit when it is priced (erp_po_lines.stock_factor), so receipts bring the right quantity into stock at
// the right unit cost, and open orders count in stock units wherever stock is planned. A unit with no conversion counts
// one for one, as every order did before.

import { Hono } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, body, now } from '../lib/util';
import { requireErp } from './access';
import { eventStmt, zText } from './util';
import { loadStockProduct } from './inventory';

export const unitRoutes = new Hono<AppEnv>();

const norm = (u: string) => u.trim().toLowerCase();

/** Stock units in one `uom` of a product: 1 for its own unit or a unit with no conversion. */
export async function stockFactor(db: D1Database, companyId: string, productId: string | null, uom: string, productUom: string | null): Promise<number> {
  if (!productId || !uom || norm(uom) === norm(productUom ?? '')) return 1;
  const r = await db.prepare('SELECT factor FROM erp_uom_conversions WHERE company_id = ? AND product_id = ? AND uom = ?').bind(companyId, productId, uom.trim()).first<{ factor: number }>();
  return r?.factor ?? 1;
}

/** The units a product is bought in, with their factors. */
export async function unitsOf(db: D1Database, companyId: string, productId: string) {
  const r = await db.prepare('SELECT uom, factor FROM erp_uom_conversions WHERE company_id = ? AND product_id = ? ORDER BY factor, uom').bind(companyId, productId).all<{ uom: string; factor: number }>();
  return r.results.map((u) => ({ uom: u.uom, factor: u.factor }));
}

unitRoutes.get('/c/:company/products/:id/units', async (c) => {
  const a = await requireErp(c, 'inventory.view');
  const p = await loadStockProduct(c.env.DB, a.companyId, c.req.param('id'));
  return c.json({ stockUnit: p.uom, units: await unitsOf(c.env.DB, a.companyId, p.id) });
});

/** Replaces a product's conversions. A unit's factor cannot change while an open order line uses it. */
unitRoutes.put('/c/:company/products/:id/units', async (c) => {
  const a = await requireErp(c, 'inventory.setup');
  const db = c.env.DB;
  const p = await loadStockProduct(db, a.companyId, c.req.param('id'));
  const { units } = await body(c, z.object({ units: z.array(z.object({ uom: zText(20).min(1, 'Name the unit'), factor: z.number().positive('Use a factor above zero').max(1_000_000) })).max(30) }));
  const seen = new Set<string>();
  for (const u of units) {
    const k = norm(u.uom);
    if (k === norm(p.uom ?? '')) throw new HttpError(400, `${u.uom} is the product’s own stock unit`);
    if (seen.has(k)) throw new HttpError(400, `${u.uom} is listed twice`);
    seen.add(k);
  }
  const before = await unitsOf(db, a.companyId, p.id);
  const changed = before.filter((b) => {
    const now_ = units.find((u) => norm(u.uom) === norm(b.uom));
    return !now_ || Math.abs(now_.factor - b.factor) > 1e-9;
  });
  for (const b of changed) {
    const open = await db
      .prepare("SELECT o.number FROM erp_po_lines l JOIN erp_purchase_orders o ON o.company_id = l.company_id AND o.id = l.po_id WHERE l.company_id = ? AND l.product_id = ? AND l.uom = ? COLLATE NOCASE AND l.received_qty < l.quantity - 1e-9 AND o.status IN ('draft','awaiting_approval','approved','sent','partially_received') LIMIT 1")
      .bind(a.companyId, p.id, b.uom)
      .first<{ number: string }>();
    if (open) throw new HttpError(409, `${open.number} orders ${p.number} in ${b.uom} and is still open: finish or change it before changing that unit`);
  }
  const t = now();
  await db.batch([
    db.prepare('DELETE FROM erp_uom_conversions WHERE company_id = ? AND product_id = ?').bind(a.companyId, p.id),
    ...units.map((u) => db.prepare('INSERT INTO erp_uom_conversions (company_id, product_id, uom, factor, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?)').bind(a.companyId, p.id, u.uom.trim(), u.factor, a.userId, t)),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'product.units_changed', entityType: 'product', entityId: p.id, summary: `${p.number}: units ${units.map((u) => `1 ${u.uom} = ${u.factor} ${p.uom}`).join(', ') || 'none'}`, before: { units: before }, after: { units }, at: t }),
  ]);
  return c.json({ stockUnit: p.uom, units: await unitsOf(db, a.companyId, p.id) });
});
