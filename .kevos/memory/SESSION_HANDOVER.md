# Session handover

Last updated: 2026-12-20 · Agent: Claude Code · Branch `claude/kevos-dev-memory` (not merged; no pull request).
Replace "Next session starts here" at the end of every session; keep the rest short and current.

## What this session did

A read-only audit of GitHub and Cloudflare, then the shared memory, agent instructions, continuity scripts and a
quota-aware deployment gate. Full detail: `DEVELOPMENT_LOG.md` (2026-12-20). Nothing in production was changed.

## Final report (owner's brief, section 19)

| Question | Answer |
| --- | --- |
| Discovered | Production moved on 2026-12-19 to five Cloudflare Workers (`kevos-resources`, `kevos-systems`, `kevos-solidworks-mcp`, `kevos-creo-mcp`, `kevos-knowledge`) uploaded with wrangler from a working copy that is not in GitHub |
| Verified | Worker routes, bindings, storage and cron (Cloudflare API); traffic and errors (analytics); ERP maintenance run healthy (read-only D1 query); book branches merged (GitHub compare); PR #203 reverted (Git) |
| Changed | Memory, `CLAUDE.md`, two `AGENTS.md`, SessionStart hook, 8 scripts, 1 test file, npm scripts. All on the branch |
| Claude Code instructions | Configured: `CLAUDE.md` continuity block and SessionStart hook |
| Codex instructions | Configured: root `AGENTS.md`, `apps/work/AGENTS.md` |
| Operational | The five Workers serve traffic with 0 Worker errors on 2026-12-20 (analytics, not a direct probe) |
| Unverified | Fly apps (`bizomat`, `cados`, `wibe-creo-demo`), DNS, direct public checks, real CAD execution, Workers plan |
| Completed | Phases 1 to 4 as far as access allowed (`ROADMAP.md`) |
| Ready for deployment | DQ-001 is this branch: a merge, no runtime change, waiting for the owner's review |
| Blocked | Live Worker source (KI-001), heavy D1 writer (KI-002), Fly and DNS reads, Dropbox (owner authorisation) |
| Tests | 13 of 13 new tests pass; root suite 1,616 of 1,617 (the one failure is a missing local `esbuild`, same on main) |
| Cloudflare quota | D1 rows written over the Free plan's 100,000 a day on 2026-12-19 (993,881) and 2026-12-20 (104,136 by 05:20 UTC); other resources within limits; plan UNKNOWN; reset 2026-12-21 00:00 UTC (11:00 AEDT) |

## Decisions the owner needs to make

1. Answered 2026-12-20 16:45 AEDT: keep the nightly 21:43 AEDT ERP routine to Fly running.
2. Commit the live Workers' source from the machine that deployed them (or tell the next agent where it is).
3. Confirm the Cloudflare Workers plan (dashboard, Workers plans page) so the quota gate judges the right limits.
4. Choose one host for creo.kevos.com (Cloudflare Worker or Fly app).
5. Whether the shared memory should stay in this public repository.
6. Fly app access (token or connector scope) if Fly should be audited by agents.

## Other workstream

The library and tools workstream (owner's brief "Intelligent Tools and Knowledge Library", 2026-12-20) keeps
`.kevos/modules/`, `.kevos/knowledge/`, `PUBLISHING_QUEUE.json` and the library and tools code on its own branch.
Merge order: this branch first, then theirs, so their records sit on top of this memory.

## Next session starts here

1. Run `node scripts/kevos/session-start.mjs`; check whether the owner answered the decisions above.
2. B-03 finding (2026-12-20): deploy run 133, which deployed the revert of PR #203, failed the work Machine's health
   checks exactly as run 132 did, so the code is cleared and the Machine or its volume is the cause (KI-009). The next
   step needs the work Machine's logs and free space on `/data` (Fly access, or the owner runs the two read-only
   commands in KI-009).
3. If the live Worker source has arrived, take B-01 and B-02 (find the heavy D1 writer).
4. Refresh `CURRENT_STATE.md` quota figures with `node scripts/kevos/quota.mjs` when a token with Account Analytics
   Read is available.
