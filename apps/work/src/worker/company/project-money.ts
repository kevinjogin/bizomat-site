// Project budgets and milestone billing (batch B2; docs/projects/budgets-and-billing.md; migration 0066).
//
// A Project Management project that is tracked in Finance (co_project_links, links.ts) gets:
//
//   Budget versions   lines by Finance expense account, drafted and submitted by someone with Finance's budgets right
//                     and edit access to the project, then approved or rejected by someone with the same right who
//                     neither made, last changed nor submitted it. Approving supersedes the version approved before
//                     and sets co_project_links.budget. The approved lines are compared with the costs posted in
//                     Finance to the project's tracking, account by account; costs on accounts without a line show as
//                     not budgeted.
//   Milestone billing a schedule of amounts, each tied to one of the board's milestones. A line becomes one draft
//                     invoice in Finance through Finance's own createDoc, with the project's tracking on the line, once:
//                     the line is claimed before the invoice is made, and only a voided or deleted invoice frees it.
//                     A line whose milestone is not done is invoiced only with a reason, which is kept. Finance's own
//                     approval posts the invoice; nothing here posts to the ledger.
//
//   GET    /projects/:board/money
//   POST   /projects/:board/budgets                 {note, lines, copyFrom?}
//   PUT    /projects/:board/budgets/:id             {note, lines}           (draft only)
//   DELETE /projects/:board/budgets/:id                                     (draft only)
//   POST   /projects/:board/budgets/:id/submit | approve | reject {note}
//   PUT    /projects/:board/billing/settings        {contactId, accountId, contractValue}
//   POST   /projects/:board/billing                 {itemId, description, amount}
//   PATCH  /projects/:board/billing/:id             {itemId?, description?, amount?}  (not invoiced)
//   DELETE /projects/:board/billing/:id                                     (not invoiced)
//   POST   /projects/:board/billing/:id/invoice     {earlyReason?}
//
// Every statement on the company's tables names company_id; Finance's tables are read by org_id and written only by
// createDoc.

import { Hono } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, body, clientIp, newId, notFound, now, parseJson } from '../lib/util';
import { rateLimit } from '../auth/rate-limit';
import { hasPerm, type FinAccess } from '../fin/access';
import { createDoc } from '../fin/docs';
import { todayIn } from '../../shared/fin/dates';
import { requireProject } from '../services/access';
import { loadColumns } from '../services/mappers';
import { dateColumns, milestoneDate } from '../routes/project';
import { coAuditStmt } from './access';
import { companyOf, maybeFin } from './links';

export const projectMoneyRoutes = new Hono<AppEnv>();

const MAX_LINES = 100;
const MAX_AMOUNT = 1e13;
const CLAIM_STALE_MS = 2 * 60_000;

interface LinkRow {
  fin_tracking_id: string;
  budget: number | null;
  bill_contact_id: string | null;
  bill_account_id: string | null;
  contract_value: number | null;
}
interface BudgetRow {
  id: string;
  version: number;
  status: 'draft' | 'submitted' | 'approved' | 'rejected' | 'superseded';
  note: string;
  total: number;
  created_by: string | null;
  created_at: number;
  updated_by: string | null;
  updated_at: number;
  submitted_by: string | null;
  submitted_at: number | null;
  decided_by: string | null;
  decided_at: number | null;
  decision_note: string;
}
interface BillingRow {
  id: string;
  line_no: number;
  item_id: string;
  description: string;
  amount: number;
  invoicing_at: number | null;
  fin_doc_id: string | null;
  invoiced_by: string | null;
  invoiced_at: number | null;
  early_reason: string;
}

/** The project, its company, the person's Finance access and the project's Finance link. */
async function context(c: any, need: 'view' | 'edit') {
  const db = c.env.DB as D1Database;
  const user = c.get('user');
  const auth = await requireProject(db, c.req.param('board'), user.id, need);
  const company = await companyOf(db, 'tasks', auth.board.workspace_id);
  if (!company) throw new HttpError(400, 'This project is not in a company’s Project Management');
  const fa = await maybeFin(db, company.tools.finance, user);
  const link = await db.prepare('SELECT fin_tracking_id, budget, bill_contact_id, bill_account_id, contract_value FROM co_project_links WHERE company_id = ? AND pm_board_id = ?').bind(company.id, auth.board.id).first<LinkRow>();
  return { db, user, board: auth.board, caps: auth.caps, company, fa, link };
}

type Ctx = Awaited<ReturnType<typeof context>>;

function needLink(x: Ctx): { fa: FinAccess; link: LinkRow } {
  if (!x.company.tools.finance) throw new HttpError(400, 'The company does not run Finance');
  if (!x.fa) throw new HttpError(403, 'You have no access to the company’s Finance');
  if (!x.link) throw new HttpError(409, 'Track this project in Finance first');
  return { fa: x.fa, link: x.link };
}

