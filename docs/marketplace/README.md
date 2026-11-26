# BIZOMAT Marketplace

The owner's briefs "BIZOMAT Marketplace, Phase 1 Foundation", "Phase 2 RFQ and Quotation Workflow", "Phase 4
Administration and Operational Controls" and "Phase 5 Production Readiness" (25 Nov 2026), built on the Phase 0 audit
(`AUDIT-2026-11-25.md`). Intelligence (Phase 3) has its own document: `docs/intelligence/README.md`. The readiness review
is `READINESS-2026-11-25.md`.

**Everything here is behind flags that ship off.** Nothing answers to businesses or the public until a platform admin
switches the flags on in the Admin Control Centre (`/erp/admin/controls`), with the owner's approval.

## What it is

- A free directory of industrial suppliers, and free requests for quotation between businesses.
- **No payments.** BIZOMAT takes no payment, holds no funds, charges no commission and is not a party to any contract.
  Buyers and suppliers negotiate, contract, invoice and pay each other directly. Every screen that matters says so. No
  Stripe checkout, no settlement, no subscription: the billing gate never applies to `/api/marketplace`
  (`apps/work/src/worker/billing/entitlements.ts`, `registeredCompanyOf`), and nothing in the Marketplace reads or writes
  billing tables.
- **Three things kept apart** (`apps/work/src/shared/marketplace.ts`):
  - business identity checks: BIZOMAT checked who the business is (ABN on the register, name, address, contact,
    registration document);
  - documents sighted: BIZOMAT saw a certificate, licence or insurance document issued by someone else, and recorded its
    issuer and expiry. Not a certification by BIZOMAT;
  - quality: BIZOMAT does not assess the quality of any supplier's products, services or work.

## Switches (`apps/work/src/worker/platform/flags.ts`)

| Flag | Scopes | What it opens |
| --- | --- | --- |
| `marketplace_enabled` | everyone, stage, country, company | A registered company's Marketplace module: supplier registration, profile, documents, submission |
| `marketplace_rfq` | everyone, stage, country, company | Requests for quotation (needs `marketplace_enabled` for the company) |
| `marketplace_email` | everyone, stage, company | Email copies of Marketplace notifications (in-app alerts are always made) |
| `marketplace_public` | everyone | The public search and profiles at `bizomat.ai/marketplace/` |
| `intelligence_enabled`, `intelligence_public` | everyone | Surveys for signed-in people; public publications (`docs/intelligence/README.md`) |

Malware scanning of documents is the existing `evidence_scanning` flag (off). While it is off, no Marketplace document
can be opened by anyone (the rule of `company/scan.ts`, unchanged): staff record identity checks from the register,
and document checks wait for the scanner.

A pilot: switch `marketplace_enabled` and `marketplace_rfq` on for one company (company scope), `evidence_scanning` on,
keep `marketplace_public` off and use the signed-in directory; then switch the public search on.

## Where it is

