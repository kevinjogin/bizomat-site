# Supplier payment runs and the ABA bank file

Batch B2 (11 Dec 2026). Code: `apps/work/src/shared/fin/aba.ts` (the file), `apps/work/src/worker/fin/routes-payment-runs.ts`
(the API), `apps/work/src/client/fin/PaymentRuns.tsx` (Finance, Purchases, Payment runs; a supplier's Bank details for
payments); migration `0055_fin_payment_runs.sql`; tests `apps/work/test/fin-payment-runs.test.ts`. Business workspaces
only.

BIZOMAT makes the file and records the payments the business says its bank made. It never connects to a bank, never
sends money and never submits the file.

## Suppliers' bank details (`fin_payee_accounts`)

- Proposed by anyone who creates bills (`purchases.create`); approved or rejected (with a reason) by someone who approves
  bills (`purchases.approve`) **other than the proposer**; withdrawn by the proposer. One active and one pending set per
  supplier; approving replaces the active set (kept, status `replaced`). Customers have none.
- People who do not approve bills see the account number masked (`maskAccount`). The audit trail records only the BSB
  and the masked number.
- The screen tells the approver to confirm a change by phone on a number already held.

## Bank file settings (`fin_aba_settings`)

Per bank account, managed by people with `settings.manage`: BSB and number, account name, the bank's three-letter code,
the APCA user id and user name from the bank, the remitter name on suppliers' statements, the description, and an
optional balancing debit (only for banks that ask for one).

## Runs (`fin_payment_runs`, `fin_payment_run_lines`)

1. **Draft** (`purchases.create`, with `purchases.view` = all): the paying bank account, the pay date and the bills
   (approved or part paid, something still due, not in another open run), each amount at most what is still due.
   Numbered `PAY-0001`.
2. **Approved** by someone who approves bills, not the preparer; every supplier needs active bank details, which are
   fixed on the lines at approval.
3. **Bank file made**: `GET .../aba` (approvers only) writes the Direct Entry file: 120-character records, CRLF; a
   descriptive record (bank code, user name, APCA id, description, process date DDMMYY), one credit (code 50) per bill
   with the bill's supplier reference (or number) as the lodgement reference, an optional balancing debit (code 13),
   and the file total record. Text is reduced to the characters banks accept. Every download is audited.
4. **Payments recorded** (approvers): Finance's own `addPayment` for each line not yet recorded, dated the pay date,
   reference the run's number. A line that fails (for example a period now closed) is reported and can be retried.
5. **Cancelled** with a reason, until any payment is recorded; a warning shows when a file was already made.
