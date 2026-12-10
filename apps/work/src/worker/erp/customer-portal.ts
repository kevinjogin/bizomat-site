// The customer portal (batch B1, third release, 11 Dec 2026; the Epicor-benchmark plan). Behind the flag
// customer_portal, which ships off: invitations and the portal answer as not found until a platform admin switches it on.
//
// A sales manager invites a customer's person by email from the customer (the company's one customer record: its CRM
// company and Finance customer, never copied). They sign in with their own BIZOMAT account, never become members of the
// company, and see only that customer's:
//   Orders       confirmed sales orders with their lines, promised dates and shipments (carrier, tracking, delivered)
//   Invoices     approved invoices of the linked Finance customer, what is paid and what is owed, overdue marked
//   Enquiries    a message to the company (a reorder, a question about an order), alerted to the people who look after
//                the customer; answered by the company outside the portal
// Browser sessions only; every query is scoped by the company and the customer of the person's active access.

import { Hono, type Context } from 'hono';
import { z } from 'zod';
import type { AppEnv, Env } from '../env';
import { HttpError, body, clientIp, newId, notFound, now, randomToken, sha256Hex } from '../lib/util';
import { rateLimit } from '../auth/rate-limit';
import { flagOn, moduleEnabled } from '../platform/flags';
import { audit } from '../services/audit';
import { enqueueEmail, processOutbox } from '../services/email/outbox';
import { emailConfig } from '../services/email/provider';
import { emailEnv } from '../services/email/settings';
import { appBase } from '../services/app-url';
import { checkAddress, loadPolicy } from '../services/signup-guard';
import { requireErp } from './access';
import { badState, eventStmt, zText } from './util';
import { alert } from './objects/alerts';
import { resolveCustomer } from './sales';

const INVITE_DAYS = 14;
const SHOWN_SO = ['confirmed', 'partially_allocated', 'allocated', 'partially_shipped', 'shipped', 'closed', 'cancelled'];

async function portalOn(db: D1Database, companyId: string): Promise<boolean> {
  return flagOn(db, 'customer_portal', { companyId }).catch(() => false);
}

async function companyOpen(db: D1Database, companyId: string): Promise<boolean> {
  if (!(await portalOn(db, companyId))) return false;
  if (!(await moduleEnabled(db, 'supply_chain', companyId).catch(() => false))) return false;
  const closed = await db.prepare('SELECT 1 FROM companies k WHERE k.id = ? AND (k.deleted_at IS NOT NULL OR EXISTS (SELECT 1 FROM co_companies cc WHERE cc.id = k.id AND (cc.suspended_at IS NOT NULL OR cc.deleted_at IS NOT NULL)))').bind(companyId).first();
  return !closed;
}

const erpUrl = (env: Env, path: string) => `${appBase(env).origin}/erp${path.startsWith('/') ? path : `/${path}`}`;

// ------------------------------------------------------------------ the company's side (inside the ERP)

export const customerPortalStaffRoutes = new Hono<AppEnv>();

function personDTO(r: any) {
  return { id: r.id, email: r.email, customerName: r.customer_name, status: r.status, name: r.user_name ?? null, invitedAt: r.invited_at, expiresAt: r.expires_at, acceptedAt: r.accepted_at, expired: r.status === 'invited' && r.expires_at < now() };
}

async function people(db: D1Database, companyId: string, customerKey: string) {
  const r = await db.prepare('SELECT p.*, u.name AS user_name FROM erp_customer_portal_users p LEFT JOIN users u ON u.id = p.user_id WHERE p.company_id = ? AND p.customer_key = ? ORDER BY p.invited_at DESC LIMIT 100').bind(companyId, customerKey).all<any>();
  return r.results.map(personDTO);
}

const zCustomerKey = z.string().regex(/^(crm|fin):[A-Za-z0-9_-]{1,64}$/, 'Choose the customer');

customerPortalStaffRoutes.get('/c/:company/customer-portal', async (c) => {
  const a = await requireErp(c, 'sales.view');
  if (!(await portalOn(c.env.DB, a.companyId))) return c.json({ enabled: false, people: [] });
  const key = c.req.query('customer') ?? '';
  if (!zCustomerKey.safeParse(key).success) throw new HttpError(400, 'Choose the customer');
  return c.json({ enabled: true, people: await people(c.env.DB, a.companyId, key) });
});

