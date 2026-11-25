// BIZOMAT WHS, Release W2, stream B: the hazardous chemicals register (docs/whs/design/design-w2.md, sections 3 C, 5.3 and
// 6.2). Entries that name an ERP product (identity, suppliers and safety data sheets read from the product master) or
// WHS-only entries holding the same fields themselves; places, label checks, control reviews, the register by site and
// its printable copy. Safety data sheets are written only through src/worker/erp/sds.ts.
//
//   GET  /c/:company/chemicals?siteId=&status=&q=&view=&format=csv     every person (quantities to WHS and Inventory readers)
//   POST /c/:company/chemicals, PATCH /chemicals/:id                    registers
//   GET  /c/:company/chemicals/:id                                      every person
//   POST /c/:company/chemicals/:id/places, PATCH .../places/:pid, POST .../places/:pid/remove   registers
//   POST /c/:company/chemicals/:id/discontinue, POST .../restore         registers
//   POST /c/:company/chemicals/:id/link-product                          registers
//   POST /c/:company/chemicals/:id/sds, PATCH .../sds/:sdsId             registers; GET .../sds/:sdsId/file every person
//   GET  /c/:company/chemicals/register?siteId=                          every person (the printable register of a site)
//
// One source of truth for each field: a product-linked entry holds no identity of its own (a database CHECK); its sheets
// are the product's; linking a WHS-only entry to a product moves its sheets in the same transaction (never copies them).
// BIZOMAT classifies nothing: the classification shown is the one written on the current sheet.
import { Hono } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, andAll, body, newId, notFound, now } from '../lib/util';
import { can as erpCan } from '../erp/access';
import { addSds, hazchemOf, patchSds, sdsOf, serveSds, zSdsFields, type SdsOwner } from '../erp/sds';
import { eventStmt as erpEventStmt } from '../erp/util';
import { assertWhs, requireWhs, type WhsAccess } from './access';
import type { FileTarget, W2FileKind } from './file-kinds';
import { CHEMICAL_EXCEPTIONS, CHEMICAL_STATUS, CHEMICAL_VIEWS, addMonths, retentionOf } from './lists-w2';
import { WHS_KIND_LABEL, eventStmt, failIfStmt, filesOf, historyOf, labelChecksOf, likeOf, linksOf, nextNumber, registerIntervals, reviewsOf, searchText, todayFrom, zDate, zKind, zLong, zText } from './util';
import { assertSite, assertSupplier, notFuture, optionalBody, runW2, sitePacks } from './w2';

export const chemicalRoutes = new Hono<AppEnv>();

const zId = z.string().max(64);

/** Who reads live quantities on hand: WHS readers and the people who read Inventory. */
const seesQuantities = (a: WhsAccess) => a.can.view || erpCan(a, 'inventory.view');

const ENTRY_SELECT = `SELECT x.*, p.number AS product_number, p.name AS product_name, p.sku AS product_sku, p.manufacturer AS product_manufacturer, p.uom AS product_uom, p.hazchem AS product_hazchem,
    sp.legal_name AS own_supplier_name,
    s.id AS sds_id, s.name_on_sds, s.signal_word, s.hazard_classes_json, s.pictograms_json, s.issue_date AS sds_issue_date, s.obtained_on AS sds_obtained_on, s.not_classified
  FROM whs_chemicals x
  LEFT JOIN erp_products p ON p.company_id = x.company_id AND p.id = x.product_id
  LEFT JOIN erp_suppliers sp ON sp.company_id = x.company_id AND sp.id = x.supplier_id
  LEFT JOIN erp_sds s ON s.company_id = x.company_id AND s.status = 'current' AND ((x.product_id IS NOT NULL AND s.product_id = x.product_id) OR (x.product_id IS NULL AND s.chemical_id = x.id))`;

function arr(json: string | null | undefined): string[] {
  try {
    const v = JSON.parse(json || '[]');
    return Array.isArray(v) ? v.map(String) : [];
  } catch {
    return [];
  }
}

