// Budget versions and their approval (batch B2; src/shared/fin/budget-versions.ts has the rules,
// docs/finance/budget-versions.md the design). A version is a snapshot of a budget's working amounts; it is submitted,
// then approved or rejected by someone who neither made nor submitted it, and approving one supersedes the version
// approved before. A version can be restored into the working amounts and compared with another or with them.

import { Hono } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, body, clientIp, newId, notFound, now } from '../lib/util';
import { type AmountLine, type VersionAction, compareAmounts, versionRefusal } from '../../shared/fin/budget-versions';
import { type FinAccess, deny, membersWithPerm, requireOrg, requirePerm } from './access';
import { chartOf } from './ledger';
import { auditStmt, finNotify, runBatch } from './util';

export const budgetVersionRoutes = new Hono<AppEnv>();

interface VersionRow {
  id: string;
  budget_id: string;
  number: number;
  name: string;
  note: string;
  status: 'draft' | 'submitted' | 'approved' | 'rejected' | 'superseded';
  created_by: string | null;
  created_at: number;
  submitted_by: string | null;
  submitted_at: number | null;
  decided_by: string | null;
  decided_at: number | null;
  decision_note: string;
}

async function loadBudget(db: D1Database, a: FinAccess, id: string) {
  const b = await db.prepare('SELECT id, name, archived_at FROM fin_budgets WHERE id = ? AND org_id = ?').bind(id, a.orgId).first<{ id: string; name: string; archived_at: number | null }>();
  if (!b) throw notFound('Budget');
  return b;
}

async function loadVersion(db: D1Database, a: FinAccess, budgetId: string, vid: string) {
  const v = await db.prepare('SELECT * FROM fin_budget_versions WHERE id = ? AND budget_id = ? AND org_id = ?').bind(vid, budgetId, a.orgId).first<VersionRow>();
  if (!v) throw notFound('Version');
  return v;
}

async function workingLines(db: D1Database, a: FinAccess, budgetId: string): Promise<AmountLine[]> {
  const r = await db.prepare('SELECT account_id, month, amount FROM fin_budget_lines WHERE budget_id = ? AND org_id = ?').bind(budgetId, a.orgId).all<{ account_id: string; month: string; amount: number }>();
  return r.results.map((l) => ({ accountId: l.account_id, month: l.month, amount: l.amount }));
}

export async function versionLines(db: D1Database, orgId: string, versionId: string): Promise<AmountLine[]> {
  const r = await db.prepare('SELECT account_id, month, amount FROM fin_budget_version_lines WHERE version_id = ? AND org_id = ?').bind(versionId, orgId).all<{ account_id: string; month: string; amount: number }>();
  return r.results.map((l) => ({ accountId: l.account_id, month: l.month, amount: l.amount }));
}

/** Income and expense totals of a set of amounts, from the chart. */
function totals(lines: AmountLine[], type: (id: string) => string | undefined) {
  let income = 0;
  let expenses = 0;
  for (const l of lines) {
    const t = type(l.accountId);
    if (t === 'revenue') income += l.amount;
    else if (t === 'expense') expenses += l.amount;
  }
  return { income, expenses, net: income - expenses };
}

