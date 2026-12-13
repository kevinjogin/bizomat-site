# A board as a project: Overview, scope, milestones, documents and imported tasks

Owner's request, 12 Dec 2026: each board is treated as one project and needs, inside the tool, a project summary, an
overview (client, the client's coordinator, team, goal and anything else needed), the scope with agreed and not agreed
items, milestones among the tasks, and a way to load task lists polished in Claude or ChatGPT straight onto the board.
The owner added that one tool can serve both the board and the document need, so the project's documents are listed and
created from the same page.

## Where it is

| Part | Code |
| --- | --- |
| Overview tab (first tab of every board, `/w/<ws>/boards/<board>/overview`) | `apps/work/src/client/board/project/ProjectOverview.tsx`, styles `apps/work/src/client/styles/project.css` |
| Milestone dialog, Import tasks dialog | `apps/work/src/client/board/project/MilestoneDialog.tsx`, `ImportTasksDialog.tsx`; the toolbar's New item arrow (`Toolbar.tsx`) |
| Overview shape and limits | `apps/work/src/shared/project.ts` (`sanitizeOverview`) |
| Reading pasted text | `apps/work/src/shared/task-import.ts` (`parseTasks`, `AI_PROMPT`) |
| Server | `apps/work/src/worker/routes/project.ts`; migration `0063_board_projects.sql` |
| Tests | `apps/work/test/project-overview.test.ts` |
| Knowledge Centre | `src/data/learn/guides/projects.ts` (tutorials project-overview, milestones, import-tasks, project-documents) |

## Rules

- One record per board (`board_projects`), saved whole with the version it was read at: a save over someone else's is
  refused (409) and the page reloads. Reading needs access to the board; changing needs edit access.
- Who set a scope item's status, and when, is recorded by the server, never taken from the request.
- The project manager and team people from the workspace must be active members of it; people outside it are names.
- Milestones are the board's own tasks with `task_schedules.milestone = 1` (the same flag the schedule, the timeline and
  Project controls use). A milestone's date is the board's timeline (a one-day span) and its due date; a board with
  neither gets a Timeline column only when someone who manages the project adds a dated milestone.
- Import makes ordinary tasks through the item service (values validated, activity, automations): groups matched by
  name in any case, else made; owners matched to workspace members by name or email and set only with the right to
  assign tasks; statuses by label; dates to the timeline and due date; subtasks as subitems; milestones flagged. What
  could not be matched is listed after the import. Up to 500 tasks, 50 subtasks each.
- Documents are the Documents tool's own, linked by `documents.board_id`; the Overview lists those not tied to a task.

## Rich text

The summary, goal, each scope item and its note, and the values of other details are rich text
(`apps/work/src/shared/rich-text.ts`; editor and viewer in `apps/work/src/client/components/rich/RichText.tsx`): TipTap
JSON limited to paragraphs, headings, bulleted, numbered and check lists, quotes, rules, line breaks and the marks bold,
italic, underline, strike, code and links (http, https and mailto only). The server keeps only that (`sanitizeRich`);
text saved before rich text is read as paragraphs and bullets. The viewer draws React elements, never HTML; the HTML
report uses `richHtml`, which escapes every text; the PDF keeps headings, paragraphs and lists; Excel holds plain text.
Names, contacts, dates, the reference and the location stay plain.

## In the project reports

Section C (Project overview and roadmap) of every project report opens with the **overview dashboard** (owner,
13 Dec 2026: the "Project overview" and "High-level project roadmap" style, generated from the board's data;
`services/reports/roadmap.ts`, drawn as SVG in the HTML and with pdf-lib in the PDF): scope items, agreed in principle
and pending agreement (from the Overview's scope), milestones and how many are done, tasks and how many are completed,
the estimated duration (the roadmap's span in weeks), the next and the final milestone, a scope agreement bar, an
implementation progress bar, and the client, calculated status, health and target finish. After the task progress
comes the **roadmap** (`ReportData.roadmap`): one bar per group, in the board's order and colour, from the earliest
start to the latest finish recorded on its tasks (the timeline's start and end, or the due date), with done/total; the
milestones as diamonds on their dates (filled when done); week numbers from the Monday of the first week, months
below, and the report's status date. Nothing is estimated: groups and milestones without dates are listed as not
scheduled; 40 groups and 40 milestones at most. Excel adds a Roadmap sheet. The report type **Project overview and
roadmap** (`project_overview`) holds only the cover and section C. Reports saved before 13 Dec 2026 have no
`roadmap` and render without the graphics.

**The three standard reports** (owner, 13 Dec 2026: reports for internal use, for client submission, and about the
company tailored to the client and the project; `STANDARD_REPORT_TYPES` in `shared/reports.ts`, first in the report
type list under Standard reports, the screen's default):

| Type | Sections by default | Classification when none is typed |
| --- | --- | --- |
| Internal report (`internal`) | cover, summary, overview, previous, current, remaining, risks, finance, next, timeline, categories, schedule | Internal: not for distribution |
| Client report (`client`) | cover, summary, overview, previous, next (no finances, risk register or activity history unless added) | Confidential: prepared for the Overview's client |
| Company profile for the client (`company_profile`) | cover, the Company profile section | Confidential: prepared for the Overview's client |

A label someone types always wins; a standard report's own label comes before the workspace's default label
(`routes/reports.ts`, `defaultClassification` in `services/reports/build.ts`). The **Company profile** section
(`services/reports/company-profile.ts`, shown right after the cover) presents the company that runs the project's
workspace to the client: its details from the Company page (name, legal name, ABN as a number only, address, email,
phone, website), who it is and what it does from its own Marketplace supplier profile where it has written one
(summary, description, year established, size, capabilities; any status but withdrawn, never another company's), and,
from the project's Overview, our understanding of the project (summary, goal), the scope agreed and still to agree,
the project team, the roadmap with the milestone dates, and how to reach us. Nothing is written for the company: a
workspace not run by a registered company shows only its name and says so, and a company without a Marketplace
profile is told where to add who it is. A profile on its own leaves out the "About this report" history note. Excel
adds a Company profile sheet.

Then section C continues with the Overview (`services/reports/project-brief.ts`,
`ReportData.project`): summary, goal, project details (client, coordinator, manager, health as the team's assessment,
dates, reference, location, other details), team, scope agreed and not agreed with who set each and when, then the
task progress and milestones, then the project's documents (titles of documents everyone in the workspace may open).
The cover adds the client and the target finish; the report's project manager falls back to the Overview's when the
project has none set. Excel adds a Project sheet. Milestones in the report include tasks marked as milestones. The
Overview has no history, so a report shows it as it stood when the report was generated, and says so. Reports saved
before this have no `project` and render as before.

## Not built

Scope changes are recorded, not run as a change-request approval; billing from milestones is planned; Overview fields
are not columns or filters on the board.
