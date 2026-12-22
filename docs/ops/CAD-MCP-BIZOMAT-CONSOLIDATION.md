# CAD Automation (CAD MCP) inside the bizomat work Machine

> **Fly.io is gone (22 Dec 2026).** Both Fly apps, `bizomat` and `cados`, were deleted; everything runs on Cloudflare
> Workers, deployed with wrangler. This document is kept as a record. The Fly commands,
> workflows and files it names no longer exist (README.md, section 9).

Owner's brief of 3 Dec 2026: run CAD Automation, including its MCP endpoint, inside the **existing** work Machine of the
Fly app `bizomat`, beside the ERP, and stop the Machine of the Fly app `cados`. No new Fly app, Machine, process group
or volume. This document is the design, the procedure and the record. Section 12 lists what is done and what is
waiting.

## 1. Baseline (audit, 3 Dec 2026)

| | `bizomat` (this repository, `fly.website.toml`) | `cados` (kevinjogin/bizomat-cad, its `fly.toml`) |
| --- | --- | --- |
| Region | syd | **ams** (Amsterdam) |
| Machines | proxy shared-cpu-1x 256 MB, web shared-cpu-1x 512 MB, work shared-cpu-1x 512 MB | one, shared-cpu-2x 2 GB, auto-stop off |
| Volume | `work_data` 3 GB on work (daily snapshots, 30 days; auto-extend at 80 %, 1 GB steps, to 20 GB) | `opensketch_data` 1 GB |
| Image | Dockerfile target `runtime-website` (no CAD) | CADOS image, runs as root, `--host :: --port 8080 --supervise` |
| Routing | the proxy sends `CAD_PATHS` (`/cad`, `/mcp`, `/oauth/`, `/v2/`, `/healthz`, `/.well-known/oauth-*`) to `UPSTREAM_CAD = http://cados.internal:8080` | |
| ERP to CAD | `WORK_CAD_URL = http://cados.internal:8080` (flag `cad_in_erp`, off) | |

Read from Fly by the owner on 4 Dec 2026 (`fly scale show`, `fly volumes list`, `fly ssh console`): bizomat runs
proxy 256 MB, web 512 MB and work 512 MB, all shared-cpu-1x in syd, with `work_data` (`vol_vz8om6ze77n5dmqv`, 3 GB)
using 75 MB of 2.9 GB (3 %); cados runs one shared-cpu-2x 2048 MB Machine in ams, its data folder is **12 MB**, and its
`/healthz` reports CADOS **`98b984f`**.

Findings:

- cados is in Amsterdam, so every bizomat.ai/cad request from Australia crossed the world twice (router in Sydney,
  CAD in Amsterdam). Moving it into the Sydney work Machine removes that hop.
- The image already had CAD Automation (target `runtime`), the role isolation for it (user `bzcad`, its own settings
  and folder) and the data move (`infrastructure/migrate/cad/to-fly.mjs`), all written for a `cad` process group of its
  own that never ran. The consolidation reuses them; only the place changes.

## 2. Architecture

Before:

```
bizomat.ai --> proxy (syd) --> web (syd)
                          \--> work (syd, 512 MB): ERP :8002, volume work_data:/data/work
                          \--> cados.internal:8080 (ams, 2 GB): CAD Automation, volume opensketch_data
```

After:

```
bizomat.ai --> proxy (syd) --> web (syd)
                          \--> work.process.bizomat.internal:8002  ERP              } one Machine, shared-cpu-1x 2 GB
                          \--> work.process.bizomat.internal:8081  CAD Automation   } volume work_data: /data/work, /data/cad
cados: Machine stopped (not destroyed), volume and snapshots kept for the way back
```

The public address does not change: `https://bizomat.ai/cad`, its MCP endpoint `https://bizomat.ai/cad/mcp` and the
OAuth metadata at the root of the host. Port 8081 is reachable only on Fly's private network: `[http_service]` stays
on the proxy group alone (`infrastructure/fly/test/check-config.py` fails otherwise).

## 3. The work Machine: two services under a supervisor

