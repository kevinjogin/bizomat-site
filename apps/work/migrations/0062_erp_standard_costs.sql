-- Standard cost (batch B2; docs/erp/standard-cost.md). A standard cost change is a modules-framework record (erp_objects,
-- object 'sc_change'); applying it sets erp_products.standard_cost_cents and keeps one row here per product: the standard
-- before and after, by element, so a product's standard at any time (and the variance report's standard at the close of
-- a manufacturing order) is read from its history. Append only: rows are never changed or deleted by the app.
CREATE TABLE erp_standard_costs (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  change_id TEXT NOT NULL,
  change_number TEXT NOT NULL,
  effective_date TEXT NOT NULL,
  previous_cents INTEGER CHECK (previous_cents IS NULL OR previous_cents >= 0),
  cost_cents INTEGER NOT NULL CHECK (cost_cents >= 0),
  materials_cents INTEGER NOT NULL DEFAULT 0 CHECK (materials_cents >= 0),
  labour_cents INTEGER NOT NULL DEFAULT 0 CHECK (labour_cents >= 0),
  machine_cents INTEGER NOT NULL DEFAULT 0 CHECK (machine_cents >= 0),
  outsourcing_cents INTEGER NOT NULL DEFAULT 0 CHECK (outsourcing_cents >= 0),
  overheads_cents INTEGER NOT NULL DEFAULT 0 CHECK (overheads_cents >= 0),
  basis TEXT NOT NULL DEFAULT '',
  currency TEXT NOT NULL,
  applied_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  applied_at INTEGER NOT NULL,
  UNIQUE (company_id, change_id, product_id),
  FOREIGN KEY (company_id, product_id) REFERENCES erp_products(company_id, id)
);
CREATE INDEX erp_standard_costs_product ON erp_standard_costs(company_id, product_id, applied_at);
