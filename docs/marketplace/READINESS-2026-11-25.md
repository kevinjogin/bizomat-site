# BIZOMAT Marketplace and Intelligence: production readiness review

The owner's brief "BIZOMAT Marketplace, Phase 5 Production Readiness" (25 Nov 2026). Scope: the Marketplace
(`docs/marketplace/README.md`) and Intelligence (`docs/intelligence/README.md`), built on the branch
`claude/quirky-goodall-nqixk3` of kevinjogin/bizomat-site from `main` at `18fbfb2`. No new infrastructure was introduced:
no Fly app, Machine, volume, database service, secret or outside service. **Not deployed** (section 7).

## 1. Verdict

- **Ready to deploy with every new flag off.** With the flags off, nothing new answers except the public pages, which say
  the Marketplace "opens to the public soon", and the status endpoints. The migrations are additive and tested both ways.
- **Not ready to switch the flags on** until the open items in section 6 marked "before switch-on" are done: chiefly the
  privacy policy and Marketplace terms, which are legal pages the owner must request and have reviewed, and
  `evidence_scanning`, without which no Marketplace document can be opened.
- No unresolved critical or high-severity security issue was found in the new code. No cross-tenant access failure was
  found. No public route reaches a private document.

## 2. Security review

| Area | What was checked | Result | Evidence |
| --- | --- | --- | --- |
| Authentication | Every Marketplace, RFQ and survey route sits behind `requireAuth` (session, CSRF token and Origin on writes); browser sessions only; API tokens refused | Pass | `test/marketplace.test.ts` (a company-scoped token gets 403) |
| Authorisation | Company roles per action; registered companies only; outsiders 404; staff permissions per role for every sensitive action | Pass | `marketplace.test.ts` "company roles and ownership"; `marketplace-console.test.ts` "least privilege" (7 roles x 24 actions) |
| Cross-organisation access | Another company's record ids under one's own company; another company's address; another supplier's quotations, threads, files; an uninvited supplier | Pass: all 404, nothing changed | `marketplace.test.ts` "keeps another business's records out of reach"; `marketplace-rfq.test.ts` "keeps each supplier out of..." |
| Private documents | Not public; not opened before ClamAV scans them clean; five-minute, single-use, person-bound links; refused attempts logged; `Cache-Control: private, no-store`, `nosniff`, attachment | Pass | `marketplace.test.ts` "what the public sees"; `marketplace-rfq.test.ts`; `test-node/marketplace-migration.test.ts` (the public SQL reads only published tables) |
| RFQ confidentiality | Suppliers see only their own thread, quotations and the documents meant for them; addenda never name who asked; support sees no prices | Pass | `marketplace-rfq.test.ts` |
| Verification records | Never changed (database guard); revoked with a reason; expired documents stop supporting checks and leave the public profile | Pass | `marketplace.test.ts` "documents and their expiry" |
| Admin privilege escalation | Console 404 for non-staff; roles granted only by a Super Admin, with password and code, never to oneself, named accounts only; grants never changed; conflict of interest refused | Pass | `marketplace-console.test.ts` "staff roles" |
| File upload validation | PDF, PNG, JPEG by content; 10 MB; executable disguised as PDF refused; 11 MB refused | Pass | `marketplace-rfq.test.ts`; `marketplace.test.ts` |
| Malware scanning | Reuses the ClamAV queue (`company/scan.ts`, scanner on CAD Automation's Machine) by storing documents as `company_evidence` with their own purpose; nobody opens a pending, failed or infected one | Pass. While `evidence_scanning` is off nothing is scanned, so nothing can be opened | `marketplace.test.ts` (409 before the scan) |
| SQL injection | Every value bound; dynamic SQL only joins fixed fragments; `LIKE` wildcards escaped | Pass | Code review of every template; `marketplace.test.ts` (`%%%` matches nothing) |
| XSS | ERP screens render text through React; website pages build the DOM with `textContent` (no `innerHTML`); supplier websites linked only when `https://`, emails validated | Pass | `tests/marketplace-pages.test.ts` |
| CSRF | Unchanged platform rule on unsafe methods; public routes are GET only | Pass | Existing `test/security.test.ts` |
| Rate limiting | Public reads 120 a minute per address; registration, uploads, links, RFQs, questions, quotations, reports and responses limited per person or company; 20 RFQs a day per company | Pass | Code review |
| Session handling | The platform's sessions; staff console needs two-factor proof per session; sensitive actions need a re-authentication within 10 minutes | Pass | `marketplace-console.test.ts`; `intelligence.test.ts` (identified responses) |
| Secret management | No new secret, key or environment variable | Pass | `git diff` |
| Audit log integrity | `mkt_events`, `mkt_file_access`, `intel_consents` append only; `mkt_checks`, `mkt_quotes`, `mkt_staff_roles` never changed (database guards, on D1's SQLite and `node:sqlite`) | Pass | `test-node/marketplace-migration.test.ts`; `marketplace.test.ts` |
| Sensitive data in application logs | The new code logs nothing; errors go through the platform's handler (no request bodies) | Pass | `grep console.` |

Low-severity notes (accepted for the pilot, listed in section 6): the profile page is addressed by a query string; the
public profile shows the ABN from the company's registration (ABNs are public on the ABR); supplier-entered public email
and phone are optional and labelled as public.

## 3. Privacy review

| Area | Finding |
| --- | --- |
| Privacy policy accuracy | **Open, before switch-on.** `/privacy/` does not yet describe Marketplace profiles, RFQs and their documents, staff checks, complaints, surveys, consent and withdrawal, or research publications. Legal pages change only on the owner's request and need a legal review (`CLAUDE.md`, change control). |
| Consent records | Every survey consent given or withdrawn, by kind (participation, marketing), version and time, in an append-only register; consent text versioned; answers need the current version. |
| Data collection and retention | Each survey question states why it is needed; each survey states its use and retention. Marketplace profiles hold business data the business chose to publish. **Open:** no automatic deletion when a survey's stated retention ends (a staff task today). |
| Account access and correction | Businesses see and correct their own profile, documents and RFQs; checks and decisions are shown to them (without staff notes). The company export (`compliance/export.ts`) includes every `mkt_` table with `company_id`. **Open:** a supplier's own quotations are stored under the buyer's request and are not in the supplier's export. |
| Consent withdrawal | Deletes the answers at once; keeps only the record that consent was given and withdrawn; published results are not recalculated, and the participant is told. |
| Survey response access | Identified responses only for Research Approvers with a fresh re-authentication; every opening and export recorded; de-identified exports carry no names, emails, companies or free text. |
| Research publication controls | Five gates with dual review; the database refuses a published publication without an approver or methodology; small groups suppressed. |
| Third parties and overseas processing | Unchanged: email through Brevo (an overseas provider) only while `marketplace_email` is on; documents scanned on BIZOMAT's own CAD Automation Machine in Amsterdam (the existing arrangement for verification documents). The privacy policy must name both for Marketplace data. |
| Future ERP benchmarking | Not built. Intelligence reads no ERP, Finance, CRM, Maintenance or WHS table (a test reads the code). Benchmarking needs its own opt-in and an approved data handling design. |

## 4. Reliability review

| Area | Result |
| --- | --- |
| Migration safety | 0045 to 0048 are additive (new `mkt_` and `intel_` objects and one column on `company_evidence`); every earlier table unchanged; each has a reverse script; applied, reversed to the 0044 schema with rows kept, and applied again on `node:sqlite` (`test-node/marketplace-migration.test.ts`); the workerd suite applies them on D1's SQLite. The server takes its own `VACUUM INTO` copy before applying them. |
| Backup availability | Unchanged: daily Fly snapshots of `work_data` kept 30 days, a snapshot before each deploy, the pre-migration copy (newest five). |
| Restore test | **Rehearsed locally and automated**: `test-node/marketplace-restore.test.ts` backs up a running server's data folder with `scripts/migrate/backup-data-dir.mjs`, restores it into an empty folder, checks it with `verify-data-dir.mjs` (clean), starts a new server on it, and finds the supplier, its locations, its document (byte for byte, through a new link), its RFQ and history. **Not done on production** (a restore test there needs a scratch volume or Machine: the owner's decision). Note: `verify-data-dir.mjs` does not yet track `company_evidence.file_key` (true before this work), so it does not check the document objects; the rehearsal checked them itself. |
| Notification failure handling | Each attempt recorded (delivered, queued, skipped, failed, with why); a failure never undoes the action; failures on the dashboard and in the console (`marketplace-rfq.test.ts` "notifications"). |
| Application error handling | Every refusal is an `HttpError` with a code; validation answers 400 with the problems; database guards answer as errors, never partial writes (batches are transactions). |
| Monitoring and alerts | No new monitoring. The existing `/api/health`, the platform's daily 5xx and 4xx counters and the console's notification failures apply. **Open:** no alert on Marketplace-specific errors. |
| File storage access | The existing file store; keys never from user input (`evidence/<company>/<id>`). |
| Search performance | Measured on `node:sqlite` with 5,000 approved suppliers and 20,000 listings (this build container, faster than a shared CPU): 9 to 32 ms per search, worst 32 ms (category with sub-categories). Public reads are rate limited and cached 60 seconds by browsers. |
| Database query performance | Indexes on every lookup the routes make (company, status, expiry, category, time); the dashboard is 19 counting queries, for staff only. |

## 5. Production acceptance

| Condition | State |
| --- | --- |
| All relevant automated tests pass | See section 8 |
| Production build passes | See section 8 |
| No unresolved critical or high-severity security issues | None found in the new code |
| No cross-tenant access failures | None found (tested) |
| No public access to private RFQ documents | None (tested; no public route reads them) |
| Backup and restore test documented | Local rehearsal automated and documented; production restore test not done (owner) |
| Rollback process documented | Section 7 |
| Flags disable Marketplace and Intelligence without affecting core BIZOMAT | Yes: every route answers 404 or "not open" with its flag off (tested); the full existing suites pass with them off |
| Existing ERP and CAD functionality passes regression checks | ERP: the full work-app suites (section 8). CAD Automation: `apps/cad` is untouched (`node scripts/sync-cad.mjs check`); its own suites run in CI |

## 6. Open items

| # | Item | When |
| --- | --- | --- |
| 1 | Privacy policy: Marketplace, RFQs, documents, checks, complaints, surveys, consent, publications, Brevo and the scanner's location | Before switch-on (owner's request, legal review) |
| 2 | Marketplace terms of use: transactions between the parties, no warranty of listings or checks, acceptable use, moderation | Before switch-on (owner, legal review) |
| 3 | Switch `evidence_scanning` on (the scanner is deployed on `cados`) | Before suppliers upload documents |
| 4 | Email: decide whether `marketplace_email` is used, and the daily limit (250 by default) | Before RFQs at volume |
| 5 | A production restore test on a scratch volume | Owner's decision |
| 6 | Alerting on Marketplace errors; a load check of the public search on the work Machine | Before the public directory is opened widely |
| 7 | Survey retention: delete answers when the stated retention ends | Before the first survey closes |
| 8 | A supplier's own quotations in its company export | Next release |
| 9 | `verify-data-dir.mjs` to track `company_evidence.file_key` and the ERP's file columns (pre-existing) | Next release |
| 10 | Knowledge Centre guides for the Marketplace and surveys | Before switch-on |
| 11 | Indexable supplier pages, logos and images; ERP links (supplier master, CRM lead, ERP RFQ); CAD drawing formats | Later phases |

