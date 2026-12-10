// The supplier portal (batch 2, item 5; flag supplier_portal, off until the owner switches it on; docs/erp/supplier-portal.md).
//
// A buyer invites one of a supplier's people by email (erp_supplier_portal_users). That person signs in with their own
// BIZOMAT account (one is made from the invitation if they have none), and accepts with the account of the invited
// address. They are never members of the company and have no ERP role: the portal reads only that supplier's records
// in that company, every statement scoped by company and supplier.
//
//   Purchase orders  once sent to the supplier (and later received, closed or cancelled): the lines, prices, dates,
//                    terms and the notes for the supplier, as the order's PDF shows them; acknowledged once per revision
//                    (accepted with the promised date, or declined), which tells the buyer.
//   Requests         the requests for quotation the supplier is on, once sent; a quotation is sent while the request is
//                    open, and replaces their earlier one. Nobody's other quotation, and not who was chosen.
//   Documents        PDF and images added to an order, with the same checks as every upload; the portal shows the
//                    supplier's own, never the company's attachments.
//   Invoices         (10 Dec 2026) sent against a sent order, line by line; the company accepts one (which starts a
//                    three-way invoice match where Invoice matching is on) or disputes it with a note.
//   Catalogue        (10 Dec 2026) proposed part numbers, prices, lead times and minimum orders for products the supplier
//                    already supplies, and new items; the company accepts (applied to who supplies what) or rejects.
//   Details          (10 Dec 2026) proposed contact details, addresses, contacts and certificates; the company accepts
//                    or rejects. Bank details are never taken through the portal.
// Everything is in the company's history (erp_events) and the audit log; revoking ends the access at once.

import { Hono, type Context } from 'hono';
import { z } from 'zod';
import type { AppEnv, Env } from '../env';
import { HttpError, body, clientIp, newId, notFound, now, parseJson, randomToken, sha256Hex } from '../lib/util';
import { rateLimit } from '../auth/rate-limit';
import { MAX_FILE_BYTES, validateUpload } from '../routes/files';
import { flagOn, moduleEnabled, type ModuleKey } from '../platform/flags';
import { audit } from '../services/audit';
import { enqueueEmail, processOutbox } from '../services/email/outbox';
import { emailConfig } from '../services/email/provider';
import { emailEnv } from '../services/email/settings';
import { appBase } from '../services/app-url';
import { checkAddress, loadPolicy } from '../services/signup-guard';
import { can, requireErp } from './access';
import { badState, dollars, eventStmt, eventStmtIf, zDate, zId, zText } from './util';
import { alert } from './objects/alerts';
import { saveRecord } from './objects/store';
import { runAction } from './objects/actions';
import { MODULE_BY_KEY, OBJECT_BY_KEY } from '../../shared/erp-objects';

const INVITE_DAYS = 14;
const OPEN_PO = ['approved', 'sent', 'partially_received'];
const SHOWN_PO = [...OPEN_PO, 'received', 'closed'];

async function portalOn(db: D1Database, companyId: string): Promise<boolean> {
  return flagOn(db, 'supplier_portal', { companyId }).catch(() => false);
}

/** The portal is open for the company only with the flag on, Procurement switched on, and the company not suspended or deleted. */
async function companyOpen(db: D1Database, companyId: string): Promise<boolean> {
  if (!(await portalOn(db, companyId))) return false;
  if (!(await moduleEnabled(db, 'procurement', companyId).catch(() => false))) return false;
  const closed = await db.prepare('SELECT 1 FROM companies k WHERE k.id = ? AND (k.deleted_at IS NOT NULL OR EXISTS (SELECT 1 FROM co_companies cc WHERE cc.id = k.id AND (cc.suspended_at IS NOT NULL OR cc.deleted_at IS NOT NULL)))').bind(companyId).first();
  return !closed;
}

const erpUrl = (env: Env, path: string) => `${appBase(env).origin}/erp${path.startsWith('/') ? path : `/${path}`}`;

// ------------------------------------------------------------------ the buyer's side (inside the ERP)

export const supplierPortalStaffRoutes = new Hono<AppEnv>();

async function staffSupplier(c: Context<AppEnv>, cap: 'suppliers.view' | 'suppliers.edit') {
  const a = await requireErp(c, cap);
  if (!(await portalOn(c.env.DB, a.companyId))) throw new HttpError(404, 'The supplier portal is not switched on for this company');
  const s = await c.env.DB.prepare('SELECT id, number, legal_name, trading_name, status, archived_at FROM erp_suppliers WHERE company_id = ? AND id = ?').bind(a.companyId, c.req.param('id')).first<any>();
  if (!s) throw notFound('Supplier');
  return { a, s };
}

function portalUserDTO(r: any) {
  return { id: r.id, email: r.email, status: r.status, name: r.user_name ?? null, invitedAt: r.invited_at, expiresAt: r.expires_at, acceptedAt: r.accepted_at, revokedAt: r.revoked_at, invitedBy: r.inviter ?? null, expired: r.status === 'invited' && r.expires_at < now() };
}

async function portalUsers(db: D1Database, companyId: string, supplierId: string) {
  const rows = await db
    .prepare('SELECT p.*, u.name AS user_name, i.name AS inviter FROM erp_supplier_portal_users p LEFT JOIN users u ON u.id = p.user_id LEFT JOIN users i ON i.id = p.invited_by WHERE p.company_id = ? AND p.supplier_id = ? ORDER BY p.invited_at DESC LIMIT 100')
    .bind(companyId, supplierId)
    .all<any>();
  return rows.results.map(portalUserDTO);
}

supplierPortalStaffRoutes.get('/c/:company/suppliers/:id/portal', async (c) => {
  const a = await requireErp(c, 'suppliers.view');
  const on = await portalOn(c.env.DB, a.companyId);
  if (!on) return c.json({ enabled: false, people: [] });
  const { s } = await staffSupplier(c, 'suppliers.view');
  return c.json({ enabled: true, people: await portalUsers(c.env.DB, a.companyId, s.id) });
});

supplierPortalStaffRoutes.post('/c/:company/suppliers/:id/portal/invitations', async (c) => {
  const { a, s } = await staffSupplier(c, 'suppliers.edit');
  const db = c.env.DB;
  await rateLimit(db, `portal-invite:${a.userId}`, 30, 3_600_000);
  if (a.kind === 'demo') badState('The example company does not invite anyone: its data is invented and only yours');
  if (s.archived_at) badState(`${s.number} is archived`);
  if (s.status === 'blocked') badState(`${s.number} is blocked: unblock the supplier first`);
  const input = await body(c, z.object({ email: z.string().trim().toLowerCase().email().max(320) }));
  const mail = await checkAddress(c.env, input.email, await loadPolicy(db), { dns: false });
  if (!mail.ok) throw new HttpError(400, mail.message);
  // a company member is not a supplier's person here
  const member = await db.prepare('SELECT 1 FROM co_members m JOIN users u ON u.id = m.user_id WHERE m.company_id = ? AND lower(u.email) = ?').bind(a.companyId, input.email).first();
  if (member) badState('This person works in the company: they see the supplier in the ERP already');
  const active = await db.prepare("SELECT 1 FROM erp_supplier_portal_users WHERE company_id = ? AND supplier_id = ? AND lower(email) = ? AND status = 'active'").bind(a.companyId, s.id, input.email).first();
  if (active) badState('This person already uses the portal for this supplier');
  const token = randomToken(32);
  const id = newId();
  const t = now();
  await db.batch([
    // an earlier invitation to the same address ends: only the newest link works
    db.prepare("UPDATE erp_supplier_portal_users SET status = 'revoked', token_hash = NULL, revoked_at = ?, revoked_by = ? WHERE company_id = ? AND supplier_id = ? AND lower(email) = ? AND status = 'invited'").bind(t, a.userId, a.companyId, s.id, input.email),
    db.prepare("INSERT INTO erp_supplier_portal_users (id, company_id, supplier_id, email, token_hash, status, invited_by, invited_at, expires_at) VALUES (?, ?, ?, ?, ?, 'invited', ?, ?, ?)").bind(id, a.companyId, s.id, input.email, await sha256Hex(token), a.userId, t, t + INVITE_DAYS * 86_400_000),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'supplier.portal_invited', entityType: 'supplier', entityId: s.id, summary: `${s.number}: ${input.email} invited to the supplier portal`, at: t }),
  ]);
  const url = erpUrl(c.env, `/supplier-portal/join/${encodeURIComponent(token)}`);
  let delivery = 'not_configured';
  if (emailConfig(await emailEnv(c.env)).provider !== 'none' && a.kind === 'registered') {
    const r = await enqueueEmail(c.env, {
      to: input.email,
      data: { template: 'notification', organisation: a.companyName, title: `${a.companyName} invites you to its supplier portal`, body: `${a.userName} invited you to see ${s.trading_name || s.legal_name}'s purchase orders and requests for quotation from ${a.companyName}, and to answer them. Sign in or create a BIZOMAT account with this address (${input.email}). The link works for ${INVITE_DAYS} days.`, url },
      idempotencyKey: `portal-invite:${id}`,
      sensitive: true,
    });
    delivery = r.queued ? 'queued' : r.reason;
    c.executionCtx?.waitUntil?.(processOutbox(c.env, { max: 5 }).catch(() => null));
  }
  return c.json({ url, delivery, people: await portalUsers(db, a.companyId, s.id) }, 201);
});

