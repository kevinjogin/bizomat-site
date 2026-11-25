// BIZOMAT WHS Release W2, stream B: safety data sheets (docs/whs/design/design-w2.md, sections 3 C 9 and 11, 5.3 and 6.2).
// The one place that writes erp_sds: a product's versions (product_id) or a WHS-only register entry's (chemical_id),
// each file kept exactly as obtained, one current version per product or entry, superseded versions frozen (database
// triggers). The classification shown is the one written on the current sheet; BIZOMAT classifies nothing, writes no
// sheet and changes none.
//
// ERP routes (Products; WHS's chemicals routes call the same functions):
//   PUT  /api/erp/c/:company/products/:id/hazchem               products.edit (Yes, No, or Not stated)
//   POST /api/erp/c/:company/products/:id/sds                   products.edit or WHS registers (multipart)
//   PATCH /api/erp/c/:company/products/:id/sds/:sdsId           as above: the current version's transcription only
//   GET  /api/erp/c/:company/products/:id/sds/:sdsId/file       products.view (or any member, through WHS)
//
// Rules held in the same transaction as each write: the version the person saw is still current (else 409 and the
// uploaded objects are removed), and a register entry that names a product never gets sheets of its own
// (W2_INSERT_GUARDS.sdsOfProductEntry: migration 0044 has no INSERT trigger, so this guard is that rule).
import { Hono } from 'hono';
import { z } from 'zod';
import type { AppEnv, Env } from '../env';
import { HttpError, newId, notFound, now } from '../lib/util';
import { validateUpload } from '../routes/files';
import { canEditSds, loadWhsAccess, peopleWith, type WhsAccess } from '../whs/access';
import { HAZCHEM, SDS_STATUS } from '../whs/lists-w2';
import { W2_INSERT_GUARDS, WHS_KIND_LABEL, alert, eventStmt as whsEventStmt, failIfStmt } from '../whs/util';
import { runW2 } from '../whs/w2';
import { can, loadErpAccess, requireErp, type ErpAccess } from './access';
import { eventStmt } from './util';

export const sdsRoutes = new Hono<AppEnv>();

/** Whose sheets: a product's, or a WHS-only register entry's. */
export type SdsOwner = { productId: string; chemicalId?: undefined } | { chemicalId: string; productId?: undefined };

const ownerSql = (o: SdsOwner) => (o.productId ? { col: 'product_id', id: o.productId } : { col: 'chemical_id', id: o.chemicalId! });

function list(json: string | null | undefined): string[] {
  try {
    const v = JSON.parse(json || '[]');
    return Array.isArray(v) ? v.map(String) : [];
  } catch {
    return [];
  }
}

export function sdsDTO(s: any, fileBase: string) {
  return {
    id: s.id,
    status: s.status,
    statusLabel: WHS_KIND_LABEL(SDS_STATUS, s.status),
    nameOnSds: s.name_on_sds,
    manufacturer: s.manufacturer,
    supplierDetails: s.supplier_details,
    issueDate: s.issue_date,
    obtainedOn: s.obtained_on,
    obtainedFrom: s.obtained_from,
    notClassified: !!s.not_classified,
    signalWord: s.signal_word,
    hazardClasses: list(s.hazard_classes_json),
    hazardStatements: list(s.hazard_statements_json),
    pictograms: list(s.pictograms_json),
    unNumber: s.un_number,
    dgClass: s.dg_class,
    packingGroup: s.packing_group,
    notes: s.notes,
    fileName: s.file_name,
    fileUrl: `${fileBase}/${s.id}/file`,
    translationName: s.translation_name,
    translationUrl: s.translation_r2_key ? `${fileBase}/${s.id}/file?translation=1` : null,
    supersededAt: s.superseded_at,
    createdAt: s.created_at,
    updatedAt: s.updated_at,
  };
}

/** Every version of an owner's sheets, current first, with the current one apart. */
export async function sdsOf(db: D1Database, companyId: string, owner: SdsOwner, fileBase: string) {
  const o = ownerSql(owner);
  const rows = await db.prepare(`SELECT * FROM erp_sds WHERE company_id = ? AND ${o.col} = ? ORDER BY CASE status WHEN 'current' THEN 0 ELSE 1 END, created_at DESC LIMIT 100`).bind(companyId, o.id).all<any>();
  const versions = rows.results.map((s) => sdsDTO(s, fileBase));
  return { current: versions.find((v) => v.status === 'current') ?? null, versions };
}