customerPortalStaffRoutes.post('/c/:company/customer-portal/invitations', async (c) => {
  const a = await requireErp(c, 'sales.edit');
  const db = c.env.DB;
  if (!(await portalOn(db, a.companyId))) throw new HttpError(404, 'The customer portal is not switched on for this company');
  await rateLimit(db, `cportal-invite:${a.userId}`, 30, 3_600_000);
  if (a.kind === 'demo') badState('The example company does not invite anyone: its data is invented and only yours');
  const input = await body(c, z.object({ customer: zCustomerKey, email: z.string().trim().toLowerCase().email().max(320) }));
  const [kind, id] = input.customer.split(':');
  const user = c.get('user') as { id: string; name: string };
  const cust = await resolveCustomer(db, a, user, kind === 'crm' ? { crmCompanyId: id } : { finContactId: id });
  const mail = await checkAddress(c.env, input.email, await loadPolicy(db), { dns: false });
  if (!mail.ok) throw new HttpError(400, mail.message);
  const member = await db.prepare('SELECT 1 FROM co_members m JOIN users u ON u.id = m.user_id WHERE m.company_id = ? AND lower(u.email) = ?').bind(a.companyId, input.email).first();
  if (member) badState('This person works in the company: they see the customer in the ERP already');
  const active = await db.prepare("SELECT 1 FROM erp_customer_portal_users WHERE company_id = ? AND customer_key = ? AND lower(email) = ? AND status = 'active'").bind(a.companyId, input.customer, input.email).first();
  if (active) badState('This person already uses the portal for this customer');
  const token = randomToken(32);
  const pid = newId();
  const t = now();
  await db.batch([
    db.prepare("UPDATE erp_customer_portal_users SET status = 'revoked', token_hash = NULL, revoked_at = ?, revoked_by = ? WHERE company_id = ? AND customer_key = ? AND lower(email) = ? AND status = 'invited'").bind(t, a.userId, a.companyId, input.customer, input.email),
    db
      .prepare("INSERT INTO erp_customer_portal_users (id, company_id, customer_key, crm_company_id, fin_org_id, fin_contact_id, customer_name, email, token_hash, status, invited_by, invited_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'invited', ?, ?, ?)")
      .bind(pid, a.companyId, input.customer, cust.crmCompanyId, cust.finOrgId, cust.finContactId, cust.name.slice(0, 200), input.email, await sha256Hex(token), a.userId, t, t + INVITE_DAYS * 86_400_000),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'customer.portal_invited', entityType: 'customer', entityId: input.customer, summary: `${cust.name}: ${input.email} invited to the customer portal`.slice(0, 500), at: t }),
  ]);
  const url = erpUrl(c.env, `/customer-portal/join/${encodeURIComponent(token)}`);
  let delivery = 'not_configured';
  if (emailConfig(await emailEnv(c.env)).provider !== 'none' && a.kind === 'registered') {
    const r = await enqueueEmail(c.env, {
      to: input.email,
      data: { template: 'notification', organisation: a.companyName, title: `${a.companyName} invites you to its customer portal`, body: `${a.userName} invited you to see ${cust.name}'s orders, deliveries and invoices with ${a.companyName}. Sign in or create a BIZOMAT account with this address (${input.email}). The link works for ${INVITE_DAYS} days.`, url },
      idempotencyKey: `cportal-invite:${pid}`,
      sensitive: true,
    });
    delivery = r.queued ? 'queued' : r.reason;
    c.executionCtx?.waitUntil?.(processOutbox(c.env, { max: 5 }).catch(() => null));
  }
  return c.json({ url, delivery, people: await people(db, a.companyId, input.customer) }, 201);
});

customerPortalStaffRoutes.post('/c/:company/customer-portal/:pid/revoke', async (c) => {
  const a = await requireErp(c, 'sales.edit');
  const db = c.env.DB;
  const p = await db.prepare('SELECT id, email, customer_key, customer_name, status FROM erp_customer_portal_users WHERE company_id = ? AND id = ?').bind(a.companyId, c.req.param('pid')).first<any>();
  if (!p) throw notFound('Portal access');
  if (p.status !== 'revoked') {
    const t = now();
    await db.batch([
      db.prepare("UPDATE erp_customer_portal_users SET status = 'revoked', token_hash = NULL, revoked_at = ?, revoked_by = ? WHERE company_id = ? AND id = ?").bind(t, a.userId, a.companyId, p.id),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'customer.portal_revoked', entityType: 'customer', entityId: p.customer_key, summary: `${p.customer_name}: customer portal access of ${p.email} ended`.slice(0, 500), at: t }),
    ]);
  }
  return c.json({ people: await people(db, a.companyId, p.customer_key) });
});