supplierPortalStaffRoutes.post('/c/:company/suppliers/:id/portal/:pid/revoke', async (c) => {
  const { a, s } = await staffSupplier(c, 'suppliers.edit');
  const db = c.env.DB;
  const p = await db.prepare('SELECT id, email, status FROM erp_supplier_portal_users WHERE company_id = ? AND supplier_id = ? AND id = ?').bind(a.companyId, s.id, c.req.param('pid')).first<any>();
  if (!p) throw notFound('Portal access');
  if (p.status === 'revoked') return c.json({ people: await portalUsers(db, a.companyId, s.id) });
  const t = now();
  await db.batch([
    db.prepare("UPDATE erp_supplier_portal_users SET status = 'revoked', token_hash = NULL, revoked_at = ?, revoked_by = ? WHERE company_id = ? AND id = ?").bind(t, a.userId, a.companyId, p.id),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'supplier.portal_revoked', entityType: 'supplier', entityId: s.id, summary: `${s.number}: supplier portal access of ${p.email} ended`, at: t }),
  ]);
  return c.json({ people: await portalUsers(db, a.companyId, s.id) });
});

/** A purchase order's answers and documents from the supplier, for the buyer's order page. */
supplierPortalStaffRoutes.get('/c/:company/purchase-orders/:id/portal', async (c) => {
  const a = await requireErp(c, 'purchasing.view');
  const db = c.env.DB;
  const po = await db.prepare('SELECT id, supplier_id FROM erp_purchase_orders WHERE company_id = ? AND id = ?').bind(a.companyId, c.req.param('id')).first<any>();
  if (!po) throw notFound('Purchase order');
  const acks = await db.prepare('SELECT k.*, u.name AS user_name FROM erp_po_acknowledgements k LEFT JOIN users u ON u.id = k.user_id WHERE k.company_id = ? AND k.po_id = ? ORDER BY k.revision DESC').bind(a.companyId, po.id).all<any>();
  return c.json({ enabled: await portalOn(db, a.companyId), acknowledgements: acks.results.map((k) => ({ revision: k.revision, decision: k.decision, promisedDate: k.promised_date, note: k.note, by: k.user_name ?? null, at: k.created_at })) });
});

// ------------------------------------------------------------------ the supplier's side (/api/supplier-portal)

export const supplierPortalRoutes = new Hono<AppEnv>();

/** Browser sessions only: an API token never reaches the portal. */
function person(c: Context<AppEnv>) {
  if (!c.get('session')) throw new HttpError(403, 'The supplier portal is used in a browser, signed in');
  return c.get('user') as { id: string; name: string; email: string };
}

interface Portal {
  companyId: string;
  companyName: string;
  supplierId: string;
  supplierNumber: string;
  supplierName: string;
  userId: string;
  userName: string;
}

/** The person's portal for this company and supplier, or 404 (never saying whether it exists for someone else). */
async function portal(c: Context<AppEnv>): Promise<Portal> {
  const u = person(c);
  const db = c.env.DB;
  const companyId = (c.req.param('company') ?? '').slice(0, 64);
  const supplierId = (c.req.param('supplier') ?? '').slice(0, 64);
  const row = await db
    .prepare(
      `SELECT p.company_id, p.supplier_id, s.number, s.legal_name, s.trading_name, k.name AS company_name
         FROM erp_supplier_portal_users p
         JOIN erp_suppliers s ON s.company_id = p.company_id AND s.id = p.supplier_id AND s.archived_at IS NULL AND s.status <> 'blocked'
         JOIN companies k ON k.id = p.company_id
        WHERE p.company_id = ? AND p.supplier_id = ? AND p.user_id = ? AND p.status = 'active'`,
    )
    .bind(companyId, supplierId, u.id)
    .first<any>();
  if (!row || !(await companyOpen(db, companyId))) throw notFound('Supplier portal');
  return { companyId, companyName: row.company_name, supplierId, supplierNumber: row.number, supplierName: row.trading_name || row.legal_name, userId: u.id, userName: u.name };
}

supplierPortalRoutes.get('/', async (c) => {
  const u = person(c);
  const rows = await c.env.DB.prepare(
    `SELECT p.company_id, p.supplier_id, s.number, s.legal_name, s.trading_name, k.name AS company_name
       FROM erp_supplier_portal_users p
       JOIN erp_suppliers s ON s.company_id = p.company_id AND s.id = p.supplier_id AND s.archived_at IS NULL
       JOIN companies k ON k.id = p.company_id
      WHERE p.user_id = ? AND p.status = 'active' ORDER BY k.name COLLATE NOCASE LIMIT 50`,
  )
    .bind(u.id)
    .all<any>();
  const out = [];
  for (const r of rows.results) if (await companyOpen(c.env.DB, r.company_id)) out.push({ companyId: r.company_id, companyName: r.company_name, supplierId: r.supplier_id, supplierName: r.trading_name || r.legal_name });
  return c.json({ portals: out });
});

async function invitation(c: Context<AppEnv>) {
  const db = c.env.DB;
  const row = await db
    .prepare('SELECT p.*, s.legal_name, s.trading_name, k.name AS company_name FROM erp_supplier_portal_users p JOIN erp_suppliers s ON s.company_id = p.company_id AND s.id = p.supplier_id JOIN companies k ON k.id = p.company_id WHERE p.token_hash = ?')
    .bind(await sha256Hex(c.req.param('token') ?? ''))
    .first<any>();
  if (!row || !(await companyOpen(db, row.company_id))) throw notFound('Invitation');
  return row;
}

supplierPortalRoutes.get('/invitations/:token', async (c) => {
  const u = person(c);
  await rateLimit(c.env.DB, `portal-join:${clientIp(c)}`, 60, 15 * 60_000);
  const r = await invitation(c);
  const status = r.status !== 'invited' ? r.status : r.expires_at < now() ? 'expired' : 'pending';
  return c.json({ companyName: r.company_name, supplierName: r.trading_name || r.legal_name, status, forYou: r.email.toLowerCase() === u.email.toLowerCase(), email: r.email.toLowerCase() === u.email.toLowerCase() ? r.email : null });
});

