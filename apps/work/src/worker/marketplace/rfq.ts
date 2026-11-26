// BIZOMAT Marketplace, Phase 2: requests for quotation and quotations (docs/marketplace/README.md, "Requests for
// quotation"). Under /api/marketplace/c/:company (signed in, browser sessions only; the company in the address is the
// party acting: the buyer for /rfqs, the supplier for /invitations). Flags: marketplace_enabled and marketplace_rfq.
//
// Buyer:    GET/POST /rfqs, GET/PUT /rfqs/:id, PUT /rfqs/:id/suppliers, POST /rfqs/:id/submit | cancel | outcome | close,
//           POST /rfqs/:id/messages, GET /rfqs/:id/comparison, POST /rfqs/:id/files, POST /rfqs/:id/files/:fid/link | remove
// Supplier: GET /invitations, GET /invitations/:rfq, POST /invitations/:rfq/respond | questions | quotes | quotes/withdraw,
//           POST /invitations/:rfq/files, POST /invitations/:rfq/files/:fid/link | remove
//
// Lifecycle: draft -> submitted (held for BIZOMAT's review when something looks wrong) -> sent -> responses and
// quotations -> comparison -> outcome recorded (optional) -> closed; or cancelled; or expired (open past expires_on).
// Each supplier sees only its own invitation, thread, documents and quotations, and the buyer's documents meant for it.
// BIZOMAT takes no payment, holds no funds, charges no commission and is not a party to any contract.

import { Hono, type Context } from 'hono';
import { z } from 'zod';
import type { AppEnv, Env } from '../env';
import { HttpError, body, newId, now, parseJson, randomToken } from '../lib/util';
import { rateLimit } from '../auth/rate-limit';
import { flagOn } from '../platform/flags';
import { liveCategory, mktEventStmt, requireSupplier, zDate, zText, type SupplierAccess } from './util';
import { deny, makeLink, storeDocument } from './files';
import { notify } from './notify';

export const rfqRoutes = new Hono<AppEnv>();

export const RFQ_DISCLAIMER =
  'BIZOMAT passes requests and quotations between businesses. It takes no payment, holds no funds, charges no commission and is not a party to any contract: the buyer and the supplier agree, contract, invoice and pay each other directly.';

const MAX_SUPPLIERS = 20;
const MAX_LINES = 50;
const MAX_FILES = 30;
/** Requests a company may submit in a day (a hard limit; five or more are held for review). */
const DAILY_LIMIT = 20;
const DEFAULT_OPEN_DAYS = 60;

const today = (at = Date.now()) => new Date(at).toISOString().slice(0, 10);
const addDays = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

async function requireRfq(c: Context<AppEnv>, cap: 'view' | 'edit'): Promise<SupplierAccess> {
  const a = await requireSupplier(c, cap);
  if (!(await flagOn(c.env.DB, 'marketplace_rfq', { companyId: a.companyId, country: a.company.country }).catch(() => false))) {
    throw new HttpError(404, 'Requests for quotation are not open for this company yet.', { code: 'RFQ_OFF' });
  }
  return a;
}

const by = (a: SupplierAccess) => ({ actorId: a.userId, actorName: a.userName, actorKind: 'business' as const, area: 'rfq' as const });

export interface RfqRow {
  id: string;
  company_id: string;
  reference: string;
  title: string;
  description: string;
  category_id: string | null;
  technical_requirements: string;
  quality_requirements: string;
  delivery_suburb: string;
  delivery_state: string;
  delivery_country: string;
  delivery_terms: string;
  required_by: string | null;
  reply_by: string | null;
  expires_on: string | null;
  currency: string;
  status: 'draft' | 'submitted' | 'sent' | 'closed' | 'cancelled' | 'expired';
  review_reasons_json: string;
  submitted_at: number | null;
  sent_at: number | null;
  outcome: string | null;
  outcome_supplier_company_id: string | null;
  outcome_note: string;
  outcome_at: number | null;
  closed_at: number | null;
  cancelled_at: number | null;
  cancel_reason: string;
  expired_at: number | null;
  created_by: string | null;
  created_at: number;
  updated_at: number;
  // migration 0049
  target_budget_cents?: number | null;
  budget_shared?: number;
  sharing_note?: string;
  completed_at?: number | null;
  completion_note?: string;
}

/**
 * Where a request stands for people, worked out from its record (the status changes only through its own routes):
 * draft; published and held for BIZOMAT's review; open; closing soon (replies due within two days); under evaluation
 * (the reply date has passed); awarded; completed (the buyer recorded the order done); closed; cancelled; expired.
 */
export function lifecycleStage(r: Pick<RfqRow, 'status' | 'reply_by' | 'outcome'> & { completed_at?: number | null }, at = Date.now()): { key: string; label: string } {
  const d = (n: number) => new Date(at + n * 86_400_000).toISOString().slice(0, 10);
  if (r.status === 'draft') return { key: 'draft', label: 'Draft' };
  if (r.status === 'submitted') return { key: 'held', label: 'Published: waiting for BIZOMAT’s review' };
  if (r.status === 'sent') {
    if (r.reply_by && r.reply_by < d(0)) return { key: 'under_evaluation', label: 'Under evaluation' };
    if (r.reply_by && r.reply_by <= d(2)) return { key: 'closing_soon', label: 'Open: closing soon' };
    return { key: 'open', label: 'Open: invitations sent' };
  }
  if (r.status === 'closed') {
    if (r.completed_at) return { key: 'completed', label: 'Completed' };
    if (r.outcome === 'awarded') return { key: 'awarded', label: 'Awarded' };
    return { key: 'closed', label: r.outcome === 'not_awarded' ? 'Closed: no award' : 'Closed' };
  }
  return { key: r.status, label: r.status === 'cancelled' ? 'Cancelled' : 'Expired' };
}

// ------------------------------------------------------------------ expiry

/** RFQs still open (sent or held) past their expiry date become expired; run by the 15-minute run and before reads. */
export async function expireRfqs(db: D1Database, at = Date.now(), env?: Env): Promise<number> {
  const due = await db.prepare("SELECT id, company_id, reference, created_by FROM mkt_rfqs WHERE status IN ('sent', 'submitted') AND expires_on IS NOT NULL AND expires_on < ? LIMIT 200").bind(today(at)).all<{ id: string; company_id: string; reference: string; created_by: string | null }>();
  if (!due.results.length) return 0;
  const stmts: D1PreparedStatement[] = [];
  for (const r of due.results) {
    stmts.push(db.prepare("UPDATE mkt_rfqs SET status = 'expired', expired_at = ?, updated_at = ? WHERE company_id = ? AND id = ? AND status IN ('sent', 'submitted')").bind(at, at, r.company_id, r.id));
    stmts.push(mktEventStmt(db, { companyId: r.company_id, area: 'rfq', actorId: null, actorName: 'BIZOMAT', actorKind: 'system', action: 'rfq.expired', entityType: 'rfq', entityId: r.id, summary: `${r.reference} expired without being closed`, at }));
  }
  await db.batch(stmts);
  if (env) for (const r of due.results) await notify(env, { companyId: r.company_id, area: 'rfq', kind: 'rfq_expired', entityId: r.id, title: `Request ${r.reference} expired without being closed`, link: `/c/${r.company_id}/marketplace/rfqs/${r.id}`, dedupe: `expired:${r.id}`, roles: ['owner', 'admin'], userIds: [r.created_by] }).catch(() => undefined);
  return due.results.length;
}

// ------------------------------------------------------------------ shapes

