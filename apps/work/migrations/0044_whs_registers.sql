-- BIZOMAT WHS, Release W2: the registers (owner's decisions of 22 Nov 2026; docs/whs/README.md, design records in
-- docs/whs/design/). Built in four parts: the register foundation and the notifiable incident record, the hazardous
-- chemicals register with safety data sheets (the product master gains its hazard fields), the asbestos register with
-- its management plans and the emergency plans with drills, and first aid with consultation records and safety talks.
--
-- Additive: new tables, new columns with NULL or constant defaults, new indexes and new triggers only. No table is
-- rebuilt, no CHECK list of an earlier table changes and no existing row is changed (0020, 0026 and 0028 stay as they
-- were applied). Every table is a company table: company_id on every row and in every statement
-- (test-node/company-queries.test.ts); rows point at each other through (company_id, id) keys, so a record can never link
-- to another company's.
--
-- No trigger here fires on INSERT: the move of the data to Cloudflare (scripts/migrate/to-cloudflare.mjs) writes rows as
-- plain INSERTs into a schema made by the migrations, and refuses a schema with INSERT triggers (they would run again
-- on rows already valid, a closed talk's sign-ons among them). The three rules that need one are guards in the same
-- transaction as the write, in the code (src/worker/whs/util.ts W2_INSERT_GUARDS): an SDS row of an entry that names a
-- product, an asbestos entry while the register states none is identified, a sign-on to a closed talk.
--
-- Kinds and categories (drill kinds, kit kinds, review triggers, copy purposes, label results, referral, consultation
-- methods, warden roles, code lists) are checked by the code (src/worker/whs/lists-w2.ts) with a length check here, so
-- later releases add to them without a migration; statuses are listed in CHECKs.
--
-- Nothing here is deleted automatically, and nothing here may be deleted by anyone: the registers' records refuse DELETE
-- (only the example company's whole removal passes, through whs_purges in the same transaction, as in 0026). A record
-- added by mistake is marked removed (child rows) or discontinued, retired or withdrawn (records), and its history
-- stays. Records that may have to be kept for years keep a frozen name beside any account reference (person_name,
-- *_by_name), so they still say who they are about when the account is gone.
--
-- Health information (first aid treatment, help needed to evacuate, first aid needs, the per-person health details of
-- an incident) has tables of its own, read only by health officers, the person themself and, for the two kinds of need,
-- the named wardens or first aiders of that person's sites (src/worker/whs/access.ts). They never go in a company export
-- (WHS_EXPORT in src/worker/compliance/export.ts) and their history lines never hold their values.
--
-- Every legal reference these records show stays "Not verified" in the product; BIZOMAT never decides whether a
-- chemical is hazardous, whether material is asbestos, or whether a plan, kit or consultation is adequate.
--
-- Everything here ships on inside the Health and Safety module switch (owner, 22 Nov 2026, as for the Maintenance field
-- release). The one new flag, whs_reminder_emails (email copies of register reminders), lives in
-- src/worker/platform/flags.ts and ships off. The example company never sends email.

-- ------------------------------------------------------------------ foundation

-- Once-only keys and the failIf guards of WHS (the pattern of mt_done in 0024): a second transaction writing the same
-- key fails whole; a guard that inserts a NULL key makes its transaction fail.
CREATE TABLE whs_done (
  company_id TEXT NOT NULL,
  key TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (company_id, key)
);

-- The register settings of a company: review and check intervals in months, each pre-filled by the code with BIZOMAT's
-- suggestion and its Not verified reference (src/worker/whs/registers.ts REGISTER_INTERVALS). Written only by the code
-- as a JSON object of whole numbers from 1 to 120. Retention is not a setting: BIZOMAT keeps everything.
ALTER TABLE whs_settings ADD COLUMN registers_json TEXT NOT NULL DEFAULT '{}';

-- Reviews of any register record, append-only: a chemical's control review (entity_type chemical), a site's chemicals
-- register (chemical_register, entity_id the site), an asbestos register or plan, an emergency plan, a site's first aid
-- arrangements. The latest review of a record gives its next due date. trigger: why it was reviewed (scheduled, a new
-- safety data sheet, a change, a health and safety representative's request, after an incident or a drill, an
-- emergency service's recommendation and the rest: lists-w2.ts). contact_*: the register's contact person, as the
-- regulator templates ask. People are plain columns beside a frozen name, as in whs_events (0026).
CREATE TABLE whs_reviews (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  entity_type TEXT NOT NULL CHECK (length(entity_type) BETWEEN 1 AND 30),
  entity_id TEXT NOT NULL,
  site_id TEXT,
  reviewed_on TEXT NOT NULL CHECK (length(reviewed_on) = 10),
  review_trigger TEXT NOT NULL DEFAULT 'scheduled' CHECK (length(review_trigger) BETWEEN 1 AND 30),
  reason TEXT NOT NULL DEFAULT '',
  hsr_consulted INTEGER NOT NULL DEFAULT 0 CHECK (hsr_consulted IN (0, 1)),
  consulted TEXT NOT NULL DEFAULT '',
  outcome TEXT NOT NULL DEFAULT '',
  changes_made INTEGER NOT NULL DEFAULT 0 CHECK (changes_made IN (0, 1)),
  contact_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  contact_name TEXT NOT NULL DEFAULT '',
  reviewed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  reviewed_by_name TEXT NOT NULL CHECK (length(reviewed_by_name) BETWEEN 1 AND 200),
  created_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  FOREIGN KEY (company_id, site_id) REFERENCES mt_sites(company_id, id)
);
CREATE INDEX whs_reviews_entity ON whs_reviews(company_id, entity_type, entity_id, reviewed_on);
CREATE TRIGGER whs_reviews_append_only BEFORE UPDATE OF id, company_id, entity_type, entity_id, site_id, reviewed_on, review_trigger, reason, hsr_consulted, consulted, outcome, changes_made, contact_name, reviewed_by_name, created_at ON whs_reviews BEGIN SELECT RAISE(ABORT, 'WHS_AUDIT: reviews are append-only'); END;
CREATE TRIGGER whs_reviews_no_delete BEFORE DELETE ON whs_reviews WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_AUDIT: reviews are append-only'); END;

-- Label and sign checks, append-only: a chemical's container labels (entity chemical, with the place when one is
-- named) and an asbestos entry's label or sign (asbestos_item). result: in_place, fixed, missing (lists-w2.ts).
CREATE TABLE whs_label_checks (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  entity_type TEXT NOT NULL CHECK (length(entity_type) BETWEEN 1 AND 30),
  entity_id TEXT NOT NULL,
  place_id TEXT,
  checked_on TEXT NOT NULL CHECK (length(checked_on) = 10),
  result TEXT NOT NULL CHECK (length(result) BETWEEN 1 AND 20),
  note TEXT NOT NULL DEFAULT '',
  checked_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  checked_by_name TEXT NOT NULL CHECK (length(checked_by_name) BETWEEN 1 AND 200),
  created_at INTEGER NOT NULL,
  UNIQUE (company_id, id)
);
CREATE INDEX whs_label_checks_entity ON whs_label_checks(company_id, entity_type, entity_id, checked_on);
CREATE TRIGGER whs_label_checks_append_only BEFORE UPDATE OF id, company_id, entity_type, entity_id, place_id, checked_on, result, note, checked_by_name, created_at ON whs_label_checks BEGIN SELECT RAISE(ABORT, 'WHS_AUDIT: label checks are append-only'); END;
CREATE TRIGGER whs_label_checks_no_delete BEFORE DELETE ON whs_label_checks WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_AUDIT: label checks are append-only'); END;

-- Copies given, append-only: an asbestos register or plan given to a business that will work there, before demolition
-- or refurbishment, or at handover; an emergency plan given to an emergency service organisation. BIZOMAT records
-- that a person gave the copy; it sends nothing. purpose and method: lists-w2.ts.
CREATE TABLE whs_copies_given (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  entity_type TEXT NOT NULL CHECK (length(entity_type) BETWEEN 1 AND 30),
  entity_id TEXT NOT NULL,
  given_on TEXT NOT NULL CHECK (length(given_on) = 10),
  purpose TEXT NOT NULL CHECK (length(purpose) BETWEEN 1 AND 30),
  to_supplier_id TEXT,
  to_name TEXT NOT NULL DEFAULT '',
  method TEXT NOT NULL DEFAULT '' CHECK (length(method) <= 30),
  note TEXT NOT NULL DEFAULT '',
  given_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  given_by_name TEXT NOT NULL CHECK (length(given_by_name) BETWEEN 1 AND 200),
  created_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  FOREIGN KEY (company_id, to_supplier_id) REFERENCES erp_suppliers(company_id, id),
  CHECK (to_supplier_id IS NOT NULL OR length(to_name) BETWEEN 1 AND 200)
);
CREATE INDEX whs_copies_given_entity ON whs_copies_given(company_id, entity_type, entity_id, given_on);
CREATE TRIGGER whs_copies_given_append_only BEFORE UPDATE OF id, company_id, entity_type, entity_id, given_on, purpose, to_supplier_id, to_name, method, note, given_by_name, created_at ON whs_copies_given BEGIN SELECT RAISE(ABORT, 'WHS_AUDIT: copies given are append-only'); END;
CREATE TRIGGER whs_copies_given_no_delete BEFORE DELETE ON whs_copies_given WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_AUDIT: copies given are append-only'); END;

-- Which Maintenance site each ERP Inventory warehouse is at, so a chemical held in a warehouse location shows in that
-- site's register. WHS's own mapping (set in WHS settings); erp_warehouses is not changed. A warehouse with no row is
-- at no site: its chemicals show under "Not at a site" until a WHS manager says where it is.
CREATE TABLE whs_warehouse_sites (
  company_id TEXT NOT NULL,
  warehouse_id TEXT NOT NULL,
  site_id TEXT NOT NULL,
  set_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  set_at INTEGER NOT NULL,
  PRIMARY KEY (company_id, warehouse_id),
  FOREIGN KEY (company_id, warehouse_id) REFERENCES erp_warehouses(company_id, id),
  FOREIGN KEY (company_id, site_id) REFERENCES mt_sites(company_id, id)
);
CREATE INDEX whs_warehouse_sites_site ON whs_warehouse_sites(company_id, site_id);

-- The company's own code lists for the optional national coding of injuries (nature, bodily location, mechanism,
-- agency, breakdown agency: lists-w2.ts CODE_LISTS). BIZOMAT seeds no codes: the national code lists were not read and
-- may be licensed, so a company enters the ones it uses. A code in use is archived, never deleted.
CREATE TABLE whs_code_lists (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  list TEXT NOT NULL CHECK (length(list) BETWEEN 1 AND 30),
  code TEXT NOT NULL CHECK (length(code) BETWEEN 1 AND 20),
  label TEXT NOT NULL CHECK (length(label) BETWEEN 1 AND 200),
  archived_at INTEGER,
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  UNIQUE (company_id, list, code)
);
CREATE TRIGGER whs_code_lists_no_delete BEFORE DELETE ON whs_code_lists WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: a code is archived, not deleted'); END;

-- ------------------------------------------------------------------ the notifiable incident record

-- The details given by telephone when the regulator was notified by telephone, recorded with the submission. How the
-- notice was given (by telephone or in writing) is not a new column: it is worked out from the submission's method
-- (phone: by telephone; online form or email: in writing; in person and other: as the notes say), so the two can never
-- disagree. Frozen once the submission is recorded, like the submission itself (0026's trigger covers its own columns;
-- this one covers the new column).
ALTER TABLE whs_reg_notices ADD COLUMN phone_details TEXT NOT NULL DEFAULT '';
CREATE TRIGGER whs_reg_notices_phone_frozen BEFORE UPDATE OF phone_details ON whs_reg_notices WHEN OLD.status = 'submitted' BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: a recorded submission cannot be changed'); END;

-- What happened after a notice, append-only: the regulator asked for written notice (or said none is needed), written
-- notice sent (its copy attached to the notice as a file), the regulator's details or acknowledgement received, another
-- business that shares the duty notified (with the reference it passed on), the principal contractor told. kind:
-- lists-w2.ts NOTICE_FOLLOWUPS. party: who, as written (the other business, the principal contractor, the regulator's
-- officer). BIZOMAT records what a person did; it sends nothing.
CREATE TABLE whs_notice_followups (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  incident_id TEXT NOT NULL,
  notice_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (length(kind) BETWEEN 1 AND 30),
  on_date TEXT NOT NULL CHECK (length(on_date) = 10),
  party TEXT NOT NULL DEFAULT '',
  reference TEXT NOT NULL DEFAULT '',
  details TEXT NOT NULL DEFAULT '',
  recorded_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  recorded_by_name TEXT NOT NULL CHECK (length(recorded_by_name) BETWEEN 1 AND 200),
  created_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  FOREIGN KEY (company_id, incident_id) REFERENCES whs_incidents(company_id, id),
  FOREIGN KEY (company_id, notice_id) REFERENCES whs_reg_notices(company_id, id)
);
CREATE INDEX whs_notice_followups_notice ON whs_notice_followups(company_id, notice_id, on_date);
CREATE INDEX whs_notice_followups_incident ON whs_notice_followups(company_id, incident_id);
CREATE TRIGGER whs_notice_followups_append_only BEFORE UPDATE OF id, company_id, incident_id, notice_id, kind, on_date, party, reference, details, recorded_by_name, created_at ON whs_notice_followups BEGIN SELECT RAISE(ABORT, 'WHS_AUDIT: notice follow-ups are append-only'); END;
CREATE TRIGGER whs_notice_followups_no_delete BEFORE DELETE ON whs_notice_followups WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_AUDIT: notice follow-ups are append-only'); END;

-- How the incident site was preserved, one per incident: what was preserved and from when, when an inspector attended
-- (the name as written), when and how the site was released, and what was done to help an injured person, make the
-- site safe or for the police. Changed with history (whs_events) until the incident is closed, then kept as it is.
CREATE TABLE whs_incident_preservation (
  company_id TEXT NOT NULL,
  incident_id TEXT NOT NULL,
  preserved TEXT NOT NULL DEFAULT '',
  preserved_from INTEGER,
  inspector_attended_at INTEGER,
  inspector_name TEXT NOT NULL DEFAULT '',
  released_at INTEGER,
  released_how TEXT NOT NULL DEFAULT '' CHECK (length(released_how) <= 30),
  released_note TEXT NOT NULL DEFAULT '',
  assist_actions TEXT NOT NULL DEFAULT '',
  updated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (company_id, incident_id),
  FOREIGN KEY (company_id, incident_id) REFERENCES whs_incidents(company_id, id)
);
CREATE TRIGGER whs_incident_preservation_no_delete BEFORE DELETE ON whs_incident_preservation WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: a preservation record cannot be deleted'); END;

-- Each person injured, made ill or exposed in an incident, read by WHS staff: a company member (person_user_id) or
-- someone without an account, always with a frozen name; their employer (this company, a contractor or labour hire
-- business from the supplier master, a visitor); their own outcome, body part and nature of injury; the optional
-- national coding from the company's code lists; and the fields some jurisdictions add (address, age, occupation,
-- industry, date reported to the insurer), shown only for sites whose jurisdiction pack names them (a pack rule of kind
-- record_fields) and only to WHS staff. The incident's own classification stays the incident's (rates and the
-- notification check use it). A person added by mistake is marked removed, with a reason.
CREATE TABLE whs_incident_people (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  incident_id TEXT NOT NULL,
  seq INTEGER NOT NULL CHECK (seq >= 1),
  person_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  person_name TEXT NOT NULL CHECK (length(person_name) BETWEEN 1 AND 200),
  involvement TEXT NOT NULL DEFAULT 'injured' CHECK (length(involvement) BETWEEN 1 AND 20),
  employer TEXT NOT NULL DEFAULT 'company' CHECK (length(employer) BETWEEN 1 AND 20),
  employer_supplier_id TEXT,
  employer_name TEXT NOT NULL DEFAULT '',
  outcome TEXT NOT NULL DEFAULT 'none' CHECK (length(outcome) BETWEEN 1 AND 30),
  body_part TEXT NOT NULL DEFAULT '',
  injury_nature TEXT NOT NULL DEFAULT '',
  code_nature TEXT NOT NULL DEFAULT '',
  code_location TEXT NOT NULL DEFAULT '',
  code_mechanism TEXT NOT NULL DEFAULT '',
  code_agency TEXT NOT NULL DEFAULT '',
  code_breakdown TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  age_at_injury INTEGER CHECK (age_at_injury IS NULL OR age_at_injury BETWEEN 0 AND 120),
  occupation TEXT NOT NULL DEFAULT '',
  industry TEXT NOT NULL DEFAULT '',
  insurer_reported_on TEXT CHECK (insurer_reported_on IS NULL OR length(insurer_reported_on) = 10),
  removed_at INTEGER,
  removed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  removed_reason TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  UNIQUE (company_id, incident_id, seq),
  FOREIGN KEY (company_id, incident_id) REFERENCES whs_incidents(company_id, id),
  FOREIGN KEY (company_id, employer_supplier_id) REFERENCES erp_suppliers(company_id, id),
  CHECK (removed_at IS NULL OR length(removed_reason) >= 3)
);
CREATE INDEX whs_incident_people_incident ON whs_incident_people(company_id, incident_id, seq);
CREATE INDEX whs_incident_people_person ON whs_incident_people(company_id, person_user_id) WHERE person_user_id IS NOT NULL;
CREATE TRIGGER whs_incident_people_no_delete BEFORE DELETE ON whs_incident_people WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: a person of an incident cannot be deleted'); END;

