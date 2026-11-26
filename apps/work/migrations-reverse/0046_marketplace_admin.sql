-- Reverse of migrations/0046_marketplace_admin.sql. Run only after a database copy, with this release's code rolled back
-- (or the Marketplace flags switched off), and after migrations-reverse/0047 and 0048 if those were applied.
--
-- Lost: the staff role grants and their history, complaints and reports, the notification log and the document access
-- log. Platform admins (platform_admins) are not touched. Export the access log first if an investigation needs it.
DROP TRIGGER IF EXISTS mkt_file_access_no_delete;
DROP TRIGGER IF EXISTS mkt_file_access_append_only;
DROP INDEX IF EXISTS mkt_file_access_time;
DROP INDEX IF EXISTS mkt_file_access_company;
DROP INDEX IF EXISTS mkt_file_access_file;
DROP TABLE IF EXISTS mkt_file_access;
DROP INDEX IF EXISTS mkt_notifications_entity;
DROP INDEX IF EXISTS mkt_notifications_company;
DROP INDEX IF EXISTS mkt_notifications_status;
DROP TABLE IF EXISTS mkt_notifications;
DROP INDEX IF EXISTS mkt_reports_company;
DROP INDEX IF EXISTS mkt_reports_target;
DROP INDEX IF EXISTS mkt_reports_status;
DROP TABLE IF EXISTS mkt_reports;
DROP TRIGGER IF EXISTS mkt_staff_roles_kept;
DROP INDEX IF EXISTS mkt_staff_roles_active;
DROP TABLE IF EXISTS mkt_staff_roles;
