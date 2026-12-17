// Putaway rules (batch B2; docs/erp/putaway-rules.md; catalogue 49). Where received goods go when nobody chooses a
// location. The order, the same everywhere (a goods receipt in purchasing.ts, the receipt screen, Try a product):
//
//   1. the product's own default location (its stock settings): a person chose it for this product
//   2. the company's putaway rules, in their order: the first rule that matches the product and finds a place wins
//   3. the open location where the product is already stored the most
//   4. the warehouse's receiving area
//
// A rule matches every product, a product type, a category or a family, and points at a location (often a zone or a
// rack). It puts the goods away:
//   fixed         in that location itself
//   with_product  in the place inside it that already holds the most of the product
//   free_space    in the place inside it with the most free space (only places with a capacity count)
// A location's capacity is in stock units of any product; free space is the capacity less everything on hand there.
// When the quantity is known, a place without room for all of it is passed over, and so is a rule that finds none:
// the next rule is tried. Quarantine, work in progress and dispatch locations are never chosen.
//
// Setting up rules needs inventory.setup; reading them and trying a product needs inventory.view. Rules move no stock,
// so they need no approval; every change is in the audit trail.

import { Hono } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, body, newId, notFound, now } from '../lib/util';
import { can, requireErp } from './access';
import { PRODUCT_TYPES, TYPE_LABELS, badState, eventStmt, zId, zText } from './util';
import { q6 } from './stock';

export const putawayRoutes = new Hono<AppEnv>();

export const PUTAWAY_MATCH = ['any', 'type', 'category', 'family'] as const;
export const PUTAWAY_STRATEGIES = ['fixed', 'with_product', 'free_space'] as const;
export const MATCH_LABELS: Record<(typeof PUTAWAY_MATCH)[number], string> = { any: 'Every product', type: 'Product type', category: 'Category', family: 'Family' };
export const STRATEGY_LABELS: Record<(typeof PUTAWAY_STRATEGIES)[number], string> = {
  fixed: 'In this location',
  with_product: 'With the same product, inside it',
  free_space: 'Where there is most free space, inside it',
};
/** The kinds of location a putaway may choose. */
const STOCKABLE = ['normal', 'finished_goods', 'receiving'];
const MAX_RULES = 200;

export interface Putaway {
  locationId: string;
  label: string;
  reason: string;
  ruleId?: string | null;
}

/** One step of working out a suggestion, for Try a product: what was looked at and what it found. */
export interface PutawayStep {
  step: string;
  outcome: string;
  chosen: boolean;
}

const label = (l: { code: string; name: string; warehouse_code?: string | null }) => `${l.warehouse_code ? `${l.warehouse_code}/` : ''}${l.code}${l.name ? ` ${l.name}` : ''}`;

interface Place {
  id: string;
  code: string;
  name: string;
  kind: string;
  capacity: number | null;
  warehouse_code: string;
  used: number;
  mine: number;
}

/** The location and every open location inside it, with what each holds in all and of this product. */
async function placesIn(db: D1Database, companyId: string, locationId: string, productId: string): Promise<Place[]> {
  const rows = await db
    .prepare(
      `WITH RECURSIVE sub(id, depth) AS (
         SELECT id, 0 FROM erp_locations WHERE company_id = ? AND id = ?
         UNION ALL
         SELECT l.id, sub.depth + 1 FROM erp_locations l JOIN sub ON l.parent_id = sub.id WHERE l.company_id = ? AND sub.depth < 10
       )
       SELECT l.id, l.code, l.name, l.kind, l.capacity, w.code AS warehouse_code,
              (SELECT COALESCE(SUM(s.on_hand), 0) FROM erp_stock s WHERE s.company_id = l.company_id AND s.location_id = l.id) AS used,
              (SELECT COALESCE(SUM(s.on_hand), 0) FROM erp_stock s WHERE s.company_id = l.company_id AND s.location_id = l.id AND s.product_id = ?) AS mine
         FROM sub JOIN erp_locations l ON l.company_id = ? AND l.id = sub.id
         JOIN erp_warehouses w ON w.company_id = l.company_id AND w.id = l.warehouse_id
        WHERE l.archived_at IS NULL AND w.archived_at IS NULL
        ORDER BY l.code COLLATE NOCASE LIMIT 2000`,
    )
    .bind(companyId, locationId, companyId, productId, companyId)
    .all<any>();
  return rows.results.map((r) => ({ ...r, capacity: r.capacity === null || r.capacity === undefined ? null : Number(r.capacity), used: q6(Number(r.used)), mine: q6(Number(r.mine)) }));
}

