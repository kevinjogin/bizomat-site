-- BIZOMAT Marketplace, Phase 1: the foundation (owner's brief "BIZOMAT Marketplace, Phase 1 Foundation", 25 Nov 2026;
-- docs/marketplace/README.md; the design in docs/marketplace/AUDIT-2026-11-25.md). Additive: new mkt_ tables, their
-- indexes and two append-only guards, the category taxonomy, and one column on company_evidence. Reverse:
-- migrations-reverse/0045_marketplace.sql.
--
-- A supplier is a registered company (companies, co_companies): its legal name, ABN and registration status are never
-- copied here, except into the approved snapshot a platform admin publishes. Nothing in this migration refers to the
-- ERP's, the CRM's or Finance's tables: the Marketplace holds only what a business chose to publish and what BIZOMAT
-- recorded about it.

-- Documents a supplier uploads for its Marketplace review use the company's private evidence store and its malware scan
-- (company/scan.ts): nobody opens one before ClamAV has scanned it clean. 'verification' is every existing row (the
-- company registration review, R6); 'marketplace' (a supplier's review documents) and 'rfq' (drawings and documents of a
-- request for quotation, migration 0047) are listed only by the Marketplace.
ALTER TABLE company_evidence ADD COLUMN purpose TEXT NOT NULL DEFAULT 'verification' CHECK (purpose IN ('verification', 'marketplace', 'rfq'));
CREATE INDEX company_evidence_purpose ON company_evidence(company_id, purpose, uploaded_at);

-- The industrial category taxonomy, two levels, kept by platform admins. Ids are permanent (src/shared/marketplace.ts).
CREATE TABLE mkt_categories (
  id TEXT PRIMARY KEY CHECK (length(id) BETWEEN 2 AND 60 AND id NOT GLOB '*[^a-z0-9-]*'),
  parent_id TEXT REFERENCES mkt_categories(id),
  name TEXT NOT NULL CHECK (length(name) BETWEEN 2 AND 80),
  position INTEGER NOT NULL DEFAULT 0,
  archived_at INTEGER,
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  CHECK (parent_id IS NULL OR parent_id <> id)
);
CREATE INDEX mkt_categories_parent ON mkt_categories(parent_id, position);

-- A registered company's supplier record: the profile as the business is editing it, and where its review stands.
-- What the public sees is the snapshot in mkt_published, written only when a platform admin approves.
CREATE TABLE mkt_suppliers (
  company_id TEXT PRIMARY KEY REFERENCES companies(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE CHECK (length(slug) BETWEEN 3 AND 60 AND slug NOT GLOB '*[^a-z0-9-]*' AND slug NOT GLOB '-*' AND slug NOT GLOB '*-' AND slug NOT GLOB '*--*'),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'approved', 'rejected', 'suspended', 'withdrawn')),
  display_name TEXT NOT NULL CHECK (length(display_name) BETWEEN 2 AND 120),
  summary TEXT NOT NULL DEFAULT '' CHECK (length(summary) <= 300),
  description TEXT NOT NULL DEFAULT '' CHECK (length(description) <= 5000),
  website TEXT NOT NULL DEFAULT '' CHECK (website = '' OR (length(website) <= 200 AND website LIKE 'https://%')),
  public_email TEXT NOT NULL DEFAULT '' CHECK (length(public_email) <= 254),
  public_phone TEXT NOT NULL DEFAULT '' CHECK (length(public_phone) <= 30),
  year_established INTEGER CHECK (year_established IS NULL OR year_established BETWEEN 1800 AND 2100),
  employees TEXT NOT NULL DEFAULT '' CHECK (employees IN ('', '1-4', '5-19', '20-199', '200+')),
  primary_category_id TEXT REFERENCES mkt_categories(id),
  -- changes made since the last approval (an approved profile keeps its published snapshot until they are approved)
  changes_pending INTEGER NOT NULL DEFAULT 0 CHECK (changes_pending IN (0, 1)),
  submitted_at INTEGER,
  submitted_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  -- the last decision by a platform admin (approved, rejected, suspended, reinstated), with the reason
  decided_at INTEGER,
  decided_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  decision TEXT CHECK (decision IS NULL OR decision IN ('approved', 'rejected', 'changes_approved', 'changes_rejected', 'suspended', 'reinstated')),
  decision_note TEXT NOT NULL DEFAULT '' CHECK (length(decision_note) <= 1000),
  approved_at INTEGER,
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  updated_by TEXT REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX mkt_suppliers_status ON mkt_suppliers(status, submitted_at);

