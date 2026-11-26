// Notifications of the Marketplace (Phase 2; docs/marketplace/README.md, "Notifications"). A business is told in the app
// (the ERP's Alerts, erp_alerts, in that company) and, while the flag marketplace_email is on for it and email is set up,
// by email. Every attempt is recorded in mkt_notifications with what happened: delivered, queued, skipped (and why) or
// failed (and why), so the staff console can show and investigate delivery problems. A failed notification never undoes
// the action that caused it.

import type { Env } from '../env';
import { newId, now } from '../lib/util';
import { flagOn } from '../platform/flags';
import { appBase } from '../services/app-url';
import { emailConfig } from '../services/email/provider';
import { emailEnv } from '../services/email/settings';
import { enqueueEmail } from '../services/email/outbox';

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

async function recordStmt(env: Env, r: { companyId: string; userId: string; area: string; kind: string; entityId: string; channel: 'in_app' | 'email'; status: 'delivered' | 'queued' | 'skipped' | 'failed'; detail?: string; emailKey?: string | null }) {
  return env.DB.prepare('INSERT INTO mkt_notifications (id, company_id, user_id, area, kind, entity_id, channel, status, detail, email_key, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(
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
    now(),
  );
}

/** The active members of a company with one of the roles, and the named people who are members. */
export async function recipientsOf(db: D1Database, companyId: string, roles: string[], userIds: string[]): Promise<{ id: string; email: string; name: string }[]> {
  const rows = await db
    .prepare(`SELECT u.id, u.email, u.name, m.role FROM co_members m JOIN users u ON u.id = m.user_id AND u.disabled_at IS NULL WHERE m.company_id = ?`)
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
      records.push(await recordStmt(env, { companyId: n.companyId, userId: p.id, area: n.area, kind: n.kind, entityId: n.entityId, channel: 'in_app', status: 'delivered' }));
    } catch (e) {
      out.inApp.failed++;
      records.push(await recordStmt(env, { companyId: n.companyId, userId: p.id, area: n.area, kind: n.kind, entityId: n.entityId, channel: 'in_app', status: 'failed', detail: e instanceof Error ? e.message : 'The alert could not be saved' }));
    }
  }
  // Email: only while the switch is on for the company and email is set up on this service.
  let emailOn = false;
  let why = '';
  try {
    emailOn = await flagOn(db, 'marketplace_email', { companyId: n.companyId });
    if (!emailOn) why = 'Email notifications of the Marketplace are switched off';
    else if (emailConfig(await emailEnv(env)).provider === 'none') {
      emailOn = false;
      why = 'Email is not set up on this service';
    }
  } catch (e) {
    emailOn = false;
    why = e instanceof Error ? `Email settings could not be read: ${e.message}` : 'Email settings could not be read';
  }
  let url: string | null = null;
  try {
    url = `${appBase(env).origin}/erp${n.link}`;
  } catch {
    url = null;
  }
  for (const p of people) {
    if (!emailOn) {
      out.email.skipped++;
      records.push(await recordStmt(env, { companyId: n.companyId, userId: p.id, area: n.area, kind: n.kind, entityId: n.entityId, channel: 'email', status: 'skipped', detail: why }));
      continue;
    }
    const key = `mkt:${n.dedupe}:${p.id}`.slice(0, 300);
    try {
      const r = await enqueueEmail(env, { to: p.email, toName: p.name, userId: p.id, data: { template: 'notification', organisation: 'BIZOMAT Marketplace', title: n.title, body: n.body ?? null, url }, idempotencyKey: key });
      if (r.queued) {
        out.email.queued++;
        records.push(await recordStmt(env, { companyId: n.companyId, userId: p.id, area: n.area, kind: n.kind, entityId: n.entityId, channel: 'email', status: 'queued', emailKey: key }));
      } else if (r.reason === 'duplicate') {
        out.email.skipped++;
        records.push(await recordStmt(env, { companyId: n.companyId, userId: p.id, area: n.area, kind: n.kind, entityId: n.entityId, channel: 'email', status: 'skipped', detail: 'Already sent for this event', emailKey: key }));
      } else {
        out.email.failed++;
        const detail = r.reason === 'suppressed' ? 'The address bounced or was blocked earlier; nothing is sent to it' : r.reason === 'invalid_address' ? 'The address is not valid' : 'Email is not set up on this service';
        records.push(await recordStmt(env, { companyId: n.companyId, userId: p.id, area: n.area, kind: n.kind, entityId: n.entityId, channel: 'email', status: 'failed', detail, emailKey: key }));
      }
    } catch (e) {
      out.email.failed++;
      records.push(await recordStmt(env, { companyId: n.companyId, userId: p.id, area: n.area, kind: n.kind, entityId: n.entityId, channel: 'email', status: 'failed', detail: e instanceof Error ? e.message : 'The email could not be queued' }));
    }
  }
  if (records.length) await db.batch(records).catch(() => undefined);
  return out;
}
