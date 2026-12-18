// Transfer orders between sites (batch B2; docs/erp/transfer-orders.md; catalogue 46 and 53). A transfer order is a
// record of the modules framework (object tr_order, src/shared/erp-objects/defs/purchasing.ts): its fields, statuses,
// approval with segregation of duties and screens come from the definition; the stock it moves is done here, through
// StockOps, each step in one transaction.
//
//   approve    by a warehouse manager who did not make it (the framework's step)
//   ship       once: every line out of the sending warehouse (from the location, lot and serial given, else where most is
//              available, soonest expiry first, never quarantine) into the receiving warehouse's in-transit location,
//              reserved there for the order (erp_transfer_holds names each reservation), so nothing else can issue,
//              allocate or move it and it never counts as available. The stock value does not change.
//   receive    everything still on the road, or one product and quantity, into a location of the receiving warehouse
//              (the one given, else where the putaway rules put each product); in parts or in one go
//   write off  goods that will not arrive, by a warehouse manager who did not ship them: taken out of stock at their
//              value as an adjustment, with the reason (the Finance posting is recorded as planned, as for every
//              movement that changes stock value; nothing is posted)
//
// The order is received when nothing is left in transit. Each step checks the record's version inside its transaction,
// so two people acting on the same order at once never both succeed.

import { HttpError, newId } from '../lib/util';
import { can, segregation, type ErpAccess } from './access';
import { badState, eventStmt } from './util';
import { loadSettings } from './settings';
import { StockOps, onceStmt, q6, runStock, type StockKey } from './stock';
import { putawayFor } from './putaway';
import { guardFailed, versionGuard } from './objects/guards';
import { linesOf, statusStmts } from './objects/store';
import type { Data, Line, RecordRow } from './objects/engine';
import type { ObjectDef } from '../../shared/erp-objects';

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const str = (v: unknown) => (typeof v === 'string' ? v : '');
const EPS = 1e-9;
const fmt = (n: number) => String(q6(n));

interface Hold {
  reservation_id: string;
  line_position: number;
  product_id: string;
  from_location_id: string;
  transit_location_id: string;
  lot: string;
  serial: string;
  quantity: number;
  received_qty: number;
  written_off_qty: number;
}

/** Every reservation that holds goods in transit for the order. */
export async function holdsOf(db: D1Database, companyId: string, recordId: string): Promise<Hold[]> {
  const rows = await db.prepare('SELECT * FROM erp_transfer_holds WHERE company_id = ? AND record_id = ? ORDER BY line_position, created_at, rowid').bind(companyId, recordId).all<Hold>();
  return rows.results.map((h) => ({ ...h, quantity: q6(num(h.quantity)), received_qty: q6(num(h.received_qty)), written_off_qty: q6(num(h.written_off_qty)) }));
}

const open = (h: Hold) => q6(h.quantity - h.received_qty - h.written_off_qty);

/**
 * The computed quantities of the order and its lines from what was shipped, received and written off. Used by the
 * framework's hook on every save and by each step here, so the record always says what the stock says.
 */
export function totalsOf(lines: Line[], holds: Hold[]) {
  const per = new Map<number, { shipped: number; received: number; writtenOff: number }>();
  for (const h of holds) {
    const p = per.get(h.line_position) ?? { shipped: 0, received: 0, writtenOff: 0 };
    p.shipped += h.quantity;
    p.received += h.received_qty;
    p.writtenOff += h.written_off_qty;
    per.set(h.line_position, p);
  }
  let total = 0;
  let shipped = 0;
  let received = 0;
  let writtenOff = 0;
  const next = lines.map((l, i) => {
    const p = per.get(i) ?? { shipped: 0, received: 0, writtenOff: 0 };
    total += num(l.quantity);
    shipped += p.shipped;
    received += p.received;
    writtenOff += p.writtenOff;
    return { ...l, shipped: q6(p.shipped), received: q6(p.received), writtenOff: q6(p.writtenOff) };
  });
  return { lines: next, totals: { totalQty: q6(total), shippedQty: q6(shipped), receivedQty: q6(received), writtenOffQty: q6(writtenOff), inTransitQty: q6(shipped - received - writtenOff) } };
}

