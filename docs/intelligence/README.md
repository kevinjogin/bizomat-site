# BIZOMAT Intelligence

The owner's brief "BIZOMAT Intelligence, Phase 3 Research and Survey Foundation" (25 Nov 2026). Code:
`apps/work/src/worker/intelligence` (server), `apps/work/src/client/system/marketplace/Research.tsx` (staff console) and
`Surveys.tsx` (participants), `src/pages/intelligence/` (public pages). Migration 0048. Tests:
`apps/work/test/intelligence.test.ts`. Behind the flags `intelligence_enabled` (surveys for signed-in people) and
`intelligence_public` (public publications), both off.

## What it uses, and what it never uses

- Public datasets, each recorded in the source register, and voluntary surveys with consent.
- **Never ERP data.** Nothing in Intelligence reads any `erp_`, `fin_`, `crm_`, `mt_`, `whs_` or `billing_` table (a test
  reads the code). Operational ERP benchmarking is **not built**: it would need its own explicit opt-in per company and an
  approved data handling design first.

## The public data source register

Each source: title, publisher, address (https), dataset name, publication date, data period, licence, permitted use,
collection (accessed) date, version, notes, limitations, geographic coverage, industry coverage and methodology (all
three shown on a publication's page, 26 Nov 2026), and its review: draft → in review → approved or returned → retired. A
Research Editor registers it; a Research Approver who did not register it reviews it (`DUAL_REVIEW` otherwise).

## Surveys

- A Research Editor drafts a survey: title, purpose (why the research is done), owner, opening and closing dates, the
  consent text (versioned), how answers are used, retention, the smallest group a result may describe (5 to 100,
  default 10), and an optional, separate marketing question.
- Each question says why the research needs it (`needed_for`): collect only what the purpose needs. Types: one choice,
  several choices, yes or no, scale, number, free text.
- **Retention in days** (Phase 6, migration 0049): how long the answers are kept after the survey closes, 30 to 1825
  days. A survey cannot open without it, and an open survey keeps one. When the period has passed (counted from the
  closing date, or from the day it was closed by hand if earlier), the 15-minute run deletes every response and its
  answers (`retention.ts`, `runSurveyRetention`). A Research Approver may delete a closed survey's answers earlier, with
  a reason and the survey's title typed to confirm. What stays: the consent register (it holds no answers), the
  publications (their figures were frozen at approval), the survey and its questions, the date and number of responses
  deleted, and the history line. Participants see the period, and the staff console shows the date the answers go.
- Opening needs at least one question; questions change only while it is a draft. While open, a new consent text makes a
  new consent version, and later answers must consent to it (`CONSENT_CHANGED` otherwise).
- **Taking part** (`/erp/surveys`, signed in): the person reads the purpose, the use, the retention and the consent text,
  and answers with consent to the current version. Answers are validated by type, range and choices. One response per
  person per survey; a person may answer for a company they belong to. Marketing consent is a separate box, never needed
  to take part, and can be given or withdrawn later.
- **Withdrawal**: the answers are deleted, the response is marked withdrawn, and the consent register records the
  withdrawal (and of marketing consent too). Results already published are not recalculated (the participant is told).
- **Not a condition of anything**: no other part of BIZOMAT reads whether someone took part.
- **The consent register** (`intel_consents`, append only): every consent given or withdrawn, by kind, version and time.
  Research Approvers and Read-only Auditors read it.
- **Identified responses** are open only to Research Approvers, with a fresh password and code, and every opening and
  identified export is recorded in the audit log. Research Editors and Approvers export de-identified CSV (numbers only,
  no names, emails, companies or free text). CSV cells that could be read as formulas are prefixed.

## Results

`surveyResults` (`surveys.ts`): with fewer respondents than the smallest group, nothing is shown; a count of 1 to
(smallest group - 1) is shown as "fewer than N"; averages and medians need the smallest group; minimum and maximum are
never shown; free-text answers are never published.

## Publications

Draft → source review → data validation → privacy review → approval → published → superseded.

| Step | Who | Needs |
| --- | --- | --- |
| Draft → source review | Research Editor | At least one source |
| Source review done | Research Approver, not the preparer | Every source approved in the register |
| Data validation done | Research Approver, not the preparer | Data period, definitions, methodology, limitations; for a survey: closed, results worked out (frozen from here) and the sample size recorded |
| Privacy review done | Research Approver, not the preparer | No group smaller than the survey allows |
| Approval → published | Research Approver, not the preparer | All of the above again |
| Superseded | Research Approver | A newer edition published (automatic) or a reason |

Any review step can return the publication to the draft with a note. The database itself refuses a published
publication without an approver or a methodology. Each step records who and when. Public: `bizomat.ai/intelligence/`
(list) and `/intelligence/publication/?p=<slug>` with the sources, licences, data period, definitions, methodology,
sample size and limitations.

## Not built

- Importing datasets' figures and drawing charts from them (sources are a register of references for now).
- Survey invitations by email; reminders.
- ERP benchmarking (deliberately).