`[processes] work` is unchanged (`/usr/local/bin/bizomat-entrypoint work`). With `BIZOMAT_WORK_CAD = "1"` in
`[env]`, the entrypoint (as root, before it drops privileges) execs the supervisor
`infrastructure/fly/supervise.py run work cad` (Python standard library only, in the image at
`/usr/local/lib/bizomat/supervise.py`). The supervisor starts each service through the same entrypoint, marked
`BIZOMAT_SUPERVISED=<service>`, so each keeps every guarantee the entrypoint gives a role:

| | ERP (work) | CAD Automation (cad) |
| --- | --- | --- |
| Port | 8002 | 8081 (8001 when it runs as a group of its own) |
| User | `bzwork` (10003) | `bzcad` (10004) |
| Folder | `/data/work` (0700) | `/data/cad` (0700) |
| Settings | `WORK_*` mapped, its secret files | `OPENSKETCH_*`, `CAD_GOOGLE_*` mapped, its secret files (`/data/cad/.secrets`) |
| Memory priority (`oom_score_adj`) | -200 (kept) | +300 (a CAD job is what gets killed first) |

Each service gets a clean environment (`env -i` plus its own allow-list) and `no_new_privs`; neither can read the
other's settings or folder. CAD Automation runs with a public address (`OPENSKETCH_PUBLIC_URL`), so it requires
accounts for every request and never treats a caller as local: being on the same Machine gives the ERP no privilege.
The ERP still calls it by the private name, not `127.0.0.1`, for the same reason.

The supervisor:

- restarts a service that exits, with backoff 1, 2, 4, 8, 16, 30 s (reset after a minute of running), and never
  restarts the other one;
- on SIGTERM (a Machine stop or replacement) sends SIGTERM to each service's process group, waits 12 s
  (`BIZOMAT_SUPERVISE_GRACE`, inside `kill_timeout = 15`), then SIGKILL, and exits 0;
- prefixes every log line with the service's name (`[work]`, `[cad]`), so `fly logs` tells them apart;
- writes its state to `/run/bizomat-supervise.json` and answers `bizomat-supervise status`,
  `bizomat-supervise restart cad|work|all` (signals SIGUSR1, SIGUSR2, SIGHUP).

If an image without CAD Automation (target `runtime-website`) is deployed with `BIZOMAT_WORK_CAD = "1"`, the entrypoint
warns and runs the ERP alone, so a rollback to an older image never stops the ERP.

CAD Automation without its data (before the move) answers 8081 with its holding page (`/healthz` 200 with
`"ok": false`, everything else 503 "being moved"); `/data/.bizomat-maintenance-cad` puts it alone in maintenance the
same way while the ERP keeps running. `/data/.bizomat-maintenance` still stops both.

## 4. Machine size (measured)

Measured on the image built from this branch, in a container with the production settings (3 Dec 2026):

| | Proportional memory (PSS) |
| --- | --- |
| ERP (Node, 49 migrations applied) | ~187 MB |
| CAD Automation (server with OpenCascade loaded, one warm CAD worker) | ~679 MB |
| Supervisor and entrypoints | ~7 MB |
| **Idle total** | **~873 MB** (cgroup anonymous memory ~625 MB) |

A CAD job adds a worker of 250 to 800 MB; CAD Automation's own guard waits for 700 MB free before it starts one and
keeps 300 MB in reserve. 512 MB cannot hold the two services idle; 1 GB leaves ~150 MB, not enough for a single job.
**2 GB** (what cados had) is the smallest size that runs a job. The CPU stays **shared-cpu-1x** (cados had 2): the
brief prefers memory over CPU, and CAD jobs run niced below the ERP. ClamAV evidence scanning needs 1.3 GB free and stays
off (flag `evidence_scanning`); with it on, it waits for memory rather than pushing out a service.

