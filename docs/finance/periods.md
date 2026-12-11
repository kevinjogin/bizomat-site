# Financial periods and the year-end close

Batch B2, first release (11 Dec 2026). Code: `apps/work/src/shared/fin/periods.ts` (the rules),
`apps/work/src/worker/fin/routes-periods.ts` (the API), `apps/work/src/client/fin/Periods.tsx` (Accounting, "Periods
and year end"); migration `0054_fin_periods.sql`; tests `apps/work/test/fin-periods.test.ts`.

## Design

- **One lock date.** Every posting path already refuses a date on or before `fin_orgs.lock_date`. Periods are built on
  it rather than beside it: closing a month moves the lock date to the month's last day (every earlier open month
  closes with it); reopening a month moves it to the day before the month (every later month opens with it). A month
  whose lock date falls inside it shows as "Partly locked" (a lock date set by hand on the Lock date card).
- **Periods** are the calendar months of the workspace's financial year (`fy_start_month`).
- **Open items** shown before closing, by month, from the workspace's own records: transactions in draft or awaiting
  approval, invoices in draft, bills and expense claims in draft or awaiting approval, credit notes in draft, bank
  statement lines not reconciled. Closing with any of them answers 409 `OPEN_ITEMS` with the counts; the person can
  close anyway (`confirm: true`), and the counts are kept with the event.
- **Year-end close** needs the year to have ended. It closes every month of the year (the lock date never moves back),
  records the year's profit (income less expenses of posted journals) in `fin_year_closes`, and posts **no closing
  journal**: the balance sheet already carries each earlier year's profit into retained earnings
  (`worker/fin/reports.ts`), so a closing journal would empty the year's profit and loss.
- **A closed year stays locked:** no month inside it can be reopened and the Lock date card refuses a date before its
  end. Reopening a year needs a reason, latest closed year first; it opens the year's last month only.
- **Who:** anyone who sees Accounting sees the periods; closing and reopening need the Finance permission "Lock
  periods" (`accounting.lock`). Reopening needs a reason of at least 10 characters.
- **History:** `fin_period_events` (append only: no updates) and the audit trail (`period.month_closed`,
  `period.month_reopened`, `period.year_closed`, `period.year_reopened`). The lock date is changed only if nobody else
  changed it in between (409 otherwise).

## Not built

Multiple accounting books and budget versions are later B2 releases; foreign currency revaluation is in `revaluation.md`. Period close does
not lodge or prepare any return.
