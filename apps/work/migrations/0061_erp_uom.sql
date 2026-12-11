-- Unit of measure conversions (batch B2; docs/erp/units.md). A product is stocked in its own unit (erp_products.uom);
-- it may be bought in others (a box of 12, a roll of 50 metres). A conversion says how many stock units one of them
-- holds. A purchase order line keeps the factor it was priced with, so a later change of the conversion never changes
-- an order; a receipt line keeps the stock quantity it brought in.
CREATE TABLE erp_uom_conversions (
  company_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  uom TEXT NOT NULL COLLATE NOCASE CHECK (length(uom) BETWEEN 1 AND 20),
  factor REAL NOT NULL CHECK (factor > 0 AND factor <= 1000000),
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (company_id, product_id, uom),
  FOREIGN KEY (company_id, product_id) REFERENCES erp_products(company_id, id) ON DELETE CASCADE
);

-- stock units in one unit of the line (1 when bought in the stock unit, as every earlier line was)
ALTER TABLE erp_po_lines ADD COLUMN stock_factor REAL NOT NULL DEFAULT 1 CHECK (stock_factor > 0);
-- the quantity this receipt line brought into stock, in the product's stock unit (NULL on earlier lines: the accepted quantity)
ALTER TABLE erp_receipt_lines ADD COLUMN stock_qty REAL;