function entryDTO(x: any, today: string, sdsAgeMonths: number) {
  const sdsDate = x.sds_issue_date ?? x.sds_obtained_on ?? null;
  return {
    id: x.id,
    number: x.number,
    productId: x.product_id,
    productNumber: x.product_number ?? null,
    // one source of truth: a product's identity is read from the product master
    name: x.product_id ? x.product_name : x.name,
    sku: x.product_id ? (x.product_sku ?? '') : '',
    manufacturer: x.product_id ? (x.product_manufacturer ?? '') : x.manufacturer,
    unit: x.product_id ? (x.product_uom ?? '') : '',
    supplierId: x.supplier_id,
    supplierName: x.product_id ? null : x.supplier_name || x.own_supplier_name || '',
    hazchem: x.product_id ? hazchemOf(x.product_hazchem) : 'yes',
    useText: x.use_text,
    ppe: x.ppe,
    exception: x.exception,
    exceptionLabel: WHS_KIND_LABEL(CHEMICAL_EXCEPTIONS, x.exception),
    exceptionReason: x.exception_reason,
    addedOn: x.added_on,
    status: x.status,
    statusLabel: WHS_KIND_LABEL(CHEMICAL_STATUS, x.status),
    discontinuedOn: x.discontinued_on,
    discontinuedReason: x.discontinued_reason,
    imported: !!x.imported,
    // the classification as given on the current sheet (BIZOMAT classifies nothing)
    sds: x.sds_id ? { id: x.sds_id, nameOnSds: x.name_on_sds, signalWord: x.signal_word, hazardClasses: arr(x.hazard_classes_json), pictograms: arr(x.pictograms_json), issueDate: x.sds_issue_date, obtainedOn: x.sds_obtained_on, notClassified: !!x.not_classified } : null,
    sdsOld: !!sdsDate && addMonths(sdsDate, sdsAgeMonths) < today,
    updatedAt: x.updated_at,
  };
}

async function loadEntry(db: D1Database, a: WhsAccess, id: string) {
  const x = await db.prepare(`${ENTRY_SELECT} WHERE x.company_id = ? AND x.id = ?`).bind(a.companyId, id).first<any>();
  if (!x) throw notFound('Register entry');
  return x;
}

const ownerOf = (x: any): SdsOwner => (x.product_id ? { productId: x.product_id } : { chemicalId: x.id });
const fileBase = (companyId: string, entryId: string) => `/api/whs/c/${companyId}/chemicals/${entryId}/sds`;
const ONE_PER_PRODUCT = { whs_chemicals: 'That product is already in the register' };

function placeDTO(p: any) {
  return { id: p.id, siteId: p.site_id, siteName: p.site_name ?? null, locationId: p.location_id, locationCode: p.location_code ?? null, warehouseName: p.warehouse_name ?? null, area: p.area, maxQuantity: p.max_quantity, unit: p.unit, useText: p.use_text, removed: !!p.removed_at };
}

const PLACE_SELECT = `SELECT pl.*, COALESCE(s.name, ms.name) AS site_name, l.code AS location_code, wh.name AS warehouse_name FROM whs_chemical_places pl
  LEFT JOIN mt_sites s ON s.company_id = pl.company_id AND s.id = pl.site_id
  LEFT JOIN erp_locations l ON l.company_id = pl.company_id AND l.id = pl.location_id
  LEFT JOIN erp_warehouses wh ON wh.company_id = l.company_id AND wh.id = l.warehouse_id
  LEFT JOIN whs_warehouse_sites ws ON ws.company_id = wh.company_id AND ws.warehouse_id = wh.id
  LEFT JOIN mt_sites ms ON ms.company_id = ws.company_id AND ms.id = ws.site_id`;

/** The site of a place: its own, or its Inventory location's warehouse's site (WHS's mapping). */
const PLACE_SITE = '(SELECT COALESCE(pl.site_id, (SELECT ws.site_id FROM erp_locations l JOIN whs_warehouse_sites ws ON ws.company_id = l.company_id AND ws.warehouse_id = l.warehouse_id WHERE l.company_id = pl.company_id AND l.id = pl.location_id)))';

// ------------------------------------------------------------------ the list

