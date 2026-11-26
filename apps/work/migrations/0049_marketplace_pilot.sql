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
  route TEXT NOT NULL CHECK (route IN ('status', 'categories', 'search', 'profile', 'research')),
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