/** Enquiries from the portal, for the people who look after the customer. */
customerPortalStaffRoutes.get('/c/:company/customer-portal/enquiries', async (c) => {
  const a = await requireErp(c, 'sales.view');
  const key = c.req.query('customer') ?? '';
  const byCustomer = zCustomerKey.safeParse(key).success;
  const rows = await c.env.DB.prepare(`SELECT e.*, u.name AS by_name, u.email AS by_email FROM erp_customer_enquiries e LEFT JOIN users u ON u.id = e.user_id WHERE e.company_id = ?${byCustomer ? ' AND e.customer_key = ?' : ''} ORDER BY e.created_at DESC LIMIT 200`).bind(a.companyId, ...(byCustomer ? [key] : [])).all<any>();
  return c.json({ enquiries: rows.results.map((e) => ({ id: e.id, customerName: e.customer_name, subject: e.subject, message: e.message, soNumber: e.so_number, by: e.by_name, email: e.by_email, createdAt: e.created_at })) });
});

// ------------------------------------------------------------------ the customer's side (/api/customer-portal)

export const customerPortalRoutes = new Hono<AppEnv>();

function person(c: Context<AppEnv>) {
  if (!c.get('session')) throw new HttpError(403, 'The customer portal is used in a browser, signed in');
  return c.get('user') as { id: string; name: string; email: string };
}

interface Portal {
  id: string;
  companyId: string;
  companyName: string;
  customerKey: string;
  customerName: string;
  crmCompanyId: string | null;
  finOrgId: string | null;
  finContactId: string | null;
  invitedBy: string | null;
  userId: string;
}

async function portal(c: Context<AppEnv>): Promise<Portal> {
  const u = person(c);
  const db = c.env.DB;
  const pid = (c.req.param('portal') ?? '').slice(0, 64);
  const r = await db.prepare("SELECT p.*, k.name AS company_name FROM erp_customer_portal_users p JOIN companies k ON k.id = p.company_id WHERE p.id = ? AND p.user_id = ? AND p.status = 'active'").bind(pid, u.id).first<any>();
  if (!r || !(await companyOpen(db, r.company_id))) throw notFound('Customer portal');
  return { id: r.id, companyId: r.company_id, companyName: r.company_name, customerKey: r.customer_key, customerName: r.customer_name, crmCompanyId: r.crm_company_id, finOrgId: r.fin_org_id, finContactId: r.fin_contact_id, invitedBy: r.invited_by, userId: u.id };
}

/** The customer's sales orders: by its CRM company or its Finance customer, whichever the order names. */
function ordersWhere(p: Portal): { sql: string; binds: unknown[] } {
  const parts: string[] = [];
  const binds: unknown[] = [];
  if (p.crmCompanyId) {
    parts.push('o.crm_company_id = ?');
    binds.push(p.crmCompanyId);
  }
  if (p.finContactId) {
    parts.push('o.fin_contact_id = ?');
    binds.push(p.finContactId);
  }
  if (!parts.length) parts.push('0');
  return { sql: `(${parts.join(' OR ')}) AND o.status IN (${SHOWN_SO.map(() => '?').join(',')})`, binds: [...binds, ...SHOWN_SO] };
}

customerPortalRoutes.get('/', async (c) => {
  const u = person(c);
  const rows = await c.env.DB.prepare("SELECT p.id, p.company_id, p.customer_name, k.name AS company_name FROM erp_customer_portal_users p JOIN companies k ON k.id = p.company_id WHERE p.user_id = ? AND p.status = 'active' ORDER BY k.name COLLATE NOCASE LIMIT 50").bind(u.id).all<any>();
  const out = [];
  for (const r of rows.results) if (await companyOpen(c.env.DB, r.company_id)) out.push({ id: r.id, companyName: r.company_name, customerName: r.customer_name });
  return c.json({ portals: out });
});

async function invitation(c: Context<AppEnv>) {
  const r = await c.env.DB.prepare('SELECT p.*, k.name AS company_name FROM erp_customer_portal_users p JOIN companies k ON k.id = p.company_id WHERE p.token_hash = ?').bind(await sha256Hex(c.req.param('token') ?? '')).first<any>();
  if (!r || !(await companyOpen(c.env.DB, r.company_id))) throw notFound('Invitation');
  return r;
}

