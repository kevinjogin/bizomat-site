// Financial periods and the year-end close (batch B2, first release; src/shared/fin/periods.ts has the rules,
// docs/finance/periods.md the design). Months close on the workspace's lock date, which every posting path checks:
// closing a month moves it to the month's last day, reopening moves it to the day before the month. A year closes all
// its months and records the year's profit; the balance sheet already carries it into retained earnings, so no
// closing journal is posted. Everything is recorded in fin_period_events (append only) and the audit trail.

import { type Context, Hono } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, body, clientIp, newId, now } from '../lib/util';
import { addDays, addMonths, endOfMonth, fyLabel, fyStart, todayIn } from '../../shared/fin/dates';
import {
  CLOSE_CHECKS,
  type CheckCounts,
  closeMonthRefusal,
  closeYearRefusal,
  emptyChecks,
  lockAfterReopen,
  monthStart,
  openItems,
  periodsOfYear,
  reopenMonthRefusal,
  reopenYearRefusal,
} from '../../shared/fin/periods';
import { type FinAccess, requireOrg, requirePerm } from './access';
import { auditStmt } from './util';

export const periodRoutes = new Hono<AppEnv>();

interface YearClose {
  id: string;
  fy_start: string;
  fy_end: string;
  profit_cents: number;
  note: string;
  closed_at: number;
  closed_by_name: string | null;
}

async function closedYears(db: D1Database, orgId: string) {
  const r = await db
    .prepare('SELECT y.id, y.fy_start, y.fy_end, y.profit_cents, y.note, y.closed_at, u.name AS closed_by_name FROM fin_year_closes y LEFT JOIN users u ON u.id = y.closed_by WHERE y.org_id = ? AND y.reopened_at IS NULL ORDER BY y.fy_start')
    .bind(orgId)
    .all<YearClose>();
  return r.results;
}

/** Open items by month between two dates (inclusive), from the workspace's own records. */
export async function openItemsByMonth(db: D1Database, orgId: string, from: string, to: string): Promise<Map<string, CheckCounts>> {
  const queries: [keyof CheckCounts, string][] = [
    ['draftTransactions', "SELECT substr(date, 1, 7) AS m, COUNT(*) AS n FROM fin_transactions WHERE org_id = ? AND date BETWEEN ? AND ? AND status IN ('draft', 'submitted') AND deleted_at IS NULL GROUP BY m"],
    ['draftInvoices', "SELECT substr(issue_date, 1, 7) AS m, COUNT(*) AS n FROM fin_docs WHERE org_id = ? AND issue_date BETWEEN ? AND ? AND kind = 'invoice' AND status = 'draft' AND deleted_at IS NULL GROUP BY m"],
    ['billsToApprove', "SELECT substr(issue_date, 1, 7) AS m, COUNT(*) AS n FROM fin_docs WHERE org_id = ? AND issue_date BETWEEN ? AND ? AND kind = 'bill' AND status IN ('draft', 'submitted') AND deleted_at IS NULL GROUP BY m"],
    ['claimsToApprove', "SELECT substr(issue_date, 1, 7) AS m, COUNT(*) AS n FROM fin_docs WHERE org_id = ? AND issue_date BETWEEN ? AND ? AND kind = 'expense_claim' AND status IN ('draft', 'submitted') AND deleted_at IS NULL GROUP BY m"],
    ['draftCreditNotes', "SELECT substr(issue_date, 1, 7) AS m, COUNT(*) AS n FROM fin_credit_notes WHERE org_id = ? AND issue_date BETWEEN ? AND ? AND status = 'draft' GROUP BY m"],
    ['unmatchedBankLines', "SELECT substr(date, 1, 7) AS m, COUNT(*) AS n FROM fin_statement_lines WHERE org_id = ? AND date BETWEEN ? AND ? AND status = 'unmatched' GROUP BY m"],
  ];
  const results = await db.batch(queries.map(([, sql]) => db.prepare(sql).bind(orgId, from, to)));
  const out = new Map<string, CheckCounts>();
  results.forEach((r, i) => {
    for (const row of (r.results ?? []) as { m: string; n: number }[]) {
      const c = out.get(row.m) ?? emptyChecks();
      c[queries[i][0]] = row.n;
      out.set(row.m, c);
    }
  });
  return out;
}