/** The product's flag as a word (NULL not stated, 0 no, 1 yes). */
export const hazchemOf = (v: number | null | undefined): keyof typeof HAZCHEM => (v === 1 ? 'yes' : v === 0 ? 'no' : 'not_stated');

// ------------------------------------------------------------------ the transcription

const zList = (max: number, each = 300) => z.array(z.string().trim().min(1).max(each)).max(max);
export const zSdsFields = z.object({
  nameOnSds: z.string().trim().min(1, 'Give the product name as the sheet writes it').max(200),
  manufacturer: z.string().trim().max(200).optional(),
  supplierDetails: z.string().trim().max(1000).optional(),
  issueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date like 2026-11-14').nullable().optional(),
  obtainedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date like 2026-11-14').optional(),
  obtainedFrom: z.string().trim().max(300).optional(),
  notClassified: z.boolean().optional(),
  signalWord: z.enum(['', 'Danger', 'Warning']).optional(),
  hazardClasses: zList(40).optional(),
  hazardStatements: zList(80).optional(),
  pictograms: zList(9, 20).optional(),
  unNumber: z.string().trim().max(20).optional(),
  dgClass: z.string().trim().max(20).optional(),
  packingGroup: z.string().trim().max(10).optional(),
  notes: z.string().trim().max(3000).optional(),
  /** The current version the person saw (null: none): if another was added meanwhile, nothing is saved (409). */
  expectedCurrentId: z.string().max(64).nullable().optional(),
});
export type SdsFields = z.infer<typeof zSdsFields>;

/** Who is acting: their id and name for the history, and where to look for alerts. */
interface Actor {
  companyId: string;
  companyName: string;
  kind: string;
  userId: string;
  userName: string;
}

/**
 * Adds a new current version for `owner` from a multipart form (`file`, optional `translation`, and `data` holding the
 * transcription as JSON). Supersedes the version that was current, in one transaction. `label` names the owner in the
 * history (a product number or a register entry number); `registerEntry` is the WHS register entry when there is one
 * (its history line, and the "control review suggested" alert to WHS managers).
 */