supplierPortalRoutes.post('/invitations/:token/accept', async (c) => {
  const u = person(c);
  const db = c.env.DB;
  await rateLimit(db, `portal-join:${clientIp(c)}`, 30, 15 * 60_000);
  const r = await invitation(c);
  if (r.status !== 'invited' || r.expires_at < now()) throw new HttpError(410, 'This invitation has ended: ask the company for a new one');
  if (r.email.toLowerCase() !== u.email.toLowerCase()) throw new HttpError(403, `This invitation is for another email address. Sign in with the account of the address it was sent to.`);
  const t = now();
  const res = await db.batch([
    db.prepare("UPDATE erp_supplier_portal_users SET status = 'active', user_id = ?, token_hash = NULL, accepted_at = ? WHERE company_id = ? AND id = ? AND status = 'invited'").bind(u.id, t, r.company_id, r.id),
    eventStmt(db, { companyId: r.company_id, actorId: u.id, action: 'supplier.portal_joined', entityType: 'supplier', entityId: r.supplier_id, summary: `${u.email} joined the supplier portal`, at: t }),
  ]);
  if (!res[0].meta.changes) throw new HttpError(409, 'This invitation was just used or ended');
  await audit(db, { actorId: u.id, action: 'supplier_portal.joined', targetType: 'supplier', targetId: r.supplier_id, metadata: { company: r.company_id }, ip: clientIp(c) });
  return c.json({ companyId: r.company_id, supplierId: r.supplier_id });
});

// ------------------------------------------------------------------ purchase orders

function poLineDTO(l: any) {
  return { id: l.id, position: l.position, item: l.item || l.product_name || '', productNumber: l.product_number ?? null, specification: l.specification, quantity: l.quantity, uom: l.uom, unitPriceCents: l.unit_price_cents, discountBp: l.discount_bp, taxCode: l.tax_code, netCents: l.net_cents, taxCents: l.tax_cents, receivedQty: l.received_qty, requiredDate: l.required_date ?? null };
}

async function poFor(db: D1Database, p: Portal, id: string) {
  // only orders sent to the supplier: an approved order is still the company's until it is sent
  const po = await db
    .prepare(`SELECT * FROM erp_purchase_orders WHERE company_id = ? AND supplier_id = ? AND id = ? AND sent_at IS NOT NULL AND (status IN (${SHOWN_PO.map(() => '?').join(',')}) OR status = 'cancelled')`)
    .bind(p.companyId, p.supplierId, id.slice(0, 64), ...SHOWN_PO)
    .first<any>();
  if (!po) throw notFound('Purchase order');
  return po;
}

supplierPortalRoutes.get('/:company/:supplier', async (c) => {
  const p = await portal(c);
  const db = c.env.DB;
  const [orders, rfqs] = await db.batch([
    db.prepare(`SELECT id, number, status, revision, order_date, required_date, currency, total_cents, (SELECT decision FROM erp_po_acknowledgements k WHERE k.company_id = o.company_id AND k.po_id = o.id AND k.revision = o.revision) AS ack FROM erp_purchase_orders o WHERE o.company_id = ? AND o.supplier_id = ? AND o.sent_at IS NOT NULL AND (o.status IN (${SHOWN_PO.map(() => '?').join(',')}) OR o.status = 'cancelled') ORDER BY o.order_date DESC LIMIT 200`).bind(p.companyId, p.supplierId, ...SHOWN_PO),
    db.prepare("SELECT r.id, r.number, r.title, r.status, r.reply_by, r.required_date, r.currency, (SELECT total_cents FROM erp_quotations q WHERE q.company_id = r.company_id AND q.rfq_id = r.id AND q.supplier_id = x.supplier_id) AS quoted FROM erp_rfq_suppliers x JOIN erp_rfqs r ON r.company_id = x.company_id AND r.id = x.rfq_id WHERE x.company_id = ? AND x.supplier_id = ? AND x.sent_at IS NOT NULL AND r.status <> 'draft' ORDER BY r.created_at DESC LIMIT 200").bind(p.companyId, p.supplierId),
  ]);
  return c.json({
    company: { id: p.companyId, name: p.companyName },
    supplier: { id: p.supplierId, number: p.supplierNumber, name: p.supplierName },
    orders: (orders.results as any[]).map((o) => ({ id: o.id, number: o.number, status: o.status, revision: o.revision, orderDate: o.order_date, requiredDate: o.required_date, currency: o.currency, totalCents: o.total_cents, acknowledged: o.ack ?? null, needsAnswer: OPEN_PO.includes(o.status) && !o.ack })),
    rfqs: (rfqs.results as any[]).map((r) => ({ id: r.id, number: r.number, title: r.title, open: r.status === 'sent', replyBy: r.reply_by, requiredDate: r.required_date, currency: r.currency, quotedCents: r.quoted ?? null })),
  });
});

supplierPortalRoutes.get('/:company/:supplier/orders/:po', async (c) => {
  const p = await portal(c);
  const db = c.env.DB;
  const po = await poFor(db, p, c.req.param('po'));
  const [lines, acks, files] = await db.batch([
    db.prepare('SELECT l.*, pr.number AS product_number, pr.name AS product_name FROM erp_po_lines l LEFT JOIN erp_products pr ON pr.company_id = l.company_id AND pr.id = l.product_id WHERE l.company_id = ? AND l.po_id = ? ORDER BY l.position').bind(p.companyId, po.id),
    db.prepare('SELECT revision, decision, promised_date, note, created_at FROM erp_po_acknowledgements WHERE company_id = ? AND po_id = ? ORDER BY revision DESC').bind(p.companyId, po.id),
    // the supplier's own documents only: the company's attachments are its own
    db.prepare("SELECT f.id, f.name, f.mime, f.size, f.created_at FROM erp_record_files f WHERE f.company_id = ? AND f.entity_type = 'purchase_order' AND f.entity_id = ? AND f.deleted_at IS NULL AND f.source = 'portal' AND f.uploaded_by IN (SELECT user_id FROM erp_supplier_portal_users WHERE company_id = ? AND supplier_id = ? AND user_id IS NOT NULL) ORDER BY f.created_at DESC LIMIT 100").bind(p.companyId, po.id, p.companyId, p.supplierId),
  ]);
  const ack = (acks.results as any[]).find((k) => k.revision === po.revision) ?? null;
  return c.json({
    order: { id: po.id, number: po.number, status: po.status, revision: po.revision, orderDate: po.order_date, requiredDate: po.required_date, deliveryAddress: po.delivery_address, paymentTermsDays: po.payment_terms_days, currency: po.currency, taxMode: po.tax_mode, terms: po.terms, notes: po.notes, subtotalCents: po.subtotal_cents, taxCents: po.tax_cents, totalCents: po.total_cents, cancelled: po.status === 'cancelled' },
    lines: (lines.results as any[]).map(poLineDTO),
    acknowledgement: ack ? { decision: ack.decision, promisedDate: ack.promised_date, note: ack.note, at: ack.created_at } : null,
    canAnswer: OPEN_PO.includes(po.status) && !ack,
    history: (acks.results as any[]).map((k) => ({ revision: k.revision, decision: k.decision, promisedDate: k.promised_date, at: k.created_at })),
    files: (files.results as any[]).map((f) => ({ id: f.id, name: f.name, mime: f.mime, size: f.size, createdAt: f.created_at, url: `/api/supplier-portal/${p.companyId}/${p.supplierId}/files/${f.id}` })),
  });
});

