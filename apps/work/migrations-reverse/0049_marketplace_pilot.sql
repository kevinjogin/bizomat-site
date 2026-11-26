-- Reverse of migrations/0049_marketplace_pilot.sql. Run only after a database copy, with this release's code rolled back.
--
-- Lost: each survey's retention period in days and the record of when its answers were deleted (and by whom), and the
-- hourly counts of the public Marketplace and research routes, each notification's title and link and the retry it
-- repeats, and people's Marketplace email choices. No survey answer, consent or supplier record is lost.
DROP TABLE IF EXISTS mkt_notification_prefs;
ALTER TABLE mkt_notifications DROP COLUMN retry_of;
ALTER TABLE mkt_notifications DROP COLUMN link;
ALTER TABLE mkt_notifications DROP COLUMN title;
DROP TABLE IF EXISTS mkt_search_stats;
ALTER TABLE intel_surveys DROP COLUMN answers_deleted_by;
ALTER TABLE intel_surveys DROP COLUMN answers_deleted;
ALTER TABLE intel_surveys DROP COLUMN answers_deleted_at;
ALTER TABLE intel_surveys DROP COLUMN retention_days;
