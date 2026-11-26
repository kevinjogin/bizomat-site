-- BIZOMAT Marketplace and Intelligence, pilot readiness (owner's brief "Phase 6: Industrial Marketplace Pilot
-- Readiness", 26 Nov 2026; docs/marketplace/PILOT-2026-11-26.md). Additive only.
--
-- 1. Survey retention as a number of days, not only a note. A survey cannot open without it; the 15-minute run deletes
--    every response and its answers once the survey has been closed for that many days (or a research approver deletes
--    them earlier). The consent register (intel_consents) is kept: it is the evidence that each answer was given with
--    consent, and it holds no answers. Publications hold only aggregated figures and are kept.
ALTER TABLE intel_surveys ADD COLUMN retention_days INTEGER CHECK (retention_days IS NULL OR retention_days BETWEEN 30 AND 1825);
ALTER TABLE intel_surveys ADD COLUMN answers_deleted_at INTEGER;
ALTER TABLE intel_surveys ADD COLUMN answers_deleted INTEGER NOT NULL DEFAULT 0 CHECK (answers_deleted >= 0);
ALTER TABLE intel_surveys ADD COLUMN answers_deleted_by TEXT;

-- 2. Public search monitoring: one row per hour and public route, counted by the routes themselves. No address, no
--    search words, no person: only how many requests, how many failed, how many were slow, and how long they took.
CREATE TABLE mkt_search_stats (
  bucket INTEGER NOT NULL,
  route TEXT NOT NULL CHECK (route IN ('status', 'categories', 'search', 'listings', 'profile', 'research')),
  requests INTEGER NOT NULL DEFAULT 0 CHECK (requests >= 0),
  errors INTEGER NOT NULL DEFAULT 0 CHECK (errors >= 0),
  slow INTEGER NOT NULL DEFAULT 0 CHECK (slow >= 0),
  total_ms INTEGER NOT NULL DEFAULT 0 CHECK (total_ms >= 0),
  max_ms INTEGER NOT NULL DEFAULT 0 CHECK (max_ms >= 0),
  PRIMARY KEY (bucket, route)
);

-- 3. Marketplace notifications (Phase 6, transactional email): each notification keeps its title and its link into the
--    ERP (both written without confidential content: a reference and an event, never a message, a price or a document
--    link), so a failed email can be retried; a retry names the attempt it repeats. People choose, by category, whether
--    they also want an email; the in-app alert always arrives (it is how the work reaches them).
ALTER TABLE mkt_notifications ADD COLUMN title TEXT NOT NULL DEFAULT '' CHECK (length(title) <= 300);
ALTER TABLE mkt_notifications ADD COLUMN link TEXT NOT NULL DEFAULT '' CHECK (length(link) <= 300);
ALTER TABLE mkt_notifications ADD COLUMN retry_of TEXT;
CREATE TABLE mkt_notification_prefs (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN ('rfq_invitations', 'rfq_responses', 'rfq_messages', 'rfq_status', 'supplier_account', 'evidence_expiry')),
  email INTEGER NOT NULL CHECK (email IN (0, 1)),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, category)
);

-- 4. Supplier onboarding and verification (owner's task "Supplier Registration, Onboarding and Verification",
--    26 Nov 2026). The application's stage is worked out from what is recorded (marketplace/onboarding.ts): draft,
--    submitted, identity check pending, evidence review pending, more information required, approved, rejected,
--    suspended, withdrawn. BIZOMAT asks for more information by sending the application back to draft with a note the
--    supplier sees (never an internal comment). The business's private contact for BIZOMAT, the areas it serves, the
--    equipment and processes behind each capability, and the acceptance of the Marketplace participation statement.
ALTER TABLE mkt_suppliers ADD COLUMN info_request TEXT NOT NULL DEFAULT '' CHECK (length(info_request) <= 1000);
ALTER TABLE mkt_suppliers ADD COLUMN info_requested_at INTEGER;
ALTER TABLE mkt_suppliers ADD COLUMN info_requested_by TEXT;
ALTER TABLE mkt_suppliers ADD COLUMN contact_name TEXT NOT NULL DEFAULT '' CHECK (length(contact_name) <= 120);
ALTER TABLE mkt_suppliers ADD COLUMN contact_email TEXT NOT NULL DEFAULT '' CHECK (length(contact_email) <= 254);
ALTER TABLE mkt_suppliers ADD COLUMN contact_phone TEXT NOT NULL DEFAULT '' CHECK (length(contact_phone) <= 30);
ALTER TABLE mkt_suppliers ADD COLUMN areas_served TEXT NOT NULL DEFAULT '' CHECK (length(areas_served) <= 300);
ALTER TABLE mkt_suppliers ADD COLUMN terms_version INTEGER;
ALTER TABLE mkt_suppliers ADD COLUMN terms_accepted_at INTEGER;
ALTER TABLE mkt_suppliers ADD COLUMN terms_accepted_by TEXT;
ALTER TABLE mkt_capabilities ADD COLUMN equipment TEXT NOT NULL DEFAULT '' CHECK (length(equipment) <= 300);
ALTER TABLE mkt_capabilities ADD COLUMN processes TEXT NOT NULL DEFAULT '' CHECK (length(processes) <= 300);