-- The confidential health details of one person of an incident, read and written only by health officers (as
-- whs_health, which stays for incidents recorded before people were listed): treatment and who gave it, referral, a
-- medical document received and when, injury management and the return to work coordinator, days lost, restrictions.
CREATE TABLE whs_incident_people_health (
  company_id TEXT NOT NULL,
  person_id TEXT NOT NULL,
  incident_id TEXT NOT NULL,
  treatment TEXT NOT NULL DEFAULT '',
  provider TEXT NOT NULL DEFAULT '',
  referred_to TEXT NOT NULL DEFAULT '',
  medical_document INTEGER NOT NULL DEFAULT 0 CHECK (medical_document IN (0, 1)),
  medical_document_on TEXT CHECK (medical_document_on IS NULL OR length(medical_document_on) = 10),
  injury_management INTEGER NOT NULL DEFAULT 0 CHECK (injury_management IN (0, 1)),
  rtw_coordinator TEXT NOT NULL DEFAULT '',
  days_lost INTEGER CHECK (days_lost IS NULL OR days_lost BETWEEN 0 AND 3650),
  restrictions TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  updated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (company_id, person_id),
  FOREIGN KEY (company_id, person_id) REFERENCES whs_incident_people(company_id, id),
  FOREIGN KEY (company_id, incident_id) REFERENCES whs_incidents(company_id, id)
);
CREATE INDEX whs_incident_people_health_incident ON whs_incident_people_health(company_id, incident_id);
CREATE TRIGGER whs_incident_people_health_no_delete BEFORE DELETE ON whs_incident_people_health WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: a health record cannot be deleted'); END;