supplierPortalRoutes.post('/:company/:supplier/orders/:po/acknowledge', async (c) => {
  const p = await portal(c);
  const db = c.env.DB;
  await rateLimit(db, `portal-write:${p.userId}`, 60, 60_000);
  const po = await poFor(db, p, c.req.param('po'));
  if (!OPEN_PO.includes(po.status)) badState(`${po.number} is ${po.status.replace('_', ' ')}: it is no longer answered`);
  const input = await body(c, z.object({ decision: z.enum(['accepted', 'declined']), promisedDate: zDate.nullable().optional(), note: zText(1000).optional() }));
  if (input.decision === 'accepted' && !input.promisedDate) throw new HttpError(400, 'Give the date you promise to deliver');
  if (input.decision === 'declined' && !(input.note ?? '').trim()) throw new HttpError(400, 'Say why you decline the order');
  const t = now();
  try {
    await db.batch([
      db.prepare('INSERT INTO erp_po_acknowledgements (id, company_id, po_id, revision, decision, promised_date, note, user_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(newId(), p.companyId, po.id, po.revision, input.decision, input.promisedDate ?? null, (input.note ?? '').trim(), p.userId, t),
      eventStmt(db, { companyId: p.companyId, actorId: p.userId, action: `po.${input.decision === 'accepted' ? 'acknowledged' : 'declined_by_supplier'}`, entityType: 'purchase_order', entityId: po.id, summary: `${po.number} revision ${po.revision} ${input.decision === 'accepted' ? `accepted by ${p.supplierName} for ${input.promisedDate}` : `declined by ${p.supplierName}: ${(input.note ?? '').trim()}`} (supplier portal)`.slice(0, 500), at: t }),
    ]);
  } catch (e) {
    if (/UNIQUE/i.test(String((e as Error)?.message ?? e))) badState('This revision of the order is already answered');
    throw e;
  }
  const co = { companyId: p.companyId, kind: 'registered' as const, companyName: p.companyName };
  await alert(c.env, co, { userIds: [po.sent_by ?? po.created_by, po.created_by], kind: 'portal', title: `${po.number} ${input.decision === 'accepted' ? `accepted by ${p.supplierName}, promised for ${input.promisedDate}` : `declined by ${p.supplierName}`}`, body: (input.note ?? '').slice(0, 300), link: `/c/${p.companyId}/procurement/purchase-orders/${po.id}`, dedupe: `portal-ack:${po.id}:${po.revision}` }).catch(() => 0);
  return c.json({ ok: true });
});

// ------------------------------------------------------------------ requests for quotation

async function rfqFor(db: D1Database, p: Portal, id: string) {
  const r = await db
    .prepare("SELECT r.* FROM erp_rfq_suppliers x JOIN erp_rfqs r ON r.company_id = x.company_id AND r.id = x.rfq_id WHERE x.company_id = ? AND x.supplier_id = ? AND r.id = ? AND x.sent_at IS NOT NULL AND r.status <> 'draft'")
    .bind(p.companyId, p.supplierId, id.slice(0, 64))
    .first<any>();
  if (!r) throw notFound('Request for quotation');
  return r;
}

supplierPortalRoutes.get('/:company/:supplier/rfqs/:rfq', async (c) => {
  const p = await portal(c);
  const db = c.env.DB;
  const r = await rfqFor(db, p, c.req.param('rfq'));
  const [lines, mine] = await db.batch([
    db.prepare('SELECT l.*, pr.number AS product_number, pr.name AS product_name FROM erp_rfq_lines l LEFT JOIN erp_products pr ON pr.company_id = l.company_id AND pr.id = l.product_id WHERE l.company_id = ? AND l.rfq_id = ? ORDER BY l.position').bind(p.companyId, r.id),
    db.prepare('SELECT q.*, (SELECT json_group_array(json_object(\'rfqLineId\', ql.rfq_line_id, \'unitPriceCents\', ql.unit_price_cents, \'leadTimeDays\', ql.lead_time_days, \'note\', ql.note)) FROM erp_quotation_lines ql WHERE ql.company_id = q.company_id AND ql.quotation_id = q.id) AS lines_json FROM erp_quotations q WHERE q.company_id = ? AND q.rfq_id = ? AND q.supplier_id = ?').bind(p.companyId, r.id, p.supplierId),
  ]);
  const q = (mine.results as any[])[0];
  return c.json({
    rfq: { id: r.id, number: r.number, title: r.title, open: r.status === 'sent', replyBy: r.reply_by, requiredDate: r.required_date, currency: r.currency, deliveryAddress: r.delivery_address, notes: r.notes },
    lines: (lines.results as any[]).map((l) => ({ id: l.id, position: l.position, item: l.item || l.product_name || '', productNumber: l.product_number ?? null, specification: l.specification, quantity: l.quantity, uom: l.uom })),
    quotation: q ? { reference: q.reference, validUntil: q.valid_until, leadTimeDays: q.lead_time_days, freightCents: q.freight_cents, paymentTermsDays: q.payment_terms_days, currency: q.currency, notes: q.notes, totalCents: q.total_cents, source: q.source, lines: JSON.parse(q.lines_json || '[]') } : null,
  });
});

supplierPortalRoutes.put('/:company/:supplier/rfqs/:rfq/quotation', async (c) => {
  const p = await portal(c);
  const db = c.env.DB;
  await rateLimit(db, `portal-write:${p.userId}`, 60, 60_000);
  const r = await rfqFor(db, p, c.req.param('rfq'));
  if (r.status !== 'sent') badState(`${r.number} is closed for quotations`);
  const input = await body(
    c,
    z.object({
      reference: zText(100).optional(),
      validUntil: zDate.optional(),
      leadTimeDays: z.number().int().min(0).max(1000).nullable().optional(),
      freightCents: z.number().int().min(0).max(1e11).optional(),
      paymentTermsDays: z.number().int().min(0).max(365).nullable().optional(),
      notes: zText(4000).optional(),
      lines: z.array(z.object({ rfqLineId: zId, unitPriceCents: z.number().int().min(0).max(1e11).nullable().optional(), leadTimeDays: z.number().int().min(0).max(1000).nullable().optional(), note: zText(500).optional() })).min(1).max(200),
    }),
  );
  const lines = await db.prepare('SELECT id, quantity FROM erp_rfq_lines WHERE company_id = ? AND rfq_id = ?').bind(p.companyId, r.id).all<{ id: string; quantity: number }>();
  const byId = new Map(lines.results.map((l) => [l.id, l]));
  for (const l of input.lines) if (!byId.has(l.rfqLineId)) throw new HttpError(400, 'A price is for a line of this request');
  const subtotal = input.lines.reduce((s, l) => s + (l.unitPriceCents === null || l.unitPriceCents === undefined ? 0 : Math.round(l.unitPriceCents * byId.get(l.rfqLineId)!.quantity)), 0);
  const existing = await db.prepare('SELECT id, valid_until, lead_time_days, freight_cents, payment_terms_days, notes, reference FROM erp_quotations WHERE company_id = ? AND rfq_id = ? AND supplier_id = ?').bind(p.companyId, r.id, p.supplierId).first<any>();
  // what a new submission does not give again stays as it was
  const freight = input.freightCents ?? existing?.freight_cents ?? 0;
  const validUntil = input.validUntil !== undefined ? input.validUntil : (existing?.valid_until ?? null);
  const leadTime = input.leadTimeDays !== undefined ? input.leadTimeDays : (existing?.lead_time_days ?? null);
  const terms = input.paymentTermsDays !== undefined ? input.paymentTermsDays : (existing?.payment_terms_days ?? null);
  const notes = input.notes ?? existing?.notes ?? '';
  const reference = input.reference ?? existing?.reference ?? '';
  const id = existing?.id ?? newId();
  const t = now();
  // the request stays open while the quotation is written: a request closed at the same moment refuses it
  const res = await db.batch([
    db
      .prepare(
        `INSERT INTO erp_quotations (id, company_id, rfq_id, supplier_id, reference, received_date, valid_until, lead_time_days, freight_cents, payment_terms_days, currency, notes, subtotal_cents, total_cents, created_by, created_at, updated_at, source)
         SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?16, 'portal' WHERE EXISTS (SELECT 1 FROM erp_rfqs WHERE company_id = ?2 AND id = ?3 AND status = 'sent')
         ON CONFLICT(company_id, rfq_id, supplier_id) DO UPDATE SET reference = ?5, received_date = ?6, valid_until = ?7, lead_time_days = ?8, freight_cents = ?9, payment_terms_days = ?10, currency = ?11, notes = ?12, subtotal_cents = ?13, total_cents = ?14, updated_at = ?16, source = 'portal'`,
      )
      .bind(id, p.companyId, r.id, p.supplierId, reference, new Date(t).toISOString().slice(0, 10), validUntil, leadTime, freight, terms, r.currency, notes, subtotal, subtotal + freight, p.userId, t),
    db.prepare("DELETE FROM erp_quotation_lines WHERE company_id = ? AND quotation_id = ? AND EXISTS (SELECT 1 FROM erp_rfqs WHERE company_id = ? AND id = ? AND status = 'sent')").bind(p.companyId, id, p.companyId, r.id),
    ...input.lines.map((l) => db.prepare("INSERT INTO erp_quotation_lines (company_id, quotation_id, rfq_line_id, unit_price_cents, lead_time_days, note) SELECT ?, ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM erp_rfqs WHERE company_id = ? AND id = ? AND status = 'sent')").bind(p.companyId, id, l.rfqLineId, l.unitPriceCents ?? null, l.leadTimeDays ?? null, l.note ?? '', p.companyId, r.id)),
    eventStmtIf(db, { companyId: p.companyId, actorId: p.userId, action: existing ? 'quotation.updated' : 'quotation.recorded', entityType: 'rfq', entityId: r.id, summary: `${r.number}: quotation from ${p.supplierNumber} ${p.supplierName} ${existing ? 'changed' : 'sent'} through the supplier portal, ${dollars(subtotal + freight)} ${r.currency} with freight`, after: { quotation: id, totalCents: subtotal + freight, source: 'portal' }, at: t }, "EXISTS (SELECT 1 FROM erp_rfqs WHERE company_id = ? AND id = ? AND status = 'sent')", [p.companyId, r.id]),
  ]);
  if (!res[0].meta.changes) badState(`${r.number} was closed for quotations meanwhile`);
  await alert(c.env, { companyId: p.companyId, kind: 'registered', companyName: p.companyName }, { userIds: [r.created_by], kind: 'portal', title: `${r.number}: quotation from ${p.supplierName} (${dollars(subtotal + freight)} ${r.currency})`, link: `/c/${p.companyId}/procurement/rfqs/${r.id}`, dedupe: `portal-quote:${r.id}:${p.supplierId}:${Math.floor(t / 3_600_000)}` }).catch(() => 0);
  return c.json({ id, totalCents: subtotal + freight });
});

// ------------------------------------------------------------------ documents

supplierPortalRoutes.post('/:company/:supplier/orders/:po/files', async (c) => {
  const p = await portal(c);
  const db = c.env.DB;
  await rateLimit(db, `portal-upload:${p.userId}`, 30, 60_000);
  const po = await poFor(db, p, c.req.param('po'));
  if (po.status === 'cancelled' || po.status === 'closed') badState(`${po.number} is ${po.status}`);
  const len = Number(c.req.header('Content-Length') ?? '0');
  if (len > MAX_FILE_BYTES + 64 * 1024) throw new HttpError(413, 'File is too large');
  const form = await c.req.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) throw new HttpError(400, 'Missing file');
  const { name, type, bytes } = await validateUpload(file);
  if (!(type === 'application/pdf' || type.startsWith('image/'))) throw new HttpError(400, 'Add a PDF or a picture');
  const id = newId();
  const key = `erp/${p.companyId}/purchase_order/${po.id}/${id}`;
  await c.env.FILES.put(key, bytes, { httpMetadata: { contentType: type }, customMetadata: { uploader: p.userId, source: 'supplier-portal' } });
  const t = now();
  await db.batch([
    db.prepare("INSERT INTO erp_record_files (id, company_id, entity_type, entity_id, name, mime, size, r2_key, uploaded_by, created_at, source) VALUES (?, ?, 'purchase_order', ?, ?, ?, ?, ?, ?, ?, 'portal')").bind(id, p.companyId, po.id, name, type, bytes.byteLength, key, p.userId, t),
    eventStmt(db, { companyId: p.companyId, actorId: p.userId, action: 'file.uploaded', entityType: 'purchase_order', entityId: po.id, summary: `File added to purchase order ${po.number} by ${p.supplierName} (supplier portal): ${name}`, after: { file: id, name, size: bytes.byteLength, source: 'portal' }, at: t }),
  ]);
  return c.json({ id, name, mime: type, size: bytes.byteLength, createdAt: t, url: `/api/supplier-portal/${p.companyId}/${p.supplierId}/files/${id}` }, 201);
});

