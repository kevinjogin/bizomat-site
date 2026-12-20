# BIZOMAT deployment

How the platform is built and deployed as one Fly.io app, and how each domain moves to it. Configuration:
`fly.toml`, `infrastructure/`, `.github/workflows/bizomat-*.yml`. Command-level detail: `infrastructure/README.md`.
Data moves: `BIZOMAT-MIGRATION.md`. Going back: `BIZOMAT-ROLLBACK.md`.

**Status (6 Nov 2026): prepared, not deployed.** The sessions that prepared it had no Fly.io token and could not
reach fly.io, Cloudflare or bizomat.ai, so nothing below has been run against them. Section 8 lists exactly what the
owner must do. Since 6 Nov the plan routes bizomat.ai by path (section 2), as the website's Worker does today.

## 1. What is deployed

One image (`infrastructure/fly/Dockerfile`) holds the four services. Each Fly process group starts it with its role
(`bizomat-entrypoint proxy|web|work|cad`).

| Group | Port | Machine | Volume | Reached from |
| --- | --- | --- | --- | --- |
| proxy | 8080 | shared-cpu-1x, 256 MB | none | The internet, through Fly's edge (the only `[http_service]`) |
| web | 8003 | shared-cpu-1x, 512 MB | none | The proxy, over the private network |
| work | 8002 | shared-cpu-1x, 512 MB | `work_data` (3 GB, auto-extend to 20 GB, daily snapshots kept 30 days) | The proxy, over the private network |
| cad | 8001 | performance-1x (dedicated core), 2 GB | `cad_data` (as above) | The proxy, over the private network |

Region: Sydney (`syd`). Deploy strategy: rolling, one Machine at a time (the only strategy Fly allows with volumes).

