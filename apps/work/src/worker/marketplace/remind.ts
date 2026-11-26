// Marketplace reminders, run by the 15-minute run (owner's task "Marketplace transactional email notifications",
// 26 Nov 2026; docs/marketplace/README.md, "Notifications"). Each reminder is sent once (its key is checked against the
// alerts already made, so a later run never repeats it) and goes through notify(), with every rule there: categories,
// people's choices, membership, the daily limits and the switch marketplace_email. The days are staff settings.
//
//   - a supplier invited to a request it has not quoted yet, replyByDays before the reply date;
//   - the buyer, once the reply date has passed with suppliers still to answer;
//   - a supplier, before one of its documents expires (the nearest of evidenceExpiryDays, once each).

import type { Env } from '../env';
import { now } from '../lib/util';
import { notify } from './notify';
import { notifySettings } from './notify-settings';

const DAY = 86_400_000;
const day = (at: number, plus = 0) => new Date(at + plus * DAY).toISOString().slice(0, 10);

async function alreadySent(db: D1Database, companyId: string, dedupe: string) {
  return !!(await db.prepare('SELECT 1 FROM erp_alerts WHERE company_id = ? AND dedupe_key LIKE ? LIMIT 1').bind(companyId, `mkt:${dedupe}:%`).first());
}

export async function runReminders(env: Env, at = now()): Promise<{ replyBy: number; overdue: number; expiry: number }> {
  const db = env.DB;
  const s = await notifySettings(db);
  const out = { replyBy: 0, overdue: 0, expiry: 0 };
  const today = day(at);

  // suppliers: the reply date is near and they have not quoted
  if (s.reminders.replyByDays > 0) {
    const rows = await db
      .prepare(
        `SELECT r.id, r.reference, r.reply_by, i.supplier_company_id FROM mkt_rfqs r JOIN mkt_rfq_invitations i ON i.company_id = r.company_id AND i.rfq_id = r.id
          WHERE r.status = 'sent' AND r.reply_by IS NOT NULL AND r.reply_by >= ? AND r.reply_by <= ? AND i.status IN ('invited', 'viewed', 'accepted', 'clarification') LIMIT 200`,
      )
      .bind(today, day(at, s.reminders.replyByDays))
      .all<{ id: string; reference: string; reply_by: string; supplier_company_id: string }>();
    for (const r of rows.results) {
      const dedupe = `remind:${r.id}:${r.reply_by}`;
      if (await alreadySent(db, r.supplier_company_id, dedupe)) continue;
      await notify(env, { companyId: r.supplier_company_id, area: 'rfq', kind: 'rfq_reply_reminder', entityId: r.id, title: `Reminder: replies to request ${r.reference} are due by ${r.reply_by}`, link: `/c/${r.supplier_company_id}/marketplace/invitations/${r.id}`, dedupe, roles: ['owner', 'admin', 'manager'] });
      out.replyBy++;
    }
  }

  // buyers: the reply date has passed with answers outstanding
  const due = await db
    .prepare(
      `SELECT r.id, r.company_id, r.reference, r.reply_by, r.created_by,
              (SELECT COUNT(*) FROM mkt_rfq_invitations i WHERE i.company_id = r.company_id AND i.rfq_id = r.id AND i.status IN ('invited', 'viewed', 'accepted', 'clarification')) AS waiting
         FROM mkt_rfqs r WHERE r.status = 'sent' AND r.reply_by IS NOT NULL AND r.reply_by < ? LIMIT 200`,
    )
    .bind(today)
    .all<{ id: string; company_id: string; reference: string; reply_by: string; created_by: string | null; waiting: number }>();
  for (const r of due.results) {
    if (!Number(r.waiting)) continue;
    const dedupe = `due:${r.id}:${r.reply_by}`;
    if (await alreadySent(db, r.company_id, dedupe)) continue;
    await notify(env, { companyId: r.company_id, area: 'rfq', kind: 'rfq_reply_due', entityId: r.id, title: `Replies to request ${r.reference} were due ${r.reply_by}: ${r.waiting} supplier${Number(r.waiting) === 1 ? ' has' : 's have'} not answered`, link: `/c/${r.company_id}/marketplace/rfqs/${r.id}`, dedupe, roles: ['owner', 'admin'], userIds: [r.created_by] });
    out.overdue++;
  }

  // suppliers: a document about to expire (the nearest threshold that applies, once)
  const days = [...s.reminders.evidenceExpiryDays].filter((d) => d > 0).sort((a, b) => a - b);
  if (days.length) {
    const ev = await db
      .prepare("SELECT e.id, e.company_id, e.title, e.expires_on FROM mkt_evidence e JOIN mkt_suppliers s ON s.company_id = e.company_id AND s.status IN ('submitted', 'approved') WHERE e.removed_at IS NULL AND e.expires_on IS NOT NULL AND e.expires_on >= ? AND e.expires_on <= ? LIMIT 300")
      .bind(today, day(at, days[days.length - 1]))
      .all<{ id: string; company_id: string; title: string; expires_on: string }>();
    for (const e of ev.results) {
      const threshold = days.find((d) => e.expires_on <= day(at, d))!;
      const dedupe = `expiry:${e.id}:${threshold}`;
      if (await alreadySent(db, e.company_id, dedupe)) continue;
      await notify(env, { companyId: e.company_id, area: 'supplier', kind: 'evidence_expiry', entityId: e.id, title: `A supplier document expires on ${e.expires_on}: add a current copy`, body: e.title, link: `/c/${e.company_id}/marketplace/documents`, dedupe, roles: ['owner', 'admin'] });
      out.expiry++;
    }
  }
  return out;
}