supplierPortalRoutes.get('/:company/:supplier/files/:id', async (c) => {
  const p = await portal(c);
  const f = await c.env.DB.prepare("SELECT f.* FROM erp_record_files f JOIN erp_purchase_orders o ON o.company_id = f.company_id AND o.id = f.entity_id AND o.supplier_id = ? WHERE f.company_id = ? AND f.id = ? AND f.entity_type = 'purchase_order' AND f.deleted_at IS NULL AND f.source = 'portal' AND f.uploaded_by IN (SELECT user_id FROM erp_supplier_portal_users WHERE company_id = ? AND supplier_id = ? AND user_id IS NOT NULL)").bind(p.supplierId, p.companyId, (c.req.param('id') ?? '').slice(0, 64), p.companyId, p.supplierId).first<any>();
  if (!f) throw notFound('File');
  const obj = await c.env.FILES.get(f.r2_key);
  if (!obj) throw notFound('File');
  return new Response(obj.body, { headers: { 'Content-Type': f.mime, 'Content-Disposition': `attachment; filename="${String(f.name).replace(/[^\w.\- ]/g, '_')}"`, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } });
});

// ------------------------------------------------------------------ invoices, catalogue and details (10 Dec 2026)

const zCents = z.number().int().min(0).max(1e11);

function invoiceDTO(r: any) {
  return { id: r.id, poId: r.po_id, poNumber: r.po_number ?? null, invoiceNumber: r.invoice_number, invoiceDate: r.invoice_date, currency: r.currency, lines: parseJson<any[]>(r.lines_json, []), subtotalCents: r.subtotal_cents, taxCents: r.tax_cents, totalCents: r.total_cents, note: r.note, status: r.status, submittedAt: r.submitted_at, decidedAt: r.decided_at, decisionNote: r.decision_note, matchId: r.match_id };
}
function proposalDTO(r: any) {
  return { id: r.id, items: parseJson<any[]>(r.items_json, []), note: r.note, status: r.status, submittedAt: r.submitted_at, decidedAt: r.decided_at, decisionNote: r.decision_note };
}
function detailDTO(r: any) {
  return { id: r.id, changes: parseJson<Record<string, unknown>>(r.changes_json, {}), status: r.status, submittedAt: r.submitted_at, decidedAt: r.decided_at, decisionNote: r.decision_note };
}

/** Who at the company hears of something the supplier sent: the people who invited the supplier's people. */
async function inviters(db: D1Database, p: Portal): Promise<string[]> {
  const r = await db.prepare("SELECT DISTINCT invited_by FROM erp_supplier_portal_users WHERE company_id = ? AND supplier_id = ? AND invited_by IS NOT NULL AND status = 'active'").bind(p.companyId, p.supplierId).all<{ invited_by: string }>();
  return r.results.map((x) => x.invited_by);
}

supplierPortalRoutes.get('/:company/:supplier/invoices', async (c) => {
  const p = await portal(c);
  const rows = await c.env.DB.prepare('SELECT i.*, o.number AS po_number FROM erp_supplier_invoices i JOIN erp_purchase_orders o ON o.company_id = i.company_id AND o.id = i.po_id WHERE i.company_id = ? AND i.supplier_id = ? ORDER BY i.submitted_at DESC LIMIT 200').bind(p.companyId, p.supplierId).all<any>();
  return c.json({ invoices: rows.results.map(invoiceDTO) });
});

