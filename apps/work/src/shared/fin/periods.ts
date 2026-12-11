// Financial periods and the year-end close (batch B2, first release; docs/finance/periods.md). A period is a calendar
// month of the workspace's financial year. Closing is built on the workspace's one lock date, which every posting path
// already checks: closing a month moves the lock date to its last day (so every earlier month is closed with it), and
// reopening a month moves it back to the day before that month. Nothing here posts to the ledger: the balance sheet
// already carries each earlier year's profit into retained earnings, so the year-end close posts no closing journal.

import { addDays, addMonths, endOfMonth, fyStart } from './dates';

export type PeriodStatus = 'closed' | 'partly' | 'open';

export interface PeriodInfo {
  /** YYYY-MM */
  month: string;
  from: string;
  to: string;
  status: PeriodStatus;
  /** The month has ended (its last day is before today). */
  ended: boolean;
}

/** The twelve months of the financial year that starts on `start` (YYYY-MM-01). */
export function periodsOfYear(start: string, lockDate: string | null, today: string): PeriodInfo[] {
  const out: PeriodInfo[] = [];
  for (let i = 0; i < 12; i++) {
    const from = addMonths(start, i);
    const to = endOfMonth(from);
    const status: PeriodStatus = lockDate && lockDate >= to ? 'closed' : lockDate && lockDate >= from ? 'partly' : 'open';
    out.push({ month: from.slice(0, 7), from, to, status, ended: to < today });
  }
  return out;
}

export function monthStart(month: string): string {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error('Use a month as YYYY-MM');
  return `${month}-01`;
}

/** Why a month cannot be closed, or null. The new lock date is its last day. */
export function closeMonthRefusal(month: string, lockDate: string | null, today: string): string | null {
  const to = endOfMonth(monthStart(month));
  if (to >= today) return 'A month can be closed once it has ended.';
  if (lockDate && lockDate >= to) return 'This month is already closed.';
  return null;
}

/**
 * Why a month cannot be reopened, or null. Reopening a month reopens every later month with it (the lock date moves
 * to the day before the month), so a month inside a closed year needs the year reopened first.
 */
export function reopenMonthRefusal(month: string, lockDate: string | null, closedYears: { start: string; end: string }[]): string | null {
  const from = monthStart(month);
  if (!lockDate || lockDate < from) return 'This month is open.';
  const year = closedYears.find((y) => y.end >= from);
  if (year) return `The financial year ending ${year.end} is closed. Reopen the year first.`;
  return null;
}

/** The lock date after reopening `month`: the day before it. */
export function lockAfterReopen(month: string): string {
  return addDays(monthStart(month), -1);
}

/** Why the financial year starting `start` cannot be closed, or null. */
export function closeYearRefusal(start: string, startMonth: number, today: string, closedYears: { start: string }[]): string | null {
  if (fyStart(start, startMonth) !== start) return 'Choose the first day of a financial year.';
  const end = addDays(addMonths(start, 12), -1);
  if (end >= today) return 'A financial year can be closed once it has ended.';
  if (closedYears.some((y) => y.start === start)) return 'This year is already closed.';
  return null;
}

/** Why a closed year cannot be reopened, or null: a later closed year must be reopened first. */
export function reopenYearRefusal(start: string, closedYears: { start: string }[]): string | null {
  if (!closedYears.some((y) => y.start === start)) return 'This year is not closed.';
  if (closedYears.some((y) => y.start > start)) return 'A later financial year is closed. Reopen it first.';
  return null;
}

/** The checks shown before a month or year is closed; any of them above zero asks the person to confirm. */
export const CLOSE_CHECKS = {
  draftTransactions: 'Money in or out not yet posted (draft or awaiting approval)',
  draftInvoices: 'Invoices still in draft',
  billsToApprove: 'Supplier bills in draft or awaiting approval',
  claimsToApprove: 'Expense claims in draft or awaiting approval',
  draftCreditNotes: 'Credit notes still in draft',
  unmatchedBankLines: 'Bank statement lines not reconciled',
} as const;
export type CloseCheck = keyof typeof CLOSE_CHECKS;
export type CheckCounts = Record<CloseCheck, number>;

export function emptyChecks(): CheckCounts {
  return Object.fromEntries(Object.keys(CLOSE_CHECKS).map((k) => [k, 0])) as CheckCounts;
}

export function openItems(c: CheckCounts): number {
  return Object.values(c).reduce((s, n) => s + n, 0);
}