chemicalRoutes.get('/c/:company/chemicals', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const today = todayFrom(c.req.query('today'));
  const intervals = await registerIntervals(db, a.companyId);
  const where: string[] = [];
  const args: unknown[] = [a.companyId];
  const status = c.req.query('status') ?? 'active';
  if (Object.hasOwn(CHEMICAL_STATUS, status)) {
    where.push('x.status = ?');
    args.push(status);
  }
  const site = c.req.query('siteId');
  if (site) {
    where.push(`EXISTS (SELECT 1 FROM whs_chemical_places pl WHERE pl.company_id = x.company_id AND pl.chemical_id = x.id AND pl.removed_at IS NULL AND ${PLACE_SITE} = ?)`);
    args.push(site);
  }
  const q = c.req.query('q');
  if (q?.trim()) {
    where.push('(x.search LIKE ? OR p.search LIKE ?)');
    args.push(likeOf(q), likeOf(q));
  }
  const view = c.req.query('view');
  if (view && Object.hasOwn(CHEMICAL_VIEWS, view)) {
    if (view === 'no-sds') where.push('s.id IS NULL');
    if (view === 'old-sds') {
      where.push('s.id IS NOT NULL AND COALESCE(s.issue_date, s.obtained_on) < ?');
      args.push(addMonths(today, -intervals.sdsAgeMonths));
    }
    if (view === 'no-ra') where.push("NOT EXISTS (SELECT 1 FROM whs_links k WHERE k.company_id = x.company_id AND ((k.a_type = 'chemical' AND k.a_id = x.id AND k.b_type = 'risk_assessment') OR (k.b_type = 'chemical' AND k.b_id = x.id AND k.a_type = 'risk_assessment')))");
    if (view === 'review-due') {
      where.push("COALESCE((SELECT MAX(r.reviewed_on) FROM whs_reviews r WHERE r.company_id = x.company_id AND r.entity_type = 'chemical' AND r.entity_id = x.id), x.added_on) < ?");
      args.push(addMonths(today, -intervals.chemicalReviewMonths));
    }
    if (view === 'recent') {
      where.push('x.updated_at >= ?');
      args.push(Date.parse(`${addMonths(today, -1)}T00:00:00Z`));
    }
    if (view === 'unlisted-stock')
      where.push(`x.product_id IS NOT NULL AND EXISTS (SELECT 1 FROM erp_stock st JOIN erp_locations l ON l.company_id = st.company_id AND l.id = st.location_id WHERE st.company_id = x.company_id AND st.product_id = x.product_id AND st.on_hand > 0
        AND NOT EXISTS (SELECT 1 FROM whs_chemical_places pl WHERE pl.company_id = x.company_id AND pl.chemical_id = x.id AND pl.removed_at IS NULL AND (pl.location_id = st.location_id OR pl.site_id = (SELECT ws.site_id FROM whs_warehouse_sites ws WHERE ws.company_id = l.company_id AND ws.warehouse_id = l.warehouse_id))))`);
  }
  const rows = await db.prepare(`${ENTRY_SELECT} WHERE x.company_id = ?${andAll(where)} ORDER BY COALESCE(p.name, x.name) COLLATE NOCASE LIMIT 1000`).bind(...args).all<any>();
  const list = rows.results.map((x) => entryDTO(x, today, intervals.sdsAgeMonths));
  if (c.req.query('format') === 'csv') {
    const { csvResponse } = await import('../erp/util');
    return csvResponse(`whs-chemicals-${today}`, [
      ['Number', 'Name', 'Product', 'Manufacturer', 'Signal word', 'Hazard classes', 'Current safety data sheet', 'Issued', 'Use', 'PPE', 'Exception', 'Added', 'Status'],
      ...list.map((x) => [x.number, x.name, x.productNumber ?? '', x.manufacturer, x.sds?.signalWord ?? '', (x.sds?.hazardClasses ?? []).join('; '), x.sds ? 'yes' : 'no', x.sds?.issueDate ?? '', x.useText, x.ppe, x.exceptionLabel, x.addedOn, x.statusLabel]),
    ]);
  }
  return c.json({ chemicals: list, can: { edit: a.can.registers, view: a.can.view } });
});

// ------------------------------------------------------------------ add and change

const zEntry = z.object({
  productId: zId.nullable().optional(),
  name: zText(200).optional(),
  manufacturer: zText(200).optional(),
  supplierId: zId.nullable().optional(),
  supplierName: zText(200).optional(),
  useText: zLong(2000).optional(),
  ppe: zLong(1000).optional(),
  exception: z.union([zKind(CHEMICAL_EXCEPTIONS, 'exception'), z.literal('')]).optional(),
  exceptionReason: zLong(1000).optional(),
  addedOn: zDate.optional(),
});

/** The table holds an exception's reason of at least 3 characters (its CHECK): said plainly, never a 500. */
const reasonOk = (r: string | undefined | null) => (r ?? '').trim().length >= 3;

/** A product of the company that may go in the register: not archived, and not marked "not a hazardous chemical". */
async function registrableProduct(db: D1Database, companyId: string, productId: string) {
  const p = await db.prepare('SELECT id, number, name, hazchem, archived_at FROM erp_products WHERE company_id = ? AND id = ?').bind(companyId, productId).first<any>();
  if (!p) throw new HttpError(400, 'The product must be one of this company’s');
  if (p.archived_at) throw new HttpError(409, `${p.number} is archived`);
  if (p.hazchem === 0) throw new HttpError(409, `${p.number} is marked not a hazardous chemical in Products: change that there first`);
  return p;
}

