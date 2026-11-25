-- BIZOMAT ERP: disposals of fixed assets posted to Finance's ledger (batch 3, workstream 1; docs/erp/postings.md;
-- src/worker/erp/objects/disposals.ts). A disposal is a record of the modules framework (fa_disposal, in erp_objects):
-- a sale, scrapping, retirement or another reason, approved by someone else, then posted as one balanced journal through
-- Finance's own ledger code. Additive only.
--
-- One row per posting of a disposal, written in the same transaction as its journal: the figures it posted in the Finance
-- workspace's currency, the share of the asset it took and what the asset was before, so a reversal can put it back. The
-- database refuses a second live posting of the same disposal and a second live disposal of the whole of an asset.
CREATE TABLE erp_fa_disposals (
  company_id TEXT NOT NULL,
  disposal_id TEXT NOT NULL,
  asset_id TEXT NOT NULL,
  -- the share of what the asset still held that this disposal took, in hundredths of a percent (10000: all of it)
  portion_bp INTEGER NOT NULL CHECK (portion_bp BETWEEN 1 AND 10000),
  disposal_month TEXT NOT NULL CHECK (length(disposal_month) = 7),
  fin_org_id TEXT NOT NULL,
  journal_id TEXT NOT NULL,
  -- the Finance workspace's currency; every amount below is in it, in cents
  currency TEXT NOT NULL CHECK (length(currency) = 3),
  cost_cents INTEGER NOT NULL,
  accumulated_cents INTEGER NOT NULL,
  proceeds_cents INTEGER NOT NULL,
  costs_cents INTEGER NOT NULL,
  gain_loss_cents INTEGER NOT NULL,
  -- the asset's status and disposal fields before the posting (put back when it is reversed)
  asset_before_json TEXT NOT NULL DEFAULT '{}',
  posted_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  posted_at INTEGER NOT NULL,
  reversed_at INTEGER,
  reversal_journal_id TEXT,
  reversal_reason TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (company_id, disposal_id, posted_at)
);
CREATE UNIQUE INDEX erp_fa_disposals_live ON erp_fa_disposals(company_id, disposal_id) WHERE reversed_at IS NULL;
CREATE UNIQUE INDEX erp_fa_disposals_whole ON erp_fa_disposals(company_id, asset_id) WHERE reversed_at IS NULL AND portion_bp = 10000;
CREATE INDEX erp_fa_disposals_asset ON erp_fa_disposals(company_id, asset_id, disposal_month);
