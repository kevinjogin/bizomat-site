# Units of measure

Batch B2 (11 Dec 2026). Code: `apps/work/src/worker/erp/units.ts` (conversions and their API), the purchase order and
receipt code in `worker/erp/purchasing.ts`, the stock-unit sums in `stock.ts`, `inventory.ts`, `replenish.ts`,
`planning.ts`, `atp.ts`, `stock-reports.ts` and `index.ts`, landed cost and purchase returns; the Units section on a
product's stock page (`client/system/erp/Inventory.tsx`); migration `0061_erp_uom.sql`; tests
`apps/work/test/erp-units.test.ts`.

## Model

- A product is stocked in its own unit (`erp_products.uom`). `erp_uom_conversions` lists the other units it is bought in
  and how many stock units one of each holds (`factor`, above zero). Warehouse managers and ERP administrators change
  them (`inventory.setup`); a unit's size cannot change while an open purchase order line uses it (409).
- A purchase order line keeps the factor of its unit when it is priced (`erp_po_lines.stock_factor`, 1 for the stock unit
  and for every earlier line). A unit with no conversion counts one for one, as before. A received line's factor cannot
  change.
- A receipt brings in `accepted × factor` stock units (`erp_receipt_lines.stock_qty`) at `net ÷ (quantity × factor)` a
  stock unit. Serial numbers are counted in stock units.
- Open orders count in stock units everywhere stock is planned: On order, shortages, replenishment, MRP, available to
  promise, the dashboard.
- Landed cost shares by stock quantity and value; purchase returns count and price goods in stock units (the order price
  divided by the line's factor).

## Not built

Selling in other units (sales orders stay in the stock unit), units that vary by attribute (catch weight), and changing
the stock unit of a product that has stock.
