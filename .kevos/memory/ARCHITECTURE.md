# Architecture

Last updated: 2026-12-20 05:20 UTC · Main 6c6d69e8 · Status: production layout VERIFIED from the Cloudflare API;
source mapping PARTIAL (see "Source to deployment").

## Request flow (production, kevos.com)

```
Browser / AI client
   │
   ▼
Cloudflare zone kevos.com
   ├─ kevos.com/erp*, /tasks*, /crm*, /finance*, /company*, /system*  ──► Worker kevos-systems
   │                                                                     ├─ D1 kevos-systems-db
   │                                                                     ├─ R2 kevos-systems-files, KV kevos-systems-cache
   │                                                                     ├─ Durable Object BoardRoom (live boards)
   │                                                                     └─ service CAD_ENGINE ─► kevos-solidworks-mcp
   ├─ kevos.com/mcp*, /cad*, /oauth/*, /.well-known/oauth-*, /v2/*,
   │  /healthz*, cados.kevos.com/*                                    ──► Worker kevos-solidworks-mcp
   │                                                                     ├─ Durable Object CadServer
   │                                                                     └─ R2 kevos-solidworks-data
   ├─ creo.kevos.com/*                                                ──► Worker kevos-creo-mcp (DO CreoDemo, R2 kevos-creo-state)
   └─ everything else on kevos.com (and bizomat.ai/*)                 ──► Worker kevos-resources (static site + router)
                                                                         ├─ service SYSTEMS   ─► kevos-systems
                                                                         ├─ service CAD       ─► kevos-solidworks-mcp
                                                                         └─ service KNOWLEDGE ─► kevos-knowledge (Workers AI, D1 kevos-knowledge-staging)
```

Custom domains: `resources.kevos.com`, `systems.kevos.com`, `solidworks.kevos.com`.

## Source to deployment

| Deployed Worker | Code in Git | Gap |
| --- | --- | --- |
| kevos-resources | Website in `/` (Astro, `src/worker.ts`) | No wrangler config named kevos-resources; deployed module `site.js` |
| kevos-systems | `apps/work` | Deployed entry `cutover.js` and its config are not in Git |
| kevos-solidworks-mcp | `bizomat-cad` `cloudflare/`, `opensketch/` | Not matched byte for byte; deployed module `staging.js` |
| kevos-creo-mcp | Not found | Source map shows `@cloudflare/containers` and Windows paths |
| kevos-knowledge | Not found | Hono worker |

Until these gaps close, a rebuild from Git would not reproduce production. Closing them is backlog item B-01.

## Repository layout (this repository)

| Path | What |
| --- | --- |
| `src/`, `public/`, `tests/`, `scripts/` | Website (Astro) and its Worker and Node server |
| `src/content/reados-chapters/`, `src/utils/reados-collections.ts` | Library content (`/reados/`) |
| `apps/work/` | ERP: Hono Worker, React SPA, D1 migrations, Node runtime for Fly |
| `apps/cad/` | Exact copy of `bizomat-cad` at the commit in `apps/cad-source.json`. Never edit here |
| `shared/brand/` | Tokens, logo geometry, components; `npm run brand` copies them into the apps |
| `infrastructure/`, `fly*.toml` | Legacy Fly app `bizomat` |
| `.kevos/memory/` | Shared agent memory (this folder) |
| `.kevos/queues/` | Deployment and publishing queues |
| `scripts/kevos/` | Continuity scripts (session start, memory check, quota, deploy readiness, queues, handover) |
| `docs/` | Module documents; `docs/BIZOMAT-*.md` are historical where they conflict with this folder |

## Module documents

| Area | Read |
| --- | --- |
| ERP modules | `docs/erp/`, `docs/system/README.md`, `apps/work/` docs |
| Maintenance, WHS, CRM, Finance, Company | `docs/maintenance/`, `docs/whs/`, `docs/crm/`, `docs/finance/`, `docs/company/` |
| Marketplace and Intelligence | `docs/marketplace/`, `docs/intelligence/` |
| Library | `docs/KEVOS_READOS_PUBLISHING.md`, `docs/reados/` |
| CAD | `apps/cad/CLAUDE.md`, `docs/SITE-CAD-INTEGRATION.md`, `docs/ops/CAD-MCP-BIZOMAT-CONSOLIDATION.md` |
| Cloudflare migration plan | `docs/BIZOMAT-CLOUDFLARE-MIGRATION.md` (6 Nov plan), branch `migration/kevos-erp-cloudflare` (`docs/kevos-erp/MIGRATION-PLAN.md`) |
| Security | `docs/BIZOMAT-SECURITY.md`, `docs/security/` |

## Separation rules

- CAD MCP products stay separate from the ERP. The ERP reaches CAD only through the `CAD_ENGINE` binding and the
  documented CAD status API.
- The SOLIDWORKS product stays standalone in `bizomat-cad`.
- Client projects (WIBE) stay in their own private repository; no client data in KEVOS repositories.
