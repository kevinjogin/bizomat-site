// Dates by whole days and months, and a fixed asset's depreciation schedule (catalogue 18): pure functions of the
// asset's own fields, shared by the hooks (computed fields), the postings to Finance and the disposals. A disposal of
// part of an asset, once posted, is kept on the asset as a cut (data.cuts): from its month on, the schedule depreciates
// only what is left, and the cost, residual value and depreciation to date go down by the share disposed of.

import type { Data } from './engine';

export function addDays(date: string, n: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** The same day n months on (the month's last day when it has fewer days). */
export function addMonths(date: string, n: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const total = y * 12 + (m - 1) + n;
  const ny = Math.floor(total / 12);
  const nm = total % 12;
  const last = new Date(Date.UTC(ny, nm + 1, 0)).getUTCDate();
  return `${ny}-${String(nm + 1).padStart(2, '0')}-${String(Math.min(d, last)).padStart(2, '0')}`;
}

/** Whole months between two dates (from the first's month to the second's, both included). */
export function monthsBetween(from: string, to: string): string[] {
  const out: string[] = [];
  let [y, m] = from.split('-').map(Number);
  const [ty, tm] = to.split('-').map(Number);
  for (let i = 0; i < 600 && (y < ty || (y === ty && m <= tm)); i++) {
    out.push(`${y}-${String(m).padStart(2, '0')}`);
    m++;
    if (m > 12) {
      m = 1;
      y++;
    }
  }
  return out;
}

export const monthEnd = (ym: string) => {
  const [y, m] = ym.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
};

/** The month before a month (YYYY-MM). */
export const monthBefore = (ym: string) => addMonths(`${ym}-01`, -1).slice(0, 7);

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const monthName = (ym: string) => `${MONTHS[Number(ym.slice(5, 7)) - 1] ?? ym} ${ym.slice(0, 4)}`;

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const str = (v: unknown) => (typeof v === 'string' ? v : '');

// ------------------------------------------------------------------ depreciation

export interface DepRow {
  month: string;
  depreciation: number;
  accumulated: number;
  bookValue: number;
  /** The cost still held that month (less than the cost after part of the asset was disposed of). */
  cost: number;
}

/** Part of an asset disposed of and posted: from its month on, the schedule depreciates what is left. */
export interface Cut {
  disposal: string;
  month: string;
  /** The share of what the asset held before it, in hundredths of a percent (10000: all of it). */
  bp: number;
}

/** Where an asset stands at the start of a month: what it still holds and the depreciation on that. */
export interface Position {
  cost: number;
  residual: number;
  accumulated: number;
  bookValue: number;
  /** The share of the asset still held, in hundredths of a percent. */
  heldBp: number;
}

/** A share (hundredths of a percent of 10000) of an amount in cents, to the cent; all of it at 10000. */
export const shareOf = (amount: number, bp: number) => (bp >= 10000 ? amount : Math.round((amount * bp) / 10000));

/** The asset's posted partial (and whole) disposals, in the order they were posted. */
export function cutsOf(d: Data): Cut[] {
  const raw = Array.isArray(d.cuts) ? (d.cuts as unknown[]) : [];
  return raw
    .filter((c): c is Cut => !!c && typeof c === 'object' && typeof (c as Cut).month === 'string' && /^\d{4}-\d{2}$/.test((c as Cut).month) && Number.isInteger((c as Cut).bp) && (c as Cut).bp >= 1 && (c as Cut).bp <= 10000)
    .map((c) => ({ disposal: str(c.disposal), month: c.month, bp: c.bp }));
}

/**
 * The schedule month by month, never below the residual value, and where the asset stands. With `until` (a month), it
 * stops before depreciating that month, after taking every cut up to and including it.
 */
function walk(d: Data, until?: string): { rows: DepRow[]; at: Position } {
  // a stable sort keeps two cuts of the same month in the order they were posted
  const cuts = cutsOf(d).sort((x, y) => (x.month < y.month ? -1 : x.month > y.month ? 1 : 0));
  let cost = Math.max(0, num(d.cost));
  let residual = Math.min(Math.max(0, num(d.residualValue)), cost);
  let acc = 0;
  let held = 10000;
  let next = 0;
  const cutTo = (month: string) => {
    while (next < cuts.length && cuts[next].month <= month) {
      const bp = cuts[next].bp;
      cost -= shareOf(cost, bp);
      residual -= shareOf(residual, bp);
      acc -= shareOf(acc, bp);
      held = (held * (10000 - bp)) / 10000;
      next++;
    }
  };
  const rows: DepRow[] = [];
  const life = Math.max(1, Math.round(num(d.usefulLifeMonths)));
  const start = str(d.depreciationStart) || str(d.acquisitionDate);
  if (start && num(d.cost) > 0) {
    const months = monthsBetween(start, addMonths(start, life - 1));
    const dvRate = d.method === 'diminishing_value' ? (num(d.dvRatePct) > 0 ? num(d.dvRatePct) / 100 : 2 / (life / 12)) : 0;
    for (let i = 0; i < months.length; i++) {
      if (until && months[i] >= until) break;
      cutTo(months[i]);
      const base = cost - residual;
      let dep: number;
      if (d.method === 'diminishing_value') dep = i === months.length - 1 ? base - acc : Math.round(((cost - acc) * dvRate) / 12);
      else dep = i === months.length - 1 ? base - acc : Math.round(base / life);
      dep = Math.max(0, Math.min(dep, base - acc));
      acc += dep;
      rows.push({ month: months[i], depreciation: dep, accumulated: acc, bookValue: cost - acc, cost });
    }
  }
  cutTo(until ?? '9999-12');
  return { rows, at: { cost, residual, accumulated: acc, bookValue: cost - acc, heldBp: held } };
}

/** Monthly depreciation from the start month to the end of the useful life, never below the residual value. */
export function depreciationSchedule(d: Data): DepRow[] {
  return walk(d).rows;
}

/** Where the asset stands at the start of a date's month: depreciation of the months before, cuts up to that month. */
export function positionAt(d: Data, date: string): Position {
  return walk(d, date.slice(0, 7)).at;
}

/** Depreciation to the end of the month before a date (whole months), on what the asset still holds. */
export function accumulatedAt(d: Data, date: string): number {
  return positionAt(d, date).accumulated;
}