const free = (p: Place) => (p.capacity === null ? null : q6(p.capacity - p.used));
/** Room for the quantity (any room when it is not known); a place without a capacity always has room. */
const hasRoom = (p: Place, qty: number | null) => {
  const f = free(p);
  return f === null || (f > 1e-9 && (qty === null || f + 1e-9 >= qty));
};
const roomText = (p: Place) => (p.capacity === null ? 'no capacity set' : `${free(p)} of ${p.capacity} free`);

interface RuleRow {
  id: string;
  seq: number;
  name: string;
  match_kind: (typeof PUTAWAY_MATCH)[number];
  match_value: string;
  warehouse_id: string;
  location_id: string;
  strategy: (typeof PUTAWAY_STRATEGIES)[number];
}

const matches = (r: RuleRow, p: { type: string; category: string; family: string }) => {
  if (r.match_kind === 'any') return true;
  const v = (r.match_kind === 'type' ? p.type : r.match_kind === 'category' ? p.category : p.family) ?? '';
  return v.trim().toLowerCase() === r.match_value.trim().toLowerCase();
};

/** What a rule finds for the product, or why it finds nothing. */
async function tryRule(db: D1Database, companyId: string, r: RuleRow, productId: string, qty: number | null): Promise<{ place: Place | null; why: string }> {
  const places = await placesIn(db, companyId, r.location_id, productId);
  const target = places.find((p) => p.id === r.location_id);
  if (!target) return { place: null, why: 'Its location is archived, or in an archived warehouse' };
  const usable = places.filter((p) => STOCKABLE.includes(p.kind));
  if (r.strategy === 'fixed') {
    if (!STOCKABLE.includes(target.kind)) return { place: null, why: `${label(target)} is a ${target.kind.replace('_', ' ')} location` };
    if (!hasRoom(target, qty)) return { place: null, why: `${label(target)} has no room (${roomText(target)})` };
    return { place: target, why: '' };
  }
  if (r.strategy === 'with_product') {
    const holding = usable.filter((p) => p.mine > 1e-9).sort((a, b) => b.mine - a.mine || a.code.localeCompare(b.code));
    if (!holding.length) return { place: null, why: 'Nothing inside it holds the product yet' };
    const fit = holding.find((p) => hasRoom(p, qty));
    return fit ? { place: fit, why: '' } : { place: null, why: 'The places holding the product have no room' };
  }
  const sized = usable.filter((p) => p.capacity !== null);
  if (!sized.length) return { place: null, why: 'No location inside it has a capacity set' };
  const fit = sized.filter((p) => hasRoom(p, qty)).sort((a, b) => free(b)! - free(a)! || a.code.localeCompare(b.code));
  return fit.length ? { place: fit[0], why: '' } : { place: null, why: qty === null ? 'Every location inside it is full' : `No location inside it has room for ${qty}` };
}

/**
 * The suggested location for a product (in one warehouse when given; for a quantity in stock units when given). When
 * `steps` is passed, each step tried is added to it, for Try a product.
 */