function sumChecks(map: Map<string, CheckCounts>): CheckCounts {
  const total = emptyChecks();
  for (const c of map.values()) for (const k of Object.keys(total) as (keyof CheckCounts)[]) total[k] += c[k];
  return total;
}

/** Income less expenses posted between two dates, in cents. */
async function profitBetween(db: D1Database, orgId: string, from: string, to: string): Promise<number> {
  const r = await db
    .prepare(
      `SELECT COALESCE(SUM(l.credit - l.debit), 0) AS p FROM fin_journal_lines l
       JOIN fin_journals j ON j.id = l.journal_id AND j.org_id = l.org_id
       JOIN fin_accounts a ON a.id = l.account_id AND a.org_id = l.org_id
       WHERE l.org_id = ? AND j.status = 'posted' AND j.date BETWEEN ? AND ? AND a.type IN ('revenue', 'expense')`,
    )
    .bind(orgId, from, to)
    .first<{ p: number }>();
  return r?.p ?? 0;
}

/**
 * Moves the lock date from what it is now to `next`, only if nobody changed it in between, with the history row and
 * the audit entry in the same batch. Answers 409 when it had changed.
 */
async function moveLock(c: Context<AppEnv>, a: FinAccess, next: string | null, event: { action: string; period: string; reason?: string; openItems?: CheckCounts }, extra: D1PreparedStatement[] = []) {
  const db = c.env.DB;
  const before = a.org.lock_date;
  const t = now();
  const res = await db.batch([
    db.prepare('UPDATE fin_orgs SET lock_date = ?, updated_at = ? WHERE id = ? AND lock_date IS ?').bind(next, t, a.orgId, before),
    db
      .prepare(
        `INSERT INTO fin_period_events (id, org_id, action, period, lock_before, lock_after, reason, open_items_json, actor_id, created_at)
         SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM fin_orgs WHERE id = ? AND lock_date IS ? AND updated_at = ?)`,
      )
      .bind(newId(), a.orgId, event.action, event.period, before, next, event.reason ?? '', JSON.stringify(event.openItems ?? {}), a.userId, t, a.orgId, next, t),
    auditStmt(db, { orgId: a.orgId, actorId: a.userId, action: `period.${event.action}`, targetType: 'org', targetId: a.orgId, before: { lockDate: before }, after: { lockDate: next, period: event.period }, metadata: event.reason ? { reason: event.reason } : undefined, ip: clientIp(c) }),
    ...extra,
  ]);
  if (!res[0].meta.changes) throw new HttpError(409, 'The lock date changed while you were working. Reload and try again.');
}

// ------------------------------------------------------------------ the year at a glance

periodRoutes.get('/orgs/:org/periods', async (c) => {
  const a = await requireOrg(c);
  requirePerm(a, 'accounting', 'view', 'Your role does not include accounting');
  const today = todayIn(a.org.timezone);
  const asked = c.req.query('fy');
  const start = asked && /^\d{4}-\d{2}-01$/.test(asked) ? fyStart(asked, a.org.fy_start_month) : fyStart(today, a.org.fy_start_month);
  const end = addDays(addMonths(start, 12), -1);
  const [years, items, profit, events] = await Promise.all([
    closedYears(c.env.DB, a.orgId),
    openItemsByMonth(c.env.DB, a.orgId, start, end),
    profitBetween(c.env.DB, a.orgId, start, end < today ? end : today),
    c.env.DB
      .prepare('SELECT e.action, e.period, e.lock_before, e.lock_after, e.reason, e.open_items_json, e.created_at, u.name AS actor_name FROM fin_period_events e LEFT JOIN users u ON u.id = e.actor_id WHERE e.org_id = ? ORDER BY e.created_at DESC, e.rowid DESC LIMIT 50')
      .bind(a.orgId)
      .all<any>(),
  ]);
  const closed = years.find((y) => y.fy_start === start) ?? null;
  return c.json({
    year: { start, end, label: fyLabel(start, a.org.fy_start_month), previous: addMonths(start, -12), next: addMonths(start, 12), ended: end < today, profitCents: profit, closed: closed ? { at: closed.closed_at, by: closed.closed_by_name, profitCents: closed.profit_cents, note: closed.note } : null },
    lockDate: a.org.lock_date,
    today,
    canClose: a.perms.accounting.lock,
    checks: CLOSE_CHECKS,
    months: periodsOfYear(start, a.org.lock_date, today).map((p) => {
      const open = items.get(p.month) ?? emptyChecks();
      return { ...p, openItems: open, openCount: openItems(open), closeRefusal: closeMonthRefusal(p.month, a.org.lock_date, today), reopenRefusal: reopenMonthRefusal(p.month, a.org.lock_date, years.map((y) => ({ start: y.fy_start, end: y.fy_end }))) };
    }),
    closeYearRefusal: closeYearRefusal(start, a.org.fy_start_month, today, years.map((y) => ({ start: y.fy_start }))),
    reopenYearRefusal: closed ? reopenYearRefusal(start, years.map((y) => ({ start: y.fy_start }))) : null,
    closedYears: years.map((y) => ({ start: y.fy_start, end: y.fy_end, label: fyLabel(y.fy_start, a.org.fy_start_month), profitCents: y.profit_cents, at: y.closed_at, by: y.closed_by_name })),
    history: events.results.map((e) => ({ action: e.action, period: e.period, lockBefore: e.lock_before, lockAfter: e.lock_after, reason: e.reason, openItems: JSON.parse(e.open_items_json), at: e.created_at, by: e.actor_name })),
  });
});

