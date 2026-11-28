# KEVOS ERP: Fly.io to Cloudflare, Phases A and B

_29 Nov 2026. Owner's decision: a new, independent Worker `kevos-erp` with its own D1 `kevos-erp-db`, R2
`kevos-erp-files`, KV `kevos-erp-cache` and its own realtime Durable Object namespace; preview at
`https://kevos-erp.kevinjogincom.workers.dev/systems/`, final address `https://bizomat.ai/systems/`. Phases A and B
were read only on production: nothing on Fly, Cloudflare or DNS was created, changed or deployed. This document holds
no secret values and no account identifiers (the repository is public)._

| Phase | State |
| --- | --- |
| A Inventory | Done (below) |
| B Encrypted backup, restore test, mapping, cost, password and key design | Done (below); waiting for the owner's approval |
| C Cloudflare resources, code, staging import | Not started: needs approval |
| D Cutover to bizomat.ai/systems/ | Not started: needs approval, DNS by the owner |
| E Fly retirement | Not before 30 days after cutover, and only with the owner's approval |

## 1. What moves (Phase A)

Fly app `bizomat` (syd), three Machines: proxy (shared-cpu-1x 256 MB), web and work (shared-cpu-1x 512 MB each). The
volume `work_data` (3 GB, 71 MB used) is on work only. No separate database service exists. `cados` (CAD Automation,
ams) is a separate app and is not part of this migration.

| On the volume (/data) | Size | Goes to |
| --- | --- | --- |
| `work/db.sqlite` (+ WAL) | 13.3 MB + 4.2 MB | D1 `kevos-erp-db` |
| `work/runtime.sqlite`: `r2_objects` (the file index) | 20 KB | R2 object metadata |
| `work/runtime.sqlite`: `kv_entries` | | KV `kevos-erp-cache` |
| `work/files/` (7 objects) | 156 KB | R2 `kevos-erp-files`, same keys |
| `work/settings.key` | 32 bytes | Worker secret `SETTINGS_ENCRYPTION_KEY` |
| `work/pre-migration-backups/`, `/data/backups`, `/data/incoming` | 55 MB | archive only (in the backup) |

The database at backup time: 424 tables (177 empty), 17,358 rows, 1,256 indexes, 84 triggers (none on INSERT), 1,412
foreign keys, 49 migrations (last 0049_marketplace_pilot), integrity ok, no foreign key violations. Its widest table
has 46 columns. It was written for D1 from the start (`d1_migrations`), and CI runs the Worker's tests on D1.

## 2. Backup and restore test (Phase B)

Kept off the repository, at `D:\BIZOMAT-BACKUPS\KEVOS-ERP-MIGRATION` (`README.md` and `RESTORE-TEST.md` there): one
OpenPGP file, AES-256 with an integrity check, holding the transaction-consistent snapshots (`VACUUM INTO` over a
read-only connection), the raw database, WAL and shm files, the file store, `settings.key`, the pre-migration copies and
earlier backups, the schema, row counts, a SHA-256 manifest, the deployed commit's source, the Fly configuration and the
secret names. The passphrase is kept apart from the backup.

The restore test ran from the encrypted file into an empty folder with the deployed code's own verifier: every
checksum matched, "Data directory OK" (schema equal to the 49 migrations), 424 row counts equal, 7 of 7 files matched by
SHA-256, the raw WAL replayed, the 5 pre-migration copies opened, and `settings.key` decrypted all 3 values encrypted
with it (2 in `system_kv`, 1 two-factor secret).

Found while testing: on a Windows checkout with `core.autocrlf=true` the migrations have CRLF line endings, and the
verifier and the import tool then report every table as different. Run both from LF files
(`git -c core.autocrlf=false archive`).

## 3. Mapping

