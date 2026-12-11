// Foreign currency revaluation (batch B2; src/shared/fin/revaluation.ts has the calculation, docs/finance/revaluation.md
// the design). Accounts marked as held in another currency are restated at a date and rate; the difference from the
// book balance is posted as one journal through Finance's own ledger code (validateJournal, journalStmts), against an
// income or expense account the person chooses, and can be undone by a journal dated the next day. Rates come from the
// person or from the company's own exchange rates (Organisation structure); nothing is fetched from a market.

import { Hono } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, body, clientIp, newId, notFound, now } from '../lib/util';
import { todayIn } from '../../shared/fin/dates';
import { isSupportedCurrency } from '../../shared/money';
import { REVALUABLE_SUBTYPES, foreignText, nextDay, netGain, revaluationRefusal, revalue, validRate, type RevalInputLine } from '../../shared/fin/revaluation';
import { type FinAccess, requireOrg, requirePerm } from './access';
import { type AccountRow, type LedgerLine, accountBalances, chartOf, journalStmts, reversalStmts, side, validateJournal } from './ledger';
import { auditStmt, runBatch } from './util';
import { companyOfTool } from '../platform/context';
import { rateFor } from '../erp/objects/fx';

export const revaluationRoutes = new Hono<AppEnv>();

const isoDate = () => z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date as YYYY-MM-DD');

interface FxAccount {
  account_id: string;
  currency: string;
}

async function fxAccounts(db: D1Database, orgId: string): Promise<FxAccount[]> {
  const r = await db.prepare('SELECT account_id, currency FROM fin_fx_accounts WHERE org_id = ? ORDER BY created_at').bind(orgId).all<FxAccount>();
  return r.results;
}

const revaluable = (acc: AccountRow) => !acc.system_key && (REVALUABLE_SUBTYPES as readonly string[]).includes(acc.subtype) && (acc.type === 'asset' || acc.type === 'liability');

/** The company's own rate from `currency` to the workspace's, on or before `date`, when the workspace belongs to one. */
async function companyRate(db: D1Database, a: FinAccess, currency: string, date: string): Promise<{ rate: number; source: string } | null> {
  const companyId = await companyOfTool(db, 'finance', a.orgId);
  if (!companyId) return null;
  const r = await rateFor(db, companyId, currency, a.org.currency, date);
  if (!r) return null;
  // six decimal places, as a rate is kept
  return { rate: Math.round(r.rate * 1e6) / 1e6, source: `Company exchange rate ${r.source}${r.inverse ? ' (inverse)' : ''}` };
}

type RevalRow = {
  id: string;
  number: number;
  date: string;
  gain_loss_account_id: string;
  net_cents: number;
  journal_id: string;
  reversal_journal_id: string | null;
  note: string;
  created_by: string | null;
  created_at: number;
  created_by_name: string | null;
  journal_number: number;
  reversed_by_id: string | null;
  reversed_number: number | null;
  reversed_date: string | null;
};

const REVAL_SELECT = `SELECT r.*, u.name AS created_by_name, j.number AS journal_number, j.reversed_by_id, rj.number AS reversed_number, rj.date AS reversed_date
  FROM fin_revaluations r
  JOIN fin_journals j ON j.id = r.journal_id AND j.org_id = r.org_id
  LEFT JOIN fin_journals rj ON rj.id = j.reversed_by_id AND rj.org_id = r.org_id
  LEFT JOIN users u ON u.id = r.created_by`;

function revalDto(r: RevalRow) {
  return {
    id: r.id,
    number: `REV-${String(r.number).padStart(4, '0')}`,
    date: r.date,
    gainLossAccountId: r.gain_loss_account_id,
    netCents: r.net_cents,
    journalId: r.journal_id,
    journalNumber: r.journal_number,
    status: !r.reversed_by_id ? 'posted' : r.reversed_by_id === r.reversal_journal_id ? 'reversed_next_day' : 'reversed',
    reversedBy: r.reversed_by_id ? { journalNumber: r.reversed_number, date: r.reversed_date } : null,
    note: r.note,
    createdBy: r.created_by_name,
    createdAt: r.created_at,
  };
}

