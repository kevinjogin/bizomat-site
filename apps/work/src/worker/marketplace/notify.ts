// Notifications of the Marketplace (Phase 2; docs/marketplace/README.md, "Notifications"). A business is told in the app
// (the ERP's Alerts, erp_alerts, in that company) and, while the flag marketplace_email is on for it and email is set up,
// by email. Every attempt is recorded in mkt_notifications with what happened: delivered, queued, skipped (and why) or
// failed (and why), so the staff console can show and investigate delivery problems. A failed notification never undoes
// the action that caused it.
//
// Phase 6 (transactional email): each event belongs to a category (notify-settings.ts) that staff can switch off for
// email and each person can opt out of; suspended members and disabled accounts are never told; the email carries the
// title (a reference and an event, written without confidential content) and a fixed line for the category, never the
// alert's body (messages, reasons, notes), a price or a document link; its button opens the record in the ERP, behind
// sign-in and the record's own checks. Marketing never goes through here.

import type { Env } from '../env';
import { newId, now } from '../lib/util';
import { flagOn } from '../platform/flags';
import { appBase } from '../services/app-url';
import { emailConfig } from '../services/email/provider';
import { emailEnv } from '../services/email/settings';
import { enqueueEmail } from '../services/email/outbox';
import { EMAIL_LINE, categoryOf, emailOptedOut, notifySettings } from './notify-settings';

export interface NotifyInput {
  /** The company the people work in (the alert shows there). */
  companyId: string;
  area: 'supplier' | 'rfq' | 'research';
  kind: string;
  entityId: string;
  title: string;
  body?: string;
  /** The ERP page, from /c/<company>/... */
  link: string;
  /** Once per key and person. */
  dedupe: string;
  /** Company roles to tell (default: owner and administrators), and anyone named. */
  roles?: ('owner' | 'admin' | 'manager' | 'employee' | 'read_only')[];
  userIds?: (string | null | undefined)[];
}

export interface NotifyResult {
  recipients: number;
  inApp: { delivered: number; failed: number };
  email: { queued: number; skipped: number; failed: number };
}

export async function recordStmt(env: Env, r: { companyId: string; userId: string; area: string; kind: string; entityId: string; channel: 'in_app' | 'email'; status: 'delivered' | 'queued' | 'skipped' | 'failed'; detail?: string; emailKey?: string | null; title?: string; link?: string; retryOf?: string | null }) {
  return env.DB.prepare('INSERT INTO mkt_notifications (id, company_id, user_id, area, kind, entity_id, channel, status, detail, email_key, title, link, retry_of, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(
    newId(),
    r.companyId,
    r.userId,
    r.area,
    r.kind.slice(0, 40),
    r.entityId,
    r.channel,
    r.status,
    (r.detail ?? '').slice(0, 300),
    r.emailKey ?? null,
    (r.title ?? '').slice(0, 300),
    (r.link ?? '').slice(0, 300),
    r.retryOf ?? null,
    now(),
  );
}

/** The active members of a company with one of the roles, and the named people who are members. */
/**
 * The Marketplace's share of the platform's email (Phase 6, 26 Nov 2026). The outbox hands over at most 250 messages a
 * day for the whole platform (services/email/outbox.ts); Marketplace emails are capped below that so a busy request for
 * quotation can never hold back sign-in, invitation or other tools' email: per recipient company, per person and in total.
 * Over a cap the in-app alert is still delivered, and the email copy is recorded as skipped with the reason.
 */
export { DEFAULT_SETTINGS } from './notify-settings';
/** The default limits; staff may change them in the console (notify-settings.ts), never above the outbox's total. */
export const MARKETPLACE_EMAIL_LIMITS = { perCompanyPerDay: 60, perPersonPerDay: 20, platformPerDay: 120 } as const;

const dayStart = (at: number) => Date.parse(`${new Date(at).toISOString().slice(0, 10)}T00:00:00Z`);

