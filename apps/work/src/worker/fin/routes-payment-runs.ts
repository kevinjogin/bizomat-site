// Supplier payment runs with an ABA bank file (batch B2; docs/finance/payment-runs.md). Suppliers' bank details are
// proposed by one person and approved by another; a run of approved bills is drafted by one person and approved by
// another; the bank file (src/shared/fin/aba.ts) is made from the approved run for the business to upload to its own
// bank; once the bank has paid, the payments are recorded through Finance's own addPayment, one per bill. BIZOMAT never
// connects to a bank and never sends money. Business workspaces only.

import { Hono } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, body, clientIp, newId, notFound, now, placeholders } from '../lib/util';
import { abaFile, bankDetailsProblem, headerProblem, maskAccount, normaliseAccountNumber, normaliseBsb } from '../../shared/fin/aba';
import { todayIn } from '../../shared/fin/dates';
import { type FinAccess, deny, requireBusiness, requireOrg } from './access';
import { chartOf } from './ledger';
import { moneyAccount } from './transactions';
import { addPayment, loadDoc } from './docs';
import { auditStmt } from './util';

export const paymentRunRoutes = new Hono<AppEnv>();

const OPEN_RUN = "('draft', 'approved', 'file_made')";

function canSee(a: FinAccess) {
  if (a.perms.purchases.view !== 'all') deny('Payment runs need access to every bill');
}
function canPrepare(a: FinAccess) {
  canSee(a);
  if (!a.perms.purchases.create) deny('You cannot prepare payment runs');
}
function canApprove(a: FinAccess, msg = 'Only people who approve bills approve payment runs and bank details') {
  canSee(a);
  if (!a.perms.purchases.approve) deny(msg);
}
const isoDate = () => z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date as YYYY-MM-DD');

// ------------------------------------------------------------------ suppliers' bank details

interface PayeeRow {
  id: string;
  contact_id: string;
  bsb: string;
  account_number: string;
  account_name: string;
  status: string;
  proposed_by: string | null;
  proposed_at: number;
  decided_at: number | null;
  decision_note: string;
  proposed_by_name: string | null;
  decided_by_name: string | null;
  contact_name?: string;
}

function payeeDTO(a: FinAccess, r: PayeeRow) {
  const full = a.perms.purchases.approve;
  return {
    id: r.id,
    contactId: r.contact_id,
    contactName: r.contact_name,
    bsb: r.bsb,
    accountNumber: full ? r.account_number : maskAccount(r.account_number),
    accountName: r.account_name,
    status: r.status,
    proposedBy: r.proposed_by_name,
    proposedAt: r.proposed_at,
    decidedBy: r.decided_by_name,
    decidedAt: r.decided_at,
    note: r.decision_note,
    mine: r.proposed_by === a.userId,
  };
}

const PAYEE_SQL = `SELECT p.*, pu.name AS proposed_by_name, du.name AS decided_by_name, c.name AS contact_name
  FROM fin_payee_accounts p JOIN fin_contacts c ON c.id = p.contact_id AND c.org_id = p.org_id
  LEFT JOIN users pu ON pu.id = p.proposed_by LEFT JOIN users du ON du.id = p.decided_by`;

paymentRunRoutes.get('/orgs/:org/contacts/:id/bank-details', async (c) => {
  const a = await requireOrg(c);
  requireBusiness(a);
  canSee(a);
  const rows = await c.env.DB.prepare(`${PAYEE_SQL} WHERE p.org_id = ? AND p.contact_id = ? ORDER BY p.proposed_at DESC LIMIT 20`).bind(a.orgId, c.req.param('id')).all<PayeeRow>();
  const list = rows.results.map((r) => payeeDTO(a, r));
  return c.json({ active: list.find((p) => p.status === 'active') ?? null, pending: list.find((p) => p.status === 'pending') ?? null, history: list, canPropose: a.perms.purchases.create, canApprove: a.perms.purchases.approve });
});