// ------------------------------------------------------------------ the screen: accounts at a date, and history

revaluationRoutes.get('/orgs/:org/revaluation', async (c) => {
  const a = await requireOrg(c);
  requirePerm(a, 'accounting', 'view', 'Your role does not include accounting');
  const db = c.env.DB;
  const today = todayIn(a.org.timezone);
  const asked = c.req.query('date');
  const date = asked && /^\d{4}-\d{2}-\d{2}$/.test(asked) ? asked : today;
  const [chart, fx] = await Promise.all([chartOf(db, a), fxAccounts(db, a.orgId)]);
  const ids = fx.map((f) => f.account_id);
  const [balances, last, history] = await Promise.all([
    ids.length ? accountBalances(db, a.orgId, { to: date, accountIds: ids }) : Promise.resolve(new Map<string, number>()),
    ids.length
      ? db
          .prepare(
            `SELECT l.account_id, l.foreign_cents, l.rate, r.date FROM fin_revaluation_lines l JOIN fin_revaluations r ON r.id = l.revaluation_id AND r.org_id = l.org_id
              WHERE l.org_id = ? AND r.date <= ? ORDER BY r.date DESC, r.number DESC`,
          )
          .bind(a.orgId, date)
          .all<{ account_id: string; foreign_cents: number; rate: number; date: string }>()
      : Promise.resolve({ results: [] as { account_id: string; foreign_cents: number; rate: number; date: string }[] }),
    db.prepare(`${REVAL_SELECT} WHERE r.org_id = ? ORDER BY r.date DESC, r.number DESC LIMIT 100`).bind(a.orgId).all<RevalRow>(),
  ]);
  const lastBy = new Map<string, { foreignCents: number; rate: number; date: string }>();
  for (const l of last.results) if (!lastBy.has(l.account_id)) lastBy.set(l.account_id, { foreignCents: l.foreign_cents, rate: l.rate, date: l.date });
  const currencies = [...new Set(fx.map((f) => f.currency))];
  const rates = new Map(await Promise.all(currencies.map(async (cur) => [cur, await companyRate(db, a, cur, date)] as const)));
  const fxSet = new Map(fx.map((f) => [f.account_id, f.currency]));
  const gainLoss = [...chart.accounts.values()].filter((x) => !x.archived_at && (x.type === 'revenue' || x.type === 'expense'));
  const suggested =
    history.results[0]?.gain_loss_account_id ?? gainLoss.find((x) => /exchange|currency|foreign|\bfx\b/i.test(x.name))?.id ?? null;
  return c.json({
    currency: a.org.currency,
    date,
    today,
    lockDate: a.org.lock_date,
    canManage: a.perms.accounting.manage,
    canPost: a.perms.accounting.journal,
    // accounts that may be marked, with the currency they are held in when marked
    eligible: [...chart.accounts.values()]
      .filter((x) => revaluable(x) && !x.archived_at)
      .map((x) => ({ id: x.id, code: x.code, name: x.name, type: x.type, subtype: x.subtype, currency: fxSet.get(x.id) ?? null })),
    accounts: fx
      .map((f) => {
        const acc = chart.accounts.get(f.account_id);
        if (!acc) return null;
        return {
          accountId: acc.id,
          code: acc.code,
          name: acc.name,
          type: acc.type,
          archived: !!acc.archived_at,
          currency: f.currency,
          bookCents: balances.get(acc.id) ?? 0,
          last: lastBy.get(acc.id) ?? null,
          companyRate: rates.get(f.currency) ?? null,
        };
      })
      .filter((x) => x !== null),
    gainLossAccounts: gainLoss.map((x) => ({ id: x.id, code: x.code, name: x.name, type: x.type })),
    suggestedGainLossAccountId: suggested,
    revaluations: history.results.map(revalDto),
  });
});

