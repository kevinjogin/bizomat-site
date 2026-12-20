# Decision log

Newest first. Each entry: date, decision, who decided, source. Only the owner's own words make a decision "approved".
Proposals are marked PROPOSED and wait for the owner.

| Date | Decision | Status | Source |
| --- | --- | --- | --- |
| 2026-12-20 | The Git repository is the shared, authoritative development memory for Claude Code and Codex (`.kevos/memory/`) | Approved by owner | Owner's continuity brief, 2026-12-20 |
| 2026-12-20 | Brand is KEVOS®, business KEVOS & COMPANY, primary domain kevos.com; BIZOMAT is the former brand | Approved by owner | Owner's brief, 2026-12-20 (supersedes the BIZOMAT decisions of 5 and 22 Nov 2026 in `CLAUDE.md`) |
| 2026-12-20 | Local-first, test-first, quota-aware development; no paid upgrades; no quota bypass | Approved by owner | Owner's brief, sections 4 and 16 |
| 2026-12-20 | Production deploys, DNS, production migrations, credential rotation, resource deletion, Dropbox credentials wait for the owner's yes | Approved by owner | Owner's brief, section 16 |
| 2026-12-20 | Development order: discovery, memory, registry, quota-aware queues, defects, tools and library, CAD MCP, ERP, Dropbox AI, controlled deployment | Approved by owner | Owner's brief, section 17 |
| 2026-12-20 | Memory lives in `kevinjogin/bizomat-site` (the main KEVOS repository), not in the WIBE client repository | Taken by agent | Client data separation; WIBE repo is a client project |
| 2026-12-20 | Keep the nightly 21:43 AEDT ERP deploy routine to Fly running (pausing was proposed) | Approved by owner | Owner's reply in the task thread, 2026-12-20 16:45 AEDT |
| 2026-12-20 | Bring every live Worker's source and wrangler config into Git before further production changes | PROPOSED | Audit finding KI-001 |
| 2026-12-19 | Production moved to Cloudflare Workers named `kevos-*` | REPORTED (Workers created 2026-12-19; who approved is not recorded in Git) | Cloudflare API |
| 2026-12-14 | Restore KEVOS® across website, Library, tools, marketplace, ERP and CAD | Recorded in Git | Commit cb1d58d7 |
| 2026-12-04 | Production CAD runs inside the Fly app `bizomat`; Fly app `cados` stopped and kept for rollback | Recorded in `CLAUDE.md` | Historical |

Earlier decisions (BIZOMAT era, 5 Nov to 12 Dec 2026) are recorded with dates in `CLAUDE.md` and `docs/`. Brand and
hosting decisions among them are superseded by the entries above; product and module decisions still stand.