chemicalRoutes.post('/c/:company/chemicals', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const input = await body(c, zEntry);
  const today = todayFrom(c.req.query('today'));
  const addedOn = input.addedOn ?? today;
  notFuture(addedOn, today, 'The date added');
  if (input.exception && !reasonOk(input.exceptionReason)) throw new HttpError(400, 'Say why the exception applies (at least 3 characters)');
  const id = newId();
  const number = await nextNumber(db, a.companyId, 'chemical');
  const t = now();
  const stmts: D1PreparedStatement[] = [];
  if (input.productId) {
    if (input.name || input.manufacturer || input.supplierId || input.supplierName) throw new HttpError(400, 'An entry that names a product reads its name, manufacturer and suppliers from the product master');
    const p = await registrableProduct(db, a.companyId, input.productId);
    stmts.push(
      failIfStmt(db, a.companyId, 'EXISTS (SELECT 1 FROM erp_products WHERE company_id = ? AND id = ? AND hazchem = 0)', [a.companyId, p.id]),
      db
        .prepare('INSERT INTO whs_chemicals (id, company_id, number, product_id, use_text, ppe, exception, exception_reason, added_on, status, search, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(id, a.companyId, number, p.id, input.useText ?? '', input.ppe ?? '', input.exception ?? '', input.exception ? (input.exceptionReason ?? '') : '', addedOn, 'active', searchText(number, p.number, p.name), a.userId, t, t),
    );
    // a product not stated is marked hazardous when it goes in the register, with a line in the product's history
    if (p.hazchem === null) {
      stmts.push(
        db.prepare('UPDATE erp_products SET hazchem = 1, updated_at = ? WHERE company_id = ? AND id = ? AND hazchem IS NULL').bind(t, a.companyId, p.id),
        erpEventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'product.hazchem', entityType: 'product', entityId: p.id, productId: p.id, summary: `${p.number}: marked a hazardous chemical when added to the WHS register as ${number}`, before: { hazchem: 'not_stated' }, after: { hazchem: 'yes' }, at: t }),
      );
    }
  } else {
    if (!input.name?.trim()) throw new HttpError(400, 'Give the chemical’s name, or choose a product');
    if (input.supplierId) await assertSupplier(db, a.companyId, input.supplierId);
    stmts.push(
      db
        .prepare('INSERT INTO whs_chemicals (id, company_id, number, name, manufacturer, supplier_id, supplier_name, use_text, ppe, exception, exception_reason, added_on, status, search, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(id, a.companyId, number, input.name.trim(), input.manufacturer ?? '', input.supplierId ?? null, input.supplierId ? '' : (input.supplierName ?? ''), input.useText ?? '', input.ppe ?? '', input.exception ?? '', input.exception ? (input.exceptionReason ?? '') : '', addedOn, 'active', searchText(number, input.name, input.manufacturer), a.userId, t, t),
    );
  }
  stmts.push(eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'chemical.added', entityType: 'chemical', entityId: id, summary: `${number} added to the hazardous chemicals register`, at: t }));
  await runW2(db, stmts, { guard: 'The product was marked not a hazardous chemical meanwhile', unique: ONE_PER_PRODUCT });
  const intervals = await registerIntervals(db, a.companyId);
  return c.json(entryDTO(await loadEntry(db, a, id), today, intervals.sdsAgeMonths), 201);
});

chemicalRoutes.get('/c/:company/chemicals/register', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const siteId = c.req.query('siteId') ?? '';
  const siteName = await assertSite(db, a.companyId, siteId);
  const today = todayFrom(c.req.query('today'));
  const intervals = await registerIntervals(db, a.companyId);
  const rows = await db
    .prepare(`${ENTRY_SELECT} WHERE x.company_id = ? AND x.status = 'active' AND EXISTS (SELECT 1 FROM whs_chemical_places pl WHERE pl.company_id = x.company_id AND pl.chemical_id = x.id AND pl.removed_at IS NULL AND ${PLACE_SITE} = ?) ORDER BY COALESCE(p.name, x.name) COLLATE NOCASE`)
    .bind(a.companyId, siteId)
    .all<any>();
  const entries = await Promise.all(
    rows.results.map(async (x) => {
      const places = await db.prepare(`${PLACE_SELECT} WHERE pl.company_id = ? AND pl.chemical_id = ? AND pl.removed_at IS NULL AND ${PLACE_SITE} = ?`).bind(a.companyId, x.id, siteId).all<any>();
      return { ...entryDTO(x, today, intervals.sdsAgeMonths), places: places.results.map(placeDTO) };
    }),
  );
  const review = await db.prepare("SELECT * FROM whs_reviews WHERE company_id = ? AND entity_type = 'chemical_register' AND entity_id = ? ORDER BY reviewed_on DESC LIMIT 1").bind(a.companyId, siteId).first<any>();
  return c.json({ siteId, siteName, printedOn: today, entries, lastReview: review ? { reviewedOn: review.reviewed_on, by: review.reviewed_by_name, contact: review.contact_name } : null, retention: retentionOf('chemical', { packs: await sitePacks(db, a.companyId, siteId) }) });
});

