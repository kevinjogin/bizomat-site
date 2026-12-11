-- The customer portal switched on for everyone (owner's approval, 11 Dec 2026: "you can switch the customer portal on
-- in production"). A platform admin can switch it off again in the Control Centre; the history row records why.
INSERT INTO feature_flags (key, scope, scope_id, value, reason, updated_by, updated_at) VALUES
  ('customer_portal', 'global', '', 'on', 'Owner approval, 11 Dec 2026: switch on for everyone (migration 0053)', 'migration-0053', 1796947200000)
ON CONFLICT(key, scope, scope_id) DO UPDATE SET value = excluded.value, reason = excluded.reason, updated_by = excluded.updated_by, updated_at = excluded.updated_at;

INSERT INTO feature_flag_changes (id, key, scope, scope_id, old_value, new_value, reason, actor_id, kind, ip, created_at) VALUES
  ('mig0053-customer_portal', 'customer_portal', 'global', '', NULL, 'on', 'Owner approval, 11 Dec 2026: switch on for everyone (migration 0053)', 'migration-0053', 'change', NULL, 1796947200000);