supplierPortalRoutes.post('/:company/:supplier/orders/:po/invoices', async (c) => {
  const p = await portal(c);
  const db = c.env.DB;
  await rateLimit(db, `portal-write:${p.userId}`, 60, 60_000);
  const po = await poFor(db, p, c.req.param('po'));
  if (po.status === 'cancelled') badState(`${po.number} is cancelled`);
  const input = await body(
    c,
    z.object({
      invoiceNumber: zText(60).min(1),
      invoiceDate: zDate,
      taxCents: zCents.optional(),
      note: zText(1000).optional(),
      lines: z.array(z.object({ poLineId: zId, quantity: z.number().positive().max(1e9), unitPriceCents: zCents })).min(1).max(500),
    }),
  );
  const poLines = await db.prepare('SELECT id, item, quantity FROM erp_po_lines WHERE company_id = ? AND po_id = ?').bind(p.companyId, po.id).all<{ id: string; item: string; quantity: number }>();
  const byId = new Map(poLines.results.map((l) => [l.id, l]));
  const seen = new Set<string>();
  for (const l of input.lines) {
    if (!byId.has(l.poLineId)) throw new HttpError(400, 'An invoice line is for a line of this order');
    if (seen.has(l.poLineId)) throw new HttpError(400, 'Each order line appears once on the invoice');
    seen.add(l.poLineId);
  }
  const lines = input.lines.map((l) => ({ poLineId: l.poLineId, description: byId.get(l.poLineId)!.item, quantity: l.quantity, unitPriceCents: l.unitPriceCents, amountCents: Math.round(l.quantity * l.unitPriceCents) }));
  const subtotal = lines.reduce((n, l) => n + l.amountCents, 0);
  const tax = input.taxCents ?? 0;
  const id = newId();
  const t = now();
  try {
    await db.batch([
      db.prepare('INSERT INTO erp_supplier_invoices (id, company_id, supplier_id, po_id, invoice_number, invoice_date, currency, lines_json, subtotal_cents, tax_cents, total_cents, note, submitted_by, submitted_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(id, p.companyId, p.supplierId, po.id, input.invoiceNumber.trim(), input.invoiceDate, po.currency, JSON.stringify(lines), subtotal, tax, subtotal + tax, (input.note ?? '').trim(), p.userId, t),
      eventStmt(db, { companyId: p.companyId, actorId: p.userId, action: 'supplier_invoice.submitted', entityType: 'purchase_order', entityId: po.id, summary: `Invoice ${input.invoiceNumber.trim()} from ${p.supplierName} for ${po.number}: ${dollars(subtotal + tax)} ${po.currency} (supplier portal)`.slice(0, 500), after: { invoice: id, totalCents: subtotal + tax }, at: t }),
    ]);
  } catch (e) {
    if (/UNIQUE/i.test(String((e as Error)?.message ?? e))) badState(`Invoice ${input.invoiceNumber.trim()} was already sent`);
    throw e;
  }
  await alert(c.env, { companyId: p.companyId, kind: 'registered', companyName: p.companyName }, { userIds: [po.sent_by ?? po.created_by, po.created_by], kind: 'portal', title: `Invoice ${input.invoiceNumber.trim()} from ${p.supplierName} for ${po.number} (${dollars(subtotal + tax)} ${po.currency})`, link: `/c/${p.companyId}/procurement/suppliers/${p.supplierId}`, dedupe: `portal-invoice:${id}` }).catch(() => 0);
  return c.json({ id, totalCents: subtotal + tax }, 201);
});

supplierPortalRoutes.get('/:company/:supplier/catalogue', async (c) => {
  const p = await portal(c);
  const db = c.env.DB;
  const [items, props] = await db.batch([
    db.prepare('SELECT ps.*, pr.number AS product_number, pr.name AS product_name, pr.uom FROM erp_product_suppliers ps JOIN erp_products pr ON pr.company_id = ps.company_id AND pr.id = ps.product_id AND pr.archived_at IS NULL WHERE ps.company_id = ? AND ps.supplier_id = ? ORDER BY pr.number COLLATE NOCASE LIMIT 1000').bind(p.companyId, p.supplierId),
    db.prepare('SELECT * FROM erp_catalogue_proposals WHERE company_id = ? AND supplier_id = ? ORDER BY submitted_at DESC LIMIT 50').bind(p.companyId, p.supplierId),
  ]);
  return c.json({
    // what the company records the supplier sells it, never the company's own costs or other suppliers
    items: (items.results as any[]).map((r) => ({ productId: r.product_id, productNumber: r.product_number, productName: r.product_name, uom: r.uom, supplierPartNumber: r.supplier_part_number, priceCents: r.price_cents, currency: r.currency, leadTimeDays: r.lead_time_days, moq: r.moq })),
    proposals: (props.results as any[]).map(proposalDTO),
  });
});

const catalogueItem = z.object({
  productId: zId.nullable().optional(),
  description: zText(300).optional(),
  supplierPartNumber: zText(80).optional(),
  priceCents: zCents.nullable().optional(),
  currency: z.string().regex(/^[A-Z]{3}$/).optional(),
  leadTimeDays: z.number().int().min(0).max(1000).nullable().optional(),
  moq: z.number().positive().max(1e9).nullable().optional(),
});

supplierPortalRoutes.post('/:company/:supplier/catalogue/proposals', async (c) => {
  const p = await portal(c);
  const db = c.env.DB;
  await rateLimit(db, `portal-write:${p.userId}`, 60, 60_000);
  const input = await body(c, z.object({ items: z.array(catalogueItem).min(1).max(500), note: zText(1000).optional() }));
  const supplied = await db.prepare('SELECT product_id FROM erp_product_suppliers WHERE company_id = ? AND supplier_id = ?').bind(p.companyId, p.supplierId).all<{ product_id: string }>();
  const mine = new Set(supplied.results.map((r) => r.product_id));
  for (const it of input.items) {
    if (it.productId && !mine.has(it.productId)) throw new HttpError(400, 'A catalogue line names a product the company does not buy from you: offer it as a new item');
    if (!it.productId && !(it.description ?? '').trim()) throw new HttpError(400, 'Describe each new item you offer');
  }
  const open = await db.prepare("SELECT COUNT(*) AS n FROM erp_catalogue_proposals WHERE company_id = ? AND supplier_id = ? AND status = 'submitted'").bind(p.companyId, p.supplierId).first<{ n: number }>();
  if ((open?.n ?? 0) >= 5) badState('Five catalogue updates are already waiting for the company: wait for its answer');
  const id = newId();
  const t = now();
  await db.batch([
    db.prepare('INSERT INTO erp_catalogue_proposals (id, company_id, supplier_id, items_json, note, submitted_by, submitted_at) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(id, p.companyId, p.supplierId, JSON.stringify(input.items), (input.note ?? '').trim(), p.userId, t),
    eventStmt(db, { companyId: p.companyId, actorId: p.userId, action: 'supplier.catalogue_proposed', entityType: 'supplier', entityId: p.supplierId, summary: `${p.supplierNumber}: catalogue update of ${input.items.length} ${input.items.length === 1 ? 'line' : 'lines'} proposed through the supplier portal`, at: t }),
  ]);
  await alert(c.env, { companyId: p.companyId, kind: 'registered', companyName: p.companyName }, { userIds: await inviters(db, p), kind: 'portal', title: `${p.supplierName} proposed a catalogue update (${input.items.length} lines)`, link: `/c/${p.companyId}/procurement/suppliers/${p.supplierId}`, dedupe: `portal-catalogue:${id}` }).catch(() => 0);
  return c.json({ id }, 201);
});

supplierPortalRoutes.get('/:company/:supplier/details', async (c) => {
  const p = await portal(c);
  const db = c.env.DB;
  const [s, contacts, certs, reqs] = await db.batch([
    db.prepare('SELECT legal_name, trading_name, abn, email, phone, website, postal_address, delivery_address FROM erp_suppliers WHERE company_id = ? AND id = ?').bind(p.companyId, p.supplierId),
    db.prepare('SELECT name, role, email, phone, is_primary FROM erp_supplier_contacts WHERE company_id = ? AND supplier_id = ? ORDER BY is_primary DESC, name COLLATE NOCASE').bind(p.companyId, p.supplierId),
    db.prepare('SELECT name, number, issuer, expires_on FROM erp_supplier_certificates WHERE company_id = ? AND supplier_id = ? ORDER BY expires_on IS NULL, expires_on').bind(p.companyId, p.supplierId),
    db.prepare('SELECT * FROM erp_supplier_detail_requests WHERE company_id = ? AND supplier_id = ? ORDER BY submitted_at DESC LIMIT 20').bind(p.companyId, p.supplierId),
  ]);
  const r = (s.results as any[])[0];
  return c.json({
    details: { legalName: r.legal_name, tradingName: r.trading_name, abn: r.abn, email: r.email, phone: r.phone, website: r.website, postalAddress: r.postal_address, deliveryAddress: r.delivery_address },
    contacts: (contacts.results as any[]).map((x) => ({ name: x.name, role: x.role, email: x.email, phone: x.phone, primary: !!x.is_primary })),
    certificates: (certs.results as any[]).map((x) => ({ name: x.name, number: x.number, issuer: x.issuer, expiresOn: x.expires_on })),
    requests: (reqs.results as any[]).map(detailDTO),
  });
});

const detailChanges = z.object({
  email: z.string().trim().email().max(320).optional(),
  phone: zText(40).optional(),
  website: zText(200).optional(),
  postalAddress: zText(500).optional(),
  deliveryAddress: zText(500).optional(),
  contacts: z.array(z.object({ name: zText(120).min(1), role: zText(80).optional(), email: z.string().trim().email().max(320).optional().or(z.literal('')), phone: zText(40).optional() })).max(20).optional(),
  certificates: z.array(z.object({ name: zText(120).min(1), number: zText(80).optional(), issuer: zText(120).optional(), expiresOn: zDate.nullable().optional() })).max(30).optional(),
});

supplierPortalRoutes.post('/:company/:supplier/details', async (c) => {
  const p = await portal(c);
  const db = c.env.DB;
  await rateLimit(db, `portal-write:${p.userId}`, 60, 60_000);
  const raw = await c.req.json().catch(() => null);
  if (raw && typeof raw === 'object' && Object.keys(raw).some((k) => /bank|bsb|account|iban|swift|routing/i.test(k))) throw new HttpError(400, 'Bank details are not taken through the portal: the company confirms them with you by phone');
  const input = detailChanges.strict().safeParse(raw);
  if (!input.success) throw new HttpError(400, input.error.issues[0]?.message ?? 'Check the details');
  if (!Object.keys(input.data).length) throw new HttpError(400, 'Change at least one detail');
  const open = await db.prepare("SELECT 1 FROM erp_supplier_detail_requests WHERE company_id = ? AND supplier_id = ? AND status = 'submitted'").bind(p.companyId, p.supplierId).first();
  if (open) badState('A change to your details is already waiting for the company');
  const id = newId();
  const t = now();
  await db.batch([
    db.prepare('INSERT INTO erp_supplier_detail_requests (id, company_id, supplier_id, changes_json, submitted_by, submitted_at) VALUES (?, ?, ?, ?, ?, ?)').bind(id, p.companyId, p.supplierId, JSON.stringify(input.data), p.userId, t),
    eventStmt(db, { companyId: p.companyId, actorId: p.userId, action: 'supplier.details_proposed', entityType: 'supplier', entityId: p.supplierId, summary: `${p.supplierNumber}: changes to its details proposed through the supplier portal (${Object.keys(input.data).join(', ')})`.slice(0, 500), at: t }),
  ]);
  await alert(c.env, { companyId: p.companyId, kind: 'registered', companyName: p.companyName }, { userIds: await inviters(db, p), kind: 'portal', title: `${p.supplierName} proposed changes to its details`, link: `/c/${p.companyId}/procurement/suppliers/${p.supplierId}`, dedupe: `portal-details:${id}` }).catch(() => 0);
  return c.json({ id }, 201);
});

// ---- the company's side

supplierPortalStaffRoutes.get('/c/:company/suppliers/:id/portal/requests', async (c) => {
  const a = await requireErp(c, 'suppliers.view');
  const db = c.env.DB;
  const s = await db.prepare('SELECT id FROM erp_suppliers WHERE company_id = ? AND id = ?').bind(a.companyId, c.req.param('id')).first<{ id: string }>();
  if (!s) throw notFound('Supplier');
  const [inv, props, reqs, certs] = await db.batch([
    db.prepare('SELECT i.*, o.number AS po_number FROM erp_supplier_invoices i JOIN erp_purchase_orders o ON o.company_id = i.company_id AND o.id = i.po_id WHERE i.company_id = ? AND i.supplier_id = ? ORDER BY i.submitted_at DESC LIMIT 100').bind(a.companyId, s.id),
    db.prepare('SELECT * FROM erp_catalogue_proposals WHERE company_id = ? AND supplier_id = ? ORDER BY submitted_at DESC LIMIT 50').bind(a.companyId, s.id),
    db.prepare('SELECT * FROM erp_supplier_detail_requests WHERE company_id = ? AND supplier_id = ? ORDER BY submitted_at DESC LIMIT 20').bind(a.companyId, s.id),
    db.prepare('SELECT id, name, number, issuer, expires_on, source FROM erp_supplier_certificates WHERE company_id = ? AND supplier_id = ? ORDER BY expires_on IS NULL, expires_on').bind(a.companyId, s.id),
  ]);
  return c.json({
    invoices: can(a, 'purchasing.view') ? (inv.results as any[]).map(invoiceDTO) : [],
    proposals: (props.results as any[]).map(proposalDTO),
    details: (reqs.results as any[]).map(detailDTO),
    certificates: (certs.results as any[]).map((x) => ({ id: x.id, name: x.name, number: x.number, issuer: x.issuer, expiresOn: x.expires_on, source: x.source })),
    can: { invoices: can(a, 'purchasing.edit'), catalogue: can(a, 'product_suppliers.edit'), details: can(a, 'suppliers.edit') },
  });
});

const decision = z.object({ decision: z.enum(['accept', 'reject']), note: zText(1000).optional(), map: z.record(z.string().max(4), zId).optional() });

supplierPortalStaffRoutes.post('/c/:company/supplier-invoices/:id/decide', async (c) => {
  const a = await requireErp(c, 'purchasing.edit');
  const db = c.env.DB;
  const inv = await db.prepare('SELECT * FROM erp_supplier_invoices WHERE company_id = ? AND id = ?').bind(a.companyId, c.req.param('id')).first<any>();
  if (!inv) throw notFound('Supplier invoice');
  if (inv.status !== 'submitted') badState(`This invoice is already ${inv.status}`);
  const input = await body(c, decision);
  if (input.decision === 'reject' && !(input.note ?? '').trim()) throw new HttpError(400, 'Say why you dispute the invoice: the supplier sees it');
  const t = now();
  const to = input.decision === 'accept' ? 'accepted' : 'disputed';
  const res = await db.batch([
    db.prepare("UPDATE erp_supplier_invoices SET status = ?, decided_by = ?, decided_at = ?, decision_note = ? WHERE company_id = ? AND id = ? AND status = 'submitted'").bind(to, a.userId, t, (input.note ?? '').trim(), a.companyId, inv.id),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: `supplier_invoice.${to}`, entityType: 'purchase_order', entityId: inv.po_id, summary: `Supplier invoice ${inv.invoice_number} ${to}${input.note ? `: ${input.note.trim()}` : ''}`.slice(0, 500), at: t }),
  ]);
  if (!res[0].meta.changes) badState('This invoice was decided at the same moment');
  // accepted: a three-way invoice match is started where Invoice matching is on (the module switch of its framework module)
  let matchId: string | null = null;
  let message = to === 'accepted' ? 'Invoice accepted' : 'Invoice disputed: the supplier sees your note';
  if (to === 'accepted') {
    const def = OBJECT_BY_KEY.im_match;
    const sw = MODULE_BY_KEY[def?.module ?? '']?.switch as ModuleKey | undefined;
    const on = def && (!sw || (await moduleEnabled(db, sw, a.companyId).catch(() => true)));
    if (on && can(a, 'purchasing.edit')) {
      try {
        const user = c.get('user') as { id: string; name: string };
        const lines = parseJson<any[]>(inv.lines_json, []).map((l) => ({ poLineId: l.poLineId, description: String(l.description ?? '').slice(0, 300), invoicedQty: l.quantity, invoicedPrice: l.unitPriceCents }));
        const rec = await saveRecord(c.env, a, user, def, { input: { purchaseOrder: inv.po_id, invoiceNumber: inv.invoice_number, invoiceDate: inv.invoice_date }, lines, system: true });
        await runAction(c.env, a, user, def, rec.id, 'load', {}).catch(() => null);
        matchId = rec.id;
        await db.prepare('UPDATE erp_supplier_invoices SET match_id = ? WHERE company_id = ? AND id = ?').bind(rec.id, a.companyId, inv.id).run();
        message = 'Invoice accepted: an invoice match is started in Invoice matching, check it there';
      } catch (e) {
        message = `Invoice accepted. The invoice match could not be started: ${(e as Error)?.message ?? 'unknown reason'}`;
      }
    }
  }
  return c.json({ ok: true, status: to, matchId, message });
});