// ------------------------------------------------------------------ marking an account as held in another currency

revaluationRoutes.put('/orgs/:org/fx-accounts/:account', async (c) => {
  const a = await requireOrg(c);
  requirePerm(a, 'accounting', 'manage', 'Your role cannot change the chart of accounts');
  const { currency } = await body(c, z.object({ currency: z.string().nullable() }));
  const db = c.env.DB;
  const chart = await chartOf(db, a);
  const acc = chart.accounts.get(c.req.param('account'));
  if (!acc) throw notFound('Account');
  const before = await db.prepare('SELECT currency FROM fin_fx_accounts WHERE org_id = ? AND account_id = ?').bind(a.orgId, acc.id).first<{ currency: string }>();
  if (currency === null) {
    if (!before) return c.json({ ok: true });
    await db.batch([
      db.prepare('DELETE FROM fin_fx_accounts WHERE org_id = ? AND account_id = ?').bind(a.orgId, acc.id),
      auditStmt(db, { orgId: a.orgId, actorId: a.userId, action: 'account.currency_cleared', targetType: 'account', targetId: acc.id, before: { currency: before.currency }, ip: clientIp(c) }),
    ]);
    return c.json({ ok: true });
  }
  if (!isSupportedCurrency(currency)) throw new HttpError(400, 'Choose a supported currency');
  if (currency === a.org.currency) throw new HttpError(400, `This workspace keeps its books in ${a.org.currency}: choose another currency`);
  if (!revaluable(acc)) throw new HttpError(400, 'Only bank, cash, loan, card and other asset or liability accounts can be held in another currency. Receivables, payables and GST are kept in the workspace’s currency.');
  if (acc.archived_at) throw new HttpError(400, `The account ${acc.name} is archived`);
  if (before?.currency === currency) return c.json({ ok: true });
  if (before) {
    const used = await db.prepare('SELECT 1 FROM fin_revaluation_lines WHERE org_id = ? AND account_id = ? LIMIT 1').bind(a.orgId, acc.id).first();
    if (used) throw new HttpError(409, 'This account has been revalued in its currency, so its currency is fixed. Clear it and add a new account instead.');
  }
  await db.batch([
    db
      .prepare('INSERT INTO fin_fx_accounts (org_id, account_id, currency, created_by, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (org_id, account_id) DO UPDATE SET currency = excluded.currency')
      .bind(a.orgId, acc.id, currency, a.userId, now()),
    auditStmt(db, { orgId: a.orgId, actorId: a.userId, action: 'account.currency_set', targetType: 'account', targetId: acc.id, before: before ? { currency: before.currency } : undefined, after: { currency }, ip: clientIp(c) }),
  ]);
  return c.json({ ok: true });
});

// ------------------------------------------------------------------ posting a revaluation

const postInput = z.object({
  date: isoDate(),
  gainLossAccountId: z.string().max(64),
  reverseNextDay: z.boolean().default(false),
  note: z.string().trim().max(1000).default(''),
  lines: z
    .array(
      z.object({
        accountId: z.string().max(64),
        foreignCents: z.number().int().refine((n) => Math.abs(n) <= 1e14, 'Amount is too large'),
        rate: z.number().refine(validRate, 'Use a rate above zero with at most six decimal places'),
      }),
    )
    .min(1, 'Revalue at least one account')
    .max(100),
});

