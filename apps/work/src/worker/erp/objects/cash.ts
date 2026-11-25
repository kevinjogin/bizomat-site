// Cash scenarios (catalogue module 14, Cash management; owner's brief of 25 Nov 2026, Phase 3 item 3): a saved what-if
// on a Finance workspace's cash forecast, worked out each time by Finance's own forecast (src/worker/fin/reports.ts,
// cashForecast) from the workspace's open invoices, bills and recurring items, and shown beside the forecast as it
// stands. Nothing is posted or changed in Finance. Reading one needs the scenario (ERP roles) and the workspace's books
// (Finance's own reports right there); another company's workspace is read only in a browser session, as consolidation.
import type { Env } from '../../env';
import { HttpError } from '../../lib/util';
import { cashForecast, type CashScenario, type Report } from '../../fin/reports';
import { hasPerm } from '../../fin/access';
import type { ErpAccess } from '../access';
import { maybeFin } from '../suppliers';
import type { RecordRow } from './engine';
import { entityWorkspaces } from './refs';
import { linesOf } from './store';
import { todayIn } from '../../../shared/fin/dates';

type User = { id: string; name: string };

export interface ScenarioForecast {
  scenario: { id: string; number: string; name: string; workspace: string; currency: string; weeks: number; case: string; caseLabel: string } & CashScenario;
  base: Report;
  scenarioReport: Report;
  /** Closing cash of each week: the forecast as it stands, the scenario and the difference. */
  /** Closing cash of each week as it stands and in the scenario; the scenario's opening, money in and money out. */
  weeks: { label: string; base: number; scenario: number; difference: number; opening: number; moneyIn: number; moneyOut: number }[];
  lowest: { base: number; baseWeek: string; scenario: number; scenarioWeek: string };
}

const int = (v: unknown, min: number, max: number, fallback: number) => (typeof v === 'number' && Number.isInteger(v) ? Math.min(max, Math.max(min, v)) : fallback);

/** The scenario's settings from its record and lines, each within its field's bounds. */
export function scenarioOf(data: Record<string, unknown>, lines: Record<string, unknown>[]): CashScenario & { weeks: number } {
  return {
    weeks: int(data.weeks, 4, 26, 13),
    receiptDelayDays: int(data.receiptDelayDays, 0, 365, 0),
    paymentDelayDays: int(data.paymentDelayDays, 0, 365, 0),
    collectPct: typeof data.collectPct === 'number' && Number.isFinite(data.collectPct) ? Math.min(100, Math.max(0, data.collectPct)) : 100,
    includeRecurring: data.includeRecurring !== false,
    adjustments: lines
      .filter((l) => typeof l.date === 'string' && typeof l.amount === 'number')
      .map((l) => ({ date: l.date as string, amount: (l.direction === 'out' ? -1 : 1) * Math.abs(l.amount as number), description: String(l.description ?? '') })),
  };
}

/** The workspace of a scenario, read with the person's own Finance rights (403 with the reason otherwise). */
async function workspaceOf(db: D1Database, a: ErpAccess, user: User, data: Record<string, unknown>, session: boolean) {
  const orgId = typeof data.finWorkspace === 'string' ? data.finWorkspace : '';
  if (!orgId) throw new HttpError(409, 'Choose the scenario’s Finance workspace first');
  const w = (await entityWorkspaces(db, a, user)).find((x) => x.id === orgId);
  if (!w) throw new HttpError(403, 'Its Finance workspace is not this company’s, nor one of a company where you are the owner or an administrator');
  if (!w.own && !session) throw new HttpError(403, 'Another company’s books are read only in a browser, signed in: an API token reaches this company’s own books only');
  const fa = await maybeFin(db, orgId, user);
  if (!fa || !(hasPerm(fa, 'reports', 'view') || hasPerm(fa, 'accounting', 'view'))) throw new HttpError(403, 'You may not read this workspace’s reports in Finance');
  return fa;
}

const CASES: Record<string, string> = { best: 'Best case', expected: 'Expected case', worst: 'Worst case', other: 'Other' };
const caseOf = (data: Record<string, unknown>) => (typeof data.case === 'string' && CASES[data.case] ? data.case : 'other');
/** Each week of a forecast: opening cash, money in (receivables), money out (payables), closing cash. */
const weeksOf = (r: Report) => r.rows.map((x) => ({ label: String(x.cells[0]), opening: Number(x.cells[1]) || 0, moneyIn: Number(x.cells[2]) || 0, moneyOut: Number(x.cells[3]) || 0, closing: Number(x.cells[4]) || 0 }));