const rfqDTO = (r: RfqRow) => ({
  id: r.id,
  reference: r.reference,
  title: r.title,
  description: r.description,
  categoryId: r.category_id,
  technicalRequirements: r.technical_requirements,
  qualityRequirements: r.quality_requirements,
  delivery: { suburb: r.delivery_suburb, state: r.delivery_state, country: r.delivery_country, terms: r.delivery_terms },
  requiredBy: r.required_by,
  replyBy: r.reply_by,
  expiresOn: r.expires_on,
  currency: r.currency,
  status: r.status,
  reviewReasons: parseJson<string[]>(r.review_reasons_json, []),
  submittedAt: r.submitted_at,
  sentAt: r.sent_at,
  outcome: r.outcome ? { outcome: r.outcome, supplierCompanyId: r.outcome_supplier_company_id, note: r.outcome_note, at: r.outcome_at } : null,
  closedAt: r.closed_at,
  cancelledAt: r.cancelled_at,
  cancelReason: r.cancel_reason,
  expiredAt: r.expired_at,
  repliesClosed: !!r.reply_by && r.reply_by < today(),
  stage: lifecycleStage(r),
  targetBudgetCents: r.target_budget_cents ?? null,
  budgetShared: !!r.budget_shared,
  sharingNote: r.sharing_note ?? '',
  completedAt: r.completed_at ?? null,
  completionNote: r.completion_note ?? '',
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});
const lineDTO = (l: any) => ({ id: l.id, position: l.position, item: l.item, material: l.material, process: l.process, quantity: l.quantity, uom: l.uom, finish: l.finish, tolerance: l.tolerance, notes: l.notes });
export const quoteDTO = (q: any) => ({
  id: q.id,
  supplierCompanyId: q.supplier_company_id,
  version: q.version,
  status: q.status,
  totalCents: q.total_cents,
  currency: q.currency,
  priceBasis: q.price_basis,
  validUntil: q.valid_until,
  expired: q.valid_until < today(),
  deliveryDays: q.delivery_days,
  deliveryEstimate: q.delivery_estimate,
  exclusions: q.exclusions,
  assumptions: q.assumptions,
  notes: q.notes,
  deviations: q.deviations ?? '',
  lines: parseJson<{ lineId: string; unitPriceCents: number; note: string }[]>(q.lines_json, []),
  submittedByName: q.submitted_by_name,
  submittedAt: q.submitted_at,
  supersededAt: q.superseded_at,
  withdrawnAt: q.withdrawn_at,
});
const messageDTO = (m: any, opts: { hideAsker?: boolean } = {}) => ({ id: m.id, kind: m.kind, supplierCompanyId: opts.hideAsker ? null : m.supplier_company_id, fromBuyer: m.author_company_id === m.company_id, authorName: m.author_name, body: m.body, at: m.created_at });
const fileDTO = (f: any) => ({ id: f.id, kind: f.kind, title: f.title, fileName: f.file_name, size: f.size, scanStatus: f.scan_status, supplierCompanyId: f.supplier_company_id, fromBuyer: f.owner_company_id === f.company_id, uploadedAt: f.uploaded_at, removedAt: f.removed_at });

async function rfqOf(db: D1Database, companyId: string, id: string): Promise<RfqRow> {
  const r = await db.prepare('SELECT * FROM mkt_rfqs WHERE company_id = ? AND id = ?').bind(companyId, id).first<RfqRow>();
  if (!r) throw new HttpError(404, 'Request not found');
  return r;
}

/** The suppliers a buyer may choose: listed in the Marketplace (approved, company active), never the buyer itself. */
async function listedSuppliers(db: D1Database, slugs: string[], buyerId: string) {
  if (!slugs.length) return [];
  const rows = await db
    .prepare(
      `SELECT s.company_id, s.slug, s.display_name FROM mkt_suppliers s JOIN mkt_published p ON p.company_id = s.company_id
         JOIN companies k ON k.id = s.company_id AND k.deleted_at IS NULL AND k.suspended_at IS NULL
         JOIN co_companies cc ON cc.id = s.company_id AND cc.deleted_at IS NULL AND cc.suspended_at IS NULL
        WHERE s.status = 'approved' AND s.slug IN (${slugs.map(() => '?').join(', ')})`,
    )
    .bind(...slugs)
    .all<{ company_id: string; slug: string; display_name: string }>();
  const missing = slugs.filter((s) => !rows.results.some((r) => r.slug === s));
  if (missing.length) throw new HttpError(400, `Not a listed supplier: ${missing.slice(0, 3).join(', ')}`, { code: 'NOT_LISTED' });
  if (rows.results.some((r) => r.company_id === buyerId)) throw new HttpError(400, 'A business cannot ask itself for a quotation.', { code: 'OWN_COMPANY' });
  return rows.results;
}

// ------------------------------------------------------------------ the buyer

const lineSchema = z.object({
  item: z.string().trim().min(2, 'Describe each item').max(160),
  material: zText(160),
  process: zText(160),
  quantity: z.number().positive('Each quantity must be more than 0').max(1e9),
  uom: z.string().trim().min(1).max(20).default('each'),
  finish: zText(160),
  tolerance: zText(160),
  notes: zText(1000),
});
const rfqSchema = z
  .object({
    title: z.string().trim().min(3, 'Give the request a title').max(160),
    description: zText(5000),
    categoryId: z.string().max(60).nullable().default(null),
    technicalRequirements: zText(5000),
    qualityRequirements: zText(2000),
    deliverySuburb: zText(80),
    deliveryState: zText(60),
    deliveryCountry: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/).default('AU'),
    deliveryTerms: zText(300),
    requiredBy: zDate.nullable().default(null),
    replyBy: zDate.nullable().default(null),
    expiresOn: zDate.nullable().default(null),
    currency: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, 'Use a currency code such as AUD').default('AUD'),
    // optional: a target budget, shared with the invited suppliers only if the buyer chooses
    targetBudgetCents: z.number().int().min(0).max(1e13).nullable().default(null),
    budgetShared: z.boolean().default(false),
    sharingNote: zText(500),
    lines: z.array(lineSchema).max(MAX_LINES).default([]),
  })
  .refine((v) => !v.replyBy || !v.expiresOn || v.expiresOn >= v.replyBy, { path: ['expiresOn'], message: 'The request cannot end before replies close' });

const rfqSearch = (v: z.infer<typeof rfqSchema>) => [v.title, v.description, v.technicalRequirements, ...v.lines.map((l) => `${l.item} ${l.material} ${l.process}`)].join(' ').toLowerCase().replace(/\s+/g, ' ').slice(0, 8000);

