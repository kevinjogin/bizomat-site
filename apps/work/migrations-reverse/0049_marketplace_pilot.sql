-- Reverse of migrations/0049_marketplace_pilot.sql. Run only after a database copy, with this release's code rolled back.
--
-- Lost: each survey's retention period in days and the record of when its answers were deleted (and by whom), and the
-- hourly counts of the public Marketplace and research routes, each notification's title and link and the retry it
-- repeats, people's Marketplace email choices, the requests for more information, the business contact for BIZOMAT, areas
-- served, equipment and processes, the acceptance of the participation statement and the record of identity look-ups; requests'
-- target budgets, sharing notes and completions, quotations' deviations, the buyer's marks, and the sources' coverage
-- and methodology. No survey answer, consent or supplier record is lost.
ALTER TABLE intel_sources DROP COLUMN methodology;
ALTER TABLE intel_sources DROP COLUMN industry_coverage;
ALTER TABLE intel_sources DROP COLUMN geographic_coverage;
ALTER TABLE mkt_rfq_invitations DROP COLUMN buyer_marked_at;
ALTER TABLE mkt_rfq_invitations DROP COLUMN buyer_mark;
DROP TRIGGER IF EXISTS mkt_quotes_deviations_kept;
ALTER TABLE mkt_quotes DROP COLUMN deviations;
ALTER TABLE mkt_rfqs DROP COLUMN completion_note;
ALTER TABLE mkt_rfqs DROP COLUMN completed_by;
ALTER TABLE mkt_rfqs DROP COLUMN completed_at;
ALTER TABLE mkt_rfqs DROP COLUMN sharing_note;
ALTER TABLE mkt_rfqs DROP COLUMN budget_shared;
ALTER TABLE mkt_rfqs DROP COLUMN target_budget_cents;
DROP TRIGGER IF EXISTS mkt_identity_lookups_no_delete;
DROP TRIGGER IF EXISTS mkt_identity_lookups_kept;
DROP INDEX IF EXISTS mkt_identity_lookups_company;
DROP TABLE IF EXISTS mkt_identity_lookups;
ALTER TABLE mkt_capabilities DROP COLUMN processes;
ALTER TABLE mkt_capabilities DROP COLUMN equipment;
ALTER TABLE mkt_suppliers DROP COLUMN terms_accepted_by;
ALTER TABLE mkt_suppliers DROP COLUMN terms_accepted_at;
ALTER TABLE mkt_suppliers DROP COLUMN terms_version;
ALTER TABLE mkt_suppliers DROP COLUMN areas_served;
ALTER TABLE mkt_suppliers DROP COLUMN contact_phone;
ALTER TABLE mkt_suppliers DROP COLUMN contact_email;
ALTER TABLE mkt_suppliers DROP COLUMN contact_name;
ALTER TABLE mkt_suppliers DROP COLUMN info_requested_by;
ALTER TABLE mkt_suppliers DROP COLUMN info_requested_at;
ALTER TABLE mkt_suppliers DROP COLUMN info_request;
DROP TABLE IF EXISTS mkt_notification_prefs;
ALTER TABLE mkt_notifications DROP COLUMN retry_of;
ALTER TABLE mkt_notifications DROP COLUMN link;
ALTER TABLE mkt_notifications DROP COLUMN title;
DROP TABLE IF EXISTS mkt_search_stats;
ALTER TABLE intel_surveys DROP COLUMN answers_deleted_by;
ALTER TABLE intel_surveys DROP COLUMN answers_deleted;
ALTER TABLE intel_surveys DROP COLUMN answers_deleted_at;
ALTER TABLE intel_surveys DROP COLUMN retention_days;
