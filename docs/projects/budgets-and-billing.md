# Project budgets and milestone billing

Batch B2 of the Epicor benchmark plan, last slice (19 Dec 2026). A project is a Project Management board; once it is
tracked in Finance (a Finance tracking project, `co_project_links`, made by "Track in Finance") it gets approved budget
versions by expense account and a billing schedule tied to its milestones.

## Where it is

| Part | Code |
| --- | --- |
| Page: the company's Projects, then a project (`/company/c/<company>/projects/<board>`, inside the ERP at `/erp/company/...`) | `apps/work/src/client/company/ProjectMoney.tsx`, styles `pm-*` in `apps/work/src/client/styles/company.css` |
| Projects list (links to the page; the inline budget box is gone) | `apps/work/src/client/company/Pages.tsx` (`Projects`) |
| Server | `apps/work/src/worker/company/project-money.ts`, mounted beside `links.ts` at `/api/company/links` |
| Schema | `apps/work/migrations/0066_project_budgets_billing.sql`: `co_project_budgets`, `co_project_budget_lines`, `co_project_billing`, and `bill_contact_id`, `bill_account_id`, `contract_value` on `co_project_links` |
| Tests | `apps/work/test/project-budgets-billing.test.ts` |
| Knowledge Centre | `src/data/learn/guides/projects.ts` (tutorials `project-budget`, `milestone-billing`) |
| Catalogue | modules 78 (Project management) and 79 (Project accounting and cost control) in `apps/work/src/shared/erp-catalogue.ts` |

## Budget versions

- A version is a set of lines, one per Finance expense account (an account appears once), each with an amount before
  tax in the Finance workspace's currency and an optional description, plus a note.
- Status: draft, submitted, approved, rejected, superseded. One version is open (draft or submitted) at a time. Only a
  draft changes or is withdrawn (deleted). A submitted version never changes.
- Making, changing and submitting need edit access to the project and Finance's `budgets.manage`. Approving and
  rejecting need `budgets.manage` and that the person did not make, last change or submit the version (segregation of
  duties; the checks are `created_by`, `updated_by`, `submitted_by`). A rejection needs a reason.
- Approving supersedes the version approved before and sets `co_project_links.budget` to the version's total, in the
  same batch, each statement conditional on the version being approved. The figure the Projects list and the company
  overview already compared with costs is therefore always the approved total. Once a version is approved,
  `POST /projects/:board/finance` refuses another budget figure (409).
- Budget against actual: the approved lines against the costs posted in Finance (`fin_journals.status = 'posted'`) on
  lines tagged with the project's tracking, by expense account. Costs on accounts without a line are listed as Not
  budgeted. Actuals show only to people whose Finance role shows reports; the budget only to people with
  `budgets.view`. Committed costs (open purchase orders) and a forecast to complete are not built.

This is apart from the task-level budgets, cost entries and earned value of Project controls (`task_cost_entries`,
migration 0008), which stay as they are: those plan and measure work inside the project; this approves what the
company may spend on it, by account, against its books.

## Milestone billing

- Billing details, once per project: the Finance customer (suggested from the deal the project was started from when
  that deal's CRM company is linked to a Finance contact), the revenue account (else Finance's default sales account)
  and an optional contract value.
- A billing line names one of the board's milestones (`task_schedules.milestone = 1`, not archived), a description and
  an amount before tax. Up to 100 lines. State: waiting (milestone not done), ready (milestone done, `items.completed_at`),
  invoiced (its invoice stands), or no milestone (the milestone was removed).
- Make invoice: one draft invoice through Finance's own `createDoc` (`kind: 'invoice'`, `action: 'draft'`), one line
  with the description, the amount, the revenue account and its tax code where GST applies, and `projectId` = the
  tracking project, so the income shows on the project once Finance approves it. Needs edit access to the project and
  Finance's `sales.create` in a business workspace. A line whose milestone is not done is invoiced only with a reason
  (at least five characters), kept on the line and written in the invoice's notes.
- Once only: the line is claimed (`invoicing_at`) by a conditional update before the invoice is made; a failure clears
  the claim, a claim older than two minutes lapses, and `fin_doc_id` is unique per company. Only a voided or deleted
  invoice frees the line; the page notes that its earlier invoice was voided. An invoiced line cannot be changed or
  removed.
- Nothing here posts to the ledger: Finance's own approval of the invoice does, under Finance's approval settings.

## What is not built

Billing by percentage complete, retention, and billing from a Finance quote's stages here (progress invoices from a
quote work in Finance); committed costs and forecasts in the budget comparison; budget versions by month (Finance's own
budgets and budget versions do that by account and month, including by project).
