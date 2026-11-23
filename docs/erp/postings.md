# Postings to Finance's ledger from BIZOMAT ERP

Batch 2, item 1 (owner's request of 20 Nov 2026: "Posting to Finance's ledger (depreciation, payroll, revenue)"), and
disposals of fixed assets (batch 3, workstream 1). Code: `apps/work/src/worker/erp/objects/postings.ts` and
`disposals.ts` (the schedule in `schedule.ts`; the link from Finance's journals back to the ERP in `journal-links.ts`);
the screens in `apps/work/src/client/system/erp/objects` (`ModuleArea.tsx`, `Postings.tsx`) and Finance's journal list
(`apps/work/src/client/fin/Accounting.tsx`); migrations `0041_erp_batch2.sql` and `0043_erp_disposals.sql`; tests
`apps/work/test/erp-postings.test.ts`, `apps/work/test/erp-disposals.test.ts`, `apps/work/test-node/erp-disposals.test.ts`
and the screens at desktop and phone width in `apps/work/e2e/erp-disposals.spec.ts`. For the people who use it, the
Knowledge Centre's Fixed assets guide (`src/data/learn/guides/fixed-assets.ts`, `/learn/#fixed-assets`) walks through
registering an asset, posting its depreciation, and disposing of it with the example below, and its diagram
(`src/assets/learn/asset-disposal.svg`) shows the steps and the journal.

## The decision on accounts

The owner was asked which accounts to post to. Rather than fix accounts in code, **each company chooses its own** on the
Finance postings tab of Fixed assets, Payroll and Revenue recognition (`/erp/c/<company>/m/<module>/postings`). The
screen suggests an account from the company's chart by name and type (for example 416 Depreciation, 790 Less
accumulated depreciation, 477 Wages and salaries, 478 Superannuation, 825 PAYG withholding payable, 826 Superannuation
payable, the default bank account for net pay, the default income account for earned revenue). A suggestion is only
shown: nothing posts until an ERP administrator or a finance controller (who can see the chart in Finance) saves the
accounts. Deferred revenue has no account in the starter chart, so the company adds one in Finance (for example "Income
in advance", a current liability) and chooses it.

| Part | Kind of account | Debit or credit |
| --- | --- | --- |
| Depreciation expense | Expense | Debit, each month |
| Accumulated depreciation | Asset (contra) | Credit, each month |
| Wages and salaries expense | Expense | Debit, gross pay |
| Employer contribution expense (when used) | Expense | Debit, the employer's contribution |
| Tax withheld payable (when used) | Liability | Credit, tax withheld |
| Employer contribution payable (when used) | Liability | Credit, the employer's contribution |
| Other deductions payable (when used) | Liability | Credit, other deductions |
| Net pay owed or paid from | Liability or asset | Credit, net pay (a wages payable account, or the bank account paid from) |
| Deferred revenue | Liability | Debit, each earned month (credit, once, when the invoiced amount is moved there) |
| Revenue earned | Income | Credit, each earned month (debit, once, when the invoiced amount is moved to deferred revenue) |
| Asset cost (disposals; unless the asset names its own cost account) | Asset | Credit, the cost of what is disposed of |
| Disposal proceeds (clearing) (when used) | Asset or liability | Debit, the proceeds before tax |
| Disposal costs (clearing) (when used) | Asset, liability or expense | Credit, the costs of the disposal before tax |
| Gain on disposal (when used) | Income | Credit, a gain |
| Loss on disposal (when used) | Expense or income | Debit, a loss |

A disposal also debits the accumulated depreciation accounts, with what the asset's own depreciation journals credited
them (its share of it): no role is chosen for that. The starter chart has no clearing, gain or loss account: the company
adds them in Finance (for example "Disposal proceeds clearing", a current asset; "Gain on disposal of assets", other
income; "Loss on disposal of assets", other expense) and chooses them. The cost account is suggested from the fixed
asset accounts (710 Office equipment first); an asset may name its own (Cost account in Finance, for example 730).

## What posts, and when

- **Fixed assets** (in service, disposed or written off): Post depreciation to Finance with a date. Every month of the
  asset's depreciation schedule that ends on or before the date (and before the disposal month) and is not posted yet
  gets one journal dated the month's last day. Post every asset's depreciation does the same for all assets (the
  Finance postings tab).
- **Pay runs** (approved or paid): Post to Finance makes one journal dated the pay date. A payslip whose net pay is not
  its gross less tax withheld and deductions is refused. BIZOMAT makes no payment: the journal records the cost and what
  is owed.
- **Revenue schedules** (active or completed): Post earned revenue to Finance with a date: each month that ends on or
  before it moves its share from deferred revenue to revenue. Move the invoiced amount to deferred revenue posts, once,
  the whole amount from revenue to deferred revenue, for an invoice that went to revenue. Post every schedule's earned
  revenue does the same for all schedules.
- **Disposals** (a record of Fixed assets, `fa_disposal`: sold, traded in, scrapped, retired from use, lost or stolen,
  given away, other; with its date, reason, buyer, proceeds before tax, costs, tax code, files, and the share of what the
  asset still holds, 100% by default): drafted by a finance controller (or with the asset's Record a disposal or Write
  off), approved by someone who neither started it nor changed its draft (segregation of duties: the history's
  `record.updated` lines say who changed it; alone in the company, the exception is recorded), then Post the
  disposal to Finance makes one journal dated the disposal's date (the first open day when it is locked):

  | Line | Debit | Credit |
  | --- | --- | --- |
  | Each accumulated depreciation account the asset's depreciation journals credited | its share of what they credited | |
  | Disposal proceeds (clearing) | the proceeds before tax | |
  | The asset's cost account | | its share of the cost |
  | Disposal costs (clearing) | | the costs before tax |
  | Gain on disposal, or loss on disposal | a loss | a gain |

  The gain or loss is the proceeds less the costs less the book value (the cost less the depreciation). For example, a
  router of 24,000.00 over 24 months, nine months posted (9,000.00), sold for 16,500.00 with 300.00 of costs: book value
  15,000.00, a gain of 1,200.00. The asset is then Disposed (sold, traded in, given away) or Written off (the others),
  depreciation stops at the disposal's month, and its Disposal field and Related list name the disposal; the disposal's
  Finance tab shows its journal.
- **On screen:** Fixed assets has a Disposals tab (the list, with search, filters and CSV, and each disposal's page with
  its steps, actions, files, comments and history). Preview the journal shows the lines the journal would post, account
  by account, with their totals (equal when it balances), the date, the gain or loss and any warning (a cost account
  holding less than the cost taken out), in the Finance workspace's currency, posting nothing. Post the disposal to
  Finance shows the posted lines the same way, with Open in Finance. An asset's Details tab lists its disposals with
  their status (an approved one waiting to be posted says so); the Finance postings tab has a section of accounts for
  depreciation and one for disposals, each saved on its own.
- **Tax on a disposal** is never in its journal. With Proceeds set to Invoice the buyer from here, Make the buyer's draft
  invoice (or posting, if it is not made yet) makes one draft invoice to the buyer in Finance through Finance's own
  `createDoc`, once per key, for the proceeds before tax on the disposal proceeds account, with the tax code given (for
  example GST), dated the disposal's date (today when that is locked). Approved in Finance, it credits the clearing account with the proceeds and
  GST with the tax, like any sale, so the BAS worksheet counts it on either basis. With Already recorded in Finance, the
  money received is entered in Finance against the clearing account. The costs' bill or payment is entered in Finance
  against the costs clearing account. While a draft invoice is made, the disposal cannot go back to draft or be
  cancelled (void it in Finance first), and posting checks that the invoice's amount before tax is the proceeds. The
  invoice is made once per disposal: once voided it is not made again, so a disposal invoiced from here is posted as it
  is, or its invoice voided and the disposal cancelled and recorded again. Made after posting, the invoice is for the
  proceeds the journal posted (in the workspace's currency), never converted again.
- **Part of an asset:** a share below 100% takes that share of the cost, of the residual value and of the depreciation
  to the disposal's month; from that month the asset is depreciated on what is left (Share still held), and its schedule
  shows it. The last part is disposed of at 100%.

## Rules

- **Finance's own code:** journals are built and checked by `validateJournal` and written by `journalStmts`
  (`src/worker/fin/ledger.ts`): balanced, accounts of the workspace, not archived, never into a locked period. They are
  manual journals (`source_type` 'manual', `source_id` the ERP record) whose memo starts with "BIZOMAT ERP:", in
  Finance's audit log as `journal.posted` with the source.
- **Who:** the ERP side needs the record's role (fixed assets and revenue: finance controller or ERP administrator;
  pay runs: the HR manager, a finance controller or an ERP administrator); the Finance side needs a role that may post
  journals (owner, administrator or accountant). Both must pass.
- **Once:** each journal writes one row per month (or per pay run, or the deferral) to `erp_integration_events` (kind
  `finance.journal`, key `fin:<company>:<object>:<record>:<part>`) in the same transaction. A second attempt, at the same
  moment or later, fails on that key and posts nothing.
- **Locked periods:** months on or before the workspace's lock date are posted together in one journal on the first open
  day, and the memo says so. A pay run in a locked period is posted on the first open day the same way.
- **Currency:** a record in another currency than the workspace's is converted at the company's own exchange rate (Organisation structure, Exchange rates) on the record's own date (the asset's acquisition, the revenue's start, the pay date), the same rate for every journal of it, so the accounts it posts to net to nothing; the memo names the rate; with no rate it is refused (`docs/erp/consolidation.md`).
- **Reversing:** Reverse Finance postings reverses each journal once (a second request at the same moment is refused)
  through Finance's `reversalStmts`, dated the original's date, or today where the original is in a locked period (the
  first open day when today is locked too), and frees the record's keys, so it can be posted again. A journal reversed in Finance itself no longer counts
  for the guards at once, and its month is posted again by the next posting, however many times that happens.
- **Reversing a disposal:** Reverse the disposal (a reason is needed) reverses its journal the same way and, in the same
  transaction, puts the disposal back to approved and the asset back as it was (in service, or as an asset disposed of
  before disposals were posted). A disposal's journal reversed in Finance itself is noticed at the next action on the
  asset or the disposal (and by Post every asset's depreciation on the Finance postings tab), and the same is put back
  then, with no second reversal. A reversal also refuses when the asset's depreciation was posted or reversed at the
  same moment. The buyer's draft invoice stays in Finance. A part is reversed only once the depreciation worked out on
  what was left is reversed (the asset's Reverse Finance postings then reverses only the months from that part on), and
  only the latest disposal of an asset first. A journal reversed in Finance itself is put back in the same order: while
  a later disposal of the asset is posted, or (for a part) depreciation from its month on, the disposal stays posted in
  the ERP and is said to wait; the asset's depreciation, the postings run for it and its other disposals' approval,
  preview and posting are refused with what to reverse first. Reverse the disposal on the later one and the asset's
  Reverse Finance postings stay open, and the disposal is put back at the next action after them (both do it at once).
  Each of these orders is checked again inside the transaction that puts it back.
- **Guards:** a fixed asset with posted depreciation, or with part of it disposed of, cannot change its cost, residual
  value, life, method, rate or dates until those are reversed. A disposal is approved and posted only while the asset's
  depreciation is posted for every month before the disposal's month and for none from it on, and posting also refuses
  when the depreciation in Finance does not agree with the schedule. What is posted is what was approved: approving
  keeps the cost and depreciation the disposal takes, and posting refuses (and the preview says so) when another
  disposal of part of the asset, posted or reversed since, changes them, until the disposal is approved again. Approval
  is refused to anyone who started the disposal or changed its draft. With the
  buyer to be invoiced, the buyer, the right to create invoices and the tax code are checked before anything is posted.
  The journal, its key, what it took (`erp_fa_disposals`), the disposal's and the asset's new state and the checks that
  none of them, nor the asset's depreciation, changed meanwhile are one transaction (a month of depreciation posted for
  the disposal's month or later at any moment fails it, and so does one posted after a part's month when that part is
  reversed); the database refuses a second live
  disposal of all of an asset. While all of an asset is disposed of, its depreciation is not reversed. A posted pay run
  cannot go back to worked out, and a revenue schedule with journals cannot be cancelled, until reversed.
- **Assets disposed of with the old step** (Record disposal and Write off, retired with this release: they now make or
  open a draft disposal) keep their status; a disposal of them may be posted, dated in the month recorded and at 100%,
  and reversing it leaves them as they were. A disposal date or proceeds typed with the old step on an asset still in
  service no longer applies: it is cleared at the asset's next save (and when a disposal of it is reversed), and its
  history keeps the old value. Migration 0043 changes no rows (it only adds a table), so rows are not cleared before
  then: until that save the asset's page still shows them, but no check or posting uses them while it is in service.
- **History:** each posting and reversal is in the record's history; changes to the posting accounts in the ERP's
  history (`postings.accounts`).

## Links between the ERP and Finance

- **From the record:** the Finance tab of a fixed asset, a disposal, a pay run, a revenue schedule or a cost allocation
  lists its journals (number, date, what each covers, amount, posted or reversed). Open these journals in Finance opens
  Finance's journal list showing only that record's journals and their reversals (`?source=<record id>`, a filter
  Finance's API already had).
- **From Finance:** Finance's journal list names, under the memo, the ERP record behind each journal posted from the ERP
  and behind each reversal of one ("BIZOMAT ERP: Disposal FAD-00003"), with a link to its page in the ERP. The record is
  found only among the records of the company the Finance workspace belongs to (`journal-links.ts`), and the ERP checks,
  when the page opens, that the person may see it. A journal entered in Finance itself names none.

## Not done

- Depreciation is by whole months: none in the disposal's month and no part-month amounts. The gain or loss is the
  accounting one, not a tax calculation (no tax depreciation or balancing adjustment).
- A disposal to another entity of the group is posted like any sale; its gain is not eliminated in the consolidation.
- The cost is converted at the rate of the asset's acquisition date (the rate its depreciation used); there is no
  override for a cost that stands at another amount in Finance.
- The example company has no example disposal.
- Stock, production and maintenance values are still not posted (`docs/erp/STATUS.md`).
- BIZOMAT is not certified payroll: posting a pay run records what the company worked out with its own rates.
