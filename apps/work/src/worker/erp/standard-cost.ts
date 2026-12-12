// Standard cost (batch B2, 12 Dec 2026; docs/erp/standard-cost.md). A standard cost change (modules-framework record
// 'sc_change', defs/costing.ts) proposes each product's standard by element. Here:
//   - rollUpLines: made products' elements worked out from their released bill of materials (each component at its new
//     standard when it is on the same change, else its standard now; quantity times one plus scrap; optional lines and
//     alternatives after the first of their group left out) and released routing (estimateOps at the change's build
//     quantity, divided by it, so set-up time is shared over that many units);
//   - applyStmts: what applying the change writes, guarded on the record having become applied in the same batch:
//     erp_products.standard_cost_cents and one row of erp_standard_costs per product;
//   - standardsAt: the standard in force for products at given times (the variance report);
//   - GET /c/:company/products/:id/standard-costs: a product's standard cost history.
// Stock keeps its own valuation: nothing here revalues stock or posts to Finance.

import { Hono } from 'hono';
import type { AppEnv } from '../env';
import { HttpError, newId, now } from '../lib/util';
import { requireErp, type ErpAccess } from './access';
import { badState } from './util';
import { estimateOps, routingOps } from './manufacturing';
import { loadSettings } from './settings';
import type { Line } from './objects/engine';

export const standardCostRoutes = new Hono<AppEnv>();

export const ELEMENTS = ['materials', 'labour', 'machine', 'outsourcing', 'overheads'] as const;
export type Element = (typeof ELEMENTS)[number];

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const str = (v: unknown) => (typeof v === 'string' ? v : '');

interface ProductRow {
  id: string;
  number: string;
  name: string;
  type: string;
  standard_cost_cents: number | null;
  currency: string;
}

/** Products of the company by id (50 a query). */
export async function productsById(db: D1Database, companyId: string, ids: string[]): Promise<Map<string, ProductRow>> {
  const out = new Map<string, ProductRow>();
  const list = [...new Set(ids.filter(Boolean))];
  for (let i = 0; i < list.length; i += 50) {
    const part = list.slice(i, i + 50);
    const rows = await db.prepare(`SELECT id, number, name, type, standard_cost_cents, currency FROM erp_products WHERE company_id = ? AND id IN (${part.map(() => '?').join(', ')})`).bind(companyId, ...part).all<ProductRow>();
    for (const r of rows.results) out.set(r.id, r);
  }
  return out;
}

interface Structure {
  bom: { componentId: string; qty: number }[];
  routingId: string | null;
}

/** A product's released bill of materials (lines that count) and released routing; null when it has neither. */
async function structureOf(db: D1Database, companyId: string, productId: string): Promise<Structure | null> {
  const rev = await db.prepare("SELECT id FROM erp_revisions WHERE company_id = ? AND product_id = ? AND status = 'released'").bind(companyId, productId).first<{ id: string }>();
  const routing = await db.prepare("SELECT id FROM erp_routings WHERE company_id = ? AND product_id = ? AND status = 'released'").bind(companyId, productId).first<{ id: string }>();
  const bom: Structure['bom'] = [];
  if (rev) {
    const lines = await db.prepare('SELECT component_id, quantity, scrap_pct, optional, alt_group FROM erp_bom_lines WHERE company_id = ? AND revision_id = ? ORDER BY position, created_at, rowid').bind(companyId, rev.id).all<any>();
    const groups = new Set<string>();
    for (const l of lines.results) {
      if (l.optional) continue;
      if (l.alt_group) {
        if (groups.has(l.alt_group)) continue;
        groups.add(l.alt_group);
      }
      bom.push({ componentId: l.component_id, qty: Number(l.quantity) * (1 + (Number(l.scrap_pct) || 0) / 100) });
    }
  }
  if (!bom.length && !routing) return null;
  return { bom, routingId: routing?.id ?? null };
}

export interface RollUp {
  lines: Line[];
  rolled: number;
  added: number;
  missing: string[];
  bases: Map<string, string>;
}

const MAX_LINES = 200;

/**
 * Rolls up a change's lines. Made products (a released bill of materials or routing) get every element worked out;
 * bought ones keep what was typed. With addStructure, made parts under the listed products are added first (as far down
 * as they go), so their own labour and overheads reach the products above them.
 */
