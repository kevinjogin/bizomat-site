# BIZOMAT rollback

> **Fly.io is gone (22 Dec 2026).** Both Fly apps, `bizomat` and `cados`, were deleted; everything runs on Cloudflare
> Workers, deployed with wrangler. This document is kept as a record. The Fly commands,
> workflows and files it names no longer exist (README.md, section 9).

How to go back to the previous deployments at any point of the move to BIZOMAT, product by product. The move is
designed so that rollback is always a DNS change plus, at most, copying back data written after cutover. Nothing old
is deleted, renamed or overwritten.

## 1. What stays untouched during the rollback window

| Product | Old deployment | Its data | State during the move |
| --- | --- | --- | --- |
| Website and Resources | None: the website runs on the Fly app `bizomat` since 6 Nov 2026, and kevos.com is not a separate site any more (owner, 22 Nov 2026: everything is BIZOMAT) | Git (nothing to restore) | kevos.com is answered by a Cloudflare redirect to bizomat.ai until it moves to the `bizomat` app (`BIZOMAT-DEPLOYMENT.md`, section 6, "Domains on 22 Nov 2026") |
| Project Management | Cloudflare Worker `workos-platform-preview`, formerly on `work.kevos.com` (retired, owner 22 Nov 2026: no record on 22 Nov) | D1 `workos-platform-preview-db`, R2 `workos-platform-preview-files` | Read for the export, never written by the migration |
| CAD Automation | Fly app `cados` (one Machine in Amsterdam), host `cados.kevos.com` (DNS-only A record to cados's shared address) | Volume `opensketch_data` at `/data` | Paused (SIGSTOP) while its data is copied, then stopped with autostart off (`bizomat.ps1 move cad`): its volume keeps the data as it was at the move; never destroyed in the window |

**Rollback window:** 30 days after the last product's cutover, or longer if the owner chooses. Only after it ends,
and only with the owner's explicit decision, may the old Workers, the `cados` app, its volume, the D1 database or the
R2 bucket be retired. Retiring them is not part of this project.

## 2. When to roll back

Roll back a product (not the whole platform) when, after its cutover:

- its smoke test fails and the cause is not fixed within 30 minutes
  (`node infrastructure/smoke/smoke.mjs`, live mode: FAIL lines, not the BLOCKED ones that wait for a planned DNS
  change);
- people cannot sign in with their existing passwords;
- the migration report shows a difference that cannot be explained (counts, checksums, missing relationships);
- for CAD Automation: paired computers do not reconnect, or AI apps lose their connection and cannot sign in again;
- for Project Management: files cannot be opened, or realtime board updates stop working.

Fly volume snapshots and the migration archives make it possible to fix forward instead; rollback is the safe
default when in doubt.

## 3. Website (bizomat.ai, kevos.com and www.bizomat.ai)

The website runs on Fly only. No separate KEVOS website is kept or restored (owner, 22 Nov 2026).

| Situation | Rollback |
| --- | --- |
| A bad website release on Fly | Redeploy the previous image: `fly releases -a bizomat --image`, then `fly deploy -a bizomat --image <previous image>`; or run the deploy workflow on the previous commit. |
| kevos.com's move to the `bizomat` app (the approved plan, `BIZOMAT-DEPLOYMENT.md`, section 6) goes wrong | Put the kevos.com and www.kevos.com records back to the values in the cutover log (proxied): Cloudflare's redirect to bizomat.ai answers again. Never bring back a separate KEVOS website. |
| www.bizomat.ai was repointed to the app and Brevo's email links or sending fail | Put the `www` record back to the value in the cutover log, then check Brevo's domain page and "Check an email link" (`docs/email/brevo-invitation-link-troubleshooting.md`). |

Never touch the kevos.com MX, SPF, DKIM or DMARC records during a rollback: email for kevos.com depends on them.
The same holds for bizomat.ai's mail and Brevo records.

## 4. Project Management (work.kevos.com, bizomat.ai/tasks)

_work.kevos.com is retired (owner, 22 Nov 2026), and Project Management has run on Fly at bizomat.ai/tasks since
6 Nov 2026. The steps below go back to the old Worker on that hostname: they would bring work.kevos.com back, so they
are used only with the owner's explicit decision._

### Before data cutover
Nothing to do: work.kevos.com still points at the Cloudflare Worker and its D1 database.

### After data cutover
1. Put the BIZOMAT side in maintenance mode so nothing more is written:
   `fly ssh console -a bizomat -g work -C "touch /data/.bizomat-maintenance"`, then `fly machine restart <work machine id> -a bizomat`.
2. Decide whether data written on BIZOMAT since cutover must be kept (check `updated_at` maxima in the migration
   report against the old D1 data; with 2 users, ask them).
   - **Nothing new was written:** go to step 4.
   - **New data must be kept:** export the BIZOMAT database for D1 with the Project Management tooling
     (`apps/work/scripts/migrate/export-for-d1.mjs`, see `apps/work/docs/migration/`), which writes an SQL file in the
     exact D1 schema. Before importing it, take a D1 backup point: D1 Time Travel keeps 30 days
     (`npx wrangler d1 time-travel info workos-platform-preview-db`, record the bookmark). Import into the old
     database only after checking the file on a copy (`wrangler d1 create`, then `wrangler d1 execute --remote --file`);
     copy new files to R2 with their keys (`wrangler r2 object put workos-platform-preview-files/<key> --file ...`).
     The files to copy are those whose keys are in the database but not in the bucket (the export report lists them).
3. If anything in step 2 goes wrong: `npx wrangler d1 time-travel restore workos-platform-preview-db --bookmark <bookmark>`
   returns the old database to the recorded point.
4. In Cloudflare (zone kevos.com): delete the DNS-only CNAME `work` that points at Fly, then in Workers,
   `workos-platform-preview`, Settings, Domains and Routes, add the custom domain `work.kevos.com` again.
   Cloudflare creates its DNS record and certificate within minutes.
5. Check https://work.kevos.com/api/health and sign in. People's sessions on the old host may still be valid; if
   not, they sign in again with the same password (hashes were never changed).
6. Leave the BIZOMAT work process in maintenance mode, so nobody writes to the BIZOMAT copy while the old one is
   live. If bizomat.ai already points at the BIZOMAT app (`BIZOMAT-DEPLOYMENT.md`, section 6, step 2), its `/tasks`
   reaches that copy and answers 502: tell people to use https://work.kevos.com until the cutover is tried again, or
   roll bizomat.ai back too (section 5).

Hashes stay compatible both ways during the window because the Node runtime keeps PBKDF2-SHA256 at 100,000
iterations, the same as the Worker (`BIZOMAT-SECURITY.md`, F4). Do not raise the iteration count until the window
has passed.

## 5. CAD Automation (bizomat.ai/cad, cados.kevos.com)

Since `bizomat.ps1 move cad` (`infrastructure/migrate/cad/README.md`), bizomat.ai/cad is the cad group of `bizomat`
in Sydney: the router's `UPSTREAM_CAD` points at it, and `cados` is stopped with autostart off. No DNS record changed
for the move: going back is a change of the router and a start of `cados`.

### During the move
Automatic: if any step of `move cad` fails before its end, it sends the router back to `cados`, resumes it, puts the
cad Machine in maintenance and removes the copies from both Machines.

### After the move
1. On the laptop: `.\bizomat.ps1 back cad` (`-DryRun` first shows where things are). It starts `cados` again with
   autostart on (its data as it was at the move), sends bizomat.ai/cad back to it (`fly machine update` of the router's
   Machine, no build), puts the cad Machine in maintenance (it keeps its copy) and runs the live checks: the CAD server
   answers, the same signing key at `/cad/v2/keys`, setup closed, OAuth metadata.
2. If the route was made permanent on GitHub (`UPSTREAM_CAD` on the cad group in `fly.website.toml`), revert that
   change before the next `deploy website` (it refuses while the router and the file disagree).
3. What changed in the cad group since the move stays on its volume and is not carried back: new sign-ins, AI apps
   whose sign-in was renewed there (connect them again), computers paired since. To keep it instead, export it from
   the cad Machine (`export.sh /data/cad`, `verify.sh --archive`) and import it on `cados` in place of `/data` after
   moving the old folder aside (never delete it); both run the same CAD Automation code.
4. If `cados.kevos.com` was moved to `bizomat` (optional step of the move), put its record back to cados's address and
   its certificate back on `cados` (`fly certs add cados.kevos.com -a cados`).
5. Ask one person to check that their Companion shows "Connected" and that `sw_status` answers from their AI app.

### After retirement
None: `retire cados` (public addresses released) and `delete cados` (the app and its volume deleted) cannot be undone,
which is why each needs the owner's go-ahead and a typed phrase. After them, the cad volume's daily snapshots and
`/data/backups` on it are the copies left.

## 6. The platform as a whole

| Change | How to undo it |
| --- | --- |
| A bad deploy of the `bizomat` app | `fly deploy --image <previous image>`; volumes are untouched by deploys |
| Corrupted data on a volume | Restore the latest good snapshot (`fly volumes snapshots list <volume id>`, `fly volumes create <name> --snapshot-id <id> -r syd`, then move the Machine to the new volume), or restore the migration archive kept under `/data/backups/` with `infrastructure/migrate/restore.sh` |
| A secret set wrongly | `fly secrets set` / `fly secrets unset`; for volume-held secrets, edit `/data/<role>/.secrets/<NAME>` as root and restart the Machine |
| The proxy routes a host or path wrongly | Redeploy the previous image; the routing table is in `infrastructure/proxy/routes.mjs` and covered by its tests |
| DNS record changed by mistake | Each DNS step in `BIZOMAT-DEPLOYMENT.md` records the old value before it is changed; put the old value back |

## 7. Rollback log

For every rollback, record in `docs/BIZOMAT-PROJECT-STATUS.md`: date and time, product, trigger, steps taken, data
copied back (counts only, never contents), who approved it, and the follow-up needed before the next attempt.