-- Where the business works. The street address is never public: the public profile shows the suburb, state, postcode
-- and country only.
CREATE TABLE mkt_locations (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES mkt_suppliers(company_id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('head_office', 'branch', 'factory', 'warehouse', 'service_centre')),
  label TEXT NOT NULL DEFAULT '' CHECK (length(label) <= 80),
  address_line TEXT NOT NULL DEFAULT '' CHECK (length(address_line) <= 200),
  suburb TEXT NOT NULL CHECK (length(suburb) BETWEEN 2 AND 80),
  state TEXT NOT NULL CHECK (length(state) BETWEEN 2 AND 60),
  postcode TEXT NOT NULL DEFAULT '' CHECK (length(postcode) <= 12),
  country TEXT NOT NULL DEFAULT 'AU' CHECK (length(country) = 2 AND country NOT GLOB '*[^A-Z]*'),
  position INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  CHECK (country <> 'AU' OR (state IN ('ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA') AND length(postcode) = 4 AND postcode NOT GLOB '*[^0-9]*'))
);
CREATE INDEX mkt_locations_company ON mkt_locations(company_id, position);

-- What the business can do, by category, as the business declares it.
CREATE TABLE mkt_capabilities (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES mkt_suppliers(company_id) ON DELETE CASCADE,
  category_id TEXT NOT NULL REFERENCES mkt_categories(id),
  title TEXT NOT NULL CHECK (length(title) BETWEEN 2 AND 120),
  description TEXT NOT NULL DEFAULT '' CHECK (length(description) <= 2000),
  materials TEXT NOT NULL DEFAULT '' CHECK (length(materials) <= 300),
  capacity TEXT NOT NULL DEFAULT '' CHECK (length(capacity) <= 300),
  standards TEXT NOT NULL DEFAULT '' CHECK (length(standards) <= 300),
  position INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (company_id, id)
);
CREATE INDEX mkt_capabilities_company ON mkt_capabilities(company_id, position);

-- Products and services. A published listing is public only while its supplier is approved and listed. No prices.
CREATE TABLE mkt_listings (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES mkt_suppliers(company_id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('product', 'service')),
  title TEXT NOT NULL CHECK (length(title) BETWEEN 2 AND 120),
  summary TEXT NOT NULL DEFAULT '' CHECK (length(summary) <= 300),
  description TEXT NOT NULL DEFAULT '' CHECK (length(description) <= 5000),
  category_id TEXT NOT NULL REFERENCES mkt_categories(id),
  reference TEXT NOT NULL DEFAULT '' CHECK (length(reference) <= 80),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'removed')),
  published_at INTEGER,
  published_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  removed_at INTEGER,
  removed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  -- 1: removed by a platform admin (the business cannot publish it again); 0: by the business
  removed_by_admin INTEGER NOT NULL DEFAULT 0 CHECK (removed_by_admin IN (0, 1)),
  removed_reason TEXT NOT NULL DEFAULT '' CHECK (length(removed_reason) <= 500),
  search TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  CHECK (status <> 'published' OR published_at IS NOT NULL),
  CHECK (status <> 'removed' OR removed_at IS NOT NULL)
);
CREATE INDEX mkt_listings_company ON mkt_listings(company_id, status, updated_at);
CREATE INDEX mkt_listings_public ON mkt_listings(status, category_id);