export async function rollUpLines(db: D1Database, companyId: string, input: Line[], lotSize: number, addStructure: boolean): Promise<RollUp> {
  const settings = await loadSettings(db, companyId);
  const lines = input.map((l) => ({ ...l }));
  const structures = new Map<string, Structure | null>();
  const struct = async (pid: string): Promise<Structure | null> => {
    if (!structures.has(pid)) structures.set(pid, await structureOf(db, companyId, pid));
    return structures.get(pid) ?? null;
  };
  let added = 0;
  if (addStructure) {
    const present = new Set(lines.map((l) => str(l.product)));
    const queue = [...present];
    const seen = new Set<string>(queue);
    while (queue.length) {
      const pid = queue.shift()!;
      const s = await struct(pid);
      for (const b of s?.bom ?? []) {
        if (seen.has(b.componentId)) continue;
        seen.add(b.componentId);
        if (!(await struct(b.componentId))) continue;
        if (lines.length >= MAX_LINES) throw new HttpError(400, `At most ${MAX_LINES} products on one change: split it`);
        lines.push({ product: b.componentId });
        present.add(b.componentId);
        added++;
        queue.push(b.componentId);
      }
    }
  }
  const products = await productsById(db, companyId, [...lines.map((l) => str(l.product)), ...[...structures.values()].flatMap((s) => s?.bom.map((b) => b.componentId) ?? [])]);
  const byProduct = new Map(lines.map((l) => [str(l.product), l]));
  const centres = new Map((await db.prepare('SELECT * FROM erp_work_centres WHERE company_id = ?').bind(companyId).all<any>()).results.map((w) => [w.id, w]));
  const machines = new Map((await db.prepare('SELECT id, machine_rate_cents FROM erp_machines WHERE company_id = ?').bind(companyId).all<any>()).results.map((m) => [m.id, m]));
  const missing = new Set<string>();
  const bases = new Map<string, string>();
  const memo = new Map<string, number | null>();
  const lot = lotSize > 0 ? lotSize : 1;

  const typedTotal = (l: Line) => (ELEMENTS.some((k) => l[k] !== null && l[k] !== undefined) ? ELEMENTS.reduce((n, k) => n + Math.round(num(l[k])), 0) : null);

  async function costOf(pid: string, stack: Set<string>): Promise<number | null> {
    if (memo.has(pid)) return memo.get(pid)!;
    const p = products.get(pid) ?? (await productsById(db, companyId, [pid])).get(pid);
    let out: number | null;
    const line = byProduct.get(pid);
    const s = line ? await struct(pid) : null;
    if (line && s && !stack.has(pid)) {
      stack.add(pid);
      out = await roll(pid, line, s, stack);
      stack.delete(pid);
    } else if (line && !s) {
      out = typedTotal(line) ?? p?.standard_cost_cents ?? null;
    } else if (p && p.standard_cost_cents !== null && p.currency === settings.currency) {
      out = p.standard_cost_cents;
    } else {
      out = null;
    }
    if (out === null && p) missing.add(p.currency !== settings.currency ? `${p.number} (in ${p.currency})` : p.number);
    memo.set(pid, out);
    return out;
  }

  async function roll(pid: string, line: Line, s: Structure, stack: Set<string>): Promise<number> {
    let materials = 0;
    const gaps: string[] = [];
    for (const b of s.bom) {
      const c = await costOf(b.componentId, stack);
      if (c === null) gaps.push(products.get(b.componentId)?.number ?? 'a component');
      else materials += c * b.qty;
    }
    const ops = s.routingId ? await routingOps(db, companyId, s.routingId) : [];
    const e = estimateOps(ops, lot, centres, machines);
    line.materials = Math.round(materials);
    line.labour = Math.round(e.labourCents / lot);
    line.machine = Math.round(e.machineCents / lot);
    line.outsourcing = Math.round(e.outsourceCents / lot);
    line.overheads = Math.round(e.overheadCents / lot);
    bases.set(pid, gaps.length ? `Rolled up; no cost for ${gaps.slice(0, 3).join(', ')}${gaps.length > 3 ? ` and ${gaps.length - 3} more` : ''}` : 'Rolled up');
    return ELEMENTS.reduce((n, k) => n + num(line[k]), 0);
  }

  let rolled = 0;
  for (const l of lines) {
    const pid = str(l.product);
    if (await struct(pid)) {
      await costOf(pid, new Set());
      rolled++;
    }
  }
  return { lines, rolled, added, missing: [...missing], bases };
}

/** Bases set by a roll-up in progress, read by the record's compute hook (hooks.ts) while the action saves it. */
export const ROLLING = new Map<string, Map<string, string>>();

/** What applying a change writes, each statement guarded on the record being applied at the given version. */
export function applyStmts(db: D1Database, a: ErpAccess, change: { id: string; number: string; version: number; effectiveDate: string }, lines: Line[], currency: string): D1PreparedStatement[] {
  const t = now();
  const guard = "EXISTS (SELECT 1 FROM erp_objects g WHERE g.company_id = ? AND g.id = ? AND g.object = 'sc_change' AND g.status = 'applied' AND g.version = ?)";
  const g = [a.companyId, change.id, change.version];
  const out: D1PreparedStatement[] = [];
  for (const l of lines) {
    const pid = str(l.product);
    const cost = Math.round(num(l.newCost));
    out.push(db.prepare(`UPDATE erp_products SET standard_cost_cents = ?, updated_at = ? WHERE company_id = ? AND id = ? AND ${guard}`).bind(cost, t, a.companyId, pid, ...g));
    out.push(
      db
        .prepare(
          `INSERT INTO erp_standard_costs (id, company_id, product_id, change_id, change_number, effective_date, previous_cents, cost_cents, materials_cents, labour_cents, machine_cents, outsourcing_cents, overheads_cents, basis, currency, applied_by, applied_at)
           SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE ${guard}`,
        )
        .bind(newId(), a.companyId, pid, change.id, change.number, change.effectiveDate, l.currentCost === null || l.currentCost === undefined ? null : Math.round(num(l.currentCost)), cost, ...ELEMENTS.map((k) => Math.round(num(l[k]))), str(l.basis).slice(0, 200), currency, a.userId, t, ...g),
    );
  }
  return out;
}