paymentRunRoutes.post('/orgs/:org/contacts/:id/bank-details', async (c) => {
  const a = await requireOrg(c);
  requireBusiness(a);
  canPrepare(a);
  const input = await body(c, z.object({ bsb: z.string().max(20), accountNumber: z.string().max(20), accountName: z.string().trim().min(1).max(100) }));
  const problem = bankDetailsProblem(input);
  if (problem) throw new HttpError(400, problem);
  const contact = await c.env.DB.prepare('SELECT id, name, kind FROM fin_contacts WHERE id = ? AND org_id = ? AND archived_at IS NULL').bind(c.req.param('id'), a.orgId).first<{ id: string; name: string; kind: string }>();
  if (!contact) throw notFound('Contact');
  if (contact.kind === 'customer') throw new HttpError(400, 'Bank details are kept for suppliers');
  const pending = await c.env.DB.prepare("SELECT id FROM fin_payee_accounts WHERE org_id = ? AND contact_id = ? AND status = 'pending'").bind(a.orgId, contact.id).first();
  if (pending) throw new HttpError(409, 'New bank details for this supplier are already waiting for approval');
  const id = newId();
  await c.env.DB.batch([
    c.env.DB
      .prepare('INSERT INTO fin_payee_accounts (id, org_id, contact_id, bsb, account_number, account_name, status, proposed_by, proposed_at) VALUES (?, ?, ?, ?, ?, ?, \'pending\', ?, ?)')
      .bind(id, a.orgId, contact.id, normaliseBsb(input.bsb), normaliseAccountNumber(input.accountNumber), input.accountName, a.userId, now()),
    auditStmt(c.env.DB, { orgId: a.orgId, actorId: a.userId, action: 'bank_details.proposed', targetType: 'contact', targetId: contact.id, after: { bsb: normaliseBsb(input.bsb), account: maskAccount(normaliseAccountNumber(input.accountNumber)!) }, ip: clientIp(c) }),
  ]);
  return c.json({ id, status: 'pending' }, 201);
});

paymentRunRoutes.get('/orgs/:org/bank-details/pending', async (c) => {
  const a = await requireOrg(c);
  requireBusiness(a);
  canSee(a);
  const rows = await c.env.DB.prepare(`${PAYEE_SQL} WHERE p.org_id = ? AND p.status = 'pending' ORDER BY p.proposed_at`).bind(a.orgId).all<PayeeRow>();
  return c.json({ pending: rows.results.map((r) => payeeDTO(a, r)) });
});

paymentRunRoutes.post('/orgs/:org/bank-details/:pid/:decision{approve|reject|withdraw}', async (c) => {
  const a = await requireOrg(c);
  requireBusiness(a);
  const decision = c.req.param('decision') as 'approve' | 'reject' | 'withdraw';
  const { note } = await body(c, z.object({ note: z.string().trim().max(500).optional() }));
  const p = await c.env.DB.prepare("SELECT * FROM fin_payee_accounts WHERE id = ? AND org_id = ? AND status = 'pending'").bind(c.req.param('pid'), a.orgId).first<PayeeRow>();
  if (!p) throw notFound('Bank details waiting for approval');
  const t = now();
  if (decision === 'withdraw') {
    canSee(a);
    if (p.proposed_by !== a.userId) deny('Only the person who proposed them withdraws them');
  } else {
    canApprove(a);
    if (p.proposed_by === a.userId) deny('You proposed these bank details yourself, so someone else must approve or reject them');
    if (decision === 'reject' && !note) throw new HttpError(400, 'Say why they are rejected');
  }
  const status = decision === 'approve' ? 'active' : decision === 'reject' ? 'rejected' : 'withdrawn';
  const stmts: D1PreparedStatement[] = [];
  if (decision === 'approve') stmts.push(c.env.DB.prepare("UPDATE fin_payee_accounts SET status = 'replaced' WHERE org_id = ? AND contact_id = ? AND status = 'active'").bind(a.orgId, p.contact_id));
  stmts.push(
    c.env.DB.prepare("UPDATE fin_payee_accounts SET status = ?, decided_by = ?, decided_at = ?, decision_note = ? WHERE id = ? AND org_id = ? AND status = 'pending'").bind(status, a.userId, t, note ?? '', p.id, a.orgId),
    auditStmt(c.env.DB, { orgId: a.orgId, actorId: a.userId, action: `bank_details.${decision === 'approve' ? 'approved' : decision === 'reject' ? 'rejected' : 'withdrawn'}`, targetType: 'contact', targetId: p.contact_id, after: { bsb: p.bsb, account: maskAccount(p.account_number) }, metadata: note ? { note } : undefined, ip: clientIp(c) }),
  );
  await c.env.DB.batch(stmts);
  return c.json({ ok: true, status });
});

