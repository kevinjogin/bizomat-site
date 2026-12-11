# Units of measure

Batch B2 (11 Dec 2026). Code: the standard units and the factor rules in `apps/work/src/shared/erp-uom.ts` (shared by
the server and the screens); a product's own conversions are the record `uom_conversion` in
`apps/work/src/shared/erp-objects/defs/purchasing.ts` (module `units`, switch `trade`, catalogue 46, in Warehouse's side
menu); the server side in `apps/work/src/worker/erp/uom.ts`; migration `0061_erp_units_of_measure.sql`
(`erp_po_lines.stock_factor`, `erp_receipt_lines.stock_qty`); tests `apps/work/test/erp-units.test.ts`.

## Rules

A factor says how many of the product's stock unit are in one of the other unit.

| Kind | Where it comes from | Example |
| --- | --- | --- |
| Same unit | The unit is the stock unit, compared trimmed, in lower case, with common spellings folded (`ea`, `pcs`, `litres`) | 1 |
| Product's own | An active `uom_conversion` of the product | 1 box = 12 each |
| Standard | Built in, within one kind: count (each, pair, dozen, hundred, thousand), mass (mg, g, kg, t), length (mm, cm, m, km), area (mm2, cm2, m2), volume (ml, l, m3), time (minute, hour, day) | 1 km = 1000 m |
| None | Nothing converts it | Received one for one, as before this release, and flagged on screen |

A product's own conversion wins over a standard one; one between two standard units of the same kind, or to the
stock unit itself, is refused. One draft or active conversion per product and unit.

## Workflow

| Step | Who | Rule |
| --- | --- | --- |
| Make, change (draft) | buyer, procurement manager, warehouse manager | Product, unit, factor (greater than zero); the stock unit is read from the product |
| Approve and activate | procurement manager or warehouse manager, not the maker | Segregation of duties: a conversion changes how much goes into stock |
| Retire | the conversion's editors | With a note; an active conversion never changes, so a new factor is a new record |

## Where it acts

- **Purchase order lines** show what each line puts into stock (`stockUnit`, `stockFactor`, `unitSource` on the order's
  detail); the line editor lists the product's units and shows the factor of the one chosen. `GET
  /api/erp/c/<company>/units` lists the standard units and every active conversion.
- **Receipts** put `accepted × factor` into stock at the order's net price per unit divided by the factor, and keep it
  as the line's `stock_qty`. The factor is fixed on the order line (`stock_factor`) at its first receipt, so every
  receipt of the line uses the same one even if the conversion is retired later; a line received in one unit cannot
  be amended to another. Serial numbers are counted in stock units.
- **Purchase returns** are counted and priced in the order's unit (the debit note shows it) and leave stock at the
  line's factor.
- **Landed cost**, **incoming inspections** and the **purchase price variance** report count in stock units
  (`COALESCE(stock_qty, accepted_qty)`); supplier spend, the Finance draft bill and supplier performance stay in the
  order's unit, as the supplier invoices it.

## Not built

Sales orders, bills of materials, manufacturing and Maintenance parts use the product's stock unit only; there is no
selling unit, and no conversion by supplier (one factor per product and unit).
