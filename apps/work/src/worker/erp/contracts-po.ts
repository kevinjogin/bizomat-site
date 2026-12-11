// Purchase contracts and blanket purchase orders (batch B2; docs/erp/purchase-contracts.md). The contract is a
// modules-framework record (object 'pc_contract'); a purchase order released under it names it
// (erp_purchase_orders.contract_id). What has been released is read from those orders here, so the contract's released
// and remaining figures and every release check use the same numbers.

import { parseJson } from '../lib/util';

export interface ContractLine {
  product: string;
  agreedQty: number | null;
  unitPrice: number;
}

export interface Contract {
  id: string;
  number: string;
  status: string;
  supplier: string;
  kind: 'blanket' | 'price';
  currency: string;
  validFrom: string;
  validTo: string;
  valueCap: number | null;
  lines: ContractLine[];
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const str = (v: unknown) => (typeof v === 'string' ? v : '');

export async function loadContract(db: D1Database, companyId: string, id: string): Promise<Contract | null> {
  const row = await db.prepare("SELECT id, number, status, data_json FROM erp_objects WHERE company_id = ? AND object = 'pc_contract' AND id = ? AND archived_at IS NULL").bind(companyId, id).first<{ id: string; number: string; status: string; data_json: string }>();
  if (!row) return null;
  const d = parseJson<Record<string, unknown>>(row.data_json, {});
  const lines = await db.prepare('SELECT data_json FROM erp_object_lines WHERE company_id = ? AND record_id = ? ORDER BY position').bind(companyId, id).all<{ data_json: string }>();
  return {
    id: row.id,
    number: row.number,
    status: row.status,
    supplier: str(d.supplier),
    kind: d.kind === 'price' ? 'price' : 'blanket',
    currency: str(d.currency) || 'AUD',
    validFrom: str(d.validFrom),
    validTo: str(d.validTo),
    valueCap: typeof d.valueCap === 'number' && d.valueCap > 0 ? d.valueCap : null,
    lines: lines.results.map((l) => {
      const x = parseJson<Record<string, unknown>>(l.data_json, {});
      return { product: str(x.product), agreedQty: typeof x.agreedQty === 'number' && x.agreedQty > 0 ? x.agreedQty : null, unitPrice: num(x.unitPrice) };
    }),
  };
}

export interface Released {
  /** Quantity on orders not cancelled, by product. */
  qty: Map<string, number>;
  /** Net value (before tax) of those orders' contract lines. */
  value: number;
  orders: number;
}

/** What has been released under a contract: its purchase orders that are not cancelled (drafts included, so two
 * drafts cannot both take the last of the agreed quantity), optionally leaving one order out. */
export async function releasedUnder(db: D1Database, companyId: string, contractId: string, exceptPoId?: string): Promise<Released> {
  const rows = await db
    .prepare(
      `SELECT l.product_id, SUM(l.quantity) AS q, SUM(l.net_cents) AS v, COUNT(DISTINCT o.id) AS n FROM erp_purchase_orders o
         JOIN erp_po_lines l ON l.company_id = o.company_id AND l.po_id = o.id
        WHERE o.company_id = ? AND o.contract_id = ? AND o.status <> 'cancelled' AND o.id <> ? AND l.product_id IS NOT NULL GROUP BY l.product_id`,
    )
    .bind(companyId, contractId, exceptPoId ?? '')
    .all<{ product_id: string; q: number; v: number; n: number }>();
  const orders = await db.prepare("SELECT COUNT(*) AS n FROM erp_purchase_orders WHERE company_id = ? AND contract_id = ? AND status <> 'cancelled' AND id <> ?").bind(companyId, contractId, exceptPoId ?? '').first<{ n: number }>();
  const qty = new Map<string, number>();
  let value = 0;
  for (const r of rows.results) {
    qty.set(r.product_id, num(r.q));
    value += num(r.v);
  }
  return { qty, value, orders: orders?.n ?? 0 };
}

export interface ReleaseLine {
  productId: string | null;
  quantity: number;
  unitPriceCents: number;
  net: number;
}

/**
 * Why an order cannot be released (or stay released) under a contract, or null: the contract is active and the
 * supplier's, the order is dated within it and in its currency, each product on it is agreed, at the agreed price,
 * within what remains of a blanket order, and the value stays within the contract's limit.
 */
export function releaseRefusal(k: Contract, released: Released, po: { supplierId: string; orderDate: string; currency: string }, lines: ReleaseLine[]): string | null {
  if (k.status !== 'active') return `${k.number} is not active: only an active contract releases orders`;
  if (k.supplier !== po.supplierId) return `${k.number} is with another supplier`;
  if (po.orderDate < k.validFrom || po.orderDate > k.validTo) return `${k.number} runs from ${k.validFrom} to ${k.validTo}: the order date ${po.orderDate} is outside it`;
  if (po.currency !== k.currency) return `${k.number} is in ${k.currency}: the order must be too`;
  const agreed = new Map(k.lines.map((l) => [l.product, l]));
  const adding = new Map<string, number>();
  let value = 0;
  for (const l of lines) {
    if (!l.productId) continue;
    const a = agreed.get(l.productId);
    if (!a) continue;
    if (l.unitPriceCents !== a.unitPrice) return `A product on the order is priced at ${(l.unitPriceCents / 100).toFixed(2)}, not the agreed ${(a.unitPrice / 100).toFixed(2)}`;
    adding.set(l.productId, (adding.get(l.productId) ?? 0) + l.quantity);
    value += l.net;
  }
  if (!adding.size) return `None of the order's products is agreed in ${k.number}`;
  if (k.kind === 'blanket') {
    for (const [p, q] of adding) {
      const a = agreed.get(p)!;
      if (a.agreedQty === null) continue;
      const left = a.agreedQty - (released.qty.get(p) ?? 0);
      if (q > left + 1e-9) return `Only ${Math.max(0, Math.round(left * 1000) / 1000)} of a product remain${left === 1 ? 's' : ''} to be released under ${k.number}`;
    }
  }
  if (k.valueCap !== null && released.value + value > k.valueCap) return `${k.number} allows ${(k.valueCap / 100).toFixed(2)} ${k.currency} in all: this order would take it to ${((released.value + value) / 100).toFixed(2)}`;
  return null;
}
