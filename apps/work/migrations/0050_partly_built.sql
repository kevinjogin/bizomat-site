-- The four partly built modules of the ERP catalogue, completed (owner's request of 10 Dec 2026: "go through BIZOMAT ERP,
-- see all partly built features and complete them"; scope and switches chosen by the owner the same day). Additive only.
--
--   19  Tax management: New Zealand GST and UK VAT (tax codes by the workspace's country, src/shared/fin/tax.ts; no new
--       table) and the withholding register (fin_withholdings).
--   63  Product configuration: configure-to-order options, values and rules on a base product (erp_config_*).
--   41  Supplier portal: invoices sent by the supplier (erp_supplier_invoices), catalogue updates proposed by the supplier
--       (erp_catalogue_proposals) and changes to the supplier's own details proposed by the supplier
--       (erp_supplier_detail_requests), each accepted or refused by the company.
--    4  Authentication: SAML single sign-on per company (sso_connections, sso_requests), behind the flag sso_saml (off).
--
-- And the owner's approval (10 Dec 2026) to switch on, for everyone, three capabilities built earlier behind flags that
-- shipped off: account_two_factor, self_service_password_reset and supplier_portal. They are set the way the Admin
-- Control Centre sets them (a global row with the reason, and a line in the append-only history); a platform admin can
-- switch any of them off again there.

-- ------------------------------------------------------------------ 19 withholding register (Finance)

-- An amount kept back from a payment for a tax authority. Recorded and voided with a reason, never edited or deleted.
CREATE TABLE fin_withholdings (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES fin_orgs(id) ON DELETE CASCADE,
  date TEXT NOT NULL CHECK (date GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
  payee TEXT NOT NULL CHECK (length(payee) BETWEEN 1 AND 120),
  contact_id TEXT,
  kind TEXT NOT NULL CHECK (kind IN ('no_abn', 'foreign_resident', 'contractor', 'other')),
  gross_cents INTEGER NOT NULL CHECK (gross_cents > 0),
  rate_bp INTEGER NOT NULL CHECK (rate_bp BETWEEN 0 AND 10000),
  withheld_cents INTEGER NOT NULL CHECK (withheld_cents >= 0 AND withheld_cents <= gross_cents),
  reference TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  voided_at INTEGER,
  voided_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  void_reason TEXT,
  UNIQUE (org_id, id),
  FOREIGN KEY (org_id, contact_id) REFERENCES fin_contacts(org_id, id)
);
CREATE INDEX fin_withholdings_org ON fin_withholdings(org_id, date);

-- ------------------------------------------------------------------ 63 configure-to-order (Product Management)

-- The options of a base product (size, model, material, finish, ...), in order; required ones must be chosen.
CREATE TABLE erp_config_options (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  key TEXT NOT NULL CHECK (length(key) BETWEEN 1 AND 40),
  label TEXT NOT NULL CHECK (length(label) BETWEEN 1 AND 80),
  required INTEGER NOT NULL DEFAULT 1 CHECK (required IN (0, 1)),
  position INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  UNIQUE (company_id, product_id, key),
  FOREIGN KEY (company_id, product_id) REFERENCES erp_products(company_id, id) ON DELETE CASCADE
);

-- The values an option may take and what each adds to the base product's price and standard cost, and to its SKU.
CREATE TABLE erp_config_values (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  option_id TEXT NOT NULL,
  value TEXT NOT NULL CHECK (length(value) BETWEEN 1 AND 60),
  label TEXT NOT NULL CHECK (length(label) BETWEEN 1 AND 120),
  price_delta_cents INTEGER NOT NULL DEFAULT 0 CHECK (price_delta_cents BETWEEN -100000000000 AND 100000000000),
  cost_delta_cents INTEGER NOT NULL DEFAULT 0 CHECK (cost_delta_cents BETWEEN -100000000000 AND 100000000000),
  sku_suffix TEXT NOT NULL DEFAULT '' CHECK (length(sku_suffix) <= 20),
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  position INTEGER NOT NULL DEFAULT 0,
  UNIQUE (company_id, id),
  UNIQUE (company_id, option_id, value),
  FOREIGN KEY (company_id, option_id) REFERENCES erp_config_options(company_id, id) ON DELETE CASCADE
);

-- Rules between options: when one option has a value, another must ("requires") or must not ("excludes") take one of
-- the values named.
CREATE TABLE erp_config_rules (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('requires', 'excludes')),
  if_option TEXT NOT NULL,
  if_value TEXT NOT NULL,
  then_option TEXT NOT NULL,
  then_values_json TEXT NOT NULL DEFAULT '[]',
  message TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0,
  UNIQUE (company_id, id),
  FOREIGN KEY (company_id, product_id) REFERENCES erp_products(company_id, id) ON DELETE CASCADE
);
CREATE INDEX erp_config_rules_product ON erp_config_rules(company_id, product_id);

-- A configured variant remembers its configuration, so the same choice always gives the same variant.
ALTER TABLE erp_products ADD COLUMN config_key TEXT;
CREATE UNIQUE INDEX erp_products_config ON erp_products(company_id, variant_of, config_key) WHERE config_key IS NOT NULL;

-- ------------------------------------------------------------------ 41 supplier portal: invoices, catalogue, details

-- An invoice sent by the supplier through the portal against one of its sent purchase orders: the lines it invoices
-- (order line, quantity, unit price), tax and total. The company accepts it (which starts a three-way invoice match in
-- Invoice matching, where that module is on) or disputes it with a note. One invoice number per supplier.
CREATE TABLE erp_supplier_invoices (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  supplier_id TEXT NOT NULL,
  po_id TEXT NOT NULL,
  invoice_number TEXT NOT NULL COLLATE NOCASE CHECK (length(invoice_number) BETWEEN 1 AND 60),
  invoice_date TEXT NOT NULL CHECK (invoice_date GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
  currency TEXT NOT NULL,
  lines_json TEXT NOT NULL DEFAULT '[]',
  subtotal_cents INTEGER NOT NULL CHECK (subtotal_cents >= 0),
  tax_cents INTEGER NOT NULL DEFAULT 0 CHECK (tax_cents >= 0),
  total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'accepted', 'disputed')),
  submitted_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  submitted_at INTEGER NOT NULL,
  decided_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  decided_at INTEGER,
  decision_note TEXT NOT NULL DEFAULT '',
  -- the invoice match (erp_objects, im_match) started when it was accepted
  match_id TEXT,
  UNIQUE (company_id, id),
  UNIQUE (company_id, supplier_id, invoice_number),
  FOREIGN KEY (company_id, supplier_id) REFERENCES erp_suppliers(company_id, id) ON DELETE CASCADE,
  FOREIGN KEY (company_id, po_id) REFERENCES erp_purchase_orders(company_id, id) ON DELETE CASCADE
);
CREATE INDEX erp_supplier_invoices_supplier ON erp_supplier_invoices(company_id, supplier_id, status);