export async function putawayFor(db: D1Database, companyId: string, productId: string, warehouseId?: string | null, qty?: number | null, steps?: PutawayStep[]): Promise<Putaway | null> {
  const note = (step: string, outcome: string, chosen = false) => steps?.push({ step, outcome, chosen });
  const amount = qty === undefined || qty === null || !(qty > 0) ? null : q6(qty);
  const wh = warehouseId ? ' AND l.warehouse_id = ?' : '';
  const whArgs = warehouseId ? [warehouseId] : [];

  // 1. the product's own default location
  const def = await db
    .prepare(`SELECT l.id, l.code, l.name, w.code AS warehouse_code FROM erp_product_stock ps JOIN erp_locations l ON l.company_id = ps.company_id AND l.id = ps.default_location_id JOIN erp_warehouses w ON w.company_id = l.company_id AND w.id = l.warehouse_id WHERE ps.company_id = ? AND ps.product_id = ? AND l.archived_at IS NULL AND w.archived_at IS NULL${wh}`)
    .bind(companyId, productId, ...whArgs)
    .first<{ id: string; code: string; name: string; warehouse_code: string }>();
  if (def) {
    note('The product’s default location', label(def), true);
    return { locationId: def.id, label: label(def), reason: 'The product’s default location', ruleId: null };
  }
  note('The product’s default location', 'None set', false);

  // 2. the company's rules, in order
  const product = await db.prepare('SELECT type, category, family FROM erp_products WHERE company_id = ? AND id = ?').bind(companyId, productId).first<{ type: string; category: string; family: string }>();
  if (product) {
    const rules = await db
      .prepare(`SELECT r.* FROM erp_putaway_rules r WHERE r.company_id = ? AND r.archived_at IS NULL AND r.active = 1${warehouseId ? ' AND r.warehouse_id = ?' : ''} ORDER BY r.seq, r.created_at LIMIT ${MAX_RULES}`)
      .bind(companyId, ...whArgs)
      .all<RuleRow>();
    for (const r of rules.results) {
      const step = `Rule ${r.seq}: ${r.name}`;
      if (!matches(r, product)) {
        note(step, 'Does not match the product', false);
        continue;
      }
      const found = await tryRule(db, companyId, r, productId, amount);
      if (!found.place) {
        note(step, found.why, false);
        continue;
      }
      const p = found.place;
      const extra = r.strategy === 'with_product' ? ` (${p.mine} of the product there)` : r.strategy === 'free_space' ? ` (${free(p)} free)` : '';
      note(step, `${label(p)}${extra}`, true);
      return { locationId: p.id, label: label(p), reason: `Putaway rule ${r.seq}: ${r.name}${extra}`, ruleId: r.id };
    }
    if (!rules.results.length) note('Putaway rules', 'No active rules', false);
  }

  // 3. where it is stored the most
  const most = await db
    .prepare(`SELECT l.id, l.code, l.name, w.code AS warehouse_code, SUM(s.on_hand) AS q FROM erp_stock s JOIN erp_locations l ON l.company_id = s.company_id AND l.id = s.location_id JOIN erp_warehouses w ON w.company_id = l.company_id AND w.id = l.warehouse_id WHERE s.company_id = ? AND s.product_id = ? AND s.on_hand > 0 AND l.archived_at IS NULL AND l.kind IN ('normal','finished_goods')${wh} GROUP BY l.id ORDER BY q DESC, l.code LIMIT 1`)
    .bind(companyId, productId, ...whArgs)
    .first<{ id: string; code: string; name: string; warehouse_code: string; q: number }>();
  if (most) {
    note('Where it is stored the most', label(most), true);
    return { locationId: most.id, label: label(most), reason: `Where it is stored the most (${q6(most.q)} on hand)`, ruleId: null };
  }
  note('Where it is stored the most', 'Not stored anywhere yet', false);

  // 4. the receiving area
  const recv = await db
    .prepare(`SELECT l.id, l.code, l.name, w.code AS warehouse_code FROM erp_locations l JOIN erp_warehouses w ON w.company_id = l.company_id AND w.id = l.warehouse_id WHERE l.company_id = ? AND l.kind = 'receiving' AND l.archived_at IS NULL AND w.archived_at IS NULL${wh} ORDER BY l.code LIMIT 1`)
    .bind(companyId, ...whArgs)
    .first<{ id: string; code: string; name: string; warehouse_code: string }>();
  if (recv) {
    note('The receiving area', label(recv), true);
    return { locationId: recv.id, label: label(recv), reason: 'The receiving area: the product is not stored anywhere yet', ruleId: null };
  }
  note('The receiving area', 'No receiving location', false);
  return null;
}

// ------------------------------------------------------------------ the routes

putawayRoutes.get('/c/:company/inventory/putaway', async (c) => {
  const a = await requireErp(c, 'inventory.view');
  const ids = (c.req.query('productIds') ?? '').split(',').map((x) => x.trim()).filter((x) => /^[A-Za-z0-9_-]{1,64}$/.test(x)).slice(0, 100);
  const warehouseId = c.req.query('warehouseId') || null;
  const out: Record<string, Putaway | null> = {};
  for (const id of ids) out[id] = await putawayFor(c.env.DB, a.companyId, id, warehouseId);
  return c.json({ suggestions: out });
});

