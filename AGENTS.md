# AGENTS.md: KEVOS® instructions for Codex and other coding agents

These instructions are shared with Claude Code (`CLAUDE.md`). The persistent memory both agents use is the Git
repository itself, in `.kevos/memory/`. Neither agent's private account memory is part of it.

## Start of every session (READ → VERIFY → PLAN)

1. Read `.kevos/memory/MASTER_CONTEXT.md`, `CURRENT_STATE.md` and `SESSION_HANDOVER.md`.
2. Run `node scripts/kevos/session-start.mjs` (branch, uncommitted work, last handover, critical issues, memory check).
3. `git fetch origin`; confirm your branch is at or ahead of `origin/main`. Keep any uncommitted work you find on a
   backup branch; it may belong to another agent.
4. Read `.kevos/memory/ROADMAP.md` (backlog) and `KNOWN_ISSUES.md`; pick the next unblocked task no open branch claims.
5. Read the module documents for the area you will change (`.kevos/memory/ARCHITECTURE.md` lists them) and, for the
   website and apps, the detailed rules in `CLAUDE.md` (Change control, Rules for every page, Commands).

## While working (IMPLEMENT → TEST)

- Follow `.kevos/memory/DEVELOPMENT_RULES.md` and `BRAND_GUIDELINES.md`. KEVOS® is the brand; never put BIZOMAT on
  customer-facing output. Keep the legacy identifiers listed there.
- Tests with every change: `npm test` at the root (Node test runner); `cd apps/work && npm run check`. Prefer
  deterministic, client-side code over Worker or AI calls.
- `apps/cad/` is an exact copy of `kevinjogin/bizomat-cad`: never edit it here.
- This repository is public: no secrets, tokens, personal or customer data, account or resource ids, dumps.

## Never without the owner's explicit yes

Production deploys; DNS changes; production D1 or data migrations; creating or rotating credentials; deleting any
resource (Fly apps and volumes, D1, R2, KV, Workers, branches with unmerged work); paid upgrades or new recurring costs;
Dropbox credentials or folder permissions; destructive git operations (force-push, history rewrite, resetting someone
else's work). Before any approved deploy: `node scripts/kevos/quota.mjs` and `node scripts/kevos/deploy-ready.mjs <id>`.
Never retry a deploy that failed on a quota; never bypass a usage limit.

## End of every session (DOCUMENT → COMMIT → HANDOVER)

1. `node scripts/kevos/handover.mjs` prints a skeleton with the git facts.
2. Update `.kevos/memory/SESSION_HANDOVER.md` (replace "Next session starts here"), add an entry to
   `DEVELOPMENT_LOG.md`, and update `CURRENT_STATE.md`, `ROADMAP.md`, `KNOWN_ISSUES.md`, `DECISION_LOG.md`,
   `SERVICE_REGISTRY.json` and `.kevos/queues/DEPLOYMENT_QUEUE.json` where they changed.
3. `node scripts/kevos/memory-check.mjs` must pass.
4. Commit by explicit path, memory changes in their own commit; push your branch. Open a pull request only when the
   owner asks.

Record what you verified and how. Say local, deployed or production-verified, never "done" for something unchecked.

## Commands

| Purpose | Command |
| --- | --- |
| Session start summary | `node scripts/kevos/session-start.mjs` |
| Memory validation | `node scripts/kevos/memory-check.mjs` |
| Service status (recorded) | `node scripts/kevos/service-status.mjs` |
| Cloudflare quota gate | `node scripts/kevos/quota.mjs` (needs `CLOUDFLARE_API_TOKEN` with Account Analytics Read and `CLOUDFLARE_ACCOUNT_ID`) |
| Deployment readiness | `node scripts/kevos/deploy-ready.mjs <queue-id>` or `--list` |
| Queues | `node scripts/kevos/queues.mjs` |
| Handover skeleton | `node scripts/kevos/handover.mjs` |
| Website tests | `npm test` |

## Module instructions

Nested `AGENTS.md` files add to these rules and never loosen them: `apps/work/AGENTS.md` (ERP). The Library and tools
records are kept in `.kevos/modules/` and `.kevos/knowledge/` by the library and tools workstream.
