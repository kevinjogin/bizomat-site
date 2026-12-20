# AGENTS.md: KEVOS® (Codex and other coding agents)

The shared development memory for every coding agent is the private repository `kevinjogin/kevos-internal`
(`.kevos/memory/`): current state, infrastructure, decisions, known issues, roadmap, deployment queue and handover.
Read its `MASTER_CONTEXT.md`, `CURRENT_STATE.md` and `SESSION_HANDOVER.md` before changing anything here, and record
your session there when you finish.

In this repository, follow `CLAUDE.md` for the website and apps (Change control, Rules for every page, Commands).
KEVOS® is the brand; never put BIZOMAT on customer-facing output. `apps/cad/` is an exact copy of
`kevinjogin/bizomat-cad`: never edit it here. Tests: `npm test` at the root; `cd apps/work && npm run check`.

Production deploys, DNS changes, production migrations, credentials, deleting any resource, paid upgrades, Dropbox
permissions and destructive git operations wait for the owner's explicit yes. This repository is public: no internal
infrastructure details, ids, secrets or customer data.