## 7. Deployment and rollback

The deployment is the existing one, unchanged: merge to `main` through a pull request, then run "BIZOMAT deploy
(bizomat)" by hand with `confirm` = `DEPLOY` (`.github/workflows/bizomat-deploy.yml`). It snapshots `work_data`, builds the
image, deploys proxy, web and work (no Machine added, removed or resized: the preflight), and the work server applies 0045
to 0048 at start after its own copy. Then:

1. Check the public pages: `/marketplace/`, `/marketplace/suppliers/`, `/marketplace/supplier/`, `/intelligence/`,
   `/intelligence/publication/` (each says it is not open yet) and the navigation (Home, Systems, Marketplace, Resources,
   About, Contact); `/erp/api/marketplace-public/status` answers `{"open":false}`.
2. Run the usual production checks (`CLAUDE.md`, "After any production change") and the smoke test.
3. To test the signed-in buyer, supplier, admin and document workflows on production, a platform admin switches
   `marketplace_enabled`, `marketplace_rfq` and `evidence_scanning` on **for one company** (the owner's), with a reason,
   in the Admin Control Centre, and back off afterwards. The owner decides this.

Rollback, in order: switch the flags off (immediate); redeploy the previous image (the new tables stay and the old code
ignores them); only then, after an export, run `apps/work/migrations-reverse/0048` to `0045` in that order (each says what
is lost); the pre-migration copy is the last resort.

## 8. Test and build results

Runs of 25 Nov 2026 on the branch, in the build container (Node 22.23.5):

| Suite | Command | Result |
| --- | --- | --- |
| Website: type check | `astro check` | 0 errors |
| Website: tests | `npm test` | 1,592 of 1,592 pass (including `tests/marketplace-pages.test.ts`, the updated `navigation` and `homepage` tests, and `ui-tokens`, which checks the generated UI overrides are current) |
| Website: build and page gate | `npm run build` (in `npm run verify`) | 4,633 pages built and verified (metadata, one H1, links, images, JSON-LD); CSP hashes written |
| Work app: lint and type checks | `npm run lint`, `npm run typecheck` | Pass |
| Work app on workerd (D1) | `npm test` | 91 files, 882 of 882 pass |
| Work app on Node | `npm run test:node` | 127 files, 1,083 of 1,083 pass (after the fix below) |
| Work app: build | `npm run build` (client, Worker, Node server) | Pass |
| CAD Automation copy | `node scripts/sync-cad.mjs check` | `apps/cad` is CADOS 8950424 exactly (unchanged) |
| Visual check | Playwright, the built app and the built website behind a local proxy, example data through the API | 10 screens at 1,440 and 390 px: no horizontal overflow, no console errors. Fixed from it: the public pages' buttons now use the website's Button component |

The first Node run found 2 failures in the existing `test-node/whs-registers.test.ts`: it applied every migration and
expected only 0044's changes, which held only while 0044 was the newest. It now applies migrations up to and including
0044 (its intent); all 9 of its tests pass.

New tests: `test/marketplace.test.ts` (11), `test/marketplace-rfq.test.ts` (6), `test/marketplace-console.test.ts` (6),
`test/intelligence.test.ts` (6), `test-node/marketplace-migration.test.ts` (7), `test-node/marketplace-restore.test.ts`
(1), `tests/marketplace-pages.test.ts` (3).
