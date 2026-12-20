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
- Categories: Engineering, Manufacturing, Operations, Projects, Ideas, Products, Technology, Business, Medical.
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

## Batch 107 books (20 Dec 2026, branch `claude/kevos-batch-107`)

| Slug | Category | Chapters | Linked tools |
| --- | --- | --- | --- |
| pareto-analysis-by-the-numbers | Manufacturing | 5 | pareto-analysis |
| resource-levelling-by-the-numbers | Projects | 5 | resource-levelling, cpm-network-schedule |
| prospective-fault-current-by-the-numbers | Engineering | 5 | prospective-fault-current |
| motor-starting-by-the-numbers | Engineering | 5 | motor-starting-voltage-dip, prospective-fault-current |
| transformer-loading-and-losses-by-the-numbers | Engineering | 5 | transformer-loading-efficiency |
| abc-and-xyz-inventory-classification-by-the-numbers | Manufacturing | 5 | abc-xyz-classification |
| earned-schedule-by-the-numbers | Projects | 5 | earned-schedule-forecast, earned-value-check |
| running-by-heart-rate-pace-and-cadence | Medical | 6 | running-pace-heart-rate |

224 authored publications after batch 107. Status: VALIDATED on the branch; deployment approved by the owner.

## Rules learned in this batch

- Tool and book text is scanned for tier words: never write capitalised "Free" or "Pro", or "premium",
  "unlock", "upgrade" or "tier" anywhere under `public/tools/` (`tests/tools-calculators.test.ts`).
- Health content: general information only, no doses, sources named, emergency numbers (000, healthdirect
  1800 022 222) given, and no tool links.
- The supplied commercial book "The Shingle Solution" (low reliability, all rights reserved) was reviewed and not
  used.
- Batch 107: a `matrix` figure draws a 2 × 2 grid; use a Markdown table for a 3 × 3 matrix.
- Batch 107: owner-supplied personal notes are used anonymised, without personal links, other people's names or results.

## Batch 108 books (20 Dec 2026, branch `claude/kevos-batch-108`, based on `claude/kevos-batch-107`)

| Slug | Category | Chapters | Linked tools |
| --- | --- | --- | --- |
| running-track-geometry-by-the-numbers | Engineering | 4 | track-lane-stagger, running-track-surface-quantities |
| throws-and-jumps-by-the-numbers | Engineering | 4 | throw-release-range, jump-energy-height |
| air-wind-and-pace-by-the-numbers | Engineering | 4 | sprint-wind-drag, race-pace-splits, running-pace-heart-rate |
| running-an-athletics-meet-by-the-numbers | Projects | 4 | heats-and-lanes-allocation, combined-events-points, race-pace-splits |

228 authored publications after batch 108. Status: VALIDATED on the branch; not deployed.

- Batch 108: the supplied Athletics.pdf (UK Athletics, Know the Game; all rights reserved) guided topics only; an
  8-word overlap scan against its OCR text found no shared runs.
- Batch 108: two batches started in parallel sessions both named themselves 107; this one was renumbered 108 and
  rebased. Check `git ls-remote origin 'refs/heads/claude/kevos-batch-*'` before naming a batch.
