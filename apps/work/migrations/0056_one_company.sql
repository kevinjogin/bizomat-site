-- One registered company per person (owner's decision, 11 Dec 2026: "one company account and one Personal account";
-- "register one, join others"). Switched on for everyone; people who already own more keep them. A platform admin can
-- switch it off in the Control Centre.
INSERT INTO feature_flags (key, scope, scope_id, value, reason, updated_by, updated_at) VALUES
  ('one_company_per_person', 'global', '', 'on', 'Owner decision, 11 Dec 2026: one registered company per person (migration 0056)', 'migration-0056', 1796947200000)
ON CONFLICT(key, scope, scope_id) DO UPDATE SET value = excluded.value, reason = excluded.reason, updated_by = excluded.updated_by, updated_at = excluded.updated_at;

INSERT INTO feature_flag_changes (id, key, scope, scope_id, old_value, new_value, reason, actor_id, kind, ip, created_at) VALUES
  ('mig0056-one_company_per_person', 'one_company_per_person', 'global', '', NULL, 'on', 'Owner decision, 11 Dec 2026: one registered company per person (migration 0056)', 'migration-0056', 'change', NULL, 1796947200000);