/** Marketplace emails queued today (UTC): in total, for one company, and per person of that company. */
export async function marketplaceEmailUsage(db: D1Database, at = now(), companyId?: string) {
  const from = dayStart(at);
  const platform = Number((await db.prepare("SELECT COUNT(*) AS n FROM mkt_notifications WHERE status = 'queued' AND channel = 'email' AND created_at >= ?").bind(from).first<{ n: number }>())?.n ?? 0);
  if (!companyId) return { platform, company: 0, perPerson: new Map<string, number>() };
  const rows = (await db.prepare("SELECT user_id, COUNT(*) AS n FROM mkt_notifications WHERE company_id = ? AND status = 'queued' AND channel = 'email' AND created_at >= ? GROUP BY user_id").bind(companyId, from).all<{ user_id: string; n: number }>()).results;
  return { platform, company: rows.reduce((a, r) => a + Number(r.n), 0), perPerson: new Map(rows.map((r) => [r.user_id, Number(r.n)])) };
}

export async function recipientsOf(db: D1Database, companyId: string, roles: string[], userIds: string[]): Promise<{ id: string; email: string; name: string }[]> {
  const rows = await db
    .prepare(`SELECT u.id, u.email, u.name, m.role FROM co_members m JOIN users u ON u.id = m.user_id AND u.disabled_at IS NULL WHERE m.company_id = ? AND COALESCE(m.status, 'active') = 'active' AND m.suspended_at IS NULL`)
    .bind(companyId)
    .all<{ id: string; email: string; name: string; role: string }>();
  return rows.results.filter((r) => roles.includes(r.role === 'member' ? 'employee' : r.role) || userIds.includes(r.id)).map(({ id, email, name }) => ({ id, email, name }));
}

