# Purchase contracts and blanket purchase orders

Batch B2 (11 Dec 2026). Code: `apps/work/src/shared/erp-objects/defs/purchasing.ts` (the record, module
`purchase_contracts`, switch `commercial`), `apps/work/src/worker/erp/contracts-po.ts` (what has been released and the
release rule), the compute and step hooks in `worker/erp/objects/hooks.ts`, the action `pc_contract.release` in
`worker/erp/objects/actions.ts`, `createReleaseOrder` and the checks in `worker/erp/purchasing.ts`; migration
`0060_erp_purchase_contracts.sql` (`erp_purchase_orders.contract_id`); tests
`apps/work/test/erp-purchase-contracts.test.ts`. Catalogue module 39.

## Data model

- The contract (`PCT-00001`) is a modules-framework record: supplier, kind (`blanket`: agreed quantities; `price`: agreed
  prices only), supplier's reference, currency, from and to dates, an optional value limit, terms; lines are the agreed
  products (product, agreed quantity, agreed price each). Statuses: draft, active, completed, cancelled.
- A purchase order released under it names it (`contract_id`). Released quantities and value are read from those orders
  (every status but cancelled, drafts included, so two drafts cannot both take the last of the quantity) and shown on
  the contract as computed fields: never typed, never copied.

## Rules

| Step | Who | Rule |
| --- | --- | --- |
| Make, change | buyer, procurement manager | A blanket order needs a quantity for each product; each product once; prices above zero; the agreed products are fixed once active |
| Approve and activate | procurement manager, not the maker | Segregation of duties; at least one product |
| Release an order | buyer, procurement manager, with `purchasing.edit` | Active contract; the supplier is approved; one agreed product; today within the dates; at the agreed price; within the remaining quantity (blanket) and the value limit |
| Change or submit a released order | as for any order | The same rule again, leaving the order itself out: its price stays the agreed one and its quantity within what remains |
| Complete, cancel | buyer, procurement manager | A cancelled contract releases nothing more; orders already released are not changed |

A released order is approved (within the company's limit or by a procurement manager), sent and received as any purchase
order; its draft bill in Finance comes from its receipts as before.

## Not built

Price breaks by quantity, several products on one release, release schedules, and suggesting contract prices on orders
made without the contract.