customerPortalRoutes.get('/invitations/:token', async (c) => {
  const u = person(c);
  await rateLimit(c.env.DB, `cportal-join:${clientIp(c)}`, 60, 15 * 60_000);
  const r = await invitation(c);
  const status = r.status !== 'invited' ? r.status : r.expires_at < now() ? 'expired' : 'pending';
  const mine = r.email.toLowerCase() === u.email.toLowerCase();
  return c.json({ companyName: r.company_name, customerName: r.customer_name, status, forYou: mine, email: mine ? r.email : null });
});

customerPortalRoutes.post('/invitations/:token/accept', async (c) => {
  const u = person(c);
  const db = c.env.DB;
  await rateLimit(db, `cportal-join:${clientIp(c)}`, 30, 15 * 60_000);
  const r = await invitation(c);
  if (r.status !== 'invited' || r.expires_at < now()) throw new HttpError(410, 'This invitation has ended: ask the company for a new one');
  if (r.email.toLowerCase() !== u.email.toLowerCase()) throw new HttpError(403, 'This invitation is for another email address. Sign in with the account of the address it was sent to.');
  const t = now();
  const res = await db.batch([
    db.prepare("UPDATE erp_customer_portal_users SET status = 'active', user_id = ?, token_hash = NULL, accepted_at = ? WHERE company_id = ? AND id = ? AND status = 'invited'").bind(u.id, t, r.company_id, r.id),
    eventStmt(db, { companyId: r.company_id, actorId: u.id, action: 'customer.portal_joined', entityType: 'customer', entityId: r.customer_key, summary: `${u.email} joined the customer portal for ${r.customer_name}`.slice(0, 500), at: t }),
  ]);
  if (!res[0].meta.changes) throw new HttpError(409, 'This invitation was just used or ended');
  await audit(db, { actorId: u.id, action: 'customer_portal.joined', targetType: 'customer', targetId: r.customer_key, metadata: { company: r.company_id }, ip: clientIp(c) });
  return c.json({ portal: r.id });
});

customerPortalRoutes.get('/:portal', async (c) => {
  const p = await portal(c);
  const db = c.env.DB;
  const w = ordersWhere(p);
  const orders = await db.prepare(`SELECT o.id, o.number, o.status, o.order_date, o.promised_date, o.customer_po, o.currency, o.total_cents FROM erp_sales_orders o WHERE o.company_id = ? AND ${w.sql} ORDER BY o.order_date DESC LIMIT 200`).bind(p.companyId, ...w.binds).all<any>();
  let invoices: any[] = [];
  if (p.finOrgId && p.finContactId) {
    invoices = (await db.prepare("SELECT id, number, issue_date, due_date, total, amount_paid, status FROM fin_docs WHERE org_id = ? AND contact_id = ? AND kind = 'invoice' AND deleted_at IS NULL AND status IN ('approved','part_paid','paid') ORDER BY issue_date DESC LIMIT 200").bind(p.finOrgId, p.finContactId).all<any>()).results;
  }
  const currency = p.finOrgId ? ((await db.prepare('SELECT currency FROM fin_orgs WHERE id = ?').bind(p.finOrgId).first<{ currency: string }>())?.currency ?? 'AUD') : 'AUD';
  const today = new Date().toISOString().slice(0, 10);
  const owed = invoices.reduce((n, i) => n + Math.max(0, i.total - i.amount_paid), 0);
  const overdue = invoices.filter((i) => i.due_date && i.due_date < today).reduce((n, i) => n + Math.max(0, i.total - i.amount_paid), 0);
  return c.json({
    company: { name: p.companyName },
    customer: { name: p.customerName },
    orders: orders.results.map((o) => ({ id: o.id, number: o.number, status: o.status, orderDate: o.order_date, promisedDate: o.promised_date, reference: o.customer_po, currency: o.currency, totalCents: o.total_cents })),
    invoices: invoices.map((i) => ({ number: i.number, issueDate: i.issue_date, dueDate: i.due_date, total: i.total, paid: i.amount_paid, owed: Math.max(0, i.total - i.amount_paid), overdue: !!i.due_date && i.due_date < today && i.total > i.amount_paid })),
    account: { currency, owed, overdue },
  });
});

