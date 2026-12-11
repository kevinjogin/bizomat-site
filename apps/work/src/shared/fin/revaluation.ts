// Foreign currency revaluation (batch B2; docs/finance/revaluation.md). A Finance workspace keeps its books in one
// currency. An asset or liability account that stands for money held or owed in another currency (a US dollar bank
// account, a loan in euros) is marked with that currency; at a date, the person enters what the account holds in that
// currency (from the bank or lender's statement) and the rate, and the account is restated in the workspace's currency.
// The difference from the book balance is an unrealised exchange gain or loss, posted as one journal against an income
// or expense account the person chooses. Nothing is fetched from a market: rates are the person's, or the company's own
// exchange rates (Organisation structure).

import { currencyInfo } from '../money';

/** Asset and liability subtypes that may be held in another currency. AR, AP, GST and claims are kept per contact in the
 * workspace's currency, so they are not revalued here. */
export const REVALUABLE_SUBTYPES = ['bank', 'cash', 'current_asset', 'investment', 'credit_card', 'loan', 'current_liability', 'non_current_liability'] as const;

/** The most a rate may be, and its decimal places. */
export const MAX_RATE = 1_000_000;
export const RATE_DECIMALS = 6;

export function validRate(rate: unknown): rate is number {
  return typeof rate === 'number' && Number.isFinite(rate) && rate > 0 && rate <= MAX_RATE && Math.abs(Math.round(rate * 10 ** RATE_DECIMALS) - rate * 10 ** RATE_DECIMALS) < 1e-6;
}

/**
 * An amount in the foreign currency's minor units, restated in the workspace currency's minor units at `rate` (units of
 * the workspace currency for one unit of the foreign currency), rounded half away from zero.
 */
export function restate(foreignMinor: number, rate: number, foreign: string, base: string): number {
  const fDigits = currencyInfo(foreign)?.minor ?? 2;
  const bDigits = currencyInfo(base)?.minor ?? 2;
  const v = foreignMinor * rate * 10 ** (bDigits - fDigits);
  const r = Math.round(Math.abs(v) + 1e-9) * Math.sign(v);
  return r === 0 ? 0 : r;
}

export interface RevalInputLine {
  accountId: string;
  /** Liability accounts are credit balances: true makes the restated balance negative (debit minus credit). */
  liability: boolean;
  currency: string;
  /** What the account holds (asset) or owes (liability) in the foreign currency, in its minor units; may be negative
   * for an overdrawn bank account. */
  foreignBalance: number;
  rate: number;
  /** The book balance in the workspace's currency at the date, debit minus credit. */
  bookBalance: number;
}

export interface RevalLine extends RevalInputLine {
  /** The restated balance, debit minus credit. */
  revalued: number;
  /** revalued minus book: positive is a debit to the account (a gain on an asset, a loss on a liability). */
  difference: number;
}

export function revalue(lines: RevalInputLine[], base: string): RevalLine[] {
  return lines.map((l) => {
    const natural = restate(l.foreignBalance, l.rate, l.currency, base);
    const revalued = l.liability ? -natural : natural;
    return { ...l, revalued, difference: revalued - l.bookBalance };
  });
}

/** The gain (positive) or loss (negative) of a set of lines: what the accounts gained in value, debit minus credit. */
export function netGain(lines: RevalLine[]): number {
  return lines.reduce((s, l) => s + l.difference, 0);
}

/** Why a revaluation cannot be posted, or null. */
export function revaluationRefusal(lines: RevalLine[]): string | null {
  if (!lines.length) return 'Mark at least one account as held in another currency first.';
  if (lines.every((l) => l.difference === 0)) return 'Every account is already at this rate: there is nothing to post.';
  return null;
}

/** The day after a YYYY-MM-DD date. */
export function nextDay(date: string): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
}

/** An amount in a currency's minor units as text with its code: "USD 1,234.50". */
export function foreignText(minor: number, currency: string): string {
  const digits = currencyInfo(currency)?.minor ?? 2;
  const v = (minor / 10 ** digits).toLocaleString('en-AU', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return `${currency} ${v}`;
}
