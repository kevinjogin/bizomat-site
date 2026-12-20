# Development log

Newest first. One entry per session: date (UTC), agent, branch and commits, what changed, tests and results,
deployment status. Git history is the full audit trail; this log is the readable summary.

## 2026-12-20 · Claude Code · branch `claude/kevos-dev-memory` (from main 6c6d69e8)

**Ask:** owner's brief "KEVOS® Master Development Continuity, Infrastructure Recovery and AI Agent Memory
Registration" (2026-12-20), phases 1 to 4 and a first unblocked task.

**Commits:** 387a6ae8 (scripts, tests, hook, npm scripts), 3b74f68f (memory, queues, agent instructions), and the
commit that completes this log and the handover.

**Audit (read-only):**
- GitHub: four repositories reachable (`bizomat-site`, `bizomat-cad`, `jogin-cad`, `wibe-creo-mcp`); `bizomat-site`
  is the main KEVOS repository. 159 remote branches; all 17 book branches already merged.
- Cloudflare API: five `kevos-*` Workers live since 2026-12-19, their routes, bindings, D1, R2, KV, Durable Objects,
  cron, zones; 3-day usage from GraphQL analytics; one read-only D1 query (`system_kv` last_maintenance: 1 row read,
  0 written).
- Not reachable: Fly apps (connector grants Sprites only), DNS records (not completed), public endpoints (audit
  machine's network policy), Cloudflare plan (subscriptions API 403).

**Changed (on the branch):**
- `.kevos/memory/` twelve records, `.kevos/queues/DEPLOYMENT_QUEUE.json`, `.kevos/queues/PUBLISHING_QUEUE.json`.
- `CLAUDE.md`: KEVOS continuity block at the top; earlier text kept under "Earlier instructions".
- `AGENTS.md` (new, root) and `apps/work/AGENTS.md` (new).
- `.claude/settings.json`: SessionStart hook runs `node scripts/kevos/session-start.mjs`.
- `scripts/kevos/`: `lib.mjs`, `session-start.mjs`, `memory-check.mjs`, `service-status.mjs`, `quota.mjs`,
  `deploy-ready.mjs`, `queues.mjs`, `handover.mjs`; npm scripts `kevos:*`.
- `tests/kevos-continuity.test.ts` (13 tests).

**Tests:** `node --test tests/kevos-continuity.test.ts`: 13 passed. Whole root suite: 1,617 tests, 1,616 passed, 1
failed (`tests/contact-client.test.ts`: package `esbuild` not installed because `npm ci` was not run; fails the same
on main). `node scripts/kevos/memory-check.mjs`: OK.

**Later the same session:** the owner chose to keep the nightly Fly ERP deploy running (recorded in
`DECISION_LOG.md`). B-03: GitHub Actions logs show deploy run 133 (the revert, main 6c6d69e8) failed the work
Machine's health checks the same way as run 132 (PR #203); run 131 on 2026-12-18 passed. The cause is the Fly work
Machine or its volume, not PR #203's code. Fly logs were not readable from this session.

**Deployment:** none. Nothing on Cloudflare, Fly, DNS or any data was changed.
