-- Putaway rules (batch B2; docs/erp/putaway-rules.md). Where received goods go when nobody chooses a location: after
-- the product's own default location, the company's rules are tried in order (a rule matches every product, a
-- product type, a category or a family, and puts it away in a location or anywhere inside it: in a fixed place, with
-- the same product, or where there is the most free space). A location may have a capacity, in stock units, which the
-- free-space rule and every rule's room check read. Rules are set up by people with inventory.setup; nothing here moves
-- stock, so there is no approval step. Every change is in the ERP's audit trail (erp_events).
ALTER TABLE erp_locations ADD COLUMN capacity REAL CHECK (capacity IS NULL OR capacity >= 0);

CREATE TABLE erp_putaway_rules (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  seq INTEGER NOT NULL,
  name TEXT NOT NULL,
  match_kind TEXT NOT NULL CHECK (match_kind IN ('any','type','category','family')),
  match_value TEXT NOT NULL DEFAULT '' COLLATE NOCASE,
  warehouse_id TEXT NOT NULL,
  location_id TEXT NOT NULL,
  strategy TEXT NOT NULL CHECK (strategy IN ('fixed','with_product','free_space')),
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  archived_at INTEGER,
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  CHECK ((match_kind = 'any' AND match_value = '') OR (match_kind <> 'any' AND match_value <> '')),
  FOREIGN KEY (company_id, warehouse_id) REFERENCES erp_warehouses(company_id, id),
  FOREIGN KEY (company_id, location_id) REFERENCES erp_locations(company_id, id)
);
CREATE INDEX erp_putaway_rules_order ON erp_putaway_rules(company_id, archived_at, seq);
