-- Financial periods and the year-end close (batch B2, first release; src/worker/fin/routes-periods.ts). Months close on
-- the workspace's one lock date (fin_orgs.lock_date), which every posting path already checks; these tables record who
-- closed or reopened what, with the open items they saw, and which financial years are closed. No journal is posted.

CREATE TABLE fin_period_events (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES fin_orgs(id) ON DELETE CASCADE,
  action TEXT NOT NULL CHECK (action IN ('month_closed', 'month_reopened', 'year_closed', 'year_reopened')),
  -- YYYY-MM for a month, the first day of the year for a year
  period TEXT NOT NULL CHECK (length(period) BETWEEN 7 AND 10),
  lock_before TEXT,
  lock_after TEXT,
  reason TEXT NOT NULL DEFAULT '' CHECK (length(reason) <= 1000),
  open_items_json TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(open_items_json)),
  actor_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX fin_period_events_org ON fin_period_events (org_id, created_at DESC);
-- append only
CREATE TRIGGER fin_period_events_no_update BEFORE UPDATE ON fin_period_events BEGIN SELECT RAISE(ABORT, 'period history is append only'); END;

CREATE TABLE fin_year_closes (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES fin_orgs(id) ON DELETE CASCADE,
  fy_start TEXT NOT NULL CHECK (fy_start GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-01'),
  fy_end TEXT NOT NULL,
  -- income less expenses of the year, in cents, as it stood when closed
  profit_cents INTEGER NOT NULL,
  note TEXT NOT NULL DEFAULT '' CHECK (length(note) <= 1000),
  closed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  closed_at INTEGER NOT NULL,
  reopened_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  reopened_at INTEGER,
  reopen_reason TEXT CHECK (reopen_reason IS NULL OR length(reopen_reason) <= 1000)
);
-- one closed record per year at a time; a reopened year can be closed again
CREATE UNIQUE INDEX fin_year_closes_open ON fin_year_closes (org_id, fy_start) WHERE reopened_at IS NULL;
CREATE INDEX fin_year_closes_org ON fin_year_closes (org_id, fy_start);