-- Catalogue updates proposed by the supplier: its part numbers, prices, lead times and minimum orders for products it
-- already supplies (applied to erp_product_suppliers when the company accepts), and new items it offers (recorded; the
-- company links one to a product when it accepts).
CREATE TABLE erp_catalogue_proposals (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  supplier_id TEXT NOT NULL,
  items_json TEXT NOT NULL DEFAULT '[]',
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'accepted', 'rejected')),
  submitted_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  submitted_at INTEGER NOT NULL,
  decided_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  decided_at INTEGER,
  decision_note TEXT NOT NULL DEFAULT '',
  UNIQUE (company_id, id),
  FOREIGN KEY (company_id, supplier_id) REFERENCES erp_suppliers(company_id, id) ON DELETE CASCADE
);
CREATE INDEX erp_catalogue_proposals_supplier ON erp_catalogue_proposals(company_id, supplier_id, status);

-- Changes to the supplier's own details proposed by the supplier: contact details, addresses, contacts and certificates.
-- Bank details are never taken through the portal (a changed bank account is the classic invoice fraud): the company
-- confirms them with the supplier by a known phone number and enters them in Finance.
CREATE TABLE erp_supplier_detail_requests (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  supplier_id TEXT NOT NULL,
  changes_json TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'accepted', 'rejected')),
  submitted_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  submitted_at INTEGER NOT NULL,
  decided_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  decided_at INTEGER,
  decision_note TEXT NOT NULL DEFAULT '',
  UNIQUE (company_id, id),
  FOREIGN KEY (company_id, supplier_id) REFERENCES erp_suppliers(company_id, id) ON DELETE CASCADE
);
CREATE INDEX erp_supplier_detail_requests_supplier ON erp_supplier_detail_requests(company_id, supplier_id, status);

