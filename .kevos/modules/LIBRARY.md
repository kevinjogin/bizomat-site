# KEVOS® Library module (/reados/)

Owner of this file: the Library and tools batch thread. Shared memory files under `.kevos/memory/` belong to the
memory and infrastructure audit; proposed changes to them are in `.kevos/handover/BATCH-106-HANDOVER.md`.

## Where the Library lives

- Site repository: `kevinjogin/bizomat-site` (Astro). Public route `/reados/` on kevos.com.
- Authored books: `src/content/reados-publications/<slug>/book.md` and `chapters/*.md`
  (schema in `src/content.config.ts`, authoring rules in `docs/reados/AUTHORING.md`).
- Former Insights chapters, grouped into edited books: `src/content/reados-chapters/` and
  `src/utils/reados-collections.ts` (rules in `docs/KEVOS_READOS_PUBLISHING.md`).
- Covers: `src/utils/reados-covers.ts`; every published book needs a unique motif and tone pair
  (`tests/reados-covers.test.ts`).
- Book to tool links: `src/data/knowledge-links.json`; every `[text](/tools/<id>/)` written in a book needs an
  approved `book-link` entry (`tests/knowledge-links.test.ts`).
- Figures: fenced `figure` blocks rendered by `src/utils/kevos-figures.ts` (types: steps, timeline, compare,
  matrix, tree, stats, checklist, layers, decision, formula, bars, funnel, stack, line, range, gauge, cycle, venn,
  balance, svg). `stack` is for parts of a total only.

## Catalogue at batch 106

- 216 authored publications after batch 106 (207 before it), plus the edited collections.
- Categories: Engineering, Manufacturing, Operations, Projects, Ideas, Products, Technology, Business, Medical,
  Sport and Fitness (batch 107, owner's choice on 20 Dec 2026).
  There is no Christianity category; adding one is a website-level change that needs the owner's request.

## Batch 106 books (20 Dec 2026, branch `claude/kevos-batch-106`)

| Slug | Category | Chapters | Linked tools |
| --- | --- | --- | --- |
| critical-path-scheduling-by-the-numbers | Projects | 5 | cpm-network-schedule, pert-schedule-check |
| weighted-decisions-by-the-numbers | Business | 5 | ahp-decision-matrix |
| failure-mode-and-effects-analysis-by-the-numbers | Manufacturing | 5 | fmea-risk-priority |
| voltage-drop-by-the-numbers | Engineering | 5 | voltage-drop-check |
| power-factor-correction-by-the-numbers | Engineering | 5 | power-factor-correction |
| lighting-by-the-lumen-method | Engineering | 5 | lumen-method-lighting |
| working-capital-and-the-cash-conversion-cycle | Business | 5 | cash-conversion-cycle, early-payment-discount-check |
| cost-of-capital-and-hurdle-rates | Business | 5 | wacc-hurdle-rate |
| shingles-and-eczema-a-plain-language-guide | Medical | 6 | none (deliberately) |

Status: VALIDATED on the branch (unit tests, figure rendering, frontmatter limits). Not deployed. Metadata says
`status: published` so the routes build; deployment waits for the owner's yes and the normal release process.

## Rules learned in this batch

- Tool and book text is scanned for tier words: never write capitalised "Free" or "Pro", or "premium",
  "unlock", "upgrade" or "tier" anywhere under `public/tools/` (`tests/tools-calculators.test.ts`).
- Health content: general information only, no doses, sources named, emergency numbers (000, healthdirect
  1800 022 222) given, and no tool links.
- The supplied commercial book "The Shingle Solution" (low reliability, all rights reserved) was reviewed and not
  used.

## Batch 107 books (20 Dec 2026, branch `claude/project-thread-8tivpf`)

223 authored publications after batch 107 (216 before it).

| Slug | Category | Chapters | Linked tools |
| --- | --- | --- | --- |
| race-times-by-the-numbers | Sport and Fitness | 5 | race-time-predictor, vdot-training-paces, grade-adjusted-pace |
| heart-rate-training-by-the-numbers | Sport and Fitness | 5 | heart-rate-zones, aerobic-step-test |
| training-load-and-recovery-by-the-numbers | Sport and Fitness | 5 | training-load-acwr, training-block-taper |
| preparing-for-an-ultramarathon | Sport and Fitness | 5 | training-block-taper, grade-adjusted-pace, sweat-rate-fluid-plan |
| strength-training-for-endurance-runners | Sport and Fitness | 4 | training-load-acwr |
| fuel-and-fluid-for-endurance-events | Sport and Fitness | 5 | sweat-rate-fluid-plan |
| choosing-a-training-app | Sport and Fitness | 4 | ahp-decision-matrix |

Status: VALIDATED on the branch. Not deployed. Covers use the new motifs `stride` and `heartbeat`.

## Rules learned in batch 107

- Owner-supplied PDFs are references only: summarise ideas in original words, reproduce no tables, photos,
  routines or product comparisons, and never commit the PDFs. The photographed travel book "Epic Runs of the World"
  was not used.
- Figure syntax that fails silently: checklist `+` is Do and `x` is Avoid; `decision` needs `question:` and
  `answer|bold|detail` items; `balance` needs `left:` and `right:` headings.
