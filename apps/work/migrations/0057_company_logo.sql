-- One logo for a company and all its tools (owner, 11 Dec 2026). Uploaded once on the company's Company page and
-- written into the logo of every tool the company runs (workspaces, crm_orgs, fin_orgs share the same stored file);
-- the tools refuse their own logo uploads while a company runs them (src/worker/company/managed.ts).
ALTER TABLE co_companies ADD COLUMN logo_key TEXT;
