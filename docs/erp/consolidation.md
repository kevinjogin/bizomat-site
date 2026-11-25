# Consolidation, intercompany and currencies in BIZOMAT ERP

Batch 2, item 2 (owner's request of 20 Nov 2026: "Consolidation, intercompany and multi-currency in Finance").
Catalogue module 21. Code: `apps/work/src/worker/erp/objects/intercompany.ts` (intercompany documents and the
consolidated report), `fx.ts` (exchange rates), `postings.ts` (conversion of postings); the screen
`apps/work/src/client/system/erp/objects/Consolidation.tsx`; migration `0041_erp_batch2.sql` (`erp_ic_contacts`);
tests `apps/work/test/erp-consolidation.test.ts`.

## The group

The group is the company's legal entities (Organisation structure, Legal entities) that name a **Finance workspace**:
the company's own, one of another registered company where the person is the owner or an administrator (a subsidiary
that runs its own BIZOMAT company), or one the person owns in their own company. The example company names only its
own, and no real company names the example's. Another company's books are read only in a browser session (an API
token reaches this company's own books only), by its owner or an administrator, and only what they may read in Finance
itself. An entity whose workspace may not be read is left out of the report, with the reason; nothing is added
silently.

## Exchange rates

Rates are the company's own (Organisation structure, Exchange rates): BIZOMAT fetches no market rates. The rate between
two currencies on a date is the latest rate in use dated on or before it, entered either way round (a rate from A to B,
or the inverse of one from B to A). With no rate, the step that needs one is refused and says which rate to add.

## Intercompany transactions

A sale of goods or services between two entities: made, sent for approval, approved by someone else (segregation of
duties), then **Make the invoice and the bill**:

- a draft invoice in the seller's workspace to the buyer, and a draft bill in the buyer's workspace to the seller, through
  Finance's own `createDoc`, once each however often it is asked (`erp_integration_events`);
- the amount is in the seller's currency; the bill is converted at the rate on the transaction's date when the buyer's
  workspace keeps another currency, and its notes say at which rate;
- the Finance contact that stands for each entity is found (by a remembered link or by name) or made, and remembered in
  `erp_ic_contacts`: one contact per entity and workspace. When trade goes the other way it becomes a customer and
  supplier, and when it was archived it is restored, never replaced, so what was posted against it is still eliminated.
  Either change needs the person's Finance right to change that contact and is written to the workspace's audit log;
- the person needs a Finance role that may create invoices in the seller's workspace and bills in the buyer's. Both
  documents stay drafts: each workspace's own Finance roles check and approve them.

## The consolidated report

`/erp/c/<company>/m/consolidation/consolidated` (and `GET /api/erp/c/<company>/x/consolidation`, CSV with
`format=csv`), for a period and a presentation currency:

- each entity's profit and loss for the period and balance sheet at its end, from its workspace's posted journals;
  earnings not yet closed to retained earnings are shown in equity, so each balance sheet balances;
- **translation** (Phase 3, 25 Nov 2026; the method of AASB 121 / IAS 21, paragraphs 39 and 40): assets and liabilities
  at the **closing rate** (on or before the period's end); profit and loss at the period's **average rate**, each rate
  weighted by the days it was in use (`averageRate` in `fx.ts`); equity at the **opening rate** (on or before the day
  before the period) for what it was then, and at the average rate for what changed in the period. With no rate before
  the period, its average stands for the opening rate and the report says so;
- the **foreign currency translation reserve** is what is left, so each entity's balance sheet balances. It covers the
  period chosen: differences from before it are part of the equity at the start, translated at the opening rate, so an
  earlier From date shows more of them;
- **eliminations**: the balances posted against a contact that stands for another entity of the group, on every
  account except bank, cash, card and tax accounts (a payment between entities is still cash, and GST is still owed to
  the tax office; an intercompany loan is eliminated on both sides). The difference between the two sides, if any, is
  shown;
- the consolidated column is the entities' amounts plus the eliminations.
- **non-controlling interests**: an entity owned less than 100% (its Ownership on the legal entity) is consolidated in
  full; the other owners' share of its own profit and net assets, as translated and before eliminations, is shown as
  profit and equity attributable to non-controlling interests, and the rest to the group's owners (the method of
  AASB 10 / IFRS 10, B94; on screen under "Attributable to" and in the CSV). An entity owned 50% or less is still
  consolidated in full and named in the notes: whether it is controlled, or belongs under the equity method, is the
  company's decision.

## Not done

- Goodwill, fair value adjustments at acquisition and the non-controlling interests' share of them.
- Unrealised profit on intercompany sales of stock or assets (eliminated balances are the invoices and bills only).
- The equity method for associates and joint ventures.
- A cumulative translation reserve from the date each entity joined the group: the reserve covers the period chosen.
- One currency within each Finance workspace, as before.
- Intercompany loans, dividends and management fees are recorded as ordinary invoices and bills, or as journals in
  Finance.
- The consolidated figures are a report: nothing is posted to any workspace's ledger.
