# KEVOS® platform: permanent project instructions

## KEVOS® development continuity (read first; owner's brief of 20 Dec 2026)

KEVOS® (business: KEVOS & COMPANY, primary domain kevos.com) is the active brand; BIZOMAT and bizomat.ai are the former
brand and domain. Where the older sections below say BIZOMAT is the brand or that production runs on Fly, they are
historical: since 19 Dec 2026 kevos.com is served by the Cloudflare Workers `kevos-resources`, `kevos-systems`,
`kevos-solidworks-mcp`, `kevos-creo-mcp` and `kevos-knowledge` (`.kevos/memory/INFRASTRUCTURE.md`). Product, module and
change-control rules below still stand. Brand rules: `.kevos/memory/BRAND_GUIDELINES.md`.

The shared memory for Claude Code and Codex is `.kevos/memory/` in this repository (Codex reads `AGENTS.md`, which
follows the same memory). Claude Code has no other persistent project memory here.

- **Start:** read `.kevos/memory/MASTER_CONTEXT.md`, `CURRENT_STATE.md` and `SESSION_HANDOVER.md`; the SessionStart hook
  (`.claude/settings.json`) runs `node scripts/kevos/session-start.mjs`, which prints the branch, uncommitted work, the
  last handover and critical issues. Then check the working tree, read `ROADMAP.md`, `KNOWN_ISSUES.md` and the module
  documents for the area you will change, and do not repeat completed work.
- **Lifecycle:** READ → VERIFY → PLAN → IMPLEMENT → TEST → DOCUMENT → COMMIT → HANDOVER (`DEVELOPMENT_RULES.md`).
- **Quota:** before any approved deploy, `node scripts/kevos/quota.mjs` and `node scripts/kevos/deploy-ready.mjs <id>`
  (`.kevos/queues/DEPLOYMENT_QUEUE.json`). Never retry a deploy that failed on a quota; never bypass a limit; never
  upgrade a plan.
- **Owner's yes first:** production deploys, DNS, production migrations, credential creation or rotation, deleting any
  resource (Fly apps included), paid upgrades, Dropbox credentials or folder permissions, destructive git operations.
- **End:** `node scripts/kevos/handover.mjs`, then update `SESSION_HANDOVER.md`, `DEVELOPMENT_LOG.md`, `CURRENT_STATE.md`,
  `ROADMAP.md`, `KNOWN_ISSUES.md`, `SERVICE_REGISTRY.json` and the deployment queue as they changed; run
  `node scripts/kevos/memory-check.mjs`; commit memory changes on their own, by explicit path.
- This repository is public: memory files hold names only, never secrets, ids, emails or customer data.

## Earlier instructions (BIZOMAT era, 5 Nov to 14 Dec 2026)

Read this file, `docs/BIZOMAT-PROJECT-STATUS.md`, `docs/BIZOMAT-ARCHITECTURE.md` and, for Library content,
`docs/KEVOS_READOS_PUBLISHING.md` before any change. Each application has its own instructions too:
`apps/cad/CLAUDE.md` (CAD Automation) and the docs in `apps/work/` (Project Management).

## Identity