-- Every automated look-up of a business's registration (ABN Lookup for Australia, Companies House for the United
-- Kingdom, where set up): the source, the identifier, what came back and when. Append only. "unavailable" is never a
-- failure: the application goes to manual review. A result is never invented: without the service set up the outcome
-- is "unavailable" with the reason.
CREATE TABLE mkt_identity_lookups (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES mkt_suppliers(company_id) ON DELETE CASCADE,
  source TEXT NOT NULL CHECK (source IN ('abn_lookup', 'companies_house', 'none')),
  identifier TEXT NOT NULL DEFAULT '' CHECK (length(identifier) <= 40),
  outcome TEXT NOT NULL CHECK (outcome IN ('verified', 'unsuccessful', 'unavailable')),
  registered_status TEXT NOT NULL DEFAULT '' CHECK (length(registered_status) <= 40),
  name_match TEXT NOT NULL DEFAULT '' CHECK (name_match IN ('', 'exact', 'close', 'different')),
  detail TEXT NOT NULL DEFAULT '' CHECK (length(detail) <= 300),
  requested_by TEXT,
  checked_at INTEGER NOT NULL
);
CREATE INDEX mkt_identity_lookups_company ON mkt_identity_lookups(company_id, checked_at);
CREATE TRIGGER mkt_identity_lookups_kept BEFORE UPDATE ON mkt_identity_lookups BEGIN SELECT RAISE(ABORT, 'MKT_AUDIT: an identity look-up is never changed'); END;
CREATE TRIGGER mkt_identity_lookups_no_delete BEFORE DELETE ON mkt_identity_lookups WHEN EXISTS (SELECT 1 FROM mkt_suppliers WHERE company_id = OLD.company_id) BEGIN SELECT RAISE(ABORT, 'MKT_AUDIT: an identity look-up is never deleted'); END;

-- 5. Requests for quotation, completing the buyer's side (owner's brief "Complete Marketplace & Intelligence working
--    model", 26 Nov 2026): an optional target budget the buyer chooses to share or keep to itself, the buyer's
--    instructions on sharing the request's documents, an order completed (recorded only if the buyer chooses to), a
--    quotation's technical deviations (kept unchangeable like the rest of a quotation), and the buyer's own shortlist or
--    rejection of a supplier's quotation (visible to the buyer only).
ALTER TABLE mkt_rfqs ADD COLUMN target_budget_cents INTEGER CHECK (target_budget_cents IS NULL OR target_budget_cents >= 0);
ALTER TABLE mkt_rfqs ADD COLUMN budget_shared INTEGER NOT NULL DEFAULT 0 CHECK (budget_shared IN (0, 1));
ALTER TABLE mkt_rfqs ADD COLUMN sharing_note TEXT NOT NULL DEFAULT '' CHECK (length(sharing_note) <= 500);
ALTER TABLE mkt_rfqs ADD COLUMN completed_at INTEGER;
ALTER TABLE mkt_rfqs ADD COLUMN completed_by TEXT;
ALTER TABLE mkt_rfqs ADD COLUMN completion_note TEXT NOT NULL DEFAULT '' CHECK (length(completion_note) <= 500);
ALTER TABLE mkt_quotes ADD COLUMN deviations TEXT NOT NULL DEFAULT '' CHECK (length(deviations) <= 2000);
CREATE TRIGGER mkt_quotes_deviations_kept BEFORE UPDATE OF deviations ON mkt_quotes BEGIN SELECT RAISE(ABORT, 'MKT_RECORD: a quotation is never changed; submit a revision'); END;
ALTER TABLE mkt_rfq_invitations ADD COLUMN buyer_mark TEXT NOT NULL DEFAULT '' CHECK (buyer_mark IN ('', 'shortlisted', 'rejected'));
ALTER TABLE mkt_rfq_invitations ADD COLUMN buyer_marked_at INTEGER;

-- 6. The public data source register, completing what each source covers and how it was made.
ALTER TABLE intel_sources ADD COLUMN geographic_coverage TEXT NOT NULL DEFAULT '' CHECK (length(geographic_coverage) <= 300);
ALTER TABLE intel_sources ADD COLUMN industry_coverage TEXT NOT NULL DEFAULT '' CHECK (length(industry_coverage) <= 300);
ALTER TABLE intel_sources ADD COLUMN methodology TEXT NOT NULL DEFAULT '' CHECK (length(methodology) <= 2000);