customerPortalRoutes.get('/:portal/orders/:so', async (c) => {
  const p = await portal(c);
  const db = c.env.DB;
  const w = ordersWhere(p);
  const o = await db.prepare(`SELECT o.* FROM erp_sales_orders o WHERE o.company_id = ? AND ${w.sql} AND o.id = ?`).bind(p.companyId, ...w.binds, (c.req.param('so') ?? '').slice(0, 64)).first<any>();
  if (!o) throw notFound('Order');
  const [lines, ships] = await db.batch([
    db.prepare('SELECT l.description, l.quantity, l.uom, l.unit_price_cents, l.net_cents, l.shipped_qty, l.promised_date, pr.number AS product_number FROM erp_so_lines l LEFT JOIN erp_products pr ON pr.company_id = l.company_id AND pr.id = l.product_id WHERE l.company_id = ? AND l.so_id = ? ORDER BY l.position').bind(p.companyId, o.id),
    db.prepare("SELECT s.number, s.status, s.planned_date, s.tracking_number, s.dispatched_at, s.delivered_at, k.name AS carrier FROM erp_shipments s LEFT JOIN erp_carriers k ON k.company_id = s.company_id AND k.id = s.carrier_id WHERE s.company_id = ? AND s.so_id = ? AND s.status <> 'cancelled' ORDER BY s.created_at").bind(p.companyId, o.id),
  ]);
  return c.json({
    order: { id: o.id, number: o.number, status: o.status, orderDate: o.order_date, promisedDate: o.promised_date, reference: o.customer_po, currency: o.currency, subtotalCents: o.subtotal_cents, taxCents: o.tax_cents, totalCents: o.total_cents },
    lines: (lines.results as any[]).map((l) => ({ productNumber: l.product_number ?? null, description: l.description, quantity: l.quantity, uom: l.uom, unitPriceCents: l.unit_price_cents, netCents: l.net_cents, shippedQty: l.shipped_qty, promisedDate: l.promised_date })),
    shipments: (ships.results as any[]).map((s) => ({ number: s.number, status: s.status, plannedDate: s.planned_date, carrier: s.carrier ?? null, tracking: s.tracking_number || null, dispatchedAt: s.dispatched_at, deliveredAt: s.delivered_at })),
  });
});

customerPortalRoutes.post('/:portal/enquiries', async (c) => {
  const p = await portal(c);
  const db = c.env.DB;
  await rateLimit(db, `cportal-write:${p.userId}`, 20, 3_600_000);
  const input = await body(c, z.object({ subject: zText(120).min(1), message: zText(2000).min(1), orderId: z.string().max(64).optional() }));
  let so: any = null;
  if (input.orderId) {
    const w = ordersWhere(p);
    so = await db.prepare(`SELECT o.id, o.number, o.created_by FROM erp_sales_orders o WHERE o.company_id = ? AND ${w.sql} AND o.id = ?`).bind(p.companyId, ...w.binds, input.orderId).first<any>();
    if (!so) throw notFound('Order');
  }
  const id = newId();
  const t = now();
  await db.batch([
    db.prepare('INSERT INTO erp_customer_enquiries (id, company_id, portal_user_id, user_id, customer_key, customer_name, so_id, so_number, subject, message, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(id, p.companyId, p.id, p.userId, p.customerKey, p.customerName, so?.id ?? null, so?.number ?? null, input.subject.trim(), input.message.trim(), t),
    eventStmt(db, { companyId: p.companyId, actorId: p.userId, action: 'customer.portal_enquiry', entityType: so ? 'sales_order' : 'customer', entityId: so?.id ?? p.customerKey, summary: `${p.customerName}: ${input.subject.trim()} (customer portal)`.slice(0, 500), at: t }),
  ]);
  const to = [p.invitedBy, so?.created_by].filter((x): x is string => !!x);
  await alert(c.env, { companyId: p.companyId, kind: 'registered', companyName: p.companyName }, { userIds: to, kind: 'portal', title: `${p.customerName}: ${input.subject.trim()}`.slice(0, 200), body: input.message.slice(0, 300), link: so ? `/c/${p.companyId}/supply-chain/sales-orders/${so.id}` : `/c/${p.companyId}/supply-chain`, dedupe: `cportal-enquiry:${id}` }).catch(() => 0);
  return c.json({ id }, 201);
});