/** The receiving warehouse's in-transit location, made the first time goods are shipped there. */
export async function ensureTransit(db: D1Database, a: ErpAccess, warehouseId: string): Promise<{ id: string; code: string }> {
  const find = () => db.prepare('SELECT id, code FROM erp_locations WHERE company_id = ? AND warehouse_id = ? AND in_transit = 1').bind(a.companyId, warehouseId).first<{ id: string; code: string }>();
  const found = await find();
  if (found) return found;
  const taken = await db.prepare("SELECT code FROM erp_locations WHERE company_id = ? AND warehouse_id = ? AND code LIKE 'TRANSIT%'").bind(a.companyId, warehouseId).all<{ code: string }>();
  const used = new Set(taken.results.map((r) => r.code.toUpperCase()));
  let code = 'TRANSIT';
  for (let i = 2; used.has(code) && i < 100; i++) code = `TRANSIT-${i}`;
  const t = Date.now();
  // the unique index (one in-transit location per warehouse) makes a second shipper at the same moment insert nothing
  await db
    .prepare("INSERT OR IGNORE INTO erp_locations (id, company_id, warehouse_id, parent_id, code, name, level, kind, in_transit, created_by, created_at, updated_at) VALUES (?, ?, ?, NULL, ?, 'In transit (transfer orders)', 'zone', 'dispatch', 1, ?, ?, ?)")
    .bind(newId(), a.companyId, warehouseId, code, a.userId, t, t)
    .run();
  const made = await find();
  if (!made) throw new HttpError(409, 'Could not make the in-transit location: try again');
  return made;
}

interface Warehouse {
  id: string;
  code: string;
  name: string;
  archived_at: number | null;
}

async function warehouse(db: D1Database, companyId: string, id: string, what: string): Promise<Warehouse> {
  const w = await db.prepare('SELECT id, code, name, archived_at FROM erp_warehouses WHERE company_id = ? AND id = ?').bind(companyId, id).first<Warehouse>();
  if (!w) badState(`The ${what} warehouse is gone`);
  if (w.archived_at) badState(`Warehouse ${w.code} is archived`);
  return w;
}

/** A step's statements, run as one transaction; a change to the record meanwhile is a plain 409. */
async function run(db: D1Database, stmts: D1PreparedStatement[]) {
  try {
    await runStock(db, stmts);
  } catch (e) {
    if (guardFailed(e)) throw new HttpError(409, 'Someone changed this transfer order at the same moment: reload it and try again');
    throw e;
  }
}

/** The order's data and lines updated with the computed quantities, inside the step's transaction. */
function recordStmts(db: D1Database, a: ErpAccess, row: RecordRow, lines: Line[]) {
  return lines.map((l, i) => db.prepare('UPDATE erp_object_lines SET data_json = ? WHERE company_id = ? AND record_id = ? AND position = ?').bind(JSON.stringify(l), a.companyId, row.id, i));
}

interface StepInput {
  db: D1Database;
  a: ErpAccess;
  def: ObjectDef;
  row: RecordRow;
  data: Data;
}

// ------------------------------------------------------------------ ship

