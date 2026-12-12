# Standard cost

Batch B2 (12 Dec 2026). Code: the record `sc_change` in `apps/work/src/shared/erp-objects/defs/costing.ts` (module
`standard_cost`, switch `trade`, catalogue 65, under Costing in Product Management's side menu); the roll-up, apply and
history in `apps/work/src/worker/erp/standard-cost.ts`; the compute and apply hooks in
`apps/work/src/worker/erp/objects/hooks.ts`; the action `sc_change.roll_up` in `actions.ts`; the report
`standard-cost-variance` in `apps/work/src/worker/erp/mfg-reports.ts`; screens `StandardCost.tsx` (the product page's
history) and `MfgReports.tsx`; migration `0062_erp_standard_costs.sql`; tests `apps/work/test/erp-standard-cost.test.ts`.

## What a standard cost is here

One standard per product (`erp_products.standard_cost_cents`), in the company's stock currency. It is what purchase prices
(purchase price variance) and manufacturing orders (standard cost variance) are compared with. It never values stock:
stock keeps its weighted average or FIFO cost, and nothing is posted to Finance's ledger.

## The change

| Field | Rule |
| --- | --- |
| Effective from | Required. A change dated after today cannot be applied (no future-dated standards) |
| Build quantity | Set-up time of each operation is shared over this many units in a roll-up (default 1) |
| Lines | One per product, at most 200; products in another currency than the company's stock currency are refused |
| Elements | Materials, labour, machine, outsourcing, overheads, in cents, none below zero. New standard is their sum; none given leaves it blank |
| Standard now, Change | Read from the product at every save, never typed |
| Basis | Rolled up (with the components that had no cost), Entered when a figure was typed or changed by hand |

## Roll-up

`Roll up costs` works on every line whose product has a released bill of materials or a released routing:

- **Materials**: each counting bill of materials line (optional lines and alternatives after the first of their group
  left out) at quantity times one plus scrap, at the component's new standard when the component is on the same change,
  else its standard now. A component with no standard (or in another currency) counts at nothing and is listed.
- **Labour, machine, outsourcing, overheads**: `estimateOps` of the released routing at the build quantity, divided by
  it: the same rules as a manufacturing order's estimate (crew, machine or work centre rate, overhead per labour hour or
  as a percentage).
- **Add the made parts under these products first** adds every made component under the listed products (as deep as it
  goes), so a sub-assembly's labour and overheads reach the product above it. Loops are cut, never followed twice.

Bought products keep the costs typed on their line.

## Workflow

| Step | Who | Rule |
| --- | --- | --- |
| Make, change (draft) | engineer, production manager, finance controller | Lines and fields as above |
| Approve and apply | production manager or finance controller, not the maker | Segregation of duties. Refused while a line has no new standard, while the change is dated after today, or when a product's standard changed after the change was last saved (save it again) |
| Cancel | the change's editors | With a reason |

Applying writes, in the same batch as the status change and guarded on it: each product's `standard_cost_cents`, and one
row of `erp_standard_costs` (standard before and after, the elements, basis, change, effective date, who and when). The
history is append only and shown on the product page (`GET /api/erp/c/<company>/products/<id>/standard-costs`). A
standard typed on the product itself is not part of that history.

## Standard cost variance

`GET /api/erp/c/<company>/reports/standard-cost-variance?from=&to=` (CSV with `format=csv`): manufacturing orders closed in
the dates, actual cost (the order's cost elements) against the standard in force when each closed times the quantity
completed. The standard in force is the latest change applied by then; else, when the product's first change came later,
the standard that change replaced; else the standard now. Orders whose standard came from a change are split by element
(materials include scrap; rework has no standard). An order in another currency than its product's standard is listed,
not compared.

## Not built

Stock valued at standard cost, variances posted to Finance, cost sets and future-dated standards, and labour and machine
in the bill of materials cost on the product page (it stays material cost).
