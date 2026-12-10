import { applyD1Migrations, env } from 'cloudflare:test';

await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
// Migration 0050 switches three capabilities on for everyone in production (the owner's approval of 10 Dec 2026). The
// suites test each flag from its registry default and switch it on where they need it, so those rows are taken out here.
await env.DB.prepare("DELETE FROM feature_flags WHERE updated_by = 'migration-0050'").run();