revaluationRoutes.post('/orgs/:org/revaluations', async (c) => {
  const a = await requireOrg(c);
  requirePerm(a, 'accounting', 'journal', 'Your role cannot post journals');
  const input = await body(c, postInput);
  const db = c.env.DB;
  const today = todayIn(a.org.timezone);
  if (input.date > today) throw new HttpError(400, 'Revalue at today’s date at the latest');
  const chart = await chartOf(db, a);
  const gl = chart.accounts.get(input.gainLossAccountId);
  if (!gl || gl.archived_at || (gl.type !== 'revenue' && gl.type !== 'expense')) throw new HttpError(400, 'Choose an income or expense account for exchange gains and losses');
  const fx = new Map((await fxAccounts(db, a.orgId)).map((f) => [f.account_id, f.currency]));
  const seen = new Set<string>();
  for (const l of input.lines) {
    if (seen.has(l.accountId)) throw new HttpError(400, 'Each account once');
    seen.add(l.accountId);
    if (!fx.has(l.accountId) || !chart.accounts.get(l.accountId)) throw new HttpError(400, 'Revalue only accounts marked as held in another currency');
  }
  const balances = await accountBalances(db, a.orgId, { to: input.date, accountIds: [...seen] });
  const rateCache = new Map<string, { rate: number; source: string } | null>();
  const inLines: (RevalInputLine & { source: string })[] = [];
  for (const l of input.lines) {
    const acc = chart.accounts.get(l.accountId)!;
    const currency = fx.get(l.accountId)!;
    if (!rateCache.has(currency)) rateCache.set(currency, await companyRate(db, a, currency, input.date));
    const cr = rateCache.get(currency);
    const source = cr && Math.abs(cr.rate - l.rate) < 5e-7 ? cr.source : `Entered by ${a.userName}`;
    inLines.push({ accountId: acc.id, liability: acc.type === 'liability', currency, foreignBalance: l.foreignCents, rate: l.rate, bookBalance: balances.get(acc.id) ?? 0, source });
  }
  const lines = revalue(inLines, a.org.currency).map((l, i) => ({ ...l, source: inLines[i].source }));
  const refusal = revaluationRefusal(lines);
  if (refusal) throw new HttpError(409, refusal);
  const net = netGain(lines);
  const rid = newId();
  const memo = `Currency revaluation at ${input.date}`;
  const ledger: LedgerLine[] = lines
    .filter((l) => l.difference !== 0)
    .map((l) => ({ accountId: l.accountId, ...side(l.difference), description: `Restated: ${foreignText(l.foreignBalance, l.currency)} at ${l.rate}` }));
  if (net !== 0) ledger.push({ accountId: gl.id, ...side(-net), description: net > 0 ? 'Unrealised exchange gain' : 'Unrealised exchange loss' });
  validateJournal(a, chart, input.date, ledger, { allowArchived: true });
  const jid = newId();
  const stmts: D1PreparedStatement[] = [...journalStmts(db, { id: jid, orgId: a.orgId, date: input.date, sourceType: 'manual', sourceId: rid, memo, createdBy: a.userId, lines: ledger })];
  let reversalId: string | null = null;
  if (input.reverseNextDay) {
    const rdate = nextDay(input.date);
    const back = ledger.map((l) => ({ ...l, debit: l.credit, credit: l.debit }));
    validateJournal(a, chart, rdate, back, { allowArchived: true });
    reversalId = newId();
    stmts.push(
      ...journalStmts(db, { id: reversalId, orgId: a.orgId, date: rdate, sourceType: 'reversal', sourceId: rid, memo: `Reversal of the currency revaluation at ${input.date}`, createdBy: a.userId, lines: back, reversesId: jid }),
      db.prepare('UPDATE fin_journals SET reversed_by_id = ? WHERE id = ? AND org_id = ? AND reversed_by_id IS NULL').bind(reversalId, jid, a.orgId),
    );
  }
  const t = now();
  stmts.push(
    db
      .prepare(
        `INSERT INTO fin_revaluations (id, org_id, number, date, gain_loss_account_id, net_cents, journal_id, reversal_journal_id, note, created_by, created_at)
         VALUES (?, ?, (SELECT COALESCE(MAX(number), 0) + 1 FROM fin_revaluations WHERE org_id = ?), ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(rid, a.orgId, a.orgId, input.date, gl.id, net, jid, reversalId, input.note, a.userId, t),
    ...lines.map((l) =>
      db
        .prepare(
          `INSERT INTO fin_revaluation_lines (id, org_id, revaluation_id, account_id, currency, foreign_cents, rate, rate_source, book_cents, revalued_cents, difference_cents)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(newId(), a.orgId, rid, l.accountId, l.currency, l.foreignBalance, l.rate, l.source.slice(0, 200), l.bookBalance, l.revalued, l.difference),
    ),
    auditStmt(db, { orgId: a.orgId, actorId: a.userId, action: 'revaluation.posted', targetType: 'journal', targetId: jid, after: { date: input.date, netCents: net, accounts: lines.length, reverseNextDay: input.reverseNextDay }, ip: clientIp(c) }),
  );
  await runBatch(db, stmts);
  return c.json({ id: rid, journalId: jid, reversalJournalId: reversalId, netCents: net }, 201);
});