export async function addSds(env: Env, waitUntil: (p: Promise<unknown>) => void, a: Actor, owner: SdsOwner, form: FormData, today: string, ctx: { label: string; productId: string | null; registerEntry: { id: string; number: string } | null; fileBase: string }) {
  const db = env.DB;
  const file = form.get('file');
  if (!(file instanceof File)) throw new HttpError(400, 'Attach the safety data sheet (a PDF or a picture)');
  let data: unknown;
  try {
    data = JSON.parse(String(form.get('data') ?? '{}'));
  } catch {
    throw new HttpError(400, 'The sheet’s details could not be read');
  }
  const parsed = zSdsFields.safeParse(data);
  if (!parsed.success) throw new HttpError(400, 'Invalid request', parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })));
  const input = parsed.data;
  const obtainedOn = input.obtainedOn ?? today;
  if (obtainedOn > today) throw new HttpError(400, 'The date obtained cannot be after today');
  if (input.issueDate && input.issueDate > today) throw new HttpError(400, 'The issue date cannot be after today');
  const main = await validateUpload(file);
  if (main.type !== 'application/pdf' && !main.type.startsWith('image/')) throw new HttpError(400, 'A safety data sheet is kept as a PDF or a picture');
  const tr = form.get('translation');
  const translation = tr instanceof File ? await validateUpload(tr) : null;
  const o = ownerSql(owner);
  const id = newId();
  const key = `sds/${a.companyId}/${o.id}/${id}`;
  const trKey = translation ? `${key}-translation` : null;
  await env.FILES.put(key, main.bytes, { httpMetadata: { contentType: main.type }, customMetadata: { uploader: a.userId } });
  if (translation) await env.FILES.put(trKey!, translation.bytes, { httpMetadata: { contentType: translation.type }, customMetadata: { uploader: a.userId } });
  const t = now();
  const stmts: D1PreparedStatement[] = [];
  // the version the person saw is still the current one (null: they saw none); left out, the unique index still keeps one current
  if (input.expectedCurrentId !== undefined) {
    stmts.push(
      input.expectedCurrentId
        ? failIfStmt(db, a.companyId, `NOT EXISTS (SELECT 1 FROM erp_sds WHERE company_id = ? AND ${o.col} = ? AND id = ? AND status = 'current')`, [a.companyId, o.id, input.expectedCurrentId])
        : failIfStmt(db, a.companyId, `EXISTS (SELECT 1 FROM erp_sds WHERE company_id = ? AND ${o.col} = ? AND status = 'current')`, [a.companyId, o.id]),
    );
  }
  // an entry that names a product holds no sheets of its own (the rule migration 0044 cannot hold with a trigger)
  if (owner.chemicalId) stmts.push(W2_INSERT_GUARDS.sdsOfProductEntry(db, a.companyId, owner.chemicalId));
  stmts.push(
    db.prepare(`UPDATE erp_sds SET status = 'superseded', superseded_by = ?, superseded_at = ?, updated_at = ? WHERE company_id = ? AND ${o.col} = ? AND status = 'current'`).bind(id, t, t, a.companyId, o.id),
    db
      .prepare(
        `INSERT INTO erp_sds (id, company_id, product_id, chemical_id, status, name_on_sds, manufacturer, supplier_details, issue_date, obtained_on, obtained_from, not_classified, signal_word, hazard_classes_json, hazard_statements_json, pictograms_json, un_number, dg_class, packing_group, notes, file_name, mime, size, r2_key, translation_name, translation_mime, translation_size, translation_r2_key, created_by, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'current', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        id,
        a.companyId,
        owner.productId ?? null,
        owner.chemicalId ?? null,
        input.nameOnSds,
        input.manufacturer ?? '',
        input.supplierDetails ?? '',
        input.issueDate ?? null,
        obtainedOn,
        input.obtainedFrom ?? '',
        input.notClassified ? 1 : 0,
        input.signalWord ?? '',
        JSON.stringify(input.hazardClasses ?? []),
        JSON.stringify(input.hazardStatements ?? []),
        JSON.stringify(input.pictograms ?? []),
        input.unNumber ?? '',
        input.dgClass ?? '',
        input.packingGroup ?? '',
        input.notes ?? '',
        main.name,
        main.type,
        main.bytes.byteLength,
        key,
        translation?.name ?? null,
        translation?.type ?? null,
        translation ? translation.bytes.byteLength : null,
        trKey,
        a.userId,
        t,
        t,
      ),
  );
  if (ctx.productId) stmts.push(eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'sds.added', entityType: 'product', entityId: ctx.productId, productId: ctx.productId, summary: `Safety data sheet added for ${ctx.label}: ${input.nameOnSds}${input.issueDate ? `, issued ${input.issueDate}` : ''}`, at: t }));
  if (ctx.registerEntry) stmts.push(whsEventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'sds.added', entityType: 'chemical', entityId: ctx.registerEntry.id, summary: `${ctx.registerEntry.number}: a new safety data sheet version was added (control review suggested)`, at: t }));
  try {
    await runW2(db, stmts, { guard: 'Another version was added meanwhile: open the latest and try again' });
  } catch (e) {
    waitUntil(Promise.all([env.FILES.delete(key), trKey ? env.FILES.delete(trKey) : Promise.resolve()]));
    const msg = String((e as Error)?.message ?? e);
    // the entry was linked to a product meanwhile: its sheets are the product's now
    if (owner.chemicalId && e instanceof HttpError && e.status === 409) {
      const linked = await db.prepare('SELECT product_id FROM whs_chemicals WHERE company_id = ? AND id = ?').bind(a.companyId, owner.chemicalId).first<{ product_id: string | null }>();
      if (linked?.product_id) throw new HttpError(409, 'The entry names a product now: its safety data sheets are the product’s');
    }
    if (/UNIQUE constraint failed: .*erp_sds/i.test(msg)) throw new HttpError(409, 'Another version was added meanwhile: open the latest and try again');
    throw e;
  }
  // a new sheet: a control review is suggested to WHS managers (in the app; never a deadline)
  if (ctx.registerEntry) {
    const managers = await peopleWith(db, a as any, ['whs_manager']);
    await alert(env, { companyId: a.companyId, companyName: a.companyName, demo: a.kind === 'demo', userIds: managers.filter((u) => u !== a.userId), kind: 'sds_review', title: `${ctx.registerEntry.number}: new safety data sheet, control review suggested`, link: `/c/${a.companyId}/whs/chemicals/${ctx.registerEntry.id}`, entityType: 'chemical', entityId: ctx.registerEntry.id, dedupe: `sds-review:${id}` }).catch(() => 0);
  }
  const row = await db.prepare('SELECT * FROM erp_sds WHERE company_id = ? AND id = ?').bind(a.companyId, id).first<any>();
  return sdsDTO(row, ctx.fileBase);
}

/** Corrects a transcription error in the current version: the before and after go in the history. */
export async function patchSds(db: D1Database, a: Actor, owner: SdsOwner, sdsId: string, input: Partial<SdsFields>, ctx: { label: string; productId: string | null; registerEntry: { id: string; number: string } | null; fileBase: string }) {
  const o = ownerSql(owner);
  const s = await db.prepare(`SELECT * FROM erp_sds WHERE company_id = ? AND ${o.col} = ? AND id = ?`).bind(a.companyId, o.id, sdsId).first<any>();
  if (!s) throw notFound('Safety data sheet');
  if (s.status !== 'current') throw new HttpError(409, 'A superseded safety data sheet is kept as it was');
  if (input.issueDate && input.issueDate > new Date(now()).toISOString().slice(0, 10)) throw new HttpError(400, 'The issue date cannot be after today');
  const cols: Record<string, unknown> = {
    name_on_sds: input.nameOnSds,
    manufacturer: input.manufacturer,
    supplier_details: input.supplierDetails,
    issue_date: input.issueDate,
    obtained_from: input.obtainedFrom,
    not_classified: input.notClassified === undefined ? undefined : input.notClassified ? 1 : 0,
    signal_word: input.signalWord,
    hazard_classes_json: input.hazardClasses ? JSON.stringify(input.hazardClasses) : undefined,
    hazard_statements_json: input.hazardStatements ? JSON.stringify(input.hazardStatements) : undefined,
    pictograms_json: input.pictograms ? JSON.stringify(input.pictograms) : undefined,
    un_number: input.unNumber,
    dg_class: input.dgClass,
    packing_group: input.packingGroup,
    notes: input.notes,
  };
  const fields = Object.keys(cols).filter((k) => cols[k] !== undefined && cols[k] !== s[k]);
  if (!fields.length) return sdsDTO(s, ctx.fileBase);
  const t = now();
  const before = Object.fromEntries(fields.map((f) => [f, s[f]]));
  const after = Object.fromEntries(fields.map((f) => [f, cols[f]]));
  const stmts: D1PreparedStatement[] = [
    // the trigger erp_sds_superseded_kept refuses this if it was superseded meanwhile
    db.prepare(`UPDATE erp_sds SET ${fields.map((f) => `${f} = ?`).join(', ')}, updated_at = ? WHERE company_id = ? AND id = ?`).bind(...fields.map((f) => cols[f]), t, a.companyId, s.id),
  ];
  if (ctx.productId) stmts.push(eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'sds.corrected', entityType: 'product', entityId: ctx.productId, productId: ctx.productId, summary: `Safety data sheet of ${ctx.label} corrected: ${fields.join(', ')}`, before, after, at: t }));
  if (ctx.registerEntry) stmts.push(whsEventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'sds.corrected', entityType: 'chemical', entityId: ctx.registerEntry.id, summary: `${ctx.registerEntry.number}: safety data sheet corrected (${fields.join(', ')})`, before, after, at: t }));
  await runW2(db, stmts);
  const row = await db.prepare('SELECT * FROM erp_sds WHERE company_id = ? AND id = ?').bind(a.companyId, s.id).first<any>();
  return sdsDTO(row, ctx.fileBase);
}

/** Serves a sheet's file (or its translation) as WHS files are served: private, no-store, sandboxed. */
export async function serveSds(env: Env, companyId: string, owner: SdsOwner, sdsId: string, translation: boolean, download: boolean): Promise<Response> {
  const o = ownerSql(owner);
  const s = await env.DB.prepare(`SELECT * FROM erp_sds WHERE company_id = ? AND ${o.col} = ? AND id = ?`).bind(companyId, o.id, sdsId).first<any>();
  if (!s || (translation && !s.translation_r2_key)) throw notFound('Safety data sheet');
  const obj = await env.FILES.get(translation ? s.translation_r2_key : s.r2_key);
  if (!obj) throw notFound('Safety data sheet');
  const mime = translation ? s.translation_mime : s.mime;
  const name = translation ? s.translation_name : s.file_name;
  const inline = !download && (String(mime).startsWith('image/') || mime === 'application/pdf');
  return new Response(obj.body, {
    headers: {
      'Content-Type': mime,
      'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(name)}`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
    },
  });
}

