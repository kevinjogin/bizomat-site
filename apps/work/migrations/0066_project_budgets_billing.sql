-- Project budgets and milestone billing (batch B2, docs/projects/budgets-and-billing.md; src/worker/company/project-money.ts).
--
-- A project (a Project Management board tracked in Finance through co_project_links) gets budget versions: lines by
-- Finance expense account, drafted and submitted, then approved or rejected by someone who neither made, changed nor
-- submitted the version. Approving one supersedes the version approved before it and sets co_project_links.budget, the
-- figure the Projects list already compares with costs. Versions never change once submitted.
--
-- Milestone billing: lines of the project's billing schedule, each tied to one of the board's milestones
-- (task_schedules.milestone), become one draft invoice in Finance each, made through Finance's own createDoc with the
-- project's tracking on the line. A line is invoiced once: fin_doc_id is claimed before the invoice is made, and only a
-- voided or deleted invoice frees it again. Finance's own approval posts the invoice; nothing here posts.

CREATE TABLE co_project_budgets (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES co_companies(id) ON DELETE CASCADE,
  pm_board_id TEXT NOT NULL,
  version INTEGER NOT NULL CHECK (version >= 1),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'approved', 'rejected', 'superseded')),
  note TEXT NOT NULL DEFAULT '',
  total INTEGER NOT NULL DEFAULT 0 CHECK (total >= 0),
  created_by TEXT,
  created_at INTEGER NOT NULL,
  updated_by TEXT,
  updated_at INTEGER NOT NULL,
  submitted_by TEXT,
  submitted_at INTEGER,
  decided_by TEXT,
  decided_at INTEGER,
  decision_note TEXT NOT NULL DEFAULT '',
  UNIQUE (company_id, pm_board_id, version)
);
CREATE INDEX co_project_budgets_board ON co_project_budgets(company_id, pm_board_id, status);

CREATE TABLE co_project_budget_lines (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES co_companies(id) ON DELETE CASCADE,
  budget_id TEXT NOT NULL REFERENCES co_project_budgets(id) ON DELETE CASCADE,
  line_no INTEGER NOT NULL,
  account_id TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  amount INTEGER NOT NULL CHECK (amount >= 0),
  UNIQUE (budget_id, account_id)
);
CREATE INDEX co_project_budget_lines_budget ON co_project_budget_lines(company_id, budget_id);

-- Who is billed and how, once per project: the Finance customer, the revenue account and the contract value.
ALTER TABLE co_project_links ADD COLUMN bill_contact_id TEXT;
ALTER TABLE co_project_links ADD COLUMN bill_account_id TEXT;
ALTER TABLE co_project_links ADD COLUMN contract_value INTEGER CHECK (contract_value IS NULL OR contract_value >= 0);

CREATE TABLE co_project_billing (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES co_companies(id) ON DELETE CASCADE,
  pm_board_id TEXT NOT NULL,
  line_no INTEGER NOT NULL,
  item_id TEXT NOT NULL,
  description TEXT NOT NULL,
  amount INTEGER NOT NULL CHECK (amount > 0),
  -- Set while the invoice is being made, so two requests never make two invoices.
  invoicing_at INTEGER,
  fin_doc_id TEXT,
  invoiced_by TEXT,
  invoiced_at INTEGER,
  -- Why it was invoiced before its milestone was done; empty when the milestone was done.
  early_reason TEXT NOT NULL DEFAULT '',
  created_by TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX co_project_billing_board ON co_project_billing(company_id, pm_board_id, line_no);
CREATE UNIQUE INDEX co_project_billing_doc ON co_project_billing(company_id, fin_doc_id) WHERE fin_doc_id IS NOT NULL;