-- A supplier's certificates (quality, insurance, licences) with their expiry: entered by the company or accepted from the
-- supplier's portal. Recorded as the supplier states them: BIZOMAT does not check any certificate.
CREATE TABLE erp_supplier_certificates (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  supplier_id TEXT NOT NULL,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 120),
  number TEXT NOT NULL DEFAULT '',
  issuer TEXT NOT NULL DEFAULT '',
  expires_on TEXT CHECK (expires_on IS NULL OR expires_on GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
  source TEXT NOT NULL DEFAULT 'staff' CHECK (source IN ('staff', 'portal')),
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  FOREIGN KEY (company_id, supplier_id) REFERENCES erp_suppliers(company_id, id) ON DELETE CASCADE
);
CREATE INDEX erp_supplier_certificates_supplier ON erp_supplier_certificates(company_id, supplier_id);

-- ------------------------------------------------------------------ 4 SAML single sign-on (flag sso_saml, off)

-- One SAML 2.0 identity provider per registered company: its entity id, sign-in address and signing certificate, the
-- email domains whose people it signs in. A password sign-in stays allowed (allow_password is kept for a later
-- choice to require single sign-on; nothing reads it yet). Off until a platform
-- admin switches sso_saml on for the company; BIZOMAT tests it with a stand-in provider, not with any named product.
CREATE TABLE sso_connections (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL UNIQUE,
  idp_entity_id TEXT NOT NULL CHECK (length(idp_entity_id) BETWEEN 1 AND 500),
  sso_url TEXT NOT NULL CHECK (sso_url LIKE 'https://%' AND length(sso_url) <= 1000),
  -- PEM or base64 DER of the provider's signing certificate (public)
  certificate TEXT NOT NULL CHECK (length(certificate) BETWEEN 100 AND 20000),
  domains_json TEXT NOT NULL DEFAULT '[]',
  enabled INTEGER NOT NULL DEFAULT 0 CHECK (enabled IN (0, 1)),
  allow_password INTEGER NOT NULL DEFAULT 1 CHECK (allow_password IN (0, 1)),
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Each sign-in started at BIZOMAT: the request id the provider must answer (InResponseTo), once, within ten minutes.
CREATE TABLE sso_requests (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  relay TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  used_at INTEGER
);
CREATE INDEX sso_requests_created ON sso_requests(created_at);

-- Assertion ids already used, so a captured answer cannot be replayed while it is valid.
CREATE TABLE sso_assertions_seen (
  assertion_id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

-- ------------------------------------------------------------------ the owner's switches (10 Dec 2026)

INSERT INTO feature_flags (key, scope, scope_id, value, reason, updated_by, updated_at) VALUES
  ('account_two_factor', 'global', '', 'on', 'Owner approval, 10 Dec 2026: switch on for everyone (migration 0050)', 'migration-0050', 1796860800000),
  ('self_service_password_reset', 'global', '', 'on', 'Owner approval, 10 Dec 2026: switch on for everyone (migration 0050)', 'migration-0050', 1796860800000),
  ('supplier_portal', 'global', '', 'on', 'Owner approval, 10 Dec 2026: switch on for everyone (migration 0050)', 'migration-0050', 1796860800000)
ON CONFLICT(key, scope, scope_id) DO UPDATE SET value = excluded.value, reason = excluded.reason, updated_by = excluded.updated_by, updated_at = excluded.updated_at;

INSERT INTO feature_flag_changes (id, key, scope, scope_id, old_value, new_value, reason, actor_id, kind, ip, created_at) VALUES
  ('mig0050-account_two_factor', 'account_two_factor', 'global', '', NULL, 'on', 'Owner approval, 10 Dec 2026: switch on for everyone (migration 0050)', 'migration-0050', 'change', NULL, 1796860800000),
  ('mig0050-self_service_password_reset', 'self_service_password_reset', 'global', '', NULL, 'on', 'Owner approval, 10 Dec 2026: switch on for everyone (migration 0050)', 'migration-0050', 'change', NULL, 1796860800000),
  ('mig0050-supplier_portal', 'supplier_portal', 'global', '', NULL, 'on', 'Owner approval, 10 Dec 2026: switch on for everyone (migration 0050)', 'migration-0050', 'change', NULL, 1796860800000);