| Who | Where | Code |
| --- | --- | --- |
| A company's people | `/erp/c/<company>/marketplace` (the module rail's Marketplace): overview, profile, products and services, documents and checks, requests sent, requests received, history | `apps/work/src/client/system/marketplace/MarketplaceArea.tsx`, `Rfqs.tsx` |
| BIZOMAT staff | `/erp/mkt-admin` (the rail shows "Marketplace console" only to staff) | `StaffConsole.tsx`, `Research.tsx` |
| Signed-in people | `/erp/surveys` | `Surveys.tsx` |
| Everyone | `bizomat.ai/marketplace/`, `/marketplace/suppliers/`, `/marketplace/supplier/?s=<slug>`, `/intelligence/`, `/intelligence/publication/?p=<slug>` (the website's navigation: Marketplace, a separate item after Resources) | `src/pages/marketplace/`, `src/pages/intelligence/` |

The public pages are static website pages that read the ERP's public API at `/erp/api/marketplace-public/*` and
`/erp/api/intelligence-public/*` (same origin, so the website's CSP `connect-src 'self'` allows it). No new path, proxy
route or app was added. A supplier's profile page is addressed by a query string, so search engines see one profile page,
not one per supplier: indexable profile pages need server-rendered pages (a later phase).

## API (`apps/work/src/worker/marketplace`)

- `/api/marketplace/c/:company/...` (signed in, **browser sessions only**: API tokens get 403): `supplier.ts` (register,
  profile, locations, capabilities, listings, evidence, submit, withdraw, events, directory), `rfq.ts` (RFQs and
  invitations). The company in the address is the party acting; `contextOfPath` maps it to the company, so the platform's
  gates apply.
- `/api/marketplace/files/:token`: a document, once, for the person a five-minute link was made for (`files.ts`).
- `/api/marketplace/reports`: complaints from signed-in people (`reports.ts`).
- `/api/marketplace-public/*`: status, categories, suppliers, supplier (`public.ts`), rate limited per address (120 a
  minute), `Cache-Control: public, max-age=60`.
- `/api/mkt-admin/*`: the staff console (`console.ts`, `staff.ts`).

## Who may do what

In a company (`util.ts` `requireSupplier`; the company role, `company/access.ts`):

| Company role | Supplier profile | Documents | Submit, withdraw, register | RFQs (send or answer) |
| --- | --- | --- | --- | --- |
| Owner, administrator | Edit | Upload, open, withdraw | Yes | Yes |
| Manager | Edit | No | No | Yes |
| Employee, read-only | Read | No | No | Read |

Only registered companies take part (the company area's `co_companies`); a person's own company and the example company
do not. Someone outside the company gets 404.

BIZOMAT staff (`staff.ts`, least privilege; Super Admin is a platform admin and holds every permission):

| Role | Can |
| --- | --- |
| Marketplace Admin | Review, approve, reject, suspend and reinstate suppliers; record checks; open documents; moderate listings; categories; release or reject held RFQs; open RFQ documents with a reason; complaints; notifications; access log; audit search |
| Verification Reviewer | View suppliers; open their documents; record and revoke checks. Not decide |
| Support Officer | View suppliers and RFQs (no prices); open an RFQ document with a recorded reason; handle complaints; notifications; access log |
| Research Editor, Research Approver | Intelligence (`docs/intelligence/README.md`) |
| Read-only Auditor | Read the dashboard, suppliers, RFQs, complaints, notifications, access log, research, consent register and audit log. Opens no document and no identified response |

Controls: named accounts only (a grant names one person, by email of an active account); nobody grants a role to
themselves; granting needs the password and a code within 10 minutes; every console request needs two-factor sign-in
(enrolled and proved in the session, the platform's own `user_mfa`); a staff member who works in a business never
decides about it (`CONFLICT_OF_INTEREST`); grants are revoked with a reason and never changed (a database guard).
`test/marketplace-console.test.ts` checks every role against every sensitive action.

## Suppliers (Phase 1)

1. An owner or administrator registers the company (`confirm: true`: they may act for it and its details are accurate).
   A unique public address (slug) is made from the name.
2. They build the profile, locations (the street address is private; the public sees suburb, state, postcode, country),
   capabilities by category (standards are declared by the business) and listings, and upload documents.
3. They submit. Submission needs a 20-character summary, a main category, a location and a capability.
4. Staff record checks and approve (at least one passed identity check, no conflict of interest) or do not approve, with
   a reason the business sees. Approval writes **the approved snapshot** (`mkt_published`): the public sees exactly that.
5. Later edits stay private (`changes_pending`) until the business submits them and staff approve them (a new snapshot
   version). Rejected changes leave the listed profile as it was.
6. Staff suspend (hidden at once, nothing can be changed) and reinstate (listed again as last approved). The business can
   withdraw itself.

Listings are free and are not reviewed one by one: a published listing is public while its supplier is listed. Staff
remove one with a reason, which stops it from being published again until staff restore it. Listings carry no prices.

Documents (`mkt_evidence`) reuse the company's private evidence store (`company_evidence`, purpose `marketplace`): PDF,
PNG or JPEG up to 10 MB, checked by content, scanned by ClamAV before anyone can open them, opened only through a
five-minute single-use link, every opening recorded. An expired document cannot support a new check, and a document
check stops showing on the public profile the day after the document (or the check) expires, with nobody having to act.
Verification records (`mkt_checks`) are never changed, only revoked with a reason.

The category taxonomy (13 groups, 52 categories) is BIZOMAT's own list in `src/shared/marketplace.ts`, seeded by
migration 0045; staff add, rename and archive categories (ids are permanent).

## Supplier onboarding and verification (Phase 6, `onboarding.ts`)

Owner's task of 26 Nov 2026. It builds on the company registration BIZOMAT already has (one company per registration
number and country, `companies`), the scan queue and the notifications; nothing is duplicated.

- **Registration** (free): the company's owner or an administrator registers it, accepting the Marketplace participation
  statement (version 1, recorded with the time and person; not legal terms, which wait for the owner's legal review).
  The legal name, ABN or overseas registration and country come from the company's registration. The profile adds the
  trading name, a summary and description, website, public email and phone (shown to everyone only if filled in), areas
  served, the main category, locations (street addresses are never published), capabilities with optional processes,
  equipment, materials, capacity and declared standards, products and services, and documents. A private contact for
  BIZOMAT (name, email, phone) is never published. Everything is saved as it is typed in: a draft is kept until it is
  submitted.
- **Stages**, worked out from the records, never stored apart: Draft; Submitted; Identity check pending (no standing
  identity check); Evidence review pending (a current document without a review); More information required (BIZOMAT sent
  it back with a note the business sees; it edits and submits again); Approved; Rejected; Suspended; Withdrawn. Only staff
  change the status; a business cannot approve itself, and status fields sent to its routes are ignored (tested).
- **Identity look-up** on each new submission, and again at a reviewer's request: ABN Lookup for an ABN (with
  `ABR_GUID`), Companies House for a UK company number (with `COMPANIES_HOUSE_API_KEY`), through the existing registry
  service (`company/verification.ts`). The outcome is verified (active, name matching), unsuccessful (not found, not
  active, a different name) or unavailable (the service not set up, not reachable, or no register for the country), with
  its source and time, in `mkt_identity_lookups` (append only). Verified records an automated identity check, shown as
  "automated"; nothing else ever rejects or approves anyone: a reviewer checks by hand. Without `ABR_GUID` (production
  today) every Australian look-up is "unavailable" and reviewers check the ABN themselves.
- **Separate outcomes**: business identity and contact checks (area identity), documents sighted (each document's review:
  waiting, sighted by BIZOMAT, not accepted, expired; with the reviewer and date), and capabilities only where a document
  was assessed (a document check naming the capability). There is no single "verified" badge.
- **Duplicates**: the registry keeps one company per registration number; the reviewer also sees other suppliers with the
  same name, website or business email domain, for judgement, never a refusal.
- **Reviewers**: request more information and decisions need `suppliers.decide` (Marketplace Admin, Super Admin); checks
  and look-ups need `checks.record`; a reviewer who works in the business may not review it; two-factor sign-in as for
  every staff action. The dashboard shows applications by stage and each reviewer's decisions and checks for 30 days.
- **The business's Overview**: the stage and BIZOMAT's request, the identity checks and the last look-up, each document's
  review and expiry, the latest Marketplace alerts, the getting-listed checklist and the email choices.
- **Notifications**: application received, identity check done, more information required, a document reviewed,
  approved, not approved, suspended, reinstated, a document about to expire.

## Requests for quotation (Phase 2)

Draft → submitted → sent → supplier responses → quotations → comparison → outcome recorded (optional) → closed; or
cancelled; or expired.

- **The buyer** (a registered company; owner, administrator or manager) drafts a request with structured requirement
  lines (item, material, process, quantity, unit, finish, tolerance, notes), technical and quality requirements,
  delivery, dates and currency; adds drawings and documents; chooses up to 20 listed suppliers from the directory; and
  submits.
- **Held for review**: a request is held (status `submitted`) when the buying company was registered less than a day ago,
  has submitted five or more in a day, invites more than ten suppliers, or contains web links or contact details. Staff
  release it (it is sent) or reject it (the buyer is told why). Twenty a day is a hard limit.
- **Suppliers** see only requests sent to them: the lines, the buyer's documents meant for every supplier or for them,
  their own thread and addenda (which never say who asked), and their own quotations. They accept, decline (with a
  reason), ask for clarification, quote, revise (each revision is a new version; earlier ones are kept and never
  changed: a database guard), withdraw, and add their own documents.
- **Budget and sharing** (26 Nov 2026): an optional target budget, kept to the buyer unless it ticks "Show it to the
  invited suppliers" (the supplier's view carries no budget otherwise), and an optional note on how its documents may be
  shared, shown to every invited supplier. Documents are opened only by the invited suppliers through one-use links.
- **Comparison**: the counts (invited, quoted, declined, still to answer), then each supplier's response (with the
  reason for a decline), its current quotation side by side, with price basis, validity (expired marked), delivery,
  exclusions, **technical deviations** (where the offer differs from the request; kept with the quotation and never
  changed: a database guard), assumptions and the revision history. Currencies are never converted; the lowest is marked
  per currency.
- **The buyer's marks**: shortlisted or rejected, on a supplier that quoted, while the request is sent or closed; the
  buyer's own working notes (in the history, never shown to suppliers).
- **Outcome** (optional): awarded (to a supplier with a current quotation), not awarded, or no decision. The chosen
  supplier is told. Then the buyer closes the request, and may record the order as completed (once, only after an award;
  for its own records: BIZOMAT takes no part in the order or its payment).
- **Stage** (`lifecycleStage`): draft; waiting for BIZOMAT's review; open; closing soon (replies due within two days);
  under evaluation (the reply date has passed); awarded; completed; closed (or closed: no award); cancelled; expired.
  Worked out from the record; the status itself changes only through its routes.
- **Expiry**: replies stop on the reply date; the request expires after its expiry date (60 days after the reply date
  unless set), by the 15-minute run and before every read.
- Every state change is in the history (`mkt_events`, area `rfq`).

## Products and services directory (`public.ts`, `/listings`)

`bizomat.ai/marketplace/listings/` (in the Marketplace menu) searches the published listings of listed suppliers by
words, kind (product or service), category (with its sub-categories) and state, 20 a page, each linking to its supplier's
public profile. The API is `GET /erp/api/marketplace-public/listings`, counted by Monitoring as route `listings`, and
answers 404 while `marketplace_public` is off, like every public route. A suspended, rejected or removed supplier's
listings never show. The listings are the suppliers' own descriptions.

## Notifications (`notify.ts`)

In-app alerts in the receiving company (the ERP's Alerts, `erp_alerts`) for invitations, clarifications, quotations,
declines, withdrawals, outcomes, cancellations, closures and staff decisions; email copies while `marketplace_email` is
on and email is set up, through the existing outbox (within its daily limit, normal priority, idempotent). Every attempt
is recorded in `mkt_notifications`: delivered, queued, skipped (with why) or failed (with why: a suppressed address, an
invalid address, an error). A failed notification never undoes the action. The console's Notifications section shows
them with the outbox's later state.

**Transactional email** (owner's task of 26 Nov 2026; `notify-settings.ts`, `remind.ts`). Every event is about a record
the person works on; newsletters and marketing never go through here. Events and who is told:

| To | Events (kind) |
| --- | --- |
| The buyer | request sent to N suppliers (`rfq_sent`), a supplier accepted (`rfq_accepted`) or declined (`rfq_declined`), a question (`rfq_question`), a quotation (`rfq_quote`) or a revised one (`rfq_quote_revised`), a quotation withdrawn, replies overdue (`rfq_reply_due`), expired (`rfq_expired`), BIZOMAT did not send it (`rfq_rejected`) |
| The supplier | invited (`rfq_invitation`), reply reminder (`rfq_reply_reminder`), a buyer's message or addendum (`rfq_clarification`), cancelled, closed, chosen (`rfq_awarded`); application received (`supplier_submitted`), decided, suspended or reinstated (`supplier_*`), a listing removed, a document about to expire (`evidence_expiry`) |

- **Who**: the company's owners and administrators (and managers for invitations and reminders), plus the person who
  made the request; never a disabled account or a suspended member; never another company.
- **Email copies**, in order: `marketplace_email` for the company; the staff switch for the event's category; the
  person's own choice for the category (`/api/marketplace/notification-preferences`, on the Marketplace Overview);
  the daily limits; email set up on this service. In-app alerts always arrive.
- **Content**: the title (a reference and the event, written without the request's own title) and a fixed line for the
  category, with a button into the ERP. Never the alert's body (messages, reasons, notes), a price, a drawing or a
  document link; the page opens only after sign-in and the record's own checks. A test reads every email sent.
- **Once**: one email per event and person (the outbox's idempotency key); reminders once each (checked against the
  alerts already made).
- **Delivery**: the existing outbox (retries with back-off, the platform's daily limit with a reserve for critical mail,
  the suppression list, Brevo's delivery events). Each attempt is recorded in `mkt_notifications` with its title and link
  (never content); staff retry a failed email up to three times (`POST /api/mkt-admin/notifications/:id/retry`,
  Marketplace Admin and Support Officer), never one that bounced, was switched off, opted out or over a limit.
- **Staff settings** (`/api/mkt-admin/notification-settings`, changed by a Marketplace Admin with a reason): email by
  category, the daily limits (never above the outbox's total less 50) and the reminders (days before the reply date;
  days before a document expires).
- **Production configuration**: the existing Brevo setup in the console (`/erp/admin/email`: key, verified sender,
  webhook); nothing new. Email copies go only once the owner switches `marketplace_email` on.

**Limits** (Phase 6, `MARKETPLACE_EMAIL_LIMITS`): the outbox hands over at most 250 messages a day for the whole platform
(with 40 more kept for invitations and other critical mail). Marketplace email is capped below that so a busy request can
never hold back sign-in, invitation or other tools' email: at most 20 a day to one person, 60 a day to one company and
120 a day for the whole Marketplace (UTC days). Over a cap, the in-app alert is still delivered and the email copy is
recorded as skipped with the reason. The dashboard shows today's count against the limit.

## Staff console (Phase 4)

Dashboard (pending applications, changes waiting, approved suppliers, active listings, expiring and expired documents,
RFQs submitted, held, open, invitations awaiting a response, supplier response rate, quotations received, outcomes,
open complaints, survey participation, consent withdrawals, publications awaiting approval, notification failures: every
figure one query on the records, reconciled by a test), supplier review with the company's registration and the
verification history, listing moderation, categories, RFQ monitoring (held, incomplete or stalled, reported), complaint
management, organisations (people and roles, read only), research (sources, surveys, consent register, publications),
audit log search, notification status, the document access log, staff roles, and the switches (read only; changed in the
Admin Control Centre).

**Pilot operations** (Phase 6) on the dashboard: Needs attention (documents waiting for a scan while `evidence_scanning`
is off, a document waiting over an hour, documents that could not be scanned or were found infected, the email limit
reached, failed notifications, public search errors or slowness), the switches' state, the scan queue of Marketplace
and RFQ documents (waiting, being scanned, could not be scanned, infected, the oldest waiting), today's Marketplace
email against its limit, surveys whose answers are deleted within 30 days, and public search for the last 24 hours.

## Private documents and malware scanning

Supplier documents and RFQ attachments are `company_evidence` rows of the company that uploaded them (purposes
`marketplace` and `rfq`), in the work app's private file store, never in a public bucket and never with a permanent
address (`marketplace/files.ts`).

- **Uploads**: PDF, PNG or JPEG, checked by their first bytes whatever the name says; at most 2 MB a file and 10
  documents a person keeps at a time across supplier and RFQ documents (`MAX_FILE_BYTES`, `MAX_FILES_PER_PERSON`; a
  removed one no longer counts). Registration evidence keeps its own 10 MB rule.
- **Closed until clean**: every link request checks the scan first (`assertScannedClean`); pending, scanning, failed and
  infected documents answer 409 with their state, to the business, the buyer, the supplier and staff alike.
- **The scan** reuses the existing queue (`company/scan.ts`, docs/platform/verification.md, "Malware scan"): CAD
  Automation's scanner on `cados` asks for work with CAD's BIZOMAT client credentials and answers clean, infected or
  error. Clean opens the document; infected deletes the bytes from storage at once and refuses it for good (never
  scanned again); an error puts it back, and after five attempts it is "could not be scanned". A claim not answered in
  15 minutes is handed out again, and on its last attempt it becomes failed (`failStaleScans`, on each poll and in the
  15-minute run): a timeout is never clean. A verdict on other bytes (SHA-256) or for a document not being scanned is
  refused.
- **The scanner's state** (`scannerState`): off (the `evidence_scanning` switch), unavailable (no poll for 10 minutes)
  or available. Every poll is recorded, even with the switch off, so staff see on the dashboard whether the scanner is
  there before the switch goes on. While it is off or unavailable, documents wait and stay closed.
- **Recovery**: staff who may open documents (Marketplace Admin, Verification Reviewer, Super Admin) send a document that
  could not be scanned back to the queue with a reason (`POST /api/mkt-admin/documents/:id/rescan`), recorded in the
  history and the audit log. It never makes anything clean.
- **Links**: five minutes, one use, for the person who asked; every link, download and refusal is in `mkt_file_access`.

**Production configuration** (nothing to invent, nothing new): the scanner is deployed on `cados` (19 Nov 2026) and uses
the BIZOMAT client secret both apps already hold (`BIZOMAT_ID_CLIENT_SECRET` on `cados`, its SHA-256 in
`WORK_BIZOMAT_ID_CLIENTS` on `bizomat`; deploy run 70 confirmed the client `cad` takes it). The one step left is the
owner's: check on the console's dashboard that "Scanner last asked for work" is recent, then switch `evidence_scanning`
on in the Admin Control Centre (`/erp/admin/controls`). Until then no Marketplace document can be opened.

## Monitoring (Phase 6, `monitor.ts`)

The public Marketplace and research routes count themselves: one row per hour and route in `mkt_search_stats`
(migration 0049) with the requests, server errors (5xx), slow answers (1 second or more), and the total and longest
time. No address, search words or person is kept, the count is written after the answer is ready, and a failed write
is ignored. A route needs attention when it has a server error (with fewer than 20 requests) or more than 2% of them, or
when more than 5% of 20 or more answers were slow. `GET /api/mkt-admin/monitoring?hours=` (any staff role) gives the
routes and the hourly series for up to a week; rows older than 90 days are deleted by the 15-minute run.

Load check: `node apps/work/scripts/marketplace-load.mjs <base URL>` sends searches, state filters and profile reads
(110 by default: the public routes allow 120 a minute from one address) and reports the median, 95th percentile and
longest time. Against bizomat.ai it needs `--production` and sends at most 100, one at a time, over a minute.
`test-node/marketplace-load.test.ts` runs it against a server holding 5,000 suppliers and 20,000 listings.

## Data (migrations 0045 to 0049)

`mkt_categories`, `mkt_suppliers`, `mkt_locations`, `mkt_capabilities`, `mkt_listings`, `mkt_evidence`, `mkt_checks`,
`mkt_published`, `mkt_published_categories`, `mkt_events` (0045, with `company_evidence.purpose`); `mkt_staff_roles`,
`mkt_reports`, `mkt_notifications`, `mkt_file_access` (0046); `mkt_rfqs`, `mkt_rfq_lines`, `mkt_rfq_invitations`,
`mkt_rfq_messages`, `mkt_quotes`, `mkt_rfq_files`, `mkt_file_links` (0047). Append-only guards: `mkt_events`,
`mkt_file_access`; never-changed guards: `mkt_checks`, `mkt_quotes`, `mkt_staff_roles`. No table refers to the ERP's,
Finance's, the CRM's, Maintenance's or WHS's tables; the public routes read only the published tables (a test reads
their SQL). `mkt_search_stats` (0049) holds the public routes' hourly counts. Reverse scripts:
`apps/work/migrations-reverse/0045` to `0049`, each saying what is lost.

## Not built

- Indexable per-supplier pages (the profile is one page with a query string), supplier logos and images.
- Open RFQs that any matching supplier may answer (requests go to suppliers the buyer chooses).
- Opt-in links into the ERP (a marketplace supplier into the supplier master, an RFQ into a CRM lead or an ERP RFQ).
- Drawings in CAD formats (STEP, DXF): PDF, PNG and JPEG only, the scanner's accepted types.
- Automatic registry lookups for marketplace identity checks: staff record them from ABN Lookup themselves.

## Tests

`apps/work/test/marketplace.test.ts` (Phase 1), `marketplace-rfq.test.ts` (Phase 2), `marketplace-console.test.ts`
(Phase 4), `intelligence.test.ts` (Phase 3), `marketplace-helpers.ts`; `apps/work/test-node/marketplace-migration.test.ts`
(migrations, guards, reverse scripts, the public SQL allowlist, the Node server); `test-node/company-queries.test.ts`
(every cross-company statement listed with its reason); the website's `tests/navigation.test.ts`. Phase 6:
`e2e/marketplace-rfq.spec.ts` (the same request on screen, buyer and supplier in their own browsers: the draft form's budget and sharing note, the supplier's view and quotation form with a deviation, the comparison's counts and marks, outcome, close and completion; `npm run test:e2e:node`), `test/marketplace-journey.test.ts` (the working model end to end for the test buyer Acme Studio: directory, hidden
budget, scanned confidential drawing, decline, deviations, revisions, marks, award, close, completion and email content;
and malware, an absent scanner, an expired certificate, a provider that is down, an invalid registration, rejected and
suspended suppliers, cancellation, a duplicate notification, another business, staff without the right, an expired link
and steps out of order), `test/marketplace-pilot.test.ts` (the pilot end to end, uploads by content and size, the real scan queue with an infected
and a clean drawing), `test-node/marketplace-load.test.ts`, and the email limits, monitoring and dashboard tests in
`marketplace-rfq.test.ts` and `marketplace-console.test.ts`. The guide is in the Knowledge Centre (`/learn/#marketplace`).