// ------------------------------------------------------------------ the workspace's own bank file settings

paymentRunRoutes.get('/orgs/:org/aba-settings', async (c) => {
  const a = await requireOrg(c);
  requireBusiness(a);
  canSee(a);
  const rows = await c.env.DB.prepare('SELECT * FROM fin_aba_settings WHERE org_id = ?').bind(a.orgId).all<any>();
  return c.json({
    canManage: a.perms.settings.manage,
    settings: rows.results.map((r) => ({ accountId: r.account_id, bsb: r.bsb, accountNumber: r.account_number, accountTitle: r.account_title, fiCode: r.fi_code, apcaId: r.apca_id, userName: r.user_name, remitterName: r.remitter_name, description: r.description, balancing: !!r.balancing })),
  });
});

paymentRunRoutes.put('/orgs/:org/aba-settings/:account', async (c) => {
  const a = await requireOrg(c);
  requireBusiness(a);
  if (!a.perms.settings.manage) deny('Only people who manage the workspace settings change bank file settings');
  const s = await body(
    c,
    z.object({
      bsb: z.string().max(20),
      accountNumber: z.string().max(20),
      accountTitle: z.string().trim().min(1).max(100),
      fiCode: z.string().trim().length(3),
      apcaId: z.string().trim().length(6),
      userName: z.string().trim().min(1).max(26),
      remitterName: z.string().trim().min(1).max(16),
      description: z.string().trim().min(1).max(12).default('CREDITORS'),
      balancing: z.boolean().default(false),
    }),
  );
  const problem = bankDetailsProblem({ bsb: s.bsb, accountNumber: s.accountNumber, accountName: s.accountTitle }) ?? headerProblem(s);
  if (problem) throw new HttpError(400, problem);
  const chart = await chartOf(c.env.DB, a);
  const acc = moneyAccount(chart, c.req.param('account'));
  if (acc.subtype !== 'bank') throw new HttpError(400, 'Bank files are made for bank accounts');
  await c.env.DB.batch([
    c.env.DB
      .prepare(
        `INSERT INTO fin_aba_settings (org_id, account_id, bsb, account_number, account_title, fi_code, apca_id, user_name, remitter_name, description, balancing, updated_by, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(org_id, account_id) DO UPDATE SET bsb = excluded.bsb, account_number = excluded.account_number, account_title = excluded.account_title, fi_code = excluded.fi_code, apca_id = excluded.apca_id,
           user_name = excluded.user_name, remitter_name = excluded.remitter_name, description = excluded.description, balancing = excluded.balancing, updated_by = excluded.updated_by, updated_at = excluded.updated_at`,
      )
      .bind(a.orgId, acc.id, normaliseBsb(s.bsb), normaliseAccountNumber(s.accountNumber), s.accountTitle, s.fiCode.toUpperCase(), s.apcaId, s.userName, s.remitterName, s.description, s.balancing ? 1 : 0, a.userId, now()),
    auditStmt(c.env.DB, { orgId: a.orgId, actorId: a.userId, action: 'bank_file.settings_changed', targetType: 'account', targetId: acc.id, after: { bsb: normaliseBsb(s.bsb), fiCode: s.fiCode.toUpperCase(), balancing: s.balancing } }),
  ]);
  return c.json({ ok: true });
});

// ------------------------------------------------------------------ payment runs

interface RunRow {
  id: string;
  number: string;
  account_id: string;
  pay_date: string;
  status: string;
  total: number;
  note: string;
  created_by: string | null;
  created_at: number;
  approved_by: string | null;
  approved_at: number | null;
  file_made_at: number | null;
  recorded_at: number | null;
  cancelled_at: number | null;
  cancel_reason: string | null;
}

async function loadRun(db: D1Database, a: FinAccess, id: string) {
  const r = await db.prepare('SELECT * FROM fin_payment_runs WHERE id = ? AND org_id = ?').bind(id, a.orgId).first<RunRow>();
  if (!r) throw notFound('Payment run');
  return r;
}

