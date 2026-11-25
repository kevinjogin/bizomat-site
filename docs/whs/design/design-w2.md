# BIZOMAT WHS Release W2: the registers (design)

> **In the repository (23 Nov 2026).** The migration is `apps/work/migrations/0043_whs_registers.sql`, its reverse
> `apps/work/migrations-reverse/0043_whs_registers.sql` (which also removes the flag's stored values and its
> `d1_migrations` line, as 0042's does); the check scripts are in `w2/` beside this file and run from the repository
> root. Changes made while building the shared scaffold:
> - 0043 has no trigger on INSERT: the move of the data to Cloudflare (`apps/work/scripts/migrate/to-cloudflare.mjs`)
>   replays rows as plain INSERTs and refuses such a schema (a closed talk's sign-ons would be refused again). The
>   three rules (no SDS row of an entry that names a product, no asbestos entry while the register states none is
>   identified, no sign-on to a closed talk) are guards in the same transaction, `W2_INSERT_GUARDS` in
>   `apps/work/src/worker/whs/util.ts`.
> - The action sources and the file kinds use the record names of the source table map and of the export:
>   `asbestos_register`, `emergency_plan` and `fa_kit` (not `asbestos`, `first_aid`, `kit`); the file kinds add
>   `first_aider` (a first aider's qualification document); the alert kinds add `sds_needed` (the goods receipt).
> - The register intervals and the retention words are in `whs/lists-w2.ts` (`REGISTER_INTERVALS`, `retentionOf`).

Design for the next Health and Safety release of BIZOMAT ERP (`apps/work`), 22 Nov 2026. A design, not a description of
what is built: `docs/whs/README.md` says what is live. Machine-readable plan beside this file: `design-w2.json`. The
migration and its reverse are in `w2/0043_whs_registers.sql` and `w2/0043_whs_registers.reverse.sql` (checked: they
apply on top of 0001 to 0042 in SQLite 3.53 with foreign keys on, `PRAGMA foreign_key_check` is clean, and the reverse
gives back the 0042 schema object for object; `w2/check_triggers.py` exercises every new trigger).

Inputs: `scope.md` (registers 1 to 4, 18 and 19, the cross-cutting needs and the Critic), `inputs.json`, the live WHS code
(`apps/work/src/worker/whs/*`, `apps/work/src/client/system/whs/*`, migrations 0026 and 0028), the company export's
`WHS_EXPORT` (branch `claude/jolly-cray-b85yew-r1`), and the Maintenance field release as the pattern (migration 0042,
`docs/maintenance/design/`).

Every legal reference below is **Not verified** in the product. Pinpoints are the Commonwealth numbering (WHS Act
compilation 16, WHS Regulations compilation 28) and the ACT-approved model codes, as the research read them;
safeworkaustralia.gov.au could not be reached, and the model Regulations were amended in 2025 (Critic I1), so any
pinpoint may differ in the model text or a jurisdiction. BIZOMAT never decides notifiability, classification, whether
material is asbestos or whether anything is adequate, never submits anything to a regulator, and never calls a business,
the product or its rules compliant, certified or verified.

## 1. Decisions this design follows

| # | Owner's decision (22 Nov 2026) | What the design does |
| --- | --- | --- |
| 1 | On for everyone inside the Health and Safety module switch; no flag for the registers; email or outside access behind a flag that ships off | Everything ships inside `moduleGate('whs')`. One new flag, `whs_reminder_emails` (email copies of register reminders), off. Nothing opens access to people outside the company: printed copies are browser prints, QR codes open the ERP address and need sign-in, copies given to contractors are recorded, never sent. |
| 2 | W2 (incident record details s 38 and s 39, emergency plans and drills, chemicals with SDS, asbestos with plans) plus first aid and consultation with safety talks | 22 features in six groups (section 3). The generic CSV import of the research's framework is left out (Critic H1); the chemicals register keeps its own import. |
| 3 | Chemicals: both the product master and WHS-only entries, one source of truth per field | The product master gains a hazardous chemical flag and owns its safety data sheets (`erp_sds` rows with `product_id`), each carrying the classification as given on it. A WHS-only entry holds the same identity fields itself and its own SDS rows (`erp_sds` with `chemical_id`). Database checks keep each field in exactly one place (section 5.3). |
| 4 | Every member reads the chemicals register and SDS, asbestos register and plan, emergency plans; printable copies; QR always needs sign-in; editing stays with WHS staff | Reads use the existing `report` capability (every person in the company). A new `registers` capability (WHS manager, WHS officer, ERP administrator) edits. A "Safety information" page per site for everyone; printable pages for people without an account. |
| Critic A | Privacy | Health information (help to evacuate, first aid needs, treatment records, per-person incident health) in tables of their own, with consent where the person shares it, read only by health officers, the person, and the named wardens or first aiders of that person's sites; never in the company export; frozen names; nothing deleted automatically. |
| Critic B | Claims and Not verified | Retention reads "Kept at least until <date> (Not verified: <pinpoint>)"; BIZOMAT's own floor is "keep everything"; no screen says "statutory", "the law requires", "as required by" or "required by law" (added to `tests/whs-claims.test.ts`); jurisdiction-only fields appear because a pack rule says so; Victorian sites show no model-law reference. |

## 2. What is out of scope (and stays labelled Planned or not mentioned as working)

- Deciding whether an incident is notifiable, a chemical hazardous, material asbestos, or a plan, kit, first aider
  ratio or consultation adequate. Submitting or sending anything to a regulator, an insurer, an emergency service or a
  contractor (copies are recorded only).
- Classifying chemicals, writing or changing an SDS, fetching SDS from suppliers, exposure standards or limits, the
  Schedule 11 manifest and placards, air and health monitoring (W5). Posting stock values (unchanged: planned).
- Licensed asbestos removal records of a removalist, air monitoring during removal, demolition and other notices given
  to the regulator (W3), the r 454 and r 455 emergency demolition notices (W3; Critic C3).
- Alarm or building systems, contacting emergency services, major hazard facility plans (specialised, not built).
- First aid training delivery; clinical records beyond the first aid given; People and HR training records for first
  aiders (decision 5 is still open: WHS keeps its own qualification dates in W2, section 11).
- HSRs and work groups, committees, notices received, training and licences (W3); plant, equipment tests, permits and
  construction records, and the 2-year retention extension of linked permits and SWMS (W4); psychosocial and manual task
  worksheets, inspections and audits, contractors, PPE, procedure acknowledgement, the obligations register (W6).
- Retention holds inside Maintenance, Training or People (W4, Critic G3). Any deletion list or automatic deletion
  (Critic G2): deletion stays with R7's deletion gate and legal review.
- Activating the December 2025 incident categories; Victorian OHS record duties (not researched).
- A server PDF, public pages, offline field work, email copies of reminders while the flag is off.

## 3. Features

Each line: what it does, then its basis (Not verified in the product).

### F. Foundation (stream A)

1. **Registers overview.** A "Registers" page for WHS readers listing each register of this release with its record
   counts, what is due (reviews, kit checks, drills, qualifications), what is missing (no current SDS, no plan document,
   no first aider at a site), its legal references for the company's site jurisdictions, and the registers of later
   releases labelled Planned. Never a score, a percentage or a compliance word. *Basis: register definitions in
   `whs/registers.ts` (scope "Cross-cutting: Register framework"; Critic D4 folds the specialised and obligations lists
   into this page).*
2. **Retention shown on every record, nothing deleted.** Each record of the new registers (and each incident) shows the
   earliest date the law read would allow disposal: "Kept at least until 22 Nov 2031 (Not verified: WHS Act s 38(7))",
   or "Held: the period runs from the day notice is given, once the submission is recorded" (an unknown start event
   holds the record, Critic G1), or "No period found in the law read (Not verified: WHS Regulations r 43(2))", or, for
   health information, "No period found in the WHS laws read; health records laws may set one (not researched)". BIZOMAT's
   own rule is to keep everything (Critic B2): no retention rule decides anything, the database refuses DELETE on every
   register table except in the example company's removal, long-retention records keep a frozen name, and there is no
   list of records "past retention" (Critic G2). The seed adds version 2 of each `<pack>.retention` rule as a draft on
   the Act instrument with pinpoint s 38(7) (Critic B3; the active version 1 is not edited), and the ACT-approved and
   model codes read in the research as Not verified instruments. *Basis: WHS Act s 38(7) [one check]; r 43(2), r 346(1)(b),
   r 425(2) (no period); first aid code s 3.6 (health records law).*
3. **Review dates and reminders.** Each register's review and check intervals are company settings pre-filled with
   BIZOMAT's suggestion and its Not verified reference (drills 12 months, kit checks 12 months, CPR 12 months, first aid
   renewal 36 months, chemical control review 60 months, asbestos register and plan review 60 months, emergency plan and
   first aid arrangement review 12 months as BIZOMAT's suggestion, SDS age 60 months "noted by the SafeWork SA template,
   not a legal rule", health information review 12 months). A due date is the company's setting, never "a legal
   deadline"; a legal deadline is shown only from an active, verified rule, else "check with the regulator". Reminders
   go to in-app alerts (dedupe keys), My Work and the dashboard, from the 15-minute run and when the dashboard opens;
   email copies only with `whs_reminder_emails` on, never for the example company. *Basis: r 352(d), r 430(1)(e) (5 years);
   work environment code ch 5 and App B (12-monthly drills); first aid code s 3.1, s 3.5.*
4. **Safety information for everyone, printable copies and QR labels.** A "Safety information" page per site for every
   person in the company: the active emergency plans (coordinator, wardens and their agreed contacts, assembly points,
   alarms, numbers, procedures), the first aiders and kits, the hazardous chemicals with their current SDS, and the
   asbestos registers with their plans. Read only. Each has a printable A4 page (browser print, no server PDF) for
   people without an account, and QR labels (kits, plans, site registers, talk sign-on) that hold the ERP address and
   need sign-in. *Basis: r 346(3), r 344(3) and code s 2.2 (readily accessible); r 427(1), r 429(5); work environment code
   (display the evacuation procedure); first aid code s 3.4, s 3.6, s 3.7 (first aiders' names and locations).*
5. **Register lists, reviews, copies given and label checks.** Every register list has filters and `?format=csv`
   (through `csvResponse`: formula cells escaped, the person's scope). One shared append-only log each for reviews
   (with trigger, HSRs consulted, outcome, contact person), copies given (to a supplier or a name, purpose, method) and
   label checks. *Basis: r 352, r 426, r 430 (review triggers); r 427(2), r 449, r 361(2) (copies); r 341-342, r 424 (labels);
   SafeWork SA register template headings (Critic E1, not checked).*

### I. Notifiable incident record (stream A)

6. **Notice details and what followed.** The submission record gains the details given by telephone (s 38(4)(a)),
   frozen with it. How notice was given is worked out from the existing method (phone: by telephone; online form or
   email: in writing), never stored twice. An append-only follow-up log records: the regulator asked for written notice
   (or said none is needed), written notice sent (copy attached), details or acknowledgement received (s 38(6), only for
   telephone notice with no written notice required), another business that shares the duty notified with the reference
   it passed on, the principal contractor told. Report "Notifiable incident records" (notice date, how given, kept at
   least until, written notice awaited). *Basis: s 38(3)-(6) [one check; s 38(6) corrected]; WorkSafe WA guideline (several
   PCBUs); NSW housing pack Form 10 (principal contractor).*
7. **Site preservation record.** One per incident: what was preserved and from when, the inspector's attendance (name as
   written), when and how the site was released, and what was done to help the injured, make safe or for police. Changed
   with history until the incident closes. *Basis: s 39 [not checked; no record duty].*
8. **People of an incident.** Each person injured, ill or exposed: a member or a name (always a frozen name), their
   employer (this company, a contractor or labour hire business from the supplier master, a visitor), their own outcome,
   body part and nature; optional national coding from the company's own code lists (none seeded); and fields some
   jurisdictions add (address, age at injury, occupation, industry, date reported to the insurer), shown only for sites
   whose pack has an active `record_fields` rule (seeded for New South Wales, Not verified) and only to WHS staff. Each
   person's health details (treatment, referral, medical document received, injury management, return to work
   coordinator, days lost) for health officers only; `whs_health` stays for earlier incidents. Reports: register of
   injuries for those sites (print and CSV, WHS staff), coding counts (no names). *Basis: Critic D2, E2; NSW WIM Act s 63 as
   stated by SafeWork NSW [not checked]; TOOCS headings (ABS 2021) [a statistics standard, not law].*

### C. Hazardous chemicals (stream B)

9. **Product master hazard fields.** Products gain "Hazardous chemical: Yes, No, Not stated", a filter, and a Safety
   data sheets panel listing every version with the classification as given on each (signal word, hazard classes,
   hazard statements, pictogram codes, transport details) and its files. Product editors and WHS staff add versions;
   everyone who reads products reads them. Not under engineering change orders (section 5.3). *Basis: owner decision 3;
   r 344 (obtain the current SDS, do not change it).*
10. **Chemicals register.** Entries that name a product (identity, suppliers, SDS and classification read from the
    product master; quantity on hand read live from Inventory by location) or WHS-only entries holding the same fields;
    places (a site and area, or an Inventory location rolled up to its warehouse's site), largest quantity kept, use,
    PPE, an exception with its reason (in transit; a consumer product), added and discontinued dates, the chemical risk
    assessment linked. A WHS-only entry can later be linked to a product: its SDS move to the product in one
    transaction, never copied. *Basis: r 346(1)-(4) [two checks]; code s 1.6 (update when introduced or discontinued).*
11. **SDS library and lists.** Versions with issue date, date obtained, current or superseded, a translation marked as
    not part of the original; lists of entries with no current SDS, SDS older than the company's set age, no linked
    risk assessment, stock held where the register names no place. A goods receipt of a hazardous chemical with no
    current SDS alerts WHS staff in the app (never blocks the receipt). *Basis: r 344(1)-(6), r 345 [two checks; amended SDS
    due no later than the first supply after the amendment].*
12. **Label checks and control reviews.** Label checks by place; control reviews of an entry with their trigger, and a
    "control review suggested" prompt when a new SDS is added or the register entry changes, plus the 5-yearly review
    as the company's interval. *Basis: r 341-343 (labels), r 351-352 [two checks]; r 352(c) reads "exposure limit" from
    1 Dec 2026 (F2026L01508), shown only in the reference text.*
13. **Register by site: review, print and import.** Per-site register reviews (date reviewed, by whom, contact person);
    a printable register per site with QR; CSV export; CSV import of entries with a dry run, references by product
    number or SKU, site code and location code, never creating products, sites or locations. *Basis: SafeWork SA register
    template, NSW housing pack Form 09 [templates, not checked]; Critic E1.*

### A. Asbestos (stream C)

14. **Asbestos register by site.** A register per building or area of a site, kept by this company or by another person
    with management or control (name, copy received on); entries, or a dated statement that no asbestos is identified
    with the basis relied on (never both: enforced in the database). Entries: identified (competent person, sample and
    laboratory as written) or assumed, material and type, friable or not, condition, location, inaccessible area,
    photos and documents. *Basis: r 422-425 [two checks], r 421(2); Critic C6 (who holds the register).*
15. **Status, labels, removal and reviews.** Present, sealed, enclosed or removed; removal names the date, the
    Maintenance work order and the removalist from the supplier master, the clearance inspection after removal where
    one was done (date, who, the document attached: plain labels, never the word the claims test forbids), and the
    Environment record of the waste; label checks; register reviews with their triggers. *Basis: r 424, r 426 [two checks],
    r 473-474 [two checks; r 474 does not say who keeps the clearance document]; Critic C6, D7.*
16. **Copies, handover and plans.** Copies given before work, before demolition or refurbishment, or on request;
    handover to the next person with management or control (and the copy received from the previous one); the asbestos
    management plan and the naturally occurring asbestos plan as Controlled documents (read only) with WHS plan reviews
    (triggers of r 430(1), an HSR's request, the 5-yearly review). *Basis: r 427-429 [two checks], r 430-434 [two checks],
    r 449; asbestos code ch 3-4 and App D.*

### E. Emergency plans (stream C)

17. **Emergency plan per site.** One active plan per site and area: the procedures checklist (response, evacuation,
    notifying emergency services, medical treatment and assistance, communication), the plan document as a Controlled
    document (read only), the coordinator and wardens (members or names, with the contacts they agreed to show),
    alarms, emergency and after-hours numbers, assembly points, where the evacuation procedure is displayed, what was
    considered (the work and hazards, size and location, the people), testing and its interval, the emergency equipment
    as Maintenance assets (read only), training (a Training course, read only). A printable evacuation summary with QR.
    *Basis: r 43(1)-(4) [two checks]; r 361(2)-(3) [two checks]; work environment code ch 5, s 5.1, App B [two checks].*
18. **Drills on a phone, reviews and copies.** Drills and tests recorded on a phone by WHS staff, the coordinator or a
    warden (kind, what was tested, people, time to evacuate, findings, whether it went as planned), each sent once;
    findings become WHS actions (source drill). Plan reviews with HSRs consulted; the copy given to the emergency service
    organisation and its written recommendation as a review trigger. *Basis: r 43(1)(b); work environment code App B;
    r 361.*

### H. First aid and personal health information (stream D)

19. **First aid arrangements and first aiders.** Per site: the needs assessment (workers and shifts, the work and its
    hazards, injuries in the last 12 months counted from the incident register, distance to services, first aiders,
    kits, modules and facilities needed, rooms). First aiders: a member or a name, areas, shifts, the contacts they agree
    to show, the qualification as on the statement of attainment, attained and last CPR dates and the document, with
    renewal reminders; shown to everyone (names, areas, contacts), dates to WHS readers and the first aider. *Basis: r 42
    [two checks, no record duty]; first aid code s 3.5, s 3.6 (list of first aiders: Critic F4), s 3.4, s 3.7, App D.*
20. **Kits and kit checks on a phone.** Kits with location, kind, modules and the person responsible; checks after a use
    or at the interval, on a phone (everything present and in date, items replaced, expiry dates noted, the typed name
    and an optional drawn signature, never called a verified electronic signature), append-only and sent once; QR label
    on the kit opens its check. *Basis: first aid code s 3.1 (after each use or at least every 12 months, signed and dated
    inventory) [two checks].*
21. **Treatment records and health information for emergencies.** First aid treatment (health information) recorded by
    health officers or active first aiders, read only by health officers, the first aider who recorded it while they
    are an active first aider, and the person treated; WHS readers see counts by month without names. A treatment for an
    injury caused by work is also reported as an incident (outcome first aid only) and linked, so no treatment detail is
    held twice (Critic D1). People share help needed to evacuate or a first aid need for an emergency only with consent:
    they record it themselves (the form names who will read it before they save) or a health officer records it with the
    consent given in writing or by word. Read by the person, health officers and the named wardens (evacuation) or
    active first aiders (first aid needs) of the person's sites; withdrawing consent clears it at once. *Basis: first aid
    code s 3.6 (treatment records; health information confidential, given to first aiders with consent) [two checks];
    Critic A3, A4, A5.*

### K. Consultation (stream D)

22. **Consultation records and safety talks with sign-on.** Consultation records: the safety matter and the records it
    concerns, who was affected, who took part (members, HSRs, names), when, where, how and who led it, the key issues,
    the decision and why, actions (source consultation), displayed or not, confidential or not. Safety talks: topics,
    presenter, notes and feedback, with members signing themselves on from a phone (or a QR code shown by the
    presenter) and the presenter adding names of people without accounts; closed talks are kept as they are; a
    printable sign-on sheet. *Basis: consultation code s 3.6 and App B [two checks: no general duty to document; good
    practice]; WHS Act ss 46-49 [not checked]; construction code (toolbox talks) [not checked]; SafeWork NSW Record of
    Consultation, SafeWork SA safety discussions record [templates].*

## 4. Access

### 4.1 Capabilities (`apps/work/src/worker/whs/access.ts`)

One new capability; the rest reuse what is live.

| Capability | Roles | Used for |
| --- | --- | --- |
| `report` (live) | every person in the company (not people who only share a tool) | Read the Safety information, the chemicals register and SDS, asbestos registers and plans, emergency plans, first aiders and kits, open safety talks; sign on to a talk; share and withdraw one's own health information for emergencies |
| `registers` (new) | `whs_manager`, `whs_officer`, `erp_admin` (and the one person of a one-person company) | Add and change entries of every W2 register; record reviews, copies given, label checks, drills, kit checks, talks and consultations; link SDS and products |
| `approve` (live) | `whs_manager`, `erp_admin` | The dated "no asbestos identified" statement and its withdrawal; handing over or archiving an asbestos register; activating and retiring an emergency plan |
| `manage` (live) | `whs_manager`, `erp_admin` | Register intervals, the warehouse to site mapping, the company's code lists |
| `view` (live) | WHS staff, HSRs, health officers, executives, ERP administrators | The Registers overview; reviews and copies given; first aiders' qualification dates; treatment counts; quantities on hand (also Inventory viewers) |
| `assess` (live) | `whs_manager`, `whs_officer`, `erp_admin` | People of an incident and their jurisdiction fields; the site preservation record; the register of injuries |
| `notify` (live) | `whs_manager`, `erp_admin` (and the notice's responsible person, as today) | Notice follow-ups; telephone details with the submission |
| `health` (live) | `health_officer` (and the one person of a one-person company) | Per-person incident health; every treatment record; every shared health need; recording a need on someone's behalf with consent |
| `consult` (live) | WHS staff, HSRs, health officers, ERP administrators | Consultation comments on the new records |
| `confidential` (live) | as today | Confidential consultation records |

Per-record rights (worked out on the server, never from the client):

- **Warden of a site:** a member named with a warden role (chief warden, warden, deputy warden) on an active emergency
  plan of that site. Records a drill of that plan; reads the help to evacuate shared for that site.
- **Coordinator of a plan:** records a drill of that plan.
- **First aider of a site:** an active `whs_first_aiders` row with their account. Records treatment (any site of the
  company), reads their own treatment records while active, reads the first aid needs shared for that site.
- **Kit responsible:** records a check of that kit.
- **Presenter of a talk:** changes the talk while open, adds and removes names, closes it.
- **Participant of a consultation:** reads that record (also every member when it is displayed and not confidential).
- **Product editors** (`products.edit`: engineer, engineering approver, ERP administrator) and WHS `registers` holders
  add and correct a product's SDS. Everyone with `products.view` reads them in Products; everyone in the company reads
  them through WHS.

New scope helpers in `access.ts` (all SQL, each statement scoped by `company_id`): `wardenSites(db, a)`,
`firstAiderSites(db, a)`, `healthNeedScope(a, sites, alias)`, `treatmentScope(a, alias)`, `consultationScope(a, alias)`,
`talkRights(db, a, talk)`, `kitRights(db, a, kit)`, `drillRights(db, a, plan)`, `canEditSds(erp, whs)`.

### 4.2 The every-member read rule

Reads of the registers the owner listed use `report`, so every person in the company reads them; people outside the
company and people who only share a tool get 404, as today. The answers are trimmed for people without `view`: no
quantities on hand (unless they read Inventory), no reviewers' or recorders' details beyond names on the record, no
qualification dates of other people, no copies-given log, and never any health information. A plan document linked to
an asbestos register or emergency plan must be a Controlled document whose "Who may read it" is "Everyone in the
company" or "Anyone", so every member can open it in Controlled documents (WHS refuses another setting with a plain
message).

### 4.3 Health information with consent

| Record | Who records it | Who reads it | Consent |
| --- | --- | --- | --- |
| Help needed to evacuate (`whs_health_needs`, kind evacuation) | The person themself; or a health officer on their behalf | The person, health officers, the named wardens (members) of the person's chosen sites | In the app by the person (the form names the readers before saving), or in writing (document as a health file) or by word, with the date and who recorded it |
| First aid need (kind first_aid) | As above | The person, health officers, active first aiders (members) of the chosen sites | As above |
| First aid treatment (`whs_fa_treatments`) | Health officers; active first aiders | Health officers; the first aider who gave or recorded it while active; the person treated (member) | Not consent-based (a record of care given); counts only to WHS readers |
| Per-person incident health (`whs_incident_people_health`) | Health officers | Health officers | As `whs_health` today |

Withdrawing consent (the person or a health officer) clears the shared text in the same statement (a database CHECK)
and keeps only that it was withdrawn and when; a withdrawn record never becomes active again (a trigger). Alerts, My
Work, history lines, search text and exports never carry health information: a history line says "Health information
for emergencies shared" or "withdrawn", with no value.

### 4.4 Members v2 gate (`company/members-gate.ts`, flag `company_members_v2`, off)

- `WHS_RECORDS` gains `chemicals` (`whs_chemicals.created_by`), `asbestos` (`whs_asbestos_registers.created_by`),
  `emergency` (`whs_emergency_plans.created_by`), `consultations` and `talks` (`created_by`).
- The safety exceptions (read-only members may still act) gain: `POST /whs/c/<co>/talks/<id>/sign-on`,
  `POST /whs/c/<co>/health-needs/mine` and `POST /whs/c/<co>/health-needs/<id>/withdraw` (the route lets only the person
  or a health officer withdraw).

## 5. Data model: migration 0043

File `apps/work/migrations/0043_whs_registers.sql`, reverse `apps/work/migrations-reverse/0043_whs_registers.sql` (full
text in `w2/`, and in `design-w2.json`). 29 new tables (28 `whs_` and `erp_sds`), three new columns on earlier tables
(`erp_products.hazchem`, `whs_reg_notices.phone_details`, `whs_settings.registers_json`), indexes and triggers only.

### 5.1 Tables

| Table | What | Protection |
| --- | --- | --- |
| `whs_done` | Once-only keys and the failIf guards of WHS (as `mt_done`) | key NOT NULL |
| `whs_reviews` | Reviews of any register record (entity_type, entity_id, site, trigger, HSRs consulted, outcome, contact person, frozen reviewer name) | append-only, no delete |
| `whs_label_checks` | Label and sign checks (chemical by place, asbestos entry) | append-only, no delete |
| `whs_copies_given` | Copies given (asbestos register or plan, emergency plan to the emergency service), to a supplier or a name | append-only, no delete |
| `whs_warehouse_sites` | Which site each Inventory warehouse is at (WHS's mapping; `erp_warehouses` unchanged) | a mapping |
| `whs_code_lists` | The company's national-coding lists (no codes seeded) | archived, no delete |
| `whs_notice_followups` | What followed a notice (written notice asked and sent, acknowledgement, another business, principal contractor) | append-only, no delete |
| `whs_incident_preservation` | The site preservation record, one per incident | no delete; frozen by the code once the incident closes |
| `whs_incident_people` | Each person of an incident with outcome, coding and jurisdiction fields | no delete (marked removed with a reason) |
| `whs_incident_people_health` | Health details per person (health officers) | no delete |
| `whs_chemicals` | Register entries: product-linked or WHS-only | no delete; the product never changes once set; CHECKs keep identity in one place |
| `whs_chemical_places` | Site and area, or Inventory location; largest quantity kept | no delete (marked removed); exactly one of site or location |
| `erp_sds` | Safety data sheet versions of a product or of a WHS-only entry, with the classification as given | file never replaced; superseded kept; one current per product or entry; no delete; an entry naming a product has none |
| `whs_asbestos_registers` | Register per site and building, holder, statement, plans, handover | no delete; one active per site and building; statement only with no entries left (trigger) |
| `whs_asbestos_items` | Identifications with status, removal, clearance inspection, waste record | no delete; removed is final; none while the statement stands (trigger) |
| `whs_emergency_plans` | Plan per site and area with its checklist, document, coordinator and settings | no delete; one active per site and area |
| `whs_plan_people` | Chief warden, wardens, deputies, contacts | no delete (marked removed) |
| `whs_drills` | Drills and tests | no delete; client_key once-only |
| `whs_fa_arrangements` | Needs assessment per site | no delete |
| `whs_first_aiders` | First aiders per site | no delete (ended); one active per site and member |
| `whs_fa_kits` | Kits | no delete (retired) |
| `whs_fa_kit_checks` | Kit checks | append-only, no delete; client_key once-only |
| `whs_fa_treatments` | First aid treatment (health) | no delete |
| `whs_health_needs` | Shared health information for emergencies, with consent | no delete; withdrawal clears the text (CHECK) and is final (trigger) |
| `whs_health_need_sites` | The sites a shared need applies to | a mapping |
| `whs_consultations` | Consultation records | no delete; confidential ones are never displayed (CHECK) |
| `whs_consultation_people` | Who took part | no delete (marked removed) |
| `whs_talks` | Safety talks | no delete; a closed talk is kept as it is (trigger) |
| `whs_talk_attendees` | Sign-ons | no delete (marked removed while open); one per member; none after closing (triggers) |

Conventions kept from 0026 and 0042: `(company_id, id)` keys and foreign keys to `mt_sites`, `mt_assets`,
`mt_work_orders`, `erp_products`, `erp_suppliers`, `erp_locations`, `erp_warehouses`, `erp_objects` (Controlled
documents, Training courses, Environment records) and `whs_incidents`; kinds as labels in code with length checks;
statuses CHECKed; ALTER TABLE columns without CHECKs (written only by the code, as 0042 did). In append-only tables the
account columns keep `ON DELETE SET NULL` and the triggers name the content columns only, so an account can still be
deleted while the frozen name stays (checked in `w2/check_triggers.py`).

### 5.2 Numbering (`whs/util.ts` NUMBERING)

`CHM-` chemicals, `ASB-` asbestos registers, `EP-` emergency plans, `DRL-` drills, `KIT-` kits, `FA-` treatments,
`CON-` consultations, `TLK-` talks (five digits, four for EP- and KIT-, through `nextNumber` and `whs_counters`).

### 5.3 Chemicals: one source of truth for each field

| Field | Product-linked entry | WHS-only entry |
| --- | --- | --- |
| Number, name, SKU, manufacturer, unit | `erp_products` (read) | `whs_chemicals.name`, `manufacturer` |
| Suppliers | `erp_product_suppliers` (read) | `whs_chemicals.supplier_id` or `supplier_name` |
| Hazardous chemical yes or no | `erp_products.hazchem` (set to yes when the product is added to the register and was not stated; refused if No) | implied by the entry |
| SDS versions and files | `erp_sds` with `product_id` | `erp_sds` with `chemical_id` |
| Classification (signal word, hazard classes and statements, pictograms, UN number, class, packing group) | the current `erp_sds` row of the product | the current `erp_sds` row of the entry |
| Places, largest quantity kept, use, PPE, exception, added and discontinued, label checks, control reviews | `whs_chemicals`, `whs_chemical_places`, `whs_label_checks`, `whs_reviews` | the same |
| Quantity on hand by location | `erp_stock` live (never stored) | none |

Enforced in the database: a product-linked entry's own identity columns must be empty (CHECK); `erp_sds` holds exactly
one of `product_id` and `chemical_id` (CHECK); an entry naming a product cannot get SDS of its own (trigger); linking a
WHS-only entry to a product is refused while any of its SDS rows still names the entry (trigger), so the link
transaction re-keys them to the product (`UPDATE erp_sds SET product_id = ?, chemical_id = NULL`: the same rows, no
copy), superseding the entry's current version if the product already has one; an entry never goes back from a product
(trigger); one entry per product (unique index); one current SDS per product or entry (partial unique indexes); a
place has a site or an Inventory location, never both (CHECK), the location's site coming from `whs_warehouse_sites`.

**Change control.** Product header fields are changed by product editors without a change order today, and this stays
so for the hazard flag. SDS versions are not tied to engineering revisions or change orders: an SDS describes the
material as supplied, not the company's design, and its own versions (append-only rows, the file never replaced, a
superseded version frozen) are its change history; a transcription error in the current version is corrected with its
before and after in the product's history (`erp_events`, `product_id`) and, for a register entry, in `whs_events`. A
company that makes a hazardous product itself prepares its SDS outside BIZOMAT (BIZOMAT does not write SDS) and adds it
as a version.

### 5.4 The company export (`WHS_EXPORT`, `compliance/export.ts`)

| Table | Export |
| --- | --- |
| `whs_done`, `whs_warehouse_sites`, `whs_code_lists` | all |
| `whs_reviews`, `whs_label_checks`, `whs_copies_given` | filtered: `openRecord(entity_type, entity_id)` |
| `whs_notice_followups`, `whs_incident_preservation`, `whs_incident_people` | filtered: `openIn('whs_incidents', 'x.incident_id')` |
| `whs_chemicals`, `whs_chemical_places` | all |
| `whs_asbestos_registers`, `whs_asbestos_items` | all |
| `whs_emergency_plans`, `whs_plan_people`, `whs_drills` | all |
| `whs_fa_arrangements`, `whs_first_aiders`, `whs_fa_kits`, `whs_fa_kit_checks` | all |
| `whs_consultations` | filtered: `x.confidential = 0` |
| `whs_consultation_people` | filtered: `openIn('whs_consultations', 'x.consultation_id')` |
| `whs_talks`, `whs_talk_attendees` | all |
| `whs_incident_people_health`, `whs_fa_treatments`, `whs_health_needs`, `whs_health_need_sites` | never: health information (only health officers, the person and the named wardens or first aiders read it) |
| `erp_sds` | with the ERP tables (not WHS_EXPORT): no confidential content |

`openRecord` and `COMPANY_LEVEL` gain the new kinds: company-level (`chemical`, `chemical_register`, `sds`,
`asbestos_register`, `asbestos_item`, `asbestos_plan`, `emergency_plan`, `drill`, `fa_arrangement`, `first_aider`,
`fa_kit`, `kit_check`, `talk`, `asset`, `code_list`, `warehouse`), `consultation` through `openIn`, `incident_person`
through its incident, and the health kinds (`fa_treatment`, `health_need`, `person_health`) never (the existing `ELSE
0`). `openSource` for actions gains `consultation`. `test/compliance.test.ts` already fails on a `whs_` table not in the
list; it gains a check that no health table is exported.

### 5.5 Example company removal (`system/example.ts`)

The WHS block (which runs before Maintenance and the ERP) deletes, first and in this order: `erp_sds`,
`whs_talk_attendees`, `whs_talks`, `whs_consultation_people`, `whs_consultations`, `whs_health_need_sites`,
`whs_health_needs`, `whs_fa_treatments`, `whs_fa_kit_checks`, `whs_fa_kits`, `whs_first_aiders`, `whs_fa_arrangements`,
`whs_drills`, `whs_plan_people`, `whs_emergency_plans`, `whs_asbestos_items`, `whs_asbestos_registers`,
`whs_chemical_places`, `whs_chemicals`, `whs_incident_people_health`, `whs_incident_people`,
`whs_incident_preservation`, `whs_notice_followups`, `whs_code_lists`, `whs_warehouse_sites`, `whs_copies_given`,
`whs_label_checks`, `whs_reviews`, `whs_done`; then the existing list. The R2 keys of `erp_sds` (file and translation)
join the files removed.

## 6. Server: files, routes, validation, races

All routes under `/api/whs/c/:company` (behind `moduleGate('whs')`) unless marked ERP. Validation with zod (dates
`YYYY-MM-DD`, a record of the past never in the future beyond today in the person's time zone, text limits as the
columns); every id checked to belong to the company (400 "Choose a ... of this company"); people must be members
(`assertPerson`), free-text names only for people without an account; 404 for records the person may not see.

### 6.1 Stream A: `registers.ts`, `reminders.ts`, `lists-w2.ts`, `file-kinds.ts`, `incident-records.ts`

| Route | Who | Rules and races |
| --- | --- | --- |
| `GET /registers` | view | Counts, due, missing, references for the company's site packs, Planned registers; no score |
| `GET /safety-info?siteId=` | report | Per site: active plans, first aiders, kits, chemicals with current SDS, asbestos registers; trimmed DTO; links to print pages |
| `GET /reviews?entityType=&entityId=`, `POST /reviews` | the entity's read rule; registers to write | `entityType` in the review kinds; trigger in that kind's list; `reviewedOn` not future; frozen reviewer name |
| `POST /copies` | registers | `entityType` asbestos_register, asbestos_plan, emergency_plan; supplier of the company or a name |
| `POST /label-checks` | registers | `entityType` chemical (with an optional place of that entry) or asbestos_item |
| `GET /qr?for=<kind>:<id>` | report | SVG from `erp/qr.ts`, holding `https://<host>/erp/c/<co>/whs/...`; kinds kit, plan, chemicals-site, asbestos, talk |
| `PUT /settings/registers` | manage | Whole months 1 to 120 per interval; unchanged values write nothing |
| `PUT /warehouse-sites/:warehouseId` | manage | Warehouse and site of the company; `siteId: null` removes the mapping |
| `GET /code-lists`, `POST /code-lists`, `PATCH /code-lists/:id` | view; manage | Unique per list and code (409); archive, never delete |
| `GET /my-work` (extended) | signed in | Adds kit checks due (responsible), drills due (coordinator), my first aid renewals, my open talks, my health information review, reviews due (WHS managers: counts) |
| `GET /summary` (extended) | report | Adds `registersDue` for WHS readers |
| `POST /incidents/:id/notification/:notice/submission` (extended, `incidents.ts`) | notify or responsible | Accepts `phoneDetails` (asked for when the method is phone); frozen afterwards by trigger |
| `GET /incidents/:id/record` | as the notification today (`seesAll`) | Notice details with how notice was given (worked out), follow-ups, preservation, people (jurisdiction fields only to assess), retention |
| `POST /incidents/:id/notification/:notice/followups` | notify or responsible | Only after a notifiable decision; `onDate` from the incident's date to today; kinds from `NOTICE_FOLLOWUPS` |
| `PUT /incidents/:id/preservation` | assess or the notice's responsible person | Upsert in one statement; failIf the incident is closed (409) |
| `POST /incidents/:id/people`, `PATCH /incidents/:id/people/:pid`, `POST .../:pid/remove` | assess | `seq` = MAX+1 under the unique index (one retry); jurisdiction fields accepted only for sites with an active `record_fields` rule; frozen name from the member's name; a person outcome more serious than the incident's answers 409 `WARNINGS` with "Raise the incident's classification" offered (an explicit classify, recorded as a revision); refused once the incident is closed |
| `GET`, `PUT /incidents/:id/people/:pid/health` | health | As `whs_health` today; history names fields changed, never values |
| `GET /incident-records?from=&to=&format=csv` | view | Submitted notices: notice date, how given, "Kept at least until" with its reference, written notice awaited |
| `GET /incident-records/injury-register?siteId=&format=csv` | assess | Only sites with the rule; print and CSV |
| `GET /incident-records/coding?from=&to=` | view | Counts by heading and code; no names |

Reminders (`reminders.ts`, called from `src/worker/index.ts` and the dashboard): one pass per company over every W2
table, computing due dates from the latest review or check and the company's interval; alert kinds `review_due`,
`kit_check_due`, `drill_due`, `qualification_due`, `sds_review`, `health_info_review`; dedupe key
`reg:<entity>:<id>:<due date>` per person (`whs_alerts.dedupe_key` is unique); titles carry a number and a short title,
never health information; email only when `whs_reminder_emails` is on for the company.

### 6.2 Stream B: `erp/sds.ts`, `erp/products.ts`, `erp/purchasing.ts` (hook), `whs/chemicals.ts`, `whs/chemicals-import.ts`

| Route | Who | Rules and races |
| --- | --- | --- |
| ERP `GET /api/erp/c/:company/products/:id` (extended) | products.view | Adds `hazchem`, `sds: { current, versions }`, `can.editSds` |
| ERP `PATCH /api/erp/c/:company/products/:id` (`hazchem`) | products.edit | `true`, `false` or `null`; setting No while an active register entry names the product: failIf, 409 "It is in the hazardous chemicals register as CHM-...: discontinue it there first" |
| ERP `GET /api/erp/c/:company/products?hazchem=1` | products.view | Filter |
| ERP `POST /api/erp/c/:company/products/:id/sds` (multipart) | products.edit or WHS registers | PDF or image (`validateUpload`), optional translation; `expectedCurrentId` guard (failIf the current version changed: 409, the R2 objects removed in `waitUntil`); supersedes the current and inserts the new one in one batch; history in `erp_events` (and `whs_events` when in the register); then an in-app "Control review suggested" alert to WHS managers (dedupe `sds-review:<id>`), never a deadline |
| ERP `PATCH /api/erp/c/:company/products/:id/sds/:sdsId` | as above | Current version only (superseded: trigger, 409); transcription fields only; before and after in the history |
| ERP `GET /api/erp/c/:company/products/:id/sds/:sdsId/file?translation=1` | products.view | Served as WHS files are (no-store, sandbox CSP) |
| Goods receipt hook | (inside the receipt) | After the receipt commits: for each received product with `hazchem = 1` and no current SDS, an in-app alert to WHS `registers` holders (dedupe `sds-needed:<product>`), and `sdsNeeded` in the answer for a note on the receipt screen. Never blocks or changes a receipt |
| `GET /chemicals?siteId=&status=&q=&view=&format=csv` | report | Views: no-sds, old-sds, no-ra, review-due, recent, unlisted-stock; trimmed DTO without view |
| `POST /chemicals` | registers | Product mode: product of the company, not archived, `hazchem` not No (set to Yes when not stated, with a product history line); one entry per product (unique index: 409 naming it). Own mode: name required |
| `GET /chemicals/:id`, `PATCH /chemicals/:id` | report; registers | Own identity changes only on WHS-only entries |
| `POST /chemicals/:id/places`, `PATCH .../places/:pid`, `POST .../places/:pid/remove` | registers | A site or an Inventory location of the company |
| `POST /chemicals/:id/discontinue`, `POST /chemicals/:id/restore` | registers | Date and reason; guarded on status |
| `POST /chemicals/:id/link-product` | registers | One batch: failIf the entry is no longer WHS-only or the product is No; supersede the entry's current SDS if the product has one; re-key the SDS rows; set the product on the entry and clear its identity (`WHERE product_id IS NULL`); set the product's flag to Yes when not stated; history on both sides. Two links at once: one wins, the other 409 |
| `POST /chemicals/:id/sds`, `PATCH /chemicals/:id/sds/:sdsId`, `GET .../file` | registers; report for the file | Calls `erp/sds.ts` with the product (linked entry) or the entry (WHS-only) |
| `GET /chemicals/register?siteId=` | report | Print data for a site, with the latest `chemical_register` review |
| `POST /chemicals/import` | registers | At most 1,000 rows; `dryRun: true` returns each row's result and errors and a token (hash of the CSV); applying needs the token and writes the once-only key `chem-import:<hash>`; references by product number or SKU, site code, warehouse and location code; never creates products, sites or locations; rows marked imported |

### 6.3 Stream C: `whs/asbestos.ts`, `whs/emergency.ts`

| Route | Who | Rules and races |
| --- | --- | --- |
| `GET /asbestos?siteId=&format=csv`, `GET /asbestos/:id` | report | Entries, statement, plans (number, title, version, status of the Controlled document), label checks, retention; reviews and copies to view |
| `POST /asbestos`, `PATCH /asbestos/:id` | registers | One active register per site and building (409 naming it); holder name when held by another person |
| `POST /asbestos/:id/statement` | approve | `{ none: true, on, basis }`, refused while an entry is not removed (trigger: 409); `{ none: false, reason }` withdraws it |
| `POST /asbestos/:id/items`, `PATCH .../items/:itemId` | registers | `seq` MAX+1 with one retry; refused while the statement stands (trigger: 409); a removed entry takes notes only |
| `POST /asbestos/:id/items/:itemId/status` | registers | Removal needs the date; work order, removalist and Environment record must be the company's (read only); removed is final (trigger) |
| `POST /asbestos/:id/plan` | registers | `{ kind: 'amp' or 'noa', docId or null }`: a Controlled document of the company readable by everyone in it |
| `POST /asbestos/:id/handover` | approve | Status active (guard), date and recipient; writes the copy given (purpose handover) in the same batch |
| `POST /asbestos/:id/archive` | approve | Only with no entry other than removed ones |
| `GET /emergency?siteId=&status=`, `GET /emergency/:id` | report | The summary for everyone; reviews and copies to view |
| `POST /emergency`, `PATCH /emergency/:id` | registers | Site of the company; coordinator a member or a name; Controlled document readable by everyone |
| `POST /emergency/:id/activate`, `POST /emergency/:id/retire` | approve | One active per site and area (unique index: 409 naming it); a document not approved yet answers 409 `WARNINGS` until acknowledged |
| `POST /emergency/:id/people`, `POST .../people/:pid/remove` | registers | Role from `PLAN_ROLES` |
| `POST /emergency/:id/equipment` | registers | `whs_links` emergency_plan to asset; asset of the company; `remove: true` takes the link off |
| `POST /emergency/:id/drills` | registers, the coordinator or a warden of that plan | Plan active; `heldOn` not future; `clientKey` once-only (a second send answers the first drill); findings' actions made with `newActionStmts` (source drill) in the same batch |
| `GET /drills/:id`, `PATCH /drills/:id` | report; the recorder or registers | Findings changed with history |

### 6.4 Stream D: `whs/first-aid.ts`, `whs/health-needs.ts`, `whs/consultation.ts`

| Route | Who | Rules and races |
| --- | --- | --- |
| `GET /first-aid?siteId=` | report | First aiders (names, areas, shifts, contacts; dates to view and the first aider), kits with last check and next due, arrangement (view), treatment counts by month (view, no names) |
| `PUT /first-aid/sites/:siteId` | registers | The assessment; injuries in the last 12 months counted from the incident register at save and stored with the date counted |
| `POST /first-aid/first-aiders`, `PATCH .../:id`, `POST .../:id/end` | registers | One active per site and member (409) |
| `POST /first-aid/kits`, `PATCH .../:id`, `POST .../:id/retire`, `GET /first-aid/kits/:id` | registers; report to read | |
| `POST /first-aid/kits/:id/checks` (multipart) | registers or the kit's responsible member | Kit active; `checkedOn` not future; `clientKey` once-only; optional signature PNG checked for size and format as Maintenance's sign-off (`maintenance/signoff.ts`), stored as a `kit_check` file |
| `GET /first-aid/treatments`, `GET /first-aid/treatments/:id` | `treatmentScope` | Others 403; counts are on the overview |
| `POST /first-aid/treatments`, `PATCH /first-aid/treatments/:id` | health, or an active first aider (own records) | Frozen names; `workRelated: 'yes'` without an incident answers `reportIncident: true` (the screen offers "Report the incident now" and links it back); history without values |
| `GET /health-needs/mine`, `POST /health-needs/mine` | report | Consent box required; the answer names who will read it (health officers, the wardens or first aiders of the chosen sites, today's names) |
| `PATCH /health-needs/:id` | the person (own, active) or health | Sites and text; `WHERE status = 'active'` with changes checked (409 if withdrawn meanwhile) |
| `POST /health-needs/:id/withdraw` | the person or health | Clears the text in the same statement; final |
| `GET /health-needs?siteId=&kind=` | health; wardens (evacuation, their sites); first aiders (first aid, their sites) | Others 403; names and text only; consent documents only to health |
| `POST /health-needs` | health | On behalf of a person, with `consentOn` and `consentHow` (in writing or by word); a written consent document as a `health_need` file afterwards |
| `GET /consultations?...&format=csv`, `GET /consultations/:id` | `consultationScope` | Participants; displayed ones for everyone; confidential ones for confidential readers and participants |
| `POST /consultations`, `PATCH .../:id`, `POST .../:id/people`, `POST .../people/:pid/remove` | registers (confidential only by confidential readers) | Links through `POST /links` (types extended), actions with source consultation |
| `GET /talks?status=&siteId=`, `GET /talks/:id` | report | Open talks and one's own; the attendee list to view, the presenter and the person's own row |
| `POST /talks`, `PATCH /talks/:id` | registers; registers or presenter while open | Presenter a member or a name |
| `POST /talks/:id/sign-on` | report (members gate exception) | Idempotent: the unique index makes a second sign-on answer the first ("You are already signed on"); refused after closing (trigger: 409) |
| `POST /talks/:id/attendees`, `POST .../attendees/:aid/remove` | presenter or registers, open only | Names of people without accounts, or members on their behalf |
| `POST /talks/:id/close` | presenter or registers | Guarded `status = 'open'`; closed talks frozen (trigger) |

### 6.5 Changes to shared server files (made once, in the scaffold)

- `whs/access.ts`: the `registers` capability, `NEEDED` message, the scope helpers of 4.1.
- `whs/util.ts`: NUMBERING (5.2); `WhsEntity` gains the new kinds; `LINK_TYPES` gains chemical, asbestos_register,
  emergency_plan, consultation, asset, doc; `ACTION_SOURCES` gains drill, consultation, chemical, asbestos, first_aid
  (labels) and `LIVE_ACTION_SOURCES` gains drill and consultation; `RULE_KINDS` gains `record_fields` ("Fields shown for
  this jurisdiction"); `AlertInput.kind` gains the reminder kinds; `linksOf` handles the new types (asset by number and
  name; Controlled documents by number and title; links open only where that module's own route allows).
- `whs/lists-w2.ts` (new): every fixed list of the release with plain labels (review triggers by kind, copy purposes,
  label results, notice follow-ups, involvement, employer kinds, code lists, asbestos conditions, plan roles, drill
  kinds, kit kinds, referrals, consultation methods and parts, register intervals with their sources). Merged into
  `LISTS` as `registers`.
- `whs/index.ts`: mounts the new routers; `FILE_KINDS` and `fileAccess` dispatch the new kinds to `whs/file-kinds.ts`,
  which calls each stream's own access function (health kinds `fa_treatment`, `health_need`, `person_health` only to
  their readers; register files to every member, written by `registers`); the comment route accepts the new entity types.
- `whs/actions.ts`: the source table map gains the new sources (drill, consultation, chemical, asbestos_register,
  emergency_plan, fa_kit); consultation's confidential flag carries to its actions.
- `whs/hazards.ts`: the `/links` route accepts the new types (each end checked in the company; confidential ends need
  `confidential`).
- `whs/seed.ts` and `whs/legal.ts`: `SEED_VERSION = 2`: `<pack>.retention` version 2 (draft, Act instrument, s 38(7));
  `au-nsw.injury_register` (kind `record_fields`, active, Not verified, its field list in `criteria_json`); the model
  codes (au-model, reference) and the ACT-approved codes the research read (au-act) as Not verified instruments with an
  honest `source_check`. `INSERT OR IGNORE` as today, so an administrator's edits stay.
- `compliance/export.ts` (5.4), `system/example.ts` (5.5 and one call to `whs/examples/index.ts`),
  `company/members-gate.ts` (4.4), `platform/flags.ts` (`whs_reminder_emails`, off, release "WHS registers"),
  `src/worker/index.ts` (the reminders step).
- `test-node/fixtures/company-queries-baseline.json`: unchanged (no new statement without `company_id`).

## 7. Screens (`apps/work/src/client/system/whs/`)

### 7.1 Side menu (`system/modules.tsx`, case `whs`)

```
(no heading)  Overview · Safety information · Hazards · Incidents · Risk assessments (view) · Actions
Registers     Hazardous chemicals · Asbestos · Emergency plans · First aid · Consultation and talks · All registers (view)
Setup (view)  Jurisdictions · Settings
```

Everyone sees Safety information and the five register pages (read only, with a "Your information for emergencies" tab
in First aid and "Talks" in Consultation and talks); WHS staff see their edit controls. `Whs.tsx`'s tab bar gains one tab,
"Registers", for WHS readers (the side menu carries the rest). Products' page gains the hazard field and the Safety data
sheets panel (`erp/ProductSds.tsx`).

### 7.2 Pages

| Address (under `/erp/c/<co>/whs`) | Page | File |
| --- | --- | --- |
| `registers` | All registers (overview) | `Registers.tsx` |
| `safety-info`, `safety-info/:siteId` | Safety information by site | `SafetyInfo.tsx` |
| `incidents/:id/record` (tab of the incident) | Notice details, Site preservation, People (and their health tab for health officers) | `IncidentRecord.tsx` |
| `chemicals`, `chemicals/new`, `chemicals/:id`, `chemicals/import` | Register list (views and filters), entry, import with dry run | `Chemicals.tsx` |
| `asbestos`, `asbestos/:id`, `asbestos/:id/items/:itemId` | Registers by site, register, entry | `Asbestos.tsx` |
| `emergency`, `emergency/:id`, `emergency/:id/drill` | Plans, plan, drill (phone) | `Emergency.tsx` |
| `first-aid`, `first-aid/kits/:id`, `first-aid/kits/:id/check`, `first-aid/treatments`, `first-aid/mine` | Overview by site, kit, kit check (phone), treatments, your information for emergencies | `FirstAid.tsx`, `HealthNeeds.tsx` |
| `consultation`, `consultation/:id`, `talks/:id` | Consultations, record, talk with sign-on (phone) | `Consultation.tsx`, `Talks.tsx` |
| `settings` (Legal.tsx, extended) | Register intervals, warehouses and sites, code lists | `Legal.tsx` |

Printable pages, outside the ERP frame (one route in `SystemApp.tsx`: `/c/:companyId/whs/print/*` to `Print.tsx`, which
opens each stream's print component): chemicals register of a site, asbestos register, evacuation summary, first aiders
and kits of a site, talk sign-on sheet (recorded names and blank rows), kit QR labels, and, for wardens and health
officers only, the confidential "help to evacuate" sheet of a site (section 11, question 7). Each prints its date, says
the ERP copy is the current one, carries the Not verified references, and never shows quantities on hand to people who
may not see them or any health information except the confidential sheet.

Phone use, in the style of the Maintenance field release: kit check (one large "Everything is there and in date" or a
list of items replaced with expiry dates, the typed name, an optional drawn signature with `SignaturePad` from
Maintenance and a typed-only path for keyboard and screen reader users), drill (date and time filled, kind, people,
minutes, findings, actions), talk sign-on (one "Sign on" button; the presenter's screen shows the talk's QR code large),
the SDS file opening from a chemical, a label check from a place.

Accessibility (the Maintenance second review's rules): every field named by its visible label; row actions and
checkboxes name their item ("Remove place 2: Store room", "Sign off kit KIT-0003"); dialogs take and return focus, keep
Tab inside, Escape closes; pickers (site, product, supplier, asset, work order, member) are comboboxes with a status of
what was found, reusing `maintenance/pickers.tsx` where they exist; results and saved messages announced from live
regions that exist before their text (a kit check saved, a sign-on recorded, a drill sent); a new page puts focus on its
title; each section has its own heading after "Health and Safety"; overdue dates say "(overdue)"; QR images have alt
text naming what they open; print pages have one heading and table headers; focus rings show in forced colours; no
colour carries meaning alone (pictogram codes are written, not only drawn).

Styles: existing classes of `maintenance.css`, `erp.css` and `whs.css`; new rules only in a marked W2 block of `whs.css`
(stream A), tokens only, no inline styles (CSP); run `node scripts/ui/gen-overrides.mjs` and
`node scripts/ui/inline-styles.mjs --check` after each merge (generated files are resolved by re-running, never by hand).

## 8. Knowledge Centre, catalogue and public pages (stream E)

- `src/data/learn/guides/whs.ts`: `what`, `purpose` and `who` extended (first aiders, wardens, presenters); new
  tutorials with the screens' own labels: "Keep the hazardous chemicals register", "Add a safety data sheet", "Keep an
  asbestos register", "Set up an emergency plan and record a drill", "First aiders, kits and kit checks", "Record first
  aid treatment", "Share information for emergencies", "Record a consultation or a safety talk", "Record what followed a
  notification"; buttons and FAQs (who reads health information; why a product's SDS shows in WHS; what Kept at least
  until means; why BIZOMAT deletes nothing); `notYet` keeps inspections and audits, procedures and SWMS acknowledgement,
  permits, contractors and visitors, training and licences, plant and equipment, PPE, safety committees, health
  surveillance, the obligations register, sending notifications; keywords (SDS, MSDS, hazardous chemicals register,
  asbestos register, AMP, emergency plan, evacuation drill, warden, first aid kit, first aider, toolbox talk, consultation);
  sources list the new files; `updated` set.
- `src/data/learn/guides/products.ts`: the hazardous chemical field and the Safety data sheets panel.
- A new workflow `src/data/learn/workflows/chemical-to-register.ts` (product bought, SDS added, register entry and
  places, labels checked, risk assessment linked, control review) registered in `src/data/learn/index.ts`; coverage
  regenerated (`node scripts/learn/coverage.ts`, `docs/learn/COVERAGE.md`).
- `apps/work/src/shared/erp-catalogue.ts` entry 75: `now` adds "the hazardous chemicals register with safety data sheets
  (from the product master or WHS's own entries), asbestos registers and plans, emergency plans and drills, first aid
  (first aiders, kits, checks, treatment records), consultation records and safety talks, and the notifiable incident
  record details"; `gaps`: "WHS inspections and audits, permits, training records and licences, health monitoring, PPE;
  emissions factors"; `evidence` adds the new tests. Then `npx tsx scripts/erp/modules-doc.ts` (writes
  `docs/erp/MODULES.md` and `src/data/erp-modules.ts`).
- `src/data/erp-capabilities.ts` (health-safety): live "Hazardous chemicals and safety data sheets", "Asbestos register",
  "Emergency plans and drills", "First aid", "Consultation and safety talks" (each with what it does today and "BIZOMAT
  does not classify chemicals or decide whether material is asbestos"); planned keeps inspections and audits, permits,
  contractor and visitor safety, health surveillance, compliance register, and adds PPE.
- `src/components/systems/full/Whs.astro`: a live list for the new registers; `planned` loses chemicals, emergency and
  consultation, keeps "Safety committees" (W3) and the rest; `src/config/systems.ts` `statusNote` (still "Not verified",
  "does not submit to regulators", "Planned: inspections and audits ..."); `src/pages/systems/index.astro` whs block;
  `src/data/platform-catalog.ts` (`doc:whs-guide`).
- `tests/whs-claims.test.ts`: new phrases (`statutory`, `the law requires`, `as required by`, `required by law`); sources
  add `apps/work/src/worker/erp/sds.ts` and `apps/work/src/client/system/erp/ProductSds.tsx`; the planned check becomes
  inspections and audits, SWMS acknowledgement, Permits to work, Contractor and visitor, Training, Plant and equipment,
  PPE, committees, Health surveillance, compliance and obligations register; a new check that the live list names the
  registers with "Not verified" and "does not classify".
- Docs: `docs/whs/README.md` (a "Release W2" section: what, where, roles, data, the export, the example company, tests,
  decisions), `docs/whs/design/` (these two files), `docs/BIZOMAT-PROJECT-STATUS.md`, and the CLAUDE.md WHS paragraph
  (in its own commit).

## 9. The example company (`apps/work/src/worker/whs/examples/*.ts`, through the app's own API)

All names invented and marked "(example)"; no email; the existing example companies are unchanged until removed and made
again.

- Incident records: on the existing hand-cut injury, the person (an invented name, labour hire from "Example Labour
  Hire (example)"), its notice's telephone details "EXAMPLE: no regulator was contacted", a follow-up "Regulator said no
  written notice is needed (example)", and its site preservation record.
- Chemicals: a product "Solvent degreaser (example)" marked hazardous, with an SDS version made from a one-page PDF that
  says "Example only: not a safety data sheet" and an invented classification labelled example data; a register entry
  with the workshop store location mapped to the Riverside workshop site and a fabrication bay place, a label check and
  a control review; a WHS-only entry "Bathroom cleaner, supermarket (example)" with the consumer product exception.
- Asbestos: "Main shed (example), built 1978" with one assumed entry "Fibre cement eaves lining (example)", non-friable,
  good condition, a label check, a review, and its management plan as an example Controlled document; and "New office
  (example), built 2015" with the dated "no asbestos identified" statement.
- Emergency: the Riverside workshop plan (owner as coordinator and chief warden), assembly point and numbers marked
  example, one drill last month with a finding and its action.
- First aid: the site's arrangement, the owner as first aider, KIT-0001 with one check; one treatment record for an
  invented person "Alex Example (invented)". No shared health information (it would attribute a health need to the real
  account holder).
- Consultation: "Guard for the press brake back gauge (example)" linked to the existing hazard, and a closed toolbox talk
  with the owner signed on and one added invented name.

## 10. Tests

Workerd (`apps/work/test`, vitest with `cloudflare:test`), each with a registered company and the WHS roles as in
`whs-hours.test.ts`, `today` passed for date-dependent calls:

- `whs-registers.test.ts` (A): the overview's counts and Planned list, no score; retention texts per record kind
  ("Kept at least until" five years after the submission, "Held" before it, "No period found" with the reference;
  "Victoria" note for au-vic sites; the pinpoint note for packs not checked); the forbidden phrases absent from every
  answer; review, copy and label check logs append-only and in the company; intervals validated; reminders made once per
  due date and person, none for the example company's email, email queued only with `whs_reminder_emails` on; My Work
  and summary additions; Safety information for a worker (no quantities, no health information), 404 for an outsider and
  for another company; QR SVG holds the ERP address and needs sign-in; seed version 2 adds the retention draft and the
  NSW rule without touching an administrator's edits.
- `whs-incident-records.test.ts` (A): telephone details with the submission and frozen after it; how notice was given
  worked out from the method; follow-ups only after a notifiable decision, append-only; written notice awaited report;
  preservation until closure; people with frozen names that survive an account's deletion; jurisdiction fields only on a
  NSW site and only to WHS staff; per-person health only to health officers (manager, officer, investigator, HSR,
  executive, owner and reporter refused or answered without it, as the medical privacy review did); coding counts without
  names; outcome warning.
- `whs-chemicals.test.ts` (B): the flag on products and its guard; SDS added by a product editor and by a WHS officer,
  refused for a worker; every member reads the current SDS file through WHS; one current version under two adds at once
  (the second 409 by `expectedCurrentId`); the classification shown is the current version's; a superseded version
  refuses changes; a WHS-only entry with its own SDS; linking moves the SDS rows (none left on the entry, the product's
  current kept, the entry's superseded) and a second link 409; one entry per product; a product set to No cannot be
  registered; places with a site or a location, never both; on-hand live by location and hidden from workers; the
  warehouse mapping puts stock under its site; lists (no SDS, old SDS, no risk assessment, review suggested after a new
  SDS, unlisted stock); the receipt alert; CSV export escaping; import dry run, apply once, never creating products;
  another company's product, location or supplier refused.
- `whs-asbestos-emergency.test.ts` (C): the statement and entries never together (route and trigger); removal date,
  references in the company, removed final; handover writes its copy; plan documents must be Controlled documents
  readable by everyone; every member reads registers and plans, cannot change them; one active plan per site and area;
  activation warning for an unapproved document; wardens and coordinator record drills, an unrelated member cannot; a
  drill sent twice is recorded once; findings make actions with source drill; drill and review reminders; the copy to the
  emergency service and its recommendation.
- `whs-first-aid-consultation.test.ts` (D): first aiders and kits for everyone, qualification dates only to view and the
  first aider; kit checks by the responsible member, append-only, once per client key, the signature file kind;
  treatment readers (health officer, the active first aider who recorded it, the treated member; a manager sees counts
  only; an ended first aider no longer reads); the incident link; health needs: consent required, the person's own,
  wardens of that site read evacuation needs, first aiders of that site read first aid needs, wardens of another site and
  WHS managers do not, withdrawal clears the text and is final, nothing in alerts, history, search or the company export;
  consultations' scope (participants, displayed, confidential); talks: self sign-on once, after closing refused, the
  presenter's rights, with `company_members_v2` on a read-only member may still sign on.
- `compliance.test.ts` (A, extended): every new `whs_` table classified; the four health tables never exported; a
  confidential consultation and its people left out.

Node runtime (`apps/work/test-node`, node:sqlite):

- `whs-registers.test.ts` (A): migration 0043 is additive (earlier tables unchanged apart from the three new columns; no
  kind list in a CHECK); every trigger on node:sqlite (append-only, no delete, the SDS rules, asbestos statement and
  entries, withdrawal, closed talks); an account deletion succeeds with rows in every append-only table; the reverse file
  gives back the 0042 schema; the example company made and removed with the new records; the main routes over HTTP.
- `company-queries.test.ts`: unchanged baseline (fails on any new statement without `company_id`).

Website (`tests/`): `whs-claims.test.ts` (as section 8), `learn.test.ts` (guides complete, links real, statuses honest,
coverage in step), `erp-modules.test.ts` (catalogue copy in step), `ui-tokens.test.ts` (generated overrides).

## 11. Open questions (each with the default the build uses)

1. **First aiders' qualifications and People and HR training records** (scope decision 5 is still open). Default: WHS
   keeps the first aider's own qualification dates and document in W2; reading Training records waits for decision 5.
2. **Who adds a product's SDS.** Default: product editors and WHS staff (`registers`); not buyers, though goods receipts
   alert WHS staff when an SDS is missing.
3. **Change control for the hazard data.** Default: not under engineering change orders (an SDS is the material as
   supplied; its versions are its history). Alternative: route the flag and SDS of manufactured products through change
   orders.
4. **Quantities on hand in the worker view.** Default: places and largest quantity kept for everyone; live quantities
   only to WHS readers and people who read Inventory.
5. **Where a warehouse is.** Default: WHS's own mapping (`whs_warehouse_sites`), set in WHS settings; alternative: a site
   on Inventory's warehouses (an Inventory change).
6. **Withdrawn consent.** Default: the shared text is cleared at once and only the fact and date of withdrawal stay.
7. **A printed list of people needing help to evacuate.** Default: wardens and health officers may print a confidential
   sheet for their site from their own screen (marked "Confidential: health information shared with consent; do not
   display"); it is never part of the evacuation summary.
8. **Treatment records after a first aider stops.** Default: the first aider reads their own records only while they are
   an active first aider; afterwards health officers only.
9. **Jurisdiction fields.** Default: shown where the site's pack has an active `record_fields` rule (seeded for New South
   Wales, active and Not verified, since showing optional fields decides nothing), labelled Not verified; alternative:
   only once a platform administrator verifies it.
10. **A person's outcome against the incident's classification.** Default: the incident's classification stays the one
    that rates and notification checks use; a more serious person outcome answers with a warning and offers to raise the
    classification explicitly.
11. **Emergency plan documents not yet approved.** Default: activation warns and needs an acknowledgement (approval of
    Controlled documents stays with compliance officers and quality managers until the owner decides scope decision 13).
12. **Deleting registers after their retention end** (scope decision 8). Default: never from WHS; only through R7's
    deletion gate with legal review, with WHS records shown as held.

## 12. Work streams

The build splits into five streams in separate git worktrees off one integration branch (`claude/whs-w2`), like the
Maintenance field release. Stream A lands a small scaffold first so the others touch no shared file.

**Step 0, the scaffold (stream A's first pull request, merged before the others branch).** It holds every shared edit:
migration 0043 and its reverse; `access.ts`, `util.ts`, `lists-w2.ts`, `file-kinds.ts` (with each stream's access function
imported from a stub in its own file), `index.ts` mounts with an empty `Hono` router exported from each new server file,
`actions.ts` sources, `hazards.ts` link types, `compliance/export.ts`, `system/example.ts` (purge list and one call),
`whs/examples/index.ts` calling a stub per stream, `members-gate.ts`, `flags.ts`, `src/worker/index.ts`;
`modules.tsx` menu, `Whs.tsx` routes and tab, `SystemApp.tsx` print route, `Print.tsx` dispatcher, `whs/api.ts` types for
`me` (`can.registers`, lists), a stub component in each stream's screen file, `registers-common.tsx` (RetentionNote,
NotVerifiedRef, ReviewsPanel, CopiesPanel, LabelChecksPanel, QrLabel, PrintLayout), the W2 block of `whs.css`; and
`test-node/whs-registers.test.ts`'s migration part. After it merges, each stream changes only its own files.

| Stream | Owns (creates or changes) | Shared files touched after the scaffold | Depends on |
| --- | --- | --- | --- |
| A. Foundation and incident records | `whs/registers.ts`, `whs/reminders.ts`, `whs/incident-records.ts`, `whs/seed.ts` and `whs/legal.ts` (seed v2), `whs/incidents.ts` (submission `phoneDetails`), `whs/dashboard.ts` and the summary and my-work in `whs/index.ts`; client `Registers.tsx`, `SafetyInfo.tsx`, `IncidentRecord.tsx`, `Incidents.tsx` (the Record tab), `Legal.tsx` (settings sections), `registers-common.tsx`; `whs/examples/incidents.ts`; tests `test/whs-registers.test.ts`, `test/whs-incident-records.test.ts`, `test/compliance.test.ts`, `test-node/whs-registers.test.ts` | none (owns them) | none |
| B. Hazardous chemicals | `erp/sds.ts` (new), `erp/products.ts`, `erp/index.ts` (mount), `erp/purchasing.ts` (receipt hook, post-commit only), `whs/chemicals.ts`, `whs/chemicals-import.ts`; client `erp/ProductSds.tsx`, `erp/Products.tsx` (field, filter, panel), `whs/Chemicals.tsx`, `whs/ChemicalsPrint.tsx`; `whs/examples/chemicals.ts`; `test/whs-chemicals.test.ts` | none | scaffold |
| C. Asbestos and emergency plans | `whs/asbestos.ts`, `whs/emergency.ts`; client `whs/Asbestos.tsx`, `whs/AsbestosPrint.tsx`, `whs/Emergency.tsx`, `whs/EvacuationPrint.tsx`; `whs/examples/asbestos-emergency.ts`; `test/whs-asbestos-emergency.test.ts` | none | scaffold |
| D. First aid, health information and consultation | `whs/first-aid.ts`, `whs/health-needs.ts`, `whs/consultation.ts`; client `whs/FirstAid.tsx`, `whs/HealthNeeds.tsx`, `whs/Consultation.tsx`, `whs/Talks.tsx`, `whs/FirstAidPrint.tsx`, `whs/TalkPrint.tsx`; `whs/examples/first-aid-consultation.ts`; `test/whs-first-aid-consultation.test.ts` | none | scaffold |
| E. Knowledge Centre, catalogue, public pages and docs | `src/data/learn/guides/whs.ts`, `guides/products.ts`, `workflows/chemical-to-register.ts`, `src/data/learn/index.ts`, `docs/learn/COVERAGE.md`, `apps/work/src/shared/erp-catalogue.ts` (entry 75) with the generated `docs/erp/MODULES.md` and `src/data/erp-modules.ts`, `src/data/erp-capabilities.ts`, `src/components/systems/full/Whs.astro`, `src/config/systems.ts`, `src/pages/systems/index.astro`, `src/data/platform-catalog.ts`, `tests/whs-claims.test.ts`, `docs/whs/README.md`, `docs/whs/design/`, `docs/BIZOMAT-PROJECT-STATUS.md`, CLAUDE.md (own commit) | none | starts on the website wording from this design; finishes the guide with the screens' final labels after B, C and D |

Conflict rules: the scaffold fixes table, column, route and component names from this design; a stream that finds it
needs a shared change asks stream A, which makes it on the integration branch (the others rebase); the CSS generators
and the modules-doc generator are re-run, never hand-merged; `tests/whs-claims.test.ts` is stream E's alone, and each
build stream runs it locally before asking for review.

Merge order into the integration branch: A's scaffold; then B, C, D and the rest of A in any order (each rebased on the
branch, each with its tests green: `cd apps/work && npm run check && npm run test:node`, and `npm run verify` at the
root); E last. Then one pull request from the integration branch to `main`, a local end-to-end run of the phone pages
(kit check, drill, sign-on) and the printed pages, and the deploy with its checks (CLAUDE.md "After any production
change"), migration 0043 applied at start-up.
