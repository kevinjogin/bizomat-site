# Cash scenarios in BIZOMAT ERP

Phase 3 item 3 of the owner's brief of 25 Nov 2026 (catalogue module 14, Cash management). Code:
`apps/work/src/worker/erp/objects/cash.ts`, Finance's `cashForecast` in `apps/work/src/worker/fin/reports.ts` (its
optional `CashScenario`), the record type `cash_scenario` (module `cash`, switch `finance_plus`) in
`apps/work/src/shared/erp-objects/defs/core.ts`, the Forecast tab `apps/work/src/client/system/erp/objects/CashForecast.tsx`;
tests `apps/work/test/erp-cash-scenarios.test.ts` (every figure checked against invoices made in the test). No migration: scenarios are records of the modules framework.

## What a scenario is

A saved what-if on one Finance workspace's cash forecast (4 to 26 weeks): customers paying some days after the due date,
the business paying suppliers some days late, only a share of what customers owe coming in, recurring items left out,
and one-off amounts in or out on dates (its lines). Each scenario has a case (best, expected, worst or other).

The Forecast tab shows one scenario week by week (opening cash, money in from receivables, money out to payables,
closing cash) beside the forecast as it stands, with the difference and the lowest cash
(`GET /api/erp/c/<company>/x/cash/<id>`), or compares up to four scenarios of one workspace side by side, each worked
out over the longest horizon among them, with money in and out over the period and the lowest cash
(`GET /api/erp/c/<company>/x/cash-compare?ids=a,b,c`). Both export CSV with `format=csv`. Scenarios are records of the
modules framework, so their changes are in the record's history and their counts by status and case in its reports.

## Rules

- Worked out each time by Finance's own forecast from the workspace's open invoices, bills and recurring items, on the
  workspace's own date. Nothing is posted and nothing in Finance changes.
- A delay that moves a document past the forecast's end leaves it out, and the notes say how many; so does a one-off
  amount dated before today or after the end.
- Reading a forecast needs the ERP role (finance controller, executive or viewer) and the workspace's books in Finance
  (reports or accounting, read); another company's workspace only in a browser session, as consolidation. Saving needs
  the finance controller role and a workspace the person may read.
- Amounts are in the workspace's currency.

## Not done

No bank feed or market data; one workspace per scenario (no group cash view); no probability weighting beyond the share
collected; no alerts when the lowest cash falls below a level.