/** The register entry that names a product, if any (for its history line and alert). */
export async function entryOfProduct(db: D1Database, companyId: string, productId: string) {
  return db.prepare('SELECT id, number, status FROM whs_chemicals WHERE company_id = ? AND product_id = ?').bind(companyId, productId).first<{ id: string; number: string; status: string }>();
}

// ------------------------------------------------------------------ ERP routes (Products)

async function productFor(db: D1Database, companyId: string, id: string) {
  const p = await db.prepare('SELECT id, number, name, hazchem, archived_at FROM erp_products WHERE company_id = ? AND id = ?').bind(companyId, String(id).slice(0, 64)).first<any>();
  if (!p) throw notFound('Product');
  return p;
}

/** Product editors and the WHS registers' keepers add and correct a product's sheets. */
async function requireSdsEditor(c: any): Promise<{ erp: ErpAccess; whs: WhsAccess | null }> {
  // a person of the company (404 otherwise), whatever their ERP role: WHS staff may keep sheets without editing products
  const erp = await loadErpAccess(c.env.DB, c.req.param('company') ?? '', c.get('user'));
  const whs = await loadWhsAccess(c.env.DB, erp.companyId, c.get('user')).catch(() => null);
  if (!canEditSds(erp, whs)) throw new HttpError(403, 'Only product editors and WHS staff can add or correct safety data sheets');
  return { erp, whs };
}