/** Try a product: the suggestion for it (and a quantity), with every step tried and what each found. */
putawayRoutes.get('/c/:company/inventory/putaway/try', async (c) => {
  const a = await requireErp(c, 'inventory.view');
  const productId = (c.req.query('productId') ?? '').slice(0, 64);
  const p = await c.env.DB.prepare('SELECT id, number, name, uom FROM erp_products WHERE company_id = ? AND id = ? AND archived_at IS NULL').bind(a.companyId, productId).first<any>();
  if (!p) throw notFound('Product');
  const qtyText = c.req.query('qty');
  const qty = qtyText ? Number(qtyText) : null;
  if (qty !== null && !(Number.isFinite(qty) && qty > 0 && qty <= 1e9)) throw new HttpError(400, 'Give a quantity above zero');
  const steps: PutawayStep[] = [];
  const suggestion = await putawayFor(c.env.DB, a.companyId, p.id, c.req.query('warehouseId') || null, qty, steps);
  return c.json({ product: { id: p.id, number: p.number, name: p.name, uom: p.uom || 'each' }, qty, suggestion, steps });
});

const ruleDTO = (r: any) => ({
  id: r.id,
  seq: r.seq,
  name: r.name,
  matchKind: r.match_kind,
  matchLabel: MATCH_LABELS[r.match_kind as keyof typeof MATCH_LABELS] ?? r.match_kind,
  matchValue: r.match_value,
  matchValueLabel: r.match_kind === 'type' ? (TYPE_LABELS[r.match_value as keyof typeof TYPE_LABELS] ?? r.match_value) : r.match_value,
  warehouseId: r.warehouse_id,
  warehouseCode: r.warehouse_code,
  locationId: r.location_id,
  location: label({ code: r.location_code, name: r.location_name, warehouse_code: r.warehouse_code }),
  locationArchived: !!r.location_archived,
  strategy: r.strategy,
  strategyLabel: STRATEGY_LABELS[r.strategy as keyof typeof STRATEGY_LABELS] ?? r.strategy,
  active: !!r.active,
});

// the location's code and name under their own names: l.name would hide the rule's own name
const RULE_SELECT = `SELECT r.*, l.code AS location_code, l.name AS location_name, l.archived_at AS location_archived, w.code AS warehouse_code
  FROM erp_putaway_rules r JOIN erp_locations l ON l.company_id = r.company_id AND l.id = r.location_id JOIN erp_warehouses w ON w.company_id = r.company_id AND w.id = r.warehouse_id`;

putawayRoutes.get('/c/:company/inventory/putaway-rules', async (c) => {
  const a = await requireErp(c, 'inventory.view');
  const db = c.env.DB;
  const rows = await db.prepare(`${RULE_SELECT} WHERE r.company_id = ? AND r.archived_at IS NULL ORDER BY r.seq, r.created_at LIMIT ${MAX_RULES}`).bind(a.companyId).all<any>();
  // the categories and families the company's products use, to choose from
  const cats = await db.prepare("SELECT DISTINCT category AS v FROM erp_products WHERE company_id = ? AND archived_at IS NULL AND category <> '' ORDER BY category COLLATE NOCASE LIMIT 500").bind(a.companyId).all<{ v: string }>();
  const fams = await db.prepare("SELECT DISTINCT family AS v FROM erp_products WHERE company_id = ? AND archived_at IS NULL AND family <> '' ORDER BY family COLLATE NOCASE LIMIT 500").bind(a.companyId).all<{ v: string }>();
  return c.json({
    rules: rows.results.map(ruleDTO),
    can: { setup: can(a, 'inventory.setup') },
    matchKinds: PUTAWAY_MATCH.map((v) => ({ value: v, label: MATCH_LABELS[v] })),
    strategies: PUTAWAY_STRATEGIES.map((v) => ({ value: v, label: STRATEGY_LABELS[v] })),
    types: PRODUCT_TYPES.filter((t) => t !== 'service').map((v) => ({ value: v, label: TYPE_LABELS[v] })),
    categories: cats.results.map((x) => x.v),
    families: fams.results.map((x) => x.v),
  });
});