chemicalRoutes.get('/c/:company/chemicals/:id', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const today = todayFrom(c.req.query('today'));
  const x = await loadEntry(db, a, c.req.param('id'));
  const intervals = await registerIntervals(db, a.companyId);
  const places = await db.prepare(`${PLACE_SELECT} WHERE pl.company_id = ? AND pl.chemical_id = ? ORDER BY pl.removed_at IS NOT NULL, pl.created_at`).bind(a.companyId, x.id).all<any>();
  // quantities on hand are read live from Inventory, never stored, and only for WHS and Inventory readers
  let onHand: { locationId: string; locationCode: string; warehouseName: string; siteName: string | null; quantity: number }[] | null = null;
  if (x.product_id && seesQuantities(a)) {
    const st = await db
      .prepare(
        `SELECT st.location_id, l.code, wh.name AS warehouse_name, ms.name AS site_name, SUM(st.on_hand) AS qty FROM erp_stock st
           JOIN erp_locations l ON l.company_id = st.company_id AND l.id = st.location_id JOIN erp_warehouses wh ON wh.company_id = l.company_id AND wh.id = l.warehouse_id
           LEFT JOIN whs_warehouse_sites ws ON ws.company_id = wh.company_id AND ws.warehouse_id = wh.id LEFT JOIN mt_sites ms ON ms.company_id = ws.company_id AND ms.id = ws.site_id
          WHERE st.company_id = ? AND st.product_id = ? GROUP BY st.location_id HAVING SUM(st.on_hand) <> 0 ORDER BY wh.name, l.code`,
      )
      .bind(a.companyId, x.product_id)
      .all<any>();
    onHand = st.results.map((r) => ({ locationId: r.location_id, locationCode: r.code, warehouseName: r.warehouse_name, siteName: r.site_name ?? null, quantity: Number(r.qty) }));
  }
  const sitesOfPlaces = [...new Set(places.results.map((p) => p.site_id).filter(Boolean))];
  const reviews = await reviewsOf(db, a.companyId, 'chemical', x.id);
  const lastReview = reviews[0]?.reviewedOn ?? null;
  const reviewDue = addMonths(lastReview ?? x.added_on, intervals.chemicalReviewMonths);
  return c.json({
    chemical: entryDTO(x, today, intervals.sdsAgeMonths),
    sds: await sdsOf(db, a.companyId, ownerOf(x), fileBase(a.companyId, x.id)),
    places: places.results.map(placeDTO),
    onHand,
    labelChecks: await labelChecksOf(db, a.companyId, 'chemical', x.id),
    reviews: a.can.view ? reviews : [],
    reviewDue,
    reviewOverdue: x.status === 'active' && reviewDue < today,
    // a new sheet since the latest review: a control review is suggested (never a deadline)
    reviewSuggested: x.status === 'active' && !!(await db.prepare(`SELECT 1 FROM erp_sds WHERE company_id = ? AND ${x.product_id ? 'product_id' : 'chemical_id'} = ? AND status = 'current' AND created_at > ?`).bind(a.companyId, x.product_id ?? x.id, lastReview ? Date.parse(`${lastReview}T23:59:59Z`) : 0).first()),
    links: await linksOf(db, a, 'chemical', x.id),
    retention: retentionOf('chemical', { packs: sitesOfPlaces.length ? await sitePacks(db, a.companyId, sitesOfPlaces[0]) : [] }),
    files: await filesOf(db, a.companyId, 'chemical', x.id),
    history: a.can.view ? await historyOf(db, a.companyId, 'chemical', x.id) : [],
    can: { edit: a.can.registers, view: a.can.view, quantities: seesQuantities(a) },
  });
});