export async function scenarioForecast(env: Env, a: ErpAccess, user: User, row: RecordRow, session: boolean): Promise<ScenarioForecast> {
  const db = env.DB;
  const data = JSON.parse(row.data_json || '{}') as Record<string, unknown>;
  const fa = await workspaceOf(db, a, user, data, session);
  // the workspace's own date, as Finance's forecast uses
  const today = todayIn(fa.org.timezone);
  const sc = scenarioOf(data, (await linesOf(db, a.companyId, row.id)) as unknown as Record<string, unknown>[]);
  const [base, what] = await Promise.all([cashForecast(db, fa, { weeks: sc.weeks }, today), cashForecast(db, fa, { weeks: sc.weeks }, today, sc)]);
  const b = weeksOf(base);
  const s = weeksOf(what);
  return {
    scenario: { id: row.id, number: row.number, name: row.title, workspace: fa.org.name, currency: fa.org.currency, case: caseOf(data), caseLabel: CASES[caseOf(data)], ...sc },
    base,
    scenarioReport: what,
    weeks: b.map((x, i) => ({ label: x.label, base: x.closing, scenario: s[i].closing, difference: s[i].closing - x.closing, opening: s[i].opening, moneyIn: s[i].moneyIn, moneyOut: s[i].moneyOut })),
    lowest: { base: Number(base.summary?.lowest ?? 0), baseWeek: String(base.summary?.lowestWeek ?? ''), scenario: Number(what.summary?.lowest ?? 0), scenarioWeek: String(what.summary?.lowestWeek ?? '') },
  };
}

export interface ScenarioComparison {
  workspace: string;
  currency: string;
  weeks: string[];
  /** The forecast as it stands, closing cash by week. */
  base: number[];
  scenarios: { id: string; number: string; name: string; case: string; caseLabel: string; closing: number[]; moneyIn: number[]; moneyOut: number[]; lowest: number; lowestWeek: string; totalIn: number; totalOut: number }[];
}

/**
 * Scenarios of one Finance workspace side by side (best, expected and worst cases, or any others), each worked out over
 * the longest horizon among them, beside the forecast as it stands.
 */
export async function compareScenarios(env: Env, a: ErpAccess, user: User, rows: RecordRow[], session: boolean): Promise<ScenarioComparison> {
  const db = env.DB;
  const datas = rows.map((r) => JSON.parse(r.data_json || '{}') as Record<string, unknown>);
  const orgs = new Set(datas.map((d) => d.finWorkspace));
  if (orgs.size !== 1) throw new HttpError(400, 'Compare scenarios of the same Finance workspace');
  const fa = await workspaceOf(db, a, user, datas[0], session);
  const today = todayIn(fa.org.timezone);
  const settings = await Promise.all(rows.map(async (r, i) => scenarioOf(datas[i], (await linesOf(db, a.companyId, r.id)) as unknown as Record<string, unknown>[])));
  const weeks = Math.max(...settings.map((x) => x.weeks));
  const base = weeksOf(await cashForecast(db, fa, { weeks }, today));
  const scenarios = await Promise.all(
    rows.map(async (r, i) => {
      const rep = await cashForecast(db, fa, { weeks }, today, settings[i]);
      const w = weeksOf(rep);
      return {
        id: r.id,
        number: r.number,
        name: r.title,
        case: caseOf(datas[i]),
        caseLabel: CASES[caseOf(datas[i])],
        closing: w.map((x) => x.closing),
        moneyIn: w.map((x) => x.moneyIn),
        moneyOut: w.map((x) => x.moneyOut),
        lowest: Number(rep.summary?.lowest ?? 0),
        lowestWeek: String(rep.summary?.lowestWeek ?? ''),
        totalIn: w.reduce((n, x) => n + x.moneyIn, 0),
        totalOut: w.reduce((n, x) => n + x.moneyOut, 0),
      };
    }),
  );
  return { workspace: fa.org.name, currency: fa.org.currency, weeks: base.map((x) => x.label), base: base.map((x) => x.closing), scenarios };
}
