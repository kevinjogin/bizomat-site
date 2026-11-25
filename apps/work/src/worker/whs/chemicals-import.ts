// BIZOMAT WHS, Release W2, stream B: importing the hazardous chemicals register from a CSV file
// (docs/whs/design/design-w2.md, sections 3 C 13 and 6.2).
//
//   POST /c/:company/chemicals/import   registers
//     { csv, dryRun: true }             each row's result and errors, and a token (the SHA-256 of the file)
//     { csv, token }                    applies the rows that passed, once per file (whs_done key chem-import:<token>)
//
// At most 1,000 rows. References are by product number or SKU, site code, and warehouse and location code; the import
// never creates products, sites or locations. Rows are marked imported. Mounted before the register's routes, so
// /chemicals/import is never read as an entry's id.
import { Hono } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, body, newId, now } from '../lib/util';
import { parseCsv } from '../maintenance/csv';
import { requireWhs } from './access';
import { CHEMICAL_EXCEPTIONS } from './lists-w2';
import { doneStmt, eventStmt, failIfStmt, nextNumber, searchText, todayFrom, validDate } from './util';
import { eventStmt as erpEventStmt } from '../erp/util';
import { runW2 } from './w2';

export const chemicalImportRoutes = new Hono<AppEnv>();

/** The columns, by their header (case and spacing ignored). */
export const IMPORT_COLUMNS = ['product', 'name', 'manufacturer', 'supplier', 'site', 'warehouse', 'location', 'area', 'max quantity', 'unit', 'use', 'ppe', 'exception', 'exception reason', 'added on'] as const;
type Col = (typeof IMPORT_COLUMNS)[number];

