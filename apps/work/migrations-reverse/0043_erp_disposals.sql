-- Reverse of migrations/0043_erp_disposals.sql. Run only after a database copy. What stays: the disposal records
-- (fa_disposal in erp_objects), the journals and draft invoices already made in Finance (reverse or void them there if
-- wanted) and their records in erp_integration_events, and the assets' statuses and disposal fields as they are. What is
-- lost: the record of what each posting took (its figures in the workspace's currency, the share of the asset and what
-- the asset was before), so a posted disposal can no longer be reversed from BIZOMAT ERP: reverse its journal in Finance.
DROP INDEX IF EXISTS erp_fa_disposals_asset;
DROP INDEX IF EXISTS erp_fa_disposals_whole;
DROP INDEX IF EXISTS erp_fa_disposals_live;
DROP TABLE IF EXISTS erp_fa_disposals;
