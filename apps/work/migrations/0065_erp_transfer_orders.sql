-- Transfer orders between sites (batch B2; docs/erp/transfer-orders.md). A transfer order is a record of the modules
-- framework (object tr_order, src/shared/erp-objects/defs/purchasing.ts): stock asked for from one warehouse to another,
-- approved by someone other than its maker, shipped once and received at the other site, in one go or in parts.
--
-- While goods are on the road they stay in the company's stock, at their value, in the receiving warehouse's in-transit
-- location (one per warehouse, made the first time goods are shipped there; kind dispatch, so putaway never chooses
-- it). They are reserved there for the order, so nothing else can issue, allocate or move them, and they never count as
-- available. erp_transfer_holds says which reservation holds which goods for which order and how much has arrived:
-- the reservation is released only by receiving the goods on the order, or by a warehouse manager who did not ship
-- them writing them off as lost.
ALTER TABLE erp_locations ADD COLUMN in_transit INTEGER NOT NULL DEFAULT 0 CHECK (in_transit IN (0, 1));
CREATE UNIQUE INDEX erp_locations_one_transit ON erp_locations(company_id, warehouse_id) WHERE in_transit = 1;

CREATE TABLE erp_transfer_holds (
  company_id TEXT NOT NULL,
  reservation_id TEXT NOT NULL,
  record_id TEXT NOT NULL,
  line_position INTEGER NOT NULL,
  product_id TEXT NOT NULL,
  from_location_id TEXT NOT NULL,
  transit_location_id TEXT NOT NULL,
  lot TEXT NOT NULL DEFAULT '',
  serial TEXT NOT NULL DEFAULT '',
  quantity REAL NOT NULL CHECK (quantity > 0),
  received_qty REAL NOT NULL DEFAULT 0 CHECK (received_qty >= 0),
  written_off_qty REAL NOT NULL DEFAULT 0 CHECK (written_off_qty >= 0),
  created_at INTEGER NOT NULL,
  PRIMARY KEY (company_id, reservation_id),
  -- what arrives (or is written off as lost) is never more than what was shipped: two people receiving the same goods
  -- at once cannot both succeed
  CHECK (received_qty + written_off_qty <= quantity + 1e-9),
  FOREIGN KEY (company_id, reservation_id) REFERENCES erp_reservations(company_id, id),
  FOREIGN KEY (company_id, record_id) REFERENCES erp_objects(company_id, id),
  FOREIGN KEY (company_id, product_id) REFERENCES erp_products(company_id, id),
  FOREIGN KEY (company_id, from_location_id) REFERENCES erp_locations(company_id, id),
  FOREIGN KEY (company_id, transit_location_id) REFERENCES erp_locations(company_id, id)
);
CREATE INDEX erp_transfer_holds_record ON erp_transfer_holds(company_id, record_id);
