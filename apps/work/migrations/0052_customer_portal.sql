-- Batch B1 of the Epicor-benchmark plan, third release (11 Dec 2026): the customer portal, behind the flag
-- customer_portal (off). A customer's people, invited by a sales manager, sign in with their own accounts and see only
-- that customer's orders, deliveries and invoices, and send enquiries. The customer is the company's one customer record
-- (CRM company and Finance customer), named here by its key and never copied beyond its name for display.
CREATE TABLE erp_customer_portal_users (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  -- 'crm:<crm company id>' or 'fin:<finance contact id>', as the invitation chose it
  customer_key TEXT NOT NULL CHECK (length(customer_key) BETWEEN 5 AND 70),
  crm_company_id TEXT,
  fin_org_id TEXT,
  fin_contact_id TEXT,
  customer_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL COLLATE NOCASE CHECK (length(email) BETWEEN 3 AND 320),
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('invited', 'active', 'revoked')),
  invited_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  invited_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  accepted_at INTEGER,
  revoked_at INTEGER,
  revoked_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (company_id, id)
);
CREATE INDEX erp_customer_portal_users_user ON erp_customer_portal_users(user_id, status);
CREATE INDEX erp_customer_portal_users_customer ON erp_customer_portal_users(company_id, customer_key, status);

-- An enquiry sent through the portal (a reorder, a question about an order). Answered by the company outside the portal.
CREATE TABLE erp_customer_enquiries (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  portal_user_id TEXT NOT NULL,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  customer_key TEXT NOT NULL,
  customer_name TEXT NOT NULL DEFAULT '',
  so_id TEXT,
  so_number TEXT,
  subject TEXT NOT NULL CHECK (length(subject) BETWEEN 1 AND 120),
  message TEXT NOT NULL CHECK (length(message) BETWEEN 1 AND 2000),
  created_at INTEGER NOT NULL,
  UNIQUE (company_id, id),
  FOREIGN KEY (company_id, portal_user_id) REFERENCES erp_customer_portal_users(company_id, id) ON DELETE CASCADE
);
CREATE INDEX erp_customer_enquiries_company ON erp_customer_enquiries(company_id, created_at);
