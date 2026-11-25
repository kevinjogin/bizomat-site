# ERP replenishment: review of 25 Nov 2026

Owner's brief of 25 Nov 2026, Phase 3 item 1. An earlier review reported 16 problems, but its findings were never
committed and the session that held them is archived, so they could not be recovered. This review read
`apps/work/src/worker/erp/replenish.ts`, its screen and the code it calls (procurement's `createRequisition`, the stock
settings, the order and stock tables) again, line by line, and checked each suspected problem against the code and the
database's own rules before calling it a defect.

## Confirmed and fixed (each with a regression test in `apps/work/test/erp-replenishment.test.ts`)

| # | Defect | Fix |
| --- | --- | --- |
| 1 | Two people pressing "Draft a requisition" at the same moment drafted two requisitions for the same products (no check in the transaction). | A guard in the same transaction as the draft refuses it, whole, when another open requisition or request for quotation names one of its products (409). |
| 2 | Obsolete products were reordered. | Obsolete products are left out; phased-out ones are listed with "Phased out: not ordered again" and never ordered. |
| 3 | A maximum level below the reorder point was accepted, so replenishment ordered up to a level that never lifted stock above the reorder point. | Stock settings refuse it (400); a level stored before the rule is named on the list and not ordered. |
| 4 | The estimate mixed currencies: a preferred supplier's price in another currency was used as an AUD estimate. | Estimates come only from a price in the requisition's currency (AUD), else the standard cost in that currency, else none. |
| 5 | Products asked for but not ordered were dropped without a word. | The answer lists each with its reason (`skipped`). |
| 6 | More than 200 products: the rest were left out silently. | The answer and the screen say how many are left for the next requisition (`left`). |
| 7 | The requisition's title used the server's UTC date. | The screen sends the person's own date. |
| 8 | The requisition did not record the figures it was raised on. | Its reason lists each product's available stock, what is on order, its reorder point and maximum. |

## Checked and not a defect

- An over-received order line cancelling another order: the database refuses a received quantity above the ordered one
  (`erp_po_lines` CHECK), so it cannot happen.
- Costs shown to people who do not read purchasing: Inventory and purchasing have the same readers.
- Another company's products: every statement names the company; a product of another company is never listed or ordered
  (tested).
- Made products: listed for Manufacturing (MRP), never bought; products on an open requisition, request for quotation or
  order are not asked for twice (the existing tests in `erp-r3.test.ts`).

## Not built

Scheduled replenishment (a draft made by the 15-minute run) is not built: it belongs to the supplier portal additions
(Phase 3 item 6) and stays labelled as not done in `docs/erp/STATUS.md`.
