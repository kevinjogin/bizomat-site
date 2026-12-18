# Transfer orders between sites

Batch B2 (18 Dec 2026). A transfer order is a record of the modules framework: object `tr_order`, module `transfers`
(`apps/work/src/shared/erp-objects/defs/purchasing.ts`), on the existing module switch `trade` (on by default, like the
other B2 modules): no new flag. Its stock steps are in `apps/work/src/worker/erp/transfers.ts`, wired through the
framework's hooks (`objects/hooks.ts`) and actions (`objects/actions.ts`). Migration `0065_erp_transfer_orders.sql`
(`erp_locations.in_transit`, `erp_transfer_holds`). Tests `apps/work/test/erp-transfers.test.ts`. Catalogue modules 46
(Warehouse management) and 53 (Inventory replenishment). Screens: Warehouse, Stock, Transfer orders
(`/erp/c/<company>/m/transfers`), drawn from the definition.

## The order

| Status | How it gets there | Who |
| --- | --- | --- |
| Draft | New transfer order: from and to warehouse, needed by, reason, carrier and consignment, the goods | Warehouse manager or operator, production manager, sales manager, ERP administrator |
| Approved | Approve the transfer | A warehouse manager who did not make it (segregation of duties; the exception for a company of one is recorded) |
| In transit | Ship the goods (once) | Anyone who may change it and also moves stock (`inventory.operate`) |
| Received | Receive goods, or a write-off, leaves nothing in transit | As above; a write-off by a warehouse manager who did not ship it |
| Cancelled | Cancel, with a reason, from Draft or Approved | Anyone who may change it |

Back to draft (from Approved) lets the lines change again. The warehouses never change after approval; the lines change
only in Draft. Each line has a product (never a service), a quantity in the stock unit, and optionally the location to
take it from (inside the sending warehouse, never quarantine), a lot and a serial (only for products tracked that way; a
serial is one unit).

## Where the goods are

| Step | Stock | Value |
| --- | --- | --- |
| Ship | Each line leaves the sending warehouse (the location, lot and serial given, else soonest expiry first, then where most is available; never quarantine or another order's transit stock) and goes into the receiving warehouse's in-transit location, where it is reserved for the order | Unchanged |
| Receive | Out of transit into the location chosen, else where the putaway rules put each product in the receiving warehouse (`putawayFor`: default location, rules, where it is stored the most, receiving area) | Unchanged |
| Write off | Out of transit, out of stock, as an adjustment out with the reason | Lowered by the goods' value; the Finance posting is recorded as planned, never posted |

The in-transit location is one per warehouse (`in_transit = 1`, a unique index), code `TRANSIT` (or `TRANSIT-2` when
the code is taken), kind dispatch, made the first time goods are shipped there. Putaway never chooses it, the location
reference never offers it, and its kind does not change.

An order ships in full or not at all: when a line cannot be filled, nothing moves and the message says how much is
available. Receiving can be in parts, by product and quantity.

## Why the goods stay in stock while on the road

Goods on a truck still belong to the company and still have their value, so they stay in `erp_stock` and the
valuation. Reserving them at the in-transit location keeps them out of every "available" figure the ERP already uses
(sales allocation, manufacturing, maintenance parts, replenishment, MRP read on hand less reserved), without changing
those reads. `erp_transfer_holds` names each reservation, its order, line, source location, lot and serial, and what has
been received or written off; its CHECK (received and written off never above what was shipped) and the reservation's
own CHECK refuse a second receipt of the same goods.

Goods in transit move only on their order:

- releasing their reservation in Inventory is refused (409, "receive it on the order"), and the reservations list shows
  Held by the transfer order;
- issue, move, quarantine, scrap and returns from the in-transit location are refused, and so are moves into it;
- adjustments at the in-transit location are refused: a loss is written off on the order.

## Concurrency

Each step reads the order, then runs one transaction that starts with the record's version check (`versionGuard`):
two people shipping, receiving or writing off the same order at once never both succeed. Shipping also writes a
once-only key (`tr_order.ship:<id>`). The stock statements are StockOps', so the stock CHECKs refuse anything that would
take stock below zero.

## Not built

- Shipping part of an order, or more than one shipment per order.
- Transfers suggested by replenishment or MRP, and transfers on a schedule.
- Transfer pricing between sites, or between companies (that is an intercompany sale: `docs/erp/consolidation.md`).
- Carrier bookings: the carrier and consignment number are recorded as text.
- Posting the value of goods written off to Finance's ledger (recorded as planned, as for every stock movement).