supplierPortalStaffRoutes.post('/c/:company/catalogue-proposals/:id/decide', async (c) => {
  const a = await requireErp(c, 'product_suppliers.edit');
  const db = c.env.DB;
  const pr = await db.prepare('SELECT * FROM erp_catalogue_proposals WHERE company_id = ? AND id = ?').bind(a.companyId, c.req.param('id')).first<any>();
  if (!pr) throw notFound('Catalogue update');
  if (pr.status !== 'submitted') badState(`This update is already ${pr.status}`);
  const input = await body(c, decision);
  if (input.decision === 'reject' && !(input.note ?? '').trim()) throw new HttpError(400, 'Say why you reject the update: the supplier sees it');
  const t = now();
  const to = input.decision === 'accept' ? 'accepted' : 'rejected';
  const stmts: D1PreparedStatement[] = [
    db.prepare("UPDATE erp_catalogue_proposals SET status = ?, decided_by = ?, decided_at = ?, decision_note = ? WHERE company_id = ? AND id = ? AND status = 'submitted'").bind(to, a.userId, t, (input.note ?? '').trim(), a.companyId, pr.id),
  ];
  let applied = 0;
  if (to === 'accepted') {
    const items = parseJson<any[]>(pr.items_json, []);
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      // a new item counts only once the company links it to one of its products
      const productId: string | undefined = it.productId || input.map?.[String(i)];
      if (!productId) continue;
      const prod = await db.prepare('SELECT 1 FROM erp_products WHERE company_id = ? AND id = ? AND archived_at IS NULL').bind(a.companyId, productId).first();
      if (!prod) throw new HttpError(400, `Line ${i + 1} is linked to a product that does not exist`);
      stmts.push(
        db
          .prepare(
            `INSERT INTO erp_product_suppliers (company_id, product_id, supplier_id, supplier_part_number, price_cents, currency, lead_time_days, moq, notes, created_at, updated_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, '', ?9, ?9)
             ON CONFLICT(company_id, product_id, supplier_id) DO UPDATE SET supplier_part_number = COALESCE(NULLIF(?4, ''), supplier_part_number), price_cents = COALESCE(?5, price_cents), currency = ?6, lead_time_days = COALESCE(?7, lead_time_days), moq = COALESCE(?8, moq), updated_at = ?9`,
          )
          .bind(a.companyId, productId, pr.supplier_id, (it.supplierPartNumber ?? '').trim(), it.priceCents ?? null, it.currency ?? 'AUD', it.leadTimeDays ?? null, it.moq ?? null, t),
      );
      applied += 1;
    }
  }
  stmts.push(eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: `supplier.catalogue_${to}`, entityType: 'supplier', entityId: pr.supplier_id, summary: `Catalogue update from the supplier portal ${to}${to === 'accepted' ? `: ${applied} ${applied === 1 ? 'line' : 'lines'} applied` : ''}`, at: t }));
  const res = await db.batch(stmts);
  if (!res[0].meta.changes) badState('This update was decided at the same moment');
  return c.json({ ok: true, status: to, applied });
});