budgetVersionRoutes.get('/orgs/:org/budgets/:id/versions', async (c) => {
  const a = await requireOrg(c);
  requirePerm(a, 'budgets', 'view', 'You cannot see budgets');
  const db = c.env.DB;
  const b = await loadBudget(db, a, c.req.param('id'));
  const [rows, chart, lines] = await Promise.all([
    db
      .prepare(
        `SELECT v.*, uc.name AS created_by_name, us.name AS submitted_by_name, ud.name AS decided_by_name FROM fin_budget_versions v
           LEFT JOIN users uc ON uc.id = v.created_by LEFT JOIN users us ON us.id = v.submitted_by LEFT JOIN users ud ON ud.id = v.decided_by
          WHERE v.org_id = ? AND v.budget_id = ? ORDER BY v.number DESC`,
      )
      .bind(a.orgId, b.id)
      .all<VersionRow & { created_by_name: string | null; submitted_by_name: string | null; decided_by_name: string | null }>(),
    chartOf(db, a),
    db
      .prepare('SELECT l.version_id, l.account_id, l.amount FROM fin_budget_version_lines l JOIN fin_budget_versions v ON v.id = l.version_id AND v.org_id = l.org_id WHERE l.org_id = ? AND v.budget_id = ?')
      .bind(a.orgId, b.id)
      .all<{ version_id: string; account_id: string; amount: number }>(),
  ]);
  const type = (id: string) => chart.accounts.get(id)?.type;
  const byVersion = new Map<string, AmountLine[]>();
  for (const l of lines.results) byVersion.set(l.version_id, [...(byVersion.get(l.version_id) ?? []), { accountId: l.account_id, month: '', amount: l.amount }]);
  const manage = a.perms.budgets.manage;
  const state = (v: VersionRow) => ({ status: v.status, createdBy: v.created_by, submittedBy: v.submitted_by });
  const can = (act: VersionAction, v: VersionRow) => manage && !versionRefusal(act, state(v), a.userId);
  return c.json({
    budgetId: b.id,
    canManage: manage && !b.archived_at,
    working: totals(await workingLines(db, a, b.id), type),
    versions: rows.results.map((v) => ({
      id: v.id,
      number: v.number,
      name: v.name,
      note: v.note,
      status: v.status,
      createdBy: v.created_by_name,
      createdAt: v.created_at,
      submittedBy: v.submitted_by_name,
      submittedAt: v.submitted_at,
      decidedBy: v.decided_by_name,
      decidedAt: v.decided_at,
      decisionNote: v.decision_note,
      ...totals(byVersion.get(v.id) ?? [], type),
      can: {
        submit: can('submit', v),
        withdraw: can('withdraw', v),
        approve: can('approve', v),
        reject: can('reject', v),
        delete: can('delete', v),
        restore: manage && !b.archived_at,
      },
      // why the person may not approve, when that is the only thing in the way
      approveRefusal: manage && v.status === 'submitted' ? versionRefusal('approve', state(v), a.userId) : null,
    })),
  });
});

/** Save the working amounts as a new draft version. */
budgetVersionRoutes.post('/orgs/:org/budgets/:id/versions', async (c) => {
  const a = await requireOrg(c);
  requirePerm(a, 'budgets', 'manage', 'You cannot change budgets');
  const input = await body(c, z.object({ name: z.string().trim().min(1, 'Name the version').max(120), note: z.string().trim().max(1000).default('') }));
  const db = c.env.DB;
  const b = await loadBudget(db, a, c.req.param('id'));
  if (b.archived_at) throw new HttpError(409, 'This budget is archived');
  const lines = await workingLines(db, a, b.id);
  if (!lines.length) throw new HttpError(409, 'Enter and save some amounts first: a version is a copy of them.');
  const vid = newId();
  const t = now();
  await runBatch(db, [
    db
      .prepare(
        `INSERT INTO fin_budget_versions (id, org_id, budget_id, number, name, note, status, created_by, created_at)
         VALUES (?, ?, ?, (SELECT COALESCE(MAX(number), 0) + 1 FROM fin_budget_versions WHERE budget_id = ? AND org_id = ?), ?, ?, 'draft', ?, ?)`,
      )
      .bind(vid, a.orgId, b.id, b.id, a.orgId, input.name, input.note, a.userId, t),
    // copied inside the database, so the version holds exactly what was saved at this moment
    db
      .prepare('INSERT INTO fin_budget_version_lines (org_id, version_id, account_id, month, amount) SELECT org_id, ?, account_id, month, amount FROM fin_budget_lines WHERE budget_id = ? AND org_id = ?')
      .bind(vid, b.id, a.orgId),
    auditStmt(db, { orgId: a.orgId, actorId: a.userId, action: 'budget.version_saved', targetType: 'budget', targetId: b.id, after: { versionId: vid, name: input.name, lines: lines.length }, ip: clientIp(c) }),
  ]);
  return c.json({ id: vid }, 201);
});

budgetVersionRoutes.get('/orgs/:org/budgets/:id/versions/:vid', async (c) => {
  const a = await requireOrg(c);
  requirePerm(a, 'budgets', 'view', 'You cannot see budgets');
  const db = c.env.DB;
  const b = await loadBudget(db, a, c.req.param('id'));
  const v = await loadVersion(db, a, b.id, c.req.param('vid'));
  return c.json({ id: v.id, number: v.number, name: v.name, status: v.status, lines: await versionLines(db, a.orgId, v.id) });
});