// ------------------------------------------------------------------ months

const confirmBody = z.object({ confirm: z.boolean().optional(), note: z.string().trim().max(1000).optional() });

periodRoutes.post('/orgs/:org/periods/:month/close', async (c) => {
  const a = await requireOrg(c);
  requirePerm(a, 'accounting', 'lock', 'You cannot close or reopen periods');
  const month = c.req.param('month');
  let from: string;
  try {
    from = monthStart(month);
  } catch {
    throw new HttpError(400, 'Use a month as YYYY-MM');
  }
  const { confirm, note } = await body(c, confirmBody);
  const today = todayIn(a.org.timezone);
  const refusal = closeMonthRefusal(month, a.org.lock_date, today);
  if (refusal) throw new HttpError(409, refusal);
  const to = endOfMonth(from);
  // Closing this month closes every earlier open month too: their open items count.
  const since = a.org.lock_date ? addDays(a.org.lock_date, 1) : '0000-01-01';
  const open = sumChecks(await openItemsByMonth(c.env.DB, a.orgId, since, to));
  if (openItems(open) && !confirm) throw new HttpError(409, 'There are open items in this period. Look at them, or confirm to close it anyway.', { code: 'OPEN_ITEMS', openItems: open });
  await moveLock(c, a, to, { action: 'month_closed', period: month, reason: note, openItems: open });
  return c.json({ ok: true, lockDate: to });
});

periodRoutes.post('/orgs/:org/periods/:month/reopen', async (c) => {
  const a = await requireOrg(c);
  requirePerm(a, 'accounting', 'lock', 'You cannot close or reopen periods');
  const month = c.req.param('month');
  try {
    monthStart(month);
  } catch {
    throw new HttpError(400, 'Use a month as YYYY-MM');
  }
  const { reason } = await body(c, z.object({ reason: z.string().trim().min(10, 'Say why the period is reopened (at least 10 characters)').max(1000) }));
  const years = await closedYears(c.env.DB, a.orgId);
  const refusal = reopenMonthRefusal(month, a.org.lock_date, years.map((y) => ({ start: y.fy_start, end: y.fy_end })));
  if (refusal) throw new HttpError(409, refusal);
  const next = lockAfterReopen(month);
  await moveLock(c, a, next, { action: 'month_reopened', period: month, reason });
  return c.json({ ok: true, lockDate: next });
});

// ------------------------------------------------------------------ the year end