chemicalRoutes.patch('/c/:company/chemicals/:id', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const x = await loadEntry(db, a, c.req.param('id'));
  const input = await body(c, zEntry.omit({ productId: true }).partial());
  const today = todayFrom(c.req.query('today'));
  if (input.addedOn) notFuture(input.addedOn, today, 'The date added');
  // the identity of a product-linked entry is the product master's
  if (x.product_id && (input.name !== undefined || input.manufacturer !== undefined || input.supplierId !== undefined || input.supplierName !== undefined)) throw new HttpError(400, 'This entry names a product: change its name, manufacturer and suppliers in Products');
  if (input.supplierId) await assertSupplier(db, a.companyId, input.supplierId);
  const exception = input.exception !== undefined ? input.exception : x.exception;
  const exceptionReason = exception ? (input.exceptionReason ?? x.exception_reason) : '';
  if (exception && !reasonOk(String(exceptionReason))) throw new HttpError(400, 'Say why the exception applies (at least 3 characters)');
  const next: Record<string, unknown> = { use_text: input.useText ?? x.use_text, ppe: input.ppe ?? x.ppe, exception, exception_reason: exceptionReason, added_on: input.addedOn ?? x.added_on };
  if (!x.product_id) {
    if (input.name !== undefined && !input.name.trim()) throw new HttpError(400, 'Give the chemical’s name');
    Object.assign(next, { name: input.name?.trim() ?? x.name, manufacturer: input.manufacturer ?? x.manufacturer, supplier_id: input.supplierId !== undefined ? input.supplierId : x.supplier_id, supplier_name: input.supplierId ? '' : (input.supplierName ?? x.supplier_name) });
  }
  const fields = Object.keys(next).filter((f) => next[f] !== x[f]);
  const intervals = await registerIntervals(db, a.companyId);
  if (!fields.length) return c.json(entryDTO(x, today, intervals.sdsAgeMonths));
  const t = now();
  await runW2(db, [
    db.prepare(`UPDATE whs_chemicals SET ${fields.map((f) => `${f} = ?`).join(', ')}, search = ?, updated_at = ? WHERE company_id = ? AND id = ?`).bind(...fields.map((f) => next[f]), searchText(x.number, String(next.name ?? x.product_name ?? ''), String(next.manufacturer ?? '')), t, a.companyId, x.id),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'chemical.updated', entityType: 'chemical', entityId: x.id, summary: `${x.number} changed: ${fields.join(', ')} (control review suggested)`, before: Object.fromEntries(fields.map((f) => [f, x[f]])), after: Object.fromEntries(fields.map((f) => [f, next[f]])), at: t }),
  ]);
  return c.json(entryDTO(await loadEntry(db, a, x.id), today, intervals.sdsAgeMonths));
});

// ------------------------------------------------------------------ places

const zPlace = z.object({ siteId: zId.nullable().optional(), locationId: zId.nullable().optional(), area: zText(200).optional(), maxQuantity: z.number().min(0).max(1e9).nullable().optional(), unit: zText(20).optional(), useText: zLong(1000).optional() });

async function checkPlace(db: D1Database, companyId: string, siteId: string | null | undefined, locationId: string | null | undefined) {
  if (!!siteId === !!locationId) throw new HttpError(400, 'Choose a site, or an Inventory location (not both)');
  if (siteId) await assertSite(db, companyId, siteId);
  if (locationId && !(await db.prepare('SELECT 1 FROM erp_locations WHERE company_id = ? AND id = ?').bind(companyId, locationId).first())) throw new HttpError(400, 'The location must be one of this company’s Inventory locations');
}

chemicalRoutes.post('/c/:company/chemicals/:id/places', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const x = await loadEntry(db, a, c.req.param('id'));
  const input = await body(c, zPlace);
  await checkPlace(db, a.companyId, input.siteId, input.locationId);
  const t = now();
  const pid = newId();
  await runW2(db, [
    db.prepare('INSERT INTO whs_chemical_places (id, company_id, chemical_id, site_id, location_id, area, max_quantity, unit, use_text, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(pid, a.companyId, x.id, input.siteId ?? null, input.locationId ?? null, input.area ?? '', input.maxQuantity ?? null, input.unit ?? '', input.useText ?? '', a.userId, t, t),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'chemical.place_added', entityType: 'chemical', entityId: x.id, summary: `${x.number}: a place was added${input.area ? ` (${input.area})` : ''}`, at: t }),
  ]);
  const p = await db.prepare(`${PLACE_SELECT} WHERE pl.company_id = ? AND pl.id = ?`).bind(a.companyId, pid).first<any>();
  return c.json(placeDTO(p), 201);
});

chemicalRoutes.patch('/c/:company/chemicals/:id/places/:pid', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const x = await loadEntry(db, a, c.req.param('id'));
  const p = await db.prepare('SELECT * FROM whs_chemical_places WHERE company_id = ? AND chemical_id = ? AND id = ?').bind(a.companyId, x.id, c.req.param('pid')).first<any>();
  if (!p) throw notFound('Place');
  if (p.removed_at) throw new HttpError(409, 'This place was removed');
  const input = await body(c, zPlace.partial());
  const siteId = input.siteId !== undefined ? input.siteId : p.site_id;
  const locationId = input.locationId !== undefined ? input.locationId : p.location_id;
  if (input.siteId !== undefined || input.locationId !== undefined) await checkPlace(db, a.companyId, siteId, locationId);
  const t = now();
  await runW2(db, [
    db.prepare('UPDATE whs_chemical_places SET site_id = ?, location_id = ?, area = ?, max_quantity = ?, unit = ?, use_text = ?, updated_at = ? WHERE company_id = ? AND id = ? AND removed_at IS NULL').bind(siteId, locationId, input.area ?? p.area, input.maxQuantity !== undefined ? input.maxQuantity : p.max_quantity, input.unit ?? p.unit, input.useText ?? p.use_text, t, a.companyId, p.id),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'chemical.place_changed', entityType: 'chemical', entityId: x.id, summary: `${x.number}: a place was changed`, at: t }),
  ]);
  return c.json(placeDTO(await db.prepare(`${PLACE_SELECT} WHERE pl.company_id = ? AND pl.id = ?`).bind(a.companyId, p.id).first<any>()));
});