function canManageBudgets(x: Ctx) {
  return !!x.fa && hasPerm(x.fa, 'budgets', 'manage');
}
function canBill(x: Ctx) {
  return !!x.fa && x.fa.perms.sales.create && x.fa.org.kind === 'business';
}

async function accountsOf(db: D1Database, orgId: string, type: 'expense' | 'revenue') {
  return (await db.prepare('SELECT id, code, name, tax_code_id FROM fin_accounts WHERE org_id = ? AND type = ? AND archived_at IS NULL ORDER BY code, name').bind(orgId, type).all<{ id: string; code: string; name: string; tax_code_id: string | null }>()).results;
}

async function names(db: D1Database, ids: (string | null)[]) {
  const list = [...new Set(ids.filter((v): v is string => !!v))];
  if (!list.length) return new Map<string, string>();
  const rows = await db.prepare(`SELECT id, name FROM users WHERE id IN (${list.map(() => '?').join(',')})`).bind(...list).all<{ id: string; name: string }>();
  return new Map(rows.results.map((r) => [r.id, r.name]));
}

/** The board's milestones with their dates and whether they are done. */
async function milestones(db: D1Database, board: { id: string; settings_json: string }) {
  const cols = dateColumns(await loadColumns(db, board.id), board.settings_json);
  const rows = await db
    .prepare('SELECT i.id, i.name, i.task_key, i.values_json, i.completed_at FROM task_schedules s JOIN items i ON i.id = s.item_id WHERE s.board_id = ? AND s.milestone = 1 AND i.board_id = s.board_id AND i.archived_at IS NULL LIMIT 500')
    .bind(board.id)
    .all<{ id: string; name: string; task_key: string | null; values_json: string; completed_at: number | null }>();
  return rows.results
    .map((r) => ({ itemId: r.id, key: r.task_key, name: r.name, date: milestoneDate(parseJson(r.values_json, {}), cols), done: r.completed_at != null }))
    .sort((a, b) => (a.date ?? '9999').localeCompare(b.date ?? '9999') || a.name.localeCompare(b.name));
}

/** Costs posted in Finance to the project's tracking, by expense account (positive is a cost). */
async function actualsByAccount(db: D1Database, orgId: string, trackingId: string) {
  const rows = await db
    .prepare(
      `SELECT l.account_id, SUM(l.debit - l.credit) AS amount FROM fin_journal_lines l JOIN fin_journals j ON j.id = l.journal_id AND j.org_id = l.org_id JOIN fin_accounts a ON a.id = l.account_id AND a.org_id = l.org_id
       WHERE l.org_id = ? AND l.project_id = ? AND j.status = 'posted' AND a.type = 'expense' GROUP BY l.account_id`,
    )
    .bind(orgId, trackingId)
    .all<{ account_id: string; amount: number }>();
  return new Map(rows.results.map((r) => [r.account_id, r.amount]));
}

async function budgetRows(db: D1Database, companyId: string, boardId: string) {
  return (await db.prepare('SELECT * FROM co_project_budgets WHERE company_id = ? AND pm_board_id = ? ORDER BY version DESC LIMIT 50').bind(companyId, boardId).all<BudgetRow>()).results;
}

async function linesOf(db: D1Database, companyId: string, budgetIds: string[]) {
  if (!budgetIds.length) return new Map<string, { accountId: string; description: string; amount: number }[]>();
  const rows = await db
    .prepare(`SELECT budget_id, account_id, description, amount FROM co_project_budget_lines WHERE company_id = ? AND budget_id IN (${budgetIds.map(() => '?').join(',')}) ORDER BY line_no`)
    .bind(companyId, ...budgetIds)
    .all<{ budget_id: string; account_id: string; description: string; amount: number }>();
  const out = new Map<string, { accountId: string; description: string; amount: number }[]>();
  for (const r of rows.results) {
    const list = out.get(r.budget_id) ?? [];
    list.push({ accountId: r.account_id, description: r.description, amount: r.amount });
    out.set(r.budget_id, list);
  }
  return out;
}

const DEAD_DOC = "(status = 'void' OR deleted_at IS NOT NULL)";

// ------------------------------------------------------------------ the page

