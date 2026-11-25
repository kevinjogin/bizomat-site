-- Reverse of migrations/0043_whs_registers.sql. Run only to take BIZOMAT WHS Release W2 back out, after a database
-- copy, with this release's code rolled back.
--
-- Before running it, while this release's code is still deployed: export the registers a company needs to keep (the
-- register pages' CSV and printable copies), because they are lost here, and note that health information (first aid
-- treatment, help to evacuate, first aid needs, per-person incident health details) is lost with them: a health officer
-- exports it first if the company must keep it. Nothing in the earlier releases depends on these tables.
--
-- Lost: the hazardous chemicals register (entries and places), every safety data sheet row (the product master's and the
-- register's own) with its transcribed classification, the products' hazardous chemical flag, the asbestos registers and
-- entries, the emergency plans with their people and drills, the first aid arrangements, first aiders, kits, kit checks
-- and treatment records, the shared health needs, consultations and safety talks with their sign-ons, the people of
-- incidents with their health details, the site preservation records, the notice follow-ups and the telephone details
-- of submissions, the reviews, label checks and copies given, the warehouse to site mapping, the company's code lists,
-- the register settings and the once-only keys. Left in place, harmlessly: whs_files rows and their R2 objects of the
-- new kinds (safety data sheet files are R2 objects named in erp_sds: list them from erp_sds before running this and
-- remove them from R2 afterwards if wanted), whs_events and whs_alerts lines of the new record kinds, whs_links of the
-- new kinds, WHS actions raised from drills, consultations and the registers (source types the older code shows as
-- labels), the jurisdiction packs' seed version 2 rows (whs_rules and whs_instruments are platform data and stay), and
-- erp_events lines about safety data sheets.
--
-- Order matters: children before parents, erp_sds before whs_chemicals (it points at it), the triggers with their
-- tables (DROP TABLE drops a table's own triggers; the two triggers on older tables are dropped by name).

-- consultation and safety talks
DROP TABLE IF EXISTS whs_talk_attendees;
DROP TABLE IF EXISTS whs_talks;
DROP TABLE IF EXISTS whs_consultation_people;
DROP TABLE IF EXISTS whs_consultations;

-- first aid and shared health needs
DROP TABLE IF EXISTS whs_health_need_sites;
DROP TABLE IF EXISTS whs_health_needs;
DROP TABLE IF EXISTS whs_fa_treatments;
DROP TABLE IF EXISTS whs_fa_kit_checks;
DROP TABLE IF EXISTS whs_fa_kits;
DROP TABLE IF EXISTS whs_first_aiders;
DROP TABLE IF EXISTS whs_fa_arrangements;

-- emergency plans
DROP TABLE IF EXISTS whs_drills;
DROP TABLE IF EXISTS whs_plan_people;
DROP TABLE IF EXISTS whs_emergency_plans;

-- asbestos (the trigger on the registers that reads the entries goes with the registers table)
DROP TABLE IF EXISTS whs_asbestos_items;
DROP TABLE IF EXISTS whs_asbestos_registers;

-- hazardous chemicals: the safety data sheets first (they point at the register's entries), then the entries
DROP TABLE IF EXISTS erp_sds;
DROP TABLE IF EXISTS whs_chemical_places;
DROP TABLE IF EXISTS whs_chemicals;
DROP INDEX IF EXISTS erp_products_hazchem;
ALTER TABLE erp_products DROP COLUMN hazchem;

-- the notifiable incident record
DROP TABLE IF EXISTS whs_incident_people_health;
DROP TABLE IF EXISTS whs_incident_people;
DROP TABLE IF EXISTS whs_incident_preservation;
DROP TABLE IF EXISTS whs_notice_followups;
DROP TRIGGER IF EXISTS whs_reg_notices_phone_frozen;
ALTER TABLE whs_reg_notices DROP COLUMN phone_details;

-- foundation
DROP TABLE IF EXISTS whs_code_lists;
DROP TABLE IF EXISTS whs_warehouse_sites;
DROP TABLE IF EXISTS whs_copies_given;
DROP TABLE IF EXISTS whs_label_checks;
DROP TABLE IF EXISTS whs_reviews;
ALTER TABLE whs_settings DROP COLUMN registers_json;
DROP TABLE IF EXISTS whs_done;

-- The flag's stored values (the code that knew it is rolled back). Its change history in feature_flag_changes is append
-- only and stays.
DELETE FROM feature_flags WHERE key = 'whs_reminder_emails';

DELETE FROM d1_migrations WHERE name = '0043_whs_registers.sql';