chemicalRoutes.post('/c/:company/chemicals/:id/places/:pid/remove', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const x = await loadEntry(db, a, c.req.param('id'));
  const t = now();
  const res = await runW2(db, [db.prepare('UPDATE whs_chemical_places SET removed_at = ?, removed_by = ?, updated_at = ? WHERE company_id = ? AND chemical_id = ? AND id = ? AND removed_at IS NULL').bind(t, a.userId, t, a.companyId, x.id, c.req.param('pid'))]);
  if (!res[0].meta.changes) throw notFound('Place');
  await db.batch([eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'chemical.place_removed', entityType: 'chemical', entityId: x.id, summary: `${x.number}: a place was removed`, at: t })]);
  return c.json({ ok: true });
});

// ------------------------------------------------------------------ discontinue, restore, link

chemicalRoutes.post('/c/:company/chemicals/:id/discontinue', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const x = await loadEntry(db, a, c.req.param('id'));
  const input = await body(c, z.object({ on: zDate.optional(), reason: zLong(1000).min(3, 'Say why it was discontinued') }));
  const today = todayFrom(c.req.query('today'));
  const on = input.on ?? today;
  notFuture(on, today, 'The date discontinued');
  const t = now();
  const res = await runW2(db, [db.prepare("UPDATE whs_chemicals SET status = 'discontinued', discontinued_on = ?, discontinued_reason = ?, updated_at = ? WHERE company_id = ? AND id = ? AND status = 'active'").bind(on, input.reason, t, a.companyId, x.id)]);
  if (!res[0].meta.changes) throw new HttpError(409, `${x.number} is already discontinued`);
  await db.batch([eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'chemical.discontinued', entityType: 'chemical', entityId: x.id, summary: `${x.number} discontinued on ${on}: ${input.reason}`, at: t })]);
  const intervals = await registerIntervals(db, a.companyId);
  return c.json(entryDTO(await loadEntry(db, a, x.id), today, intervals.sdsAgeMonths));
});

chemicalRoutes.post('/c/:company/chemicals/:id/restore', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const x = await loadEntry(db, a, c.req.param('id'));
  await optionalBody(c, z.object({}).passthrough());
  const t = now();
  const stmts: D1PreparedStatement[] = [];
  if (x.product_id) stmts.push(failIfStmt(db, a.companyId, 'EXISTS (SELECT 1 FROM erp_products WHERE company_id = ? AND id = ? AND hazchem = 0)', [a.companyId, x.product_id]));
  stmts.push(db.prepare("UPDATE whs_chemicals SET status = 'active', discontinued_on = NULL, discontinued_reason = '', updated_at = ? WHERE company_id = ? AND id = ? AND status = 'discontinued'").bind(t, a.companyId, x.id));
  const res = await runW2(db, stmts, { guard: `${x.product_number ?? 'The product'} is marked not a hazardous chemical in Products: change that there first` });
  if (!res[res.length - 1].meta.changes) throw new HttpError(409, `${x.number} is in the register already`);
  await db.batch([eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'chemical.restored', entityType: 'chemical', entityId: x.id, summary: `${x.number} back in the register`, at: t })]);
  const intervals = await registerIntervals(db, a.companyId);
  return c.json(entryDTO(await loadEntry(db, a, x.id), todayFrom(c.req.query('today')), intervals.sdsAgeMonths));
});

