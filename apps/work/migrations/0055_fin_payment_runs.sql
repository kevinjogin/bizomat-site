-- Supplier payment runs with an ABA bank file (batch B2; src/worker/fin/routes-payment-runs.ts,
-- docs/finance/payment-runs.md). BIZOMAT makes the file and records the payments once the business says its bank paid
-- them; it never connects to a bank and never sends money.

-- A supplier's bank details. Proposed by one person and approved by another before a payment run can use them; the
-- earlier details are kept, replaced. Shown in full only to people who approve bills.
CREATE TABLE fin_payee_accounts (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES fin_orgs(id) ON DELETE CASCADE,
  contact_id TEXT NOT NULL,
  bsb TEXT NOT NULL CHECK (bsb GLOB '[0-9][0-9][0-9]-[0-9][0-9][0-9]'),
  account_number TEXT NOT NULL CHECK (length(account_number) BETWEEN 1 AND 9 AND account_number NOT GLOB '*[^0-9]*'),
  account_name TEXT NOT NULL CHECK (length(account_name) BETWEEN 1 AND 100),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'rejected', 'replaced', 'withdrawn')),
  proposed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  proposed_at INTEGER NOT NULL,
  decided_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  decided_at INTEGER,
  decision_note TEXT NOT NULL DEFAULT '' CHECK (length(decision_note) <= 500),
  UNIQUE (org_id, id),
  FOREIGN KEY (org_id, contact_id) REFERENCES fin_contacts(org_id, id)
);
CREATE UNIQUE INDEX fin_payee_accounts_active ON fin_payee_accounts (org_id, contact_id) WHERE status = 'active';
CREATE UNIQUE INDEX fin_payee_accounts_pending ON fin_payee_accounts (org_id, contact_id) WHERE status = 'pending';

-- How the workspace's own bank account appears in a bank file.
CREATE TABLE fin_aba_settings (
  org_id TEXT NOT NULL REFERENCES fin_orgs(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL,
  bsb TEXT NOT NULL CHECK (bsb GLOB '[0-9][0-9][0-9]-[0-9][0-9][0-9]'),
  account_number TEXT NOT NULL CHECK (length(account_number) BETWEEN 1 AND 9 AND account_number NOT GLOB '*[^0-9]*'),
  account_title TEXT NOT NULL CHECK (length(account_title) BETWEEN 1 AND 100),
  fi_code TEXT NOT NULL CHECK (length(fi_code) = 3),
  apca_id TEXT NOT NULL CHECK (length(apca_id) = 6 AND apca_id NOT GLOB '*[^0-9]*'),
  user_name TEXT NOT NULL CHECK (length(user_name) BETWEEN 1 AND 26),
  remitter_name TEXT NOT NULL CHECK (length(remitter_name) BETWEEN 1 AND 16),
  description TEXT NOT NULL DEFAULT 'CREDITORS' CHECK (length(description) BETWEEN 1 AND 12),
  balancing INTEGER NOT NULL DEFAULT 0 CHECK (balancing IN (0, 1)),
  updated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (org_id, account_id),
  FOREIGN KEY (org_id, account_id) REFERENCES fin_accounts(org_id, id)
);

CREATE TABLE fin_payment_runs (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES fin_orgs(id) ON DELETE CASCADE,
  number TEXT NOT NULL,
  account_id TEXT NOT NULL,
  pay_date TEXT NOT NULL CHECK (pay_date GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'file_made', 'recorded', 'cancelled')),
  total INTEGER NOT NULL DEFAULT 0,
  note TEXT NOT NULL DEFAULT '' CHECK (length(note) <= 500),
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  approved_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  approved_at INTEGER,
  file_made_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  file_made_at INTEGER,
  recorded_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  recorded_at INTEGER,
  cancelled_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  cancelled_at INTEGER,
  cancel_reason TEXT,
  updated_at INTEGER NOT NULL,
  UNIQUE (org_id, id),
  UNIQUE (org_id, number),
  FOREIGN KEY (org_id, account_id) REFERENCES fin_accounts(org_id, id)
);
CREATE INDEX fin_payment_runs_org ON fin_payment_runs (org_id, created_at DESC);

CREATE TABLE fin_payment_run_lines (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES fin_orgs(id) ON DELETE CASCADE,
  run_id TEXT NOT NULL,
  doc_id TEXT NOT NULL,
  contact_id TEXT NOT NULL,
  amount INTEGER NOT NULL CHECK (amount > 0),
  -- the approved bank details the run pays to, fixed when the run is approved
  payee_account_id TEXT,
  reference TEXT NOT NULL DEFAULT '' CHECK (length(reference) <= 18),
  payment_id TEXT,
  UNIQUE (org_id, run_id, doc_id),
  FOREIGN KEY (org_id, run_id) REFERENCES fin_payment_runs(org_id, id) ON DELETE CASCADE,
  FOREIGN KEY (org_id, doc_id) REFERENCES fin_docs(org_id, id),
  FOREIGN KEY (org_id, contact_id) REFERENCES fin_contacts(org_id, id),
  FOREIGN KEY (org_id, payee_account_id) REFERENCES fin_payee_accounts(org_id, id)
);
CREATE INDEX fin_payment_run_lines_doc ON fin_payment_run_lines (org_id, doc_id);