export async function notify(env: Env, n: NotifyInput): Promise<NotifyResult> {
  const out: NotifyResult = { recipients: 0, inApp: { delivered: 0, failed: 0 }, email: { queued: 0, skipped: 0, failed: 0 } };
  const db = env.DB;
  let people: { id: string; email: string; name: string }[];
  try {
    people = await recipientsOf(db, n.companyId, n.roles ?? ['owner', 'admin'], (n.userIds ?? []).filter((x): x is string => !!x));
  } catch {
    return out;
  }
  out.recipients = people.length;
  if (!people.length) return out;
  const t = now();
  const records: D1PreparedStatement[] = [];
  for (const p of people) {
    try {
      await db
        .prepare('INSERT OR IGNORE INTO erp_alerts (id, company_id, user_id, kind, title, body, link, record_id, dedupe_key, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(newId(), n.companyId, p.id, 'marketplace', n.title.slice(0, 300), (n.body ?? '').slice(0, 1000), n.link, n.entityId, `mkt:${n.dedupe}:${p.id}`.slice(0, 300), t)
        .run();
      out.inApp.delivered++;
      records.push(await recordStmt(env, { companyId: n.companyId, userId: p.id, area: n.area, kind: n.kind, entityId: n.entityId, channel: 'in_app', status: 'delivered', title: n.title, link: n.link }));
    } catch (e) {
      out.inApp.failed++;
      records.push(await recordStmt(env, { companyId: n.companyId, userId: p.id, area: n.area, kind: n.kind, entityId: n.entityId, channel: 'in_app', status: 'failed', detail: e instanceof Error ? e.message : 'The alert could not be saved', title: n.title, link: n.link }));
    }
  }
  // Email: only while the switch is on for the company, the category is on, the person has not opted out, the daily
  // limits allow it and email is set up on this service.
  const category = categoryOf(n.kind);
  const settings = await notifySettings(db);
  let emailOn = false;
  let why = '';
  try {
    emailOn = await flagOn(db, 'marketplace_email', { companyId: n.companyId });
    if (!emailOn) why = 'Email notifications of the Marketplace are switched off';
    else if (!settings.categories[category]) {
      emailOn = false;
      why = `Email for this category (${category}) is switched off by BIZOMAT`;
    } else if (emailConfig(await emailEnv(env)).provider === 'none') {
      emailOn = false;
      why = 'Email is not set up on this service';
    }
  } catch (e) {
    emailOn = false;
    why = e instanceof Error ? `Email settings could not be read: ${e.message}` : 'Email settings could not be read';
  }
  let usage = { platform: 0, company: 0, perPerson: new Map<string, number>() };
  let optedOut = new Set<string>();
  if (emailOn) {
    try {
      usage = await marketplaceEmailUsage(db, t, n.companyId);
      optedOut = await emailOptedOut(db, people.map((p) => p.id), category);
    } catch {
      emailOn = false;
      why = 'Today’s Marketplace email count could not be read, so no email was sent';
    }
  }
  const L = settings.limits;
  const base = { companyId: n.companyId, area: n.area, kind: n.kind, entityId: n.entityId, channel: 'email' as const, title: n.title, link: n.link };
  for (const p of people) {
    const over = !emailOn
      ? null
      : optedOut.has(p.id)
        ? 'The person turned off Marketplace emails of this kind'
        : usage.platform >= L.platformPerDay
          ? `The Marketplace’s daily email limit (${L.platformPerDay}) is reached; the alert is in BIZOMAT ERP`
          : usage.company >= L.perCompanyPerDay
            ? `This company’s daily Marketplace email limit (${L.perCompanyPerDay}) is reached; the alert is in BIZOMAT ERP`
            : (usage.perPerson.get(p.id) ?? 0) >= L.perPersonPerDay
              ? `This person’s daily Marketplace email limit (${L.perPersonPerDay}) is reached; the alert is in BIZOMAT ERP`
              : null;
    if (over || !emailOn) {
      out.email.skipped++;
      records.push(await recordStmt(env, { ...base, userId: p.id, status: 'skipped', detail: over ?? why }));
      continue;
    }
    const key = `mkt:${n.dedupe}:${p.id}`.slice(0, 300);
    const r = await queueMarketplaceEmail(env, { to: p, title: n.title, link: n.link, kind: n.kind, key });
    if (r.status === 'queued') {
      out.email.queued++;
      usage.platform++;
      usage.company++;
      usage.perPerson.set(p.id, (usage.perPerson.get(p.id) ?? 0) + 1);
    } else if (r.status === 'skipped') out.email.skipped++;
    else out.email.failed++;
    records.push(await recordStmt(env, { ...base, userId: p.id, status: r.status, detail: r.detail, emailKey: key }));
  }
  if (records.length) await db.batch(records).catch(() => undefined);
  return out;
}

/**
 * One Marketplace email into the outbox (retries, back-off, the platform's daily limit and the suppression list are the
 * outbox's own). The content is the title, the category's fixed line and a button into the ERP: never the alert's body.
 */
export async function queueMarketplaceEmail(env: Env, m: { to: { id: string; email: string; name: string }; title: string; link: string; kind: string; key: string }): Promise<{ status: 'queued' | 'skipped' | 'failed'; detail?: string }> {
  let url: string | null = null;
  try {
    url = `${appBase(env).origin}/erp${m.link}`;
  } catch {
    url = null;
  }
  try {
    const r = await enqueueEmail(env, { to: m.to.email, toName: m.to.name, userId: m.to.id, data: { template: 'notification', organisation: 'BIZOMAT Marketplace', title: m.title, body: EMAIL_LINE[categoryOf(m.kind)], url }, idempotencyKey: m.key });
    if (r.queued) return { status: 'queued' };
    if (r.reason === 'duplicate') return { status: 'skipped', detail: 'Already sent for this event' };
    return { status: 'failed', detail: r.reason === 'suppressed' ? 'The address bounced or was blocked earlier; nothing is sent to it' : r.reason === 'invalid_address' ? 'The address is not valid' : 'Email is not set up on this service' };
  } catch (e) {
    return { status: 'failed', detail: e instanceof Error ? e.message : 'The email could not be queued' };
  }
}