-- ------------------------------------------------------------------ hazardous chemicals

-- The product master's own hazard flag: NULL not stated, 0 not a hazardous chemical, 1 a hazardous chemical. Written
-- only as NULL, 0 or 1 by the code (src/worker/erp/products.ts), because ALTER TABLE adds no CHECK here (as 0042 did).
-- A product in the WHS register cannot be set to 0 while its entry is active.
ALTER TABLE erp_products ADD COLUMN hazchem INTEGER;
CREATE INDEX erp_products_hazchem ON erp_products(company_id, hazchem) WHERE hazchem = 1;

-- An entry of the hazardous chemicals register. Either it names an ERP product (product_id), and then its identity
-- (number, name, SKU, manufacturer), its suppliers, its safety data sheets and their hazard classification are the
-- product master's and are read from it, never copied here (the CHECK keeps this entry's own identity columns empty);
-- or it is an entry of WHS's own for a chemical not bought through the ERP, holding the same identity itself, with its
-- safety data sheets in erp_sds under chemical_id. One entry per product. An entry of WHS's own can later be linked to a
-- product: its safety data sheets move to the product in the same transaction (the trigger below refuses the link
-- while any is left behind), and an entry never goes back from a product to WHS's own. exception: '' or the reason no
-- full entry is kept (in transit, a consumer product: lists-w2.ts), with the reason given. Discontinued entries stay.
CREATE TABLE whs_chemicals (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  number TEXT NOT NULL,
  product_id TEXT,
  name TEXT NOT NULL DEFAULT '',
  manufacturer TEXT NOT NULL DEFAULT '',
  supplier_id TEXT,
  supplier_name TEXT NOT NULL DEFAULT '',
  use_text TEXT NOT NULL DEFAULT '',
  ppe TEXT NOT NULL DEFAULT '',
  exception TEXT NOT NULL DEFAULT '' CHECK (length(exception) <= 30),
  exception_reason TEXT NOT NULL DEFAULT '',
  added_on TEXT NOT NULL CHECK (length(added_on) = 10),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'discontinued')),
  discontinued_on TEXT CHECK (discontinued_on IS NULL OR length(discontinued_on) = 10),
  discontinued_reason TEXT NOT NULL DEFAULT '',
  imported INTEGER NOT NULL DEFAULT 0 CHECK (imported IN (0, 1)),
  search TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  UNIQUE (company_id, number),
  FOREIGN KEY (company_id, product_id) REFERENCES erp_products(company_id, id),
  FOREIGN KEY (company_id, supplier_id) REFERENCES erp_suppliers(company_id, id),
  CHECK (product_id IS NULL OR (name = '' AND manufacturer = '' AND supplier_id IS NULL AND supplier_name = '')),
  CHECK (product_id IS NOT NULL OR length(name) BETWEEN 1 AND 200),
  CHECK (status <> 'discontinued' OR discontinued_on IS NOT NULL),
  CHECK (exception = '' OR length(exception_reason) >= 3)
);
CREATE UNIQUE INDEX whs_chemicals_product ON whs_chemicals(company_id, product_id) WHERE product_id IS NOT NULL;
CREATE INDEX whs_chemicals_status ON whs_chemicals(company_id, status, updated_at);
CREATE TRIGGER whs_chemicals_no_delete BEFORE DELETE ON whs_chemicals WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: a register entry is discontinued, not deleted'); END;
CREATE TRIGGER whs_chemicals_product_kept BEFORE UPDATE OF product_id ON whs_chemicals WHEN OLD.product_id IS NOT NULL AND NEW.product_id IS NOT OLD.product_id BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: an entry stays with its product'); END;

