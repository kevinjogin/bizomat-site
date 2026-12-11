# Purchase returns and debit notes

Batch B2 (11 Dec 2026). Code: the record `pr_return` in `apps/work/src/shared/erp-objects/defs/purchasing.ts` (module
`purchase_returns`, switch `trade`, catalogue 38), its compute and step hooks in `worker/erp/objects/hooks.ts`, the
actions `pr_return.ship` and `pr_return.debit_note` in `worker/erp/objects/actions.ts`, `debitNotePdf` in
`worker/erp/print.ts` (Finance's document engine, kind `debit_note`); no migration; tests
`apps/work/test/erp-purchase-returns.test.ts`.

## Workflow

| Step | Who | Rule |
| --- | --- | --- |
| Make, change (draft) | buyer, procurement manager, warehouse manager | A purchase order, a reason, goods by product (and lot); each product must be on the order; at most what was accepted on it less what other returns (not cancelled) send back; each line priced at the order's price |
| Approve the return | procurement manager, not the maker | Segregation of duties; at least one line |
| Send the goods back | someone with `inventory.operate` | StockOps `supplier_return` from the location the order's latest receipt of that product used, once (`erp_done` key), with the status in the same transaction; the Finance posting of the stock value is recorded as planned |
| Make the debit note | the return's editors | A PDF (Finance's renderer, "Debit note", "Credit requested") kept under the record's Files |
| Record the supplier's credit | the return's editors | Needs the supplier's credit note number |
| Cancel | the return's editors | Draft or approved only, with a reason |

## Not built

Finance has no supplier credit notes, so the credit is entered in Finance by hand; returns do not change the order's
received quantities or supplier performance; goods leave only from the receipt's location.