/** Bills that may be paid: approved or part paid, with something still due, not on another open run. */
async function payableBills(db: D1Database, a: FinAccess, opts: { dueBy?: string; ids?: string[]; exceptRun?: string }) {
  const where = ["d.org_id = ?", "d.kind = 'bill'", "d.status IN ('approved', 'part_paid')", 'd.total > d.amount_paid', 'd.deleted_at IS NULL', 'd.contact_id IS NOT NULL'];
  const args: unknown[] = [a.orgId];
  if (opts.dueBy) {
    where.push('COALESCE(d.due_date, d.issue_date) <= ?');
    args.push(opts.dueBy);
  }
  if (opts.ids) {
    if (!opts.ids.length) return [];
    where.push(`d.id IN (${placeholders(opts.ids.length)})`);
    args.push(...opts.ids);
  }
  const rows = await db
    .prepare(
      `SELECT d.id, d.number, d.reference, d.contact_id, c.name AS contact_name, d.issue_date, d.due_date, d.total, d.amount_paid,
         (SELECT p.id FROM fin_payee_accounts p WHERE p.org_id = d.org_id AND p.contact_id = d.contact_id AND p.status = 'active') AS payee_id,
         (SELECT r.number FROM fin_payment_run_lines l JOIN fin_payment_runs r ON r.id = l.run_id AND r.org_id = l.org_id
            WHERE l.org_id = d.org_id AND l.doc_id = d.id AND r.status IN ${OPEN_RUN} AND r.id IS NOT ? LIMIT 1) AS other_run
       FROM fin_docs d JOIN fin_contacts c ON c.id = d.contact_id AND c.org_id = d.org_id
       WHERE ${where.join(' AND ')} ORDER BY COALESCE(d.due_date, d.issue_date), d.number LIMIT 500`,
    )
    .bind(opts.exceptRun ?? null, ...args)
    .all<any>();
  return rows.results.map((d) => ({ id: d.id as string, number: d.number as string, reference: (d.reference || d.number) as string, contactId: d.contact_id as string, contactName: d.contact_name as string, issueDate: d.issue_date as string, dueDate: d.due_date as string | null, due: (d.total - d.amount_paid) as number, hasBankDetails: !!d.payee_id, payeeId: d.payee_id as string | null, otherRun: d.other_run as string | null }));
}

paymentRunRoutes.get('/orgs/:org/payment-runs', async (c) => {
  const a = await requireOrg(c);
  requireBusiness(a);
  canSee(a);
  const rows = await c.env.DB.prepare('SELECT r.*, (SELECT COUNT(*) FROM fin_payment_run_lines l WHERE l.org_id = r.org_id AND l.run_id = r.id) AS lines FROM fin_payment_runs r WHERE r.org_id = ? ORDER BY r.created_at DESC LIMIT 200').bind(a.orgId).all<any>();
  return c.json({
    runs: rows.results.map((r) => ({ id: r.id, number: r.number, accountId: r.account_id, payDate: r.pay_date, status: r.status, total: r.total, lines: r.lines, createdAt: r.created_at })),
    canPrepare: a.perms.purchases.create,
    canApprove: a.perms.purchases.approve,
  });
});

paymentRunRoutes.get('/orgs/:org/payment-runs/suggest', async (c) => {
  const a = await requireOrg(c);
  requireBusiness(a);
  canSee(a);
  const dueBy = c.req.query('dueBy') || todayIn(a.org.timezone);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dueBy)) throw new HttpError(400, 'Use a date as YYYY-MM-DD');
  return c.json({ dueBy, bills: await payableBills(c.env.DB, a, { dueBy }) });
});

const runInput = z.object({
  accountId: z.string().min(1).max(64),
  payDate: isoDate(),
  note: z.string().trim().max(500).optional(),
  lines: z.array(z.object({ docId: z.string().min(1).max(64), amount: z.number().int().min(1) })).min(1).max(500),
});

