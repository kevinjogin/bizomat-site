-- Budget versions and their approval (batch B2; src/worker/fin/routes-budget-versions.ts,
-- docs/finance/budget-versions.md). A version is a snapshot of a budget's amounts that never changes; only its status
-- moves (draft, submitted, approved or rejected by someone else, superseded when a later version is approved).

CREATE TABLE fin_budget_versions (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES fin_orgs(id) ON DELETE CASCADE,
  budget_id TEXT NOT NULL,
  number INTEGER NOT NULL,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 120),
  note TEXT NOT NULL DEFAULT '' CHECK (length(note) <= 1000),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'approved', 'rejected', 'superseded')),
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  submitted_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  submitted_at INTEGER,
  decided_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  decided_at INTEGER,
  decision_note TEXT NOT NULL DEFAULT '' CHECK (length(decision_note) <= 1000),
  UNIQUE (budget_id, number),
  FOREIGN KEY (org_id, budget_id) REFERENCES fin_budgets(org_id, id) ON DELETE CASCADE
);
CREATE INDEX fin_budget_versions_budget ON fin_budget_versions (org_id, budget_id, number DESC);
-- one approved version per budget at a time
CREATE UNIQUE INDEX fin_budget_versions_approved ON fin_budget_versions (budget_id) WHERE status = 'approved';

CREATE TABLE fin_budget_version_lines (
  org_id TEXT NOT NULL REFERENCES fin_orgs(id) ON DELETE CASCADE,
  version_id TEXT NOT NULL REFERENCES fin_budget_versions(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL,
  month TEXT NOT NULL CHECK (month GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]'),
  amount INTEGER NOT NULL,
  PRIMARY KEY (version_id, account_id, month),
  FOREIGN KEY (org_id, account_id) REFERENCES fin_accounts(org_id, id)
);

-- a version's amounts never change
CREATE TRIGGER fin_budget_version_lines_no_update BEFORE UPDATE ON fin_budget_version_lines BEGIN SELECT RAISE(ABORT, 'a budget version never changes: save a new version'); END;