const ruleFields = z.object({
  name: zText(120).min(1),
  matchKind: z.enum(PUTAWAY_MATCH),
  matchValue: zText(120).optional(),
  locationId: zId,
  strategy: z.enum(PUTAWAY_STRATEGIES),
  active: z.boolean().optional(),
});

/** Checks a rule's match and location; returns the cleaned match value and the location's warehouse. */
async function checkRule(db: D1Database, companyId: string, x: { matchKind: (typeof PUTAWAY_MATCH)[number]; matchValue?: string; locationId: string; strategy: (typeof PUTAWAY_STRATEGIES)[number] }) {
  const value = x.matchKind === 'any' ? '' : (x.matchValue ?? '').trim();
  if (x.matchKind !== 'any' && !value) throw new HttpError(400, `Choose the ${MATCH_LABELS[x.matchKind].toLowerCase()} the rule is for`);
  if (x.matchKind === 'type' && !(PRODUCT_TYPES as readonly string[]).includes(value)) throw new HttpError(400, 'Choose a product type');
  if (x.matchKind === 'type' && value === 'service') throw new HttpError(400, 'Services are not stocked');
  const l = await db
    .prepare('SELECT l.id, l.code, l.kind, l.warehouse_id, l.archived_at, w.archived_at AS warehouse_archived FROM erp_locations l JOIN erp_warehouses w ON w.company_id = l.company_id AND w.id = l.warehouse_id WHERE l.company_id = ? AND l.id = ?')
    .bind(companyId, x.locationId)
    .first<any>();
  if (!l) throw notFound('Location');
  if (l.archived_at || l.warehouse_archived) badState(`Location ${l.code} is archived`);
  if (x.strategy === 'fixed' && !STOCKABLE.includes(l.kind)) throw new HttpError(400, `Goods are never put away in a ${String(l.kind).replace('_', ' ')} location: choose a normal, finished goods or receiving location`);
  if (['quarantine', 'dispatch', 'work_in_progress'].includes(l.kind) && x.strategy !== 'fixed') throw new HttpError(400, `Goods are never put away inside a ${String(l.kind).replace('_', ' ')} location`);
  return { value, warehouseId: l.warehouse_id as string };
}