export async function shipTransfer(s: StepInput & { input: Data }) {
  const { db, a, def, row, data } = s;
  if (!can(a, 'inventory.operate')) throw new HttpError(403, 'Only people who move stock in the warehouse ship transfer orders');
  const lines = await linesOf(db, a.companyId, row.id);
  if (!lines.length) badState('Add the goods to transfer first');
  const from = await warehouse(db, a.companyId, str(data.fromWarehouse), 'sending');
  const to = await warehouse(db, a.companyId, str(data.toWarehouse), 'receiving');
  if (from.id === to.id) badState('The two warehouses are the same');
  const transit = await ensureTransit(db, a, to.id);
  const settings = await loadSettings(db, a.companyId);
  const ops = new StockOps(db, a, settings);
  const after: D1PreparedStatement[] = [];
  const holds: Hold[] = [];
  // what this shipment has already taken from each stock row (two lines may draw on the same place)
  const taken = new Map<string, number>();
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const productId = str(l.product);
    const p = await db.prepare('SELECT number, uom FROM erp_products WHERE company_id = ? AND id = ?').bind(a.companyId, productId).first<{ number: string; uom: string }>();
    if (!p) badState(`Line ${i + 1}: the product is gone`);
    const want = q6(num(l.quantity));
    const where: string[] = ['s.company_id = ?', 's.product_id = ?', 'l.warehouse_id = ?', 'l.archived_at IS NULL', "l.kind <> 'quarantine'", 'l.in_transit = 0', 's.on_hand - s.reserved > 1e-9'];
    const args: unknown[] = [a.companyId, productId, from.id];
    if (str(l.fromLocation)) {
      where.push('s.location_id = ?');
      args.push(str(l.fromLocation));
    }
    if (str(l.lot)) {
      where.push('s.lot = ?');
      args.push(str(l.lot));
    }
    if (str(l.serial)) {
      where.push('s.serial = ?');
      args.push(str(l.serial));
    }
    const rows = await db
      .prepare(`SELECT s.id, s.location_id, s.lot, s.serial, s.expiry, s.on_hand - s.reserved AS free, l.code FROM erp_stock s JOIN erp_locations l ON l.company_id = s.company_id AND l.id = s.location_id WHERE ${where.join(' AND ')} ORDER BY s.expiry IS NULL, s.expiry, free DESC, l.code LIMIT 500`)
      .bind(...args)
      .all<{ id: string; location_id: string; lot: string; serial: string; expiry: string | null; free: number; code: string }>();
    let left = want;
    for (const r of rows.results) {
      if (left <= EPS) break;
      const free = q6(num(r.free) - (taken.get(r.id) ?? 0));
      if (free <= EPS) continue;
      const q = q6(Math.min(free, left));
      taken.set(r.id, q6((taken.get(r.id) ?? 0) + q));
      left = q6(left - q);
      const key: StockKey = { productId, locationId: r.location_id, lot: r.lot, serial: r.serial };
      const inTransit: StockKey = { ...key, locationId: transit.id };
      const reservationId = newId();
      const m = { source: 'transfer' as const, sourceId: row.id, reference: row.number, reason: `Transfer to ${to.code}` };
      ops.relocate('transfer', key, transit.id, q, r.expiry, m);
      ops.reserve(inTransit, q, { ...m, reason: `In transit to ${to.code}` });
      after.push(
        db
          .prepare('INSERT INTO erp_reservations (id, company_id, stock_id, product_id, quantity, reference, created_by, created_at, updated_at) SELECT ?, ?, s.id, ?, ?, ?, ?, ?, ? FROM erp_stock s WHERE s.company_id = ? AND s.product_id = ? AND s.location_id = ? AND s.lot = ? AND s.serial = ?')
          .bind(reservationId, a.companyId, productId, q, `Transfer order ${row.number}: in transit to ${to.code}`, a.userId, ops.t, ops.t, a.companyId, productId, transit.id, r.lot, r.serial),
        db
          .prepare('INSERT INTO erp_transfer_holds (company_id, reservation_id, record_id, line_position, product_id, from_location_id, transit_location_id, lot, serial, quantity, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
          .bind(a.companyId, reservationId, row.id, i, productId, r.location_id, transit.id, r.lot, r.serial, q, ops.t),
      );
      holds.push({ reservation_id: reservationId, line_position: i, product_id: productId, from_location_id: r.location_id, transit_location_id: transit.id, lot: r.lot, serial: r.serial, quantity: q, received_qty: 0, written_off_qty: 0 });
    }
    if (left > EPS) {
      const at = str(l.fromLocation) ? ' at the location given' : ` in ${from.code}`;
      const lotText = str(l.serial) ? ` with serial ${str(l.serial)}` : str(l.lot) ? ` in lot ${str(l.lot)}` : '';
      badState(`Line ${i + 1}: only ${fmt(want - left)} ${p.uom || 'each'} of ${p.number}${lotText} is available${at}, not ${fmt(want)}. Change the order before approval, or cancel it and raise another.`);
    }
  }
  const worked = totalsOf(lines, holds);
  const next: Data = { ...data, ...worked.totals, shippedBy: a.userId, shippedAt: new Date(ops.t).toISOString().slice(0, 10) };
  const stmts = ops.all(
    [versionGuard(db, a.companyId, row.id, row.version), onceStmt(db, a.companyId, `tr_order.ship:${row.id}`, ops.t)],
    [...after, ...recordStmts(db, a, row, worked.lines), ...statusStmts(db, a, def, row, 'in_transit', `${def.label} ${row.number}: ${fmt(worked.totals.shippedQty)} shipped from ${from.code} to ${to.code}, in transit at ${to.code}/${transit.code}`, next)],
    { type: 'transfer', id: row.id },
  );
  await run(db, stmts);
  return { message: `Shipped: the goods are in transit at ${to.code}/${transit.code}, reserved for this order until they are received.` };
}

