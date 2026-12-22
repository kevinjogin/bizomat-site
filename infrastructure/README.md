# BIZOMAT platform infrastructure: the local stack

**Production does not run from here.** It runs on Cloudflare Workers; the Fly.io app `bizomat` this folder was written for
is deleted (22 Dec 2026), and its configuration, deploy workflow and data-move tools were removed. The image, the
router and the compose stack stay because CI and the pull request previews (`review-preview.yml`) run the whole
platform with them. The folder name `fly/` is historical, and so is what is said below about Fly's edge, Machines,
volumes and secrets.

One image, one container per role. Only the proxy is public.

```
                    https (Fly edge: TLS, HTTP/2, force_https)
 visitors, AI apps,          |
 CAD add-ins, Companions     v
                    +------------------+  Machine group "proxy" (shared-cpu-1x, 256 MB), port 8080
                    |  edge proxy      |  routes bizomat.ai by path, other hosts by name; streams bodies, passes WebSockets
                    +------------------+
          6PN (private IPv6)  |  web.process.bizomat.internal / work.process... / cad.process...
        +---------------------+----------------------+
        v                     v                      v
 +-------------+      +---------------+      +----------------+
 | web  :8003  |      | work  :8002   |      | cad   :8001    |
 | website and |      | Project Mgmt  |      | CAD Automation |
 | site APIs   |      | /data/work    |      | /data/cad      |
 +-------------+      +---------------+      +----------------+
  shared 512 MB        shared 512 MB          performance-1x 2 GB
  no volume            volume work_data       volume cad_data
```

| Path | What |
| --- | --- |
| `proxy/` | the edge proxy (Node 22, no dependencies): `routes.mjs` (the routing table), `headers.mjs` (header hygiene, trust model), `upstreams.mjs` (6PN lookups), `proxy.mjs`, `server.mjs`; tests in `proxy/test/` |
| `fly/Dockerfile` | the image (build context: the repository root; `.dockerignore` at the root) |
| `fly/entrypoint.sh` | `bizomat-entrypoint <role>`: volume checks, a clean environment per role, drop to the role's user |
| `preview/gate.mjs` | the password gate in front of the review preview's local stack. The image's `gate` role (refused outside an app named `*-staging`) is dormant: the staging app was retired on the owner's request (20 Nov 2026) |
| `local/` | the same image as four compose services; stand-ins for unbuilt backends; the secret-isolation check |
| `smoke/smoke.mjs` | checks every public host by its real name and the proxy's own endpoints on `bizomat.fly.dev` (live, the default), a local stack (hosts, for a local address) or a cutover (preview, only when asked) |
| `../.github/workflows/bizomat-ci.yml`, `review-preview.yml` | CI and the pull request previews, which use this stack |

## Roles

| Role | Command | Port | User (uid) | Data | Health | Machine |
| --- | --- | --- | --- | --- | --- | --- |
| proxy | `node /app/proxy/server.mjs` | 8080 (public via Fly) | bzproxy (10001) | none | `/__proxy/health` | shared-cpu-1x 256 MB |
| web | `node /app/web/dist-server/server.mjs` | 8003 | bzweb (10002) | none | `/healthz` | shared-cpu-1x 512 MB |
| work | `node /app/work/dist/node/server.mjs` | 8002 | bzwork (10003) | `/data/work` (`work_data`) | `/api/health` | shared-cpu-1x 512 MB |
| cad | `python -m opensketch --host :: --port 8001 --no-browser --supervise` | 8001 | bzcad (10004) | `/data/cad` (`cad_data`) | `/healthz` | performance-1x 2 GB |

Every role listens on all interfaces: IPv6 for the proxy's 6PN connections, IPv4 for Fly's top-level checks. Node
listens on `::` (dual-stack). The CAD server gets `--host ::` and opens the dual-stack socket itself
(`apps/cad/opensketch/__main__.py`, `listen_sockets`; IPv4 alone where the kernel has no IPv6): asyncio on its own would
make a `::` socket IPv6-only, and the CAD supervisor's `127.0.0.1` probe and Fly's IPv4 checks would then fail. Do not
pass `--host ''`: the CAD server reads it as `127.0.0.1`, which the proxy cannot reach.

work and cad must each run **exactly one Machine**: a volume belongs to one Machine and is never shared, so a second
Machine would start with an empty data folder. Never `fly scale count work=2` or `cad=2`. proxy and web are
stateless and can run two Machines (`fly scale count proxy=2 web=2 --region syd`).

## Routing