`fly.website.toml`: work `[[vm]]` shared-cpu-1x, `2048mb`; a second check on the work group, port 8081 `/healthz`,
grace 90 s (OpenCascade's import). The deploy preflight shows this one change (work 512 -> 2048 MB) and refuses it
unless the workflow is run with `allow_machine_change = YES`.

## 5. Storage

CAD Automation's data goes to `/data/cad` on the existing `work_data` volume (3 GB). It is 12 MB (4 Dec 2026), so
after the move the volume stays at about 3 %, with no extension and no added storage cost. The move checks room before it copies (`to-fly.mjs`): it stops if the volume would pass **78 %**
at the peak (copy plus import plus the backup of what was there), below the 80 % that starts Fly's automatic extension,
so the move never adds storage by itself. If it stops there, the volume has to grow, which is a cost decision for the
owner (Fly charges per provisioned GB per month); nothing in this change enlarges it.

Backups: Fly's daily snapshots of `work_data` (30 days) now include CAD Automation's data; the deploy workflow
snapshots the volume before every deploy; the move keeps whatever was in `/data/cad` in `/data/backups`; cados's volume
and its snapshots are kept untouched; the laptop copy is kept until the rollback window ends.

## 6. Procedure

Every step that touches production is run by the owner (or with a Fly token that can) and is described with its
command. Nothing here creates a Machine, a volume or an app.

1. **Prerequisite**: bring `apps/cad` to the commit cados runs, in a pull request of its own:
   `node scripts/sync-cad.mjs to 98b984f` (the commit cados runs; kevinjogin/bizomat-site#153). It changes the
   SOLIDWORKS add-in only (0.13.2), not CAD Automation's server; the work Machine must not run older CAD code than cados.
2. **Deploy this change** with the deploy workflow (GitHub Actions, "BIZOMAT deploy (bizomat)"): `confirm = DEPLOY`,
   `allow_machine_change = YES`. Rolling, `--ha=false`: the work Machine is replaced in place with 2 GB and the image with
   CAD Automation. The ERP is offline for the replacement only (10 to 60 s, as in every deploy). bizomat.ai/cad stays on
   cados. Check: the workflow's summary shows `Machines: proxy=1 web=1 work=1`; `bizomat-supervise status` on the work
   Machine shows both services running; 8081 answers the holding page.
3. **Check, read only** (from the owner's computer, flyctl signed in):
   `node infrastructure/migrate/cad/to-fly.mjs check C:\BIZOMAT\moves\cad-check --target work`.
   It takes a copy of cados's data while cados runs, brings it to the laptop, checks every file against the manifest
   and the signing key against the one bizomat.ai/cad serves, checks room on `work_data`, and changes nothing.
4. **Snapshots** just before the move: `fly volumes snapshots create <work_data id> -a bizomat` and
   `fly volumes snapshots create <opensketch_data id> -a cados`.
5. **The move**: `node infrastructure/migrate/cad/to-fly.mjs apply C:\BIZOMAT\moves\cad-<time> --target work`.
   CAD Automation alone is put in maintenance on the work Machine; the router's `UPSTREAM_CAD` is switched to
   `http://work.process.bizomat.internal:8081` (the holding page says "being moved"); cados is paused, exported, copied,
   verified file by file, imported into `/data/cad`, its settings written to `/data/cad/.secrets`; CAD Automation alone is
   restarted (`bizomat-supervise restart cad`); live checks through bizomat.ai (the same signing key, accounts, OAuth,
   version). The ERP is never stopped or restarted. A failure in any of these steps takes the way back at once.
   On success cados's Machine is **stopped** with auto-start off; it is not destroyed and its volume is kept.
6. **Make it permanent** in a pull request: `UPSTREAM_CAD` and `WORK_CAD_URL` in `fly.website.toml` become
   `http://work.process.bizomat.internal:8081` (`check-config.py` accepts only cados or this address, and only with
   `BIZOMAT_WORK_CAD = "1"`). Merge and deploy it the same day, so the next deploy does not send /cad back to cados.
7. **Production checks** (section 8).

## 7. Rollback

- Before the move (steps 2 and 3): nothing to roll back for CAD; for the memory change, redeploy the previous image
  and `fly.website.toml` (workflow, `allow_machine_change = YES`).
- After the move: `node infrastructure/migrate/cad/to-fly.mjs back <folder> --target work`: cados is started, the
  router goes back to `http://cados.internal:8080`, CAD Automation on the work Machine goes into maintenance. Changes made
  on the work Machine since the move (sign-ins, refreshed tokens, new pairings) are not carried back. Then revert the
  step 6 pull request, if merged.
- One service misbehaving: `bizomat-supervise restart cad` (or `work`) on the Machine; `touch
  /data/.bizomat-maintenance-cad` and `bizomat-supervise restart cad` takes CAD Automation alone out of service.

## 8. Checks

Automated (CI, every pull request):

| Test | What it proves |
| --- | --- |
| `infrastructure/fly/test/supervise_test.py` | the supervisor with stand-in services: start, log prefixes, backoff, a killed service restarted alone, `restart cad` and `restart work` alone, SIGTERM exits 0 within the grace, SIGKILL after it, usage errors |
| `infrastructure/fly/test/work-cad.test.sh` | the real image: the cad role refused outside the supervisor, on another group, or without `BIZOMAT_WORK_CAD`; both services on 8002 and 8081; users, folders and settings kept apart; CAD's server starting with its data after `restart cad`, the ERP's pid unchanged; the maintenance marker; each service killed and restarted while the other answers; SIGTERM; data kept after a restart; the image without CAD running the ERP alone |
| `rehearse.sh` with `REHEARSE_TARGET=work` | the whole move into the work Machine against a stand-in flyctl: check, apply, back, a failure in the middle, retirement, and after each one the ERP's data hash unchanged and the ERP never restarted |
| `check-config.py` | `fly.website.toml`: one public service, three groups, the 8081 check, at least 2 GB, CAD routes only to cados or the work Machine |
| `fly-preflight.py` | the deploy changes nothing but work's memory, and only with `allow_machine_change = YES` |

Done by hand on the image (3 Dec 2026), through the real proxy with Host bizomat.ai: `/cad/healthz`, `/healthz`,
`/cad/`, `/cad/login`, `/cad/v2/keys` 200; the OAuth metadata at the root 200 (issuer `https://bizomat.ai/cad`,
resource `https://bizomat.ai/cad/mcp`); `/cad/mcp` without a token 401 with the right `WWW-Authenticate`; MCP
`initialize`, `tools/list` (31 tools) and safe tool calls (`sw_status`, `sw_list_devices`, `sw_get_guide`) at a
private key address; the whole OAuth flow (registration, authorize, sign-in, consent, code with PKCE, a tool call with
the bearer token, refresh; Deny answers `access_denied`); `/tasks/api/health` and `/erp/login` 200. MCP here is the
stateless Streamable HTTP transport: there are no MCP sessions to keep across a restart, and responses stream through
the proxy (its own tests cover streaming).

After the deploy, the workflow now also checks: exactly `proxy=1 web=1 work=1` Machines, `/cad/healthz` `"ok": true`
(the server, not the holding page), `/cad/mcp` 401 without a token, and the OAuth metadata 200. After the move, run
`node infrastructure/smoke/smoke.mjs` and the checks in `CLAUDE.md`, "After any production change", and connect an AI app
to `https://bizomat.ai/cad/mcp` once.

## 9. Environment variables

| Name | Where | Value |
| --- | --- | --- |
| `BIZOMAT_WORK_CAD` | `fly.website.toml` `[env]` | `"1"`: the work Machine runs the supervisor with both services. Read by the entrypoint only |
| `UPSTREAM_CAD` | `[env]`, the router | `http://cados.internal:8080` until the move, then `http://work.process.bizomat.internal:8081` |
| `WORK_CAD_URL` | `[env]`, the ERP | the same as `UPSTREAM_CAD` |
| `OPENSKETCH_PUBLIC_URL`, `OPENSKETCH_REDIRECT_HOSTS` | `[env]` | as cados had them; passed to CAD Automation only |
| CAD's secrets (`OPENSKETCH_*`, `GOOGLE_CLIENT_*`) | `/data/cad/.secrets/NAME`, written by the move | never Fly secrets of `bizomat`, so no other Machine or service holds them |
| `BIZOMAT_SUPERVISE_GRACE` | optional | seconds between SIGTERM and SIGKILL (12) |

## 10. Security

- No new public port: 8081 is on the private network only; `[http_service]` stays on the proxy.
- No change to authentication: CAD Automation's accounts, OAuth and private key addresses work as on cados; the ERP's
  sign-in is untouched.
- The services stay apart by user, folder, settings and `no_new_privs`, as separate Machines kept them apart; the
  entrypoint refuses to start the cad role on a work Machine except as the supervisor's child with `BIZOMAT_WORK_CAD`.
- What is shared now: the kernel, memory and CPU of one Machine, and the volume (separate folders, 0700). A fault that
  escaped one service's user could reach the other's data, which separate Machines prevented. This is the trade the
  brief chose for cost; the memory priorities make a CAD job, not the ERP, the first thing the kernel stops.
- Nothing prints a secret: the move tool prints names, counts and checksums only.

## 11. Cost (estimate)

Fly's published per-Machine prices, not confirmed against this organisation's invoice:

| | Before | After |
| --- | --- | --- |
| work | shared-cpu-1x 512 MB, ~US$3.2 a month | shared-cpu-1x 2 GB, ~US$10.7 a month |
| cados | shared-cpu-2x 2 GB, ~US$11.8 a month | stopped: no CPU or memory charge; its root file system and 1 GB volume stay (cents a month) |
| **Compute** | **~US$15.0** | **~US$10.7**, about US$4 a month less |

Further savings come only with the owner's later decisions: deleting cados (irreversible; not part of this work),
and the shorter path for Australian users (latency, not money).

Other costs and risks:

- The deployed image now holds CAD Automation (OpenCascade and its Python environment, about 1 GB more), so each
  Machine replacement pulls a larger image and a deploy takes a little longer (`docs/deployment/DOWNTIME-REVIEW.md`,
  recommendation on the `runtime-website` target). Every group runs the same image; only work starts CAD.
- One CPU is shared by the ERP and CAD jobs: a long CAD job can slow the ERP's responses (CAD's workers run niced).
  If that shows in practice, shared-cpu-2x is the next step, within the brief's limit but with its own cost.
- A deploy or restart of the work Machine now takes the ERP and CAD Automation offline together for the same 10 to
  60 s; before, they were separate. AI apps and paired computers retry by themselves.
- The move tool's messages still say "the cad Machine" in places when it acts on the work Machine (wording only).

## 12. Status and what is waiting

Done in pull request (this branch, `claude/cad-in-work-machine`): the supervisor, the entrypoint, the image, the
configuration, the move tool's `--target work`, the CI tests, the deploy workflow's checks and this document. Every
test above passed locally.

Not done, because this session could not reach production:

- Fly: no flyctl or Fly token in the session, the Fly connector's grant has no apps, Machines or volumes scope, the
  network policy refuses `api.machines.dev`, `api.fly.io`, `*.fly.dev` and `bizomat.ai`, and `fly ssh` needs WebSockets,
  which the session's proxy does not carry.
- cados's commit, size and data were read by the owner on 4 Dec 2026 (section 1).
- The move copies every CAD key; by design it runs on the owner's computer, never on a runner.

So the deploy (step 2), the snapshots and the move (steps 4 and 5), the routing pull request (step 6), the production
checks and stopping cados have not happened. The pull request is left open, unmerged: merging it alone would make the
next routine deploy stop at the preflight (the memory change), and deploying it while cados still runs costs the 2 GB
before it saves cados. Merge it when the owner is ready to run steps 1 to 7 together.

### On hold since 4 Dec 2026: no 2 GB on the work Machine's host

kevinjogin/bizomat-site#153 and #152 were merged and deployed on 4 Dec 2026 (runs 72 and 73, with
`allow_machine_change = YES`). proxy and web took the new image; the work Machine's update was refused both times by
Fly before it changed anything: "could not reserve resource for machine: insufficient memory available to fulfill
request on the current host" (its volume pins it to that host). The ERP kept running on the previous image; visitors
saw one failed request in about 150 in run 72 (the router's replacement) and none in run 73.

So that deploys keep working, `fly.website.toml` holds CAD-in-work off (`BIZOMAT_WORK_CAD = "0"`, work 512 MB, the
image without CAD, no 8081 check); CAD Automation stays on cados. To turn it back on:

1. Ask Fly for the memory on the running Machine (the owner's computer; restarts the ERP for a few seconds when it
   succeeds, changes nothing when the host is still full):
   `fly machine update 80e971da556628 -a bizomat --vm-memory 2048 --yes`
2. When it succeeds, merge the pull request that reverts the hold and deploy it (no Machine change is left for the
   preflight, so `allow_machine_change` is not needed); then continue with section 6, step 3.

If the host stays full, the other way is moving the work Machine to another host in syd, which needs a new volume
(a fork of `work_data`) and the owner's approval.

### Moved, 4 Dec 2026

The hold was lifted the same day: the owner gave the work Machine 2 GB on the running Machine
(`fly machine update 80e971da556628 -a bizomat --vm-memory 2048`, which the host then had room for), and
kevinjogin/bizomat-site#155 turned CAD-in-work back on (deploy run 75, no Machine change). The owner's read-only check
then found two faults, both fixed before anything moved (kevinjogin/bizomat-site#156, deploy run 76): the scripts sent
from a Windows checkout had CRLF line endings (bash stopped on cados), and CAD's BIZOMAT sign-in secret
(`BIZOMAT_ID_CLIENT_SECRET`, for "Continue with BIZOMAT", the ERP sync and the scanner) was not carried.

`to-fly.mjs apply --target work`, from the owner's computer: 24 files (12 MB) moved and verified file by file on both
sides (68 accounts, 11 AI app clients with 26 connections, all made with bizomat.ai; 66 computers, 3,150 commands; the
signing key unchanged); `BIZOMAT_ID_CLIENT_SECRET` in `/data/cad/.secrets`; live checks through bizomat.ai passed (CAD
98b984f, the same signing key, accounts, sign-in at `/cad/mcp`, the OAuth resource). cados's Machine is stopped with
auto-start off; it, its volume (`vol_42kxyo7lge96nx04`) and its snapshots are kept for the way back. The ERP was never
stopped or restarted by the move. `UPSTREAM_CAD` and `WORK_CAD_URL` in `fly.website.toml` follow in the same day's pull
request, so no deploy sends bizomat.ai/cad back to the stopped cados.

The route followed in kevinjogin/bizomat-site#157 (deploy run 77, no Machine change): the deploy's public checks
passed (`/cad/healthz` ok with CAD 98b984f, `/cad/mcp` 401, the OAuth resource 200), and the owner's checks after it
found both services running under the supervisor and about 1.1 GB of the 2 GB available at rest.

`cados.kevos.com`, the same day: the owner added its certificate to `bizomat` (`fly certs add cados.kevos.com -a
bizomat`) and pointed its DNS (Cloudflare, DNS only) at `bizomat.fly.dev`'s addresses, with the `_fly-ownership` TXT
record; the certificate was issued and `https://cados.kevos.com/healthz` answers ok, `/mcp` 401. The router already
sent that host to CAD Automation (`infrastructure/proxy/routes.mjs`), so connectors, add-ins and Companions set up with
it work again without changes. cados's snapshot retention was raised to 30 days
(`fly volumes update vol_42kxyo7lge96nx04 -a cados --snapshot-retention 30`).

Still open: deleting cados (irreversible; the owner's decision after the rollback window); moving the integrations set
up with `cados.kevos.com` to `https://bizomat.ai/cad` before that name is retired; deleting the laptop copies of the
data at the end of the rollback window.

## 13. Administration

```
fly ssh console -a bizomat --process-group work -C "bizomat-supervise status"
fly ssh console -a bizomat --process-group work -C "bizomat-supervise restart cad"
fly logs -a bizomat | grep '\[cad\]'
```