-- Where an entry is used, handled or stored: either a Maintenance site with the area (a workshop bay, a cleaner's
-- cupboard), or an ERP Inventory location (whose site is its warehouse's, from whs_warehouse_sites: never both, so the
-- two cannot disagree). The largest quantity kept there is WHS's own figure; the quantity on hand now is read live from
-- ERP Inventory (erp_stock) for an entry that names a product, never stored. A place added by mistake is marked removed.
CREATE TABLE whs_chemical_places (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  chemical_id TEXT NOT NULL,
  site_id TEXT,
  location_id TEXT,
  area TEXT NOT NULL DEFAULT '',
  max_quantity REAL CHECK (max_quantity IS NULL OR max_quantity >= 0),
  unit TEXT NOT NULL DEFAULT '',
  use_text TEXT NOT NULL DEFAULT '',
  removed_at INTEGER,
  removed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  FOREIGN KEY (company_id, chemical_id) REFERENCES whs_chemicals(company_id, id),
  FOREIGN KEY (company_id, site_id) REFERENCES mt_sites(company_id, id),
  FOREIGN KEY (company_id, location_id) REFERENCES erp_locations(company_id, id),
  CHECK ((site_id IS NULL) <> (location_id IS NULL))
);
CREATE INDEX whs_chemical_places_chemical ON whs_chemical_places(company_id, chemical_id);
CREATE INDEX whs_chemical_places_site ON whs_chemical_places(company_id, site_id) WHERE site_id IS NOT NULL;
CREATE INDEX whs_chemical_places_location ON whs_chemical_places(company_id, location_id) WHERE location_id IS NOT NULL;
CREATE TRIGGER whs_chemical_places_no_delete BEFORE DELETE ON whs_chemical_places WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: a place is marked removed, not deleted'); END;

-- Safety data sheets: the product master's (product_id) or, for a register entry of WHS's own, that entry's
-- (chemical_id), never both. Each row is one version as obtained: the file as it came (never changed: the business must
-- not change a safety data sheet), an optional translation marked as not part of the original, the dates on it and when
-- it was obtained, and the hazard classification as given on it (signal word, hazard classes, hazard statements,
-- pictograms, transport details), transcribed by a person: BIZOMAT does not classify. The classification of a chemical
-- is its current safety data sheet's, so there is no second copy of it anywhere. One current version per product or
-- entry; adding one supersedes the one before in the same transaction. A transcription error in the current version is
-- corrected with its history; a superseded version is kept as it was. Written only through src/worker/erp/sds.ts, which
-- Products and WHS both call. Not under engineering change orders: it describes the material as supplied, not the
-- company's design.
CREATE TABLE erp_sds (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  product_id TEXT,
  chemical_id TEXT,
  status TEXT NOT NULL DEFAULT 'current' CHECK (status IN ('current', 'superseded')),
  name_on_sds TEXT NOT NULL CHECK (length(name_on_sds) BETWEEN 1 AND 200),
  manufacturer TEXT NOT NULL DEFAULT '',
  supplier_details TEXT NOT NULL DEFAULT '',
  issue_date TEXT CHECK (issue_date IS NULL OR length(issue_date) = 10),
  obtained_on TEXT NOT NULL CHECK (length(obtained_on) = 10),
  obtained_from TEXT NOT NULL DEFAULT '',
  not_classified INTEGER NOT NULL DEFAULT 0 CHECK (not_classified IN (0, 1)),
  signal_word TEXT NOT NULL DEFAULT '' CHECK (length(signal_word) <= 20),
  hazard_classes_json TEXT NOT NULL DEFAULT '[]' CHECK (length(hazard_classes_json) <= 8000),
  hazard_statements_json TEXT NOT NULL DEFAULT '[]' CHECK (length(hazard_statements_json) <= 8000),
  pictograms_json TEXT NOT NULL DEFAULT '[]' CHECK (length(pictograms_json) <= 500),
  un_number TEXT NOT NULL DEFAULT '',
  dg_class TEXT NOT NULL DEFAULT '',
  packing_group TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  file_name TEXT NOT NULL,
  mime TEXT NOT NULL,
  size INTEGER NOT NULL,
  r2_key TEXT NOT NULL,
  translation_name TEXT,
  translation_mime TEXT,
  translation_size INTEGER,
  translation_r2_key TEXT,
  superseded_by TEXT,
  superseded_at INTEGER,
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  FOREIGN KEY (company_id, product_id) REFERENCES erp_products(company_id, id),
  FOREIGN KEY (company_id, chemical_id) REFERENCES whs_chemicals(company_id, id),
  CHECK ((product_id IS NULL) <> (chemical_id IS NULL)),
  CHECK (status = 'current' OR superseded_at IS NOT NULL),
  CHECK (translation_r2_key IS NULL OR (translation_name IS NOT NULL AND translation_mime IS NOT NULL AND translation_size IS NOT NULL))
);
CREATE UNIQUE INDEX erp_sds_product_current ON erp_sds(company_id, product_id) WHERE status = 'current' AND product_id IS NOT NULL;
CREATE UNIQUE INDEX erp_sds_chemical_current ON erp_sds(company_id, chemical_id) WHERE status = 'current' AND chemical_id IS NOT NULL;
CREATE INDEX erp_sds_product ON erp_sds(company_id, product_id, created_at) WHERE product_id IS NOT NULL;
CREATE INDEX erp_sds_chemical ON erp_sds(company_id, chemical_id, created_at) WHERE chemical_id IS NOT NULL;
CREATE INDEX erp_sds_issue ON erp_sds(company_id, status, issue_date);
-- the file as obtained is never replaced: a new file is a new version
CREATE TRIGGER erp_sds_file_kept BEFORE UPDATE OF file_name, mime, size, r2_key, obtained_on, created_at ON erp_sds BEGIN SELECT RAISE(ABORT, 'ERP_SDS: a safety data sheet file is kept as obtained: add a new version'); END;
CREATE TRIGGER erp_sds_translation_once BEFORE UPDATE OF translation_name, translation_mime, translation_size, translation_r2_key ON erp_sds WHEN OLD.translation_r2_key IS NOT NULL BEGIN SELECT RAISE(ABORT, 'ERP_SDS: the translation is kept: add a new version'); END;
-- a superseded version is kept as it was, and never becomes current again
CREATE TRIGGER erp_sds_superseded_kept BEFORE UPDATE OF status, name_on_sds, manufacturer, supplier_details, issue_date, obtained_from, not_classified, signal_word, hazard_classes_json, hazard_statements_json, pictograms_json, un_number, dg_class, packing_group, notes ON erp_sds WHEN OLD.status = 'superseded' BEGIN SELECT RAISE(ABORT, 'ERP_SDS: a superseded safety data sheet is kept as it was'); END;
-- an entry that names a product has no safety data sheets of its own (they are the product's): the code's guard
-- (W2_INSERT_GUARDS.sdsOfProductEntry) in the same transaction as the insert
CREATE TRIGGER erp_sds_no_delete BEFORE DELETE ON erp_sds WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) AND NOT EXISTS (SELECT 1 FROM erp_purges e WHERE e.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'ERP_SDS: safety data sheets are kept'); END;
-- linking an entry of WHS's own to a product: its safety data sheets must have moved to the product first
CREATE TRIGGER whs_chemicals_link_moves_sds BEFORE UPDATE OF product_id ON whs_chemicals WHEN NEW.product_id IS NOT NULL AND EXISTS (SELECT 1 FROM erp_sds s WHERE s.company_id = NEW.company_id AND s.chemical_id = NEW.id) BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: move the entry''s safety data sheets to the product first'); END;

