// Available to promise (batch B1, 11 Dec 2026; the Epicor-benchmark plan): the earliest date a quantity of a product can
// be promised to a customer without taking stock already promised to anyone else.
//
// From today's available stock (on hand outside quarantine, less what is reserved), each date's planned supply (open
// purchase order lines by their required date; manufacturing orders by their finish or required date) and demand
// (confirmed sales order lines not yet allocated or shipped, by their promised date; materials manufacturing orders still
// need, by their start date) make a projected balance. A quantity can be promised on the first date from which the
// balance never falls below it. Past-due supply and demand count today. Read only: nothing is reserved or promised here.
//
//   GET /c/:company/products/:id/atp?qty=&exclude=<sales order id>

import { Hono } from 'hono';
import type { AppEnv } from '../env';
import { HttpError } from '../lib/util';
import { requireErp } from './access';
import { availableByProduct, q6 } from './stock';
import { loadProduct } from './products';
import { todayIso } from './manufacturing';

export const atpRoutes = new Hono<AppEnv>();

export interface AtpEvent {
  date: string;
  kind: 'purchase' | 'production' | 'sales' | 'material';
  reference: string;
  quantity: number;
  balance: number;
}

export interface Atp {
  productId: string;
  quantity: number;
  availableToday: number;
  /** The first date the quantity can be promised; null when planned supply never covers it. */
  promiseDate: string | null;
  /** What could be promised today without hurting any later promise. */
  promisableToday: number;
  events: AtpEvent[];
}

export async function availableToPromise(db: D1Database, companyId: string, productId: string, quantity: number, excludeSoId?: string): Promise<Atp> {
  const today = todayIso();
  const stock = (await availableByProduct(db, companyId, [productId])).get(productId);
  const start = Math.max(0, stock?.available ?? 0);
  const [pos, mos, sales, mats] = await db.batch([
    db
      .prepare(
        `SELECT o.number, COALESCE(l.required_date, o.required_date, o.order_date) AS date, (l.quantity - l.received_qty) * l.stock_factor AS qty FROM erp_po_lines l JOIN erp_purchase_orders o ON o.company_id = l.company_id AND o.id = l.po_id
          WHERE l.company_id = ? AND l.product_id = ? AND o.status IN ('approved','sent','partially_received') AND l.received_qty < l.quantity - 1e-9`,
      )
      .bind(companyId, productId),
    db.prepare("SELECT number, COALESCE(finish_date, required_date, start_date) AS date, quantity - completed_qty AS qty FROM erp_mfg_orders WHERE company_id = ? AND product_id = ? AND status IN ('released','in_progress') AND quantity - completed_qty > 1e-9").bind(companyId, productId),
    db
      .prepare(
        `SELECT o.number, COALESCE(l.promised_date, o.promised_date, o.requested_date, o.order_date) AS date, l.quantity - l.shipped_qty - l.allocated_qty AS qty FROM erp_so_lines l JOIN erp_sales_orders o ON o.company_id = l.company_id AND o.id = l.so_id
          WHERE l.company_id = ? AND l.product_id = ? AND o.id <> ? AND o.status IN ('confirmed','partially_allocated','allocated','partially_shipped') AND l.quantity - l.shipped_qty - l.allocated_qty > 1e-9`,
      )
      .bind(companyId, productId, excludeSoId ?? ''),
    db
      .prepare(
        `SELECT mo.number, mo.start_date AS date, m.required_qty - m.issued_qty AS qty FROM erp_mo_materials m JOIN erp_mfg_orders mo ON mo.company_id = m.company_id AND mo.id = m.mo_id
          WHERE m.company_id = ? AND m.product_id = ? AND mo.status IN ('released','in_progress') AND m.required_qty - m.issued_qty > 1e-9`,
      )
      .bind(companyId, productId),
  ]);
  const at = (d: string | null) => (!d || d < today ? today : d);
  const raw: Omit<AtpEvent, 'balance'>[] = [
    ...(pos.results as any[]).map((r) => ({ date: at(r.date), kind: 'purchase' as const, reference: r.number, quantity: q6(r.qty) })),
    ...(mos.results as any[]).map((r) => ({ date: at(r.date), kind: 'production' as const, reference: r.number, quantity: q6(r.qty) })),
    ...(sales.results as any[]).map((r) => ({ date: at(r.date), kind: 'sales' as const, reference: r.number, quantity: -q6(r.qty) })),
    ...(mats.results as any[]).map((r) => ({ date: at(r.date), kind: 'material' as const, reference: r.number, quantity: -q6(r.qty) })),
  ];
  // on one date, demand before supply: a promise must not rely on supply that arrives later the same day
  raw.sort((x, y) => (x.date === y.date ? x.quantity - y.quantity : x.date < y.date ? -1 : 1));
  let balance = start;
  const events: AtpEvent[] = raw.map((e) => ({ ...e, balance: q6((balance += e.quantity)) }));
  // the lowest balance from each point on; a promise at a date takes the quantity from every later balance
  const minFrom: number[] = new Array(events.length + 1).fill(Infinity);
  for (let i = events.length - 1; i >= 0; i--) minFrom[i] = Math.min(events[i].balance, minFrom[i + 1]);
  const promisableToday = q6(Math.max(0, Math.min(start, minFrom[0])));
  let promiseDate: string | null = null;
  if (quantity <= promisableToday + 1e-9) promiseDate = today;
  else {
    for (let i = 0; i < events.length; i++) {
      // a date counts once all of its own events are in
      if (i + 1 < events.length && events[i + 1].date === events[i].date) continue;
      if (Math.min(events[i].balance, minFrom[i + 1]) >= quantity - 1e-9) {
        promiseDate = events[i].date;
        break;
      }
    }
  }
  return { productId, quantity, availableToday: q6(start), promiseDate, promisableToday, events };
}

atpRoutes.get('/c/:company/products/:id/atp', async (c) => {
  const a = await requireErp(c, 'products.view');
  const p = await loadProduct(c.env.DB, a.companyId, c.req.param('id'));
  const qty = Number(c.req.query('qty') ?? '1');
  if (!Number.isFinite(qty) || qty <= 0 || qty > 1e9) throw new HttpError(400, 'Give a quantity above zero');
  const r = await availableToPromise(c.env.DB, a.companyId, p.id, qty, (c.req.query('exclude') ?? '').slice(0, 64) || undefined);
  return c.json({
    ...r,
    uom: p.uom,
    note: r.promiseDate
      ? 'The first date the quantity can be promised without taking stock already promised to others, from stock, open purchase and manufacturing orders, and confirmed sales and material needs. Nothing is reserved by this check.'
      : 'Planned supply does not cover this quantity: raise a purchase or manufacturing order (or run MRP), then check again.',
  });
});