const fileBaseOf = (companyId: string, productId: string) => `/api/erp/c/${companyId}/products/${productId}/sds`;

sdsRoutes.put('/c/:company/products/:id/hazchem', async (c) => {
  const a = await requireErp(c, 'products.edit');
  const db = c.env.DB;
  const p = await productFor(db, a.companyId, c.req.param('id'));
  if (p.archived_at) throw new HttpError(409, `${p.number} is archived: restore it first`);
  const raw = (await c.req.json().catch(() => ({}))) as { hazchem?: unknown };
  const v = raw.hazchem;
  if (!(v === 'yes' || v === 'no' || v === 'not_stated')) throw new HttpError(400, 'Say Yes, No or Not stated');
  const next = v === 'yes' ? 1 : v === 'no' ? 0 : null;
  if (next === p.hazchem || (next === null && p.hazchem === null)) return c.json({ hazchem: hazchemOf(p.hazchem) });
  const t = now();
  const entry = await entryOfProduct(db, a.companyId, p.id);
  await runW2(
    db,
    [
      // No (or Not stated) while an entry of the register in use names the product: discontinue it there first
      ...(next === 1 ? [] : [failIfStmt(db, a.companyId, "EXISTS (SELECT 1 FROM whs_chemicals WHERE company_id = ? AND product_id = ? AND status = 'active')", [a.companyId, p.id])]),
      db.prepare('UPDATE erp_products SET hazchem = ?, updated_at = ? WHERE company_id = ? AND id = ?').bind(next, t, a.companyId, p.id),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'product.hazchem', entityType: 'product', entityId: p.id, productId: p.id, summary: `${p.number}: hazardous chemical set to ${WHS_KIND_LABEL(HAZCHEM, hazchemOf(next))}`, before: { hazchem: hazchemOf(p.hazchem) }, after: { hazchem: hazchemOf(next) }, at: t }),
    ],
    { guard: entry ? `It is in the hazardous chemicals register as ${entry.number}: discontinue it there first` : 'It is in the hazardous chemicals register: discontinue it there first' },
  );
  return c.json({ hazchem: hazchemOf(next) });
});