// ------------------------------------------------------------------ receive and write off

/** The open holds a quantity of one product (or everything) is taken from, in the order they were shipped. */
function portions(holds: Hold[], productId: string | null, quantity: number | null) {
  const openHolds = holds.filter((h) => open(h) > EPS && (!productId || h.product_id === productId));
  if (!openHolds.length) badState(productId ? 'None of that product is still in transit on this order' : 'Nothing is still in transit on this order');
  const products = new Set(openHolds.map((h) => h.product_id));
  if (quantity !== null && !productId && products.size > 1) throw new HttpError(400, 'Choose the product the quantity is of');
  const available = q6(openHolds.reduce((n, h) => n + open(h), 0));
  if (quantity !== null && quantity > available + EPS) throw new HttpError(400, `Only ${fmt(available)} of it is still in transit`);
  let left = quantity ?? available;
  const out: { hold: Hold; qty: number }[] = [];
  for (const h of openHolds) {
    if (left <= EPS) break;
    const q = q6(Math.min(open(h), left));
    out.push({ hold: h, qty: q });
    left = q6(left - q);
  }
  return out;
}

const qtyOf = (v: unknown) => {
  if (v === null || v === undefined || v === '') return null;
  const n = typeof v === 'number' ? v : Number(v);
  if (!Number.isFinite(n) || !(n > 0) || n > 1e9) throw new HttpError(400, 'Give a quantity above zero');
  return q6(n);
};
const idOf = (v: unknown) => (typeof v === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(v) ? v : null);

/** The order's step after a receipt or a write-off: received when nothing is left in transit. */
async function closeStmts(s: StepInput, lines: Line[], holds: Hold[], summary: string, extra: Data = {}) {
  const { db, a, def, row, data } = s;
  const worked = totalsOf(lines, holds);
  const next: Data = { ...data, ...worked.totals, ...extra };
  const done = worked.totals.inTransitQty <= EPS;
  const stmts = [...recordStmts(db, a, row, worked.lines)];
  if (done) stmts.push(...statusStmts(db, a, def, row, 'received', `${def.label} ${row.number}: ${summary}; everything has arrived or is written off`, next));
  else {
    stmts.push(db.prepare('UPDATE erp_objects SET data_json = ?, version = version + 1, updated_at = ? WHERE company_id = ? AND id = ? AND status = ?').bind(JSON.stringify(next), Date.now(), a.companyId, row.id, row.status));
    stmts.push(eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'record.updated', entityType: 'record', entityId: row.id, summary: `${def.label} ${row.number}: ${summary}; ${fmt(worked.totals.inTransitQty)} still in transit` }));
  }
  return { stmts, done, totals: worked.totals };
}

