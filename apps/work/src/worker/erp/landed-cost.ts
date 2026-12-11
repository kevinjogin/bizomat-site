// Landed cost (batch B2; docs/erp/landed-cost.md): freight, duty and other charges on a purchase order shared over the
// products received on it and added to their stock value through StockOps (a value-only movement, 'landed_cost').
// The share of goods that are no longer in stock is shown and left out, so stock is never valued above what is held.
// Quantities are in the product's stock unit (a receipt line's stock_qty: units of measure, uom.ts).
// Weighted average: the part still held is the product's quantity in stock, at most what was received on the order.
// FIFO: the open cost layers made by this order's receipts, whose unit cost goes up.

import type { ErpAccess } from './access';
import type { ErpSettings } from './settings';
import { StockOps } from './stock';

export interface ShareRow {
  productId: string;
  product: string;
  locationId: string;
  received: number;
  basis: number;
  share: number;
  toStock: number;
  alreadyIssued: number;
  layers: { id: string; remaining: number }[];
}

/** Whole cents shared in proportion to weights, the leftover cents to the largest remainders, so the parts add up. */
export function shareCents(total: number, weights: number[]): number[] {
  const sum = weights.reduce((n, w) => n + w, 0);
  if (!(sum > 0)) return weights.map(() => 0);
  const raw = weights.map((w) => (total * w) / sum);
  const out = raw.map((r) => Math.floor(r));
  let left = total - out.reduce((n, v) => n + v, 0);
  const order = raw.map((r, i) => ({ i, f: r - Math.floor(r) })).sort((a, b) => b.f - a.f || a.i - b.i);
  for (const o of order) {
    if (left <= 0) break;
    out[o.i] += 1;
    left -= 1;
  }
  return out;
}

/** How a total of charges is shared over the products received on a purchase order, and how much of each goes to stock now. */
export async function shareCharges(db: D1Database, companyId: string, settings: ErpSettings, poId: string, total: number, method: 'value' | 'quantity'): Promise<ShareRow[]> {
  const rows = await db
    .prepare(
      `SELECT rl.product_id, p.number || ' ' || p.name AS product, MIN(rl.location_id) AS location_id, SUM(COALESCE(rl.stock_qty, rl.accepted_qty)) AS qty, SUM(COALESCE(rl.stock_qty, rl.accepted_qty) * COALESCE(rl.unit_cost_cents, 0)) AS value
         FROM erp_receipt_lines rl JOIN erp_receipts r ON r.company_id = rl.company_id AND r.id = rl.receipt_id
         JOIN erp_products p ON p.company_id = rl.company_id AND p.id = rl.product_id
        WHERE rl.company_id = ? AND r.po_id = ? AND rl.product_id IS NOT NULL AND rl.accepted_qty > 0 AND rl.location_id IS NOT NULL
        GROUP BY rl.product_id ORDER BY p.name, p.number`,
    )
    .bind(companyId, poId)
    .all<{ product_id: string; product: string; location_id: string; qty: number; value: number }>();
  const list = rows.results;
  const shares = shareCents(total, list.map((r) => (method === 'quantity' ? r.qty : r.value)));
  const out: ShareRow[] = [];
  for (let i = 0; i < list.length; i++) {
    const r = list[i];
    let fraction: number;
    let layers: { id: string; remaining: number }[] = [];
    if ((settings.costingMethod ?? 'weighted_average') === 'fifo') {
      const ls = await db
        .prepare(
          `SELECT l.id, l.qty_in, l.qty_remaining FROM erp_cost_layers l JOIN erp_stock_moves m ON m.company_id = l.company_id AND m.id = l.source_move_id
            JOIN erp_receipts rc ON rc.company_id = m.company_id AND rc.id = m.source_id
            WHERE l.company_id = ? AND l.product_id = ? AND m.source_type = 'receipt' AND rc.po_id = ?`,
        )
        .bind(companyId, r.product_id, poId)
        .all<{ id: string; qty_in: number; qty_remaining: number }>();
      const inQty = ls.results.reduce((n, l) => n + l.qty_in, 0);
      const remaining = ls.results.reduce((n, l) => n + Math.max(0, l.qty_remaining), 0);
      fraction = inQty > 0 ? Math.min(1, remaining / inQty) : 0;
      layers = ls.results.filter((l) => l.qty_remaining > 1e-9).map((l) => ({ id: l.id, remaining: l.qty_remaining }));
    } else {
      const v = await db.prepare('SELECT qty FROM erp_valuation WHERE company_id = ? AND product_id = ?').bind(companyId, r.product_id).first<{ qty: number }>();
      fraction = r.qty > 0 ? Math.max(0, Math.min(1, (v?.qty ?? 0) / r.qty)) : 0;
    }
    const toStock = Math.round(shares[i] * fraction);
    out.push({ productId: r.product_id, product: r.product, locationId: r.location_id, received: r.qty, basis: method === 'quantity' ? r.qty : Math.round(r.value), share: shares[i], toStock, alreadyIssued: shares[i] - toStock, layers });
  }
  return out;
}

/** The stock statements that add the charges to stock: one value-only movement per product. */
export async function applyCharges(db: D1Database, a: ErpAccess, settings: ErpSettings, rows: ShareRow[], source: { id: string; number: string }) {
  const ops = new StockOps(db, a, settings);
  for (const r of rows) {
    if (r.toStock <= 0) continue;
    await ops.addValue('landed_cost', { productId: r.productId, locationId: r.locationId }, r.toStock, { source: 'landed_cost', sourceId: source.id, reference: source.number, reason: 'Landed cost added to goods received', layers: r.layers });
  }
  return ops.all([], [], { type: 'landed_cost', id: source.id });
}
