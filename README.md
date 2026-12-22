# KEVOS® – Site

The KEVOS® website and platform: the public website at **bizomat.ai**, the router in front of every KEVOS®
address, sign-in, and Project Management (Task Management) at `bizomat.ai/tasks`. It runs on
**Cloudflare Workers**.

CAD Automation (the SOLIDWORKS MCP server, the add-in and its Windows installer) is a separate product in a separate
repository, [`kevinjogin/bizomat-cad`](https://github.com/kevinjogin/bizomat-cad). How the
two work together: [docs/SITE-CAD-INTEGRATION.md](docs/SITE-CAD-INTEGRATION.md).

- Repository: `kevinjogin/bizomat-site` (private). Default branch `main`.
- Production: the Cloudflare Workers `kevos-resources` (website) and `kevos-systems` (Project Management and the ERP),
  deployed with wrangler (section 9).
- Public address: <https://bizomat.ai>.
- Project instructions for AI coding agents: [CLAUDE.md](CLAUDE.md). The earlier, detailed website guide (READOS
  chapters, contact form, AI chat, branding, SEO): [docs/README-website-guide.md](docs/README-website-guide.md).

## Contents

1. [Product purpose](#1-product-purpose)
2. [Architecture](#2-architecture)
3. [How the Site and CAD communicate](#3-how-the-site-and-cad-communicate)
4. [Folder structure](#4-folder-structure)
5. [Dependencies](#5-dependencies)
6. [Local setup](#6-local-setup)
7. [Environment variables and secrets](#7-environment-variables-and-secrets)
8. [Testing](#8-testing)
9. [Deployment](#9-deployment)
10. [GitHub Actions](#10-github-actions)
11. [Recovery and maintenance](#11-recovery-and-maintenance)
12. [Repository history](#12-repository-history)
13. [Security rules](#13-security-rules)

## 1. Product purpose

KEVOS® is the parent brand of two products: **CAD Automation** and
**Project Management**. This repository holds everything a visitor or member sees on bizomat.ai except the CAD
application itself:

- **The website** (Astro, static pages served by a small Node server): Home, CAD Automation (product page), Work,
  The Engine Room, the READOS library, contact and legal pages, the sign-in page that offers each application's
  sign-in, and the AI chat endpoint (`/api/chat`).
- **Project Management** (`apps/work/`, at `bizomat.ai/tasks`): accounts and sessions, workspaces, boards, projects,
  tasks, files, a founder/admin dashboard; Hono server and React client; D1 and R2 on Cloudflare, SQLite in the local stack.
- **The router** (`infrastructure/proxy/`): the only public port of the local stack. It routes bizomat.ai by path (the
  website, `/tasks` to Project Management, CAD's paths to CAD Automation) and the old addresses by host.
- **Platform services**: the image and entrypoint, smoke tests, the local compose stack.

### Project Management features (12 Nov 2026)

Organisations with members, roles (owner, admin, project manager, member, viewer, guest or contractor), email
invitations, project-level and task-level permissions, currencies and decimal-safe finance, executive and monthly
project reports (preview, PDF, Excel, HTML, CSV, saved versions), a permanent audit trail and Brevo email. Details:
[docs/architecture/current-state-audit.md](docs/architecture/current-state-audit.md),
[organisation-permissions](docs/architecture/organisation-permissions.md),
[reporting-system](docs/architecture/reporting-system.md), [financial-system](docs/architecture/financial-system.md),
[Brevo setup](docs/email/brevo-setup.md), [email templates](docs/email/email-templates.md),
[deployment](docs/deployment/fly-deployment.md) and [test results](docs/testing/feature-test-results.md).

## 2. Architecture

**Production** is three Cloudflare Workers: `kevos-resources` (the website), `kevos-systems` (Project Management, CRM,
Finance and the ERP, with a D1 database, an R2 bucket and KV) and `kevos-solidworks-mcp` (CAD Automation, in front of a
container; repository `bizomat-cad`). Cloudflare routes send each address to its Worker.

**The local stack** (CI, pull request previews and local runs) is the whole platform in containers from one image:

```
  proxy  :8080  infrastructure/proxy        the only public port; routes by host and path
    |-- web   :8003  the website (Astro build + src/node server: /api/chat, contact)
    |-- work  :8002  Project Management (apps/work) on SQLite
    '-- cad   :8001  CAD Automation, from apps/cad
```

`infrastructure/fly/Dockerfile` builds the image and `infrastructure/fly/entrypoint.sh` starts each service as its own
user with only its own settings (an allow-list), so no service can read another's secrets. The folder name is historical:
the Fly.io apps `bizomat` and `cados` were deleted (22 Dec 2026).

## 3. How the Site and CAD communicate

In short (the full contract, with a change checklist: [docs/SITE-CAD-INTEGRATION.md](docs/SITE-CAD-INTEGRATION.md)):

- Cloudflare routes send CAD's requests on bizomat.ai to its Worker. Paths are passed through unchanged.
- Which paths are CAD's is one expression, `CAD_PATHS`, in `infrastructure/proxy/routes.mjs` and
  `src/server/platform-paths.ts` (tests keep them equal): `/cad/...`, `/mcp`, `/solidworks/mcp`, `/oauth/...`,
  `/v2/...`, `/healthz` and CAD's OAuth `/.well-known/...` documents. Never change them without the CAD repository.
- The CAD app serves itself under `https://bizomat.ai/cad` (`OPENSKETCH_PUBLIC_URL`) and takes the prefix off itself.
- The two apps share no database, queue or secret. The brand (`shared/brand/`) and the footer text
  (`src/config/platform.ts`) are repeated in the CAD app.
- `apps/cad/` is a pinned, read-only copy of one CAD commit, which the local stack's image builds. CAD is changed in
  `kevinjogin/bizomat-cad`.

## 4. Folder structure

| Path | What |
| --- | --- |
| `src/` | The website (Astro): `pages/`, `layouts/`, `components/`, `content/` (READOS chapters), `config/` (`site.ts`, `platform.ts`), `data/`, `server/` (shared server code, `platform-paths.ts`), `node/` (the Node server of the local stack), `worker.ts` (the Cloudflare Worker) |
| `public/` | Static files served as they are (favicons, brand images, the IndexNow key file) |
| `tests/` | Website tests (`node --test`): routing and paths (`worker.test.ts`), security, navigation, SEO, chat, contact, downloads, the deploy guard, the artifact policy, and more |
| `scripts/` | Build and maintenance scripts: `postbuild.mjs` (CSP hashes, quality gate), `build-server.mjs`, `sync-cad.mjs` (the `apps/cad` pin), `seo/`, `deploy-guard.mjs` |
| `apps/work/` | Project Management: `src/worker/` (Hono server, auth, API), `src/client/` (React), `migrations/` (SQLite schema), `scripts/`, tests (`test/`, `test-node/`, `e2e/`); its own docs (`README.md`, `ARCHITECTURE.md`, `DATABASE.md`, `DEPLOYMENT.md`, `SECURITY.md`) |
| `apps/cad/` | Pinned copy of CAD Automation (commit in `apps/cad-source.json`). Never edited here |
| `shared/brand/` | Logo geometry, tokens, components, fonts; `build.mjs` copies them into every product |
| `infrastructure/fly/` | The Dockerfile, `entrypoint.sh`, the CAD holding page and their tests: the image CI and the previews run (a historical name) |
| `infrastructure/proxy/` | The router (`server.mjs`, `routes.mjs`) and its tests |
| `infrastructure/smoke/` | The smoke test (`smoke.mjs`) for a local stack or the live hosts |
| `infrastructure/local/` | Docker compose stack for running the whole platform locally |
| `docs/` | Architecture, deployment, security, rollback, operations, status (`BIZOMAT-*.md`), the integration contract, the earlier README |
| `seo/`, `brand-source/` | SEO configuration and brand source files |
| `.github/workflows/` | CI, pull request previews, SEO jobs (section 10) |
| `wrangler.toml` | A Cloudflare configuration for the Worker `bizomat`, which is not a live Worker (section 9) |

## 5. Dependencies

- **Node.js 22** (`.node-version`; `package.json` needs >= 22.12) and npm. Website: Astro, Pagefind; Project
  Management: Hono, React, Vite, TanStack Query, Tiptap, zod, ws (`apps/work/package.json`). Lock files are committed;
  install with `npm ci`.
- **Python 3.12** for the infrastructure checks (standard library) and for CAD Automation.
- **Docker** to build the image and run the local stack. `wrangler` for deploys and operations.
- **shellcheck** for the shell scripts (CI).
- **External services used at runtime:** Cloudflare (hosting, storage and DNS), Web3Forms (contact form, posted
  from the browser, with hCaptcha), Cloudflare Workers AI or Anthropic (the AI chat, when their secrets are set),
  Google sign-in (Project Management, optional).
- Dependabot opens pull requests for npm and GitHub Actions updates (`.github/dependabot.yml`).

## 6. Local setup

```bash
git clone https://github.com/kevinjogin/bizomat-site.git
cd bizomat-site
npm ci
npm run dev                 # the website at http://localhost:4321
```

Project Management on its own:

```bash
cd apps/work
npm ci
cp .dev.vars.example .dev.vars    # optional: Google sign-in for local runs
npm run dev                       # http://localhost:8787
```

The whole platform (router, website, Project Management, and a stand-in or the real CAD server):

```bash
docker compose -f infrastructure/local/compose.yml up --build
node infrastructure/smoke/smoke.mjs http://127.0.0.1:8080
```

With no address the smoke test runs in live mode against production (`infrastructure/README.md`).

Local secrets live only in ignored files (`.env`, `.dev.vars`): never commit them. The example files list the names.

## 7. Environment variables and secrets

Values are never in the repository. Production secrets are Worker secrets (`npx wrangler secret list
--name <worker>` shows names only); GitHub Actions secrets are repository secrets.

The names below are those of the local stack's image (`infrastructure/local/compose.yml`). A Worker takes the same settings
under the application's own names, without the `WORK_` or `WEB_` prefix.

**Settings (not secret)**

| Name | Used by | Meaning |
| --- | --- | --- |
| `UPSTREAM_WEB`, `UPSTREAM_WORK` | proxy | The website and Project Management on the private network |
| `UPSTREAM_CAD` | proxy | CAD Automation's server |
| `BIZOMAT_PREVIEW_ROUTING` | proxy | `1` turns on preview routing on the stack's preview host |
| `WORK_APP_URL`, `WORK_APP_NAME`, `WORK_ENVIRONMENT`, `WORK_ALLOW_SIGNUP`, `WORK_SESSION_TTL_HOURS`, `WORK_CANONICAL_URL` | work | Project Management's address, name, sign-up and session length |
| `OPENSKETCH_PUBLIC_URL`, `OPENSKETCH_REDIRECT_HOSTS` | cad | CAD's address and its old hosts |

**Secrets (all optional)**

| Name | Used by | Meaning |
| --- | --- | --- |
| `CF_ACCOUNT_ID`, `CF_AI_TOKEN` | web | Cloudflare Workers AI for the AI chat |
| `WEB_DOWNLOADS_R2_ACCESS_KEY_ID`, `WEB_DOWNLOADS_R2_SECRET_ACCESS_KEY` (`WEB_DOWNLOADS_R2_ACCOUNT_ID`) | web | The public downloads at `/downloads/` from the R2 bucket `bizomat-downloads` (an Object Read only token for that bucket) |
| `ANTHROPIC_API_KEY` | web | Anthropic for the AI chat (instead of Workers AI) |
| `TURNSTILE_SECRET_KEY` | web | Cloudflare Turnstile check on forms |
| `WORK_GOOGLE_CLIENT_ID`, `WORK_GOOGLE_CLIENT_SECRET` | work | Google sign-in for Project Management |
| `WORK_BREVO_API_KEY` | work | Brevo transactional email (invitations, assignments, reminders). Without it, invitations show a link to share |
| `WORK_BREVO_WEBHOOK_TOKEN` | work | The bearer token Brevo sends with delivery events to `https://bizomat.ai/tasks/api/email-webhooks/brevo` |
| `WORK_ABR_GUID` | work | The Australian Business Register web services GUID: company registration looks the ABN up on the register. Without it, only the ABN's check digits are checked. [docs/company/README.md](docs/company/README.md) |
| `WORK_BIZOMAT_ID_CLIENTS` | work | The applications allowed to use KEVOS® sign-in (JSON), such as CAD Automation. [docs/company/README.md](docs/company/README.md) |
| `WORK_EMAIL_FROM_ADDRESS`, `WORK_EMAIL_FROM_NAME`, `WORK_EMAIL_REPLY_TO`, `WORK_APP_BASE_URL`, `WORK_EMAIL_DAILY_LIMIT`, `WORK_EMAIL_CRITICAL_RESERVE`, `WORK_EMAIL_PROVIDER`, `WORK_EMAIL_SANDBOX` | work | Email settings (not secret; defaults: `notifications@bizomat.ai`, `KEVOS®`, none, `WORK_APP_URL`, 250, 40, `brevo` when a key is set, off). Setup: [docs/email/brevo-setup.md](docs/email/brevo-setup.md) |

Which role receives which names, and the stronger per-volume secret files: [infrastructure/README.md](infrastructure/README.md),
"Settings and secrets".

**Build time (website)**

| Name | Meaning |
| --- | --- |
| `PUBLIC_CONTACT_PROVIDER` | `web3forms` (default) or `worker` |
| `PUBLIC_WEB3FORMS_ACCESS_KEY` | Web3Forms form key (a public identifier; a default is in `src/config/site.ts`) |
| `PUBLIC_CONTACT_ENDPOINT` | Contact endpoint when the provider is `worker` |

**Local only**: `.dev.vars` (the planned Cloudflare Worker: `MAIL_PROVIDER`, `RESEND_API_KEY`, `CONTACT_TO`,
`CONTACT_FROM`, `ALLOWED_ORIGINS`, `RATE_LIMIT_MAX`, `RATE_LIMIT_WINDOW`), `apps/work/.dev.vars` (`GOOGLE_CLIENT_ID`,
`GOOGLE_CLIENT_SECRET`), `apps/work/.env` (Cloudflare tooling: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`,
`CLOUDFLARE_DEPLOY_ENABLED`, `PRODUCTION_URL`).

**GitHub Actions (Settings > Secrets and variables > Actions)**

| Name | Kind | Used by |
| --- | --- | --- |
| `GSC_SERVICE_ACCOUNT_JSON`, `BING_WEBMASTER_API_KEY`, `CF_API_TOKEN` | secrets | SEO jobs (optional) |
| `GSC_PROPERTY`, `BING_SITE_URL`, `CF_ZONE_ID` | variables | SEO jobs (optional) |

## 8. Testing

```bash
npm ci && npm run verify                                 # astro check, website tests, build with its quality gate
npm run brand:check                                      # brand copies in step across the products
node --test 'infrastructure/proxy/test/*.test.mjs'       # the router
node scripts/sync-cad.mjs check                          # apps/cad is exactly the pinned CAD commit
cd apps/work && npm ci && npm run check                  # Project Management: lint, types, tests, build
```

`.github/workflows/bizomat-ci.yml` runs all of these, plus the image build, the local stack's smoke
test. Before a deploy, run it by hand (Actions > KEVOS® CI > Run workflow).

## 9. Deployment

**Production is on Cloudflare Workers and is deployed with wrangler. Nothing in this repository deploys:** no push,
merge, schedule or workflow. A merge to `main` does not reach production by itself.

`wrangler.toml` (Worker `bizomat`) and the `bizomat` environment of `apps/work/wrangler.jsonc` (Worker `bizomat-tasks`)
are the configurations planned in November 2026. They do not name the live Workers, so deploying them does not update
production.

The Fly.io configuration, its deploy and data-move workflows and their scripts were removed on 22 Dec 2026, after the Fly
apps were deleted. They are in the git history before that date. DNS is changed by hand only, in Cloudflare.

## 10. GitHub Actions

| Workflow | Starts on | Does |
| --- | --- | --- |
| `bizomat-ci.yml` KEVOS® CI | push, pull request, by hand | Website, router, Project Management, infrastructure checks, image and local stack |
| `verify.yml` | push to `main`, pull request, by hand | Website checks |
| `seo-validate.yml` | push to `main`, pull request, by hand | SEO checks; on a push to `main` it also submits the changed URLs to IndexNow |
| `seo-daily.yml`, `seo-weekly.yml`, `seo-monthly.yml` | schedule, by hand | SEO data and reports (need the SEO secrets and variables in section 7) |
| `live-check.yml` | by hand | Checks a public site |

GitHub Free gives private repositories a limited number of Actions minutes a month; when they run out every job fails
at once with a billing message (seen on 7-8 Nov 2026 in the old repositories). Turn off the scheduled SEO jobs if
the minutes are short: Actions > the workflow > Disable workflow.

## 11. Recovery and maintenance

- **A bad release:** `npx wrangler deployments list --name <worker>`, then `npx wrangler rollback --name <worker>`. A
  rollback changes the code only, never the database.
- **Project Management's data:** the D1 database and the R2 bucket of `kevos-systems`. D1 Time Travel restores the database
  to an earlier point (`npx wrangler d1 time-travel info <database>`); R2 keeps no earlier versions of a file.
- **Logs and state:** `npx wrangler tail <worker>`, or the Worker's page in the Cloudflare dashboard.
- **Secrets:** `npx wrangler secret put NAME --name <worker>`, and in GitHub for the Actions secrets.
- **Dependencies:** review Dependabot pull requests; CI must pass before merging.
- **Operations and status docs:** [docs/BIZOMAT-OPERATIONS.md](docs/BIZOMAT-OPERATIONS.md),
  [docs/BIZOMAT-PROJECT-STATUS.md](docs/BIZOMAT-PROJECT-STATUS.md),
  [docs/BIZOMAT-SECURITY.md](docs/BIZOMAT-SECURITY.md).

## 12. Repository history

This repository was created on 9 Nov 2026 from the source of the then live website:

- **`main` and every other branch and tag** are `jogkev-creator/gocore-website` exactly as it was on 9 Nov 2026 (the
  repository name is historical): 52 branches, the tag `pre-b2b-redesign-2026-10-04`, the full history with the
  same commit ids. `main` continues it with the move's own commits.
- **`archive/bizomat-repo/*`**: the website part of `jogkev-creator/bizomat`, the 8-9 Nov 2026 single-app work that
  was never deployed (every one of its deploy runs failed while GitHub Actions was blocked). Each commit keeps its
  author, date and message, with an `Archived-From:` line naming the original commit; its CAD part is in the CAD
  repository under the same branch names. `archive/bizomat-repo/claude/vigilant-johnson-g8ecmi` is the newest
  (9 Nov 2026). Review before merging anything from it: it changes the deployment model.
- The old repositories (`jogkev-creator/gocore-website`, `jogkev-creator/bizomat`, `jogkev-creator/CADOS`,
  `jogkev-creator/PMO`) were not changed or deleted.

## 13. Security rules

- Never commit `.env` or `.dev.vars` files, Cloudflare tokens, database files or dumps, data exports, signing
  keys or certificates with private keys, passwords, or personal data. `.gitignore` covers the usual names; check
  `git diff --cached --stat` before every commit.
- History was scanned with gitleaks on 9 Nov 2026: no secret. The findings it reports are test fixtures and public
  identifiers by design (the Web3Forms form key, the hCaptcha site key, the IndexNow key), listed with reasons in
  `.gitleaksignore`. Run `gitleaks git . --redact` before pushing anything unusual.
- One migration (`apps/work/migrations/0004_founder_admin.sql`) names the founder's own business email to grant the
  founder role; it is not a credential.
- Report a security problem privately to the owner; never in a public place.