export async function receiveTransfer(s: StepInput & { input: Data }) {
  const { db, a, row, data, input } = s;
  if (!can(a, 'inventory.operate')) throw new HttpError(403, 'Only people who move stock in the warehouse receive transfer orders');
  const to = await warehouse(db, a.companyId, str(data.toWarehouse), 'receiving');
  const productId = idOf(input.product);
  const quantity = qtyOf(input.quantity);
  const locationId = idOf(input.location);
  let chosen: { id: string; label: string } | null = null;
  if (locationId) {
    const l = await db.prepare('SELECT id, code, warehouse_id, kind, in_transit, archived_at FROM erp_locations WHERE company_id = ? AND id = ?').bind(a.companyId, locationId).first<any>();
    if (!l) throw new HttpError(400, 'Choose a location in this company');
    if (l.warehouse_id !== to.id) throw new HttpError(400, `Choose a location in ${to.code}, the receiving warehouse`);
    if (l.archived_at) throw new HttpError(400, `Location ${l.code} is archived`);
    if (l.in_transit) throw new HttpError(400, 'Choose where the goods go, not the in-transit location');
    chosen = { id: l.id, label: `${to.code}/${l.code}` };
  }
  const holds = await holdsOf(db, a.companyId, row.id);
  const parts = portions(holds, productId, quantity);
  const settings = await loadSettings(db, a.companyId);
  const ops = new StockOps(db, a, settings);
  const after: D1PreparedStatement[] = [];
  const placed: string[] = [];
  for (const { hold, qty } of parts) {
    let dest = chosen;
    if (!dest) {
      const sug = await putawayFor(db, a.companyId, hold.product_id, to.id, qty);
      if (sug && sug.locationId !== hold.transit_location_id) dest = { id: sug.locationId, label: sug.label };
    }
    if (!dest) badState(`No location in ${to.code} to put the goods away: choose one`);
    const key: StockKey = { productId: hold.product_id, locationId: hold.transit_location_id, lot: hold.lot, serial: hold.serial };
    const st = await db.prepare('SELECT expiry FROM erp_stock WHERE company_id = ? AND product_id = ? AND location_id = ? AND lot = ? AND serial = ?').bind(a.companyId, key.productId, key.locationId, key.lot, key.serial).first<{ expiry: string | null }>();
    const m = { source: 'transfer' as const, sourceId: row.id, reference: row.number, reason: `Received from transfer order ${row.number}` };
    ops.reserve(key, -qty, { ...m, sourceId: hold.reservation_id });
    ops.relocate('transfer', key, dest.id, qty, st?.expiry ?? null, m);
    after.push(...holdStmts(db, a, hold, qty, 'received_qty', ops.t));
    hold.received_qty = q6(hold.received_qty + qty);
    placed.push(dest.label);
  }
  const total = q6(parts.reduce((n, p) => n + p.qty, 0));
  const lines = await linesOf(db, a.companyId, row.id);
  const where = [...new Set(placed)].join(', ');
  const closing = await closeStmts(s, lines, holds, `${fmt(total)} received into ${where}`);
  await run(db, ops.all([versionGuard(db, a.companyId, row.id, row.version)], [...after, ...closing.stmts], { type: 'transfer', id: row.id }));
  return { message: closing.done ? `Received into ${where}. Everything on the order has arrived.` : `Received ${fmt(total)} into ${where}. ${fmt(closing.totals.inTransitQty)} is still in transit.` };
}

/** The reservation released and the hold's quantity counted, both guarded by their CHECKs. */
function holdStmts(db: D1Database, a: ErpAccess, hold: Hold, qty: number, col: 'received_qty' | 'written_off_qty', t: number) {
  return [
    db
      .prepare("UPDATE erp_reservations SET released_qty = round(released_qty + ?, 6), status = CASE WHEN round(quantity - issued_qty - released_qty - ?, 6) <= 1e-9 THEN 'released' ELSE status END, updated_at = ? WHERE company_id = ? AND id = ? AND status = 'open'")
      .bind(qty, qty, t, a.companyId, hold.reservation_id),
    // its CHECK (received and written off never above what was shipped) fails a second receipt of the same goods whole
    db.prepare(`UPDATE erp_transfer_holds SET ${col} = round(${col} + ?, 6) WHERE company_id = ? AND reservation_id = ?`).bind(qty, a.companyId, hold.reservation_id),
  ];
}