periodRoutes.post('/orgs/:org/years/:start/close', async (c) => {
  const a = await requireOrg(c);
  requirePerm(a, 'accounting', 'lock', 'You cannot close or reopen periods');
  const start = c.req.param('start');
  if (!/^\d{4}-\d{2}-01$/.test(start)) throw new HttpError(400, 'Choose the first day of a financial year');
  const { confirm, note } = await body(c, confirmBody);
  const today = todayIn(a.org.timezone);
  const years = await closedYears(c.env.DB, a.orgId);
  const refusal = closeYearRefusal(start, a.org.fy_start_month, today, years.map((y) => ({ start: y.fy_start })));
  if (refusal) throw new HttpError(409, refusal);
  const end = addDays(addMonths(start, 12), -1);
  const since = a.org.lock_date && a.org.lock_date >= start ? addDays(a.org.lock_date, 1) : start;
  const open = since <= end ? sumChecks(await openItemsByMonth(c.env.DB, a.orgId, since, end)) : emptyChecks();
  if (openItems(open) && !confirm) throw new HttpError(409, 'There are open items in this year. Look at them, or confirm to close it anyway.', { code: 'OPEN_ITEMS', openItems: open });
  const profit = await profitBetween(c.env.DB, a.orgId, start, end);
  const t = now();
  const record = c.env.DB
    .prepare('INSERT INTO fin_year_closes (id, org_id, fy_start, fy_end, profit_cents, note, closed_by, closed_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(newId(), a.orgId, start, end, profit, note ?? '', a.userId, t);
  // The lock date never moves back when a year closes: a later month may already be closed.
  const next = a.org.lock_date && a.org.lock_date > end ? a.org.lock_date : end;
  if (next === a.org.lock_date) {
    await c.env.DB.batch([
      record,
      c.env.DB
        .prepare("INSERT INTO fin_period_events (id, org_id, action, period, lock_before, lock_after, reason, open_items_json, actor_id, created_at) VALUES (?, ?, 'year_closed', ?, ?, ?, ?, ?, ?, ?)")
        .bind(newId(), a.orgId, start, a.org.lock_date, next, note ?? '', JSON.stringify(open), a.userId, t),
      auditStmt(c.env.DB, { orgId: a.orgId, actorId: a.userId, action: 'period.year_closed', targetType: 'org', targetId: a.orgId, after: { year: start, profitCents: profit }, ip: clientIp(c) }),
    ]);
  } else {
    await moveLock(c, a, next, { action: 'year_closed', period: start, reason: note, openItems: open }, [record]);
  }
  return c.json({ ok: true, lockDate: next, profitCents: profit });
});

periodRoutes.post('/orgs/:org/years/:start/reopen', async (c) => {
  const a = await requireOrg(c);
  requirePerm(a, 'accounting', 'lock', 'You cannot close or reopen periods');
  const start = c.req.param('start');
  const { reason } = await body(c, z.object({ reason: z.string().trim().min(10, 'Say why the year is reopened (at least 10 characters)').max(1000) }));
  const years = await closedYears(c.env.DB, a.orgId);
  const refusal = reopenYearRefusal(start, years.map((y) => ({ start: y.fy_start })));
  if (refusal) throw new HttpError(409, refusal);
  // Reopening the year reopens its last month (and every later month); earlier months stay closed until reopened.
  const lastMonth = addMonths(start, 11).slice(0, 7);
  const t = now();
  const mark = c.env.DB.prepare('UPDATE fin_year_closes SET reopened_by = ?, reopened_at = ?, reopen_reason = ? WHERE org_id = ? AND fy_start = ? AND reopened_at IS NULL').bind(a.userId, t, reason, a.orgId, start);
  const next = lockAfterReopen(lastMonth);
  if (a.org.lock_date && a.org.lock_date > next) {
    await moveLock(c, a, next, { action: 'year_reopened', period: start, reason }, [mark]);
  } else {
    await c.env.DB.batch([
      mark,
      c.env.DB
        .prepare("INSERT INTO fin_period_events (id, org_id, action, period, lock_before, lock_after, reason, open_items_json, actor_id, created_at) VALUES (?, ?, 'year_reopened', ?, ?, ?, ?, '{}', ?, ?)")
        .bind(newId(), a.orgId, start, a.org.lock_date, a.org.lock_date, reason, a.userId, t),
      auditStmt(c.env.DB, { orgId: a.orgId, actorId: a.userId, action: 'period.year_reopened', targetType: 'org', targetId: a.orgId, after: { year: start }, metadata: { reason }, ip: clientIp(c) }),
    ]);
  }
  return c.json({ ok: true, lockDate: a.org.lock_date && a.org.lock_date > next ? next : a.org.lock_date });
});
