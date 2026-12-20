# Infrastructure

Last verified: 2026-12-20 05:20 UTC through the Cloudflare API (read-only) · Names only: this repository is public, so
no account ids, resource ids or secret values are recorded here.

## Cloudflare (one account)

### Workers

| Worker | Created | Last deploy (UTC) | Handlers | Notes |
| --- | --- | --- | --- | --- |
| kevos-resources | 2026-12-19 | 2026-12-20 04:25 | fetch | Static assets; Turnstile; send_email; rate limits |
| kevos-systems | 2026-12-19 | 2026-12-19 14:20 | fetch, scheduled | Cron `*/15 * * * *`; nodejs_compat; Stripe secrets present |
| kevos-solidworks-mcp | 2026-12-19 | 2026-12-19 09:25 | fetch | Durable Object CadServer; nodejs_compat |
| kevos-creo-mcp | 2026-12-19 | 2026-12-19 09:37 | fetch | Durable Object CreoDemo; nodejs_compat |
| kevos-knowledge | 2026-12-19 | 2026-12-20 04:34 | fetch, scheduled | Workers AI; no cron set; no route |

All five were uploaded with wrangler (deployment source "wrangler"); Workers Builds (Git-connected builds) is not used.
workers.dev subdomain exists for the account. No Pages projects, no Queues, no Hyperdrive.

### Storage

| Kind | Name | Bound by |
| --- | --- | --- |
| D1 | kevos-systems-db (about 24.8 MB) | kevos-systems |
| D1 | kevos-knowledge-staging (about 1.3 MB) | kevos-knowledge |
| D1 | workos-platform-preview-db | Nothing (orphaned) |
| D1 | Three databases for other owner projects | Not KEVOS; leave alone |
| R2 | kevos-systems-files | kevos-systems |
| R2 | kevos-solidworks-data | kevos-solidworks-mcp |
| R2 | kevos-creo-state | kevos-creo-mcp |
| R2 | kevos-cad-data, kevos-cad-staging-data | Nothing (created 2026-11-27) |
| KV | kevos-systems-cache | kevos-systems |
| KV | workos-platform-preview-cache | Nothing (orphaned) |
| Durable Objects | BoardRoom, CadServer, CreoDemo (all SQLite) | Their Workers |
| Vectorize | One index for another owner project | Not KEVOS |
| AI Gateway | default | Not bound by a KEVOS Worker |

### Zones (Free Website plan)

KEVOS-related: kevos.com, kevos.co, kevos.com.au, kevos.live, bizomat.ai. The account holds 20 other zones for other
owner businesses (not in scope). Email Routing on kevos.com is not enabled. DNS records were not read in this audit;
DNS changes are the owner's only.

### Quota

See `CURRENT_STATE.md`, "Cloudflare quota", and run `node scripts/kevos/quota.mjs`. All Free-plan daily limits reset
at 00:00 UTC. The plan itself is UNKNOWN to the connector.

## Fly.io

| App | State | Evidence |
| --- | --- | --- |
| bizomat | ACCESS REQUIRED | Repo: 3 Machines in syd and volume `work_data` (docs, 9 Nov); manual deploy workflow |
| cados | Stopped per docs since 2026-12-04 | Repo docs |
| wibe-creo-demo | ACCESS REQUIRED | `wibe-creo-mcp` deploy/demo |
| bizomat-staging | Retired per docs (2026-11-20); deletion by owner | Repo docs |

The Fly connector in this environment grants Sprites only (organisation with a 3-Sprite limit), not Fly apps, so app,
Machine, volume and deployment history could not be read. Never delete a Fly app or volume without the owner's
approval; rollback needs come first (`docs/BIZOMAT-ROLLBACK.md`).

## GitHub Actions (this repository)

| Workflow | Trigger | Effect |
| --- | --- | --- |
| bizomat-ci.yml, verify.yml, seo-validate.yml | push to main, pull requests | Checks only |
| bizomat-deploy.yml | Manual, confirm DEPLOY | Deploys Fly app `bizomat` |
| bizomat-migrate-work.yml, cad-installer.yml, live-check.yml, stripe-check.yml | Manual | As named |
| review-preview.yml | PR label or manual | Temporary preview |
| seo-daily/weekly/monthly.yml | Schedules | SEO reports |

Pushing a branch other than `main` runs no workflow.

## Environment variable and secret names

Per Worker in `SERVICE_REGISTRY.json`. Values live only in the platform secret stores.

## Other connected services

- Dropbox: connector available to agents; no KEVOS integration exists. New credentials or folder permissions need the
  owner's authorisation.
- Brevo: email sending for the former bizomat.ai (`www.bizomat.ai` CNAME per docs, 22 Nov).
- Stripe: secret names present on kevos-systems; billing locked by `BIZOMAT_BILLING_LOCK` (value not read).