supplierPortalStaffRoutes.post('/c/:company/supplier-detail-requests/:id/decide', async (c) => {
  const a = await requireErp(c, 'suppliers.edit');
  const db = c.env.DB;
  const r = await db.prepare('SELECT * FROM erp_supplier_detail_requests WHERE company_id = ? AND id = ?').bind(a.companyId, c.req.param('id')).first<any>();
  if (!r) throw notFound('Change of details');
  if (r.status !== 'submitted') badState(`This change is already ${r.status}`);
  const input = await body(c, decision);
  if (input.decision === 'reject' && !(input.note ?? '').trim()) throw new HttpError(400, 'Say why you reject the change: the supplier sees it');
  const t = now();
  const to = input.decision === 'accept' ? 'accepted' : 'rejected';
  const stmts: D1PreparedStatement[] = [
    db.prepare("UPDATE erp_supplier_detail_requests SET status = ?, decided_by = ?, decided_at = ?, decision_note = ? WHERE company_id = ? AND id = ? AND status = 'submitted'").bind(to, a.userId, t, (input.note ?? '').trim(), a.companyId, r.id),
  ];
  if (to === 'accepted') {
    const ch = parseJson<any>(r.changes_json, {});
    const cols: [string, string][] = [['email', 'email'], ['phone', 'phone'], ['website', 'website'], ['postalAddress', 'postal_address'], ['deliveryAddress', 'delivery_address']];
    const set = cols.filter(([k]) => typeof ch[k] === 'string');
    if (set.length) stmts.push(db.prepare(`UPDATE erp_suppliers SET ${set.map(([, col]) => `${col} = ?`).join(', ')}, updated_at = ? WHERE company_id = ? AND id = ?`).bind(...set.map(([k]) => ch[k]), t, a.companyId, r.supplier_id));
    // contacts the supplier names are added; ones with the same email (or name, without one) are updated
    for (const x of Array.isArray(ch.contacts) ? ch.contacts : []) {
      const match = x.email ? 'lower(email) = lower(?)' : 'name = ?';
      stmts.push(db.prepare(`UPDATE erp_supplier_contacts SET name = ?, role = ?, phone = ?, updated_at = ? WHERE company_id = ? AND supplier_id = ? AND ${match}`).bind(x.name, x.role ?? '', x.phone ?? '', t, a.companyId, r.supplier_id, x.email || x.name));
      stmts.push(db.prepare(`INSERT INTO erp_supplier_contacts (id, company_id, supplier_id, name, role, email, phone, is_primary, created_at, updated_at) SELECT ?, ?, ?, ?, ?, ?, ?, 0, ?, ? WHERE NOT EXISTS (SELECT 1 FROM erp_supplier_contacts WHERE company_id = ? AND supplier_id = ? AND ${match})`).bind(newId(), a.companyId, r.supplier_id, x.name, x.role ?? '', x.email ?? '', x.phone ?? '', t, t, a.companyId, r.supplier_id, x.email || x.name));
    }
    for (const x of Array.isArray(ch.certificates) ? ch.certificates : []) stmts.push(db.prepare("INSERT INTO erp_supplier_certificates (id, company_id, supplier_id, name, number, issuer, expires_on, source, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'portal', ?, ?)").bind(newId(), a.companyId, r.supplier_id, x.name, x.number ?? '', x.issuer ?? '', x.expiresOn ?? null, a.userId, t));
  }
  stmts.push(eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: `supplier.details_${to}`, entityType: 'supplier', entityId: r.supplier_id, summary: `Change of details from the supplier portal ${to}${input.note ? `: ${input.note.trim()}` : ''}`.slice(0, 500), at: t }));
  const res = await db.batch(stmts);
  if (!res[0].meta.changes) badState('This change was decided at the same moment');
  return c.json({ ok: true, status: to });
});
