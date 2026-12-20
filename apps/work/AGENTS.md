# AGENTS.md: KEVOS® ERP (apps/work)

Adds to the root `AGENTS.md` and `.kevos/memory/DEVELOPMENT_RULES.md`; never loosens them.

- Production is the Cloudflare Worker `kevos-systems` (D1 `kevos-systems-db`, R2 `kevos-systems-files`, KV
  `kevos-systems-cache`, Durable Object `BoardRoom`, cron every 15 minutes). Its deployed entry module and config are
  not yet in Git (`.kevos/memory/KNOWN_ISSUES.md` KI-001): do not deploy this app from `wrangler.jsonc` until they are.
- D1 writes count against a daily limit when the account is on the Workers Free plan (100,000 rows a day,
  KI-002). Keep scheduled work idempotent and write only rows that change (see `src/worker/company/identity.ts` for the
  pattern: `ON CONFLICT ... DO UPDATE ... WHERE` something differs).
- Migrations: forward and down scripts, rehearsed on a local D1 copy; never applied to production without the owner's yes.
- Tenant isolation, role checks and audit trails on every new route. Never report a placeholder module as complete.
- Reports: KEVOS® branding, selectable sections, roadmap dates only from real task dates (blank when missing), cost
  roll-ups preserved, report permissions checked.
- Checks: `npm run check`, `npm run test:node`, `npm run test:e2e` where the change needs it.
- Module documents: `docs/erp/`, `docs/system/README.md`, and the module folders under `docs/`.