The entrypoint, for every role: checks that `work` and `cad` have their volume mounted (it refuses to start
otherwise), gives each role a clean environment with only its own settings, reads optional secret files from the
role's volume, and runs the service as the role's own unprivileged user with no capabilities. CAD Automation has no
server password (CADOS#11): the `cad` role never starts the CAD server on a volume without CAD data, so it can never
come up as a new server whose first visitor becomes its owner; until its data is there it shows a holding page
(section 6d).

## 2. Hosts

**Everything lives under bizomat.ai, with no subdomains (owner's decision, 5 Nov 2026):** the website at the root,
CAD Automation at `https://bizomat.ai/cad` and Project Management at `https://bizomat.ai/tasks`. The proxy
(`infrastructure/proxy/routes.mjs`) routes bizomat.ai by path, as the website's Worker does today (section 6a; the
proxy's tests check that its `CAD_PATHS` is the Worker's, character for character), and every other host by its name.
Paths and Host headers reach the apps unchanged: each app takes its prefix off itself and writes it back into its
links, Location headers and cookie paths (`apps/cad/opensketch/canonical.py`, from jogkev-creator/CADOS#14;
`apps/work/src/worker/mount.ts`, from jogkev-creator/PMO#2). Paths are matched as the website reads them (dot segments
resolved), so the website never has an application's request to pass on.

| Host and path | Served by | Notes |
| --- | --- | --- |
| `bizomat.ai`: `/cad`, `/cad/...` | cad | CAD Automation (`OPENSKETCH_PUBLIC_URL = "https://bizomat.ai/cad"`): pages, MCP at `/cad/mcp`, OAuth, the add-in and Companion links. Every page carries a Content Security Policy (CADOS#15): bizomat.ai is one origin for three products |
| `bizomat.ai`: `/.well-known/oauth-protected-resource...`, `/.well-known/oauth-authorization-server...`, `/.well-known/openid-configuration...` | cad | RFC 9728 and RFC 8414 put the OAuth metadata of `https://bizomat.ai/cad/mcp` at the root of the host (`/.well-known/oauth-protected-resource/cad/mcp`, `/.well-known/oauth-authorization-server/cad`) |
| `bizomat.ai`: `/mcp...`, `/solidworks/mcp...`, `/oauth/...`, `/v2/...`, `/healthz`, `/.well-known/acme-challenge/...` | cad | Root program paths, kept for connectors and computers set up while CAD answered at the root of bizomat.ai |
| `bizomat.ai`: `/tasks`, `/tasks/...` | work | Project Management (`WORK_APP_URL = "https://bizomat.ai/tasks"`), WebSockets included. Pages start with `<base href="/tasks/">`; the session cookie is scoped to `/tasks` |
| `bizomat.ai`: `/CAD...`, `/Tasks/...` in any case but lowercase | proxy | GET and HEAD: 301 to the lowercase path (other methods reach the website, which has nothing there) |
| `bizomat.ai`: everything else | web | The website. The CAD Automation product page is `/cad-automation/` (`/cad` is the application) |
| `www.bizomat.ai` | proxy | 301 (308 for other methods) to `https://bizomat.ai` with the same path and query |
| `cados.kevos.com` | cad | CAD Automation's old address, every path at the root: pages answer 301 to the same path under `https://bizomat.ai/cad`; programs (MCP, OAuth, the device and add-in links) keep working there with that address in their metadata (`OPENSKETCH_REDIRECT_HOSTS`, as on the cados app), so connectors and computers set up with it carry on. Since 4 Dec 2026 its DNS points at this app, which sends it to CAD Automation in the work Machine (section 6d, "Old addresses") |
| `work.kevos.com` | work | Project Management's old address, every path at the root, WebSockets included. Once `WORK_CANONICAL_URL` is set (section 7) its pages answer 301 to `https://bizomat.ai/tasks/...`; `/api/` and the files keep answering for open tabs |
| `kevos.com`, `www.kevos.com` | proxy | 301 to `https://bizomat.ai` with the same path and query (GET, HEAD); `/cad` and `/cad/`, the old CAD Automation page, to `https://bizomat.ai/cad-automation/`; form posts to `/api/*` go to web |
| `bizomat.fly.dev` | as bizomat.ai, by path; plus a preview switch | `/cad/` and `/tasks/` work there before DNS moves. `/__preview/cad`, `/__preview/work`, `/__preview/web` send every path of one browser to one service at the root, as the old addresses serve it; `/__preview/clear` returns (only while `BIZOMAT_PREVIEW_ROUTING=1`) |
| `cad.bizomat.ai`, `work.bizomat.ai` | nobody (421) | Not used: no subdomains |

## 3. Before the first deploy (owner, once)

1. **Fly.io token.** `fly tokens create org -o <organisation>` (needed to create the app). Store it as the Actions
   secret `FLY_API_TOKEN` of `jogkev-creator/gocore-website` only, and set the Actions variable `FLY_ORG` if the
   organisation is not `personal`. After the app exists, a deploy token for this app alone is enough:
   `fly tokens create deploy -a bizomat`.
2. **App, volumes and addresses.** Run Actions, "BIZOMAT deploy" once: the first run creates the app `bizomat`, the
   volumes `cad_data` and `work_data` (Sydney, 3 GB, snapshots kept 30 days) and the public addresses. The owner's
   laptop does the same with `.\bizomat.ps1 deploy website` (section 6b). By hand instead: the commands in
   `infrastructure/README.md`, "Deploy". The name
   `bizomat` must be free on Fly; if it is not, choose another and change `app` in `fly.toml` and the
   `bizomat.internal` names in its `[env]`.
3. **Secrets.** Run `fly secrets import --stage -a bizomat`, type the lines below, then Ctrl-D (values do not appear
   in shell history or output): optional `CF_ACCOUNT_ID` and `CF_AI_TOKEN` (AI search through Workers AI; the token
   needs only Workers AI permission; since 22 Nov 2026 the deploy stages them from repository secrets of the same names), `TURNSTILE_SECRET_KEY`, `WORK_GOOGLE_CLIENT_ID` and `WORK_GOOGLE_CLIENT_SECRET`.
   CAD Automation's own settings (`OPENSKETCH_*` secrets of cados, its Google client, and `OPENSKETCH_PASSWORD` if
   cados still has it: it only seeds the owner's old private connector address) are not set here: `bizomat.ps1 move
   cad` reads them from the cados server and writes them on the cad volume, where only the cad Machine sees them
   (section 6d).
4. **Google sign-in** (only if used): add the redirect URIs under bizomat.ai to each Google OAuth client:
   `https://bizomat.ai/tasks/api/auth/oauth/google/callback` (Project Management) and
   `https://bizomat.ai/cad/auth/google/callback` (CAD Automation; each app builds it from the address the sign-in
   started on, path included). Keep `https://work.kevos.com/api/auth/oauth/google/callback` while work.kevos.com
   serves pages, and the other kevos.com ones during the rollback window.

## 4. Deploy

- **GitHub:** Actions, "BIZOMAT deploy", Run workflow. Manual only; nothing deploys on push. It builds on Fly's
  remote builder, deploys, waits until `https://bizomat.fly.dev/__proxy/health` shows the new commit and runs the
  smoke test through the preview cookie. `BIZOMAT CI` runs the website, Project Management, CAD Automation and proxy
  tests and builds the image on pull requests.
- **By hand**, from a clean checkout whose `HEAD` is the commit to deploy:
  `flyctl deploy --remote-only --config fly.toml --ha=false --build-arg BIZOMAT_VERSION=$(git rev-parse --short HEAD)`.
  `--ha=false` keeps one Machine per group: `work` and `cad` must never have two.
- Take snapshots of both volumes before every deploy after data has moved in (`BIZOMAT-OPERATIONS.md`).

## 5. Checks before any DNS change

1. `fly status -a bizomat`: four Machines started, every check passing.
2. Smoke test against the preview host: `node infrastructure/smoke/smoke.mjs https://bizomat.fly.dev --mode preview`
   (only while the app runs with `BIZOMAT_PREVIEW_ROUTING=1`; production runs without it, and the script says so).
   It checks the website, `/cad/` and `/tasks/` there by path, and the legacy CAD hostname through the preview cookie.
3. In a browser on `https://bizomat.fly.dev`: the website; `/cad/` (CAD Automation's product page and sign-in, every
   link under `/cad`) and `/tasks/` (Project Management's sign-in page); then `/__preview/cad` and `/__preview/work`
   show each app at the root, as `cados.kevos.com` and `work.kevos.com` serve it; `/__preview/clear` to return.
4. For data cutovers, the migration reports show no unexplained difference (`BIZOMAT-MIGRATION.md`).

## 6. Domains, in order

### Domains on 20 Dec 2026: production on Cloudflare (owner: keep it)

Read from the Cloudflare API and from a browser on 20 Dec 2026. On 19 Dec 2026 at 21:52 UTC the records of `kevos.com`,
`bizomat.ai` and `cados.kevos.com` became proxied placeholders (A `192.0.2.1`, AAAA `100::`), so Cloudflare Workers
answer them; the Fly app `bizomat` no longer receives public traffic (its proxy's `/__proxy/ready` on
`bizomat.fly.dev` reported web, work and cad unreachable that day). The owner chose on 20 Dec 2026 to keep this setup
rather than move kevos.com to Fly under the plan of 22 Nov below, which is superseded.

| Name | DNS on 20 Dec 2026 | What answers |
| --- | --- | --- |
| `kevos.com` | Proxied placeholder | The primary address. Worker `kevos-resources` (website); `/tasks`, `/erp`, `/crm`, `/finance`, `/company`, `/system` through it to `kevos-systems`; `/cad`, `/mcp`, `/oauth/`, `/v2/`, `/healthz` and CAD's `/.well-known/` metadata to `kevos-solidworks-mcp` (zone routes and service bindings) |
| `www.kevos.com` | Proxied placeholder | A redirect rule in the kevos.com zone: 301 to the same path and query on kevos.com |
| `bizomat.ai` | Proxied placeholder | Worker `kevos-resources`: CAD Automation's paths are served (to `kevos-solidworks-mcp`) for the connectors and computers set up with `https://bizomat.ai/cad`; everything else 301 (308 for other methods) to the same path and query on kevos.com |
| `www.bizomat.ai` | CNAME to Brevo (unchanged) | Brevo's branded email subdomain: still waits for Brevo (below) |
| `cados.kevos.com` | Proxied placeholder | Worker `kevos-solidworks-mcp` (an alias host): programs and pages on its own host |
| `work.kevos.com` | Proxied placeholder | Redirect rule and Page Rule to kevos.com |

`node infrastructure/smoke/smoke.mjs` (live mode) checks this setup: kevos.com is the platform host, the Fly proxy's
own endpoints are skipped, and only `www.bizomat.ai` can be BLOCKED. Hosts mode still checks the Fly proxy (CI).

Open points seen that day, for the owner: the Workers' source is not in this repository (`.kevos/memory/KNOWN_ISSUES.md`
on branch `claude/kevos-dev-memory`, KI-001); CAD's OAuth metadata served at `bizomat.ai/.well-known/oauth-protected-resource/cad/mcp`
names `https://kevos.com/cad/mcp` as the resource, so a connector registered with `https://bizomat.ai/cad/mcp` may need
to be added again with the kevos.com address; `www.bizomat.ai` has no Worker route yet, so it needs one (or a redirect
rule) when it leaves Brevo.

### Domains on 22 Nov 2026, and the approved plan (superseded on 20 Dec 2026, above)

Owner, 22 Nov 2026: everything is BIZOMAT; no separate KEVOS brand or website is kept. bizomat.ai is the only
production domain; the other names answer for it, serve existing integrations or are retired. What public DNS and the
hosts answered on 22 Nov 2026 (read from outside: the Cloudflare, Brevo and Fly settings themselves were not visible):

| Name | DNS on 22 Nov 2026 | What answers | Plan |
| --- | --- | --- | --- |
| `bizomat.ai` | A `66.241.125.221`, AAAA `2a09:8280:1::1eb:4879:0`, DNS only (the addresses of `bizomat.fly.dev`) | The Fly app `bizomat` | In place |
| `kevos.com`, `www.kevos.com` | Cloudflare addresses (`104.21.62.165`, `172.67.137.137` and two IPv6): proxied | Cloudflare itself: 301 to `https://bizomat.ai/` for every path, method and scheme (the homepage; path and query dropped), Cloudflare's own redirect page, no HSTS. A redirect set up in the kevos.com zone; its kind (redirect rule, Page Rule or Bulk Redirect) cannot be seen from outside | Approved: move to the Fly app `bizomat` (below) |
| `www.bizomat.ai` | CNAME `www-bizomat-ai.brand.brevosend.com` (Brevo); `r.www` and `img.www` are Brevo's link-tracking and image names; `_acme-challenge.www.bizomat.ai` is a CNAME to Fly, in the same target zone as `_acme-challenge.bizomat.ai` | Brevo, not a website: connections to its address timed out from outside on 22 Nov 2026 | Waits for Brevo (below) |
| `cados.kevos.com` | A `66.241.125.206`, DNS only (the address of `cados.fly.dev`). **Since 4 Dec 2026:** A `66.241.125.221`, AAAA `2a09:8280:1::1eb:4879:0`, DNS only (the addresses of `bizomat.fly.dev`), TXT `_fly-ownership.cados`; certificate on `bizomat` | The Fly app `bizomat` since 4 Dec 2026 (its proxy, to CAD Automation in the work Machine; before, the Fly app `cados`): CAD Automation's legacy hostname (pages 301 to `bizomat.ai/cad`, programs answer) | Stays until its integrations have moved |
| `work.kevos.com` | No record (NXDOMAIN) | Nothing | Retired (owner, 22 Nov 2026) |

`node infrastructure/smoke/smoke.mjs` (live mode) reads the same DNS at every run: it reports the checks on
`www.bizomat.ai`, `kevos.com` and `www.kevos.com` as BLOCKED while those names do not point at the app, with the
addresses found, and as FAIL or PASS once they do. A redirect is done only when its checks pass there.

**kevos.com and www.kevos.com: approved plan (owner, 22 Nov 2026).** Both names move to the Fly app `bizomat`, whose
proxy already answers them (`infrastructure/proxy/routes.mjs`, tested in CI): GET and HEAD 301 to the same path and
query on `https://bizomat.ai`, `/cad` and `/cad/` to `/systems/?<query>#engineering`, other methods 308, HSTS on
every answer. The `kevos.com/api/*` exception (passed to the website, not redirected, for old cached forms) stays until
the contact form's and any other callers' use of it has been looked into. The steps are the owner's (Cloudflare and
Fly), in this order:

1. Write down every record of the kevos.com zone that will change (the cutover log; it is the rollback).
2. `fly certs add kevos.com -a bizomat` and `fly certs add www.kevos.com -a bizomat`; add the `_acme-challenge`
   CNAMEs that `fly certs setup <name> -a bizomat` shows, DNS only; wait until `fly certs show <name> -a bizomat` says
   the certificate is issued for both (DNS validation: nothing moves before this).
3. `kevos.com` A and AAAA to the addresses `fly ips list -a bizomat` shows, DNS only; `www.kevos.com` a DNS-only CNAME
   to `bizomat.fly.dev`. Change nothing else in the zone.
4. `node infrastructure/smoke/smoke.mjs`: the kevos.com checks pass (none BLOCKED); in a browser,
   `https://kevos.com/reados/` lands on `https://bizomat.ai/reados/`.
5. Then remove the Cloudflare redirect (DNS-only records no longer pass through it) and whatever is left of the old
   Worker `throbbing-block-6c61` and its route `kevos.com/*`.

Rollback: the records back to their logged values (proxied); the Cloudflare redirect answers again. Never change
kevos.com's mail records (MX, SPF, DKIM, DMARC) in this work. Seen on 22 Nov 2026 and left as it is: kevos.com's SPF
record contains the text `include:<value Cloudflare shows>`, which is not a valid SPF mechanism; correcting it is a
separate mail task for the owner. An interim change to the Cloudflare redirect itself (a dynamic target that keeps the
path and the query) is possible but not approved.

**www.bizomat.ai: waits for Brevo.** `www` is the branded subdomain of BIZOMAT's email sending in Brevo, so repointing
it first would break Brevo's return path and the authentication of that subdomain. In order: (1) in Brevo, move the
branded subdomain to another name (for example `mail.bizomat.ai`, with the DNS-only records Brevo lists) or remove it,
and wait until Brevo shows it authenticated; (2) test with the founder console's test email and "Check an email link"
(`docs/email/brevo-invitation-link-troubleshooting.md`); (3) confirm the certificate with `fly certs show
www.bizomat.ai -a bizomat` (not checked from here); (4) only then make `www` a DNS-only CNAME to `bizomat.fly.dev`,
whose proxy answers 301 to the same path on bizomat.ai; keep `r.www` and `img.www` (separate names, unaffected) for at
least 30 days so links in emails already sent keep working; (5) run the smoke test.

**cados.kevos.com stays** until the integrations set up with it (AI connectors registered with
`https://cados.kevos.com/mcp`, add-ins and Companions older than the one that moves its address to
`https://bizomat.ai/cad`) have moved and been verified. Since 4 Dec 2026 it reaches the BIZOMAT app (CAD Automation in
the work Machine; `docs/ops/CAD-MCP-BIZOMAT-CONSOLIDATION.md`), and the Fly app `cados` is stopped. **work.kevos.com is retired:** no record is added back; the proxy's rule for it stays in the code until
a later clean-up, and Project Management is unchanged at `bizomat.ai/tasks` and inside the ERP.

### The earlier cutover plan (6 Nov 2026)

bizomat.ai carries all three products by path, so the step that moves bizomat.ai also moves CAD Automation's live
address (`https://bizomat.ai/cad`: AI apps' connectors and paired computers use it since CADOS#14) and Project
Management's (`/tasks`). Project Management moves first on its own host; then bizomat.ai and `cados.kevos.com` move
together with the CAD data, in one window.

Certificates first: for each host, `fly certs add <host> -a bizomat`, then `fly certs setup <host> -a bizomat`
shows the `_acme-challenge` CNAME to add. With it, Fly issues the certificate before any traffic moves (DNS-01
validation). Records for Fly must be **DNS only** in Cloudflare (grey cloud), as `cados.kevos.com` is today; the
proxy then sees the visitor's own address (`PROXY_TRUST_CLOUDFLARE` stays off). Where the `cados` app holds a name's
certificate and Fly refuses it on `bizomat`, remove it there in the same window (`fly certs remove <host> -a cados`).

Before changing any record, write down its current value in the cutover log; that value is the rollback. Lower the
TTL of each record that will change to 60 seconds a day before. Never change the kevos.com MX, SPF, DKIM or DMARC
records. After each step: `node infrastructure/smoke/smoke.mjs` (live mode, the default). The exact
per-host steps are in `infrastructure/README.md`, "DNS cutover".

| Step | Host | Change | When |
| --- | --- | --- | --- |
| 1 | `work.kevos.com` | **Retired (owner, 22 Nov 2026; no record on 22 Nov): not carried out; Project Management moved into `bizomat` at `bizomat.ai/tasks` on 6 Nov (section 6c).** Planned then: Project Management data cutover (`BIZOMAT-MIGRATION.md`), then: remove the custom domain from the `workos-platform-preview` Worker and add a DNS-only CNAME `work` to `bizomat.fly.dev`. If the website's `TASKS` service binding was made (section 6a, step 5), comment it out and merge first, so that `bizomat.ai/tasks` sends people to `work.kevos.com` (now the bizomat app) and not to the old Worker | After its data is imported and verified |
| 2 | `bizomat.ai`, `www.bizomat.ai`, `cados.kevos.com` | **On 22 Nov 2026: `bizomat.ai` points at `bizomat`; `www.bizomat.ai` waits for Brevo; `cados.kevos.com` stays on `cados`, where CAD stays (above).** Planned then: one window. CAD Automation data cutover (`BIZOMAT-MIGRATION.md`, `infrastructure/migrate/cad/README.md`: the `cados` app is frozen first). Then: `_acme-challenge.bizomat.ai`, `_acme-challenge.www.bizomat.ai` and `_acme-challenge.cados.kevos.com` to the targets `fly certs setup` shows for `bizomat`, and wait for the three certificates; the `bizomat.ai` A and AAAA records to the app's addresses (`fly ips list -a bizomat`; a dedicated IPv4 with `fly ips allocate-v4` if the shared one is not wanted), **DNS only** (proxied until now if section 6a was followed: the Worker then stops seeing bizomat.ai); `www.bizomat.ai` a DNS-only CNAME to `bizomat.fly.dev`; the DNS-only CNAME `cados` from `cados.fly.dev` to `bizomat.fly.dev`. Check: `/`, `/cad/`, `/tasks/`, an AI app connected with `https://bizomat.ai/cad/mcp` and one with `https://cados.kevos.com/mcp` both list the tools, a paired computer reconnects | After step 1, and after CAD's data is imported and verified. `apps/cad` does not have CADOS#11 yet (no server password, setup mode, suspension), which the `cados` app runs: take it in, or check its data against this code, before the CAD data moves (`BIZOMAT-PROJECT-STATUS.md`, section 6) |
| 3 | `kevos.com`, `www.kevos.com` | **Owner, 22 Nov 2026: option B, the approved plan above.** Considered then (option A): Cloudflare redirect rules on the kevos.com zone (Rules, Redirect Rules). First, when the hostname is `kevos.com` or `www.kevos.com` and the path is `/cad` or `/cad/` (the old CAD Automation page; on bizomat.ai `/cad` is the application): static redirect to `https://bizomat.ai/cad-automation/`, status 301, query string preserved. Then, for the same hostnames when the path does not start with `/api/` (cached pages may still post forms there; the Worker keeps answering them): dynamic redirect to `concat("https://bizomat.ai", http.request.uri.path)`, status 301, query string preserved. Option B: move both records to Fly (DNS only) and let the proxy redirect (it has both rules) | When the owner decides kevos.com should become bizomat.ai |

Rollback of step 2: the four records back to their logged values (bizomat.ai and www to the `cados` app, proxied again
if they were; `cados` back to `cados.fly.dev`), `freeze.sh cont` on `cados`; anything written on `bizomat` since the
switch stays there (`BIZOMAT-ROLLBACK.md`). Option A keeps the Worker route `kevos.com/*` in place behind the rules,
so turning the rules off is the rollback, and nothing about kevos.com moves to Fly. Option B is described in
`infrastructure/README.md`; the proxy already answers kevos.com with the same redirects.

### 6a. Today's deployments under bizomat.ai (owner's decision, 5 Nov 2026: everything under bizomat.ai, no subdomains)

_Superseded on 6 Nov 2026 by 6b: the website moved to Fly.io; this routing through Cloudflare is not used._

bizomat.ai is the BIZOMAT platform: the website at the root and each application under a path of its own. This
repository's Worker (`throbbing-block-6c61`, `src/worker.ts`) answers bizomat.ai and sends each path to what runs it
today. Both zones are in the owner's Cloudflare account (nameservers `uma` and `zac.ns.cloudflare.com`).

| Path on bizomat.ai | Application | Served by today | How the Worker reaches it |
| --- | --- | --- | --- |
| `/` and every website page | BIZOMAT website | this Worker | its static files (`env.ASSETS`) |
| `/cad`, `/cad/...` | CAD Automation | the `cados` Fly app, public address `https://bizomat.ai/cad` (jogkev-creator/CADOS#14) | `fetch(request)`: the proxied `bizomat.ai` record keeps the Fly app as its origin |
| `/.well-known/oauth-protected-resource...`, `/.well-known/oauth-authorization-server...`, `/.well-known/openid-configuration...` | CAD Automation | `cados` | as above: RFC 9728 and RFC 8414 put the OAuth metadata of `https://bizomat.ai/cad/mcp` at the root of the host |
| `/mcp...`, `/solidworks/mcp...`, `/oauth/...`, `/v2/...`, `/healthz` | CAD Automation | `cados` | as above: kept for connectors and computers set up while CAD answered at the root of bizomat.ai |
| `/tasks`, `/tasks/...` | Project Management | the `workos-platform-preview` Worker (`work.kevos.com`) | a temporary redirect (302) to `https://work.kevos.com/...`, until Project Management serves `/tasks` itself; then the `TASKS` service binding (`wrangler.toml`) |

Any other case (`/CAD`, `/Tasks/...`) answers 301 to the lowercase path. `www.bizomat.ai` answers 301 (308 for a
POST) to `https://bizomat.ai`. kevos.com keeps the website; its old CAD Automation page `/cad/` answers 301 to
`/cad-automation/`, the page's new address (on bizomat.ai, `/cad` is the application itself).

| Order | Owner's change | Check | Rollback |
| --- | --- | --- | --- |
| 1 | Deploy CADOS `main` (b3e2be2: jogkev-creator/CADOS#14 and #15) to the `cados` app: from a fresh clone made with `git clone --config core.autocrlf=false https://github.com/jogkev-creator/CADOS`, `fly deploy -a cados` in that folder (not from another directory), or the Fly dashboard | `https://bizomat.ai/healthz` shows the new commit; `https://bizomat.ai/cad/` is the CAD app; `https://cados.kevos.com/docs` answers 301 to `https://bizomat.ai/cad/docs`; `https://cados.kevos.com/.well-known/oauth-protected-resource/mcp` still names `cados.kevos.com` | `fly releases -a cados --image`, then `fly deploy -a cados --image <the previous image>` |
| 2 | bizomat.ai zone: the `_acme-challenge` CNAME that `fly certs show bizomat.ai -a cados` lists, **DNS only**. Behind the proxy Fly can renew the `bizomat.ai` certificate only by DNS, and Cloudflare (Full (strict)) refuses an expired one | `fly certs show bizomat.ai -a cados` reports the DNS validation | Delete the record |
| 3 | Merge this repository to `main`: Workers Builds publishes the BIZOMAT website (on kevos.com too) with the routes `bizomat.ai/*` and `www.bizomat.ai/*` | kevos.com shows the BIZOMAT website | Revert the merge |
| 4 | Straight after 3 (until then the website's links to `/tasks` reach the CAD app): switch the `bizomat.ai` A and AAAA records to **proxied** (their targets stay the Fly addresses), add a proxied CNAME `www` to `bizomat.ai`, SSL/TLS mode **Full (strict)**, and the CAD settings below | `https://bizomat.ai/` is the BIZOMAT homepage; `/cad/` the CAD app; `/CAD` answers 301 to `/cad`; `/tasks/` reaches Project Management; an AI app connected with `https://bizomat.ai/cad/mcp` and one connected with `https://cados.kevos.com/mcp` both list the tools | Switch the records back to DNS only: they still point at the CAD app |
| 5 | Later: Project Management serves its pages under `/tasks`; then uncomment the `TASKS` service binding in `wrangler.toml` and merge | `/tasks/` is Project Management without a redirect | Comment the binding out again |

CAD settings on the bizomat.ai zone (detail: jogkev-creator/CADOS, `docs/KEVOS-CLOUDFLARE.md`):

- **Bot Fight Mode off.** AI apps' servers and the Companions are programs and cannot solve a challenge; on the Free
  plan Bot Fight Mode cannot be limited to some paths. Leave "Block AI bots" off too, or skip it for the CAD paths
  above: AI apps call `/cad/mcp` from their servers.
- **No challenge or managed rule** for `/cad/mcp*`, `/cad/solidworks/mcp*`, `/cad/oauth/*`, `/cad/v2/*`, `/.well-known/*`
  and the root program paths in the first table (a WAF skip rule if one is added later).
- **Cache Rule: bypass cache** for `/cad*` and the root program paths (the CAD app sends `no-store`; this makes it
  certain). The website's own files keep their caching.
- Limits that apply and are met: request bodies of 100 MB (the Companion uploads in 32 MiB chunks) and 100 s without
  a byte (long polls are held 25 s; MCP answers send a keep-alive every 15 s while a tool runs).

`cad.bizomat.ai` is not used: the certificate added with `fly certs add cad.bizomat.ai -a cados` can stay or go
(`fly certs remove cad.bizomat.ai -a cados`), and no DNS record is needed. If a record is ever made, the CAD app
treats the name as an old host (pages 301 to `https://bizomat.ai/cad`); the bizomat app's proxy refuses it (421).

This is today's deployment. The single-app plan routes the same paths in the bizomat app's proxy (section 2); after
section 6, step 2, bizomat.ai's records point at the bizomat app (DNS only) and this Worker serves kevos.com alone.

### 6b. The website on Fly.io (owner's decision, 6 Nov 2026; replaces the Cloudflare routing of 6a)

_A record of 6 Nov 2026. kevos.com no longer shows a KEVOS site: see "Domains on 22 Nov 2026" at the start of
section 6._

The owner chose Fly.io for the BIZOMAT website, deploys from the laptop (CADOS `tools/laptop/bizomat.ps1`), and the
old KEVOS site back on kevos.com.

| Address | Served by |
| --- | --- |
| `bizomat.ai/` and every website page | Fly app `bizomat`: the router (`proxy`) and the website (`web`), `fly.website.toml` |
| `bizomat.ai/cad/...`, CAD's OAuth discovery and root program paths | Fly app `cados`, reached by the router over the private network (`cados.internal:8080`; CADOS listens on `::` since jogkev-creator/CADOS#16), until it moves into `bizomat` (section 6d) |
| `bizomat.ai/tasks/...` | 302 to `https://work.kevos.com/...` (prefix off; `TASKS_REDIRECT_ORIGIN`) until Project Management moves into `bizomat` with its data (`fly.toml`, the full plan) |
| `kevos.com` | Cloudflare Worker `throbbing-block-6c61`: the KEVOS site (the version built from c79e297), no longer deployed from this repository |
| `cados.kevos.com`, `cados.fly.dev` | `cados` directly, as before (pages 301 to `bizomat.ai/cad`, programs served there) |

| Order | Owner's step | Check | Rollback |
| --- | --- | --- | --- |
| 1 | `.\bizomat.ps1 restore kevos` (CADOS `tools/laptop`): with wrangler's sign-in, puts back the deployment that was live before 6 Nov 2026 01:03 UTC (the KEVOS site built from c79e297) and sets the Worker's routes to `kevos.com/*` alone (`bizomat.ai/*` and `www.bizomat.ai/*` removed). Then Cloudflare, Worker `throbbing-block-6c61`: Settings > Build > Disconnect (until then `scripts/deploy-guard.mjs` stops its builds) | The script checks that kevos.com shows KEVOS and bizomat.ai BIZOMAT; the assistant and forms answer on kevos.com | The rollback command the script prints before it starts |
| 2 | `.\bizomat.ps1 deploy cad` (CADOS `main` with #16) | `https://bizomat.ai/cad/` and `https://cados.kevos.com/docs` as before | `fly releases -a cados --image`, then `fly deploy -a cados --image <previous>` |
| 3 | Optional, for the assistant and AI search on Fly: a Cloudflare API token with Workers AI permission, then the repository secrets `CF_ACCOUNT_ID` and `CF_AI_TOKEN` (GitHub, Settings > Secrets and variables > Actions), which the next deploy stages (`.github/scripts/stage-secrets.sh`, 22 Nov 2026); or `fly secrets set CF_ACCOUNT_ID=<account id> CF_AI_TOKEN=<token> -a bizomat` | AI search's `/api/discover` answers `"ai":true`; `/api/chat` answers questions | Delete the repository secrets, then `fly secrets unset CF_ACCOUNT_ID CF_AI_TOKEN -a bizomat` (search falls back to keywords) |
| 4 | `.\bizomat.ps1 deploy website`: creates `bizomat` the first time (after asking), deploys, checks `bizomat.fly.dev` | The script's live checks: the router's version, the website, its APIs, `/cad/` through the private network, `/tasks/` 302 | `fly releases -a bizomat --image`, then redeploy the previous image; or leave bizomat.ai on `cados` (step 5 not done) |
| 5 | Certificates, then DNS (bizomat.ai zone, all records DNS only): `fly certs add bizomat.ai -a bizomat` and `fly certs add www.bizomat.ai -a bizomat`. If Fly refuses because `cados` holds the name, first `fly certs remove bizomat.ai -a cados` (bizomat.ai/cad is then without a certificate until step 5 ends: do it in one sitting). Point `_acme-challenge.bizomat.ai` at the target `fly certs setup bizomat.ai -a bizomat` shows; when `fly certs show bizomat.ai -a bizomat` says Issued, change the `bizomat.ai` A and AAAA records to `fly ips list -a bizomat` and add `www` (CNAME `bizomat.fly.dev`). Then `fly certs remove bizomat.ai -a cados` if still there | `https://bizomat.ai/` is the website; `/cad/` CAD Automation; `/CAD` 301; `/tasks/` 302 to work.kevos.com; an AI app connected with `https://bizomat.ai/cad/mcp` and one with `https://cados.kevos.com/mcp` both list tools | The A and AAAA records back to `66.241.125.206` and `2a09:8280:1::1e8:c21b:1` (`cados`) and its certificate back (`fly certs add bizomat.ai -a cados`) |

Known differences on Fly, compared with the Worker:
- The site's contact address is `info@bizomat.ai` (owner, 6 Nov 2026: `SITE.email`, footer, contact and privacy
  pages). It receives mail only once bizomat.ai has mail records (no MX record on 6 Nov). The contact form is set up
  later: until then it answers "Please email info@bizomat.ai" (the Worker sent mail with Cloudflare's email binding,
  which Fly does not have, and the Resend adapter, `src/server/contact/mail.ts`, is not wired to the form yet).
- DNS changes on bizomat.ai (step 5) touch only the apex and `www` A, AAAA and CNAME records and `_acme-challenge`:
  never the MX, SPF, DKIM or DMARC records that mail for info@bizomat.ai uses.
- The assistant and AI search need step 3; without it, search runs on keywords and the assistant says it is off.

### 6c. Project Management on Fly.io at bizomat.ai/tasks (owner's decision, 6 Nov 2026)

Project Management moves into the `bizomat` app (process group `work`, volume `work_data`, `fly.website.toml`) with
its data from Cloudflare (D1 `workos-platform-preview-db`, R2 `workos-platform-preview-files`). The move runs on the
owner's laptop, where wrangler and flyctl are signed in: `.\bizomat.ps1 move tasks` (CADOS `tools/laptop`), which
runs `apps/work/scripts/migrate/to-fly.mjs` (the steps of `BIZOMAT-MIGRATION.md`, section 2; Cloudflare is only read).
It signs people in with email and password only (Google sign-in is off on work.kevos.com), so no secret is needed.

| Order | Owner's step | Check | Rollback |
| --- | --- | --- | --- |
| 1 | Once, the volume (`fly deploy` does not create one for a group added to an existing app): `fly volumes create work_data --region syd --size 3 --app bizomat`. Then `.\bizomat.ps1 deploy website`: the first deploy with `work` creates its Machine on that volume. The copy on Fly starts empty; `bizomat.ai/tasks` still answers 302 to work.kevos.com | The script's live checks; `https://bizomat.fly.dev/__proxy/ready` shows `work` ok | Deploy the previous commit |
| 2 | Tell the people who use work.kevos.com about a short pause, and stop using it until step 5: what is written there after the export stays in the old database | | |
| 3 | `.\bizomat.ps1 move tasks`: export, import, repair, copy the files, verify and pack (counts and checksums on screen, the data in `C:\BIZOMAT\moves\tasks-<time>\`); type yes; it uploads the archive, compares its SHA-256 on the Machine, puts the Machine in maintenance, runs `apply.sh` (what was there is moved to `/data/backups`), ends maintenance and waits until Project Management is healthy | The counts per table; `migration-report.md` in the folder | Run it again (it replaces the data and keeps the previous copy in `/data/backups`) |
| 4 | Open `https://bizomat.fly.dev/__preview/work`, sign in with your own email and password, compare a board, a document and a file with work.kevos.com; `https://bizomat.fly.dev/__preview/clear` returns to the website | The same boards, items, documents and files | Nothing has moved yet: work.kevos.com and `bizomat.ai/tasks` (302) are unchanged |
| 5 | The switch: `TASKS_REDIRECT_ORIGIN` removed, `BIZOMAT_PREVIEW_ROUTING = "0"` and `WORK_CANONICAL_URL = "https://bizomat.ai/tasks"` in `fly.website.toml` (a pull request), then `.\bizomat.ps1 deploy website`. With it, the router sends `bizomat.ai/login` (and `/log-in`, `/signin`) to the website's `/sign-in/`, and every `bizomat.fly.dev` address to the same path on bizomat.ai | `https://bizomat.ai/tasks/` is Project Management; the website's buttons (`/tasks/login`) open its sign-in; sign in once more (a session belongs to its address) | Put `TASKS_REDIRECT_ORIGIN = "https://work.kevos.com"` back and deploy; what was written on Fly since step 3 can go back to D1 with `export-for-d1.mjs` (`BIZOMAT-MIGRATION.md`) |
| 6 | work.kevos.com to Fly, with the same data: `fly certs add work.kevos.com -a bizomat`; Cloudflare: remove the custom domain `work.kevos.com` from the Worker `workos-platform-preview`, then a DNS-only CNAME `work` to `bizomat.fly.dev` on kevos.com. `WORK_CANONICAL_URL` (set in step 5) makes its pages answer 301 to `bizomat.ai/tasks`; its API keeps answering open tabs | `https://work.kevos.com/` answers 301 to `https://bizomat.ai/tasks/` | The custom domain back on the Worker (it still holds the data of step 3) |

Project Management on Fly is in the BIZOMAT brand (the wordmark, "Sign in to BIZOMAT", the platform links, teal for new
workspaces and folders; privacy requests to info@bizomat.ai). Workspace colours chosen before stay as they are (a
colour is the workspace owner's data; KEVOS orange was the old default): change one in the workspace's settings.

### 6d. CAD Automation into the bizomat app, in Sydney, with its data (owner's decision, 6 Nov 2026)

One Fly app for the whole platform: CAD Automation leaves its own app `cados` (one Machine and its volume in
Amsterdam, so every request from Australia crossed the world) for the `cad` group of `bizomat` in Sydney, with its own
volume `cad_data`. `apps/cad` is CADOS exactly (a pinned commit, `apps/cad-source.json`, `scripts/sync-cad.mjs`): CADOS
is what runs and where CAD Automation changes. `OPENSKETCH_PUBLIC_URL` stays `https://bizomat.ai/cad`, and the data is
the same folder byte for byte, so connectors and paired computers carry on. The steps, what moves, the old addresses,
the way back and the retirement are in `infrastructure/migrate/cad/README.md`; all run on the owner's laptop.

| Order | Owner's step | Check | Rollback |
| --- | --- | --- | --- |
| 1 | Merge the cad group change (`UPSTREAM_CAD` stays on cados), then `.\bizomat.ps1 deploy website`: it checks `apps/cad` against CADOS, makes the volume `cad_data`, deploys; the cad Machine shows its holding page | The script's live checks: bizomat.ai/cad still served by cados; the cad group runs | Deploy the previous commit |
| 2 | `.\bizomat.ps1 move cad -DryRun`: everything checked, a copy of the data taken while cados runs and verified on the laptop | The counts (accounts, AI apps, computers), the signing key's id | Nothing changed |
| 3 | `.\bizomat.ps1 move cad`, type yes: a few minutes off line ("being moved"); the router to the cad group, cados frozen, the data copied, checked on both sides, imported, the CAD server started, live checks, cados stopped (autostart off) | The same key at `/cad/v2/keys`, `/cad/setup` goes to sign-in, OAuth metadata; then sign in, Admin, Settings (the private connector address), SOLIDWORKS (the computers), `sw_status` from an AI app | Automatic if a step fails; afterwards `.\bizomat.ps1 back cad` |
| 4 | Merge the change that sets `UPSTREAM_CAD = "http://cad.process.bizomat.internal:8001"` (until then `deploy website` refuses) | `.\bizomat.ps1 status` | Revert it together with `back cad` |
| 5 | Optional, with approval: `cados.kevos.com` to `bizomat` (certificate, then its DNS record), so connections made with it keep working | `https://cados.kevos.com/healthz` answers from the cad group | The record back to cados's address |
| 6 | With the owner's go-ahead: `.\bizomat.ps1 retire cados` (its public addresses released), later `.\bizomat.ps1 delete cados` | bizomat.ai/cad still answers | None: both are irreversible, so each asks for a typed phrase |

## 7. After cutover

- Set `BIZOMAT_PREVIEW_ROUTING = "0"` in `fly.toml` and deploy.
- Project Management keeps today's open sign-up and 72-hour sessions (`fly.toml`, `WORK_ALLOW_SIGNUP`,
  `WORK_SESSION_TTL_HOURS`). Closing sign-up (new people then need an invitation) or changing the session length is
  the owner's decision.
- CAD Automation's public address is `OPENSKETCH_PUBLIC_URL = "https://bizomat.ai/cad"` (as on the `cados` app). The
  old address `cados.kevos.com` keeps serving its own OAuth metadata, so connections made with it keep working.
- When `https://bizomat.ai/tasks` is checked, uncomment `WORK_CANONICAL_URL = "https://bizomat.ai/tasks"` in
  `fly.toml` and deploy: pages asked for on `work.kevos.com` then answer 301 to the same path there, while `/api/`
  and the files keep answering for open tabs. People sign in once more under `/tasks` (a session belongs to its host).
- Website links to the apps follow `PUBLIC_CAD_APP_URL` and `PUBLIC_WORK_APP_URL` (build-time settings; defaults
  `https://bizomat.ai/cad` and `https://bizomat.ai/tasks`).
- Merging to `main` publishes nothing on Cloudflare: `wrangler.toml` is the Worker `bizomat`, and
  `scripts/deploy-guard.mjs` refuses Cloudflare's Workers Builds, any deploy but the laptop tool's from origin/main,
  any other Worker name and any kevos.com route (the move to Cloudflare: `BIZOMAT-CLOUDFLARE-MIGRATION.md`).
- Leave the old deployments running for the rollback window (`BIZOMAT-ROLLBACK.md`).

## 8. What the owner must do (not possible from this session)

1. Confirm the registration and DNS provider of `bizomat.ai` (not verifiable here) and give access to change its
   records.
2. Create the Fly token and the app (section 3, steps 1 and 2).
3. Set any optional secrets (section 3, step 3). CAD Automation needs no server password; its own settings move with
   its data (section 6d).
4. Run the deploy workflow, then the checks in section 5.
5. Make each DNS change in section 6, in order, after its checks pass.
6. Provide a Cloudflare API token with D1 read and R2 read for the Project Management export
   (`BIZOMAT-MIGRATION.md`).