From `proxy/routes.mjs` (tested in `proxy/test/routes.test.mjs`). Everything lives under bizomat.ai, no subdomains: on
bizomat.ai the proxy routes by path, as the website's Worker does (`src/worker.ts`; the tests check that the two
`CAD_PATHS` are equal), every other host by its name. A path is matched as the website reads it (WHATWG URL: dot
segments resolved). The Host header is never rewritten; paths are never changed (each app takes its prefix off
itself).

| Host | Requests | Goes to |
| --- | --- | --- |
| `bizomat.ai` | `/cad`, `/cad/...`; the OAuth metadata at the root (`/.well-known/oauth-protected-resource...`, `/.well-known/oauth-authorization-server...`, `/.well-known/openid-configuration...`); the root program paths `/mcp...`, `/solidworks/mcp...`, `/oauth/...`, `/v2/...`, `/healthz`, `/.well-known/acme-challenge/...` | cad |
| | `/tasks`, `/tasks/...` (WebSockets included) | work |
| | GET, HEAD of `/CAD...`, `/Tasks/...` (any case but lowercase) | 301 to the lowercase path, query kept |
| | everything else | web |
| `www.bizomat.ai` | GET, HEAD / others | 301 / 308 to `https://bizomat.ai` + path + query |
| `cados.kevos.com` (CAD Automation's legacy hostname; in production its DNS points at the Fly app `cados` directly) | all paths, all methods, upgrades | cad |
| `work.kevos.com` (retired hostname, owner 22 Nov 2026: no DNS record; the rule stays until a clean-up) | all paths, WebSockets | work |
| `kevos.com`, `www.kevos.com` (the former domain; reached once its DNS points here, the approved plan) | GET, HEAD of `/cad`, `/cad/` (the old CAD Automation page) | 301 to `https://bizomat.ai/systems/?<query>#engineering` |
| | GET, HEAD | 301 to `https://bizomat.ai` + same path + query (`/tools/...`, `/reados/...` exist there; `/insights/*` is sent as-is and the web app redirects it) |
| | other methods to `/api`, `/api/*` | web (old cached pages still post forms) |
| | other methods elsewhere | 308 to `https://bizomat.ai` + path + query |
| `<app>.fly.dev` | `/__proxy/health`, `/__proxy/ready` | the proxy itself |
| | `/__preview/cad`, `/work`, `/web`, `/clear` (only with `BIZOMAT_PREVIEW_ROUTING=1`) | sets or clears the host-only cookie `bizomat_preview`, then 303 to `/` (or `?next=/path`) |
| | everything else, with the cookie and preview routing on | the cookie's backend at the root, as the old addresses serve it (Host unchanged) |
| | everything else | as on bizomat.ai, by path (so `/cad/` and `/tasks/` work before DNS moves) |
| anything else (IPs, unknown names, `cad.bizomat.ai`, `work.bizomat.ai`) | `/__proxy/health`, `/__proxy/ready` | the proxy itself |
| | everything else | 421 |

`/__proxy/ready` asks each backend's health path (2.5 s timeout, answer cached 2 s) and answers 200 only when all
three answer; 503 otherwise, with each backend's status (no addresses). The proxy's Fly check uses
`/__proxy/health` (process alive), so a backend outage never blocks a proxy deploy.

## The proxy

- **Streaming:** request and response bodies are piped both ways, never buffered (large uploads, long polls,
  server-sent events). WebSocket and other upgrades are tunnelled byte for byte (`h2c` upgrades are refused).
- **Timeouts:** request headers 60 s; a request, response or WebSocket idle (no byte either way) for 620 s is closed
  (Fly's `http_options.idle_timeout` is 600 s; 25-60 s long polls and MCP calls that wait up to 240 s fit); a whole
  request body may take an hour; keep-alive from the edge 75 s. A backend silent past the idle timeout gives 504.
- **Retries:** one retry after a fresh DNS lookup, only when nothing has been sent yet (connection refused, or a reset
  on a reused keep-alive socket before any body byte). Otherwise 502. Lookups of `*.internal` are IPv6 only, cached
  5 s, dropped on any connection failure, rotated across addresses.
- **Errors:** 502/504 (and 400/404/405/421) are short BIZOMAT pages for browsers (`Accept: text/html`), plain text
  otherwise; no script, no style, `Content-Security-Policy: default-src 'none'`, `Cache-Control: no-store`.
- **Headers removed** from requests: hop-by-hop headers (and those named in `Connection`), `Expect`, every client-sent
  `X-Forwarded-*`, `Forwarded`, `X-Real-IP`, `True-Client-IP` and similar, every `Fly-*`, `CF-*` and `X-Bizomat-*`.
  **Set:** `X-Forwarded-For` (one address), `X-Real-IP`, `CF-Connecting-IP` (work reads it), `Fly-Client-IP` (cad reads
  it), all the same client IP; `X-Forwarded-Proto`; `X-Forwarded-Host` (the Host as received); `X-Bizomat-Request-Id`.
  **Responses:** hop-by-hop headers removed; `Strict-Transport-Security: max-age=31536000; includeSubDomains` added on
  the six production hosts when the backend sent none (the value kevos.com already uses); `X-Robots-Tag: noindex`
  on the preview host.
- **Log:** one JSON line per request on stdout: `t, host, method, path, status, upstream, ms, id` (+ `upgrade`,
  `aborted`, `err` code). The path has no query and credential-like segments are replaced by `:redacted` (private
  connector addresses `/mcp/<key>` and `/cad/mcp/<key>`, invite links, long tokens); no client IP, cookie or header is logged; an IP
  used as Host is logged as `ip`.
- **Stop:** on SIGTERM it stops accepting, lets open requests finish for 10 s, then closes
  long polls and WebSockets (clients reconnect) and exits 0.

### Client IP trust model

Fly's edge terminates TLS and connects to the proxy over the Machine's local virtual interface, setting
`Fly-Client-IP` and `X-Forwarded-Proto` itself. The only other way to reach port 8080 is the organisation's private
network (6PN, `fdaa::/16`): other Machines and apps of the org, and WireGuard peers such as `fly proxy`.

- `PROXY_CLIENT_IP_MODE=fly` (automatic when `FLY_APP_NAME` is set): a peer inside `PROXY_UNTRUSTED_PEERS` (default
  `fdaa::/16`) is not the edge, so its `Fly-Client-IP` and `X-Forwarded-*` are ignored and its socket address is the
  client. Any other peer is the edge: the client is `Fly-Client-IP`, the scheme `X-Forwarded-Proto` (https if absent).
- `PROXY_CLIENT_IP_MODE=socket` (automatic elsewhere, e.g. compose): no header is trusted.
- `PROXY_TRUST_CLOUDFLARE=1` only if a host's DNS record is proxied by Cloudflare (orange cloud): then Fly's client is a
  Cloudflare address, and `CF-Connecting-IP` is trusted only when `Fly-Client-IP` is inside Cloudflare's ranges
  (built in; `PROXY_CLOUDFLARE_RANGES` replaces them). The cutover below keeps every record DNS-only (grey), so this
  stays off.

Whatever the mode, the backends receive exactly one client IP; a client can never choose it.

## Settings and secrets

Fly secrets and `[env]` are environment variables of **every** Machine of the app. The entrypoint therefore starts each
service with `env -i` and an allow-list, as the role's own user (`setpriv --reuid --regid --init-groups
--no-new-privs`, no capabilities, empty bounding set), so the website never holds the CAD password, and a service
cannot read the full environment from `/proc/1/environ` or any other root process.

| Role | Receives (names) | From |
| --- | --- | --- |
| all | `FLY_APP_NAME FLY_MACHINE_ID FLY_ALLOC_ID FLY_REGION FLY_PUBLIC_IP FLY_PRIVATE_IP FLY_IMAGE_REF FLY_MACHINE_VERSION FLY_PROCESS_GROUP FLY_VM_MEMORY_MB PRIMARY_REGION BIZOMAT_VERSION TZ` | Fly, the image |
| proxy | `UPSTREAM_WEB UPSTREAM_WORK UPSTREAM_CAD BIZOMAT_PREVIEW_ROUTING PROXY_*` | `[env]` |
| web | `CF_ACCOUNT_ID CF_AI_TOKEN ANTHROPIC_API_KEY TURNSTILE_SECRET_KEY WEB_*`; fixed `PORT=8003 HOST WEB_DIST_DIR=/app/web/dist WEB_TRUST_PROXY=1` | secrets |
| work | `WORK_*`; `APP_URL APP_NAME ENVIRONMENT ALLOW_SIGNUP SESSION_TTL_HOURS CANONICAL_URL` from `WORK_APP_URL ...`; `GOOGLE_CLIENT_ID/SECRET` from `WORK_GOOGLE_CLIENT_ID/SECRET`; the email settings (`BREVO_API_KEY`, `EMAIL_FROM_ADDRESS` ..., each named in `fly/entrypoint.sh`) from the same names with `WORK_`; `ABR_GUID` from `WORK_ABR_GUID` and `BIZOMAT_ID_CLIENTS` from `WORK_BIZOMAT_ID_CLIENTS` (company accounts); the billing settings `STRIPE_*` from `WORK_STRIPE_*` (docs/billing/README.md); fixed `PORT=8002 HOST WORK_DATA_DIR=/data/work WORK_STATIC_DIR WORK_TRUST_PROXY=1` | `[env]`, secrets, `/data/work/.secrets/` (a file there may carry the app's own name, such as `ABR_GUID`) |
| cad | `OPENSKETCH_*`; `GOOGLE_CLIENT_ID/SECRET` from `CAD_GOOGLE_CLIENT_ID/SECRET`; fixed `OPENSKETCH_DATA=/data/cad` | `[env]`, secrets, `/data/cad/.secrets/` |

Both apps read `GOOGLE_CLIENT_ID`; the `WORK_` and `CAD_` prefixes keep their two Google clients apart. A Fly secret
for the work app must carry the `WORK_` prefix (`WORK_ABR_GUID`, not `ABR_GUID`): the work role takes no unprefixed
name from the environment.

Set the secrets with flyctl (staged, applied by the next deploy). Values come from the owner; never paste them into
files in the repository:

```bash
fly secrets set --stage --app bizomat CF_ACCOUNT_ID=... CF_AI_TOKEN=...          # or ANTHROPIC_API_KEY=...
fly secrets set --stage --app bizomat TURNSTILE_SECRET_KEY=...                   # optional
fly secrets set --stage --app bizomat WORK_GOOGLE_CLIENT_ID=... WORK_GOOGLE_CLIENT_SECRET=...   # optional
fly secrets set --stage --app bizomat WORK_ABR_GUID=... WORK_BIZOMAT_ID_CLIENTS='[...]'    # optional (docs/company/README.md)
fly secrets list --app bizomat                                                   # names only
```

CAD Automation has no server password (CADOS#11), and its own settings (cados's `OPENSKETCH_*` secrets, its Google
client) are not Fly secrets of `bizomat`: `bizomat.ps1 move cad` reads them from the cados server and writes them as
the cad volume's secret files (below), so no other Machine of the app ever holds them.

**Stronger option for work and cad secrets: files on the role's own volume.** Only that Machine ever sees them; other
Machines' environments never contain them. A file `/data/<role>/.secrets/NAME` (root-owned folder, mode 0700; file
root-owned, 0600) becomes the setting `NAME` and wins over a Fly secret of the same name. Links, files not owned by
root and names outside the role's allow-list are skipped (named in the log, values never):

```bash
fly ssh console -a bizomat -g cad      # a root shell on the cad Machine
install -d -m 0700 /data/cad/.secrets
( umask 077; cat > /data/cad/.secrets/OPENSKETCH_ACCESS_CODE )   # paste, Enter, Ctrl-D
exit
fly machine restart <cad-machine-id> -a bizomat
```

The cad role never starts the CAD server on a volume without CAD data (`users.json` or `accounts.enabled`): a CAD
server without accounts offers its setup page, where the first visitor becomes the owner. Until a copy of the data
is there (and in maintenance mode) it answers with its holding page (`fly/cad-holding.py`). A new, empty
platform starts it with `BIZOMAT_CAD_ALLOW_EMPTY=1`, and its owner then creates the owner account at once.

### Residual risks

- Fly secrets still reach every Machine's init environment (root-owned). Root on any Machine (`fly ssh console`, or a
  kernel or container escape) reads them all. Only volume secret files avoid that, for work and cad. web's secrets
  can only be Fly secrets (it has no volume).
- A compromised service keeps what its own role holds (cad: its settings and its data folder with every key; work:
  its Google client secret; web: the AI and Turnstile keys) and its own data folder.
- The entrypoint makes Fly's in-VM API socket `/.fly/api` root-only (`BIZOMAT_KEEP_FLY_API=1` leaves it alone):
  untested on a real Machine.
- Members of the Fly organisation can reach every Machine's port over 6PN; the backends trust the proxy's
  forwarding headers, so such a peer can claim any client IP to a backend directly (it cannot through the proxy).
- `[env]` values (public addresses, names) are visible to every role; they are not secret.

## Local stack

```bash
docker compose -f infrastructure/local/compose.yml up --build -d --wait
node infrastructure/smoke/smoke.mjs http://127.0.0.1:8080
bash infrastructure/local/check-isolation.sh
bash infrastructure/fly/test/entrypoint.test.sh bizomat:local
docker compose -f infrastructure/local/compose.yml down -v
node --test infrastructure/proxy          # the proxy alone, no Docker
```

Until the website's `build:server` and work's `build:node` exist, use the image without them and stand-ins:
`BIZOMAT_BUILD_TARGET=runtime-base docker compose -f infrastructure/local/compose.yml -f infrastructure/local/compose.stubs.yml up --build -d --wait`,
then `smoke.mjs http://127.0.0.1:8080 --stub web,work` and `check-isolation.sh --stub web,work`.
