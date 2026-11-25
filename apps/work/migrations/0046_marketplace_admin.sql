-- BIZOMAT Marketplace and Intelligence, Phase 4: the staff console's foundations (docs/marketplace/README.md, "Staff
-- console"). Additive: new mkt_ tables, their indexes and append-only guards. Reverse:
-- migrations-reverse/0046_marketplace_admin.sql.
--
-- Super Admin is a platform admin (platform_admins: founder or admin) and is not stored here. The other staff roles are
-- granted to named accounts by a Super Admin, with a reason, and revoked the same way; nothing is ever deleted.
CREATE TABLE mkt_staff_roles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('marketplace_admin', 'verification_reviewer', 'research_editor', 'research_approver', 'support_officer', 'auditor')),
  reason TEXT NOT NULL CHECK (length(reason) BETWEEN 3 AND 500),
  granted_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  granted_at INTEGER NOT NULL,
  revoked_at INTEGER,
  revoked_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  revoked_reason TEXT NOT NULL DEFAULT '' CHECK (length(revoked_reason) <= 500)
);
CREATE UNIQUE INDEX mkt_staff_roles_active ON mkt_staff_roles(user_id, role) WHERE revoked_at IS NULL;
CREATE TRIGGER mkt_staff_roles_kept BEFORE UPDATE OF id, user_id, role, reason, granted_at ON mkt_staff_roles BEGIN SELECT RAISE(ABORT, 'MKT_RECORD: a staff role grant is never changed; revoke it and grant again'); END;

-- Complaints and reports about a supplier, a listing, a request for quotation or a quotation, from signed-in people.
CREATE TABLE mkt_reports (
  id TEXT PRIMARY KEY,
  reporter_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  reporter_company_id TEXT,
  target_type TEXT NOT NULL CHECK (target_type IN ('supplier', 'listing', 'rfq', 'quote', 'other')),
  target_id TEXT CHECK (target_id IS NULL OR length(target_id) <= 64),
  -- the business the report is about, when there is one
  company_id TEXT,
  reason TEXT NOT NULL CHECK (reason IN ('misleading', 'spam', 'fraud', 'inappropriate', 'privacy', 'access', 'delivery', 'other')),
  details TEXT NOT NULL CHECK (length(details) BETWEEN 10 AND 2000),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'resolved', 'dismissed')),
  assigned_to TEXT REFERENCES users(id) ON DELETE SET NULL,
  resolution TEXT NOT NULL DEFAULT '' CHECK (length(resolution) <= 2000),
  resolved_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  resolved_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  CHECK (status NOT IN ('resolved', 'dismissed') OR resolved_at IS NOT NULL)
);
CREATE INDEX mkt_reports_status ON mkt_reports(status, created_at);
CREATE INDEX mkt_reports_target ON mkt_reports(target_type, target_id);
CREATE INDEX mkt_reports_company ON mkt_reports(company_id, created_at);

-- Every notification the Marketplace and Intelligence send, in the app or by email, with whether it was delivered,
-- queued, skipped (email not set up or switched off) or failed and why. The email's own later state is the outbox row with
-- the idempotency key in email_key.
CREATE TABLE mkt_notifications (
  id TEXT PRIMARY KEY,
  company_id TEXT,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  area TEXT NOT NULL CHECK (area IN ('supplier', 'rfq', 'research')),
  kind TEXT NOT NULL CHECK (length(kind) BETWEEN 3 AND 40),
  entity_id TEXT,
  channel TEXT NOT NULL CHECK (channel IN ('in_app', 'email')),
  status TEXT NOT NULL CHECK (status IN ('delivered', 'queued', 'skipped', 'failed')),
  detail TEXT NOT NULL DEFAULT '' CHECK (length(detail) <= 300),
  email_key TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX mkt_notifications_status ON mkt_notifications(status, created_at);
CREATE INDEX mkt_notifications_company ON mkt_notifications(company_id, created_at);
CREATE INDEX mkt_notifications_entity ON mkt_notifications(entity_id, created_at);

-- Every opening of a private Marketplace document (and every refused attempt), with who, as what, and when. Append only.
CREATE TABLE mkt_file_access (
  id TEXT PRIMARY KEY,
  file_id TEXT NOT NULL,
  file_kind TEXT NOT NULL CHECK (file_kind IN ('evidence', 'rfq')),
  -- the business whose document it is (for an RFQ document: the buyer)
  company_id TEXT,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  actor_role TEXT NOT NULL CHECK (actor_role IN ('business', 'buyer', 'supplier', 'staff', 'unknown')),
  action TEXT NOT NULL CHECK (action IN ('link', 'download', 'denied')),
  detail TEXT NOT NULL DEFAULT '' CHECK (length(detail) <= 300),
  ip TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX mkt_file_access_file ON mkt_file_access(file_id, created_at);
CREATE INDEX mkt_file_access_company ON mkt_file_access(company_id, created_at);
CREATE INDEX mkt_file_access_time ON mkt_file_access(action, created_at);
CREATE TRIGGER mkt_file_access_append_only BEFORE UPDATE OF id, file_id, file_kind, company_id, actor_role, action, detail, ip, created_at ON mkt_file_access BEGIN SELECT RAISE(ABORT, 'MKT_AUDIT: the document access log is append-only'); END;
CREATE TRIGGER mkt_file_access_no_delete BEFORE DELETE ON mkt_file_access BEGIN SELECT RAISE(ABORT, 'MKT_AUDIT: the document access log is append-only'); END;
