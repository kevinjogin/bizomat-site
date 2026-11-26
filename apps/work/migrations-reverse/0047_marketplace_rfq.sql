-- Reverse of migrations/0047_marketplace_rfq.sql. Run only after a database copy, with this release's code rolled back
-- (or the flag marketplace_rfq switched off), and after migrations-reverse/0048 if it was applied.
--
-- Lost: every request for quotation, its requirement lines, invitations, clarification messages, quotations and their
-- revisions, the RFQ document records and short-lived links. Left in place: the documents themselves (company_evidence
-- rows with purpose 'rfq' and their files). To remove them too, run before this script:
--   DELETE FROM company_evidence WHERE purpose = 'rfq';
-- and remove their files (keys evidence/<company>/<id>) from the file store. The Marketplace history (mkt_events, area
-- 'rfq') and the notification and access logs keep their lines.
DROP INDEX IF EXISTS mkt_file_links_expiry;
DROP TABLE IF EXISTS mkt_file_links;
DROP INDEX IF EXISTS mkt_rfq_files_rfq;
DROP TABLE IF EXISTS mkt_rfq_files;
DROP TRIGGER IF EXISTS mkt_quotes_kept;
DROP INDEX IF EXISTS mkt_quotes_supplier;
DROP INDEX IF EXISTS mkt_quotes_current;
DROP TABLE IF EXISTS mkt_quotes;
DROP INDEX IF EXISTS mkt_rfq_messages_thread;
DROP TABLE IF EXISTS mkt_rfq_messages;
DROP INDEX IF EXISTS mkt_rfq_invitations_supplier;
DROP TABLE IF EXISTS mkt_rfq_invitations;
DROP INDEX IF EXISTS mkt_rfq_lines_rfq;
DROP TABLE IF EXISTS mkt_rfq_lines;
DROP INDEX IF EXISTS mkt_rfqs_expiry;
DROP INDEX IF EXISTS mkt_rfqs_status;
DROP INDEX IF EXISTS mkt_rfqs_company;
DROP TABLE IF EXISTS mkt_rfqs;