export async function writeOffTransfer(s: StepInput & { input: Data }) {
  const { db, a, row, data, input } = s;
  if (!can(a, 'inventory.approve')) throw new HttpError(403, 'Only a warehouse manager writes off goods lost in transit');
  // the person who shipped the goods does not write them off (segregation of duties), unless alone in the company
  const sod = segregation(a, str(data.shippedBy) || null, 'shipped these goods');
  const productId = idOf(input.product);
  if (!productId) throw new HttpError(400, 'Choose the product that was lost');
  const quantity = qtyOf(input.quantity);
  if (quantity === null) throw new HttpError(400, 'Give the quantity lost');
  const reason = str(input.reason).trim().slice(0, 300);
  if (!reason) throw new HttpError(400, 'Say what happened');
  const holds = await holdsOf(db, a.companyId, row.id);
  const parts = portions(holds, productId, quantity);
  const settings = await loadSettings(db, a.companyId);
  const ops = new StockOps(db, a, settings);
  const after: D1PreparedStatement[] = [];
  for (const { hold, qty } of parts) {
    const key: StockKey = { productId: hold.product_id, locationId: hold.transit_location_id, lot: hold.lot, serial: hold.serial };
    const m = { source: 'transfer' as const, sourceId: row.id, reference: row.number, reason: `Lost in transit: ${reason}` };
    ops.reserve(key, -qty, { ...m, sourceId: hold.reservation_id });
    await ops.takeOut('adjust_out', key, qty, m);
    after.push(...holdStmts(db, a, hold, qty, 'written_off_qty', ops.t));
    hold.written_off_qty = q6(hold.written_off_qty + qty);
  }
  const lines = await linesOf(db, a.companyId, row.id);
  const p = await db.prepare('SELECT number FROM erp_products WHERE company_id = ? AND id = ?').bind(a.companyId, productId).first<{ number: string }>();
  const summary = `${fmt(quantity)} of ${p?.number ?? 'a product'} written off as lost in transit (${reason})${sod ? ', alone in the company: the segregation exception is recorded' : ''}`;
  const closing = await closeStmts(s, lines, holds, summary, sod ? { writeOffSodException: true } : {});
  await run(db, ops.all([versionGuard(db, a.companyId, row.id, row.version)], [...after, ...closing.stmts], { type: 'transfer', id: row.id }));
  return { message: `Written off: ${fmt(quantity)} of ${p?.number ?? 'the product'} is out of stock as lost in transit.${closing.done ? ' Nothing is left in transit, so the order is received.' : ''}` };
}

/** What was shipped on the order, where each part came from, and what has arrived. */
export async function inTransitRows(db: D1Database, a: ErpAccess, row: RecordRow) {
  const rows = await db
    .prepare(
      `SELECT h.*, p.number, p.name, p.uom, fl.code AS from_code, fw.code AS from_wh, tl.code AS transit_code, tw.code AS transit_wh
         FROM erp_transfer_holds h JOIN erp_products p ON p.company_id = h.company_id AND p.id = h.product_id
         JOIN erp_locations fl ON fl.company_id = h.company_id AND fl.id = h.from_location_id JOIN erp_warehouses fw ON fw.company_id = fl.company_id AND fw.id = fl.warehouse_id
         JOIN erp_locations tl ON tl.company_id = h.company_id AND tl.id = h.transit_location_id JOIN erp_warehouses tw ON tw.company_id = tl.company_id AND tw.id = tl.warehouse_id
        WHERE h.company_id = ? AND h.record_id = ? ORDER BY h.line_position, h.created_at, h.rowid`,
    )
    .bind(a.companyId, row.id)
    .all<any>();
  return rows.results.map((h) => ({
    product: `${h.number} ${h.name}`,
    from: `${h.from_wh}/${h.from_code}`,
    lot: h.serial ? `Serial ${h.serial}` : h.lot || '',
    unit: h.uom || 'each',
    shippedQty: q6(num(h.quantity)),
    receivedQty: q6(num(h.received_qty)),
    writtenOffQty: q6(num(h.written_off_qty)),
    inTransitQty: q6(num(h.quantity) - num(h.received_qty) - num(h.written_off_qty)),
  }));
}

