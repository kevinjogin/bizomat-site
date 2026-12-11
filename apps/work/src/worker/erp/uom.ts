// Units of measure on the server (batch B2; docs/erp/units-of-measure.md). A product's own conversions are records of the
// modules framework (object 'uom_conversion', approved by someone else); only active ones count. Standard conversions
// (grams to kilograms...) are built in (shared/erp-uom.ts). Used by purchase order lines, receipts and purchase returns:
// an order line in another unit is received into stock in the product's stock unit at the line's factor, fixed on the
// line at its first receipt so every receipt of the line uses the same one.

import { factorFor, normUnit, type UnitFactor } from '../../shared/erp-uom';

/** The active conversions of some products: product id -> (normalised unit -> factor). */
export async function productConversions(db: D1Database, companyId: string, productIds: (string | null | undefined)[]): Promise<Map<string, Map<string, number>>> {
  const ids = [...new Set(productIds.filter((p): p is string => !!p))];
  const out = new Map<string, Map<string, number>>();
  for (let i = 0; i < ids.length; i += 50) {
    const part = ids.slice(i, i + 50);
    const rows = await db
      .prepare(
        `SELECT json_extract(data_json, '$.product') AS product_id, json_extract(data_json, '$.unit') AS unit, json_extract(data_json, '$.factor') AS factor
           FROM erp_objects WHERE company_id = ? AND object = 'uom_conversion' AND status = 'active' AND json_extract(data_json, '$.product') IN (${part.map(() => '?').join(', ')})`,
      )
      .bind(companyId, ...part)
      .all<{ product_id: string; unit: string; factor: number }>();
    for (const r of rows.results) {
      if (!(Number(r.factor) > 0)) continue;
      const m = out.get(r.product_id) ?? new Map<string, number>();
      m.set(normUnit(r.unit), Number(r.factor));
      out.set(r.product_id, m);
    }
  }
  return out;
}

/** The factor of a unit for one product (1 and source 'none' when nothing converts it). */
export async function unitFactor(db: D1Database, companyId: string, productId: string, unit: string): Promise<UnitFactor> {
  const p = await db.prepare('SELECT uom FROM erp_products WHERE company_id = ? AND id = ?').bind(companyId, productId).first<{ uom: string }>();
  const stockUnit = p?.uom ?? 'each';
  const conv = (await productConversions(db, companyId, [productId])).get(productId) ?? new Map();
  return factorFor(unit, stockUnit, conv);
}

/** What a purchase order line puts into stock per unit ordered: the factor fixed at its first receipt, else today's. */
export interface LineUnit {
  stockUnit: string | null;
  factor: number;
  source: UnitFactor['source'] | 'fixed';
}

export async function lineUnits(db: D1Database, companyId: string, lines: { product_id: string | null; uom: string; stock_factor?: number | null; product_uom?: string | null }[]): Promise<LineUnit[]> {
  const conv = await productConversions(db, companyId, lines.map((l) => l.product_id));
  return lines.map((l) => {
    if (!l.product_id) return { stockUnit: null, factor: 1, source: 'same' };
    const stockUnit = l.product_uom ?? 'each';
    if (l.stock_factor && l.stock_factor > 0) return { stockUnit, factor: l.stock_factor, source: 'fixed' };
    const f = factorFor(l.uom, stockUnit, conv.get(l.product_id) ?? new Map());
    return { stockUnit, factor: f.factor, source: f.source };
  });
}