putawayRoutes.post('/c/:company/inventory/putaway-rules', async (c) => {
  const a = await requireErp(c, 'inventory.setup');
  const db = c.env.DB;
  const input = await body(c, ruleFields);
  const { value, warehouseId } = await checkRule(db, a.companyId, input);
  const count = await db.prepare('SELECT COUNT(*) AS n, COALESCE(MAX(seq), 0) AS top FROM erp_putaway_rules WHERE company_id = ? AND archived_at IS NULL').bind(a.companyId).first<{ n: number; top: number }>();
  if ((count?.n ?? 0) >= MAX_RULES) badState(`A company has at most ${MAX_RULES} putaway rules: archive one first`);
  const id = newId();
  const t = now();
  const seq = (count?.top ?? 0) + 1;
  await db.batch([
    db
      .prepare('INSERT INTO erp_putaway_rules (id, company_id, seq, name, match_kind, match_value, warehouse_id, location_id, strategy, active, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, a.companyId, seq, input.name, input.matchKind, value, warehouseId, input.locationId, input.strategy, input.active === false ? 0 : 1, a.userId, t, t),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'putaway_rule.created', entityType: 'putaway_rule', entityId: id, summary: `Putaway rule ${seq} ${input.name} added`, after: { ...input, matchValue: value }, at: t }),
  ]);
  const row = await db.prepare(`${RULE_SELECT} WHERE r.company_id = ? AND r.id = ?`).bind(a.companyId, id).first<any>();
  return c.json(ruleDTO(row), 201);
});

putawayRoutes.patch('/c/:company/inventory/putaway-rules/:id', async (c) => {
  const a = await requireErp(c, 'inventory.setup');
  const db = c.env.DB;
  const r = await db.prepare('SELECT * FROM erp_putaway_rules WHERE company_id = ? AND id = ? AND archived_at IS NULL').bind(a.companyId, c.req.param('id')).first<any>();
  if (!r) throw notFound('Putaway rule');
  const input = await body(c, ruleFields.partial().extend({ archived: z.boolean().optional() }));
  const t = now();
  if (input.archived) {
    await db.batch([
      db.prepare('UPDATE erp_putaway_rules SET archived_at = ?, updated_at = ? WHERE company_id = ? AND id = ? AND archived_at IS NULL').bind(t, t, a.companyId, r.id),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'putaway_rule.archived', entityType: 'putaway_rule', entityId: r.id, summary: `Putaway rule ${r.seq} ${r.name} archived`, at: t }),
    ]);
    return c.json({ ok: true });
  }
  const next = {
    name: input.name ?? r.name,
    matchKind: input.matchKind ?? r.match_kind,
    matchValue: input.matchValue ?? (input.matchKind && input.matchKind !== r.match_kind ? '' : r.match_value),
    locationId: input.locationId ?? r.location_id,
    strategy: input.strategy ?? r.strategy,
    active: input.active ?? !!r.active,
  };
  const { value, warehouseId } = await checkRule(db, a.companyId, next);
  await db.batch([
    db
      .prepare('UPDATE erp_putaway_rules SET name = ?, match_kind = ?, match_value = ?, warehouse_id = ?, location_id = ?, strategy = ?, active = ?, updated_at = ? WHERE company_id = ? AND id = ?')
      .bind(next.name, next.matchKind, value, warehouseId, next.locationId, next.strategy, next.active ? 1 : 0, t, a.companyId, r.id),
    eventStmt(db, {
      companyId: a.companyId,
      actorId: a.userId,
      action: 'putaway_rule.updated',
      entityType: 'putaway_rule',
      entityId: r.id,
      summary: `Putaway rule ${r.seq} ${next.name} ${input.active === false ? 'paused' : input.active === true && !r.active ? 'resumed' : 'changed'}`,
      before: { name: r.name, matchKind: r.match_kind, matchValue: r.match_value, locationId: r.location_id, strategy: r.strategy, active: !!r.active },
      after: { ...next, matchValue: value },
      at: t,
    }),
  ]);
  const row = await db.prepare(`${RULE_SELECT} WHERE r.company_id = ? AND r.id = ?`).bind(a.companyId, r.id).first<any>();
  return c.json(ruleDTO(row));
});

/** Moves a rule one place up or down: the two rules swap their order numbers. */
putawayRoutes.post('/c/:company/inventory/putaway-rules/:id/move', async (c) => {
  const a = await requireErp(c, 'inventory.setup');
  const db = c.env.DB;
  const input = await body(c, z.object({ direction: z.enum(['up', 'down']) }));
  const r = await db.prepare('SELECT id, seq, name FROM erp_putaway_rules WHERE company_id = ? AND id = ? AND archived_at IS NULL').bind(a.companyId, c.req.param('id')).first<any>();
  if (!r) throw notFound('Putaway rule');
  const other = await db
    .prepare(`SELECT id, seq FROM erp_putaway_rules WHERE company_id = ? AND archived_at IS NULL AND id <> ? AND ${input.direction === 'up' ? 'seq <= ? ORDER BY seq DESC' : 'seq >= ? ORDER BY seq'} LIMIT 1`)
    .bind(a.companyId, r.id, r.seq)
    .first<any>();
  if (!other) badState(`The rule is already ${input.direction === 'up' ? 'first' : 'last'}`);
  // two rules never share a number after a move, even if they did before (seq + 1 when equal)
  const mine = other.seq === r.seq ? (input.direction === 'up' ? r.seq - 1 : r.seq + 1) : other.seq;
  const t = now();
  await db.batch([
    // only if both are still where they were read: two people moving at once never leave a gap or a duplicate
    db.prepare('UPDATE erp_putaway_rules SET seq = ?, updated_at = ? WHERE company_id = ? AND id = ? AND seq = ?').bind(r.seq, t, a.companyId, other.id, other.seq),
    db.prepare('UPDATE erp_putaway_rules SET seq = ?, updated_at = ? WHERE company_id = ? AND id = ? AND seq = ?').bind(mine, t, a.companyId, r.id, r.seq),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'putaway_rule.moved', entityType: 'putaway_rule', entityId: r.id, summary: `Putaway rule ${r.name} moved ${input.direction} to ${mine}`, before: { seq: r.seq }, after: { seq: mine }, at: t }),
  ]);
  return c.json({ ok: true, seq: mine });
});