- **BIZOMAT is the active brand** (owner decision, 5 Nov 2026), the parent corporate brand of every product. Corporate
  language (owner, 8 Nov 2026; one source, `src/config/platform.ts`): descriptor "Business Intelligence & Automation";
  slogan "Connecting Intelligence. Empowering Progress."; supporting message "Technology Connected. Progress
  Delivered."; the corporate introduction, description and footer line there. The logo, layout, colours (navy and
  teal) and product names stay as they are (owner, 8 Nov 2026). Products: **CAD Automation** (formerly CADOS),
  **Project Management** (formerly KEVOS Work / WorkOS), **Resources** (formerly the kevos.com Tools and Library) and
  **Customer Relationship Management** (the CRM; 13 Nov 2026, at `bizomat.ai/crm`, served by the Project Management app
  in `apps/work` with its accounts and session; product page `/crm-platform/` and user guide `/crm-platform/guide/`;
  `docs/crm/README.md`). The name is spelled out wherever there is room, so newcomers know what a CRM is (owner,
  13 Nov 2026); "CRM" is its short form. **Finance** (13 Nov 2026, at `bizomat.ai/finance`, served by the same app with
  the same accounts and session; product page `/finance-platform/` and user guide `/finance-platform/guide/`;
  `docs/finance/README.md`): personal, household and business workspaces on a double-entry ledger. It never connects to
  banks, processes payments or lodges with the ATO, and is not a certified tax, payroll or statutory accounting
  product: never claim otherwise. **Company accounts** (13 Nov 2026, at `bizomat.ai/company`, served by the same app;
  `docs/company/README.md`): people work as a company (a person may register in their own name); a company runs one
  Project Management workspace, one CRM organisation and one Finance business workspace, gives each person a role in
  each, has departments that appear in every tool, and links them (customer record, won deal to draft invoice, deal to
  project, project costs). Registration checks say what they prove: never call an ABN "confirmed with the register"
  unless `ABR_GUID` is set and the lookup ran, or a phone number "verified" (no SMS provider).
  **BIZOMAT ERP** (owner, 14 Nov 2026; "BIZOMAT System" earlier that day, ERP in `docs/erp/`): the one workspace for
  signed-in people, **live at `bizomat.ai/erp`** (`docs/system/README.md`), served by the Project Management app with
  the same accounts and session. Every tool opens inside it, at `/erp/tasks`, `/erp/crm`, `/erp/finance` and
  `/erp/company`, with its module rail on every screen (owner, 20 Nov 2026: Dashboard, Project Management (My Work and
  Projects and Tasks in one), Sales and CRM, Finance and Accounting, Product Management, Engineering (Design: engineering
  changes and documents; CAD Automation; Manufacturing; Quality), Procurement, Warehouse (Stock and Orders and dispatch),
  Maintenance, Health and Safety, People and HR, All modules, Reports, Administration, and "Report a fault"). Each module
  of the ERP's own has its own side menu with only its sections (`apps/work/src/client/system/modules.tsx`); the
  dashboard shows every module's progress (`system/ModuleHome.tsx`, from each module's own server summary); Operations
  is retired (`/erp/operations` opens the dashboard). The pages kept their addresses. A page at a tool's own address, or
  at the earlier `/system`, answers 302 there (the API, files and `/finance/view/` stay); links between tools stay
  inside (`toolUrl`). People's tools are grouped by company (registered companies, plus an own company per person, not
  registered, made for every existing account by migration 0017; tools are worked out, never copied; a tool shared with
  someone shows under its company as "Shared with you"). Engineering's CAD Automation is its setup and
  company-scoped computers (owner and administrators see the company's, members their own, other companies nothing);
  computers appear only once CAD Automation reports (`/company/api/id/cad-status`, client `cad`): never present them as
  live before. **Maintenance** (Asset Management and Maintenance, owner's CMMS brief of 14 Nov 2026, MEX a functional
  reference only; `docs/maintenance/README.md`): Stage M1 (asset register and hierarchy, requests with approval, work
  orders, technicians, labour timer, photos and documents) is live at `/erp/c/<company>/maintenance`. Stages M2 and M3
  (ERP Release 4, part B: preventive maintenance by time, meter or condition with idempotent generation by the cron,
  readings, inspections with follow-ups, prestart checks that can set an asset out of service, parts issued through
  ERP Inventory's StockOps, trades and labour costs, downtime, sites, QR scanning and reliability reports; migration
  0024) are live since 15 Nov 2026. The **field release** (owner, 21 Nov 2026: "Maintenance additions using MEX", MEX's
  field app guide a functional reference only; migration 0042; `docs/maintenance/README.md`, design records in
  `docs/maintenance/design/`): MEX-style list filters and quick lists with CSV, the asset summary and duplicate warnings,
  request withdrawal, required parts by product with reservations (ERP Inventory's own, released on completion) and
  purchase requisitions (Procurement's own), stocktakes of the maintenance stores (ERP Inventory counts; starting,
  submitting and cancelling need `inventory.operate`, approval stays in Inventory), inspection rounds (one work order
  over many assets, reviewed per asset), the Readings page, labels holding the ERP address, the printable job card (no
  server PDF), sign-off with a drawn signature (never call it a verified electronic signature), work recorded after it
  was done, and in-app alerts (the Alerts button only where the person has Maintenance). It ships on inside the
  Maintenance module switch, as the owner chose for the ERP redesign; email copies of alerts sit behind
  `maintenance_email_alerts`, off: never call them working or switch the flag on without the owner's approval. M4's AI
  scheduling assistant, workload planning and offline field work are planned; maintenance costs are not posted to
  Finance. Released 21 Nov 2026 (kevinjogin/bizomat-site#126, deploy run 60,
  migration 0042 applied at start-up). Its second review (accessibility, edge cases, the one-person rule for
  round reviews; no migration) was released 22 Nov 2026 (kevinjogin/bizomat-site#132, deploy run 62).
  **ERP Release 1** (owner's brief of 14 Nov 2026; `docs/erp/release-1.md`, status by release in
  `docs/erp/STATUS.md`; merged and deployed 14 Nov 2026): the product master
  with variants, revisions with change requests and change orders (approval and release with segregation of duties),
  multi-level bills of materials, engineering documents (files or CAD references, never claimed to be on the server),
  the supplier master (ABN "format checked", linked to Finance, never copied) and their reports, at
  `/erp/c/<company>/products` and `/procurement`. **ERP Release 2** (`docs/erp/release-2.md`; merged and deployed
  15 Nov 2026; migration 0021): requisitions, requests for quotation with the
  comparison, purchase orders (approval limits, amendments, PDF; emailing the PDF is not built), goods receipts,
  supplier performance and one draft bill in Finance per receipt (through Finance's `createDoc`, never writing `fin_*`
  directly), at `/procurement`; inventory (warehouses and locations, stock by lot and serial, an append-only movement
  ledger, reservations, returns, quarantine, scrap, adjustments, counts, weighted average or FIFO valuation, QR labels,
  a warehouse screen for phones) at `/erp/c/<company>/inventory`; warehouse manager and operator roles. Stock value is
  **not** posted to Finance's ledger: it is recorded as planned (Release 3); never call it posted. **ERP Release 3**
  (`docs/erp/release-3.md`; merged and deployed 15 Nov 2026; migration 0022):
  manufacturing at `/erp/c/<company>/manufacturing`: work centres and machines (linked read only to Maintenance assets),
  routings with revisions (released by an engineering approver who did not draft them), manufacturing orders with
  materials issued through StockOps, operations, labour and machine time, output, scrap, rework, downtime, inspection
  points (full Quality is Release 4) and finished goods at actual cost, a shop-floor screen for phones, the master
  production schedule, MRP (suggestions converted to requisitions and draft orders), rough-cut capacity, job costing by
  element and eight reports; production manager and operator roles. Stock and production value are **not** posted to
  Finance's ledger: each posting is recorded as planned; never call them posted. Job profitability came with Release 5
  (no sales orders before it). **ERP Release 4 part A** (`docs/erp/release-4-quality.md`; merged and deployed
  15 Nov 2026; migration 0023): quality at `/erp/c/<company>/quality`:
  inspection plans with versions, inspections of receipts, operations, finished goods and suppliers recorded on a phone
  (the pass or fail worked out on the server from the limits), quarantine and release through StockOps, nonconformance
  reports (a Maintenance asset read only) with a disposition decided once and carried out through StockOps once per
  key, corrective and preventive actions with segregation of duties, traceability and seven reports; quality manager
  and inspector roles. Rework under an NCR is a note, not a manufacturing order; overdue actions show on the Quality
  overview, not in My Work. SPC, calibration and audits are planned.
  **ERP Release 5 part A** (`docs/erp/release-5-supply-chain.md`; migration 0025; merged and deployed
  15 Nov 2026): supply chain at `/erp/c/<company>/supply-chain`:
  sales orders for the company's one customer record (a CRM company and its Finance customer, never copied), priced as
  Finance prices lines, with amendments and a draft order from a won deal; stock allocated through StockOps (soonest
  expiry first); make to order through a linked manufacturing order with job profitability; confirmed orders as MRP
  demand; carriers, shipments with pick lists, packages, dispatch through StockOps (`sales_dispatch`, once), delivery
  with a photo, document or signature, an optional dispatch email (never for the example company), the delivery
  schedule; returns authorised by a sales manager and received through StockOps; one draft invoice per shipment and one
  draft credit note per return through Finance's own code; traceability to the delivery and seven reports; the sales
  manager role. The value of stock sold is **not** posted to Finance's ledger (recorded as planned); carrier bookings,
  landed costs and forecasting are planned.
  **BIZOMAT WHS** (Work Health & Safety Management System, owner's WHS brief of 15 Nov 2026; `docs/whs/README.md`;
  Release 1 merged and deployed 15 Nov 2026, kevinjogin/bizomat-site#74, migration 0026): the
  Health and Safety module at `/erp/c/<company>/whs`: hazards, risk assessments on the company's matrix, incidents with
  investigations, the regulator notification record, actions with evidence, confidential health records (health
  officers only) and jurisdiction packs. Every legal instrument and rule is **Not verified** until a platform
  administrator verifies it in the app: never call the product, its rules or a business using it compliant, certified
  or legally verified (`tests/whs-claims.test.ts`). BIZOMAT never decides reportability and does not submit to
  regulators. Inspections, permits, contractors, training, chemicals, PPE, emergency management, consultation, health
  surveillance and the compliance register are planned. Hours worked by site and month (reasoned, append-only history)
  and LTIFR/TRIFR, which show "Cannot be calculated" when hours are missing, are live since 15 Nov 2026
  (kevinjogin/bizomat-site#77, migration 0028, deploy run 40).
  **Release W2, the registers** (owner's decisions of 22 Nov 2026; `docs/whs/README.md`, "Release W2"; released
  25 Nov 2026, kevinjogin/bizomat-site#141, deploy run 66, migration 0044 applied at start-up), inside the Health and
  Safety module switch: the registers overview, Safety information by site, hazardous chemicals with safety data sheet
  versions on the product master (`erp/sds.ts`), asbestos registers, emergency plans and drills, first aid, health
  information for emergencies only with consent (readers named, withdrawal final), consultation records and safety
  talks, the notifiable incident record, reminders in the app. Three rules are guards in the same transaction, never
  INSERT triggers (`W2_INSERT_GUARDS`): no own safety data sheet for an entry that names a product, no asbestos entry
  while "none identified" is stated, no sign-on to a closed talk. WHS staff never appoint themselves first aider or
  warden (it would open health information). Email copies of reminders sit behind `whs_reminder_emails`, off: never
  call them working or switch the flag on without the owner's approval.
  **Free mode (owner, 19 Nov 2026, Stage 1): BIZOMAT is free for every customer**, and it supersedes the selling
  decisions in the next paragraph. Billing is locked on the server (`BIZOMAT_BILLING_LOCK`; production sets
  `WORK_BIZOMAT_BILLING_LOCK = "true"` and the entrypoint locks it by default): nobody can subscribe or be refused for
  not paying, and the console cannot open subscriptions or turn enforcement on. `/pricing/` answers 301 to `/systems/`
  and no page shows a price. Stripe stays intact and untouched (code, product, prices, tables, webhook still recording
  events); on 19 Nov 2026 Stripe held no customers, subscriptions or charges. Never unlock billing, show a price or
  add an upgrade prompt without the owner's approval (`docs/billing/README.md`, "Free mode"; `tests/pricing.test.ts`).
  **Every price is withdrawn for now** (owner, 19 Nov 2026: "remove all pricings for now"), engineering services
  included: the Engineering Problem Assessment shows "Fee on request", Factory Fix and the packages "Quoted to scope",
  their structured data names no price, the marketing files that showed the fee answer 301 to `/assessment/`, and the
  website assistant never quotes an amount. The figures stay as unpublished records in `src/config/assessment.ts` and
  `src/data/services.ts`; `tests/pricing.test.ts` fails on any amount in the website's pages, components or data.
  **Billing** (owner's brief of 15 Nov 2026; `docs/billing/README.md`; migration 0027, kevinjogin/bizomat-site#77):
  one Stripe customer and subscription per registered company, charged per active member, monthly, AUD; prices only
  from Stripe Price ids in `WORK_STRIPE_*`; embedded Checkout on the ERP's billing page; signed idempotent webhook; seat
  changes after every membership change; entitlements on the server (off by default). **Production takes live Stripe
  settings only** (owner, 15 Nov 2026): the app refuses test mode when ENVIRONMENT is production and the deploy stages
  Stripe keys only for live; never put sandbox keys or test checkout on bizomat.ai. **The price** is the owner's live
  Stripe price (created by the owner, 15 Nov 2026): product `prod_VdED2AiKMDhIgM` "BIZOMAT Business Subscription",
  price `price_1UbyE5Rs74vQph6MdBU51OeG`, AUD 10.00 per user per month; `fly.website.toml` names it and sets live, and
  `src/config/pricing.ts` (the pages' one source) must name the same id (`tests/pricing.test.ts`). **GST exclusive**
  (owner, 15 Nov 2026): Stripe Tax holds an active Australian registration (default exclusive), production sets
  `WORK_STRIPE_AUTOMATIC_TAX = "on"`, and the pages say "plus GST" (A$11.00 including 10% GST in Australia). The app
  refuses to sell a live price whose tax behaviour is not set (`checkPrice`): the live price must say exclusive in
  Stripe. An annual price (`price_1UbyE6Rs74vQph6MNviG9cbJ`, AUD 100.00 a year) exists in Stripe and is not offered. Deployed
  15 Nov 2026 (#77 and #78, deploy run 40, d5ae6ca): billing is **off** in production because none of the three live
  Stripe secrets is a repository secret yet (the run's summary names them). Billing is on only once the live secret key, publishable key and webhook
  signing secret are repository secrets; even then nobody can subscribe until the founder opens subscriptions in the
  console. Never create or change Stripe products or prices without the owner's approval; never charge a real card in
  testing without it; never call BIZOMAT's invoices tax invoices or its billing tax compliant. The example company,
  own companies, CAD Automation and the public Resources are never billed.
  **Admin Control Centre** (Stage 1, R2, 19 Nov 2026; `docs/platform/control-centre.md`; migration 0029): feature flags
  at `/erp/admin/controls` (`apps/work/src/worker/platform/flags.ts` is the one registry; every new capability ships
  off and is enforced on the server; scopes company > rollout stage > country > everyone; append-only history and
  audit), the kill switch, rollout stages, and two-factor sign-in for platform admins at `/erp/admin/security` (TOTP,
  recovery codes; required for the Control Centre, and for the whole console once an admin has enrolled; dangerous
  changes need the password and a code within 10 minutes). Never switch a flag on, or add a capability that is not
  behind one, without the owner's approval.
  **One company identity** (Stage 1, R3, 19 Nov 2026; `docs/platform/company-identity.md`; migration 0030): the table
  `companies` has one row for every registered, personal and example company, with the id it already had; the source
  tables (`co_companies`, `sys_companies`, `sys_demo`) are unchanged and the app keeps the registry in step
  (`apps/work/src/worker/company/identity.ts`; every write, plus a repair in the 15-minute run). Registration number and
  status live there for every country (unique per country, type and number); nothing is `verified` until R6's service
  compares a register's answer with the company's name. A migration whose first line is `-- bizomat:foreign-keys-off`
  runs with foreign keys off and commits only when `PRAGMA foreign_key_check` is clean (on D1: empty databases only).
  **Company context** (Stage 1, R4, 19 Nov 2026; `docs/platform/company-context.md`; migration 0031): the company of a
  request is worked out from its address on the server (`apps/work/src/worker/platform/context.ts`); API tokens are
  limited to one company (optionally some applications, or reading), expire in 90 days by default and end at a
  password change or security reset; the module switches act for every module; realtime re-checks access at every
  event; an integrity check in the Control Centre; and `test-node/company-queries.test.ts` fails on any new SQL
  statement on a company table without `company_id` (the older ones were all scoped on 19 Nov 2026; the cross-company
  ones are listed with their reasons).
  **Company roles** (Stage 1, R5, 19 Nov 2026; `docs/platform/roles.md`; migration 0032): owner, admin, manager,
  employee (formerly member) and read_only, each a preset of tool roles that can be changed tool by tool; only the owner
  makes administrators of the company or a tool, and nobody but the owner changes their own role; a disabled owner's
  companies pass to their longest-serving active administrator; pending invitations are listed only to proven
  addresses; support access is time-limited (72 hours at most), needs a reason and a re-authentication, never signs in
  as anyone, and shows to the company's owner and administrators, who can end it.
  **Registration and verification** (Stage 1, R6, 19 Nov 2026; `docs/platform/verification.md`; migration 0033): every
  part is behind a flag that ships off (`registry_verification_enabled`, `scheduled_reverification`,
  `verification_enforcement`, `international_registration`, `join_requests`). The nine statuses live in the company
  registry and change only through the service (ABN Lookup, Companies House) or a platform admin's decision with a
  reason; a register that cannot be reached is never a failure; similar names go to manual review; evidence is PDF or
  image only, and nobody can open or accept a document before ClamAV has scanned it clean (`company/scan.ts`, migration
  0035; flag `evidence_scanning`, off): the scanner runs on CAD Automation's 2 GB Machine (`opensketch/evidencescan.py`,
  owner's choice, 19 Nov 2026: no Machine added) and fetches documents with CAD's BIZOMAT client credentials.
  Registration outside Australia offers only the countries where its flag is on. Never call a company verified unless
  its status says so.
  **Existing users, exports and deletion** (Stage 1, R7, 19 Nov 2026; `docs/platform/compliance.md`; migration 0034):
  the classification report, the individual accounts policy (acts only while `company_registration_required` is on),
  notices only from a list a platform admin approved, deadlines that start at a recorded delivery, suspension that
  leaves registration, invitations, support and export open, personal and company exports (ZIP, 7-day link, audited),
  and deletion only after a recorded legal review, a final warning and a reviewed batch, never from a public address.
  Self-service password reset is behind `self_service_password_reset` (off). The audit log is append only.
  **Company members, roles and ownership transfer** (owner's brief of 19 Nov 2026; `docs/platform/members.md`; migration
  0036; flag `company_members_v2`, off): one permission service (`company/members-access.ts`) and its gate
  (`members-gate.ts`) for membership, suspension, module access, all/team/own scope and sensitive fields, applied
  before each module's own checks (both must pass; never wider); the Members page (Members, Invitations, Roles & Access,
  Activity); invitations with modules, scope and a message (7 days); ownership transfer the new owner accepts, and a
  platform admin's recovery transfer with reason and evidence. Removal revokes the person's API tokens for that company
  and clears their ERP and Maintenance roles, flag or not. Never switch the flag on without the owner's approval.
  **New UI** (owner's UI brief and decisions of 19 Nov 2026; `docs/ui/README.md`; flag `new_ui_enabled`, off): one
  design system for the website and BIZOMAT ERP: tokens in `shared/brand/ui-tokens.css` (4 px spacing grid, radius,
  shadows, motion, type scale, buttons 32, 40 and 48 px; copied to the website and the ERP only, never to CAD), the
  components in `src/styles/ui-new.css` and `apps/work/src/client/styles/ui-new.css`, generated overrides for every
  existing stylesheet (`scripts/ui/gen-overrides.mjs`) and inline ERP spacing (`scripts/ui/inline-styles.mjs`), both
  checked in CI (`tests/ui-tokens.test.ts`); every rule waits for `html[data-ui="new"]`. The ERP learns the flag from
  `/api/auth/me`; the website's server asks `/tasks/api/ui/public` every minute (`WEB_UPSTREAM_WORK`) and marks pages
  before compressing them. Comfortable or Compact density is saved per account; the UI kit is `/erp/admin/ui-kit`.
  Illustrations are never converted. Never switch the flag on without the owner's approval. Released with Stage 1 and
  Members on 19 Nov 2026 (kevinjogin/bizomat-site#91, deploy run 42), every new flag off. The brief came again on
  20 Nov: its audit (`docs/ui/AUDIT.md`, section 7) and phases 2 to 6 (owner, 21 Nov 2026; a local run and the UI kit's
  preview instead of staging) added one button system for every website button (a test fails on one outside it),
  cards, tables and section spacing, the record headers on the page template, transitions on the motion tokens (the
  generator writes only the longhands), modals and drawers closing in 200 ms (`useExitAnimation`), the company switch
  held with a skeleton until the new company's data has loaded (`e2e/ui-new.spec.ts`), inline font sizes and corners,
  focus as a solid 2 px outline with the 30% ring, and the kit's drawer and website section; still behind the flag,
  and nothing changes with it off (compared pixel by pixel). Breakpoints wait for the clean-up after the switch-on.
  Released 21 Nov 2026 with the flag off (kevinjogin/bizomat-site#123, deploy run 59).
  Reviewed the same day across 125 ERP screens, off and on, desktop (light, dark, Compact) and phone
  (`docs/ui/REVIEW-2026-11-21.md`): the phone fixes it led to are in `ui-new.css` ("phones"), and `btn ghost danger`
  (white text on the card, with the flag off too) is now red text. Released 25 Nov 2026 with the flag off
  (kevinjogin/bizomat-site#129, deploy run 65).
  **CAD Automation inside the ERP** (owner's brief and approved audit of 19 Nov 2026; `docs/cad/README.md`, and
  kevinjogin/bizomat-cad `docs/ERP-MODULE.md`; migration 0037; flags `cad_in_erp`, `cad_redirect`, `cad_products`,
  `cad_bom`, `cad_manufacturing`, `cad_quality`, `cad_projects`, all off): the screens, accounts, computers, history and
  exports move into the ERP at `/erp/c/<company>/cad` (and `/erp/cad/pair?code=` for the Companion); the engine (the AI
  connector, the computers' gateway, the geometry checks) and SOLIDWORKS stay in the Fly app `cados` (Amsterdam); no CAD
  editor in the browser. The ERP calls CAD at `CAD_URL` (`WORK_CAD_URL = http://cados.internal:8080`) with a one-minute
  ES256 assertion from its own key (`src/worker/cad/keys.ts`, public half at `/company/api/id/jwks`); CAD syncs once a
  minute to `/company/api/id/cad-sync` with its client secret (no new secret). Each AI connection works in one company;
  the central permissions apply (`src/worker/cad/access.ts`); fair-use limits per company in the console's CAD
  Automation panel (`/erp/admin/cad`); exports saved to product revisions, bill of materials proposals from an open
  assembly (draft revisions only), drawings on orders, NCRs and plans, review tasks in Projects. Configure-to-order is
  deferred. CAD Automation is free. Never switch `cad_in_erp` or `cad_redirect` on without the owner's approval; the
  rollback is switching them off. Setting it up happens in place (owner, 20 Nov 2026): four steps (install, pair,
  connect the AI assistant, check), each in a popup on the module's page; the installer comes through the ERP; no link
  out to CAD Automation's own application in the ERP's side menu. Released 20 Nov 2026 with every flag off (kevinjogin/bizomat-site#94, deploy run 43;
  the engine kevinjogin/bizomat-cad#19, `cados` 13db582, its deploy run 10; `apps/cad` synced in #95), after the staging
  verification with `cad_in_erp` on in staging only; the engine's sync to the ERP answers 200 every minute.
  **Contract 2** (owner, 20 Nov 2026: "Approved, go ahead with all five, pilot on my company"; the audit
  `docs/cad/AUDIT-2026-11-20.md`, `docs/cad/README.md` "Contract 2"; migration 0040): read-only roles refused by the AI
  connector inside the company, the download setting on AI assistants' exports and every link download in the
  company's history, waiting and running counted apart, review requests with a reviewer and CAD notices on the module's
  Overview, a revision-released notice, a late-sync warning (5 minutes; the engine works by person after 15), and the
  flag `cad_password_retired` (off; acts only while every CAD account is linked). An engine of contract 1 is told only
  companies where people may work, so the deploy order never widens access. Staging is replaced by the end-to-end test
  kevinjogin/bizomat-cad `tests/test_erp_e2e.py` (real work app, real engine, stand-in Companion) and a production pilot
  on the owner's own company.
  **Every CAD page in the ERP** (owner, 20 Nov 2026: "all CAD Automation data and details in ERP, not at bizomat.ai/cad",
  and every link to bizomat.ai/cad and its pages to go there; `docs/cad/README.md`, "Every page of CAD Automation, in the
  ERP"): Home, CAD Assistant, SOLIDWORKS, Tools, History, Settings (the person's own private address and add-in key,
  never kept by the ERP) and Admin are the module's tabs. Nothing links CAD Automation's pages
  (`tests/cad-links.test.ts`): people open `https://bizomat.ai/erp/cad`; `APP_LINKS.cad` keeps only the connector. With
  `cad_redirect` on, the old pages answer 302 into the ERP for visitors (old links, search results) and for people whose
  company has the module; the programs (`/cad/mcp`, OAuth, the computers' link, the installer) and `/cad/privacy` stay.
  The Knowledge Centre's CAD guides still describe CAD Automation's own pages until the owner switches the flags on:
  rewrite them then, never before.
  **Company Admin console** (owner, 20 Nov 2026; `docs/platform/company-admin.md`; flag `company_admin_console`, off):
  the company administrators' counterpart of the super admin's ERP console, at `/erp/c/<company>/company-admin` (and
  `/erp/company-admin`), with "Company Admin" in the module rail and side menu for the owner and active administrators
  of a registered company only. Tabs: Overview (the team at a glance and what needs attention), Members, Departments,
  Roles and access (with the access review, on screen and CSV), ERP roles, Security (the company's API tokens, revoked
  with a reason, never the owner's by an administrator; support access), Activity and Settings. Members, Departments,
  Activity and Settings are the company area's own pages and checks; `src/worker/company/admin-console.ts` adds the
  overview, tokens and access review. Never switch the flag on without the owner's approval. Released 20 Nov 2026 with
  the flag off (kevinjogin/bizomat-site#97, deploy run 44), after the staging verification with it on in staging only.
  **The company being worked in** (owner, 20 Nov 2026; `apps/work/src/client/lib/company-context.ts`): the company
  last opened on this computer (localStorage `bizomat-system-company`, written by the ERP and the company area) decides
  where the module rail's Project Management, Sales and CRM and Finance open: that company's own linked tools,
  never whichever was used last (a company without one falls back to the tool's home). The server still decides access.
  **Moving tasks** (owner, 20 Nov 2026; `docs/platform/moving-records.md`; flag `move_records`, off, needed on for both
  companies): one task or many (the selection bar) to another project in the same company or another company the person
  works in, with subtasks, comments, files, time, schedule and history, a new key, values carried by column type and
  title (labels by name, people only if they may open the new project, amounts only in the same currency), what does not
  carry listed first and kept in the audit trail (`apps/work/src/worker/services/item-transfer.ts`). A task with
  financial data moves only for someone who may see and change it; the example company's data never leaves it. CRM
  contacts, leads and companies move the same way to another company's CRM (`apps/work/src/worker/crm/transfer.ts`):
  with notes, activities, files, timeline, tags by name and custom fields by label; a company with its contacts, a
  contact with its converted lead; a record on a deal, an ERP sales order or a Finance customer stays, with the reason.
  Deals and posted Finance entries are never moved (reverse and re-enter). Never switch the flag on without the owner's
  approval.
  **The 97-module catalogue and the modules framework** (owner's brief "97-module enterprise expansion", 20 Nov 2026;
  `docs/erp/MODULES.md`, generated by `npx tsx scripts/erp/modules-doc.ts` from `apps/work/src/shared/erp-catalogue.ts`
  and checked by `test-node/erp-modules-doc.test.ts`; the same command writes the website's copy for `/systems/`,
  `src/data/erp-modules.ts`, checked by `tests/erp-modules.test.ts`, so change the catalogue and run it; migration 0038): every one of the 97 modules has one honest status
  (live, live and extended, new, partly built, planned) shown on All modules (`/erp/c/<company>/modules`), with what
  exists, what does not and its tests. The 33 new modules (People and HR, recruitment, onboarding, training, performance,
  payroll, timesheets, resource planning, customer and field service with the dispatch board, contracts, marketing,
  pricing, commissions, subscriptions, fixed assets, revenue schedules, trade compliance, invoice matching, subcontracting,
  calibration, environment, fleet, transport, organisation structure, controlled documents, workflow rules and the seven
  industry solutions) are definitions in `apps/work/src/shared/erp-objects` enforced by `apps/work/src/worker/erp/objects`
  (12 new ERP roles; sensitive pay fields only for their roles and the person; segregation of duties; references to the
  shared records, never copies; draft invoices through Finance's `createDoc`, once per key). Each answers to a module
  switch (`organisation`, `finance_plus`, `commercial`, `services`, `workforce`, `people`, `payroll`, `trade`,
  `calibration`, `environment`, `fleet`, `industry`), **on by default because the owner asked for them to be published for
  testing** (20 Nov 2026); a platform admin switches any off. Payroll is **not certified payroll**: it uses the rates the
  company sets, has no statutory tax tables, makes no payment and reports nothing to any tax authority; never claim
  otherwise. Depreciation, revenue schedules, pay runs and cost allocations reach Finance's ledger only through batch 2's
  posting service (below); so do approved disposals of fixed assets, one journal each (batch 3, migration 0043,
  `src/worker/erp/objects/disposals.ts`). Healthcare is administration only: no clinical or patient records. Released 20 Nov 2026
  (kevinjogin/bizomat-site#111, deploy run 51, image d62af2b-run51, migration 0038 applied at start-up) after the
  staging walk (`infrastructure/staging/verify.mjs`, every flag off) passed with the new modules in it.
  **Product Management analysis** (owner, 20 Nov 2026: Product Management "like Phocas", a functional reference only, no
  Phocas name, screen or text; `docs/erp/analysis.md`; migration 0039; module switch `module_analysis_enabled`, on by
  default like every module, and Products' switch): Sales and margin analysis (`/erp/c/<company>/products/analysis`:
  sales, cost, margin and margin % of goods dispatched, by product, category, family, customer, salesperson, warehouse
  and month, against last year or the period before, drill-down, saved views, CSV) and Stock against sales
  (`/products/analysis/stock`), under Analysis in Product Management's side menu, read only, from dispatched shipment
  lines and the stock ledger (`apps/work/src/worker/erp/analysis.ts`). Returns are not deducted; budgets, forecasts,
  scheduled subscriptions and alerts are planned: never present them as working. Released 20 Nov 2026
  (kevinjogin/bizomat-site#115, deploy run 54).
  **ERP batch 2** (owner, 20 Nov 2026: "Continue with the next batch, in priority order"; migration 0041; status in
  `docs/erp/STATUS.md`): **postings to Finance's ledger** (`docs/erp/postings.md`, `src/worker/erp/objects/postings.ts`):
  monthly depreciation, approved pay runs, earned revenue (and once, invoiced revenue to deferred) and cost allocations
  become posted journals through Finance's own `validateJournal` and `journalStmts`, into the accounts each company
  chooses on the module's Finance postings tab (suggested from its chart, saved by an ERP administrator or finance
  controller), once per record and month (`erp_integration_events`), locked months on the first open day, a Finance role
  that posts journals required, reversible from the ERP or in Finance; **consolidation and intercompany**
  (`docs/erp/consolidation.md`): legal entities name their Finance workspaces (another company's only where the person is
  its owner or administrator), intercompany sales approved by someone else make a draft invoice and a draft bill at the
  company's rate, one remembered contact per entity and workspace, and the consolidated profit and loss and balance sheet
  with the eliminations, the foreign currency translation reserve and non-controlling interests (Phase 3, 25 Nov 2026; no goodwill or acquisition adjustments); records in another currency
  post at the company's rates, never converted without one; **custom fields** on every kind of record of the modules
  framework (choices keep their keys); **price lists on sales orders** (one rule with the price check, each line says
  where its price came from); **OEE**, **replenishment** to maximum levels, **putaway** suggestions. **Cash scenarios** (Phase 3, 25 Nov 2026;
  `docs/erp/cash-scenarios.md`, module `cash`, switch `finance_plus`): best, expected and worst cases beside Finance's
  cash forecast, compared side by side; worked out by Finance's own forecast, nothing posted. **Two-factor sign-in
  for every account** (flag `account_two_factor`) and the **supplier portal** (flag `supplier_portal`,
  `docs/erp/supplier-portal.md`: a supplier's own people, invited, with their own accounts, see only that supplier's sent
  orders and requests) are built and **off**: never switch either on without the owner's approval. Released
  21 Nov 2026 (kevinjogin/bizomat-site#121, deploy run 58, merge b0df4ef).
  **BIZOMAT Marketplace and Intelligence** (owner's briefs of 25 Nov 2026, Phases 0 to 5; `docs/marketplace/README.md`,
  `docs/intelligence/README.md`, the audit `docs/marketplace/AUDIT-2026-11-25.md`, the readiness review
  `docs/marketplace/READINESS-2026-11-25.md`; migrations 0045 to 0048; released 26 Nov 2026 with every flag off,
  kevinjogin/bizomat-site#148, deploy run 70, image `a14bfa7-run70`, migrations applied at start-up): a free
  directory of industrial suppliers and free requests for quotation between registered companies, in the ERP at
  `/erp/c/<company>/marketplace`, the staff console at `/erp/mkt-admin`, surveys at `/erp/surveys`, and public pages at
  `bizomat.ai/marketplace/` and `/intelligence/` (the navigation's Marketplace, a separate item after Resources, owner
  25 and 26 Nov 2026). Every part is behind a
  flag that ships off (`marketplace_enabled`, `marketplace_rfq`, `marketplace_email`, `marketplace_public`,
  `intelligence_enabled`, `intelligence_public`): never switch one on without the owner's approval. BIZOMAT takes no
  payment, holds no funds, charges no commission and is not a party to any contract: never add checkout, settlement,
  commission or a paid tier to it. Keep business identity checks, documents sighted and quality apart: BIZOMAT certifies
  no one and assesses no quality; never call a supplier certified or verified beyond the checks its profile lists.
  Public pages show only the approved snapshot (`mkt_published`); documents are private (`company_evidence` purpose
  `marketplace` or `rfq`, scanned before opening, five-minute single-use links, every opening logged). Staff roles are
  least privilege, named accounts only, two-factor sign-in (`apps/work/src/worker/marketplace/staff.ts`). Intelligence
  uses public datasets and voluntary surveys only: never ERP data, and ERP benchmarking is not built (it needs its own
  opt-in and an approved data handling design).
  **Phase 6, pilot readiness** (owner's brief of 26 Nov 2026; `docs/marketplace/PILOT-2026-11-26.md`; migration 0049;
  released 26 Nov 2026 with every flag off, kevinjogin/bizomat-site#149, deploy run 71, image `e8f4226-run71`, 0049
  applied at start-up): survey retention in days (a survey cannot open without it; the 15-minute run deletes
  the answers when it ends, the consent register stays), Marketplace email capped per person, company and day below the
  outbox's 250 (`MARKETPLACE_EMAIL_LIMITS`), public search monitoring by hour and route with no address or search words
  (`marketplace/monitor.ts`, the console's Monitoring, `scripts/marketplace-load.mjs`), the pilot dashboard (scan queue,
  email, retention, switches, Needs attention), the supplier's checklist, a request started from a public profile, the
  backup check covering `company_evidence` documents, and the Knowledge Centre's Marketplace and Research surveys guides
  (In development). Then, on the same branch (owner's four tasks of 26 Nov 2026): the scanner's state and stale-claim
  failure, staff rescan, 2 MB and ten open documents a person; more Marketplace events, reminders and certificate
  expiry notices, people's opt-outs by category and staff retries, emails holding only the reference and a fixed line
  (`marketplace/notify-settings.ts`, `remind.ts`); the supplier application's stages, participation statement, request
  for more information, the automated identity look-up recorded as verified, unsuccessful or unavailable and never a
  rejection (`marketplace/onboarding.ts`; production has no `ABR_GUID`, so it reads unavailable there); and the RFQ
  working model (target budget hidden unless shared, sharing note, technical deviations never changed, the buyer's
  shortlist and reject marks, completion after an award, each request's stage), the products and services directory
  (`/marketplace/listings/`) and source coverage and methodology in Intelligence; `test/marketplace-journey.test.ts`.
  Nothing is switched on: the pilot starts only when the owner switches the flags on for named companies, after the
  open items in that document.
  **One company and a Personal space** (owner, 11 Dec 2026; `docs/system/README.md`, "One switcher"): one switcher in
  every tool (`components/company/CompanySwitcher.tsx`) lists Personal (the own company), Companies and Shared with you,
  and opens the same tool in the one chosen; tools show no switcher of their own. One registered company per person
  (flag `one_company_per_person`, on in production by migration 0056; invitations unaffected). The company report at
  `/erp/c/<company>/report` puts every tool and module on one page. One place to edit the organisation (owner, 11 Dec 2026; `company/managed.ts`): a
  company's tools take their name, details and one logo (migration 0057) from its Company page and refuse them (409
  `COMPANY_MANAGED`); people join a company's tools only through its Members page (409 `COMPANY_MANAGED_PEOPLE`). **Batch B2** (Epicor benchmark plan): financial
  periods and the year-end close (no closing journal; `docs/finance/periods.md`), supplier payment runs with the ABA
  bank file (`docs/finance/payment-runs.md`: BIZOMAT makes the file, never sends it or connects to a bank), foreign
  currency revaluation of accounts held in another currency (`docs/finance/revaluation.md`, migration 0058: the person's
  or the company's own rates, never market rates; receivables and payables stay in the workspace's currency), budget
  versions approved by someone who neither made nor submitted them (`docs/finance/budget-versions.md`, migration 0059),
  purchase contracts and blanket purchase orders with releases at the agreed price (`docs/erp/purchase-contracts.md`,
  migration 0060), landed cost added to the stock value of goods still held (`docs/erp/landed-cost.md`; never posted to
  Finance's ledger, recorded as planned), purchase returns with a debit note PDF (`docs/erp/purchase-returns.md`; Finance has
  no supplier credit notes: never claim the credit is posted), units of measure (`docs/erp/units-of-measure.md`, migration 0061: standard units built
  in, a product's own packs approved by someone else, order lines received into stock in the stock unit at a factor
  fixed at the first receipt; sales, bills of materials and manufacturing stay in the stock unit), standard cost (`docs/erp/standard-cost.md`, migration 0062: standard cost changes by element,
  rolled up from released bills of materials and routings, applied by someone other than the maker, each product's
  history kept; the standard cost variance report; a standard never revalues stock and nothing is posted to Finance), putaway rules (`docs/erp/putaway-rules.md`, migration 0064:
the company's rules in order, by product type, category or family, into a fixed place, beside the same product or where
there is most free space inside a zone, with room checked against a location's capacity in stock units; after the
product's default location, before where it is stored the most; capacity guides putaway only and never refuses a move),
  transfer orders between sites (`docs/erp/transfer-orders.md`, migration 0065, framework object `tr_order`: approved by
  someone other than the maker, shipped in full once into the receiving warehouse's in-transit location, where goods stay
  in stock at their value, reserved for the order, never available and moved only on it; received in parts by the putaway
  rules or into a chosen location; goods lost on the road written off by a warehouse manager who did not ship them, the
  posting recorded as planned).
  **Example company** (owner, 14 Nov 2026; `src/worker/system/example.ts`, migration 0019): every account gets its own
  "Acme Studio (example)" of invented data in every tool on its first ERP visit, made through the app's own API; only
  its owner sees it, nobody can be invited to it, it sends no email, it is counted apart in the console, and it is
  removed (and made again only on request) in Administration. **Operations** beyond Releases 1 to 5 (stock,
  production and maintenance postings to Finance, carrier systems, landed costs, forecasting) is **planned, not
  built**: never present it as working. The design preview is retired (owner, 14 Nov 2026: no links to previews or demos anywhere): not built into
  the image, and `/system-preview/` and `/erp-design-preview/` answer 301 to `/systems/erp/`. The platform
  console is `/erp/admin` (platform admins only).
  **Systems** (owner, 14 Nov 2026): the public catalogue of the software at `bizomat.ai/systems/`
  (`src/config/systems.ts`, one source), **every system on one page** (owner, 20 Nov 2026: "keep all modules in one page under
  Systems"): a section per system with its summary, and its full content (the former system page, now
  `src/components/systems/full/<System>.astro`, every id prefixed with the system's id) in a toggle; `/systems/<id>/`
  answers 301 to `/systems/#<id>`, `#<id>-full` opens the toggle. **Learn is under Systems** (owner, 20 Nov 2026: "SYSTEMS
  as a single menu item, with LEARN as a submenu under SYSTEMS"; the front end simple, everything about the ERP reached
  from one place): the navigation's Systems menu holds two groups, the systems and Learn (`LEARN_LINKS` in
  `src/config/site.ts`: the Knowledge Centre and each of its sections), with Open BIZOMAT ERP across its foot; `/systems/`
  has a Learn section from the same list, and `/learn/`'s trail is Home, Systems, Knowledge Centre. Both stay one page
  each (`tests/navigation.test.ts`). Released 20 Nov 2026 (kevinjogin/bizomat-site#118, deploy run 56). **All 97
  modules** (owner, 21 Nov 2026: "List all 97 modules on the Systems page"): the BIZOMAT ERP section of `/systems/` lists
  every module by business area (`#modules`, `#module-<n>`; `src/components/systems/ModuleCatalogue.astro`) with its
  status, what it does today and what it does not do yet, from the ERP's own catalogue through the generated copy
  `src/data/erp-modules.ts` (the website's image is built without `apps/`); the menu's Systems group links it. The
  hand-written module table in `Erp.astro` is gone, so the page never disagrees with the catalogue. Each system's guide is in the Knowledge Centre: BIZOMAT
  ERP (Business Management System, `#erp`), BIZOMAT CRM (Customer Management System, `#crm`), BIZOMAT Finance (Finance
  Management System, `#finance`), BIZOMAT Projects (Project Management System, `#projects`), BIZOMAT Engineering
  Automation (Engineering Automation System, `#engineering`; the application is CAD Automation, with the same
  BIZOMAT account: Continue with BIZOMAT) and BIZOMAT Manufacturing and Operations (`#manufacturing`, guide `/learn/#manufacturing`:
  Maintenance, Procurement and Inventory work in the ERP today, Manufacturing since Release 3, Quality and Maintenance
  M2 and M3 since Release 4, and Supply Chain with Release 5 part A; the owner asked for it to turn green once every
  tool works, so it is Available since Release 5 part A was deployed (15 Nov 2026), with what is not built inside it labelled Planned). The old product pages
  (`/work/`, `/cad-automation/`, `/crm-platform/`, `/finance-platform/`, their guides, `/products/`) answer 301 there
  (`public/_redirects`). Systems are the software; **Resources stay free and public**, never behind a sign-in.
  Every site's footer carries the slogan, the short description and "© <year> BIZOMAT. All rights reserved."
  **Knowledge Centre** (owner's brief of 20 Nov 2026; `docs/learn/README.md`, audit `docs/learn/AUDIT.md`, coverage
  `docs/learn/COVERAGE.md`): the one place to learn BIZOMAT ERP, **one public page** at `bizomat.ai/learn/` (owner,
  20 Nov 2026: "tutorials for all modules under one page with toggle"; in the navigation, the Learn group of the Systems
  menu, owner 20 Nov 2026; `/erp/learn/<guide>` answers
  301 to `/learn/#<guide>` from the router). Every guide (`/learn/#<id>`) and workflow (`/learn/#workflow-<id>`) is a
  toggle with the brief's structure A to J (what, purpose, who, access path with a screen outline, tutorials whose SVG
  screen outline highlights each step's control, buttons, questions, related modules and workflows, the link into the
  ERP), SVG diagrams, and its own search (`/learn/search.json`) whose results open their toggle. The earlier
  `/learn/<id>/` and `/learn/workflows/<id>/` pages and the seven `/systems/*/guide/` pages answer 301 to their toggle.
  The content is typed data in `src/data/learn/`, written from the code; `tests/learn.test.ts` checks it (complete,
  every link real, statuses honest, no prices or compliance claims, coverage in step: `node scripts/learn/coverage.ts`).
  Tutorials only explain: nothing there acts on anyone's records. Never write up a flagged-off or planned feature as
  working there.
  **A board as a project** (owner, 12 Dec 2026; `docs/projects/project-overview.md`; migration 0063, no flag: the owner
  asked for it in the tool): every board's first tab, Overview, holds the summary, goal, client and the client's
  coordinator, manager, health, dates, team, other details, scope (agreed or not agreed, who and when set by the
  server), milestones (the board's tasks flagged in `task_schedules`) and the project's documents (Documents linked by
  `board_id`); Import tasks reads a pasted or uploaded list from Claude, ChatGPT or a spreadsheet (`shared/task-import.ts`),
  shows it, then makes ordinary tasks through the item service.
- **KEVOS is the former name.** KEVOS® is a registered Australian trade mark (No. 2469816); BIZOMAT is **not**
  registered. Never write "®" or "TM" after BIZOMAT and never call it registered. KEVOS appears only as the former
  name (footer, trade mark notice, "Formerly" labels) and in historical docs.
- **GoCore is retired** for good: no GoCore branding, blue logos, the GC favicon, gocore.com.au or old templates.
  Never run `python scripts/brand/build_brand.py`.
- The founder, **Kevin Jogin**, is named only on The Engine Room (`/engine-room/`, which joined the About and Proof of
  Work pages on the owner's request, 5 Nov 2026), signing his message as "Founder, BIZOMAT" (owner decision,
  5 Nov 2026). Never invent biography, qualifications, employers, awards, clients, projects, results,
  statistics, prices, partnerships, testimonials or customer logos. Product claims come only from the code
  (`src/data/platform-catalog.ts` records where each comes from).
- The legal entity, ABN, address and a BIZOMAT contact email are not recorded yet: never invent them.

## Repository layout

| Path | What |
| --- | --- |
| `/` | The website (Astro): `src/`, `public/`, `tests/`, `scripts/`; Node server in `src/node/` |
| `apps/cad/` | CAD Automation (Python server, C# add-in and Companion, installer): an exact copy of one CADOS commit, pinned in `apps/cad-source.json` (`scripts/sync-cad.mjs check` proves it by git's tree hash; CI runs it). Never edit it here: change kevinjogin/bizomat-cad, then `node scripts/sync-cad.mjs to <commit>` (or the laptop's `bizomat.ps1 sync cad`) in a pull request of its own |
| `apps/work/` | Project Management (Hono Worker + React SPA, Node runtime, migrations, migration tooling); PMO history |
| `shared/brand/` | Logo geometry, generated assets, tokens, components, fonts (`build.mjs` copies them into every product) |
| `infrastructure/`, `fly.toml` | The single Fly.io app `bizomat`: proxy, Dockerfile, entrypoint, compose stack, smoke tests, migration scripts |
| `docs/BIZOMAT-*.md` | Architecture, data inventory, migration, deployment, security, rollback, operations, status |

## Source of truth

- **GitHub `kevinjogin/bizomat-site`, branch `main`** (since 9 Nov 2026; its history is `jogkev-creator/gocore-website`,
  which is kept unchanged as an archive: never push there). `kevinjogin/bizomat-site` and `kevinjogin/bizomat-cad`
  are public since 14 Nov 2026 (owner; private from 7 Nov): everything committed is readable by anyone, so never commit
  a secret, a token, personal data or a data dump (GitHub's secret scanning watches both; a history scan for keys and
  tokens found none that day). Public Actions minutes are free. Downloads stay on bizomat.ai (`/downloads/`, the R2
  bucket `bizomat-downloads`, `src/server/downloads.ts`; on Fly read with an Object Read only R2 token, 404 until the
  owner adds it: `docs/SITE-CAD-INTEGRATION.md` section 6), not GitHub releases. Before any work:
  `git fetch origin`, and confirm the working branch is at or ahead of `origin/main` with no unexplained local changes.
  Preserve uncommitted work on a backup branch before anything else.
- `kevinjogin/bizomat-cad` (formerly `jogkev-creator/CADOS`, same commits) is where CAD Automation is changed and
  tested (and its add-in and installer released); the `cad` group of `fly.website.toml` would be built from
  `apps/cad`, its exact copy. Since 4 Dec 2026 production CAD runs inside the `bizomat` app's work Machine, built from
  `apps/cad` (`docs/ops/CAD-MCP-BIZOMAT-CONSOLIDATION.md`); the Fly app `cados` is stopped, kept with its volume for the
  way back, and is deleted only with the owner's go-ahead. How the two apps work together: `docs/SITE-CAD-INTEGRATION.md`.
  `jogkev-creator/PMO` is where Project Management came from.
- Never merge older GoCore branches into `main`.

## Deployment

- **Two repositories, two Fly apps (owner, 9 Nov 2026):** this repository deploys only the Fly app `bizomat`
  (website, router, Project Management), with `fly.website.toml`, through `.github/workflows/bizomat-deploy.yml`: by
  hand, `confirm` = `DEPLOY`, repository secret `FLY_BIZOMAT_TOKEN` (a deploy token for `bizomat` only). Its preflight
  (`.github/scripts/fly-preflight.py`) stops any deploy that would add, remove or resize a Machine. Production, read
  from Fly on 9 Nov 2026: three Machines in syd (proxy shared-cpu-1x 256 MB, web and work shared-cpu-1x 512 MB) and
  the volume `work_data` (3 GB); `fly.website.toml` matches it exactly (the `cad` group of the earlier plan never ran
  and was removed). Never add a Machine, a process group or memory without the owner's approval. `fly.toml` and `wrangler.toml` are not deployed; the notes below about the single app
  and Cloudflare describe earlier plans.
- **No staging app (owner, 20 Nov 2026: "I don't need extra apps ... keep all minimal").** The Fly app
  `bizomat-staging` (19 Nov 2026) is retired: its workflow, `fly.staging.toml` and scripts are removed, its Machines
  were stopped and the owner deletes the app in Fly. Two Fly apps only: `bizomat` (3 Machines; CAD Automation inside work since 4 Dec 2026) and `cados` (1, stopped). A
  release is tested by CI (the website, the work app, the image and the local stack), a local end-to-end run where it
  needs one, then production's deploy with its own checks and the checks below. Never create another Fly app without
  the owner's approval. The image's `gate` role stays dormant (refused in any app not named `*-staging`).
- **CAD Automation into `bizomat` (6 Nov 2026; an earlier plan, not carried out: the `cad` group was removed from
  `fly.website.toml` on 9 Nov 2026 and CAD stays in the app `cados`, in ams):** the plan gave `fly.website.toml` a `cad`
  group (performance-1x, 2 GB, volume `cad_data` in syd, cados's settings). The cad role never starts the CAD server on a volume without CAD data (a
  holding page instead) and needs no server password. The data moves with `bizomat.ps1 move cad`
  (`infrastructure/migrate/cad/to-fly.mjs`, rehearsed by `infrastructure/migrate/test/cad-move/rehearse.sh` in CI); it
  switches the router's `UPSTREAM_CAD` itself, and `fly.website.toml` follows in a pull request (until then
  `deploy website` refuses). Retiring `cados` (`retire cados`, `delete cados`) is irreversible: only with the owner's
  go-ahead. Steps: `infrastructure/migrate/cad/README.md`.
- **Target:** one Fly.io app `bizomat` (Sydney) with process groups proxy, web, work and cad, deployed by
  a deploy workflow with an org-scoped token (earlier plan; the workflow now deploys `fly.website.toml`, see above). See `docs/BIZOMAT-DEPLOYMENT.md`.
  DNS changes (bizomat.ai, www.bizomat.ai, kevos.com, cados.kevos.com, work.kevos.com) are made by hand only after the
  new app passes its smoke tests; never automate them from CI. Its proxy routes bizomat.ai by path as the Worker does
  (`infrastructure/proxy/routes.mjs`; `CAD_PATHS` is one list, checked equal by the proxy's tests): `/cad` to cad,
  `/tasks` to work, the rest to web; `kevos.com`, `www.kevos.com` and `www.bizomat.ai` with 301 to the same path on
  bizomat.ai, and `cados.kevos.com` and the retired `work.kevos.com` by host (that rule stays in the code until a later
  clean-up). The apps take their prefix off themselves (`apps/cad/opensketch/canonical.py`,
  `apps/work/src/worker/mount.ts`).
- **Domains (owner, 22 Nov 2026: everything is BIZOMAT; no separate KEVOS brand or website is kept).** bizomat.ai is
  the only production domain; the other names answer for it, serve existing integrations or are retired. The state below
  is what public DNS and the hosts answered on 22 Nov 2026; `docs/BIZOMAT-DEPLOYMENT.md`, section 6, has the detail and
  the steps. DNS, Cloudflare, Brevo and Fly certificates are changed by the owner only, never from CI or this repository.
  - `bizomat.ai`: DNS only to the Fly app `bizomat` (the BIZOMAT platform).
  - `kevos.com`, `www.kevos.com` (the former domain): proxied by Cloudflare, which answers every address with 301 to
    `https://bizomat.ai/`, the homepage: the path and the query are dropped (a redirect set up in the kevos.com zone; its
    kind cannot be seen from outside). **Approved plan (owner, 22 Nov 2026):** both names move to the Fly app `bizomat`
    (certificates first, then DNS only), whose proxy already answers them with 301 to the same path and query on
    bizomat.ai (`/cad/` to `/systems/#engineering`) and HSTS (`infrastructure/proxy/routes.mjs`, tested in CI); then the
    Cloudflare redirect and whatever is left of the old Worker `throbbing-block-6c61` and its route are removed. The
    `kevos.com/api/*` exception (passed to the website, not redirected) stays until the contact form's and other
    callers' use of it has been looked into. Never call the path-preserving redirect done before the smoke test's
    kevos.com checks pass in live mode. Never change kevos.com's mail records (MX, SPF, DKIM, DMARC) in this work.
  - `www.bizomat.ai`: a CNAME to Brevo, because `www` is the branded subdomain of BIZOMAT's email sending in Brevo
    (`r.www` and `img.www` are its link-tracking and image names), so it serves no website. Never repoint it until
    Brevo's branded subdomain has moved to another name and the email links have been tested
    (`docs/email/brevo-invitation-link-troubleshooting.md`); then it becomes a DNS-only CNAME to `bizomat.fly.dev`,
    whose proxy answers 301 to bizomat.ai.
  - `cados.kevos.com`: CAD Automation's legacy hostname. Since 4 Dec 2026 DNS only to the Fly app `bizomat` (A and
    AAAA, the addresses of `bizomat.fly.dev`; certificate on `bizomat`), whose proxy sends it to CAD Automation in the
    work Machine. It stays until the integrations set up with it (AI connectors registered with
    `https://cados.kevos.com/mcp`, older add-ins and Companions) have moved to `https://bizomat.ai/cad` and been verified.
  - `work.kevos.com`: retired (no DNS record on 22 Nov 2026). Project Management is at `bizomat.ai/tasks` and inside the
    ERP, unchanged.
  - Nothing from this repository publishes to Cloudflare: `wrangler.toml` is the Worker `bizomat` (not deployed), and
    `scripts/deploy-guard.mjs` (its `[build]`) refuses any other name and any kevos.com route, because kevos.com is to
    reach the Fly proxy, never a Worker of this repository. The BIZOMAT website runs on Fly (`fly.website.toml`).
- **Cloudflare migration (owner's request, 6 Nov 2026; plan and progress in `docs/BIZOMAT-CLOUDFLARE-MIGRATION.md`):**
  bizomat.ai, CAD Automation in a Cloudflare Container, Project Management as its own Worker. **Production addresses
  (owner, 7 Nov 2026), the single source of truth (that doc, "Production addresses"):** the website `https://bizomat.ai`
  (Worker `bizomat`; www to answer 301 there, once Brevo has left it: Domains, above), CAD Automation `https://bizomat.ai/cad`, its MCP endpoint
  `https://mcp.bizomat.ai/mcp` (Worker `bizomat-mcp`, its own subdomain: the one exception to "no subdomains"),
  Project Management `https://bizomat.ai/tasks`. bizomat.ai only, no other domain. `wrangler.toml` is the
  Worker `bizomat`: zone routes `bizomat.ai/*` and `www.bizomat.ai/*`, which do nothing while those records are DNS only
  (the switch is turning them to Proxied; the way back is turning them back), `workers_dev` for checks before that,
  `TASKS` bound to `bizomat-tasks` and `CAD` to `bizomat-mcp` (CADOS `cloudflare/mcp`: the CAD server's container,
  its data folder in R2). `src/worker.ts` sends `CAD_PATHS` to the `CAD` binding when bound, else to the origin.
  `apps/work/wrangler.jsonc` env `bizomat` is the Worker `bizomat-tasks` (no workers.dev address; D1
  `bizomat-tasks-db`, R2 `bizomat-tasks-files` and KV created by name on its first deploy); its data comes from Fly
  with `apps/work/scripts/migrate/to-cloudflare.mjs`. `scripts/deploy-guard.mjs` runs before every wrangler build: it
  lets `npm run preview` through, refuses Workers Builds, and deploys only from the laptop tool
  (`BIZOMAT_DEPLOY=website`) from a clean checkout that is exactly origin/main. Nothing on Cloudflare is deployed yet;
  both Fly apps stay running until the owner approves their retirement.
- **Hosts (owner's decision, 5 Nov 2026): everything under bizomat.ai, no subdomains.** The website is the root;
  CAD Automation is `/cad` and Project Management `/tasks`. `src/worker.ts` (`routeApps`) passes `/cad/...` (and
  the CAD app's OAuth discovery and root program paths, `CAD_PATHS`) to the CAD app (the `CAD` binding, else the
  origin with `fetch(request)`), and `/tasks/...` to Project Management (the `TASKS` service binding, a redirect to
  work.kevos.com where it is not bound).
  The CAD Automation product page is `/cad-automation/`, because `/cad` is the application. No page or file of the site
  may take an application's path (tests/worker.test.ts). Today bizomat.ai's record still points (DNS only) at the
  `cados` Fly app; the Worker answers once the records are proxied. The steps, in order, are in
  `docs/BIZOMAT-DEPLOYMENT.md`, section 6a (today) and section 6 (the single app).
- **Incident, 8 Oct 2026:** a manual `wrangler deploy` from a stale checkout (145 commits behind) replaced the site
  with the old GoCore design. That is why manual deploys are restricted as above.
- Keep `cados.kevos.com` answering until its integrations have moved (Domains, above), and keep the stopped `cados`
  app, its volume and snapshots until the rollback window has passed (`docs/BIZOMAT-ROLLBACK.md`; snapshot retention
  30 days since 4 Dec 2026). The Cloudflare redirect on kevos.com stays until kevos.com
  reaches the BIZOMAT app. work.kevos.com is retired; whether the old `workos-platform-preview` Worker still exists in
  Cloudflare was not checked, and removing it is the owner's decision.

## Change control

- A Library content request changes only `src/content/reados-chapters/` (and its images) and, to place a chapter in a
  book, `src/utils/reados-collections.ts`. Never recreate `/insights/`. Website-level changes (layouts, components,
  CSS, logos, navigation, legal pages) need the owner's request.
- Stage files by explicit path; never `git add -A` or `git add .` for a release; inspect `git diff --cached --stat`.
- Documentation and project-memory changes go in their own commit.
- `npm run build` regenerates brand assets with `shared/brand/build.mjs`; it writes only files whose content changed.
  Never hand-edit the copies in the apps: change `shared/brand/` and run `npm run brand`. Its copies in `apps/cad` are CADOS's
  files too: a brand change that touches them goes to CADOS in the same form, then comes back with a sync (CI checks
  both `brand:check` and `scripts/sync-cad.mjs check`).
- No personal, client or confidential data in code, tests or docs. Never commit database dumps, data folders,
  uploaded files or secrets. Migration tooling prints counts, never row content.

## Rules for every page

- Plain language, short sentences, no emojis. Theme (owner, 13 Nov 2026): every page and application opens in the
  computer's system theme (light or dark); a choice made with the theme switch is remembered on that computer only
  (localStorage `bizomat-theme`, shared by the website and the apps under bizomat.ai), never on the account, so the same
  account on another computer follows that computer's system theme.
- One design system: tokens and components from `shared/brand/` (navy `#0a1f33`, teal `#0f766e`, mark `#14b8a6`,
  Oxanium headings, Inter Tight body). No third-party fonts, scripts or trackers.
- The CSP forbids inline styles: no `style=""`; scripts are hashed by `scripts/postbuild.mjs`.
- Animations explain a product, carry an "Illustration" label, and show a finished still under reduced motion
  (`src/components/visuals/`, `src/styles/visuals.css`). Real screenshots carry "Product screen" and use example data.
- Every page has one H1, a description of 50 to 200 characters, a canonical URL and valid JSON-LD (the build fails
  otherwise).

## Commands

```bash
npm ci                 # website dependencies
npm run verify         # astro check + tests + build (brand assets, Astro, Pagefind, postbuild checks)
npm run build:server   # Node server bundle for the Fly web process (after npm run build)
npm run brand:check    # brand copies in step across the website and both apps
```

Applications: `cd apps/work && npm run check` (and `npm run test:node`, `npm run test:e2e`);
`cd apps/cad && pytest -q && npm test` (and `bash solidworks/build.sh test` with the .NET 8 SDK).
Platform: `docker compose -f infrastructure/local/compose.yml up --build`, then
`node infrastructure/smoke/smoke.mjs http://127.0.0.1:8080` (hosts mode, chosen for a local address).

## After any production change

Check the public site, not just the build: `/`, `/systems/` (every system's toggle opens, for example
`/systems/#engineering-full`; `/systems/erp/`, `/systems/crm/` and the other system pages answer 301 to their section,
and each `guide/` to its guide's toggle), that the old product pages answer 301 there, the Knowledge Centre (`/learn/`,
its search, a guide's toggle such as `/learn/#procurement`, and `/learn/procurement/` answering 301 to it; open
without signing in), `/resources/`, `/tools/`, `/reados/` (open
without signing in),
`/engine-room/` (and that `/about/` and `/proof-of-work/` redirect to it), `/privacy/`, `/terms/`, `/disclaimer/`,
that `/system-preview/` (the retired design preview) answers 301 to `/systems/erp/`, `/robots.txt` and `/llms.txt`
(`docs/seo/README.md`), `/erp/` (BIZOMAT ERP, signed in, answering X-Robots-Tag noindex; the tools inside it at
`/erp/tasks/`, `/erp/crm/`, `/erp/finance/`, `/erp/company/`; `/system/` answers 302 there), and every new chapter URL.
Confirm the BIZOMAT wordmark and favicon, the navigation **Home, Systems, Resources, Marketplace, About, Contact** (owner,
14 Nov 2026; 20 Nov 2026: Learn is a group of the Systems menu, beside the systems; 25 and 26 Nov 2026: Marketplace, a
separate item after Resources; `tests/navigation.test.ts` checks the agreed design) with **AI Search** and one **Sign in** (BIZOMAT ERP only, owner 20 Nov 2026: one account, one sign-in;
never a second sign-in on the website), that a new visit opens in the
computer's system theme, and that AI
search answers. For the apps (`/cad/`, `/erp/`, and `/tasks/`, `/crm/`, `/finance/`, `/company/`, `/system/` on bizomat.ai) and the
other hosts, run the smoke test: `node infrastructure/smoke/smoke.mjs` (live mode, the default: every public host by
its real name, and the proxy's own health and readiness on `https://bizomat.fly.dev`, the only place they answer).
FAIL is a fault; BLOCKED is a check on a host still waiting for the owner's DNS or external change (today
`www.bizomat.ai` and kevos.com, Domains above), whose expectation stays as intended; it exits 1 on a failure and 2
when only blocked checks remain. Do not report anything as live until its public URL has been checked.
