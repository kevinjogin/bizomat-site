-- Units of measure (batch B2; docs/erp/units-of-measure.md). A product's own conversions are modules-framework records
-- (erp_objects, object 'uom_conversion'); standard ones are built in (src/shared/erp-uom.ts). A purchase order line in
-- another unit than the product's stock unit fixes its factor (stock units per unit ordered) at its first receipt, so
-- every receipt of the line uses the same one; NULL is a factor of 1, as every line before this release.
ALTER TABLE erp_po_lines ADD COLUMN stock_factor REAL CHECK (stock_factor IS NULL OR stock_factor > 0);
-- What a receipt line put into stock, in the product's stock unit; NULL is the accepted quantity (a factor of 1).
ALTER TABLE erp_receipt_lines ADD COLUMN stock_qty REAL CHECK (stock_qty IS NULL OR stock_qty >= 0);