function lineStmts(db: D1Database, companyId: string, rfqId: string, lines: z.infer<typeof lineSchema>[]) {
  return [
    db.prepare('DELETE FROM mkt_rfq_lines WHERE company_id = ? AND rfq_id = ?').bind(companyId, rfqId),
    ...lines.map((l, i) =>
      db
        .prepare('INSERT INTO mkt_rfq_lines (id, company_id, rfq_id, position, item, material, process, quantity, uom, finish, tolerance, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(newId(), companyId, rfqId, i, l.item, l.material, l.process, l.quantity, l.uom, l.finish, l.tolerance, l.notes),
    ),
  ];
}

rfqRoutes.get('/c/:company/rfqs', async (c) => {
  const a = await requireRfq(c, 'view');
  const db = c.env.DB;
  await expireRfqs(db);
  const rows = await db
    .prepare(
      `SELECT r.*, (SELECT COUNT(*) FROM mkt_rfq_invitations i WHERE i.company_id = r.company_id AND i.rfq_id = r.id) AS suppliers,
              (SELECT COUNT(*) FROM mkt_quotes q WHERE q.company_id = r.company_id AND q.rfq_id = r.id AND q.status = 'current') AS quotes
         FROM mkt_rfqs r WHERE r.company_id = ? ORDER BY r.updated_at DESC LIMIT 200`,
    )
    .bind(a.companyId)
    .all<RfqRow & { suppliers: number; quotes: number }>();
  return c.json({ rfqs: rows.results.map((r) => ({ ...rfqDTO(r), suppliers: Number(r.suppliers), quotes: Number(r.quotes) })), disclaimer: RFQ_DISCLAIMER });
});

rfqRoutes.post('/c/:company/rfqs', async (c) => {
  const a = await requireRfq(c, 'edit');
  const db = c.env.DB;
  await rateLimit(db, `mkt-rfq-create:${a.companyId}`, 60, 86_400_000);
  const input = await body(c, rfqSchema);
  if (input.categoryId) await liveCategory(db, input.categoryId);
  const id = newId();
  const t = now();
  let reference = '';
  for (let i = 0; i < 5 && !reference; i++) {
    const cand = `MQ-${randomToken(6).replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 7)}`;
    if (cand.length >= 8 && !(await db.prepare('SELECT 1 FROM mkt_rfqs WHERE reference = ?').bind(cand).first())) reference = cand;
  }
  if (!reference) throw new HttpError(503, 'Try again in a moment.');
  await db.batch([
    db
      .prepare(
        `INSERT INTO mkt_rfqs (id, company_id, reference, title, description, category_id, technical_requirements, quality_requirements, delivery_suburb, delivery_state, delivery_country, delivery_terms,
           required_by, reply_by, expires_on, currency, target_budget_cents, budget_shared, sharing_note, status, search, created_by, created_at, updated_at, updated_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, ?, ?, ?)`,
      )
      .bind(id, a.companyId, reference, input.title, input.description, input.categoryId, input.technicalRequirements, input.qualityRequirements, input.deliverySuburb, input.deliveryState, input.deliveryCountry, input.deliveryTerms, input.requiredBy, input.replyBy, input.expiresOn, input.currency, input.targetBudgetCents, input.budgetShared ? 1 : 0, input.sharingNote, rfqSearch(input), a.userId, t, t, a.userId),
    ...lineStmts(db, a.companyId, id, input.lines),
    mktEventStmt(db, { ...by(a), companyId: a.companyId, action: 'rfq.created', entityType: 'rfq', entityId: id, summary: `${reference} drafted: ${input.title}`, at: t }),
  ]);
  return c.json({ rfq: rfqDTO(await rfqOf(db, a.companyId, id)) }, 201);
});

/** Everything the buyer sees of its request: every supplier's invitation, thread, documents and quotations. */
rfqRoutes.get('/c/:company/rfqs/:id', async (c) => {
  const a = await requireRfq(c, 'view');
  const db = c.env.DB;
  await expireRfqs(db);
  const r = await rfqOf(db, a.companyId, c.req.param('id'));
  const [lines, inv, msgs, quotes, files] = await Promise.all([
    db.prepare('SELECT * FROM mkt_rfq_lines WHERE company_id = ? AND rfq_id = ? ORDER BY position').bind(a.companyId, r.id).all(),
    db
      .prepare('SELECT i.*, s.display_name, s.slug FROM mkt_rfq_invitations i LEFT JOIN mkt_suppliers s ON s.company_id = i.supplier_company_id WHERE i.company_id = ? AND i.rfq_id = ? ORDER BY s.display_name')
      .bind(a.companyId, r.id)
      .all<any>(),
    db.prepare('SELECT * FROM mkt_rfq_messages WHERE company_id = ? AND rfq_id = ? ORDER BY created_at').bind(a.companyId, r.id).all(),
    db.prepare('SELECT * FROM mkt_quotes WHERE company_id = ? AND rfq_id = ? ORDER BY supplier_company_id, version DESC').bind(a.companyId, r.id).all(),
    db.prepare('SELECT f.*, d.file_name, d.size, d.scan_status FROM mkt_rfq_files f JOIN company_evidence d ON d.id = f.document_id WHERE f.company_id = ? AND f.rfq_id = ? ORDER BY f.uploaded_at').bind(a.companyId, r.id).all(),
  ]);
  return c.json({
    rfq: rfqDTO(r),
    lines: lines.results.map(lineDTO),
    suppliers: inv.results.map((i) => ({ companyId: i.supplier_company_id, slug: i.slug, name: i.display_name, status: i.status, invitedAt: i.invited_at, viewedAt: i.viewed_at, respondedAt: i.responded_at, declineReason: i.decline_reason })),
    messages: msgs.results.map((m) => messageDTO(m)),
    quotes: quotes.results.map(quoteDTO),
    files: files.results.map(fileDTO),
    disclaimer: RFQ_DISCLAIMER,
  });
});

rfqRoutes.put('/c/:company/rfqs/:id', async (c) => {
  const a = await requireRfq(c, 'edit');
  const db = c.env.DB;
  const r = await rfqOf(db, a.companyId, c.req.param('id'));
  if (r.status !== 'draft') throw new HttpError(409, 'Only a draft can be changed. Send the suppliers a clarification instead.', { code: 'NOT_DRAFT' });
  const input = await body(c, rfqSchema);
  if (input.categoryId) await liveCategory(db, input.categoryId);
  const t = now();
  await db.batch([
    db
      .prepare(
        `UPDATE mkt_rfqs SET title = ?, description = ?, category_id = ?, technical_requirements = ?, quality_requirements = ?, delivery_suburb = ?, delivery_state = ?, delivery_country = ?, delivery_terms = ?,
           required_by = ?, reply_by = ?, expires_on = ?, currency = ?, target_budget_cents = ?, budget_shared = ?, sharing_note = ?, search = ?, updated_at = ?, updated_by = ? WHERE company_id = ? AND id = ? AND status = 'draft'`,
      )
      .bind(input.title, input.description, input.categoryId, input.technicalRequirements, input.qualityRequirements, input.deliverySuburb, input.deliveryState, input.deliveryCountry, input.deliveryTerms, input.requiredBy, input.replyBy, input.expiresOn, input.currency, input.targetBudgetCents, input.budgetShared ? 1 : 0, input.sharingNote, rfqSearch(input), t, a.userId, a.companyId, r.id),
    ...lineStmts(db, a.companyId, r.id, input.lines),
    mktEventStmt(db, { ...by(a), companyId: a.companyId, action: 'rfq.changed', entityType: 'rfq', entityId: r.id, summary: `${r.reference} changed`, before: { title: r.title, replyBy: r.reply_by }, after: { title: input.title, replyBy: input.replyBy, lines: input.lines.length }, at: t }),
  ]);
  return c.json({ rfq: rfqDTO(await rfqOf(db, a.companyId, r.id)) });
});

rfqRoutes.put('/c/:company/rfqs/:id/suppliers', async (c) => {
  const a = await requireRfq(c, 'edit');
  const db = c.env.DB;
  const r = await rfqOf(db, a.companyId, c.req.param('id'));
  if (r.status !== 'draft') throw new HttpError(409, 'The suppliers of a request are chosen while it is a draft.', { code: 'NOT_DRAFT' });
  const input = await body(c, z.object({ suppliers: z.array(z.string().regex(/^[a-z0-9-]{3,60}$/)).max(MAX_SUPPLIERS, `Choose up to ${MAX_SUPPLIERS} suppliers`) }));
  const chosen = await listedSuppliers(db, [...new Set(input.suppliers)], a.companyId);
  const t = now();
  await db.batch([
    db.prepare('DELETE FROM mkt_rfq_invitations WHERE company_id = ? AND rfq_id = ?').bind(a.companyId, r.id),
    ...chosen.map((s) => db.prepare("INSERT INTO mkt_rfq_invitations (id, company_id, rfq_id, supplier_company_id, status, updated_at) VALUES (?, ?, ?, ?, 'selected', ?)").bind(newId(), a.companyId, r.id, s.company_id, t)),
    mktEventStmt(db, { ...by(a), companyId: a.companyId, action: 'rfq.suppliers_chosen', entityType: 'rfq', entityId: r.id, summary: `${r.reference}: ${chosen.length} supplier(s) chosen`, after: { suppliers: chosen.map((s) => s.slug) }, at: t }),
  ]);
  return c.json({ suppliers: chosen.map((s) => ({ companyId: s.company_id, slug: s.slug, name: s.display_name, status: 'selected' })) });
});

/** Why a request is held for BIZOMAT's review before it reaches the suppliers (none: it is sent at once). */
async function reviewReasons(db: D1Database, companyId: string, r: RfqRow, lines: { item: string; notes: string; material: string; process: string }[], suppliers: number, at: number): Promise<string[]> {
  const reasons: string[] = [];
  const co = await db.prepare('SELECT created_at FROM co_companies WHERE id = ?').bind(companyId).first<{ created_at: number }>();
  if (co && at - co.created_at < 86_400_000) reasons.push('The buying company was registered less than a day ago.');
  const recent = await db.prepare('SELECT COUNT(*) AS n FROM mkt_rfqs WHERE company_id = ? AND submitted_at > ?').bind(companyId, at - 86_400_000).first<{ n: number }>();
  if (Number(recent?.n ?? 0) >= 5) reasons.push('Five or more requests were submitted by this company in the last day.');
  if (suppliers > 10) reasons.push('It is sent to more than ten suppliers.');
  const text = [r.title, r.description, r.technical_requirements, r.quality_requirements, ...lines.map((l) => `${l.item} ${l.notes} ${l.material} ${l.process}`)].join(' ');
  if (/https?:\/\/|www\./i.test(text)) reasons.push('The request contains web links.');
  if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(text) || /(\+?\d[\d ()-]{8,}\d)/.test(text)) reasons.push('The request contains contact details (suppliers answer through BIZOMAT first).');
  return reasons;
}