chemicalRoutes.post('/c/:company/chemicals/:id/link-product', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const x = await loadEntry(db, a, c.req.param('id'));
  if (x.product_id) throw new HttpError(409, `${x.number} already names a product`);
  const input = await body(c, z.object({ productId: zId }));
  const p = await registrableProduct(db, a.companyId, input.productId);
  const t = now();
  const stmts: D1PreparedStatement[] = [
    // still WHS-only, and the product not marked No (two links at once: one wins, the other is refused)
    failIfStmt(db, a.companyId, 'EXISTS (SELECT 1 FROM whs_chemicals WHERE company_id = ? AND id = ? AND product_id IS NOT NULL) OR EXISTS (SELECT 1 FROM erp_products WHERE company_id = ? AND id = ? AND hazchem = 0)', [a.companyId, x.id, a.companyId, p.id]),
  ];
  // the product keeps its current sheet: the entry's current one is superseded first (frozen as it was). Worked out
  // inside the transaction, so a sheet added to the product a moment before is counted too.
  stmts.push(db.prepare("UPDATE erp_sds SET status = 'superseded', superseded_at = ?, updated_at = ? WHERE company_id = ? AND chemical_id = ? AND status = 'current' AND EXISTS (SELECT 1 FROM erp_sds o WHERE o.company_id = ? AND o.product_id = ? AND o.status = 'current')").bind(t, t, a.companyId, x.id, a.companyId, p.id));
  stmts.push(
    // the same rows, re-keyed to the product: never copied (the trigger whs_chemicals_link_moves_sds checks none is left)
    db.prepare('UPDATE erp_sds SET product_id = ?, chemical_id = NULL, updated_at = ? WHERE company_id = ? AND chemical_id = ?').bind(p.id, t, a.companyId, x.id),
    db.prepare("UPDATE whs_chemicals SET product_id = ?, name = '', manufacturer = '', supplier_id = NULL, supplier_name = '', search = ?, updated_at = ? WHERE company_id = ? AND id = ? AND product_id IS NULL").bind(p.id, searchText(x.number, p.number, p.name), t, a.companyId, x.id),
  );
  if (p.hazchem === null) stmts.push(db.prepare('UPDATE erp_products SET hazchem = 1, updated_at = ? WHERE company_id = ? AND id = ? AND hazchem IS NULL').bind(t, a.companyId, p.id));
  stmts.push(
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'chemical.linked', entityType: 'chemical', entityId: x.id, summary: `${x.number} now names product ${p.number}; its safety data sheets moved to the product`, before: { name: x.name, manufacturer: x.manufacturer }, after: { product: p.number }, at: t }),
    erpEventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'product.whs_linked', entityType: 'product', entityId: p.id, productId: p.id, summary: `${p.number} linked to WHS register entry ${x.number}${p.hazchem === null ? ' and marked a hazardous chemical' : ''}`, at: t }),
  );
  await runW2(db, stmts, { guard: 'The entry was linked to a product meanwhile, or the product was marked not a hazardous chemical', unique: { ...ONE_PER_PRODUCT, erp_sds: 'The product’s safety data sheets changed at the same moment: try again' } });
  const intervals = await registerIntervals(db, a.companyId);
  return c.json(entryDTO(await loadEntry(db, a, x.id), todayFrom(c.req.query('today')), intervals.sdsAgeMonths));
});

// ------------------------------------------------------------------ safety data sheets (through erp/sds.ts)

chemicalRoutes.post('/c/:company/chemicals/:id/sds', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const x = await loadEntry(db, a, c.req.param('id'));
  const form = await c.req.formData().catch(() => null);
  if (!form) throw new HttpError(400, 'Expected multipart/form-data');
  const made = await addSds(c.env, (p) => c.executionCtx.waitUntil(p), a, ownerOf(x), form, todayFrom(c.req.query('today')), { label: x.product_number ?? x.number, productId: x.product_id, registerEntry: { id: x.id, number: x.number }, fileBase: fileBase(a.companyId, x.id) });
  return c.json(made, 201);
});

chemicalRoutes.patch('/c/:company/chemicals/:id/sds/:sdsId', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const x = await loadEntry(db, a, c.req.param('id'));
  const input = await body(c, zSdsFields.partial());
  return c.json(await patchSds(db, a, ownerOf(x), c.req.param('sdsId'), input, { label: x.product_number ?? x.number, productId: x.product_id, registerEntry: { id: x.id, number: x.number }, fileBase: fileBase(a.companyId, x.id) }));
});

chemicalRoutes.get('/c/:company/chemicals/:id/sds/:sdsId/file', async (c) => {
  // every person in the company reads the current sheet and its versions through WHS
  const a = await requireWhs(c);
  const x = await loadEntry(c.env.DB, a, c.req.param('id'));
  return serveSds(c.env, a.companyId, ownerOf(x), c.req.param('sdsId'), c.req.query('translation') === '1', c.req.query('download') === '1');
});

// ------------------------------------------------------------------ files

/** Files of a register entry (kind chemical): every person in the company reads them; WHS staff (registers) add them. */
export async function chemicalFileAccess(db: D1Database, a: WhsAccess, _kind: W2FileKind, id: string, write: boolean): Promise<FileTarget> {
  const x = await db.prepare('SELECT number, status FROM whs_chemicals WHERE company_id = ? AND id = ?').bind(a.companyId, id).first<any>();
  if (!x) throw notFound('Register entry');
  if (write) assertWhs(a, 'registers');
  return { label: `register entry ${x.number}`, entity: 'chemical', locked: false };
}