projectMoneyRoutes.get('/projects/:board/money', async (c) => {
  const x = await context(c, 'view');
  const { db, company, fa, link, board } = x;
  const base = {
    company: { id: company.id, name: company.name },
    project: { id: board.id, name: board.name, url: `/tasks/w/${board.workspace_id}/boards/${board.id}` },
    finance: !!company.tools.finance,
    access: !!fa,
    tracked: !!link,
    canTrack: !!fa && hasPerm(fa, 'accounting', 'manage'),
    currency: fa?.org.currency ?? null,
  };
  if (!fa || !link) return c.json({ ...base, budget: null, billing: null });
  const editsProject = x.caps.level === 'edit' || x.caps.level === 'manage';

  // Budget
  let budget: unknown = null;
  if (hasPerm(fa, 'budgets', 'view')) {
    const versions = await budgetRows(db, company.id, board.id);
    const lines = await linesOf(db, company.id, versions.map((v) => v.id));
    const seesActuals = hasPerm(fa, 'reports', 'view');
    const actual = seesActuals ? await actualsByAccount(db, fa.orgId, link.fin_tracking_id) : new Map<string, number>();
    const expense = await accountsOf(db, fa.orgId, 'expense');
    const acc = new Map(expense.map((a) => [a.id, a]));
    const who = await names(db, versions.flatMap((v) => [v.created_by, v.updated_by, v.submitted_by, v.decided_by]));
    const approved = versions.find((v) => v.status === 'approved') ?? null;
    let comparison: unknown = null;
    if (approved) {
      const ls = lines.get(approved.id) ?? [];
      const rows = ls.map((l) => {
        const a = acc.get(l.accountId);
        const spent = seesActuals ? (actual.get(l.accountId) ?? 0) : null;
        return { accountId: l.accountId, code: a?.code ?? '', name: a?.name ?? 'Archived account', description: l.description, budget: l.amount, actual: spent, remaining: spent === null ? null : l.amount - spent };
      });
      const inBudget = new Set(ls.map((l) => l.accountId));
      const unbudgeted = seesActuals
        ? [...actual.entries()].filter(([id, amt]) => !inBudget.has(id) && amt !== 0).map(([id, amt]) => ({ accountId: id, code: acc.get(id)?.code ?? '', name: acc.get(id)?.name ?? 'Account', actual: amt }))
        : [];
      const spent = seesActuals ? [...actual.values()].reduce((s, v) => s + v, 0) : null;
      comparison = { version: approved.version, total: approved.total, actual: spent, remaining: spent === null ? null : approved.total - spent, lines: rows, unbudgeted };
    }
    const manage = canManageBudgets(x);
    budget = {
      seesActuals,
      canDraft: manage && editsProject,
      canDecide: manage,
      me: x.user.id,
      accounts: expense.map((a) => ({ id: a.id, code: a.code, name: a.name })),
      comparison,
      costsWithoutBudget: !approved && seesActuals ? [...actual.values()].reduce((s, v) => s + v, 0) : null,
      versions: versions.map((v) => ({
        id: v.id,
        version: v.version,
        status: v.status,
        note: v.note,
        total: v.total,
        createdBy: v.created_by ? (who.get(v.created_by) ?? null) : null,
        createdById: v.created_by,
        updatedById: v.updated_by,
        submittedById: v.submitted_by,
        createdAt: v.created_at,
        submittedBy: v.submitted_by ? (who.get(v.submitted_by) ?? null) : null,
        submittedAt: v.submitted_at,
        decidedBy: v.decided_by ? (who.get(v.decided_by) ?? null) : null,
        decidedAt: v.decided_at,
        decisionNote: v.decision_note,
        lines: (lines.get(v.id) ?? []).map((l) => ({ ...l, code: acc.get(l.accountId)?.code ?? '', name: acc.get(l.accountId)?.name ?? 'Archived account' })),
      })),
    };
  }

  // Billing
  let billing: unknown = null;
  if (hasPerm(fa, 'sales', 'view')) {
    const ms = await milestones(db, board);
    const byItem = new Map(ms.map((m) => [m.itemId, m]));
    const rows = (await db.prepare('SELECT * FROM co_project_billing WHERE company_id = ? AND pm_board_id = ? ORDER BY line_no').bind(company.id, board.id).all<BillingRow>()).results;
    const docIds = rows.map((r) => r.fin_doc_id).filter((v): v is string => !!v);
    const docs = docIds.length
      ? new Map((await db.prepare(`SELECT id, number, status, total, deleted_at FROM fin_docs WHERE org_id = ? AND id IN (${docIds.map(() => '?').join(',')})`).bind(fa.orgId, ...docIds).all<{ id: string; number: string; status: string; total: number; deleted_at: number | null }>()).results.map((d) => [d.id, d]))
      : new Map();
    const customers = (await db.prepare("SELECT id, name FROM fin_contacts WHERE org_id = ? AND kind IN ('customer', 'both') AND archived_at IS NULL ORDER BY name COLLATE NOCASE LIMIT 500").bind(fa.orgId).all<{ id: string; name: string }>()).results;
    const revenue = await accountsOf(db, fa.orgId, 'revenue');
    // The customer of the deal the project was started from, when it is linked to a Finance contact.
    const suggested = link.bill_contact_id
      ? null
      : await db
          .prepare('SELECT cl.fin_contact_id FROM co_deal_links dl JOIN crm_deals d ON d.id = dl.crm_deal_id JOIN co_customer_links cl ON cl.company_id = dl.company_id AND cl.crm_company_id = d.company_id WHERE dl.company_id = ? AND dl.pm_board_id = ? LIMIT 1')
          .bind(company.id, board.id)
          .first<{ fin_contact_id: string }>();
    const who = await names(db, rows.map((r) => r.invoiced_by));
    let scheduled = 0;
    let invoiced = 0;
    let approvedTotal = 0;
    let ready = 0;
    const lines = rows.map((r) => {
      const m = byItem.get(r.item_id) ?? null;
      const d = r.fin_doc_id ? docs.get(r.fin_doc_id) : undefined;
      const live = d && d.status !== 'void' && d.deleted_at == null;
      scheduled += r.amount;
      if (live) invoiced += r.amount;
      if (live && ['approved', 'part_paid', 'paid'].includes(d.status)) approvedTotal += r.amount;
      const state = live ? 'invoiced' : m?.done ? 'ready' : m ? 'waiting' : 'no_milestone';
      if (state === 'ready') ready += r.amount;
      return {
        id: r.id,
        lineNo: r.line_no,
        itemId: r.item_id,
        milestone: m ? { name: m.name, key: m.key, date: m.date, done: m.done } : null,
        description: r.description,
        amount: r.amount,
        state,
        earlyReason: r.early_reason,
        invoice: live ? { id: d.id, number: d.number, status: d.status, total: d.total, url: `/finance/o/${fa.orgId}/invoices/${d.id}` } : null,
        invoicedBy: live && r.invoiced_by ? (who.get(r.invoiced_by) ?? null) : null,
        invoicedAt: live ? r.invoiced_at : null,
        previousInvoiceVoided: !!r.fin_doc_id && !live,
      };
    });
    billing = {
      canEdit: canBill(x) && editsProject,
      business: fa.org.kind === 'business',
      contactId: link.bill_contact_id,
      suggestedContactId: suggested?.fin_contact_id ?? null,
      accountId: link.bill_account_id,
      contractValue: link.contract_value,
      customers,
      revenueAccounts: revenue.map((a) => ({ id: a.id, code: a.code, name: a.name })),
      milestones: ms,
      lines,
      totals: { scheduled, invoiced, approved: approvedTotal, ready, toInvoice: scheduled - invoiced, unscheduled: link.contract_value == null ? null : link.contract_value - scheduled },
    };
  }
  return c.json({ ...base, budget, billing });
});