// ------------------------------------------------------------------ the record's rules (the framework's hook)

/**
 * Checks a transfer order as it is saved and works out its quantities: two different warehouses that never change after
 * approval; stocked products; a location to take from inside the sending warehouse and outside quarantine; a serial
 * number for one unit of a product tracked by serial.
 */
export async function checkTransfer(db: D1Database, a: ErpAccess, recordId: string, data: Data, lines: Line[], before: RecordRow | null, beforeData: Data | null): Promise<Line[]> {
  const fromId = str(data.fromWarehouse);
  const toId = str(data.toWarehouse);
  if (fromId && fromId === toId) throw new HttpError(400, 'Choose two different warehouses');
  if (before && before.status !== 'draft' && beforeData && (str(beforeData.fromWarehouse) !== fromId || str(beforeData.toWarehouse) !== toId)) throw new HttpError(400, 'The warehouses of an approved transfer order do not change');
  const ids = [...new Set(lines.map((l) => str(l.product)).filter(Boolean))];
  const products = ids.length
    ? await db
        .prepare(`SELECT p.id, p.number, p.type, p.uom, COALESCE(ps.track_lots, 0) AS track_lots, COALESCE(ps.track_serials, 0) AS track_serials FROM erp_products p LEFT JOIN erp_product_stock ps ON ps.company_id = p.company_id AND ps.product_id = p.id WHERE p.company_id = ? AND p.id IN (${ids.map(() => '?').join(',')})`)
        .bind(a.companyId, ...ids)
        .all<any>()
    : { results: [] as any[] };
  const byId = new Map(products.results.map((p) => [p.id, p]));
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const p = byId.get(str(l.product));
    if (!p) throw new HttpError(400, `Line ${i + 1}: choose a product`);
    if (p.type === 'service') throw new HttpError(400, `Line ${i + 1}: ${p.number} is a service, which is not stocked`);
    if (!(num(l.quantity) > 0)) throw new HttpError(400, `Line ${i + 1}: give the quantity`);
    if (str(l.serial)) {
      if (!p.track_serials) throw new HttpError(400, `Line ${i + 1}: ${p.number} is not tracked by serial number`);
      if (Math.abs(num(l.quantity) - 1) > EPS) throw new HttpError(400, `Line ${i + 1}: a serial number is one unit`);
    }
    if (str(l.lot) && !p.track_lots) throw new HttpError(400, `Line ${i + 1}: ${p.number} is not tracked by lot`);
    if (str(l.fromLocation)) {
      const loc = await db.prepare('SELECT code, warehouse_id, kind, in_transit FROM erp_locations WHERE company_id = ? AND id = ?').bind(a.companyId, str(l.fromLocation)).first<any>();
      if (!loc || loc.warehouse_id !== fromId) throw new HttpError(400, `Line ${i + 1}: take the goods from a location in the sending warehouse`);
      if (loc.kind === 'quarantine') throw new HttpError(400, `Line ${i + 1}: ${loc.code} is a quarantine location: release the goods first`);
      if (loc.in_transit) throw new HttpError(400, `Line ${i + 1}: goods in transit are received on their own transfer order`);
    }
    l.unit = p.uom || 'each';
  }
  const holds = before ? await holdsOf(db, a.companyId, recordId) : [];
  const worked = totalsOf(lines, holds);
  Object.assign(data, worked.totals);
  return worked.lines;
}