-- ------------------------------------------------------------------ asbestos

-- An asbestos register for a building or area of a Maintenance site (optionally a Maintenance asset), kept by this
-- company or by another person with management or control of the workplace (whose copy this company received on a
-- date). Either it has entries, or it carries a dated statement that no asbestos is identified, with the basis given
-- (never both: the code refuses an entry while the statement stands, and the trigger below the statement while an
-- entry is not removed). The management plan and the naturally occurring asbestos plan are Controlled documents (erp_objects of kind
-- doc_controlled, checked by the code), read only. Handed over to the next person with management or control: kept.
CREATE TABLE whs_asbestos_registers (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  number TEXT NOT NULL,
  site_id TEXT NOT NULL,
  building TEXT NOT NULL CHECK (length(building) BETWEEN 1 AND 200),
  asset_id TEXT,
  held_by TEXT NOT NULL DEFAULT 'company' CHECK (held_by IN ('company', 'other')),
  holder_name TEXT NOT NULL DEFAULT '',
  copy_received_on TEXT CHECK (copy_received_on IS NULL OR length(copy_received_on) = 10),
  built_by_2003 TEXT NOT NULL DEFAULT 'unknown' CHECK (built_by_2003 IN ('yes', 'no', 'unknown')),
  none_identified INTEGER NOT NULL DEFAULT 0 CHECK (none_identified IN (0, 1)),
  statement_on TEXT CHECK (statement_on IS NULL OR length(statement_on) = 10),
  statement_basis TEXT NOT NULL DEFAULT '',
  statement_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  statement_by_name TEXT NOT NULL DEFAULT '',
  amp_doc_id TEXT,
  noa_doc_id TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'handed_over', 'archived')),
  handed_over_on TEXT CHECK (handed_over_on IS NULL OR length(handed_over_on) = 10),
  handed_over_to TEXT NOT NULL DEFAULT '',
  search TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  UNIQUE (company_id, number),
  FOREIGN KEY (company_id, site_id) REFERENCES mt_sites(company_id, id),
  FOREIGN KEY (company_id, asset_id) REFERENCES mt_assets(company_id, id),
  FOREIGN KEY (company_id, amp_doc_id) REFERENCES erp_objects(company_id, id),
  FOREIGN KEY (company_id, noa_doc_id) REFERENCES erp_objects(company_id, id),
  CHECK (none_identified = 0 OR (statement_on IS NOT NULL AND length(statement_basis) >= 3 AND length(statement_by_name) >= 1)),
  CHECK (held_by = 'company' OR length(holder_name) BETWEEN 1 AND 200),
  CHECK (status <> 'handed_over' OR (handed_over_on IS NOT NULL AND length(handed_over_to) >= 1))
);
CREATE UNIQUE INDEX whs_asbestos_registers_area ON whs_asbestos_registers(company_id, site_id, building COLLATE NOCASE) WHERE status = 'active';
CREATE INDEX whs_asbestos_registers_site ON whs_asbestos_registers(company_id, site_id, status);
CREATE TRIGGER whs_asbestos_registers_no_delete BEFORE DELETE ON whs_asbestos_registers WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: an asbestos register cannot be deleted'); END;

-- One identification in an asbestos register: identified (with the competent person and, where a sample was analysed,
-- the sample and laboratory as written) or assumed; the material, the type, friable or not, its condition, its
-- specific location, whether it is in an inaccessible area; its status (present, sealed, enclosed, removed). Removal
-- names the date, the Maintenance work order and the removalist from the supplier master (read only), and the clearance
-- inspection after removal where one was done (date and who did it, the document attached as a file); waste disposal
-- may name the Environment module's record. Removed is final, and the entry stays in the register's history.
CREATE TABLE whs_asbestos_items (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  register_id TEXT NOT NULL,
  seq INTEGER NOT NULL CHECK (seq >= 1),
  location TEXT NOT NULL CHECK (length(location) BETWEEN 1 AND 300),
  inaccessible INTEGER NOT NULL DEFAULT 0 CHECK (inaccessible IN (0, 1)),
  basis TEXT NOT NULL DEFAULT 'identified' CHECK (basis IN ('identified', 'assumed')),
  identified_on TEXT NOT NULL CHECK (length(identified_on) = 10),
  identified_by TEXT NOT NULL DEFAULT '',
  identified_by_supplier_id TEXT,
  sampled INTEGER NOT NULL DEFAULT 0 CHECK (sampled IN (0, 1)),
  sample_ref TEXT NOT NULL DEFAULT '',
  laboratory TEXT NOT NULL DEFAULT '',
  analysis_result TEXT NOT NULL DEFAULT '',
  material TEXT NOT NULL DEFAULT '',
  asbestos_type TEXT NOT NULL DEFAULT '',
  friable TEXT NOT NULL DEFAULT 'unknown' CHECK (friable IN ('friable', 'non_friable', 'unknown')),
  condition TEXT NOT NULL DEFAULT 'unknown' CHECK (length(condition) BETWEEN 1 AND 20),
  extent TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'present' CHECK (status IN ('present', 'sealed', 'enclosed', 'removed')),
  removed_on TEXT CHECK (removed_on IS NULL OR length(removed_on) = 10),
  removal_work_order_id TEXT,
  removalist_supplier_id TEXT,
  removalist_name TEXT NOT NULL DEFAULT '',
  clearance_on TEXT CHECK (clearance_on IS NULL OR length(clearance_on) = 10),
  clearance_by TEXT NOT NULL DEFAULT '',
  waste_record_id TEXT,
  notes TEXT NOT NULL DEFAULT '',
  search TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  UNIQUE (company_id, register_id, seq),
  FOREIGN KEY (company_id, register_id) REFERENCES whs_asbestos_registers(company_id, id),
  FOREIGN KEY (company_id, identified_by_supplier_id) REFERENCES erp_suppliers(company_id, id),
  FOREIGN KEY (company_id, removal_work_order_id) REFERENCES mt_work_orders(company_id, id),
  FOREIGN KEY (company_id, removalist_supplier_id) REFERENCES erp_suppliers(company_id, id),
  FOREIGN KEY (company_id, waste_record_id) REFERENCES erp_objects(company_id, id),
  CHECK (status <> 'removed' OR removed_on IS NOT NULL)
);
CREATE INDEX whs_asbestos_items_register ON whs_asbestos_items(company_id, register_id, seq);
CREATE INDEX whs_asbestos_items_status ON whs_asbestos_items(company_id, status, condition);
CREATE TRIGGER whs_asbestos_items_no_delete BEFORE DELETE ON whs_asbestos_items WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: an asbestos register entry cannot be deleted'); END;
CREATE TRIGGER whs_asbestos_items_removed_final BEFORE UPDATE OF status ON whs_asbestos_items WHEN OLD.status = 'removed' AND NEW.status <> 'removed' BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: a removed entry stays removed: record a new identification'); END;
-- no entry while the statement stands: the code's guard (W2_INSERT_GUARDS.asbestosItemWhileNone) with the insert
CREATE TRIGGER whs_asbestos_none_needs_no_items BEFORE UPDATE OF none_identified ON whs_asbestos_registers WHEN NEW.none_identified = 1 AND EXISTS (SELECT 1 FROM whs_asbestos_items i WHERE i.company_id = NEW.company_id AND i.register_id = NEW.id AND i.status <> 'removed') BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: the register has entries that are not removed'); END;

-- ------------------------------------------------------------------ emergency plans