/** Sends a request to its chosen suppliers and tells each one (in the app, and by email where that is on). */
export async function sendRfq(env: Env, r: RfqRow, actor: { id: string | null; name: string; kind: 'business' | 'admin' }, at = now()) {
  const db = env.DB;
  await db.batch([
    db.prepare("UPDATE mkt_rfqs SET status = 'sent', sent_at = ?, updated_at = ? WHERE company_id = ? AND id = ? AND status IN ('draft', 'submitted')").bind(at, at, r.company_id, r.id),
    db.prepare("UPDATE mkt_rfq_invitations SET status = 'invited', invited_at = ?, updated_at = ? WHERE company_id = ? AND rfq_id = ? AND status = 'selected'").bind(at, at, r.company_id, r.id),
    mktEventStmt(db, { companyId: r.company_id, area: 'rfq', actorId: actor.id, actorName: actor.name, actorKind: actor.kind, action: 'rfq.sent', entityType: 'rfq', entityId: r.id, summary: `${r.reference} sent to the chosen suppliers`, at }),
  ]);
  const inv = await db.prepare('SELECT supplier_company_id FROM mkt_rfq_invitations WHERE company_id = ? AND rfq_id = ?').bind(r.company_id, r.id).all<{ supplier_company_id: string }>();
  const buyer = await db.prepare('SELECT name FROM co_companies WHERE id = ?').bind(r.company_id).first<{ name: string }>();
  for (const i of inv.results) {
    await notify(env, {
      companyId: i.supplier_company_id,
      area: 'rfq',
      kind: 'rfq_invitation',
      entityId: r.id,
      // the title goes into the email: a reference and the buyer's name, never the request's own title or content
      title: `${buyer?.name ?? 'A buyer'} asks you to quote: request ${r.reference}${r.reply_by ? `, replies by ${r.reply_by}` : ''}`,
      body: `${r.title}. Open it in the Marketplace to accept, ask a question or quote.`,
      link: `/c/${i.supplier_company_id}/marketplace/invitations/${r.id}`,
      dedupe: `invite:${r.id}`,
      roles: ['owner', 'admin', 'manager'],
    });
  }
  // the buyer's own confirmation: the request went out, to how many suppliers
  await notify(env, { companyId: r.company_id, area: 'rfq', kind: 'rfq_sent', entityId: r.id, title: `Request ${r.reference} was sent to ${inv.results.length} supplier${inv.results.length === 1 ? '' : 's'}`, link: `/c/${r.company_id}/marketplace/rfqs/${r.id}`, dedupe: `sent:${r.id}`, roles: ['owner', 'admin'], userIds: [r.created_by] });
}

rfqRoutes.post('/c/:company/rfqs/:id/submit', async (c) => {
  const a = await requireRfq(c, 'edit');
  const db = c.env.DB;
  const r = await rfqOf(db, a.companyId, c.req.param('id'));
  if (r.status !== 'draft') throw new HttpError(409, 'Only a draft can be submitted.', { code: 'NOT_DRAFT' });
  const t = now();
  const sentToday = await db.prepare('SELECT COUNT(*) AS n FROM mkt_rfqs WHERE company_id = ? AND submitted_at > ?').bind(a.companyId, t - 86_400_000).first<{ n: number }>();
  if (Number(sentToday?.n ?? 0) >= DAILY_LIMIT) throw new HttpError(429, `A company can submit up to ${DAILY_LIMIT} requests a day.`, { code: 'RFQ_DAILY_LIMIT' });
  const [lines, inv] = await Promise.all([
    db.prepare('SELECT item, notes, material, process FROM mkt_rfq_lines WHERE company_id = ? AND rfq_id = ?').bind(a.companyId, r.id).all<{ item: string; notes: string; material: string; process: string }>(),
    db.prepare('SELECT COUNT(*) AS n FROM mkt_rfq_invitations WHERE company_id = ? AND rfq_id = ?').bind(a.companyId, r.id).first<{ n: number }>(),
  ]);
  const problems: string[] = [];
  if (!lines.results.length) problems.push('Add at least one requirement line.');
  if (!Number(inv?.n ?? 0)) problems.push('Choose at least one supplier.');
  if (!r.reply_by) problems.push('Set the date replies are due.');
  else if (r.reply_by < today(t)) problems.push('The reply date has passed: choose a later one.');
  if (problems.length) throw new HttpError(400, problems[0], { code: 'NOT_READY', problems });
  const expires = r.expires_on ?? addDays(r.reply_by!, DEFAULT_OPEN_DAYS);
  const reasons = await reviewReasons(db, a.companyId, r, lines.results, Number(inv?.n ?? 0), t);
  await db.batch([
    db.prepare("UPDATE mkt_rfqs SET status = 'submitted', submitted_at = ?, submitted_by = ?, expires_on = ?, review_reasons_json = ?, updated_at = ?, updated_by = ? WHERE company_id = ? AND id = ? AND status = 'draft'").bind(t, a.userId, expires, JSON.stringify(reasons), t, a.userId, a.companyId, r.id),
    mktEventStmt(db, { ...by(a), companyId: a.companyId, action: 'rfq.submitted', entityType: 'rfq', entityId: r.id, summary: reasons.length ? `${r.reference} submitted and held for BIZOMAT's review` : `${r.reference} submitted`, after: { reviewReasons: reasons }, at: t }),
  ]);
  const cur = await rfqOf(db, a.companyId, r.id);
  if (!reasons.length) await sendRfq(c.env, cur, { id: a.userId, name: a.userName, kind: 'business' }, t);
  return c.json({ rfq: rfqDTO(await rfqOf(db, a.companyId, r.id)), held: reasons.length > 0 });
});

rfqRoutes.post('/c/:company/rfqs/:id/cancel', async (c) => {
  const a = await requireRfq(c, 'edit');
  const db = c.env.DB;
  const r = await rfqOf(db, a.companyId, c.req.param('id'));
  if (!['draft', 'submitted', 'sent'].includes(r.status)) throw new HttpError(409, 'This request is already finished.');
  const input = await body(c, z.object({ reason: z.string().trim().min(3, 'Say why it is cancelled').max(500) }));
  const t = now();
  await db.batch([
    db.prepare("UPDATE mkt_rfqs SET status = 'cancelled', cancelled_at = ?, cancelled_by = ?, cancel_reason = ?, updated_at = ? WHERE company_id = ? AND id = ? AND status IN ('draft', 'submitted', 'sent')").bind(t, a.userId, input.reason, t, a.companyId, r.id),
    mktEventStmt(db, { ...by(a), companyId: a.companyId, action: 'rfq.cancelled', entityType: 'rfq', entityId: r.id, summary: `${r.reference} cancelled by the buyer`, before: { status: r.status }, after: { reason: input.reason }, at: t }),
  ]);
  if (r.status === 'sent') {
    const inv = await db.prepare("SELECT supplier_company_id FROM mkt_rfq_invitations WHERE company_id = ? AND rfq_id = ? AND status <> 'selected'").bind(a.companyId, r.id).all<{ supplier_company_id: string }>();
    for (const i of inv.results) await notify(c.env, { companyId: i.supplier_company_id, area: 'rfq', kind: 'rfq_cancelled', entityId: r.id, title: `Request ${r.reference} was cancelled by the buyer`, body: input.reason, link: `/c/${i.supplier_company_id}/marketplace/invitations/${r.id}`, dedupe: `cancel:${r.id}`, roles: ['owner', 'admin', 'manager'] });
  }
  return c.json({ rfq: rfqDTO(await rfqOf(db, a.companyId, r.id)) });
});

const buyerMessageSchema = z.object({ supplierCompanyId: z.string().max(64).nullable().default(null), body: z.string().trim().min(1).max(4000), toAll: z.boolean().default(false) });

