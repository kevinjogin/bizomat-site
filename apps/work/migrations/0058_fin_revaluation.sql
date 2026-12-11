-- Foreign currency revaluation (batch B2; src/worker/fin/routes-revaluation.ts, docs/finance/revaluation.md).
-- An asset or liability account marked as held in another currency; a revaluation restates such accounts at a date and
-- rate and posts the difference as one journal through Finance's own ledger code (source 'manual', the revaluation's
-- id). Whether it was reversed is read from that journal, never stored twice.

CREATE TABLE fin_fx_accounts (
  org_id TEXT NOT NULL REFERENCES fin_orgs(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL,
  currency TEXT NOT NULL CHECK (length(currency) = 3),
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (org_id, account_id),
  FOREIGN KEY (org_id, account_id) REFERENCES fin_accounts(org_id, id) ON DELETE CASCADE
);

CREATE TABLE fin_revaluations (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES fin_orgs(id) ON DELETE CASCADE,
  number INTEGER NOT NULL,
  date TEXT NOT NULL CHECK (date GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
  gain_loss_account_id TEXT NOT NULL,
  -- the net change in the accounts' value, debit minus credit: positive is a gain
  net_cents INTEGER NOT NULL,
  journal_id TEXT NOT NULL,
  -- the journal dated the next day that undoes it, when the person chose one
  reversal_journal_id TEXT,
  note TEXT NOT NULL DEFAULT '' CHECK (length(note) <= 1000),
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  UNIQUE (org_id, number),
  FOREIGN KEY (org_id, gain_loss_account_id) REFERENCES fin_accounts(org_id, id),
  FOREIGN KEY (org_id, journal_id) REFERENCES fin_journals(org_id, id)
);
CREATE INDEX fin_revaluations_org ON fin_revaluations (org_id, date DESC);

CREATE TABLE fin_revaluation_lines (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES fin_orgs(id) ON DELETE CASCADE,
  revaluation_id TEXT NOT NULL REFERENCES fin_revaluations(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL,
  currency TEXT NOT NULL CHECK (length(currency) = 3),
  -- in the foreign currency's minor units, as the person entered it
  foreign_cents INTEGER NOT NULL,
  rate REAL NOT NULL CHECK (rate > 0),
  rate_source TEXT NOT NULL DEFAULT '' CHECK (length(rate_source) <= 200),
  book_cents INTEGER NOT NULL,
  revalued_cents INTEGER NOT NULL,
  difference_cents INTEGER NOT NULL,
  FOREIGN KEY (org_id, account_id) REFERENCES fin_accounts(org_id, id)
);
CREATE INDEX fin_revaluation_lines_rev ON fin_revaluation_lines (revaluation_id);

-- a revaluation and its lines are a record of a posted journal: never changed afterwards
CREATE TRIGGER fin_revaluations_no_update BEFORE UPDATE ON fin_revaluations BEGIN SELECT RAISE(ABORT, 'a revaluation never changes: reverse its journal instead'); END;
CREATE TRIGGER fin_revaluation_lines_no_update BEFORE UPDATE ON fin_revaluation_lines BEGIN SELECT RAISE(ABORT, 'a revaluation never changes: reverse its journal instead'); END;
