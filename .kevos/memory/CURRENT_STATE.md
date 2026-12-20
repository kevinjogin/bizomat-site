# Current state

Last verified: 2026-12-20 05:20 UTC · Git `main` 6c6d69e8 · Verified by: Claude Code, read-only audit.

Labels: **VERIFIED** (seen this session at the named source), **REPORTED** (said in a project post or doc, not
checked), **UNKNOWN**, **ACCESS REQUIRED**.

## Production

| Item | State | Label and evidence |
| --- | --- | --- |
| kevos.com website | Served by Cloudflare Worker `kevos-resources` (routes `kevos.com/*`, `bizomat.ai/*`) | VERIFIED: Cloudflare API routes; 15,726 requests to 05:20 UTC today, 0 errors |
| ERP at kevos.com/erp | Served by Worker `kevos-systems` with D1 `kevos-systems-db` | VERIFIED: API and analytics; 1,356 requests today, 0 Worker errors |
| SOLIDWORKS MCP at kevos.com/mcp | Worker `kevos-solidworks-mcp` | VERIFIED: API and analytics |
| creo.kevos.com | Worker route to `kevos-creo-mcp`; Git also describes a Fly app for the same host | VERIFIED route; which one answers depends on DNS: UNKNOWN |
| bizomat.ai | Route `bizomat.ai/*` to `kevos-resources`; whether DNS is proxied | UNKNOWN (DNS read not completed) |
| Fly app `bizomat` | Still the target of the manual deploy workflow and the nightly ERP routine | ACCESS REQUIRED (connector grants Sprites only) |
| Fly deploy on 2026-12-19 | Failed, suspected full disk | REPORTED (project post) |
| PR #203 (project budgets and milestone billing) | Reverted by PR #204: the work Machine failed health checks on deploy | VERIFIED: Git log |
| Direct HTTP checks of public endpoints | Not possible from the audit machine (network policy refused every host) | ACCESS REQUIRED |

## Cloudflare quota (account-wide, all limits reset 00:00 UTC = 11:00 AEDT)

Plan: **UNKNOWN**. The connector cannot read subscriptions (HTTP 403). Limits below are the Workers Free plan's,
from Cloudflare's documentation, checked 2026-12-20.

| Resource | Free limit per day | 2026-12-19 (UTC) | 2026-12-20 to 05:20 UTC | Reading |
| --- | --- | --- | --- | --- |
| Workers requests | 100,000 | 71,006 | 28,176 | Within the limit |
| D1 rows written | 100,000 | 993,881 | 104,136 | **Over the Free limit on both days** |
| D1 rows read | 5,000,000 | 2,463,956 | 489,582 | Within the limit |
| Durable Object requests | 100,000 | 30,136 | 10,881 | Within the limit |
| Workers AI neurons | 10,000 | 10 | 64 | Within the limit |
| Cron triggers | 5 per account | 1 | 1 | Within the limit |

On the Free plan, D1 writes fail with "exceeded D1's free tier daily row write limit" until 00:00 UTC. Counted writes
of nearly ten times the limit on 2026-12-19 suggest either a Workers Paid plan or that the writes ran before
enforcement caught up. The owner can confirm the plan on the Cloudflare dashboard's Workers plans page. The next reset
is **2026-12-21 00:00 UTC (11:00 AEDT)**. The 15-minute ERP maintenance run is not the heavy writer (it reported 0
changes at about 05:17 UTC); the likely source is the cutover module (KI-002).

## Development

| Area | State |
| --- | --- |
| This repository | `main` 6c6d69e8, 159 remote branches (many stale `claude/*`, `books/*`, `erp/*`) |
| Library | 750 chapter files in `src/content/reados-chapters`; all 17 `books/*`, `library/*` and `reados/*` branches are already in `main` (GitHub compare: 0 commits ahead) |
| Engineering tools | 1,091 calculators audited in the browser per commit 81956a17 (count not re-checked) |
| ERP | Batch B2 merged up to transfer orders and putaway rules; budgets and milestone billing (PR #203) reverted. Unmerged branches with work: `erp/b2-uom` (2 commits), `kevos-dependency-review-1215` (2), `migration/kevos-erp-cloudflare` (1, docs), `kevos-uppercase-brand` (7, October, far behind) |
| CAD MCP | SOLIDWORKS live on Cloudflare; Creo work in `wibe-creo-mcp` is MOCK until real Creo checks |
| Shared memory | Created this session (`.kevos/memory/`), on branch `claude/kevos-dev-memory`, not merged |
| Documentation drift | `CLAUDE.md` and `docs/BIZOMAT-*.md` describe BIZOMAT on Fly; production moved to KEVOS on Cloudflare on 2026-12-19 |

## Scheduled jobs

| Job | Where | State |
| --- | --- | --- |
| ERP maintenance, every 15 minutes | `kevos-systems` cron | VERIFIED running (last run about 05:17 UTC) |
| Nightly ERP build at 21:43 AEDT | A Claude scheduled task outside Git, deploys to Fly | REPORTED; owner to decide whether to pause |
| SEO daily, weekly, monthly | GitHub Actions in this repo | Configured; run results not read |