const ACTIONS = ['submit', 'withdraw', 'approve', 'reject'] as const;

budgetVersionRoutes.post('/orgs/:org/budgets/:id/versions/:vid/:action{submit|withdraw|approve|reject}', async (c) => {
  const a = await requireOrg(c);
  requirePerm(a, 'budgets', 'manage', 'You cannot change budgets');
  const action = c.req.param('action') as (typeof ACTIONS)[number];
  const { note } = await body(c, z.object({ note: z.string().trim().max(1000).default('') }));
  const db = c.env.DB;
  const b = await loadBudget(db, a, c.req.param('id'));
  const v = await loadVersion(db, a, b.id, c.req.param('vid'));
  const refusal = versionRefusal(action, { status: v.status, createdBy: v.created_by, submittedBy: v.submitted_by }, a.userId);
  if (refusal) {
    if (action === 'approve' || action === 'reject' ? refusal.startsWith('You made') : refusal.startsWith('Only the person')) deny(refusal);
    throw new HttpError(409, refusal);
  }
  if (action === 'reject' && note.length < 5) throw new HttpError(400, 'Say why it is rejected (at least 5 characters)');
  const t = now();
  const from = v.status;
  const stmts: D1PreparedStatement[] = [];
  if (action === 'submit') {
    stmts.push(db.prepare("UPDATE fin_budget_versions SET status = 'submitted', submitted_by = ?, submitted_at = ? WHERE id = ? AND org_id = ? AND status = 'draft'").bind(a.userId, t, v.id, a.orgId));
  } else if (action === 'withdraw') {
    stmts.push(db.prepare("UPDATE fin_budget_versions SET status = 'draft', submitted_by = NULL, submitted_at = NULL WHERE id = ? AND org_id = ? AND status = 'submitted'").bind(v.id, a.orgId));
  } else if (action === 'approve') {
    stmts.push(
      db.prepare("UPDATE fin_budget_versions SET status = 'superseded' WHERE budget_id = ? AND org_id = ? AND status = 'approved' AND id <> ?").bind(b.id, a.orgId, v.id),
      db.prepare("UPDATE fin_budget_versions SET status = 'approved', decided_by = ?, decided_at = ?, decision_note = ? WHERE id = ? AND org_id = ? AND status = 'submitted'").bind(a.userId, t, note, v.id, a.orgId),
    );
  } else {
    stmts.push(db.prepare("UPDATE fin_budget_versions SET status = 'rejected', decided_by = ?, decided_at = ?, decision_note = ? WHERE id = ? AND org_id = ? AND status = 'submitted'").bind(a.userId, t, note, v.id, a.orgId));
  }
  stmts.push(auditStmt(db, { orgId: a.orgId, actorId: a.userId, action: `budget.version_${action === 'submit' ? 'submitted' : action === 'withdraw' ? 'withdrawn' : action === 'approve' ? 'approved' : 'rejected'}`, targetType: 'budget', targetId: b.id, before: { versionId: v.id, status: from }, metadata: note ? { note } : undefined, ip: clientIp(c) }));
  const res = await runBatch(db, stmts);
  const changed = res?.[action === 'approve' ? 1 : 0]?.meta.changes;
  if (!changed) throw new HttpError(409, 'The version changed while you were working. Reload and try again.');
  const link = `/o/${a.orgId}/budgets/${b.id}`;
  if (action === 'submit') {
    const approvers = (await membersWithPerm(db, a, 'budgets', 'manage')).filter((u) => u !== a.userId && u !== v.created_by);
    if (approvers.length) await finNotify(c.env, { orgId: a.orgId, orgName: a.org.name, userIds: approvers, type: 'approval', title: `${a.userName} submitted ${b.name}, version ${v.number}, for approval`, link, actorId: a.userId, dedupeKey: `budget-version-submit:${v.id}:${t}` }, (p) => c.executionCtx.waitUntil(p));
  } else if ((action === 'approve' || action === 'reject') && v.submitted_by) {
    await finNotify(c.env, { orgId: a.orgId, orgName: a.org.name, userIds: [v.submitted_by], type: 'approved', title: `${b.name}, version ${v.number}, was ${action === 'approve' ? 'approved' : 'rejected'} by ${a.userName}`, body: note || undefined, link, actorId: a.userId, dedupeKey: `budget-version-${action}:${v.id}` }, (p) => c.executionCtx.waitUntil(p));
  }
  return c.json({ ok: true });
});