async function sha256(text: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

interface RowResult {
  row: number;
  ok: boolean;
  errors: string[];
  name: string;
  productId: string | null;
  siteId: string | null;
  locationId: string | null;
}

chemicalImportRoutes.post('/c/:company/chemicals/import', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const input = await body(c, z.object({ csv: z.string().max(1_000_000), dryRun: z.boolean().optional(), token: z.string().max(80).optional() }));
  const today = todayFrom(c.req.query('today'));
  const rows = parseCsv(input.csv);
  if (rows.length < 2) throw new HttpError(400, 'The file needs a header row and at least one row');
  if (rows.length > 1001) throw new HttpError(400, 'At most 1,000 rows at a time');
  const head = rows[0].map((h) => h.trim().toLowerCase().replace(/\s+/g, ' '));
  const idx = (col: Col) => head.indexOf(col);
  if (idx('product') < 0 && idx('name') < 0) throw new HttpError(400, 'The header needs a "Product" or a "Name" column');
  const unknown = head.filter((h) => h && !(IMPORT_COLUMNS as readonly string[]).includes(h));
  if (unknown.length) throw new HttpError(400, `Unknown columns: ${unknown.join(', ')}. Use: ${IMPORT_COLUMNS.join(', ')}`);
  const token = await sha256(input.csv);

  // the company's own references, read once
  const [products, sites, locations, existing] = await Promise.all([
    db.prepare('SELECT id, number, sku, name, hazchem, archived_at FROM erp_products WHERE company_id = ?').bind(a.companyId).all<any>(),
    db.prepare('SELECT id, code FROM mt_sites WHERE company_id = ?').bind(a.companyId).all<any>(),
    db.prepare('SELECT l.id, l.code, w.code AS wcode FROM erp_locations l JOIN erp_warehouses w ON w.company_id = l.company_id AND w.id = l.warehouse_id WHERE l.company_id = ?').bind(a.companyId).all<any>(),
    db.prepare('SELECT product_id FROM whs_chemicals WHERE company_id = ? AND product_id IS NOT NULL').bind(a.companyId).all<any>(),
  ]);
  const byRef = new Map<string, any>();
  for (const p of products.results) {
    byRef.set(String(p.number).toLowerCase(), p);
    if (p.sku) byRef.set(String(p.sku).toLowerCase(), p);
  }
  const siteBy = new Map(sites.results.map((s) => [String(s.code).toLowerCase(), s.id as string]));
  const locBy = new Map(locations.results.map((l) => [`${String(l.wcode).toLowerCase()}/${String(l.code).toLowerCase()}`, l.id as string]));
  const registered = new Set(existing.results.map((r) => r.product_id as string));
  const seen = new Set<string>();

  const results: RowResult[] = [];
  const cell = (r: string[], col: Col) => (idx(col) >= 0 ? (r[idx(col)] ?? '').trim() : '');
  for (const [i, r] of rows.slice(1).entries()) {
    if (r.every((v) => !v.trim())) continue;
    const errors: string[] = [];
    const ref = cell(r, 'product');
    let productId: string | null = null;
    let name = cell(r, 'name');
    if (ref) {
      const p = byRef.get(ref.toLowerCase());
      if (!p) errors.push(`No product numbered or with SKU "${ref}"`);
      else if (p.archived_at) errors.push(`${p.number} is archived`);
      else if (p.hazchem === 0) errors.push(`${p.number} is marked not a hazardous chemical`);
      else if (registered.has(p.id) || seen.has(p.id)) errors.push(`${p.number} is already in the register`);
      else {
        productId = p.id;
        name = p.name;
        seen.add(p.id);
      }
      if (cell(r, 'name') || cell(r, 'manufacturer') || cell(r, 'supplier')) errors.push('A row that names a product reads its name, manufacturer and supplier from the product master: leave those empty');
    } else if (!name) errors.push('Give a product or a name');
    if (name.length > 200) errors.push('The name is longer than 200 characters');
    let siteId: string | null = null;
    let locationId: string | null = null;
    const site = cell(r, 'site');
    const wh = cell(r, 'warehouse');
    const loc = cell(r, 'location');
    if (site && (wh || loc)) errors.push('Give a site, or a warehouse and location (not both)');
    else if (site) {
      siteId = siteBy.get(site.toLowerCase()) ?? null;
      if (!siteId) errors.push(`No site with code "${site}"`);
    } else if (wh || loc) {
      locationId = locBy.get(`${wh.toLowerCase()}/${loc.toLowerCase()}`) ?? null;
      if (!locationId) errors.push(`No location "${loc}" in warehouse "${wh}"`);
    }
    const max = cell(r, 'max quantity');
    if (max && !(Number(max) >= 0 && Number(max) <= 1e9)) errors.push('The largest quantity kept must be a number from 0 to 1,000,000,000');
    // each text within its column's limit, so one long cell is that row's error, never a failed import
    for (const [col, limit] of [['manufacturer', 200], ['supplier', 200], ['area', 200], ['unit', 20], ['use', 2000], ['ppe', 1000], ['exception reason', 1000]] as const) {
      if (cell(r, col).length > limit) errors.push(`${col[0].toUpperCase()}${col.slice(1)} is longer than ${limit} characters`);
    }
    const exception = cell(r, 'exception');
    if (exception && !Object.hasOwn(CHEMICAL_EXCEPTIONS, exception)) errors.push(`The exception must be one of: ${Object.keys(CHEMICAL_EXCEPTIONS).join(', ')}`);
    if (exception && cell(r, 'exception reason').length < 3) errors.push('Say why the exception applies');
    const added = cell(r, 'added on');
    if (added && (!validDate(added) || added > today)) errors.push('The date added must be a date like 2026-11-14, not after today');
    results.push({ row: i + 2, ok: !errors.length, errors, name, productId, siteId, locationId });
  }
  const good = results.filter((x) => x.ok);
  if (input.dryRun || !input.token) return c.json({ dryRun: true, token, rows: results, ready: good.length, refused: results.length - good.length });
  if (input.token !== token) throw new HttpError(409, 'The file changed since its dry run: check it again');
  if (!good.length) throw new HttpError(400, 'No row passed its checks');

  const t = now();
  const stmts: D1PreparedStatement[] = [doneStmt(db, a.companyId, `chem-import:${token}`, t)];
  const made: string[] = [];
  for (const x of good) {
    const r = rows[x.row - 1];
    const id = newId();
    const number = await nextNumber(db, a.companyId, 'chemical');
    made.push(number);
    const exception = cell(r, 'exception');
    if (x.productId) {
      stmts.push(
        db
          .prepare("INSERT INTO whs_chemicals (id, company_id, number, product_id, use_text, ppe, exception, exception_reason, added_on, status, imported, search, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', 1, ?, ?, ?, ?)")
          .bind(id, a.companyId, number, x.productId, cell(r, 'use'), cell(r, 'ppe'), exception, exception ? cell(r, 'exception reason') : '', cell(r, 'added on') || today, searchText(number, x.name), a.userId, t, t),
        db.prepare('UPDATE erp_products SET hazchem = 1, updated_at = ? WHERE company_id = ? AND id = ? AND hazchem IS NULL').bind(t, a.companyId, x.productId),
        // the product's own history says it was marked hazardous by the import
        erpEventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'product.hazchem', entityType: 'product', entityId: x.productId, productId: x.productId, summary: `Added to the WHS register as ${number} by a CSV import (marked a hazardous chemical where it was not stated)`, at: t }),
      );
      // marked "not a hazardous chemical" since the dry run: the whole import is refused
      stmts.splice(1, 0, failIfStmt(db, a.companyId, 'EXISTS (SELECT 1 FROM erp_products WHERE company_id = ? AND id = ? AND hazchem = 0)', [a.companyId, x.productId]));
    } else {
      stmts.push(
        db
          .prepare("INSERT INTO whs_chemicals (id, company_id, number, name, manufacturer, supplier_name, use_text, ppe, exception, exception_reason, added_on, status, imported, search, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', 1, ?, ?, ?, ?)")
          .bind(id, a.companyId, number, x.name, cell(r, 'manufacturer'), cell(r, 'supplier'), cell(r, 'use'), cell(r, 'ppe'), exception, exception ? cell(r, 'exception reason') : '', cell(r, 'added on') || today, searchText(number, x.name, cell(r, 'manufacturer')), a.userId, t, t),
      );
    }
    if (x.siteId || x.locationId) {
      const max = cell(r, 'max quantity');
      stmts.push(db.prepare('INSERT INTO whs_chemical_places (id, company_id, chemical_id, site_id, location_id, area, max_quantity, unit, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(newId(), a.companyId, id, x.siteId, x.locationId, cell(r, 'area'), max ? Number(max) : null, cell(r, 'unit'), a.userId, t, t));
    }
    stmts.push(eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'chemical.imported', entityType: 'chemical', entityId: id, summary: `${number} imported from a CSV file (row ${x.row})`, at: t }));
  }
  await runW2(db, stmts, { guard: 'A product of the file was marked not a hazardous chemical since the check: check the file again', repeated: 'This file was imported already', unique: { whs_chemicals: 'A product of the file was added to the register meanwhile: check the file again' } });
  return c.json({ imported: made.length, numbers: made, refused: results.length - good.length, rows: results }, 201);
});