| Fly | Cloudflare (Worker `kevos-erp`) |
| --- | --- |
| work: the Node server (Hono app shared with the Worker build) | the Worker build of `apps/work` (`src/worker/index.ts`), env `kevos-erp` in `wrangler.jsonc` |
| work: `db.sqlite` | D1 `kevos-erp-db`, binding `DB` |
| work: `files/` and its index | R2 `kevos-erp-files`, binding `FILES` |
| work: runtime KV | KV `kevos-erp-cache`, binding `CACHE` |
| work: WebSockets (`ws`, BoardHub) | Durable Object class `BoardRoom` in `kevos-erp` (a new namespace of its own; hibernating WebSockets) |
| work: the quarter-hour scheduler | Cron Trigger `*/15 * * * *`, the same `scheduled()` handler and steps (automations, Marketplace, survey retention, retries, due-date notices, CRM, Finance, ERP and WHS reminders, registry repair, verification, compliance, exports, deletion). Job state, idempotency keys and history are rows in D1 and move with it. No Queues |
| work: scrypt password hasher | a Worker scrypt hasher (section 5) |
| work: `settings.key` | secret `SETTINGS_ENCRYPTION_KEY` (section 6) |
| work: `CAD_URL = http://cados.internal:8080` | `CAD_URL = https://cados.fly.dev` (ES256 assertions unchanged); not set in staging (section 7) |
| proxy, web | unchanged on Fly for now (the owner's instruction: the root website and other routes do not change) |

CAD Automation reaches the ERP at `https://bizomat.ai/company` (BIZOMAT sign-in, JWKS, `cad-sync`), never over the
private network, so it follows the cutover without any change to `cados`.

### Routes at bizomat.ai after cutover

Zone routes on bizomat.ai send these paths to `kevos-erp`; every other path stays with the Fly proxy. Zone routes act
only once the bizomat.ai record is Proxied (the owner's DNS change, Phase D).

| Path | After cutover |
| --- | --- |
| `/systems/*` | the ERP (a new mount, with the suite's tools under it: `/systems/tasks`, `/systems/crm`, `/systems/finance`, `/systems/company`) |
| `/erp/*`, `/system/*` | pages answer 301 to the same path under `/systems/`; `/erp/api/*` keeps answering (the public Marketplace and Intelligence pages call it from the browser; open tabs) |
| `/tasks/*`, `/crm/*`, `/finance/*`, `/company/*` | pages answer 301 under `/systems/`; APIs, files, `/finance/view/`, OAuth and webhook callbacks, and `/company/api/id/*` (CAD sign-in, JWKS, `cad-sync`) keep answering at their addresses |
| the public catalogue now at `/systems/` | moves to a new address (proposed `/software/`), with `/systems/<id>/` and `/systems/<id>/guide/` answering 301 there. Fragment links (`/systems/#erp`, `#engineering-full`) never reach a server: the ERP's signed-out page at `/systems/` sends a known catalogue fragment to the same fragment at the new address. The navigation's Systems menu, `/learn/`'s trail and the sitemap follow |

The session cookie is `__Host-` with `Path=/`, and sessions are rows in D1, so people stay signed in across the move.
Before switching, the Fly work Machine goes into maintenance (`/data/.bizomat-maintenance`) for the final copy, so
nothing is written on both sides; it stays there, unchanged, as the way back.

## 4. Cost (Workers Paid, US$5 a month already paid)

Usage of the whole account over the 28 days to 28 Nov 2026: about 177,000 Worker requests (included: 10 million a
month), D1 about 180,000 rows read and 7,300 written (included: 25 billion and 50 million), R2 a few hundred operations
and under 1 MB stored (free: 10 GB).

| ERP on Cloudflare, estimated per month | Included in Paid | Extra |
| --- | --- | --- |
| Requests: under 300,000 (23 users, 2,880 cron runs, the public pages' API calls) | 10 million | US$0 |
| CPU: about 5 ms a request (p50 of the earlier preview), about 1 s per scrypt sign-in | 30 million ms | US$0 |
| D1: 13 MB stored, well under a million rows read | 5 GB, 25 billion | US$0 |
| R2: 156 KB, a few thousand operations | 10 GB, 1 million and 10 million | US$0 |
| Durable Objects: one per open board, hibernating | 1 million requests, 400,000 GB-s | US$0 |
| KV, Cron Triggers, Static Assets | included | US$0 |

**ERP total: US$0 beyond the US$5.** The one item on the account that can go beyond its allowance is KEVOS CAD's
container (`kevos-cad-staging`, not ERP): it used about 37 GiB-hours of memory in its first day and a half against 25
included a month. If it ran like that all month it would cost roughly US$6 to US$7 a month for memory (estimated from
the analytics; the unit of the memory figure is assumed to be byte-seconds). Billing alerts: Cloudflare offers usage
notifications (Notifications, "Usage Based Billing"); setting them needs the owner's dashboard. Workers Paid has no hard
spending cap.

## 5. Passwords

14 of 23 accounts hold scrypt hashes (`scrypt$15$8$3$salt$hash`: N = 2^15, r = 8, p = 3, 32 MiB a hash); 9 hold PBKDF2
(100,000 iterations), which Workers verify today. Design:

- A Worker `StrongHasher` (`apps/work/src/worker/auth/`) built on `@noble/hashes` scrypt (audited, maintained, pure
  JavaScript), registered by the Worker's entry as the Node runtime registers `node:crypto`'s. Same format, same NFKC
  normalisation, constant-time comparison, the same parameter bounds.
- Checked on 29 Nov 2026: `@noble/hashes` 2.4.0 gives byte-identical keys to `node:crypto` for these parameters
  (6 of 6, including non-ASCII passwords), in 0.5 to 1.1 s of CPU.
- Memory: one hash at a time per isolate (a small queue), because 32 MiB each against the isolate's 128 MB; sign-in
  rate limits stay as they are.
- No hash is changed by the move. As on Node, a PBKDF2 hash becomes scrypt at its owner's next sign-in.
- Tests: known-answer vectors made by the production Node hasher, verified by the Worker hasher in the Workers test
  runtime; every one of the 23 imported hashes parsed and rejected for a wrong password on staging; and real sign-ins
  for the accounts whose owners can sign in to staging. The other accounts' passwords are not known to anyone but
  their owners, so their sign-in is proven by the hash checks, not by signing in.

## 6. The settings key

- The value comes from the encrypted backup, never from production again: decrypted into a pipe straight into
  `wrangler secret put SETTINGS_ENCRYPTION_KEY` for `kevos-erp`, never printed, logged or written to another file.
  Never regenerated.
- It encrypts the two-factor secrets (`user_mfa.secret_enc`), CAD Automation's ES256 signing key
  (`system_kv.cad_signing_key`) and the email settings (`system_kv.email_settings`).
- Proof before success, all without showing a secret: the staging Worker's `/company/api/id/jwks` publishes the same key
  id as production's (the signing key decrypted); the console shows the saved email settings rather than asking for them
  again; the platform admin signs in with their authenticator code.

## 7. Staging safety

Staging uses the imported copy with the real key, so it would act on real people unless limited:

- email: `EMAIL_SANDBOX` on (nothing leaves; the outbox records it);
- `CAD_URL` unset: with the same signing key, staging's assertions would be accepted by production CAD Automation;
- outbound webhooks of workspaces: checked and held before the first cron run;
- billing locked (`BIZOMAT_BILLING_LOCK = "true"`), no Stripe secrets;
- `CANONICAL_URL` and `APP_URL` on the workers.dev address, `ALLOW_SIGNUP` as production.

The CAD integration is tested on its own, once, with the owner present: one signed read-only request to
`https://cados.fly.dev`, then `CAD_URL` is unset again until cutover.

## 8. Risks and open questions

1. The website (proxy and web) stays on Fly, so Fly cannot be retired after this migration alone: retiring it needs
   the website moved too (the Worker `bizomat` code exists) or kept on a smaller Fly footprint. The owner decides.
2. Proxying the bizomat.ai record puts all of bizomat.ai behind Cloudflare: SSL mode Full (strict), and the Fly
   certificate's renewal through the proxy, are checked before the switch.
3. Branding: the owner asked for KEVOS ERP, consistent with KEVOS CAD, while `CLAUDE.md` names BIZOMAT the active
   brand and KEVOS the former name. The scope of the rename (the ERP only, or the platform) is confirmed before any
   page changes, and `CLAUDE.md` is updated with it.
4. The catalogue's new address (`/software/` proposed) is the owner's choice.
5. Writes made on Cloudflare after cutover are not copied back to Fly; the way back within 30 days loses them unless a
   reverse copy is built (`to-fly.mjs` exists for D1 to Fly and would be rehearsed).
6. The preview's R2 bucket `workos-platform-preview-files` was deleted within the last 28 days (R2 analytics show a
   DeleteBucket); the preview is otherwise unchanged and is not touched.
7. Fly keeps volume snapshots 5 days, not the 30 `fly.website.toml` asks for.
