-- BIZOMAT Marketplace, Phase 2: requests for quotation between businesses (docs/marketplace/README.md, "Requests for
-- quotation"). Additive: new mkt_ tables, their indexes and one guard. Reverse: migrations-reverse/0047_marketplace_rfq.sql.
--
-- An RFQ belongs to the buying company (company_id). Each invited supplier sees the RFQ, the buyer's documents, its own
-- thread and its own quotations, never another supplier's. BIZOMAT is not a party: no payment, commission or contract is
-- recorded here, and a quotation is the supplier's offer to the buyer, outside BIZOMAT.
CREATE TABLE mkt_rfqs (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  reference TEXT NOT NULL UNIQUE CHECK (length(reference) BETWEEN 4 AND 20),
  title TEXT NOT NULL CHECK (length(title) BETWEEN 3 AND 160),
  description TEXT NOT NULL DEFAULT '' CHECK (length(description) <= 5000),
  category_id TEXT REFERENCES mkt_categories(id),
  technical_requirements TEXT NOT NULL DEFAULT '' CHECK (length(technical_requirements) <= 5000),
  quality_requirements TEXT NOT NULL DEFAULT '' CHECK (length(quality_requirements) <= 2000),
  delivery_suburb TEXT NOT NULL DEFAULT '' CHECK (length(delivery_suburb) <= 80),
  delivery_state TEXT NOT NULL DEFAULT '' CHECK (length(delivery_state) <= 60),
  delivery_country TEXT NOT NULL DEFAULT 'AU' CHECK (length(delivery_country) = 2),
  delivery_terms TEXT NOT NULL DEFAULT '' CHECK (length(delivery_terms) <= 300),
  required_by TEXT CHECK (required_by IS NULL OR (length(required_by) = 10 AND required_by GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]')),
  reply_by TEXT CHECK (reply_by IS NULL OR (length(reply_by) = 10 AND reply_by GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]')),
  expires_on TEXT CHECK (expires_on IS NULL OR (length(expires_on) = 10 AND expires_on GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]')),
  currency TEXT NOT NULL DEFAULT 'AUD' CHECK (length(currency) = 3 AND currency NOT GLOB '*[^A-Z]*'),
  -- draft: the buyer's; submitted: held for BIZOMAT's review before it is sent; sent: with the suppliers;
  -- closed: finished by the buyer; cancelled: by the buyer or BIZOMAT; expired: open past expires_on
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'sent', 'closed', 'cancelled', 'expired')),
  review_reasons_json TEXT NOT NULL DEFAULT '[]',
  submitted_at INTEGER,
  submitted_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  released_at INTEGER,
  released_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  sent_at INTEGER,
  outcome TEXT CHECK (outcome IS NULL OR outcome IN ('awarded', 'not_awarded', 'no_decision')),
  outcome_supplier_company_id TEXT,
  outcome_note TEXT NOT NULL DEFAULT '' CHECK (length(outcome_note) <= 1000),
  outcome_at INTEGER,
  outcome_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  closed_at INTEGER,
  closed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  cancelled_at INTEGER,
  cancelled_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  cancel_reason TEXT NOT NULL DEFAULT '' CHECK (length(cancel_reason) <= 500),
  expired_at INTEGER,
  search TEXT NOT NULL DEFAULT '',
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  updated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, id),
  CHECK (outcome IS NULL OR outcome_at IS NOT NULL),
  CHECK (outcome <> 'awarded' OR outcome_supplier_company_id IS NOT NULL),
  CHECK (reply_by IS NULL OR expires_on IS NULL OR expires_on >= reply_by)
);
CREATE INDEX mkt_rfqs_company ON mkt_rfqs(company_id, status, updated_at);
CREATE INDEX mkt_rfqs_status ON mkt_rfqs(status, updated_at);
CREATE INDEX mkt_rfqs_expiry ON mkt_rfqs(expires_on) WHERE status = 'sent';

-- The structured requirements: one line per item, with material, process, quantity and the technical details.
CREATE TABLE mkt_rfq_lines (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  rfq_id TEXT NOT NULL,
  position INTEGER NOT NULL,
  item TEXT NOT NULL CHECK (length(item) BETWEEN 2 AND 160),
  material TEXT NOT NULL DEFAULT '' CHECK (length(material) <= 160),
  process TEXT NOT NULL DEFAULT '' CHECK (length(process) <= 160),
  quantity REAL NOT NULL CHECK (quantity > 0),
  uom TEXT NOT NULL DEFAULT 'each' CHECK (length(uom) BETWEEN 1 AND 20),
  finish TEXT NOT NULL DEFAULT '' CHECK (length(finish) <= 160),
  tolerance TEXT NOT NULL DEFAULT '' CHECK (length(tolerance) <= 160),
  notes TEXT NOT NULL DEFAULT '' CHECK (length(notes) <= 1000),
  UNIQUE (company_id, id),
  FOREIGN KEY (company_id, rfq_id) REFERENCES mkt_rfqs(company_id, id) ON DELETE CASCADE
);
CREATE INDEX mkt_rfq_lines_rfq ON mkt_rfq_lines(company_id, rfq_id, position);

-- The suppliers chosen for an RFQ, and where each one's response stands.
CREATE TABLE mkt_rfq_invitations (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  rfq_id TEXT NOT NULL,
  supplier_company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'selected' CHECK (status IN ('selected', 'invited', 'viewed', 'accepted', 'declined', 'clarification', 'quoted', 'withdrawn')),
  invited_at INTEGER,
  viewed_at INTEGER,
  responded_at INTEGER,
  decline_reason TEXT NOT NULL DEFAULT '' CHECK (length(decline_reason) <= 500),
  updated_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  UNIQUE (rfq_id, supplier_company_id),
  CHECK (supplier_company_id <> company_id),
  FOREIGN KEY (company_id, rfq_id) REFERENCES mkt_rfqs(company_id, id) ON DELETE CASCADE
);
CREATE INDEX mkt_rfq_invitations_supplier ON mkt_rfq_invitations(supplier_company_id, status, updated_at);

-- Clarification questions and answers: one thread per RFQ and supplier; an addendum (supplier_company_id NULL) goes to
-- every invited supplier and never names who asked.
CREATE TABLE mkt_rfq_messages (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  rfq_id TEXT NOT NULL,
  supplier_company_id TEXT,
  kind TEXT NOT NULL CHECK (kind IN ('question', 'answer', 'addendum')),
  author_company_id TEXT NOT NULL,
  author_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL CHECK (length(body) BETWEEN 1 AND 4000),
  created_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  CHECK (kind = 'addendum' OR supplier_company_id IS NOT NULL),
  FOREIGN KEY (company_id, rfq_id) REFERENCES mkt_rfqs(company_id, id) ON DELETE CASCADE
);
CREATE INDEX mkt_rfq_messages_thread ON mkt_rfq_messages(company_id, rfq_id, supplier_company_id, created_at);

-- Quotations: each revision is a new row (version + 1); the earlier one becomes superseded and is never changed.
CREATE TABLE mkt_quotes (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  rfq_id TEXT NOT NULL,
  supplier_company_id TEXT NOT NULL,
  version INTEGER NOT NULL CHECK (version >= 1),
  status TEXT NOT NULL CHECK (status IN ('current', 'superseded', 'withdrawn')),
  total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
  currency TEXT NOT NULL CHECK (length(currency) = 3 AND currency NOT GLOB '*[^A-Z]*'),
  price_basis TEXT NOT NULL DEFAULT '' CHECK (length(price_basis) <= 160),
  valid_until TEXT NOT NULL CHECK (length(valid_until) = 10 AND valid_until GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  delivery_days INTEGER CHECK (delivery_days IS NULL OR delivery_days BETWEEN 0 AND 1000),
  delivery_estimate TEXT NOT NULL DEFAULT '' CHECK (length(delivery_estimate) <= 300),
  exclusions TEXT NOT NULL DEFAULT '' CHECK (length(exclusions) <= 2000),
  assumptions TEXT NOT NULL DEFAULT '' CHECK (length(assumptions) <= 2000),
  notes TEXT NOT NULL DEFAULT '' CHECK (length(notes) <= 2000),
  lines_json TEXT NOT NULL DEFAULT '[]',
  submitted_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  submitted_by_name TEXT NOT NULL DEFAULT '',
  submitted_at INTEGER NOT NULL,
  superseded_at INTEGER,
  withdrawn_at INTEGER,
  withdrawn_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, id),
  UNIQUE (rfq_id, supplier_company_id, version),
  FOREIGN KEY (company_id, rfq_id) REFERENCES mkt_rfqs(company_id, id) ON DELETE CASCADE
);
CREATE UNIQUE INDEX mkt_quotes_current ON mkt_quotes(rfq_id, supplier_company_id) WHERE status = 'current';
CREATE INDEX mkt_quotes_supplier ON mkt_quotes(supplier_company_id, submitted_at);
CREATE TRIGGER mkt_quotes_kept BEFORE UPDATE OF id, company_id, rfq_id, supplier_company_id, version, total_cents, currency, price_basis, valid_until, delivery_days, delivery_estimate, exclusions, assumptions, notes, lines_json, submitted_by_name, submitted_at ON mkt_quotes BEGIN SELECT RAISE(ABORT, 'MKT_RECORD: a quotation is never changed; submit a revision'); END;

-- Drawings and documents of an RFQ. The file is a company_evidence row (purpose 'rfq') of the uploading company: private,
-- scanned for malware before anyone opens it. supplier_company_id NULL: the buyer's document, for every invited supplier;
-- set: a document of that supplier's thread (its quotation document, or one the buyer sent only to it).
CREATE TABLE mkt_rfq_files (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  rfq_id TEXT NOT NULL,
  document_id TEXT NOT NULL UNIQUE REFERENCES company_evidence(id) ON DELETE CASCADE,
  owner_company_id TEXT NOT NULL,
  supplier_company_id TEXT,
  kind TEXT NOT NULL CHECK (kind IN ('drawing', 'specification', 'quote_document', 'other')),
  title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 160),
  uploaded_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  uploaded_at INTEGER NOT NULL,
  removed_at INTEGER,
  removed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, id),
  FOREIGN KEY (company_id, rfq_id) REFERENCES mkt_rfqs(company_id, id) ON DELETE CASCADE
);
CREATE INDEX mkt_rfq_files_rfq ON mkt_rfq_files(company_id, rfq_id, uploaded_at);

-- Short-lived links to a private document: for one signed-in person, five minutes, used once. Only the hash is kept.
CREATE TABLE mkt_file_links (
  token_hash TEXT PRIMARY KEY,
  file_id TEXT NOT NULL,
  file_kind TEXT NOT NULL CHECK (file_kind IN ('evidence', 'rfq')),
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  actor_role TEXT NOT NULL CHECK (actor_role IN ('business', 'buyer', 'supplier', 'staff')),
  company_id TEXT,
  expires_at INTEGER NOT NULL,
  used_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX mkt_file_links_expiry ON mkt_file_links(expires_at);