rfqRoutes.post('/c/:company/rfqs/:id/messages', async (c) => {
  const a = await requireRfq(c, 'edit');
  const db = c.env.DB;
  const r = await rfqOf(db, a.companyId, c.req.param('id'));
  if (r.status !== 'sent') throw new HttpError(409, 'Messages go to suppliers while the request is open.');
  const input = await body(c, buyerMessageSchema);
  const t = now();
  const targets: string[] = [];
  if (input.toAll) {
    const inv = await db.prepare("SELECT supplier_company_id FROM mkt_rfq_invitations WHERE company_id = ? AND rfq_id = ? AND status NOT IN ('selected', 'declined', 'withdrawn')").bind(a.companyId, r.id).all<{ supplier_company_id: string }>();
    targets.push(...inv.results.map((i) => i.supplier_company_id));
  } else {
    if (!input.supplierCompanyId) throw new HttpError(400, 'Choose the supplier, or send it to every supplier.');
    const inv = await db.prepare("SELECT 1 FROM mkt_rfq_invitations WHERE company_id = ? AND rfq_id = ? AND supplier_company_id = ? AND status <> 'selected'").bind(a.companyId, r.id, input.supplierCompanyId).first();
    if (!inv) throw new HttpError(404, 'Supplier not on this request');
    targets.push(input.supplierCompanyId);
  }
  const id = newId();
  await db.batch([
    db
      .prepare('INSERT INTO mkt_rfq_messages (id, company_id, rfq_id, supplier_company_id, kind, author_company_id, author_user_id, author_name, body, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, a.companyId, r.id, input.toAll ? null : input.supplierCompanyId, input.toAll ? 'addendum' : 'answer', a.companyId, a.userId, a.userName, input.body, t),
    mktEventStmt(db, { ...by(a), companyId: a.companyId, action: input.toAll ? 'rfq.addendum' : 'rfq.answer', entityType: 'rfq', entityId: r.id, summary: input.toAll ? `${r.reference}: clarification sent to every supplier` : `${r.reference}: clarification answered`, at: t }),
  ]);
  for (const s of targets) await notify(c.env, { companyId: s, area: 'rfq', kind: 'rfq_clarification', entityId: r.id, title: `Clarification on request ${r.reference}`, body: input.body.slice(0, 300), link: `/c/${s}/marketplace/invitations/${r.id}`, dedupe: `msg:${id}`, roles: ['owner', 'admin', 'manager'] });
  return c.json({ message: messageDTO({ id, kind: input.toAll ? 'addendum' : 'answer', supplier_company_id: input.toAll ? null : input.supplierCompanyId, company_id: a.companyId, author_company_id: a.companyId, author_name: a.userName, body: input.body, created_at: t }) }, 201);
});

/** Each supplier's current quotation side by side. Currencies are never converted; the lowest is shown per currency. */
rfqRoutes.get('/c/:company/rfqs/:id/comparison', async (c) => {
  const a = await requireRfq(c, 'view');
  const db = c.env.DB;
  const r = await rfqOf(db, a.companyId, c.req.param('id'));
  const [lines, inv, quotes] = await Promise.all([
    db.prepare('SELECT * FROM mkt_rfq_lines WHERE company_id = ? AND rfq_id = ? ORDER BY position').bind(a.companyId, r.id).all(),
    db.prepare('SELECT i.supplier_company_id, i.status, i.buyer_mark, i.decline_reason, s.display_name, s.slug FROM mkt_rfq_invitations i LEFT JOIN mkt_suppliers s ON s.company_id = i.supplier_company_id WHERE i.company_id = ? AND i.rfq_id = ?').bind(a.companyId, r.id).all<any>(),
    db.prepare('SELECT * FROM mkt_quotes WHERE company_id = ? AND rfq_id = ? ORDER BY version DESC').bind(a.companyId, r.id).all<any>(),
  ]);
  const rows = inv.results.map((i) => {
    const mine = quotes.results.filter((q) => q.supplier_company_id === i.supplier_company_id);
    const current = mine.find((q) => q.status === 'current') ?? null;
    return { supplierCompanyId: i.supplier_company_id, name: i.display_name, slug: i.slug, status: i.status, response: i.status === 'declined' ? 'declined' : current ? 'quoted' : i.status === 'withdrawn' ? 'withdrawn' : 'outstanding', declineReason: i.status === 'declined' ? i.decline_reason : '', mark: i.buyer_mark ?? '', revisions: mine.length, history: mine.map((q) => ({ version: q.version, status: q.status, totalCents: q.total_cents, currency: q.currency, submittedAt: q.submitted_at })), quote: current ? quoteDTO(current) : null };
  });
  const lowest: Record<string, number> = {};
  for (const x of rows) if (x.quote && !x.quote.expired) lowest[x.quote.currency] = Math.min(lowest[x.quote.currency] ?? Infinity, x.quote.totalCents);
  return c.json({
    rfq: rfqDTO(r),
    lines: lines.results.map(lineDTO),
    rows: rows.map((x) => ({ ...x, lowestInCurrency: !!x.quote && !x.quote.expired && lowest[x.quote.currency] === x.quote.totalCents })),
    summary: { invited: rows.length, quoted: rows.filter((x) => x.response === 'quoted').length, declined: rows.filter((x) => x.response === 'declined').length, outstanding: rows.filter((x) => x.response === 'outstanding').length },
    note: 'Totals are as each supplier quoted them, in their own currency: BIZOMAT converts nothing and ranks no one. A quotation past its validity date is marked expired. The decision is yours.',
    disclaimer: RFQ_DISCLAIMER,
  });
});

/** The buyer's own shortlist or rejection of a supplier's quotation (seen by the buyer only; the supplier is not told). */
rfqRoutes.post('/c/:company/rfqs/:id/suppliers/:supplier/mark', async (c) => {
  const a = await requireRfq(c, 'edit');
  const db = c.env.DB;
  const r = await rfqOf(db, a.companyId, c.req.param('id'));
  if (!['sent', 'closed'].includes(r.status)) throw new HttpError(409, 'Mark quotations once the request has been sent.', { code: 'NOT_SENT' });
  const input = await body(c, z.object({ mark: z.enum(['', 'shortlisted', 'rejected']) }));
  const t = now();
  const res = await db.prepare('UPDATE mkt_rfq_invitations SET buyer_mark = ?, buyer_marked_at = ?, updated_at = ? WHERE company_id = ? AND rfq_id = ? AND supplier_company_id = ?').bind(input.mark, t, t, a.companyId, r.id, c.req.param('supplier')).run();
  if (!res.meta.changes) throw new HttpError(404, 'Supplier not on this request');
  await mktEventStmt(db, { ...by(a), companyId: a.companyId, action: 'rfq.marked', entityType: 'rfq', entityId: r.id, summary: `${r.reference}: a quotation ${input.mark ? `marked ${input.mark}` : 'unmarked'}`, after: { supplierCompanyId: c.req.param('supplier'), mark: input.mark }, at: t }).run();
  return c.json({ ok: true, mark: input.mark });
});

/** The buyer records, if it chooses to, that the order with the chosen supplier was completed (nothing is paid here). */
rfqRoutes.post('/c/:company/rfqs/:id/complete', async (c) => {
  const a = await requireRfq(c, 'edit');
  const db = c.env.DB;
  const r = await rfqOf(db, a.companyId, c.req.param('id'));
  if (r.status !== 'closed' || r.outcome !== 'awarded') throw new HttpError(409, 'Record a completed order on a closed request with a chosen supplier.', { code: 'NOT_AWARDED' });
  if (r.completed_at) throw new HttpError(409, 'Already recorded as completed.', { code: 'ALREADY_COMPLETED' });
  const input = await body(c, z.object({ note: zText(500) }));
  const t = now();
  await db.batch([
    db.prepare("UPDATE mkt_rfqs SET completed_at = ?, completed_by = ?, completion_note = ?, updated_at = ? WHERE company_id = ? AND id = ? AND status = 'closed' AND completed_at IS NULL").bind(t, a.userId, input.note, t, a.companyId, r.id),
    mktEventStmt(db, { ...by(a), companyId: a.companyId, action: 'rfq.completed', entityType: 'rfq', entityId: r.id, summary: `${r.reference}: the buyer recorded the order as completed`, at: t }),
  ]);
  return c.json({ rfq: rfqDTO(await rfqOf(db, a.companyId, r.id)) });
});

rfqRoutes.post('/c/:company/rfqs/:id/outcome', async (c) => {
  const a = await requireRfq(c, 'edit');
  const db = c.env.DB;
  const r = await rfqOf(db, a.companyId, c.req.param('id'));
  if (r.status !== 'sent' && r.status !== 'expired') throw new HttpError(409, 'An outcome is recorded for a sent request before it is closed.');
  const input = await body(c, z.object({ outcome: z.enum(['awarded', 'not_awarded', 'no_decision']), supplierCompanyId: z.string().max(64).nullable().default(null), note: zText(1000) }));
  if (input.outcome === 'awarded') {
    if (!input.supplierCompanyId) throw new HttpError(400, 'Choose the supplier whose quotation was chosen.');
    const q = await db.prepare("SELECT 1 FROM mkt_quotes WHERE company_id = ? AND rfq_id = ? AND supplier_company_id = ? AND status = 'current'").bind(a.companyId, r.id, input.supplierCompanyId).first();
    if (!q) throw new HttpError(400, 'Only a supplier with a current quotation can be chosen.');
  }
  const t = now();
  await db.batch([
    db.prepare('UPDATE mkt_rfqs SET outcome = ?, outcome_supplier_company_id = ?, outcome_note = ?, outcome_at = ?, outcome_by = ?, updated_at = ? WHERE company_id = ? AND id = ?').bind(input.outcome, input.outcome === 'awarded' ? input.supplierCompanyId : null, input.note, t, a.userId, t, a.companyId, r.id),
    mktEventStmt(db, { ...by(a), companyId: a.companyId, action: 'rfq.outcome', entityType: 'rfq', entityId: r.id, summary: `${r.reference}: outcome recorded (${input.outcome.replace('_', ' ')})`, before: r.outcome ? { outcome: r.outcome, supplierCompanyId: r.outcome_supplier_company_id } : null, after: { outcome: input.outcome, supplierCompanyId: input.supplierCompanyId }, at: t }),
  ]);
  if (input.outcome === 'awarded' && input.supplierCompanyId) {
    await notify(c.env, { companyId: input.supplierCompanyId, area: 'rfq', kind: 'rfq_awarded', entityId: r.id, title: `The buyer chose your quotation for ${r.reference}`, body: 'The buyer will contact you to agree the order. BIZOMAT is not a party to it: you contract, invoice and are paid directly.', link: `/c/${input.supplierCompanyId}/marketplace/invitations/${r.id}`, dedupe: `award:${r.id}:${input.supplierCompanyId}`, roles: ['owner', 'admin', 'manager'] });
  }
  return c.json({ rfq: rfqDTO(await rfqOf(db, a.companyId, r.id)) });
});

rfqRoutes.post('/c/:company/rfqs/:id/close', async (c) => {
  const a = await requireRfq(c, 'edit');
  const db = c.env.DB;
  const r = await rfqOf(db, a.companyId, c.req.param('id'));
  if (r.status !== 'sent' && r.status !== 'expired') throw new HttpError(409, 'Only a sent or expired request can be closed.');
  const t = now();
  await db.batch([
    db.prepare("UPDATE mkt_rfqs SET status = 'closed', closed_at = ?, closed_by = ?, updated_at = ? WHERE company_id = ? AND id = ? AND status IN ('sent', 'expired')").bind(t, a.userId, t, a.companyId, r.id),
    mktEventStmt(db, { ...by(a), companyId: a.companyId, action: 'rfq.closed', entityType: 'rfq', entityId: r.id, summary: `${r.reference} closed by the buyer`, before: { status: r.status }, at: t }),
  ]);
  const inv = await db.prepare("SELECT supplier_company_id FROM mkt_rfq_invitations WHERE company_id = ? AND rfq_id = ? AND status IN ('quoted', 'accepted', 'clarification', 'viewed', 'invited')").bind(a.companyId, r.id).all<{ supplier_company_id: string }>();
  for (const i of inv.results) await notify(c.env, { companyId: i.supplier_company_id, area: 'rfq', kind: 'rfq_closed', entityId: r.id, title: `Request ${r.reference} is closed`, link: `/c/${i.supplier_company_id}/marketplace/invitations/${r.id}`, dedupe: `close:${r.id}`, roles: ['owner', 'admin', 'manager'] });
  return c.json({ rfq: rfqDTO(await rfqOf(db, a.companyId, r.id)) });
});

// ------------------------------------------------------------------ documents (both sides)

const fileForm = async (c: Context<AppEnv>, kinds: readonly string[]) => {
  const form = await c.req.formData().catch(() => null);
  if (!form) throw new HttpError(400, 'Send the document as a form');
  const kind = String(form.get('kind') ?? '');
  if (!kinds.includes(kind)) throw new HttpError(400, 'Choose what the document is');
  const title = String(form.get('title') ?? '').trim().slice(0, 160);
  const supplier = String(form.get('supplierCompanyId') ?? '').trim();
  return { form, kind, title, supplier: supplier || null };
};

async function addFile(c: Context<AppEnv>, a: SupplierAccess, r: RfqRow, opts: { kind: string; title: string; supplierCompanyId: string | null; form: FormData }) {
  const db = c.env.DB;
  await rateLimit(db, `mkt-rfq-file:${a.userId}`, 60, 3_600_000);
  const n = await db.prepare('SELECT COUNT(*) AS n FROM mkt_rfq_files WHERE company_id = ? AND rfq_id = ? AND removed_at IS NULL').bind(r.company_id, r.id).first<{ n: number }>();
  if (Number(n?.n ?? 0) >= MAX_FILES) throw new HttpError(409, `A request can hold up to ${MAX_FILES} documents.`);
  const { doc, stmt } = await storeDocument(c, a.companyId, 'rfq', opts.form.get('file'), a.userId);
  const id = newId();
  const t = now();
  await db.batch([
    stmt,
    db
      .prepare('INSERT INTO mkt_rfq_files (id, company_id, rfq_id, document_id, owner_company_id, supplier_company_id, kind, title, uploaded_by, uploaded_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, r.company_id, r.id, doc.documentId, a.companyId, opts.supplierCompanyId, opts.kind, opts.title || doc.name, a.userId, t),
    mktEventStmt(db, { ...by(a), companyId: r.company_id, action: 'rfq.document_added', entityType: 'rfq_file', entityId: id, summary: `${r.reference}: document added (${opts.kind.replace('_', ' ')})`, after: { fileName: doc.name, by: a.companyId === r.company_id ? 'buyer' : 'supplier' }, at: t }),
  ]);
  return { id, fileName: doc.name, scanStatus: 'pending' };
}

rfqRoutes.post('/c/:company/rfqs/:id/files', async (c) => {
  const a = await requireRfq(c, 'edit');
  const r = await rfqOf(c.env.DB, a.companyId, c.req.param('id'));
  if (!['draft', 'submitted', 'sent'].includes(r.status)) throw new HttpError(409, 'Documents are added while the request is open.');
  const f = await fileForm(c, ['drawing', 'specification', 'other']);
  if (f.supplier && !(await c.env.DB.prepare('SELECT 1 FROM mkt_rfq_invitations WHERE company_id = ? AND rfq_id = ? AND supplier_company_id = ?').bind(a.companyId, r.id, f.supplier).first())) throw new HttpError(404, 'Supplier not on this request');
  return c.json({ file: await addFile(c, a, r, { kind: f.kind, title: f.title, supplierCompanyId: f.supplier, form: f.form }) }, 201);
});

rfqRoutes.post('/c/:company/rfqs/:id/files/:fid/:action{link|remove}', async (c) => {
  const action = c.req.param('action');
  const a = await requireRfq(c, action === 'link' ? 'view' : 'edit');
  const db = c.env.DB;
  const r = await rfqOf(db, a.companyId, c.req.param('id'));
  const f = await db.prepare('SELECT f.*, d.scan_status FROM mkt_rfq_files f JOIN company_evidence d ON d.id = f.document_id WHERE f.company_id = ? AND f.rfq_id = ? AND f.id = ? AND f.removed_at IS NULL').bind(a.companyId, r.id, c.req.param('fid')).first<any>();
  if (!f) return deny(c, c.req.param('fid'), 'rfq', a.companyId, 'Not a document of this request');
  if (action === 'link') return c.json(await makeLink(c, { fileId: f.id, fileKind: 'rfq', companyId: r.company_id, role: 'buyer', scanStatus: f.scan_status }));
  if (f.owner_company_id !== a.companyId) throw new HttpError(403, 'Only the business that added a document removes it.');
  const t = now();
  await db.batch([
    db.prepare('UPDATE mkt_rfq_files SET removed_at = ?, removed_by = ? WHERE company_id = ? AND id = ? AND removed_at IS NULL').bind(t, a.userId, a.companyId, f.id),
    mktEventStmt(db, { ...by(a), companyId: r.company_id, action: 'rfq.document_removed', entityType: 'rfq_file', entityId: f.id, summary: `${r.reference}: document removed`, at: t }),
  ]);
  return c.json({ ok: true });
});

// ------------------------------------------------------------------ the supplier

/** The invitation of this supplier company to a request it may see (sent or finished, never a draft or a held one). */
async function invitationOf(db: D1Database, supplierId: string, rfqId: string) {
  const row = await db
    .prepare(
      `SELECT i.*, r.company_id AS buyer_id FROM mkt_rfq_invitations i JOIN mkt_rfqs r ON r.company_id = i.company_id AND r.id = i.rfq_id
        WHERE i.supplier_company_id = ? AND i.rfq_id = ? AND i.status <> 'selected' AND r.status IN ('sent', 'closed', 'cancelled', 'expired')`,
    )
    .bind(supplierId, rfqId)
    .first<any>();
  if (!row) throw new HttpError(404, 'Request not found');
  const rfq = await rfqOf(db, row.buyer_id, rfqId);
  return { inv: row, rfq };
}

rfqRoutes.get('/c/:company/invitations', async (c) => {
  const a = await requireRfq(c, 'view');
  const db = c.env.DB;
  await expireRfqs(db);
  const rows = await db
    .prepare(
      `SELECT r.id, r.reference, r.title, r.status AS rfq_status, r.reply_by, r.expires_on, r.sent_at, i.status, i.invited_at, cc.name AS buyer_name,
              (SELECT q.version FROM mkt_quotes q WHERE q.company_id = i.company_id AND q.rfq_id = i.rfq_id AND q.supplier_company_id = i.supplier_company_id AND q.status = 'current') AS quote_version
         FROM mkt_rfq_invitations i JOIN mkt_rfqs r ON r.company_id = i.company_id AND r.id = i.rfq_id LEFT JOIN co_companies cc ON cc.id = r.company_id
        WHERE i.supplier_company_id = ? AND i.status <> 'selected' AND r.status IN ('sent', 'closed', 'cancelled', 'expired')
        ORDER BY r.sent_at DESC LIMIT 200`,
    )
    .bind(a.companyId)
    .all<any>();
  return c.json({
    invitations: rows.results.map((r) => ({ rfqId: r.id, reference: r.reference, title: r.title, buyer: r.buyer_name, rfqStatus: r.rfq_status, status: r.status, replyBy: r.reply_by, expiresOn: r.expires_on, sentAt: r.sent_at, quoteVersion: r.quote_version ?? null })),
    disclaimer: RFQ_DISCLAIMER,
  });
});

rfqRoutes.get('/c/:company/invitations/:rfq', async (c) => {
  const a = await requireRfq(c, 'view');
  const db = c.env.DB;
  await expireRfqs(db);
  const { inv, rfq } = await invitationOf(db, a.companyId, c.req.param('rfq'));
  const t = now();
  if (!inv.viewed_at) {
    await db.batch([
      db.prepare("UPDATE mkt_rfq_invitations SET viewed_at = ?, status = CASE WHEN status = 'invited' THEN 'viewed' ELSE status END, updated_at = ? WHERE company_id = ? AND id = ?").bind(t, t, inv.company_id, inv.id),
      mktEventStmt(db, { ...by(a), companyId: rfq.company_id, action: 'rfq.viewed', entityType: 'rfq', entityId: rfq.id, summary: `${rfq.reference} opened by an invited supplier`, after: { supplierCompanyId: a.companyId }, at: t }),
    ]);
  }
  const [lines, msgs, quotes, files, buyer] = await Promise.all([
    db.prepare('SELECT * FROM mkt_rfq_lines WHERE company_id = ? AND rfq_id = ? ORDER BY position').bind(rfq.company_id, rfq.id).all(),
    db.prepare('SELECT * FROM mkt_rfq_messages WHERE company_id = ? AND rfq_id = ? AND (supplier_company_id = ? OR supplier_company_id IS NULL) ORDER BY created_at').bind(rfq.company_id, rfq.id, a.companyId).all(),
    db.prepare('SELECT * FROM mkt_quotes WHERE company_id = ? AND rfq_id = ? AND supplier_company_id = ? ORDER BY version DESC').bind(rfq.company_id, rfq.id, a.companyId).all(),
    db
      .prepare(
        `SELECT f.*, d.file_name, d.size, d.scan_status FROM mkt_rfq_files f JOIN company_evidence d ON d.id = f.document_id
          WHERE f.company_id = ? AND f.rfq_id = ? AND f.removed_at IS NULL AND ((f.owner_company_id = f.company_id AND f.supplier_company_id IS NULL) OR f.supplier_company_id = ? OR f.owner_company_id = ?) ORDER BY f.uploaded_at`,
      )
      .bind(rfq.company_id, rfq.id, a.companyId, a.companyId)
      .all(),
    db.prepare('SELECT name FROM co_companies WHERE id = ?').bind(rfq.company_id).first<{ name: string }>(),
  ]);
  const rr = rfqDTO(rfq);
  return c.json({
    // The buyer's review notes, and the outcome unless it concerns this supplier, stay the buyer's.
    rfq: { ...rr, targetBudgetCents: rr.budgetShared ? rr.targetBudgetCents : null, completedAt: null, completionNote: '', reviewReasons: [], outcome: rr.outcome && rr.outcome.supplierCompanyId === a.companyId ? { outcome: 'awarded', supplierCompanyId: a.companyId, note: '', at: rr.outcome.at } : null },
    buyer: { name: buyer?.name ?? '' },
    invitation: { status: inv.status, invitedAt: inv.invited_at, viewedAt: inv.viewed_at ?? t, respondedAt: inv.responded_at, declineReason: inv.decline_reason },
    lines: lines.results.map(lineDTO),
    messages: msgs.results.map((m) => messageDTO(m, { hideAsker: true })),
    quotes: quotes.results.map(quoteDTO),
    files: files.results.map(fileDTO),
    disclaimer: RFQ_DISCLAIMER,
  });
});

function assertCanRespond(rfq: RfqRow, inv: any) {
  if (rfq.status !== 'sent') throw new HttpError(409, 'This request is no longer open.', { code: 'RFQ_NOT_OPEN' });
  if (inv.status === 'declined' || inv.status === 'withdrawn') throw new HttpError(409, 'You have declined this request or withdrawn your quotation.', { code: 'INVITATION_CLOSED' });
}

rfqRoutes.post('/c/:company/invitations/:rfq/respond', async (c) => {
  const a = await requireRfq(c, 'edit');
  const db = c.env.DB;
  const { inv, rfq } = await invitationOf(db, a.companyId, c.req.param('rfq'));
  assertCanRespond(rfq, inv);
  const input = await body(c, z.object({ action: z.enum(['accept', 'decline']), reason: zText(500) }));
  if (input.action === 'decline' && inv.status === 'quoted') throw new HttpError(409, 'Withdraw your quotation first.');
  if (input.action === 'decline' && input.reason.length < 3) throw new HttpError(400, 'Say briefly why you decline.');
  const t = now();
  const status = input.action === 'accept' ? (inv.status === 'quoted' ? 'quoted' : 'accepted') : 'declined';
  await db.batch([
    db.prepare('UPDATE mkt_rfq_invitations SET status = ?, responded_at = ?, decline_reason = ?, updated_at = ? WHERE company_id = ? AND id = ?').bind(status, t, input.action === 'decline' ? input.reason : '', t, inv.company_id, inv.id),
    mktEventStmt(db, { ...by(a), companyId: rfq.company_id, action: `rfq.supplier_${input.action === 'accept' ? 'accepted' : 'declined'}`, entityType: 'rfq', entityId: rfq.id, summary: `${rfq.reference}: a supplier ${input.action === 'accept' ? 'accepted the invitation' : 'declined'}`, before: { status: inv.status }, after: { supplierCompanyId: a.companyId, status }, at: t }),
  ]);
  if (input.action === 'accept' && inv.status !== 'quoted' && inv.status !== 'accepted') await notify(c.env, { companyId: rfq.company_id, area: 'rfq', kind: 'rfq_accepted', entityId: rfq.id, title: `A supplier accepted the invitation to request ${rfq.reference}`, link: `/c/${rfq.company_id}/marketplace/rfqs/${rfq.id}`, dedupe: `accept:${rfq.id}:${a.companyId}`, roles: ['owner', 'admin'], userIds: [rfq.created_by] });
  if (input.action === 'decline') await notify(c.env, { companyId: rfq.company_id, area: 'rfq', kind: 'rfq_declined', entityId: rfq.id, title: `A supplier declined request ${rfq.reference}`, body: input.reason, link: `/c/${rfq.company_id}/marketplace/rfqs/${rfq.id}`, dedupe: `decline:${rfq.id}:${a.companyId}`, roles: ['owner', 'admin'], userIds: [rfq.created_by] });
  return c.json({ status });
});

rfqRoutes.post('/c/:company/invitations/:rfq/questions', async (c) => {
  const a = await requireRfq(c, 'edit');
  const db = c.env.DB;
  await rateLimit(db, `mkt-rfq-question:${a.userId}`, 30, 3_600_000);
  const { inv, rfq } = await invitationOf(db, a.companyId, c.req.param('rfq'));
  assertCanRespond(rfq, inv);
  const input = await body(c, z.object({ body: z.string().trim().min(3, 'Write the question').max(4000) }));
  const id = newId();
  const t = now();
  await db.batch([
    db.prepare("INSERT INTO mkt_rfq_messages (id, company_id, rfq_id, supplier_company_id, kind, author_company_id, author_user_id, author_name, body, created_at) VALUES (?, ?, ?, ?, 'question', ?, ?, ?, ?, ?)").bind(id, rfq.company_id, rfq.id, a.companyId, a.companyId, a.userId, a.userName, input.body, t),
    db.prepare("UPDATE mkt_rfq_invitations SET status = CASE WHEN status = 'quoted' THEN 'quoted' ELSE 'clarification' END, updated_at = ? WHERE company_id = ? AND id = ?").bind(t, inv.company_id, inv.id),
    mktEventStmt(db, { ...by(a), companyId: rfq.company_id, action: 'rfq.question', entityType: 'rfq', entityId: rfq.id, summary: `${rfq.reference}: a supplier asked for clarification`, after: { supplierCompanyId: a.companyId }, at: t }),
  ]);
  await notify(c.env, { companyId: rfq.company_id, area: 'rfq', kind: 'rfq_question', entityId: rfq.id, title: `A supplier asks about request ${rfq.reference}`, body: input.body.slice(0, 300), link: `/c/${rfq.company_id}/marketplace/rfqs/${rfq.id}`, dedupe: `q:${id}`, roles: ['owner', 'admin'], userIds: [rfq.created_by] });
  return c.json({ message: { id, kind: 'question', body: input.body, at: t } }, 201);
});

const quoteSchema = z.object({
  totalCents: z.number().int().min(0).max(1e13),
  currency: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, 'Use a currency code such as AUD'),
  priceBasis: zText(160),
  validUntil: zDate,
  deliveryDays: z.number().int().min(0).max(1000).nullable().default(null),
  deliveryEstimate: zText(300),
  exclusions: zText(2000),
  assumptions: zText(2000),
  notes: zText(2000),
  // where the offer differs from the request's technical requirements (material, tolerance, finish, standard)
  deviations: zText(2000),
  lines: z.array(z.object({ lineId: z.string().max(64), unitPriceCents: z.number().int().min(0).max(1e12), note: zText(300) })).max(MAX_LINES).default([]),
});

rfqRoutes.post('/c/:company/invitations/:rfq/quotes', async (c) => {
  const a = await requireRfq(c, 'edit');
  const db = c.env.DB;
  await rateLimit(db, `mkt-quote:${a.companyId}`, 60, 3_600_000);
  const { inv, rfq } = await invitationOf(db, a.companyId, c.req.param('rfq'));
  assertCanRespond(rfq, inv);
  const t = now();
  if (rfq.reply_by && rfq.reply_by < today(t)) throw new HttpError(409, 'Replies to this request closed on its reply date.', { code: 'REPLIES_CLOSED' });
  const input = await body(c, quoteSchema);
  if (input.validUntil < today(t)) throw new HttpError(400, 'The quotation must be valid until today or later.');
  const lineIds = new Set((await db.prepare('SELECT id FROM mkt_rfq_lines WHERE company_id = ? AND rfq_id = ?').bind(rfq.company_id, rfq.id).all<{ id: string }>()).results.map((l) => l.id));
  if (input.lines.some((l) => !lineIds.has(l.lineId))) throw new HttpError(400, 'A priced line is not part of this request.');
  const prev = await db.prepare('SELECT MAX(version) AS v FROM mkt_quotes WHERE company_id = ? AND rfq_id = ? AND supplier_company_id = ?').bind(rfq.company_id, rfq.id, a.companyId).first<{ v: number | null }>();
  const version = Number(prev?.v ?? 0) + 1;
  const id = newId();
  await db.batch([
    db.prepare("UPDATE mkt_quotes SET status = 'superseded', superseded_at = ? WHERE company_id = ? AND rfq_id = ? AND supplier_company_id = ? AND status = 'current'").bind(t, rfq.company_id, rfq.id, a.companyId),
    db
      .prepare(
        `INSERT INTO mkt_quotes (id, company_id, rfq_id, supplier_company_id, version, status, total_cents, currency, price_basis, valid_until, delivery_days, delivery_estimate, exclusions, assumptions, notes, deviations, lines_json, submitted_by, submitted_by_name, submitted_at)
         VALUES (?, ?, ?, ?, ?, 'current', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(id, rfq.company_id, rfq.id, a.companyId, version, input.totalCents, input.currency, input.priceBasis, input.validUntil, input.deliveryDays, input.deliveryEstimate, input.exclusions, input.assumptions, input.notes, input.deviations, JSON.stringify(input.lines), a.userId, a.userName, t),
    db.prepare("UPDATE mkt_rfq_invitations SET status = 'quoted', responded_at = COALESCE(responded_at, ?), updated_at = ? WHERE company_id = ? AND id = ?").bind(t, t, inv.company_id, inv.id),
    mktEventStmt(db, { ...by(a), companyId: rfq.company_id, action: version === 1 ? 'rfq.quote_submitted' : 'rfq.quote_revised', entityType: 'quote', entityId: id, summary: `${rfq.reference}: quotation ${version === 1 ? 'received' : `revised (version ${version})`}`, after: { supplierCompanyId: a.companyId, version, currency: input.currency }, at: t }),
  ]);
  await notify(c.env, { companyId: rfq.company_id, area: 'rfq', kind: version === 1 ? 'rfq_quote' : 'rfq_quote_revised', entityId: rfq.id, title: version === 1 ? `Quotation received for ${rfq.reference}` : `Quotation revised for ${rfq.reference}`, link: `/c/${rfq.company_id}/marketplace/rfqs/${rfq.id}`, dedupe: `quote:${id}`, roles: ['owner', 'admin'], userIds: [rfq.created_by] });
  return c.json({ quote: quoteDTO((await db.prepare('SELECT * FROM mkt_quotes WHERE company_id = ? AND id = ?').bind(rfq.company_id, id).first())!) }, 201);
});

rfqRoutes.post('/c/:company/invitations/:rfq/quotes/withdraw', async (c) => {
  const a = await requireRfq(c, 'edit');
  const db = c.env.DB;
  const { inv, rfq } = await invitationOf(db, a.companyId, c.req.param('rfq'));
  if (rfq.status !== 'sent') throw new HttpError(409, 'This request is no longer open.');
  const cur = await db.prepare("SELECT id, version FROM mkt_quotes WHERE company_id = ? AND rfq_id = ? AND supplier_company_id = ? AND status = 'current'").bind(rfq.company_id, rfq.id, a.companyId).first<{ id: string; version: number }>();
  if (!cur) throw new HttpError(404, 'No current quotation');
  const t = now();
  await db.batch([
    db.prepare("UPDATE mkt_quotes SET status = 'withdrawn', withdrawn_at = ?, withdrawn_by = ? WHERE company_id = ? AND id = ? AND status = 'current'").bind(t, a.userId, rfq.company_id, cur.id),
    db.prepare("UPDATE mkt_rfq_invitations SET status = 'withdrawn', updated_at = ? WHERE company_id = ? AND id = ?").bind(t, inv.company_id, inv.id),
    mktEventStmt(db, { ...by(a), companyId: rfq.company_id, action: 'rfq.quote_withdrawn', entityType: 'quote', entityId: cur.id, summary: `${rfq.reference}: quotation withdrawn by the supplier`, after: { supplierCompanyId: a.companyId, version: cur.version }, at: t }),
  ]);
  await notify(c.env, { companyId: rfq.company_id, area: 'rfq', kind: 'rfq_quote_withdrawn', entityId: rfq.id, title: `A quotation for ${rfq.reference} was withdrawn`, link: `/c/${rfq.company_id}/marketplace/rfqs/${rfq.id}`, dedupe: `withdraw:${cur.id}`, roles: ['owner', 'admin'], userIds: [rfq.created_by] });
  return c.json({ ok: true });
});

rfqRoutes.post('/c/:company/invitations/:rfq/files', async (c) => {
  const a = await requireRfq(c, 'edit');
  const db = c.env.DB;
  const { inv, rfq } = await invitationOf(db, a.companyId, c.req.param('rfq'));
  assertCanRespond(rfq, inv);
  const f = await fileForm(c, ['quote_document', 'drawing', 'other']);
  return c.json({ file: await addFile(c, a, rfq, { kind: f.kind, title: f.title, supplierCompanyId: a.companyId, form: f.form }) }, 201);
});

rfqRoutes.post('/c/:company/invitations/:rfq/files/:fid/:action{link|remove}', async (c) => {
  const action = c.req.param('action');
  const a = await requireRfq(c, action === 'link' ? 'view' : 'edit');
  const db = c.env.DB;
  let found: Awaited<ReturnType<typeof invitationOf>>;
  try {
    found = await invitationOf(db, a.companyId, c.req.param('rfq'));
  } catch {
    return deny(c, c.req.param('fid'), 'rfq', null, 'Not invited to this request');
  }
  const { rfq } = found;
  const f = await db
    .prepare(
      `SELECT f.*, d.scan_status FROM mkt_rfq_files f JOIN company_evidence d ON d.id = f.document_id
        WHERE f.company_id = ? AND f.rfq_id = ? AND f.id = ? AND f.removed_at IS NULL AND ((f.owner_company_id = f.company_id AND f.supplier_company_id IS NULL) OR f.supplier_company_id = ? OR f.owner_company_id = ?)`,
    )
    .bind(rfq.company_id, rfq.id, c.req.param('fid'), a.companyId, a.companyId)
    .first<any>();
  if (!f) return deny(c, c.req.param('fid'), 'rfq', rfq.company_id, 'A document not meant for this supplier');
  if (action === 'link') return c.json(await makeLink(c, { fileId: f.id, fileKind: 'rfq', companyId: rfq.company_id, role: 'supplier', scanStatus: f.scan_status }));
  if (f.owner_company_id !== a.companyId) throw new HttpError(403, 'Only the business that added a document removes it.');
  const t = now();
  await db.batch([
    db.prepare('UPDATE mkt_rfq_files SET removed_at = ?, removed_by = ? WHERE company_id = ? AND id = ? AND removed_at IS NULL').bind(t, a.userId, rfq.company_id, f.id),
    mktEventStmt(db, { ...by(a), companyId: rfq.company_id, action: 'rfq.document_removed', entityType: 'rfq_file', entityId: f.id, summary: `${rfq.reference}: document removed by the supplier`, at: t }),
  ]);
  return c.json({ ok: true });
});

