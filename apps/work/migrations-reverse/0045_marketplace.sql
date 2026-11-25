-- Reverse of migrations/0045_marketplace.sql. Run only to take BIZOMAT Marketplace Phase 1 back out, after a database
-- copy, with this release's code rolled back (or the flags marketplace_enabled and marketplace_public switched off).
--
-- Lost: every supplier record, published profile, location, capability, listing, the Marketplace details of each
-- document (kind, issuer, expiry), every verification record and the Marketplace history, and the category taxonomy.
-- Export what must be kept first (a platform admin's company export includes every mkt_ table with company_id).
--
-- Left in place, harmlessly: the documents themselves. Their company_evidence rows (purpose 'marketplace' or 'rfq') and files stay,
-- and once the purpose column is gone the company registration review (R6) lists them as that company's documents. To
-- remove them instead, run before this script:
--   DELETE FROM company_evidence WHERE purpose IN ('marketplace', 'rfq');
-- and remove their files (keys evidence/<company>/<id>) from the file store.
DROP TRIGGER IF EXISTS mkt_events_no_delete;
DROP TRIGGER IF EXISTS mkt_events_append_only;
DROP INDEX IF EXISTS mkt_events_area;
DROP INDEX IF EXISTS mkt_events_time;
DROP INDEX IF EXISTS mkt_events_company;
DROP TABLE IF EXISTS mkt_events;
DROP INDEX IF EXISTS mkt_published_categories_company;
DROP TABLE IF EXISTS mkt_published_categories;
DROP INDEX IF EXISTS mkt_published_name;
DROP TABLE IF EXISTS mkt_published;
DROP TRIGGER IF EXISTS mkt_checks_kept;
DROP INDEX IF EXISTS mkt_checks_company;
DROP TABLE IF EXISTS mkt_checks;
DROP INDEX IF EXISTS mkt_evidence_expiry;
DROP INDEX IF EXISTS mkt_evidence_company;
DROP TABLE IF EXISTS mkt_evidence;
DROP INDEX IF EXISTS mkt_listings_public;
DROP INDEX IF EXISTS mkt_listings_company;
DROP TABLE IF EXISTS mkt_listings;
DROP INDEX IF EXISTS mkt_capabilities_company;
DROP TABLE IF EXISTS mkt_capabilities;
DROP INDEX IF EXISTS mkt_locations_company;
DROP TABLE IF EXISTS mkt_locations;
DROP INDEX IF EXISTS mkt_suppliers_status;
DROP TABLE IF EXISTS mkt_suppliers;
DROP INDEX IF EXISTS mkt_categories_parent;
DROP TABLE IF EXISTS mkt_categories;
DROP INDEX IF EXISTS company_evidence_purpose;
ALTER TABLE company_evidence DROP COLUMN purpose;
