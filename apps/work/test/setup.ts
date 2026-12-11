import { applyD1Migrations, env } from 'cloudflare:test';

await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
// Migrations 0050, 0053 and 0056 switch capabilities on for everyone in production (the owner's approvals of 10 and 11 Dec 2026). The
// suites test each flag from its registry default and switch it on where they need it, so those rows are taken out here.
await env.DB.prepare("DELETE FROM feature_flags WHERE updated_by IN ('migration-0050', 'migration-0053', 'migration-0056')").run();