// ------------------------------------------------------------------ budget versions

const lineSchema = z.object({ accountId: z.string().min(1).max(64), description: z.string().max(300).optional().default(''), amount: z.number().int().min(0).max(MAX_AMOUNT) });
const versionSchema = z.object({ note: z.string().max(1000).optional().default(''), lines: z.array(lineSchema).max(MAX_LINES), copyFrom: z.string().max(64).optional() });

async function checkLines(db: D1Database, orgId: string, lines: z.infer<typeof lineSchema>[]) {
  const seen = new Set<string>();
  for (const l of lines) {
    if (seen.has(l.accountId)) throw new HttpError(400, 'Each account appears once in a budget: add the amounts together');
    seen.add(l.accountId);
  }
  if (!lines.length) return;
  const ok = await db.prepare(`SELECT id FROM fin_accounts WHERE org_id = ? AND type = 'expense' AND archived_at IS NULL AND id IN (${lines.map(() => '?').join(',')})`).bind(orgId, ...lines.map((l) => l.accountId)).all<{ id: string }>();
  if (ok.results.length !== seen.size) throw new HttpError(400, 'Every line needs one of Finance’s expense accounts');
}

function lineStmts(db: D1Database, companyId: string, budgetId: string, lines: z.infer<typeof lineSchema>[]) {
  return lines.map((l, i) => db.prepare('INSERT INTO co_project_budget_lines (id, company_id, budget_id, line_no, account_id, description, amount) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(newId(), companyId, budgetId, i + 1, l.accountId, l.description.trim(), l.amount));
}

async function budgetFor(x: Ctx, id: string) {
  const row = await x.db.prepare('SELECT * FROM co_project_budgets WHERE id = ? AND company_id = ? AND pm_board_id = ?').bind(id, x.company.id, x.board.id).first<BudgetRow>();
  if (!row) throw notFound('Budget version');
  return row;
}

function requireDrafter(x: Ctx) {
  needLink(x);
  if (!canManageBudgets(x)) throw new HttpError(403, 'Your Finance role cannot manage budgets');
}

projectMoneyRoutes.post('/projects/:board/budgets', async (c) => {
  const x = await context(c, 'edit');
  requireDrafter(x);
  const { fa } = needLink(x);
  await rateLimit(x.db, `co-link:${x.user.id}`, 60, 60_000);
  const input = await body(c, versionSchema);
  const open = await x.db.prepare("SELECT version FROM co_project_budgets WHERE company_id = ? AND pm_board_id = ? AND status IN ('draft', 'submitted') LIMIT 1").bind(x.company.id, x.board.id).first<{ version: number }>();
  if (open) throw new HttpError(409, `Version ${open.version} is still open: finish or withdraw it first`);
  let lines = input.lines;
  if (input.copyFrom) {
    const from = await budgetFor(x, input.copyFrom);
    lines = ((await linesOf(x.db, x.company.id, [from.id])).get(from.id) ?? []).map((l) => ({ ...l }));
  }
  await checkLines(x.db, fa.orgId, lines);
  const last = await x.db.prepare('SELECT MAX(version) AS v FROM co_project_budgets WHERE company_id = ? AND pm_board_id = ?').bind(x.company.id, x.board.id).first<{ v: number | null }>();
  const id = newId();
  const t = now();
  const total = lines.reduce((s, l) => s + l.amount, 0);
  const version = (last?.v ?? 0) + 1;
  await x.db.batch([
    x.db.prepare("INSERT INTO co_project_budgets (id, company_id, pm_board_id, version, status, note, total, created_by, created_at, updated_by, updated_at) VALUES (?, ?, ?, ?, 'draft', ?, ?, ?, ?, ?, ?)").bind(id, x.company.id, x.board.id, version, input.note.trim(), total, x.user.id, t, x.user.id, t),
    ...lineStmts(x.db, x.company.id, id, lines),
    coAuditStmt(x.db, { companyId: x.company.id, actorId: x.user.id, action: 'project.budget_drafted', targetType: 'board', targetId: x.board.id, metadata: { version, total }, ip: clientIp(c) }),
  ]);
  return c.json({ id, version, total }, 201);
});

projectMoneyRoutes.put('/projects/:board/budgets/:id', async (c) => {
  const x = await context(c, 'edit');
  requireDrafter(x);
  const { fa } = needLink(x);
  const row = await budgetFor(x, c.req.param('id'));
  if (row.status !== 'draft') throw new HttpError(409, 'Only a draft changes: make a new version instead');
  const input = await body(c, versionSchema.omit({ copyFrom: true }));
  await checkLines(x.db, fa.orgId, input.lines);
  const total = input.lines.reduce((s, l) => s + l.amount, 0);
  const res = await x.db.batch([
    x.db.prepare("UPDATE co_project_budgets SET note = ?, total = ?, updated_by = ?, updated_at = ? WHERE id = ? AND company_id = ? AND status = 'draft'").bind(input.note.trim(), total, x.user.id, now(), row.id, x.company.id),
    x.db.prepare("DELETE FROM co_project_budget_lines WHERE company_id = ? AND budget_id = ? AND EXISTS (SELECT 1 FROM co_project_budgets WHERE id = ? AND company_id = ? AND status = 'draft')").bind(x.company.id, row.id, row.id, x.company.id),
    ...lineStmts(x.db, x.company.id, row.id, input.lines),
  ]);
  if (!res[0].meta.changes) throw new HttpError(409, 'This version was submitted meanwhile');
  return c.json({ id: row.id, total });
});

projectMoneyRoutes.delete('/projects/:board/budgets/:id', async (c) => {
  const x = await context(c, 'edit');
  requireDrafter(x);
  const row = await budgetFor(x, c.req.param('id'));
  if (row.status !== 'draft') throw new HttpError(409, 'Only a draft can be withdrawn');
  await x.db.batch([
    x.db.prepare('DELETE FROM co_project_budget_lines WHERE company_id = ? AND budget_id = ?').bind(x.company.id, row.id),
    x.db.prepare("DELETE FROM co_project_budgets WHERE id = ? AND company_id = ? AND status = 'draft'").bind(row.id, x.company.id),
    coAuditStmt(x.db, { companyId: x.company.id, actorId: x.user.id, action: 'project.budget_withdrawn', targetType: 'board', targetId: x.board.id, metadata: { version: row.version }, ip: clientIp(c) }),
  ]);
  return c.json({ ok: true });
});

projectMoneyRoutes.post('/projects/:board/budgets/:id/submit', async (c) => {
  const x = await context(c, 'edit');
  requireDrafter(x);
  const row = await budgetFor(x, c.req.param('id'));
  if (row.status !== 'draft') throw new HttpError(409, 'Only a draft can be submitted');
  const n = await x.db.prepare('SELECT COUNT(*) AS n FROM co_project_budget_lines WHERE company_id = ? AND budget_id = ?').bind(x.company.id, row.id).first<{ n: number }>();
  if (!n?.n) throw new HttpError(400, 'Add at least one line before submitting');
  const t = now();
  const res = await x.db.batch([
    x.db.prepare("UPDATE co_project_budgets SET status = 'submitted', submitted_by = ?, submitted_at = ? WHERE id = ? AND company_id = ? AND status = 'draft'").bind(x.user.id, t, row.id, x.company.id),
    coAuditStmt(x.db, { companyId: x.company.id, actorId: x.user.id, action: 'project.budget_submitted', targetType: 'board', targetId: x.board.id, metadata: { version: row.version, total: row.total }, ip: clientIp(c) }),
  ]);
  if (!res[0].meta.changes) throw new HttpError(409, 'This version changed meanwhile');
  return c.json({ ok: true });
});

async function decide(c: any, outcome: 'approved' | 'rejected') {
  const x = await context(c, 'view');
  needLink(x);
  if (!canManageBudgets(x)) throw new HttpError(403, 'Your Finance role cannot approve budgets');
  const input = await body(c, z.object({ note: z.string().max(1000).optional().default('') }));
  const row = await budgetFor(x, c.req.param('id'));
  if (row.status !== 'submitted') throw new HttpError(409, 'Only a submitted version can be decided');
  if ([row.created_by, row.updated_by, row.submitted_by].includes(x.user.id)) throw new HttpError(403, 'Someone who neither made, changed nor submitted this version decides it');
  if (outcome === 'rejected' && !input.note.trim()) throw new HttpError(400, 'Say why the version is rejected');
  const t = now();
  const stmts: D1PreparedStatement[] = [
    x.db.prepare("UPDATE co_project_budgets SET status = ?, decided_by = ?, decided_at = ?, decision_note = ? WHERE id = ? AND company_id = ? AND status = 'submitted'").bind(outcome, x.user.id, t, input.note.trim(), row.id, x.company.id),
  ];
  if (outcome === 'approved') {
    stmts.push(
      x.db.prepare("UPDATE co_project_budgets SET status = 'superseded' WHERE company_id = ? AND pm_board_id = ? AND status = 'approved' AND id != ? AND EXISTS (SELECT 1 FROM co_project_budgets WHERE id = ? AND company_id = ? AND status = 'approved')").bind(x.company.id, x.board.id, row.id, row.id, x.company.id),
      x.db.prepare("UPDATE co_project_links SET budget = (SELECT total FROM co_project_budgets WHERE id = ? AND company_id = ? AND status = 'approved'), updated_at = ? WHERE company_id = ? AND pm_board_id = ? AND EXISTS (SELECT 1 FROM co_project_budgets WHERE id = ? AND company_id = ? AND status = 'approved')").bind(row.id, x.company.id, t, x.company.id, x.board.id, row.id, x.company.id),
    );
  }
  stmts.push(coAuditStmt(x.db, { companyId: x.company.id, actorId: x.user.id, action: `project.budget_${outcome}`, targetType: 'board', targetId: x.board.id, metadata: { version: row.version, total: row.total }, ip: clientIp(c) }));
  const res = await x.db.batch(stmts);
  if (!res[0].meta.changes) throw new HttpError(409, 'This version was decided meanwhile');
  return c.json({ ok: true, status: outcome });
}

projectMoneyRoutes.post('/projects/:board/budgets/:id/approve', (c) => decide(c, 'approved'));
projectMoneyRoutes.post('/projects/:board/budgets/:id/reject', (c) => decide(c, 'rejected'));

// ------------------------------------------------------------------ milestone billing

function requireBiller(x: Ctx) {
  const v = needLink(x);
  if (v.fa.org.kind !== 'business') throw new HttpError(400, 'Invoices exist only in a business Finance workspace');
  if (!v.fa.perms.sales.create) throw new HttpError(403, 'Your Finance role cannot create invoices');
  return v;
}

async function requireMilestone(x: Ctx, itemId: string) {
  const ok = await x.db.prepare('SELECT 1 AS ok FROM task_schedules s JOIN items i ON i.id = s.item_id WHERE s.item_id = ? AND s.board_id = ? AND s.milestone = 1 AND i.board_id = s.board_id AND i.archived_at IS NULL').bind(itemId, x.board.id).first();
  if (!ok) throw new HttpError(400, 'Choose one of this project’s milestones');
}

projectMoneyRoutes.put('/projects/:board/billing/settings', async (c) => {
  const x = await context(c, 'edit');
  const { fa } = requireBiller(x);
  const input = await body(c, z.object({ contactId: z.string().max(64).nullable(), accountId: z.string().max(64).nullable(), contractValue: z.number().int().min(0).max(MAX_AMOUNT).nullable() }));
  if (input.contactId) {
    const ok = await x.db.prepare("SELECT 1 AS ok FROM fin_contacts WHERE id = ? AND org_id = ? AND kind IN ('customer', 'both') AND archived_at IS NULL").bind(input.contactId, fa.orgId).first();
    if (!ok) throw new HttpError(400, 'Choose one of Finance’s customers');
  }
  if (input.accountId) {
    const ok = await x.db.prepare("SELECT 1 AS ok FROM fin_accounts WHERE id = ? AND org_id = ? AND type = 'revenue' AND archived_at IS NULL").bind(input.accountId, fa.orgId).first();
    if (!ok) throw new HttpError(400, 'Choose one of Finance’s revenue accounts');
  }
  await x.db.batch([
    x.db.prepare('UPDATE co_project_links SET bill_contact_id = ?, bill_account_id = ?, contract_value = ?, updated_at = ? WHERE company_id = ? AND pm_board_id = ?').bind(input.contactId, input.accountId, input.contractValue, now(), x.company.id, x.board.id),
    coAuditStmt(x.db, { companyId: x.company.id, actorId: x.user.id, action: 'project.billing_settings', targetType: 'board', targetId: x.board.id, metadata: { contractValue: input.contractValue }, ip: clientIp(c) }),
  ]);
  return c.json({ ok: true });
});

const billingLine = z.object({ itemId: z.string().min(1).max(64), description: z.string().trim().min(1, 'Describe what is billed').max(300), amount: z.number().int().min(1, 'Enter an amount').max(MAX_AMOUNT) });

projectMoneyRoutes.post('/projects/:board/billing', async (c) => {
  const x = await context(c, 'edit');
  requireBiller(x);
  await rateLimit(x.db, `co-link:${x.user.id}`, 60, 60_000);
  const input = await body(c, billingLine);
  await requireMilestone(x, input.itemId);
  const count = await x.db.prepare('SELECT COUNT(*) AS n, MAX(line_no) AS last FROM co_project_billing WHERE company_id = ? AND pm_board_id = ?').bind(x.company.id, x.board.id).first<{ n: number; last: number | null }>();
  if ((count?.n ?? 0) >= MAX_LINES) throw new HttpError(400, `A billing schedule holds up to ${MAX_LINES} lines`);
  const id = newId();
  const t = now();
  await x.db.batch([
    x.db.prepare('INSERT INTO co_project_billing (id, company_id, pm_board_id, line_no, item_id, description, amount, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(id, x.company.id, x.board.id, (count?.last ?? 0) + 1, input.itemId, input.description, input.amount, x.user.id, t, t),
    coAuditStmt(x.db, { companyId: x.company.id, actorId: x.user.id, action: 'project.billing_added', targetType: 'board', targetId: x.board.id, metadata: { amount: input.amount }, ip: clientIp(c) }),
  ]);
  return c.json({ id }, 201);
});

async function billingFor(x: Ctx, id: string) {
  const row = await x.db.prepare('SELECT * FROM co_project_billing WHERE id = ? AND company_id = ? AND pm_board_id = ?').bind(id, x.company.id, x.board.id).first<BillingRow>();
  if (!row) throw notFound('Billing line');
  return row;
}

/** Whether the line's invoice still stands (not voided or deleted in Finance). */
async function invoiceStands(x: Ctx, fa: FinAccess, row: BillingRow) {
  if (!row.fin_doc_id) return false;
  const d = await x.db.prepare(`SELECT 1 AS ok FROM fin_docs WHERE id = ? AND org_id = ? AND NOT ${DEAD_DOC}`).bind(row.fin_doc_id, fa.orgId).first();
  return !!d;
}

projectMoneyRoutes.patch('/projects/:board/billing/:id', async (c) => {
  const x = await context(c, 'edit');
  const { fa } = requireBiller(x);
  const row = await billingFor(x, c.req.param('id'));
  if (await invoiceStands(x, fa, row)) throw new HttpError(409, 'This line is invoiced: change the invoice in Finance');
  const input = await body(c, billingLine.partial());
  if (input.itemId) await requireMilestone(x, input.itemId);
  await x.db.prepare('UPDATE co_project_billing SET item_id = ?, description = ?, amount = ?, updated_at = ? WHERE id = ? AND company_id = ? AND invoicing_at IS NULL').bind(input.itemId ?? row.item_id, input.description ?? row.description, input.amount ?? row.amount, now(), row.id, x.company.id).run();
  return c.json({ ok: true });
});

projectMoneyRoutes.delete('/projects/:board/billing/:id', async (c) => {
  const x = await context(c, 'edit');
  const { fa } = requireBiller(x);
  const row = await billingFor(x, c.req.param('id'));
  if (row.fin_doc_id) {
    if (await invoiceStands(x, fa, row)) throw new HttpError(409, 'This line is invoiced: void the invoice in Finance first');
  }
  await x.db.batch([
    x.db.prepare('DELETE FROM co_project_billing WHERE id = ? AND company_id = ? AND invoicing_at IS NULL').bind(row.id, x.company.id),
    coAuditStmt(x.db, { companyId: x.company.id, actorId: x.user.id, action: 'project.billing_removed', targetType: 'board', targetId: x.board.id, metadata: { amount: row.amount }, ip: clientIp(c) }),
  ]);
  return c.json({ ok: true });
});

projectMoneyRoutes.post('/projects/:board/billing/:id/invoice', async (c) => {
  const x = await context(c, 'edit');
  const { fa, link } = requireBiller(x);
  await rateLimit(x.db, `co-link:${x.user.id}`, 30, 60_000);
  const input = await body(c, z.object({ earlyReason: z.string().max(500).optional().default('') }));
  const row = await billingFor(x, c.req.param('id'));
  if (!link.bill_contact_id) throw new HttpError(400, 'Choose the customer to bill first');
  const contact = await x.db.prepare("SELECT 1 AS ok FROM fin_contacts WHERE id = ? AND org_id = ? AND archived_at IS NULL").bind(link.bill_contact_id, fa.orgId).first();
  if (!contact) throw new HttpError(400, 'The customer to bill is archived in Finance: choose another');
  const ms = (await milestones(x.db, x.board)).find((m) => m.itemId === row.item_id);
  if (!ms) throw new HttpError(400, 'This line’s milestone is no longer on the project: choose another');
  const early = input.earlyReason.trim();
  if (!ms.done && early.length < 5) throw new HttpError(400, 'The milestone is not done: say why it is invoiced now');
  // Claim the line: only one request makes its invoice, and only a voided or deleted invoice frees it again.
  const t = now();
  const claim = await x.db
    .prepare(`UPDATE co_project_billing SET invoicing_at = ? WHERE id = ? AND company_id = ? AND (invoicing_at IS NULL OR invoicing_at < ?) AND (fin_doc_id IS NULL OR fin_doc_id IN (SELECT id FROM fin_docs WHERE org_id = ? AND ${DEAD_DOC}))`)
    .bind(t, row.id, x.company.id, t - CLAIM_STALE_MS, fa.orgId)
    .run();
  if (!claim.meta.changes) throw new HttpError(409, 'This line is already invoiced');
  let doc: { id: string; number: string };
  try {
    const account = link.bill_account_id
      ? await x.db.prepare("SELECT id, tax_code_id FROM fin_accounts WHERE id = ? AND org_id = ? AND type = 'revenue' AND archived_at IS NULL").bind(link.bill_account_id, fa.orgId).first<{ id: string; tax_code_id: string | null }>()
      : await x.db.prepare("SELECT id, tax_code_id FROM fin_accounts WHERE org_id = ? AND type = 'revenue' AND archived_at IS NULL ORDER BY is_default DESC, position LIMIT 1").bind(fa.orgId).first<{ id: string; tax_code_id: string | null }>();
    doc = await createDoc(
      c.env,
      fa,
      {
        kind: 'invoice',
        contactId: link.bill_contact_id,
        issueDate: todayIn(fa.org.timezone || 'Australia/Sydney'),
        reference: `${x.board.name} · ${ms.name}`.slice(0, 200),
        lines: [{ description: row.description, quantity: 1, unitPrice: row.amount, accountId: account?.id ?? null, taxCodeId: fa.gst ? (account?.tax_code_id ?? null) : null, projectId: link.fin_tracking_id }],
        notes: early ? `Milestone billing, invoiced before the milestone was done: ${early}` : 'Milestone billing from the project. Check the amount, tax and account before approving.',
        action: 'draft',
      },
      (p) => c.executionCtx.waitUntil(p),
    );
  } catch (e) {
    await x.db.prepare('UPDATE co_project_billing SET invoicing_at = NULL WHERE id = ? AND company_id = ? AND invoicing_at = ?').bind(row.id, x.company.id, t).run();
    throw e;
  }
  await x.db.batch([
    x.db.prepare('UPDATE co_project_billing SET fin_doc_id = ?, invoiced_by = ?, invoiced_at = ?, early_reason = ?, invoicing_at = NULL, updated_at = ? WHERE id = ? AND company_id = ?').bind(doc.id, x.user.id, now(), ms.done ? '' : early, now(), row.id, x.company.id),
    coAuditStmt(x.db, { companyId: x.company.id, actorId: x.user.id, action: 'project.milestone_invoiced', targetType: 'board', targetId: x.board.id, metadata: { invoiceId: doc.id, amount: row.amount, early: !ms.done }, ip: clientIp(c) }),
  ]);
  return c.json({ invoiceId: doc.id, number: doc.number, url: `/finance/o/${fa.orgId}/invoices/${doc.id}` }, 201);
});
