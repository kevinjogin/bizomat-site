# Landed cost

Batch B2 (11 Dec 2026). Code: `apps/work/src/worker/erp/landed-cost.ts` (sharing and applying),
`StockOps.addValue` in `worker/erp/stock.ts` (the value-only movement `landed_cost`), the record `lc_voucher` in
`apps/work/src/shared/erp-objects/defs/purchasing.ts` (module `landed_cost`, switch `trade`, catalogue 45), its compute
and after-step hooks in `worker/erp/objects/hooks.ts` and the action `lc_voucher.preview`; no migration; tests
`apps/work/test/erp-landed-cost.test.ts`.

## How it works

- The record names a purchase order, how to share (`value`: accepted quantity × the receipt's unit cost; `quantity`:
  accepted quantity) and a reference. Its lines are the charges: freight, duty, insurance, customs brokerage or other,
  with who charged it and the amount before tax. The order must be in the company's stock currency.
- **Sharing** over the products received on the order (accepted quantities), in whole cents with the leftover cents to
  the largest remainders, so the shares add up to the charges. Worked example: 25.00 of freight over valves worth 100.00
  and gaskets worth 150.00 is 10.00 and 15.00.
- **What goes to stock** is the share of goods still held: weighted average, the product's quantity in stock divided by
  what the order received (at most 1); FIFO, the open cost layers made by this order's receipts. The rest is shown as
  "for goods already issued" and left out, so stock is never valued above what is held. In the example, with half the
  valves used, 5.00 goes to the valves' stock value and 5.00 is shown as already issued.
- **Applying** (Approve and apply to stock) needs a procurement manager or finance controller who did not make the record
  (segregation of duties). In the same transaction as the status: one `landed_cost` movement per product (no quantity,
  the value added) and the valuation; with FIFO the layers' unit cost rises, guarded on the quantity read, so an issue at
  the same moment makes the whole transaction fail. The Finance posting is recorded as planned, as for every stock
  movement. An applied record never changes.

## Not built

The share of goods already issued is not added to the cost of what was issued (cost of sales, job cost); stock value is
not posted to Finance's ledger; the charges' own bills are made in Finance by hand.