/** Copy a version's amounts back into the working budget (replacing them). */
budgetVersionRoutes.post('/orgs/:org/budgets/:id/versions/:vid/restore', async (c) => {
  const a = await requireOrg(c);
  requirePerm(a, 'budgets', 'manage', 'You cannot change budgets');
  const db = c.env.DB;
  const b = await loadBudget(db, a, c.req.param('id'));
  if (b.archived_at) throw new HttpError(409, 'This budget is archived');
  const v = await loadVersion(db, a, b.id, c.req.param('vid'));
  await runBatch(db, [
    db.prepare('DELETE FROM fin_budget_lines WHERE budget_id = ? AND org_id = ?').bind(b.id, a.orgId),
    db.prepare('INSERT INTO fin_budget_lines (org_id, budget_id, account_id, month, amount) SELECT org_id, ?, account_id, month, amount FROM fin_budget_version_lines WHERE version_id = ? AND org_id = ?').bind(b.id, v.id, a.orgId),
    db.prepare('UPDATE fin_budgets SET updated_at = ? WHERE id = ? AND org_id = ?').bind(now(), b.id, a.orgId),
    auditStmt(db, { orgId: a.orgId, actorId: a.userId, action: 'budget.version_restored', targetType: 'budget', targetId: b.id, after: { versionId: v.id, number: v.number }, ip: clientIp(c) }),
  ]);
  return c.json({ ok: true });
});

budgetVersionRoutes.delete('/orgs/:org/budgets/:id/versions/:vid', async (c) => {
  const a = await requireOrg(c);
  requirePerm(a, 'budgets', 'manage', 'You cannot change budgets');
  const db = c.env.DB;
  const b = await loadBudget(db, a, c.req.param('id'));
  const v = await loadVersion(db, a, b.id, c.req.param('vid'));
  const refusal = versionRefusal('delete', { status: v.status, createdBy: v.created_by, submittedBy: v.submitted_by }, a.userId);
  if (refusal) throw new HttpError(409, refusal);
  await runBatch(db, [
    db.prepare("DELETE FROM fin_budget_versions WHERE id = ? AND org_id = ? AND status IN ('draft', 'rejected')").bind(v.id, a.orgId),
    auditStmt(db, { orgId: a.orgId, actorId: a.userId, action: 'budget.version_deleted', targetType: 'budget', targetId: b.id, before: { versionId: v.id, number: v.number, name: v.name }, ip: clientIp(c) }),
  ]);
  return c.json({ ok: true });
});

/** Each account's total in two of: the working amounts ("working") and any version; b minus a is the change. */
budgetVersionRoutes.get('/orgs/:org/budgets/:id/compare', async (c) => {
  const a = await requireOrg(c);
  requirePerm(a, 'budgets', 'view', 'You cannot see budgets');
  const db = c.env.DB;
  const b = await loadBudget(db, a, c.req.param('id'));
  const pick = async (ref: string | undefined) => {
    if (!ref || ref === 'working') return { label: 'Working budget', lines: await workingLines(db, a, b.id) };
    const v = await loadVersion(db, a, b.id, ref);
    return { label: `Version ${v.number}: ${v.name}`, lines: await versionLines(db, a.orgId, v.id) };
  };
  const [x, y] = await Promise.all([pick(c.req.query('a')), pick(c.req.query('b'))]);
  const chart = await chartOf(db, a);
  const rows = compareAmounts(x.lines, y.lines)
    .map((r) => ({ ...r, account: chart.accounts.get(r.accountId) }))
    .filter((r) => r.account)
    .sort((p, q) => (p.account!.type === q.account!.type ? p.account!.position - q.account!.position || p.account!.code.localeCompare(q.account!.code) : p.account!.type === 'revenue' ? -1 : 1))
    .map((r) => ({ accountId: r.accountId, code: r.account!.code, name: r.account!.name, type: r.account!.type, a: r.a, b: r.b, change: r.change }));
  const type = (id: string) => chart.accounts.get(id)?.type;
  return c.json({ a: { label: x.label, ...totals(x.lines, type) }, b: { label: y.label, ...totals(y.lines, type) }, rows });
});