revaluationRoutes.get('/orgs/:org/revaluations/:id', async (c) => {
  const a = await requireOrg(c);
  requirePerm(a, 'accounting', 'view', 'Your role does not include accounting');
  const db = c.env.DB;
  const r = await db.prepare(`${REVAL_SELECT} WHERE r.org_id = ? AND r.id = ?`).bind(a.orgId, c.req.param('id')).first<RevalRow>();
  if (!r) throw notFound('Revaluation');
  const chart = await chartOf(db, a);
  const lines = await db
    .prepare('SELECT account_id, currency, foreign_cents, rate, rate_source, book_cents, revalued_cents, difference_cents FROM fin_revaluation_lines WHERE org_id = ? AND revaluation_id = ? ORDER BY rowid')
    .bind(a.orgId, r.id)
    .all<any>();
  const name = (id: string) => {
    const acc = chart.accounts.get(id);
    return acc ? `${acc.code ? `${acc.code} ` : ''}${acc.name}` : 'Account';
  };
  return c.json({
    ...revalDto(r),
    gainLossAccount: name(r.gain_loss_account_id),
    currency: a.org.currency,
    canReverse: a.perms.accounting.journal && !r.reversed_by_id,
    lines: lines.results.map((l) => ({
      accountId: l.account_id,
      account: name(l.account_id),
      liability: chart.accounts.get(l.account_id)?.type === 'liability',
      currency: l.currency,
      foreignCents: l.foreign_cents,
      rate: l.rate,
      rateSource: l.rate_source,
      bookCents: l.book_cents,
      revaluedCents: l.revalued_cents,
      differenceCents: l.difference_cents,
    })),
  });
});

/** Undo a posted revaluation with a reversing journal, on its own date or a later one (the original never changes). */
revaluationRoutes.post('/orgs/:org/revaluations/:id/reverse', async (c) => {
  const a = await requireOrg(c);
  requirePerm(a, 'accounting', 'journal', 'Your role cannot post journals');
  const { date } = await body(c, z.object({ date: isoDate().nullable().optional() }));
  const db = c.env.DB;
  const r = await db.prepare('SELECT id, number, date, journal_id FROM fin_revaluations WHERE org_id = ? AND id = ?').bind(a.orgId, c.req.param('id')).first<{ id: string; number: number; date: string; journal_id: string }>();
  if (!r) throw notFound('Revaluation');
  if (date && date < r.date) throw new HttpError(400, 'Reverse on the revaluation’s date or later');
  const rev = await reversalStmts(db, a, r.journal_id, { date: date ?? null, memo: `Reversal of the currency revaluation at ${r.date}` });
  await runBatch(db, [
    ...rev.stmts,
    auditStmt(db, { orgId: a.orgId, actorId: a.userId, action: 'revaluation.reversed', targetType: 'journal', targetId: r.journal_id, after: { reversalId: rev.reversalId, date: rev.date }, ip: clientIp(c) }),
  ]);
  return c.json({ reversalId: rev.reversalId, date: rev.date });
});

