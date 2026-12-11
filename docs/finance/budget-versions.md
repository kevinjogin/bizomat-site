# Budget versions and approval

Batch B2 (11 Dec 2026). Code: `apps/work/src/shared/fin/budget-versions.ts` (the rules),
`apps/work/src/worker/fin/routes-budget-versions.ts` (the API), `apps/work/src/client/fin/BudgetVersions.tsx` (under a
budget's amounts in Finance, Budgets); the report option in `worker/fin/reports.ts` (`budgetActual`, parameter
`version`); migration `0059_fin_budget_versions.sql`; tests `apps/work/test/fin-budget-versions.test.ts`.

## Data model

- A budget's amounts (`fin_budget_lines`) stay its editable **working copy**, as before.
- `fin_budget_versions`: number per budget, name, note, status (`draft`, `submitted`, `approved`, `rejected`,
  `superseded`), who saved, submitted and decided and when, the decision note. At most one approved version per budget
  (unique partial index).
- `fin_budget_version_lines`: the amounts copied inside the database at the moment of saving; never updated (trigger).

## Workflow and rules

| Step | Who | Rule |
| --- | --- | --- |
| Save as version | `budgets.manage` | The budget has saved amounts and is not archived |
| Submit | `budgets.manage` | Draft only; people who manage budgets (except the submitter and maker) are notified |
| Withdraw | the submitter | Back to draft |
| Approve | `budgets.manage`, neither the maker nor the submitter | Supersedes the version approved before, in the same batch |
| Reject | the same as approve | A reason of at least 5 characters; the submitter is notified |
| Restore | `budgets.manage` | Replaces the working amounts with the version's |
| Delete | `budgets.manage` | Draft or rejected only; approved, submitted and superseded versions are kept |

Every step is in the Finance audit trail (`budget.version_saved`, `_submitted`, `_withdrawn`, `_approved`, `_rejected`,
`_restored`, `_deleted`). A status change is made only if the version is still in the status it was read in (409
otherwise).

## Reports

- **Budget against actual** takes `version=approved` (the approved version; 409 when none) or a version's id; without it,
  the working amounts. The title names the version. Reports, Amounts chooses the working budget or the approved version.
- **Compare** (`GET .../budgets/:id/compare?a=&b=`): each category's total in two of the working amounts and any version,
  and the change (b less a), with income, expense and net totals.

## Not built

Approval limits by amount, more than one approver, and scenarios beyond versions (the ERP's cash scenarios are separate:
`docs/erp/cash-scenarios.md`). Scheduled reports keep using the working amounts unless their saved parameters name a
version.