/** Checks before applying: every line has a new standard and the standards now are those the approver saw. */
export async function checkBeforeApply(db: D1Database, companyId: string, lines: Line[], effectiveDate: string, today: string) {
  if (!lines.length) badState('Add the products first');
  if (effectiveDate > today) badState(`This change is effective from ${effectiveDate}: future-dated standards are not built, so apply it on or after that date`);
  const products = await productsById(db, companyId, lines.map((l) => str(l.product)));
  for (const l of lines) {
    const p = products.get(str(l.product));
    if (!p) badState('A product on this change no longer exists');
    if (l.newCost === null || l.newCost === undefined) badState(`Give the new standard of ${p.number}, or roll up the costs`);
    const was = l.currentCost === null || l.currentCost === undefined ? null : Math.round(num(l.currentCost));
    if ((p.standard_cost_cents ?? null) !== was) badState(`The standard cost of ${p.number} changed after this change was saved: save it again to see the figures it will replace`);
  }
}

export interface StandardAt {
  unitCents: number | null;
  source: 'history' | 'before_change' | 'current' | 'none';
  elements: Record<Element, number> | null;
  changeNumber: string | null;
}

/**
 * The standard of each product in force at a time: the latest change applied by then (with its elements); else, when the
 * product's first change came later, the standard it replaced; else the standard now (no history).
 */
export async function standardsAt(db: D1Database, companyId: string, wanted: { productId: string; at: number }[]): Promise<StandardAt[]> {
  const ids = [...new Set(wanted.map((w) => w.productId))];
  const history = new Map<string, any[]>();
  for (let i = 0; i < ids.length; i += 50) {
    const part = ids.slice(i, i + 50);
    const rows = await db.prepare(`SELECT * FROM erp_standard_costs WHERE company_id = ? AND product_id IN (${part.map(() => '?').join(', ')}) ORDER BY applied_at, rowid`).bind(companyId, ...part).all<any>();
    for (const r of rows.results) history.set(r.product_id, [...(history.get(r.product_id) ?? []), r]);
  }
  const products = await productsById(db, companyId, ids);
  return wanted.map((w) => {
    const h = history.get(w.productId) ?? [];
    const before = h.filter((r) => r.applied_at <= w.at);
    if (before.length) {
      const r = before[before.length - 1];
      return { unitCents: r.cost_cents, source: 'history', changeNumber: r.change_number, elements: { materials: r.materials_cents, labour: r.labour_cents, machine: r.machine_cents, outsourcing: r.outsourcing_cents, overheads: r.overheads_cents } };
    }
    if (h.length) return { unitCents: h[0].previous_cents ?? null, source: h[0].previous_cents === null ? 'none' : 'before_change', changeNumber: null, elements: null };
    const p = products.get(w.productId);
    return { unitCents: p?.standard_cost_cents ?? null, source: p?.standard_cost_cents === null || p?.standard_cost_cents === undefined ? 'none' : 'current', changeNumber: null, elements: null };
  });
}

standardCostRoutes.get('/c/:company/products/:id/standard-costs', async (c) => {
  const a = await requireErp(c, 'products.view');
  const db = c.env.DB;
  const p = await db.prepare('SELECT id, number, standard_cost_cents, currency FROM erp_products WHERE company_id = ? AND id = ?').bind(a.companyId, c.req.param('id')).first<any>();
  if (!p) throw new HttpError(404, 'Product not found');
  const rows = await db
    .prepare('SELECT h.*, u.name AS by_name FROM erp_standard_costs h LEFT JOIN users u ON u.id = h.applied_by WHERE h.company_id = ? AND h.product_id = ? ORDER BY h.applied_at DESC, h.rowid DESC LIMIT 100')
    .bind(a.companyId, p.id)
    .all<any>();
  return c.json({
    productId: p.id,
    standardCostCents: p.standard_cost_cents,
    currency: p.currency,
    history: rows.results.map((r) => ({
      changeId: r.change_id,
      changeNumber: r.change_number,
      effectiveDate: r.effective_date,
      previousCents: r.previous_cents,
      costCents: r.cost_cents,
      elements: { materials: r.materials_cents, labour: r.labour_cents, machine: r.machine_cents, outsourcing: r.outsourcing_cents, overheads: r.overheads_cents },
      basis: r.basis,
      currency: r.currency,
      appliedAt: r.applied_at,
      appliedByName: r.by_name ?? null,
    })),
    note: 'Set by approved standard cost changes. A standard typed on the product itself is not part of this history.',
  });
});
