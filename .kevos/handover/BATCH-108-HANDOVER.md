# Batch 108 handover

Date: 20 December 2026. Branch: `claude/project-thread-t7hqp9` on `kevinjogin/bizomat-site`, from `main` at
7a412ae. Not merged, not deployed. Subject chosen by the owner: "next batch can be Pareto analysis" (of the batch
106 handover's three suggestions, only Pareto analysis was picked).

## What was done

- 5 new tools in `public/tools/*-handbook108.js` (1,105 → 1,110 on main), registered in `src/utils/workos-tools.ts`,
  counts updated in four tests and `scripts/tools/input-guides.mjs`, validation tests added:
  `pareto-analysis` (Quality), `cost-weighted-pareto` (Quality), `pareto-before-after` (Quality),
  `abc-inventory-classification` (Inventory) and `customer-profit-whale-curve` (Money).
- 1 new book, `src/content/reados-publications/pareto-analysis-by-the-numbers/` (Operations, 6 chapters, about
  7,100 words, 17 figures), linked to all five tools.
- 11 approved book-link relationships at the top of `src/data/knowledge-links.json`; the cover (`ledger`/`paper`)
  at the end of `SPECIAL_COVERS` in `src/utils/reados-covers.ts`.
- Records in `.kevos/knowledge/BATCH-108-REGISTRY.json` and `.kevos/knowledge/batch-108-reference.py`; validation
  in `docs/reados/batch-108-validation.md`.

## Keeping clear of batch 107 (PR 212)

Batch 107 is open in PR 212 and rewrites the shared registries in `.kevos/knowledge/*.json`, the module notes in
`.kevos/modules/` and the same count lines. To avoid conflicts this branch:

- uses file name `handbook108` (107 is taken by PR 212);
- writes its records to a new `BATCH-108-REGISTRY.json` and this handover instead of the shared registries and
  module notes;
- puts its knowledge links at the start of the array and its cover at the end of the object, away from PR 212's
  additions.

Unavoidable overlaps, whichever merges second: the `TOOL_FILES` and `FILES` lists (add both `handbook107` and
`handbook108`), and the tool counts (1,110 here, 1,113 in PR 212; 1,118 with both) in
`tests/tools-calculators.test.ts`, `tests/tool-input-guides.test.ts`, `tests/tools-on-demand.test.ts`,
`tests/knowledge-links.test.ts` and `scripts/tools/input-guides.mjs`. The "all 78 loaded" title in
`tests/tools-on-demand.test.ts` is not a hard count.

## Build

`npm ci` then `npm run verify` passed on 20 December 2026: astro check 0 errors and 0 warnings, 1,622 of 1,622
tests, 4,954 pages verified, including the book, its six chapters and the five new `/tools/<id>/` pages. The
figures were checked in a browser with reduced motion. Brand files the build rewrites were restored and not committed.

## Not done, and why

- Deployment and production checks: wait for the owner's yes, a merge to main and the manual deploy.
- A drawn Pareto chart inside the tool: the tools page renders tables only, and changing `ui.js` is a site-level
  change. The book's figures draw the charts.
- Dropbox and project files: not read; no source material was named for this subject.

## Proposed updates for the memory and module files

For the audit thread to merge after PR 212 and this branch are both on main:

1. `.kevos/modules/ENGINEERING_TOOLS.md`: add a "Batch 108 tools (file `handbook108`)" table with the five tools
   above, and the rule learned: free-text labels are not supported, so list tools number their rows (Category 1,
   Item 1, Customer 1) and the books carry the names.
2. `.kevos/modules/LIBRARY.md`: add the book to the batch tables (slug, Operations, 6 chapters, the five tools).
3. Shared registries: merge the `tools`, `books`, `formulas`, `opportunities` and `knowledgeMap` sections of
   `BATCH-108-REGISTRY.json` into their files.
4. Publishing queue: one book, READY TO PUBLISH after owner review. Deployment queue: checks after deploy at
   `/tools/<id>/` for the five tool ids and `/reados/publications/pareto-analysis-by-the-numbers/` with its six
   chapters.

## Next recommended batch

Resource levelling (Projects) and motor starting voltage dip (Engineering) remain from the batch 106 list. Natural
follow-ons to this batch: a cause and effect (fishbone) worksheet and a u-chart for defect rates with unequal sample
sizes, which would complement `pareto-before-after`.
