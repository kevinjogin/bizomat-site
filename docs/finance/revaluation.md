# Foreign currency revaluation

Batch B2 (11 Dec 2026). Code: `apps/work/src/shared/fin/revaluation.ts` (the calculation),
`apps/work/src/worker/fin/routes-revaluation.ts` (the API), `apps/work/src/client/fin/Revaluation.tsx` (Finance,
Accounting, "Currency revaluation"); migration `0058_fin_revaluation.sql`; tests `apps/work/test/fin-revaluation.test.ts`.

A Finance workspace keeps its books in one currency. Revaluation restates the accounts that stand for money held or owed
in another currency and posts the difference as an unrealised exchange gain or loss. BIZOMAT fetches no market rates.

## Data model

- `fin_fx_accounts` (org, account, currency): an account held in another currency. Only bank, cash, current asset,
  investment, credit card, loan and current or non-current liability accounts, never a system account (receivables,
  payables, GST, claims), never the workspace's own currency. The currency is fixed once the account has been revalued.
- `fin_revaluations`: number (`REV-0001`), date, the gain or loss account, the net amount, the journal and, when chosen,
  the reversing journal dated the next day. `fin_revaluation_lines`: per account, the foreign amount (minor units), the
  rate, where it came from, the book balance, the revalued balance and the difference. Both are written once (UPDATE
  refused by trigger). Whether a revaluation was reversed is read from its journal (`reversed_by_id`), never stored twice.

## Calculation

- `revalued = round(foreign × rate × 10^(workspace digits − foreign digits))`, half away from zero; a liability is a
  credit balance, so its revalued balance is the negative of that. `difference = revalued − book balance` (debit minus
  credit, journals dated on or before the date). Example: a USD account with US$1,000.00 and a book balance of A$1,500.00,
  at 1.6, is revalued to A$1,600.00: a gain of A$100.00 (debit the account, credit the gain or loss account).
- A rate is the workspace's currency for one unit of the foreign currency, above zero, at most six decimal places.
- The screen fills in the company's own exchange rate on the date (Organisation structure, Exchange rates: `rateFor`,
  latest on or before it, either way round) when the workspace belongs to a company, else the rate used last. The line
  records "Company exchange rate FX-… on …" when the rate posted equals it, otherwise "Entered by <name>".

## Workflow and rules

1. Mark the accounts (`accounting.manage`).
2. Choose the date (today at the latest) and rates, enter each account's balance in its currency; the screen shows the
   result as it is typed (the same shared code the server uses).
3. **Post** (`accounting.journal`): the server reads the book balances again, refuses when nothing changes, and posts one
   journal through Finance's `validateJournal` and `journalStmts` (source `manual`, the revaluation's id): one line per
   account that changed, and the net to the chosen income or expense account. A date on or before the lock date is
   refused, as for every journal. With **Reverse it on the next day**, a reversing journal dated the day after is posted
   in the same batch (also refused in a locked period).
4. **Reverse** later (`accounting.journal`): `reversalStmts`, on the revaluation's date or a later one.

No second approver: a revaluation moves no money or stock, and a manual journal with the same lines needs none. The
person who posted it is recorded on the revaluation and in the audit trail (`revaluation.posted`,
`revaluation.reversed`, `account.currency_set`, `account.currency_cleared`).

## Not built

Invoices and bills are kept in the workspace's currency, so receivables and payables in another currency are not
revalued; realised gains on settlement are not separated; no market rates are fetched. Multiple accounting books and
budget versions are later B2 releases.
