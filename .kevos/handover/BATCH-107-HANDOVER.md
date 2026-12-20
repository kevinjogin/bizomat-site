# Batch 107 handover

Date: 20 December 2026. Branch: `claude/project-thread-8tivpf` on `kevinjogin/bizomat-site`. Not merged, not
deployed.

## What was done

- New subject Sport and Fitness (owner's choice on the decision card) and tool category Running.
- 8 new tools in `public/tools/*-handbook107.js` (1,105 → 1,113 tools): race time predictor, VDOT paces, heart rate
  zones, aerobic step test, training load and ACWR, grade-adjusted pace, sweat rate and fuel plan, training block
  with taper. Validation tests added.
- 7 new books (216 → 223), 33 chapters, about 27,400 words, 86 figures, 29 approved book-link relationships, 7 covers
  with two new motifs.
- Registries in `.kevos/knowledge/`, module notes in `.kevos/modules/`, validation in
  `docs/reados/batch-107-validation.md`.

## Build

`npm run verify` on 20 December 2026: astro check 0 errors (888 files); tests 1,625 of 1,625 pass; production build verified 4,990 pages (metadata, one H1, links, images, JSON-LD), including the 7 new book routes with their chapters and the 8 new `/tools/<id>/` pages. Brand files the build rewrites were restored and not committed.

## Not done, and why

- Deployment and production checks: wait for the owner's yes, a merge to main and the manual deploy.
- An eighth book: the travel book was the only other source and it was not usable.
- Dropbox: not read; no folder was named for this work.

## Proposed updates for files owned by the memory and infrastructure audit

1. CURRENT_STATE: Library 223 publications and tools 1,113 on branch `claude/project-thread-8tivpf` (main: 216 and
   1,105). Status VALIDATED, not deployed.
2. DEVELOPMENT_LOG: 20 Dec 2026, batch 107: eight running tools and seven Sport and Fitness books.
3. DECISION_LOG: (a) owner chose a new Sport and Fitness subject; (b) "Epic Runs of the World" not used; (c) app
   review used without naming products; (d) health caveats on every training tool.
4. PUBLISHING_QUEUE: seven books READY TO PUBLISH after owner review.
5. DEPLOYMENT_QUEUE: after deploy check `/tools/<id>/` for the eight ids in `.kevos/knowledge/TOOL_REGISTRY.json`
   and `/reados/publications/<slug>/` for the seven slugs in `BOOK_REGISTRY.json`.

## Next recommended batch

Pareto analysis (Quality), resource levelling (Projects), motor starting voltage dip (Engineering), with paired
books. For Sport and Fitness: cycling power zones and swim pace (CSS) tools if the owner supplies sources.
Christianity only if the owner supplies authorised resources and asks for a category.