-- The emergency plan of a Maintenance site (or an area of it; '' the whole site): one active plan per site and area.
-- The plan document is a Controlled document (doc_controlled, checked by the code), read only. procedures_json: the
-- emergency procedures checklist (response, evacuation, notifying emergency services, medical treatment and
-- assistance, communication: each covered or not, with a note); considered_json: what the plan took into account (the
-- work and its hazards, the workplace's size and location, the number and composition of people). drill_months NULL:
-- the company's setting. training_course_id: a Training course (tr_course) for wardens and evacuation, read only.
CREATE TABLE whs_emergency_plans (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  number TEXT NOT NULL,
  site_id TEXT NOT NULL,
  area TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
  doc_id TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'retired')),
  coordinator_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  coordinator_name TEXT NOT NULL DEFAULT '',
  procedures_json TEXT NOT NULL DEFAULT '{}' CHECK (length(procedures_json) <= 20000),
  considered_json TEXT NOT NULL DEFAULT '{}' CHECK (length(considered_json) <= 20000),
  alarms TEXT NOT NULL DEFAULT '',
  numbers TEXT NOT NULL DEFAULT '',
  assembly TEXT NOT NULL DEFAULT '',
  displayed_at TEXT NOT NULL DEFAULT '',
  testing TEXT NOT NULL DEFAULT '',
  drill_months INTEGER CHECK (drill_months IS NULL OR drill_months BETWEEN 1 AND 60),
  training TEXT NOT NULL DEFAULT '',
  training_course_id TEXT,
  activated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  activated_at INTEGER,
  retired_at INTEGER,
  search TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  UNIQUE (company_id, number),
  FOREIGN KEY (company_id, site_id) REFERENCES mt_sites(company_id, id),
  FOREIGN KEY (company_id, doc_id) REFERENCES erp_objects(company_id, id),
  FOREIGN KEY (company_id, training_course_id) REFERENCES erp_objects(company_id, id),
  CHECK (status <> 'retired' OR retired_at IS NOT NULL)
);
CREATE UNIQUE INDEX whs_emergency_plans_active ON whs_emergency_plans(company_id, site_id, area COLLATE NOCASE) WHERE status = 'active';
CREATE INDEX whs_emergency_plans_site ON whs_emergency_plans(company_id, site_id, status);
CREATE TRIGGER whs_emergency_plans_no_delete BEFORE DELETE ON whs_emergency_plans WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: an emergency plan is retired, not deleted'); END;

-- The people named in an emergency plan: chief warden, wardens, deputies and contacts (lists-w2.ts PLAN_ROLES), each a
-- company member (user_id) or a name, with their area and the contact details they agreed to show. A warden who is a
-- member reads the help to evacuate that people of that site chose to share with wardens (whs_health_needs).
CREATE TABLE whs_plan_people (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  plan_id TEXT NOT NULL,
  role TEXT NOT NULL CHECK (length(role) BETWEEN 1 AND 30),
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 200),
  area TEXT NOT NULL DEFAULT '',
  contact TEXT NOT NULL DEFAULT '',
  removed_at INTEGER,
  removed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  FOREIGN KEY (company_id, plan_id) REFERENCES whs_emergency_plans(company_id, id)
);
CREATE INDEX whs_plan_people_plan ON whs_plan_people(company_id, plan_id);
CREATE INDEX whs_plan_people_user ON whs_plan_people(company_id, user_id) WHERE user_id IS NOT NULL AND removed_at IS NULL;
CREATE TRIGGER whs_plan_people_no_delete BEFORE DELETE ON whs_plan_people WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: a person of a plan is marked removed, not deleted'); END;

-- A drill or test of an emergency plan, recorded on a phone: when, what kind (lists-w2.ts DRILL_KINDS), what was
-- tested, how many people took part, how long the evacuation took, the findings and whether it went as planned. Its
-- findings become WHS actions (source drill). client_key: a phone's once-only key, so a drill sent twice is recorded once.
CREATE TABLE whs_drills (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  number TEXT NOT NULL,
  plan_id TEXT NOT NULL,
  held_on TEXT NOT NULL CHECK (length(held_on) = 10),
  held_at TEXT NOT NULL DEFAULT '' CHECK (length(held_at) <= 5),
  kind TEXT NOT NULL CHECK (length(kind) BETWEEN 1 AND 30),
  scenario TEXT NOT NULL DEFAULT '',
  people_count INTEGER CHECK (people_count IS NULL OR people_count BETWEEN 0 AND 100000),
  evac_minutes REAL CHECK (evac_minutes IS NULL OR (evac_minutes >= 0 AND evac_minutes <= 1440)),
  findings TEXT NOT NULL DEFAULT '',
  as_planned INTEGER CHECK (as_planned IS NULL OR as_planned IN (0, 1)),
  recorded_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  recorded_by_name TEXT NOT NULL CHECK (length(recorded_by_name) BETWEEN 1 AND 200),
  client_key TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  UNIQUE (company_id, number),
  FOREIGN KEY (company_id, plan_id) REFERENCES whs_emergency_plans(company_id, id)
);
CREATE UNIQUE INDEX whs_drills_key ON whs_drills(company_id, client_key) WHERE client_key IS NOT NULL;
CREATE INDEX whs_drills_plan ON whs_drills(company_id, plan_id, held_on);
CREATE TRIGGER whs_drills_no_delete BEFORE DELETE ON whs_drills WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: a drill record cannot be deleted'); END;

-- ------------------------------------------------------------------ first aid

-- A site's first aid arrangements: the needs assessment (lists-w2.ts FA_ASSESSMENT: the workers and shifts, the work
-- and its hazards, injuries and illnesses in the last 12 months as counted from the incident register at the time, the
-- distance to medical services, the first aiders, kits, modules and facilities needed), with who assessed it and when.
CREATE TABLE whs_fa_arrangements (
  company_id TEXT NOT NULL,
  site_id TEXT NOT NULL,
  assessment_json TEXT NOT NULL DEFAULT '{}' CHECK (length(assessment_json) <= 20000),
  first_aiders_needed INTEGER CHECK (first_aiders_needed IS NULL OR first_aiders_needed BETWEEN 0 AND 1000),
  rooms TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  assessed_on TEXT CHECK (assessed_on IS NULL OR length(assessed_on) = 10),
  assessed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  updated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (company_id, site_id),
  FOREIGN KEY (company_id, site_id) REFERENCES mt_sites(company_id, id)
);
CREATE TRIGGER whs_fa_arrangements_no_delete BEFORE DELETE ON whs_fa_arrangements WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: first aid arrangements cannot be deleted'); END;

-- The first aiders of a site, shown to everyone in the company (name, areas, shifts and the contact details they agreed
-- to show): a member (user_id) or a name, appointed on a date until ended. Their qualification as WHS records it (the
-- unit or course as on the statement of attainment, the dates attained and of the last CPR refresher, and the document
-- as a file): People and HR's training records are not read in this release. An active first aider who is a member
-- records first aid treatment and reads the first aid needs that people of that site chose to share with first aiders.
CREATE TABLE whs_first_aiders (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  site_id TEXT NOT NULL,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 200),
  areas TEXT NOT NULL DEFAULT '',
  shifts TEXT NOT NULL DEFAULT '',
  contact TEXT NOT NULL DEFAULT '',
  qualification TEXT NOT NULL DEFAULT '',
  attained_on TEXT CHECK (attained_on IS NULL OR length(attained_on) = 10),
  cpr_on TEXT CHECK (cpr_on IS NULL OR length(cpr_on) = 10),
  appointed_on TEXT NOT NULL CHECK (length(appointed_on) = 10),
  ended_on TEXT CHECK (ended_on IS NULL OR length(ended_on) = 10),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'ended')),
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  FOREIGN KEY (company_id, site_id) REFERENCES mt_sites(company_id, id),
  CHECK (status <> 'ended' OR ended_on IS NOT NULL)
);
CREATE UNIQUE INDEX whs_first_aiders_active ON whs_first_aiders(company_id, site_id, user_id) WHERE status = 'active' AND user_id IS NOT NULL;
CREATE INDEX whs_first_aiders_user ON whs_first_aiders(company_id, user_id, status) WHERE user_id IS NOT NULL;
CREATE INDEX whs_first_aiders_site ON whs_first_aiders(company_id, site_id, status);
CREATE TRIGGER whs_first_aiders_no_delete BEFORE DELETE ON whs_first_aiders WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: a first aider''s appointment is ended, not deleted'); END;

