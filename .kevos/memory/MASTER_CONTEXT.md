# KEVOS® master context

Last updated: 2026-12-20 05:20 UTC (16:20 AEDT) · Branch `claude/kevos-dev-memory` from `main` 6c6d69e8 · Status: VERIFIED
where marked, otherwise as labelled.

This is the first file every Claude Code or Codex session reads. It says what KEVOS® is, where things live and how to
work. Details live in the other files of `.kevos/memory/` and in the documents they point to.

## Read order at the start of every session

1. `CLAUDE.md` (Claude Code) or `AGENTS.md` (Codex) at the repository root.
2. This file.
3. `CURRENT_STATE.md`.
4. `SESSION_HANDOVER.md`.
5. `git status`, `git log -5`, `git fetch origin` and the open branches you are about to touch.
6. `ROADMAP.md` (backlog) and `KNOWN_ISSUES.md`.
7. The module documents for the area you will change (`ARCHITECTURE.md` has the map).

Run `node scripts/kevos/session-start.mjs` to print a summary of steps 3 to 6.

## The business

| Item | Value | Source |
| --- | --- | --- |
| Registered business | KEVOS & COMPANY | Owner, 2026-12-20 brief |
| Product and website brand | KEVOS® | Owner, 2026-12-20 brief; commits cb1d58d7 and 75e2ea4c (Dec 2026) |
| Primary domain | kevos.com | Owner, 2026-12-20 brief; commit 75e2ea4c |
| Former brand and domain | BIZOMAT, bizomat.ai | Owner, 2026-12-20 brief |
| Owner | Kevin Jogin | Repository history |

BIZOMAT branding must not return to customer-facing pages, reports, apps, books or tools. Legacy technical identifiers
(`bizomat-*` names, `BIZOMAT_*` variables, the repository name) stay where renaming would break compatibility; see
`BRAND_GUIDELINES.md`, "Kept legacy identifiers".

## The ecosystem in one table

| Service | Where it runs | Source in Git | Status (2026-12-20) |
| --- | --- | --- | --- |
| Website, Library, tools (`kevos-resources`) | Cloudflare Worker on kevos.com | This repo, but the deployed config is not in Git | LIVE by analytics |
| ERP and project management (`kevos-systems`) | Cloudflare Worker on kevos.com/erp and others | `apps/work`, but the deployed entry module is not in Git | LIVE by analytics |
| SOLIDWORKS MCP (`kevos-solidworks-mcp`) | Cloudflare Worker + Durable Object | `kevinjogin/bizomat-cad` (copied to `apps/cad`) | LIVE by analytics |
| Creo MCP demo (`kevos-creo-mcp`) | Cloudflare Worker + Durable Object | UNKNOWN | LIVE by analytics, simulated Creo |
| Knowledge assistant (`kevos-knowledge`) | Cloudflare Worker, no public route | UNKNOWN | Deployed, staging data |
| Legacy Fly app `bizomat` | Fly.io syd | This repo | ACCESS REQUIRED |
| WIBE Creo MCP (client) | Local only | `kevinjogin/wibe-creo-mcp` (private) | In development, MOCK |
| Dropbox AI assistant | Not built | None | PROPOSED |

The machine-readable version is `SERVICE_REGISTRY.json`.

## Repositories

| Repository | Visibility | Role |
| --- | --- | --- |
| `kevinjogin/bizomat-site` | Public | Main KEVOS repository: website, `apps/work` (ERP), `apps/cad` copy, shared brand, this memory |
| `kevinjogin/bizomat-cad` | Public | Where CAD Automation (SOLIDWORKS) is changed; synced into `apps/cad` by pinned commit |
| `kevinjogin/jogin-cad` | Public | Earlier CAD project; read-only architecture reference for the WIBE work (AGPL-3.0-only: copy no code) |
| `kevinjogin/wibe-creo-mcp` | Private | WIBE Group Creo 8 design automation (client project; keep client data out of KEVOS repos) |

This repository is public. Everything committed here, this memory included, is readable by anyone.

## Non-negotiables

- Never commit secrets, tokens, passwords, private keys, customer data, database dumps or account identifiers.
- Production deploys, DNS changes, production D1 migrations, credential rotation, deleting any resource (Fly apps
  included), paid upgrades and new Dropbox credentials or folder permissions wait for the owner's explicit yes.
- Never claim a service is live, a book published or CAD executed without checking it at the real source.
- Do not repeat deployments that fail on a quota. Check `node scripts/kevos/quota.mjs` first.
- Never overwrite another agent's uncommitted work; no destructive git operations without approval.

Full rules: `DEVELOPMENT_RULES.md`.

## Who keeps which records

| Records | Kept by |
| --- | --- |
| `.kevos/memory/*`, `SERVICE_REGISTRY.json`, `.kevos/queues/DEPLOYMENT_QUEUE.json`, root `CLAUDE.md` and `AGENTS.md` | Continuity and infrastructure workstream |
| `.kevos/modules/LIBRARY.md`, `.kevos/modules/ENGINEERING_TOOLS.md`, `.kevos/knowledge/*` (resource, knowledge, formula, book, tool and opportunity registers), `.kevos/queues/PUBLISHING_QUEUE.json` and `DEVELOPMENT_BACKLOG.json` for library and tools items, and the library and tools code | Library and tools workstream (owner's brief of 2026-12-20, "Intelligent Tools and Knowledge Library") |

Each workstream works on its own branch and leaves the other's files alone; changes to the other's records go through
the coordinating session or a note in `SESSION_HANDOVER.md`. `PUBLISHING_QUEUE.json` was seeded by the continuity
workstream on 2026-12-20 and is handed over to the library and tools workstream.