-- A document's Marketplace details: what it is, who issued it, when it expires. The file itself is a company_evidence
-- row (purpose 'marketplace'): private, scanned before anyone opens it. Never public.
CREATE TABLE mkt_evidence (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES mkt_suppliers(company_id) ON DELETE CASCADE,
  document_id TEXT NOT NULL UNIQUE REFERENCES company_evidence(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('business_registration', 'certificate', 'licence', 'insurance', 'other')),
  title TEXT NOT NULL CHECK (length(title) BETWEEN 2 AND 160),
  issuer TEXT NOT NULL DEFAULT '' CHECK (length(issuer) <= 160),
  reference TEXT NOT NULL DEFAULT '' CHECK (length(reference) <= 120),
  issued_on TEXT CHECK (issued_on IS NULL OR (length(issued_on) = 10 AND issued_on GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]')),
  expires_on TEXT CHECK (expires_on IS NULL OR (length(expires_on) = 10 AND expires_on GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]')),
  uploaded_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  uploaded_at INTEGER NOT NULL,
  -- withdrawn by the business: kept for the record, no longer supports a check
  removed_at INTEGER,
  removed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, id),
  CHECK (expires_on IS NULL OR issued_on IS NULL OR expires_on >= issued_on)
);
CREATE INDEX mkt_evidence_company ON mkt_evidence(company_id, uploaded_at);
CREATE INDEX mkt_evidence_expiry ON mkt_evidence(expires_on) WHERE expires_on IS NOT NULL AND removed_at IS NULL;

-- Verification records: what a platform admin checked, with the result, the document it rests on, who and when. Area
-- 'identity' is about who the business is; 'document' only records that a document issued by someone else was
-- sighted. A record is never changed or deleted, only revoked with a reason (the guard below).
CREATE TABLE mkt_checks (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES mkt_suppliers(company_id) ON DELETE CASCADE,
  area TEXT NOT NULL CHECK (area IN ('identity', 'document')),
  check_type TEXT NOT NULL CHECK (length(check_type) BETWEEN 3 AND 40),
  result TEXT NOT NULL CHECK (result IN ('passed', 'failed')),
  evidence_id TEXT,
  -- what was checked, for a document: for example the standard a certificate names
  subject TEXT NOT NULL DEFAULT '' CHECK (length(subject) <= 160),
  -- the platform admin's note: private to platform admins
  note TEXT NOT NULL DEFAULT '' CHECK (length(note) <= 1000),
  valid_until TEXT CHECK (valid_until IS NULL OR (length(valid_until) = 10 AND valid_until GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]')),
  checked_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  checked_by_name TEXT NOT NULL CHECK (length(checked_by_name) BETWEEN 1 AND 200),
  checked_at INTEGER NOT NULL,
  revoked_at INTEGER,
  revoked_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  revoked_reason TEXT NOT NULL DEFAULT '' CHECK (length(revoked_reason) <= 500),
  UNIQUE (company_id, id),
  FOREIGN KEY (company_id, evidence_id) REFERENCES mkt_evidence(company_id, id)
);
CREATE INDEX mkt_checks_company ON mkt_checks(company_id, area, checked_at);
CREATE TRIGGER mkt_checks_kept BEFORE UPDATE OF id, company_id, area, check_type, result, evidence_id, subject, note, valid_until, checked_by_name, checked_at ON mkt_checks BEGIN SELECT RAISE(ABORT, 'MKT_RECORD: a verification record is never changed; revoke it and record a new one'); END;

-- The approved public profile: written when a platform admin approves the supplier or its changes, removed when it is
-- suspended or withdrawn. Public pages read only this, the categories, the published listings and the passed checks.
CREATE TABLE mkt_published (
  company_id TEXT PRIMARY KEY REFERENCES mkt_suppliers(company_id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  primary_category_id TEXT REFERENCES mkt_categories(id),
  -- the states the business has locations in, as ',NSW,VIC,' (for the state filter)
  states TEXT NOT NULL DEFAULT '',
  -- the approved fields, exactly as the public profile shows them
  profile_json TEXT NOT NULL,
  search TEXT NOT NULL DEFAULT '',
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  approved_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  approved_at INTEGER NOT NULL
);
CREATE INDEX mkt_published_name ON mkt_published(display_name COLLATE NOCASE);
CREATE TABLE mkt_published_categories (
  company_id TEXT NOT NULL REFERENCES mkt_published(company_id) ON DELETE CASCADE,
  category_id TEXT NOT NULL REFERENCES mkt_categories(id),
  PRIMARY KEY (category_id, company_id)
);
CREATE INDEX mkt_published_categories_company ON mkt_published_categories(company_id);

-- The history of the Marketplace and Intelligence: every change by a business and every action of BIZOMAT's staff, with
-- who, when, and the record before and after. company_id is the business the event is about (null for platform-level
-- actions: categories, staff roles, research). Append only (the guards below); the actor is cleared only when their
-- account is deleted.
CREATE TABLE mkt_events (
  id TEXT PRIMARY KEY,
  company_id TEXT,
  area TEXT NOT NULL DEFAULT 'supplier' CHECK (area IN ('supplier', 'rfq', 'research', 'admin')),
  actor_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  actor_name TEXT NOT NULL DEFAULT '',
  actor_kind TEXT NOT NULL CHECK (actor_kind IN ('business', 'admin', 'participant', 'system')),
  action TEXT NOT NULL CHECK (length(action) BETWEEN 3 AND 60),
  entity_type TEXT NOT NULL CHECK (length(entity_type) BETWEEN 3 AND 30),
  entity_id TEXT,
  summary TEXT NOT NULL CHECK (length(summary) <= 500),
  before_json TEXT,
  after_json TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX mkt_events_company ON mkt_events(company_id, created_at);
CREATE INDEX mkt_events_time ON mkt_events(created_at);
CREATE INDEX mkt_events_area ON mkt_events(area, created_at);
CREATE TRIGGER mkt_events_append_only BEFORE UPDATE OF id, company_id, area, actor_name, actor_kind, action, entity_type, entity_id, summary, before_json, after_json, created_at ON mkt_events BEGIN SELECT RAISE(ABORT, 'MKT_AUDIT: the Marketplace history is append-only'); END;
CREATE TRIGGER mkt_events_no_delete BEFORE DELETE ON mkt_events BEGIN SELECT RAISE(ABORT, 'MKT_AUDIT: the Marketplace history is append-only'); END;

-- The taxonomy (src/shared/marketplace.ts CATEGORIES; 25 Nov 2026 00:00 UTC).
INSERT INTO mkt_categories (id, parent_id, name, position, created_at, updated_at) VALUES
  ('metal-fabrication', NULL, 'Metal fabrication and welding', 1, 1795564800000, 1795564800000),
  ('sheet-metal', 'metal-fabrication', 'Sheet metal work', 1, 1795564800000, 1795564800000),
  ('structural-steel', 'metal-fabrication', 'Structural steel', 2, 1795564800000, 1795564800000),
  ('welding', 'metal-fabrication', 'Welding', 3, 1795564800000, 1795564800000),
  ('profile-cutting', 'metal-fabrication', 'Laser, plasma and waterjet cutting', 4, 1795564800000, 1795564800000),
  ('machining', NULL, 'Machining and precision engineering', 2, 1795564800000, 1795564800000),
  ('cnc-milling', 'machining', 'CNC milling', 1, 1795564800000, 1795564800000),
  ('cnc-turning', 'machining', 'CNC turning', 2, 1795564800000, 1795564800000),
  ('grinding', 'machining', 'Grinding and finishing', 3, 1795564800000, 1795564800000),
  ('toolmaking', 'machining', 'Toolmaking, jigs and fixtures', 4, 1795564800000, 1795564800000),
  ('forming-moulding', NULL, 'Casting, forging and moulding', 3, 1795564800000, 1795564800000),
  ('metal-casting', 'forming-moulding', 'Metal casting', 1, 1795564800000, 1795564800000),
  ('forging', 'forming-moulding', 'Forging', 2, 1795564800000, 1795564800000),
  ('injection-moulding', 'forming-moulding', 'Plastic injection moulding', 3, 1795564800000, 1795564800000),
  ('rubber-composites', 'forming-moulding', 'Rubber and composite moulding', 4, 1795564800000, 1795564800000),
  ('surface-treatment', NULL, 'Surface treatment and coatings', 4, 1795564800000, 1795564800000),
  ('powder-coating', 'surface-treatment', 'Powder coating and painting', 1, 1795564800000, 1795564800000),
  ('galvanising', 'surface-treatment', 'Galvanising', 2, 1795564800000, 1795564800000),
  ('plating', 'surface-treatment', 'Plating and anodising', 3, 1795564800000, 1795564800000),
  ('blasting', 'surface-treatment', 'Abrasive blasting', 4, 1795564800000, 1795564800000),
  ('electrical', NULL, 'Electrical and electronics', 5, 1795564800000, 1795564800000),
  ('electrical-contracting', 'electrical', 'Industrial electrical contracting', 1, 1795564800000, 1795564800000),
  ('switchboards', 'electrical', 'Switchboards and control panels', 2, 1795564800000, 1795564800000),
  ('electronics-assembly', 'electrical', 'Electronics and PCB assembly', 3, 1795564800000, 1795564800000),
  ('cable-assemblies', 'electrical', 'Cable and wire harness assemblies', 4, 1795564800000, 1795564800000),
  ('automation', NULL, 'Automation and controls', 6, 1795564800000, 1795564800000),
  ('plc-scada', 'automation', 'PLC and SCADA', 1, 1795564800000, 1795564800000),
  ('robotics', 'automation', 'Robotics', 2, 1795564800000, 1795564800000),
  ('instrumentation', 'automation', 'Instrumentation', 3, 1795564800000, 1795564800000),
  ('special-machines', 'automation', 'Special purpose machines', 4, 1795564800000, 1795564800000),
  ('mechanical', NULL, 'Mechanical, hydraulics and pneumatics', 7, 1795564800000, 1795564800000),
  ('hydraulics', 'mechanical', 'Hydraulics', 1, 1795564800000, 1795564800000),
  ('pneumatics', 'mechanical', 'Pneumatics', 2, 1795564800000, 1795564800000),
  ('pumps-valves', 'mechanical', 'Pumps and valves', 3, 1795564800000, 1795564800000),
  ('power-transmission', 'mechanical', 'Bearings, gears and power transmission', 4, 1795564800000, 1795564800000),
  ('maintenance-services', NULL, 'Maintenance and repair services', 8, 1795564800000, 1795564800000),
  ('plant-maintenance', 'maintenance-services', 'Plant maintenance', 1, 1795564800000, 1795564800000),
  ('equipment-repair', 'maintenance-services', 'Equipment repair and overhaul', 2, 1795564800000, 1795564800000),
  ('calibration-services', 'maintenance-services', 'Calibration services', 3, 1795564800000, 1795564800000),
  ('condition-monitoring', 'maintenance-services', 'Condition monitoring', 4, 1795564800000, 1795564800000),
  ('engineering-services', NULL, 'Engineering and design services', 9, 1795564800000, 1795564800000),
  ('mechanical-design', 'engineering-services', 'Mechanical design', 1, 1795564800000, 1795564800000),
  ('structural-design', 'engineering-services', 'Structural and civil design', 2, 1795564800000, 1795564800000),
  ('drafting', 'engineering-services', 'Drafting and CAD', 3, 1795564800000, 1795564800000),
  ('testing-inspection', 'engineering-services', 'Testing and inspection services', 4, 1795564800000, 1795564800000),
  ('industrial-supplies', NULL, 'Industrial materials and supplies', 10, 1795564800000, 1795564800000),
  ('metals', 'industrial-supplies', 'Steel and metals', 1, 1795564800000, 1795564800000),
  ('plastics', 'industrial-supplies', 'Plastics and composites', 2, 1795564800000, 1795564800000),
  ('fasteners', 'industrial-supplies', 'Fasteners and fixings', 3, 1795564800000, 1795564800000),
  ('tools-consumables', 'industrial-supplies', 'Tools and consumables', 4, 1795564800000, 1795564800000),
  ('logistics', NULL, 'Packaging, warehousing and logistics', 11, 1795564800000, 1795564800000),
  ('packaging', 'logistics', 'Industrial packaging', 1, 1795564800000, 1795564800000),
  ('freight', 'logistics', 'Freight and transport', 2, 1795564800000, 1795564800000),
  ('warehousing', 'logistics', 'Warehousing', 3, 1795564800000, 1795564800000),
  ('materials-handling', 'logistics', 'Materials handling equipment', 4, 1795564800000, 1795564800000),
  ('safety-environment', NULL, 'Safety and environmental', 12, 1795564800000, 1795564800000),
  ('ppe', 'safety-environment', 'Personal protective equipment', 1, 1795564800000, 1795564800000),
  ('safety-equipment', 'safety-environment', 'Safety equipment and signage', 2, 1795564800000, 1795564800000),
  ('waste-recycling', 'safety-environment', 'Waste and recycling', 3, 1795564800000, 1795564800000),
  ('environmental-services', 'safety-environment', 'Environmental services', 4, 1795564800000, 1795564800000),
  ('construction', NULL, 'Industrial construction and civil', 13, 1795564800000, 1795564800000),
  ('industrial-building', 'construction', 'Industrial building', 1, 1795564800000, 1795564800000),
  ('civil-works', 'construction', 'Civil works', 2, 1795564800000, 1795564800000),
  ('access-scaffolding', 'construction', 'Access and scaffolding', 3, 1795564800000, 1795564800000),
  ('building-services', 'construction', 'Building services', 4, 1795564800000, 1795564800000);