/** The checked lines of a run: bills payable, not on another open run, each amount at most what is still due. */
async function checkLines(db: D1Database, a: FinAccess, lines: { docId: string; amount: number }[], exceptRun?: string) {
  const ids = [...new Set(lines.map((l) => l.docId))];
  if (ids.length !== lines.length) throw new HttpError(400, 'A bill is in the run twice');
  const bills = new Map((await payableBills(db, a, { ids, exceptRun })).map((b) => [b.id, b]));
  return lines.map((l) => {
    const b = bills.get(l.docId);
    if (!b) throw new HttpError(400, 'Each bill must be approved, with something still due');
    if (b.otherRun) throw new HttpError(409, `Bill ${b.number} is already in payment run ${b.otherRun}`);
    if (l.amount > b.due) throw new HttpError(400, `The payment for bill ${b.number} is more than the ${(b.due / 100).toFixed(2)} still due`);
    return { ...l, bill: b };
  });
}

function lineStmts(db: D1Database, a: FinAccess, runId: string, lines: Awaited<ReturnType<typeof checkLines>>) {
  return lines.map((l) =>
    db
      .prepare('INSERT INTO fin_payment_run_lines (id, org_id, run_id, doc_id, contact_id, amount, reference) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(newId(), a.orgId, runId, l.docId, l.bill.contactId, l.amount, l.bill.reference.slice(0, 18)),
  );
}

paymentRunRoutes.post('/orgs/:org/payment-runs', async (c) => {
  const a = await requireOrg(c);
  requireBusiness(a);
  canPrepare(a);
  const input = await body(c, runInput);
  const chart = await chartOf(c.env.DB, a);
  const acc = moneyAccount(chart, input.accountId, 'account to pay from');
  if (acc.subtype !== 'bank') throw new HttpError(400, 'Payment runs pay from a bank account');
  const lines = await checkLines(c.env.DB, a, input.lines);
  const id = newId();
  const t = now();
  const total = lines.reduce((s, l) => s + l.amount, 0);
  await c.env.DB.batch([
    c.env.DB.prepare("INSERT INTO fin_counters (org_id, key, last_number) VALUES (?, 'payment_run', 1) ON CONFLICT(org_id, key) DO UPDATE SET last_number = last_number + 1").bind(a.orgId),
    c.env.DB
      .prepare("INSERT INTO fin_payment_runs (id, org_id, number, account_id, pay_date, status, total, note, created_by, created_at, updated_at) VALUES (?, ?, 'PAY-' || printf('%04d', (SELECT last_number FROM fin_counters WHERE org_id = ? AND key = 'payment_run')), ?, ?, 'draft', ?, ?, ?, ?, ?)")
      .bind(id, a.orgId, a.orgId, acc.id, input.payDate, total, input.note ?? '', a.userId, t, t),
    ...lineStmts(c.env.DB, a, id, lines),
    auditStmt(c.env.DB, { orgId: a.orgId, actorId: a.userId, action: 'payment_run.created', targetType: 'payment_run', targetId: id, after: { total, bills: lines.length } }),
  ]);
  return c.json(await runDTO(c.env.DB, a, id), 201);
});

async function runDTO(db: D1Database, a: FinAccess, id: string) {
  const r = await loadRun(db, a, id);
  const [lines, people, settings] = await Promise.all([
    db
      .prepare(
        `SELECT l.*, d.number AS bill_number, d.due_date, d.total - d.amount_paid AS still_due, c.name AS contact_name,
           COALESCE(p.bsb, ap.bsb) AS bsb, COALESCE(p.account_number, ap.account_number) AS account_number, COALESCE(p.account_name, ap.account_name) AS account_name
         FROM fin_payment_run_lines l JOIN fin_docs d ON d.id = l.doc_id AND d.org_id = l.org_id JOIN fin_contacts c ON c.id = l.contact_id AND c.org_id = l.org_id
         LEFT JOIN fin_payee_accounts p ON p.id = l.payee_account_id AND p.org_id = l.org_id
         LEFT JOIN fin_payee_accounts ap ON ap.org_id = l.org_id AND ap.contact_id = l.contact_id AND ap.status = 'active'
         WHERE l.org_id = ? AND l.run_id = ? ORDER BY c.name, d.number`,
      )
      .bind(a.orgId, r.id)
      .all<any>(),
    db.prepare(`SELECT id, name FROM users WHERE id IN (${placeholders(4)})`).bind(r.created_by, r.approved_by, (r as any).file_made_by ?? null, (r as any).recorded_by ?? null).all<{ id: string; name: string }>(),
    db.prepare('SELECT account_id FROM fin_aba_settings WHERE org_id = ? AND account_id = ?').bind(a.orgId, r.account_id).first(),
  ]);
  const name = (uid: string | null) => people.results.find((p) => p.id === uid)?.name ?? null;
  const full = a.perms.purchases.approve;
  return {
    id: r.id,
    number: r.number,
    accountId: r.account_id,
    payDate: r.pay_date,
    status: r.status,
    total: r.total,
    note: r.note,
    createdBy: name(r.created_by),
    createdAt: r.created_at,
    approvedBy: name(r.approved_by),
    approvedAt: r.approved_at,
    fileMadeAt: r.file_made_at,
    recordedAt: r.recorded_at,
    cancelledAt: r.cancelled_at,
    cancelReason: r.cancel_reason,
    hasBankFileSettings: !!settings,
    mine: r.created_by === a.userId,
    can: {
      edit: r.status === 'draft' && a.perms.purchases.create,
      approve: r.status === 'draft' && a.perms.purchases.approve && r.created_by !== a.userId,
      file: (r.status === 'approved' || r.status === 'file_made') && a.perms.purchases.approve,
      record: (r.status === 'approved' || r.status === 'file_made') && a.perms.purchases.approve,
      cancel: r.status !== 'recorded' && r.status !== 'cancelled' && a.perms.purchases.create && !lines.results.some((l) => l.payment_id),
    },
    lines: lines.results.map((l) => ({
      id: l.id,
      docId: l.doc_id,
      billNumber: l.bill_number,
      reference: l.reference,
      contactId: l.contact_id,
      contactName: l.contact_name,
      dueDate: l.due_date,
      amount: l.amount,
      stillDue: l.still_due,
      bank: l.bsb ? { bsb: l.bsb, accountNumber: full ? l.account_number : maskAccount(l.account_number), accountName: l.account_name } : null,
      paymentId: l.payment_id,
    })),
  };
}

paymentRunRoutes.get('/orgs/:org/payment-runs/:id', async (c) => {
  const a = await requireOrg(c);
  requireBusiness(a);
  canSee(a);
  return c.json(await runDTO(c.env.DB, a, c.req.param('id')));
});

paymentRunRoutes.put('/orgs/:org/payment-runs/:id', async (c) => {
  const a = await requireOrg(c);
  requireBusiness(a);
  canPrepare(a);
  const r = await loadRun(c.env.DB, a, c.req.param('id'));
  if (r.status !== 'draft') throw new HttpError(409, 'Only a draft run is changed');
  const input = await body(c, runInput);
  const chart = await chartOf(c.env.DB, a);
  const acc = moneyAccount(chart, input.accountId, 'account to pay from');
  if (acc.subtype !== 'bank') throw new HttpError(400, 'Payment runs pay from a bank account');
  const lines = await checkLines(c.env.DB, a, input.lines, r.id);
  const total = lines.reduce((s, l) => s + l.amount, 0);
  await c.env.DB.batch([
    c.env.DB.prepare('DELETE FROM fin_payment_run_lines WHERE org_id = ? AND run_id = ?').bind(a.orgId, r.id),
    ...lineStmts(c.env.DB, a, r.id, lines),
    c.env.DB.prepare("UPDATE fin_payment_runs SET account_id = ?, pay_date = ?, note = ?, total = ?, updated_at = ? WHERE id = ? AND org_id = ? AND status = 'draft'").bind(acc.id, input.payDate, input.note ?? '', total, now(), r.id, a.orgId),
    auditStmt(c.env.DB, { orgId: a.orgId, actorId: a.userId, action: 'payment_run.changed', targetType: 'payment_run', targetId: r.id, after: { total, bills: lines.length } }),
  ]);
  return c.json(await runDTO(c.env.DB, a, r.id));
});

paymentRunRoutes.post('/orgs/:org/payment-runs/:id/approve', async (c) => {
  const a = await requireOrg(c);
  requireBusiness(a);
  canApprove(a);
  const r = await loadRun(c.env.DB, a, c.req.param('id'));
  if (r.status !== 'draft') throw new HttpError(409, 'Only a draft run is approved');
  if (r.created_by === a.userId) deny('You prepared this payment run yourself, so someone else must approve it');
  const current = await c.env.DB.prepare('SELECT doc_id, amount FROM fin_payment_run_lines WHERE org_id = ? AND run_id = ?').bind(a.orgId, r.id).all<{ doc_id: string; amount: number }>();
  const lines = await checkLines(c.env.DB, a, current.results.map((l) => ({ docId: l.doc_id, amount: l.amount })), r.id);
  const missing = [...new Set(lines.filter((l) => !l.bill.payeeId).map((l) => l.bill.contactName))];
  if (missing.length) throw new HttpError(409, `No approved bank details for ${missing.join(', ')}`);
  const t = now();
  const res = await c.env.DB.batch([
    c.env.DB.prepare("UPDATE fin_payment_runs SET status = 'approved', approved_by = ?, approved_at = ?, updated_at = ? WHERE id = ? AND org_id = ? AND status = 'draft'").bind(a.userId, t, t, r.id, a.orgId),
    ...lines.map((l) => c.env.DB.prepare('UPDATE fin_payment_run_lines SET payee_account_id = ? WHERE org_id = ? AND run_id = ? AND doc_id = ?').bind(l.bill.payeeId, a.orgId, r.id, l.docId)),
    auditStmt(c.env.DB, { orgId: a.orgId, actorId: a.userId, action: 'payment_run.approved', targetType: 'payment_run', targetId: r.id, after: { total: r.total } }),
  ]);
  if (!res[0].meta.changes) throw new HttpError(409, 'The run changed while you were working. Reload and try again.');
  return c.json(await runDTO(c.env.DB, a, r.id));
});

paymentRunRoutes.get('/orgs/:org/payment-runs/:id/aba', async (c) => {
  const a = await requireOrg(c);
  requireBusiness(a);
  canApprove(a, 'Only people who approve bills make bank files');
  const r = await loadRun(c.env.DB, a, c.req.param('id'));
  if (r.status !== 'approved' && r.status !== 'file_made') throw new HttpError(409, r.status === 'draft' ? 'Approve the run first' : 'This run has no bank file to make');
  const s = await c.env.DB.prepare('SELECT * FROM fin_aba_settings WHERE org_id = ? AND account_id = ?').bind(a.orgId, r.account_id).first<any>();
  if (!s) throw new HttpError(409, 'Set up the bank file settings for the account it pays from first');
  const lines = await c.env.DB
    .prepare('SELECT l.amount, l.reference, p.bsb, p.account_number, p.account_name FROM fin_payment_run_lines l JOIN fin_payee_accounts p ON p.id = l.payee_account_id AND p.org_id = l.org_id WHERE l.org_id = ? AND l.run_id = ? ORDER BY l.id')
    .bind(a.orgId, r.id)
    .all<{ amount: number; reference: string; bsb: string; account_number: string; account_name: string }>();
  let text: string;
  try {
    text = abaFile(
      { fiCode: s.fi_code, userName: s.user_name, apcaId: s.apca_id, description: s.description, processDate: r.pay_date },
      { bsb: s.bsb, accountNumber: s.account_number, name: s.remitter_name, balancing: !!s.balancing, accountTitle: s.account_title },
      lines.results.map((l) => ({ bsb: l.bsb, accountNumber: l.account_number, accountTitle: l.account_name, amountCents: l.amount, reference: l.reference })),
    );
  } catch (e) {
    throw new HttpError(409, e instanceof Error ? e.message : 'The bank file could not be made');
  }
  const t = now();
  await c.env.DB.batch([
    c.env.DB.prepare("UPDATE fin_payment_runs SET status = 'file_made', file_made_by = COALESCE(file_made_by, ?), file_made_at = COALESCE(file_made_at, ?), updated_at = ? WHERE id = ? AND org_id = ? AND status IN ('approved', 'file_made')").bind(a.userId, t, t, r.id, a.orgId),
    auditStmt(c.env.DB, { orgId: a.orgId, actorId: a.userId, action: 'payment_run.bank_file_made', targetType: 'payment_run', targetId: r.id, after: { total: r.total, payments: lines.results.length }, ip: clientIp(c) }),
  ]);
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=us-ascii', 'Content-Disposition': `attachment; filename="${r.number}.aba"`, 'Cache-Control': 'no-store' } });
});

paymentRunRoutes.post('/orgs/:org/payment-runs/:id/record', async (c) => {
  const a = await requireOrg(c);
  requireBusiness(a);
  canApprove(a, 'Only people who approve bills record their payments');
  const r = await loadRun(c.env.DB, a, c.req.param('id'));
  if (r.status !== 'approved' && r.status !== 'file_made') throw new HttpError(409, 'Approve the run before recording its payments');
  const { date } = await body(c, z.object({ date: isoDate().optional() }));
  const lines = await c.env.DB.prepare('SELECT id, doc_id, amount FROM fin_payment_run_lines WHERE org_id = ? AND run_id = ? AND payment_id IS NULL').bind(a.orgId, r.id).all<{ id: string; doc_id: string; amount: number }>();
  const failed: { docId: string; error: string }[] = [];
  let recorded = 0;
  for (const l of lines.results) {
    try {
      const d = await loadDoc(c.env.DB, a, l.doc_id);
      const p = await addPayment(c.env, a, d, { accountId: r.account_id, date: date ?? r.pay_date, amount: l.amount, reference: r.number });
      await c.env.DB.prepare('UPDATE fin_payment_run_lines SET payment_id = ? WHERE id = ? AND org_id = ? AND payment_id IS NULL').bind(p.id, l.id, a.orgId).run();
      recorded++;
    } catch (e) {
      failed.push({ docId: l.doc_id, error: e instanceof Error ? e.message : 'Not recorded' });
    }
  }
  const t = now();
  const left = await c.env.DB.prepare('SELECT COUNT(*) AS n FROM fin_payment_run_lines WHERE org_id = ? AND run_id = ? AND payment_id IS NULL').bind(a.orgId, r.id).first<{ n: number }>();
  if (!left?.n) {
    await c.env.DB.batch([
      c.env.DB.prepare("UPDATE fin_payment_runs SET status = 'recorded', recorded_by = ?, recorded_at = ?, updated_at = ? WHERE id = ? AND org_id = ? AND status IN ('approved', 'file_made')").bind(a.userId, t, t, r.id, a.orgId),
      auditStmt(c.env.DB, { orgId: a.orgId, actorId: a.userId, action: 'payment_run.recorded', targetType: 'payment_run', targetId: r.id, after: { total: r.total } }),
    ]);
  }
  return c.json({ recorded, failed, run: await runDTO(c.env.DB, a, r.id) });
});

paymentRunRoutes.post('/orgs/:org/payment-runs/:id/cancel', async (c) => {
  const a = await requireOrg(c);
  requireBusiness(a);
  canPrepare(a);
  const r = await loadRun(c.env.DB, a, c.req.param('id'));
  if (r.status === 'recorded' || r.status === 'cancelled') throw new HttpError(409, 'This run is finished');
  const { reason } = await body(c, z.object({ reason: z.string().trim().min(5, 'Say why the run is cancelled').max(500) }));
  const paid = await c.env.DB.prepare('SELECT COUNT(*) AS n FROM fin_payment_run_lines WHERE org_id = ? AND run_id = ? AND payment_id IS NOT NULL').bind(a.orgId, r.id).first<{ n: number }>();
  if (paid?.n) throw new HttpError(409, 'Some payments of this run are recorded. Record the rest, or void those payments on their bills first.');
  const t = now();
  await c.env.DB.batch([
    c.env.DB.prepare("UPDATE fin_payment_runs SET status = 'cancelled', cancelled_by = ?, cancelled_at = ?, cancel_reason = ?, updated_at = ? WHERE id = ? AND org_id = ? AND status IN ('draft', 'approved', 'file_made')").bind(a.userId, t, reason, t, r.id, a.orgId),
    auditStmt(c.env.DB, { orgId: a.orgId, actorId: a.userId, action: 'payment_run.cancelled', targetType: 'payment_run', targetId: r.id, metadata: { reason } }),
  ]);
  return c.json(await runDTO(c.env.DB, a, r.id));
});