-- A first aid kit: where it is, its kind and modules (lists-w2.ts KIT_KINDS), the person responsible for checking it
-- (a member or a name), and how often it is checked (NULL: the company's setting). Retired kits stay.
CREATE TABLE whs_fa_kits (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  number TEXT NOT NULL,
  site_id TEXT NOT NULL,
  location TEXT NOT NULL CHECK (length(location) BETWEEN 1 AND 200),
  kind TEXT NOT NULL DEFAULT 'workplace' CHECK (length(kind) BETWEEN 1 AND 30),
  modules TEXT NOT NULL DEFAULT '',
  responsible_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  responsible_name TEXT NOT NULL DEFAULT '',
  check_months INTEGER CHECK (check_months IS NULL OR check_months BETWEEN 1 AND 24),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'retired')),
  retired_at INTEGER,
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  UNIQUE (company_id, number),
  FOREIGN KEY (company_id, site_id) REFERENCES mt_sites(company_id, id),
  CHECK (status <> 'retired' OR retired_at IS NOT NULL)
);
CREATE INDEX whs_fa_kits_site ON whs_fa_kits(company_id, site_id, status);
CREATE INDEX whs_fa_kits_responsible ON whs_fa_kits(company_id, responsible_user_id) WHERE responsible_user_id IS NOT NULL;
CREATE TRIGGER whs_fa_kits_no_delete BEFORE DELETE ON whs_fa_kits WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: a kit is retired, not deleted'); END;

-- A check of a kit, append-only, made on a phone after a use or at its interval: the date, why, whether everything on
-- its contents list is there and in date afterwards, the items replaced or restocked and the expiry dates noted, the
-- name of the person who checked it as they typed it, and optionally the signature they drew (a whs_files row of kind
-- kit_check: a picture of who signed on screen, not a verified electronic signature). client_key: a phone's once-only key.
CREATE TABLE whs_fa_kit_checks (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  kit_id TEXT NOT NULL,
  checked_on TEXT NOT NULL CHECK (length(checked_on) = 10),
  reason TEXT NOT NULL DEFAULT 'scheduled' CHECK (length(reason) BETWEEN 1 AND 20),
  complete INTEGER NOT NULL CHECK (complete IN (0, 1)),
  items_json TEXT NOT NULL DEFAULT '[]' CHECK (length(items_json) <= 20000),
  note TEXT NOT NULL DEFAULT '',
  checked_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  checked_by_name TEXT NOT NULL CHECK (length(checked_by_name) BETWEEN 1 AND 200),
  signature_file_id TEXT,
  client_key TEXT,
  created_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  FOREIGN KEY (company_id, kit_id) REFERENCES whs_fa_kits(company_id, id)
);
CREATE UNIQUE INDEX whs_fa_kit_checks_key ON whs_fa_kit_checks(company_id, client_key) WHERE client_key IS NOT NULL;
CREATE INDEX whs_fa_kit_checks_kit ON whs_fa_kit_checks(company_id, kit_id, checked_on);
CREATE TRIGGER whs_fa_kit_checks_append_only BEFORE UPDATE OF id, company_id, kit_id, checked_on, reason, complete, items_json, note, checked_by_name, signature_file_id, client_key, created_at ON whs_fa_kit_checks BEGIN SELECT RAISE(ABORT, 'WHS_AUDIT: kit checks are append-only'); END;
CREATE TRIGGER whs_fa_kit_checks_no_delete BEFORE DELETE ON whs_fa_kit_checks WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_AUDIT: kit checks are append-only'); END;

-- First aid treatment (health information), read only by health officers, the first aider who gave or recorded it
-- while they are an active first aider, and the person treated when they are a member: when, the person (frozen name),
-- the first aider (frozen name), what happened, the first aid given and where the person went next (lists-w2.ts
-- REFERRALS). A treatment for an injury or illness caused by work is also reported as an incident (outcome first aid
-- only) and linked here: the incident never repeats the treatment, and this record never repeats the incident.
CREATE TABLE whs_fa_treatments (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  number TEXT NOT NULL,
  site_id TEXT,
  treated_on TEXT NOT NULL CHECK (length(treated_on) = 10),
  treated_at TEXT NOT NULL DEFAULT '' CHECK (length(treated_at) <= 5),
  person_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  person_name TEXT NOT NULL CHECK (length(person_name) BETWEEN 1 AND 200),
  first_aider_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  first_aider_name TEXT NOT NULL CHECK (length(first_aider_name) BETWEEN 1 AND 200),
  what_happened TEXT NOT NULL DEFAULT '',
  treatment TEXT NOT NULL CHECK (length(treatment) BETWEEN 1 AND 5000),
  referred TEXT NOT NULL DEFAULT 'none' CHECK (length(referred) BETWEEN 1 AND 30),
  work_related TEXT NOT NULL DEFAULT 'unknown' CHECK (work_related IN ('yes', 'no', 'unknown')),
  incident_id TEXT,
  recorded_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  UNIQUE (company_id, number),
  FOREIGN KEY (company_id, site_id) REFERENCES mt_sites(company_id, id),
  FOREIGN KEY (company_id, incident_id) REFERENCES whs_incidents(company_id, id)
);
CREATE INDEX whs_fa_treatments_date ON whs_fa_treatments(company_id, treated_on);
CREATE INDEX whs_fa_treatments_aider ON whs_fa_treatments(company_id, first_aider_user_id) WHERE first_aider_user_id IS NOT NULL;
CREATE INDEX whs_fa_treatments_person ON whs_fa_treatments(company_id, person_user_id) WHERE person_user_id IS NOT NULL;
CREATE TRIGGER whs_fa_treatments_no_delete BEFORE DELETE ON whs_fa_treatments WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: a health record cannot be deleted'); END;

-- Health information a person shares for emergencies, only with their consent: help needed to evacuate (kind
-- evacuation: read by the person, health officers and the named wardens of the person's sites) or a first aid need
-- requiring specific treatment in an emergency (kind first_aid: read by the person, health officers and the active
-- first aiders of the person's sites). The person records their own in the app (consent in_app, the readers named on
-- the form before it is saved), or a health officer records it with the consent given in writing (the document as a
-- health file) or by word, and when. Withdrawing consent clears what was shared at once (the CHECK) and keeps only that
-- it was withdrawn and when; a withdrawn record never comes back (a new one is made with new consent). review_on: when
-- to ask the person whether it is still right.
CREATE TABLE whs_health_needs (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('evacuation', 'first_aid')),
  person_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  person_name TEXT NOT NULL CHECK (length(person_name) BETWEEN 1 AND 200),
  details TEXT NOT NULL DEFAULT '' CHECK (length(details) <= 3000),
  consent_on TEXT NOT NULL CHECK (length(consent_on) = 10),
  consent_how TEXT NOT NULL CHECK (consent_how IN ('in_app', 'in_writing', 'verbal')),
  consent_recorded_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  consent_recorded_by_name TEXT NOT NULL CHECK (length(consent_recorded_by_name) BETWEEN 1 AND 200),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'withdrawn')),
  withdrawn_on TEXT CHECK (withdrawn_on IS NULL OR length(withdrawn_on) = 10),
  withdrawn_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  review_on TEXT CHECK (review_on IS NULL OR length(review_on) = 10),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  CHECK (status = 'active' OR (details = '' AND withdrawn_on IS NOT NULL)),
  CHECK (status = 'withdrawn' OR length(details) >= 1)
);
CREATE INDEX whs_health_needs_person ON whs_health_needs(company_id, person_user_id, status) WHERE person_user_id IS NOT NULL;
CREATE INDEX whs_health_needs_kind ON whs_health_needs(company_id, kind, status);
CREATE TRIGGER whs_health_needs_no_return BEFORE UPDATE OF status ON whs_health_needs WHEN OLD.status = 'withdrawn' BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: consent was withdrawn: record it again with new consent'); END;
CREATE TRIGGER whs_health_needs_no_delete BEFORE DELETE ON whs_health_needs WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: a health record cannot be deleted'); END;