sdsRoutes.get('/c/:company/products/:id/sds', async (c) => {
  const a = await requireErp(c, 'products.view');
  const db = c.env.DB;
  const p = await productFor(db, a.companyId, c.req.param('id'));
  const whs = await loadWhsAccess(db, a.companyId, c.get('user')).catch(() => null);
  return c.json({ hazchem: hazchemOf(p.hazchem), sds: await sdsOf(db, a.companyId, { productId: p.id }, fileBaseOf(a.companyId, p.id)), entry: await entryOfProduct(db, a.companyId, p.id), can: { editSds: canEditSds(a, whs), editHazchem: can(a, 'products.edit') } });
});

sdsRoutes.post('/c/:company/products/:id/sds', async (c) => {
  const { erp } = await requireSdsEditor(c);
  const db = c.env.DB;
  const p = await productFor(db, erp.companyId, c.req.param('id'));
  if (p.archived_at) throw new HttpError(409, `${p.number} is archived: restore it first`);
  const form = await c.req.formData().catch(() => null);
  if (!form) throw new HttpError(400, 'Expected multipart/form-data');
  const entry = await entryOfProduct(db, erp.companyId, p.id);
  const today = new Date(now()).toISOString().slice(0, 10);
  const made = await addSds(c.env, (x) => c.executionCtx.waitUntil(x), erp, { productId: p.id }, form, c.req.query('today') && /^\d{4}-\d{2}-\d{2}$/.test(c.req.query('today')!) ? c.req.query('today')! : today, { label: p.number, productId: p.id, registerEntry: entry ? { id: entry.id, number: entry.number } : null, fileBase: fileBaseOf(erp.companyId, p.id) });
  return c.json(made, 201);
});

sdsRoutes.patch('/c/:company/products/:id/sds/:sdsId', async (c) => {
  const { erp } = await requireSdsEditor(c);
  const db = c.env.DB;
  const p = await productFor(db, erp.companyId, c.req.param('id'));
  const raw = await c.req.json().catch(() => null);
  const parsed = zSdsFields.partial().safeParse(raw ?? {});
  if (!parsed.success) throw new HttpError(400, 'Invalid request', parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })));
  const entry = await entryOfProduct(db, erp.companyId, p.id);
  return c.json(await patchSds(db, erp, { productId: p.id }, c.req.param('sdsId'), parsed.data, { label: p.number, productId: p.id, registerEntry: entry ? { id: entry.id, number: entry.number } : null, fileBase: fileBaseOf(erp.companyId, p.id) }));
});

sdsRoutes.get('/c/:company/products/:id/sds/:sdsId/file', async (c) => {
  const a = await requireErp(c, 'products.view');
  const p = await productFor(c.env.DB, a.companyId, c.req.param('id'));
  return serveSds(c.env, a.companyId, { productId: p.id }, c.req.param('sdsId'), c.req.query('translation') === '1', c.req.query('download') === '1');
});

// ------------------------------------------------------------------ the goods receipt hook

/**
 * After a goods receipt commits: the received products marked hazardous with no current sheet alert the WHS registers'
 * keepers in the app (once per product). Never blocks or changes the receipt. Returns the products named.
 */
export async function sdsNeededAfterReceipt(env: Env, a: Actor, productIds: string[]): Promise<{ id: string; number: string; name: string }[]> {
  const ids = [...new Set(productIds.filter(Boolean))].slice(0, 200);
  if (!ids.length) return [];
  const db = env.DB;
  const rows = await db
    .prepare(`SELECT p.id, p.number, p.name FROM erp_products p WHERE p.company_id = ? AND p.hazchem = 1 AND p.id IN (${ids.map(() => '?').join(', ')}) AND NOT EXISTS (SELECT 1 FROM erp_sds s WHERE s.company_id = p.company_id AND s.product_id = p.id AND s.status = 'current')`)
    .bind(a.companyId, ...ids)
    .all<{ id: string; number: string; name: string }>();
  if (!rows.results.length) return [];
  const keepers = await peopleWith(db, a as any, ['whs_manager', 'whs_officer']);
  for (const p of rows.results) {
    await alert(env, { companyId: a.companyId, companyName: a.companyName, demo: a.kind === 'demo', userIds: keepers, kind: 'sds_needed', title: `${p.number} ${p.name}: received with no current safety data sheet`, link: `/c/${a.companyId}/products/${p.id}`, entityType: 'product', entityId: p.id, dedupe: `sds-needed:${p.id}` }).catch(() => 0);
  }
  return rows.results;
}