-- The sites a shared need applies to (the wardens and first aiders of these sites read it). A plain mapping: changed
-- by the person or a health officer while the record is active.
CREATE TABLE whs_health_need_sites (
  company_id TEXT NOT NULL,
  need_id TEXT NOT NULL,
  site_id TEXT NOT NULL,
  PRIMARY KEY (company_id, need_id, site_id),
  FOREIGN KEY (company_id, need_id) REFERENCES whs_health_needs(company_id, id),
  FOREIGN KEY (company_id, site_id) REFERENCES mt_sites(company_id, id)
);
CREATE INDEX whs_health_need_sites_site ON whs_health_need_sites(company_id, site_id);

-- ------------------------------------------------------------------ consultation and safety talks

-- A record of consulting workers about a safety matter: the matter and the records it concerns (whs_links), who was
-- identified as affected, who took part (whs_consultation_people), when, where and how (lists-w2.ts CONSULT_METHODS),
-- who led it, the key issues raised, the decision and why. Its actions are WHS actions (source consultation).
-- displayed: put up for the site's workers (then every member reads it). confidential: about a confidential matter (a
-- psychosocial report, for example): read only by confidential readers and the people who took part.
CREATE TABLE whs_consultations (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  number TEXT NOT NULL,
  site_id TEXT,
  held_on TEXT NOT NULL CHECK (length(held_on) = 10),
  location TEXT NOT NULL DEFAULT '',
  method TEXT NOT NULL DEFAULT 'meeting' CHECK (length(method) BETWEEN 1 AND 30),
  led_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  led_by_name TEXT NOT NULL CHECK (length(led_by_name) BETWEEN 1 AND 200),
  matter TEXT NOT NULL CHECK (length(matter) BETWEEN 1 AND 2000),
  affected TEXT NOT NULL DEFAULT '',
  issues TEXT NOT NULL DEFAULT '',
  decision TEXT NOT NULL DEFAULT '',
  reasons TEXT NOT NULL DEFAULT '',
  displayed INTEGER NOT NULL DEFAULT 0 CHECK (displayed IN (0, 1)),
  displayed_where TEXT NOT NULL DEFAULT '',
  confidential INTEGER NOT NULL DEFAULT 0 CHECK (confidential IN (0, 1)),
  search TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  UNIQUE (company_id, number),
  FOREIGN KEY (company_id, site_id) REFERENCES mt_sites(company_id, id),
  CHECK (confidential = 0 OR displayed = 0)
);
CREATE INDEX whs_consultations_date ON whs_consultations(company_id, held_on);
CREATE TRIGGER whs_consultations_no_delete BEFORE DELETE ON whs_consultations WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: a consultation record cannot be deleted'); END;

CREATE TABLE whs_consultation_people (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  consultation_id TEXT NOT NULL,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 200),
  part TEXT NOT NULL DEFAULT 'worker' CHECK (length(part) BETWEEN 1 AND 20),
  removed_at INTEGER,
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  FOREIGN KEY (company_id, consultation_id) REFERENCES whs_consultations(company_id, id)
);
CREATE INDEX whs_consultation_people_consultation ON whs_consultation_people(company_id, consultation_id);
CREATE INDEX whs_consultation_people_user ON whs_consultation_people(company_id, user_id) WHERE user_id IS NOT NULL AND removed_at IS NULL;
CREATE TRIGGER whs_consultation_people_no_delete BEFORE DELETE ON whs_consultation_people WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: a person of a consultation is marked removed, not deleted'); END;

-- A safety talk (toolbox talk): when and where, who presented it (a member or a name), the topics, notes and the
-- feedback raised. Open while people sign on; closed, it is kept as it is.
CREATE TABLE whs_talks (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  number TEXT NOT NULL,
  site_id TEXT,
  held_on TEXT NOT NULL CHECK (length(held_on) = 10),
  held_at TEXT NOT NULL DEFAULT '' CHECK (length(held_at) <= 5),
  presenter_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  presenter_name TEXT NOT NULL CHECK (length(presenter_name) BETWEEN 1 AND 200),
  topics TEXT NOT NULL CHECK (length(topics) BETWEEN 1 AND 2000),
  notes TEXT NOT NULL DEFAULT '',
  feedback TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  closed_at INTEGER,
  closed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  search TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  UNIQUE (company_id, number),
  FOREIGN KEY (company_id, site_id) REFERENCES mt_sites(company_id, id),
  CHECK (status = 'open' OR closed_at IS NOT NULL)
);
CREATE INDEX whs_talks_date ON whs_talks(company_id, status, held_on);
CREATE TRIGGER whs_talks_no_delete BEFORE DELETE ON whs_talks WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: a safety talk cannot be deleted'); END;
CREATE TRIGGER whs_talks_closed_kept BEFORE UPDATE OF held_on, held_at, presenter_name, topics, notes, feedback, site_id ON whs_talks WHEN OLD.status = 'closed' BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: a closed talk is kept as it is'); END;

-- Who signed on to a talk: a member signing themself on (how self, once per member: the unique index), or a name added
-- by the presenter or WHS staff for someone without an account (how added). Closed talks take no sign-on (the code's
-- guard) and keep their list as it is (the trigger); while open, a wrong name is marked removed.
CREATE TABLE whs_talk_attendees (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  talk_id TEXT NOT NULL,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 200),
  signed_at INTEGER NOT NULL,
  how TEXT NOT NULL CHECK (how IN ('self', 'added')),
  added_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  feedback TEXT NOT NULL DEFAULT '',
  removed_at INTEGER,
  removed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, id),
  FOREIGN KEY (company_id, talk_id) REFERENCES whs_talks(company_id, id)
);
CREATE UNIQUE INDEX whs_talk_attendees_user ON whs_talk_attendees(company_id, talk_id, user_id) WHERE user_id IS NOT NULL AND removed_at IS NULL;
CREATE INDEX whs_talk_attendees_talk ON whs_talk_attendees(company_id, talk_id, signed_at);
-- no sign-on to a closed talk: the code's guard (W2_INSERT_GUARDS.attendeeOfClosedTalk) with the insert
CREATE TRIGGER whs_talk_attendees_closed_kept BEFORE UPDATE OF name, signed_at, how, feedback, removed_at ON whs_talk_attendees WHEN EXISTS (SELECT 1 FROM whs_talks t WHERE t.company_id = OLD.company_id AND t.id = OLD.talk_id AND t.status = 'closed') BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: the talk is closed'); END;
CREATE TRIGGER whs_talk_attendees_no_delete BEFORE DELETE ON whs_talk_attendees WHEN NOT EXISTS (SELECT 1 FROM whs_purges p WHERE p.company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'WHS_PROTECTED: a sign-on is marked removed, not deleted'); END;
