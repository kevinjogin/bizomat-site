# Batch 108 handover

Date: 20 December 2026 (21 December AEDT). Branch: `claude/kevos-batch-108` on `kevinjogin/bizomat-site`, based on
`claude/kevos-batch-107` (986ac1e). Not deployed; no deploy approval given for this batch.

## Why 108

An earlier session drafted these athletics books and tools as "batch 107" but never committed them. A parallel
session pushed a different batch 107 (Pareto, fault current, running guide and others) to `claude/kevos-batch-107`,
with the owner's approval to deploy it. This work was renumbered 108 (`handbook108`) and rebased on that branch so the
two never collide. Deploy 107 first, then 108.

## What was done

- 8 tools in `public/tools/*-handbook108.js` (1,113 → 1,121): track-lane-stagger, running-track-surface-quantities,
  throw-release-range, jump-energy-height, sprint-wind-drag, combined-events-points, heats-and-lanes-allocation,
  race-pace-splits. Registered in `src/utils/workos-tools.ts`; counts updated in five tests and
  `scripts/tools/input-guides.mjs`; batch 108 tests added.
- 4 books in `src/content/reados-publications/` (224 → 228), 16 chapters, about 13,000 words: running track geometry,
  throws and jumps, air wind and pace, running an athletics meet. Four books rather than eight: the one source is an
  introductory guide, and four cover what it supports without repetition (OPP-108-05 lists the deferred topics).
- 18 approved book-link relationships; 4 covers (track book `streak`/`ember`, pace book `helix`/`paper`, chosen to
  avoid clashes with batch 107).
- `race-pace-splits` overlaps batch 107's `running-pace-heart-rate` only in the Riegel line; the pace chapter and the
  pace book link to the batch 107 tool and book.
- Registers appended in `.kevos/knowledge/`; validation in `docs/reados/batch-108-validation.md`.

## Resources

- Athletics.pdf (owner upload): UK Athletics, Know the Game: Athletics, scanned library copy, all rights reserved.
  Topic guide only; no text, tables or illustrations reproduced (overlap scan: 0 shared 8-word runs). RES-0015.

## Deployment (to do, after batch 107 and only with the owner's yes)

Same path as batch 107: on the owner's PC deployment checkout, fetch this branch, `npm ci` if needed,
`npm run verify`, `node scripts/kevos/quota.mjs`, build and deploy kevos-resources with the existing wrapper, then
check `/tools/<id>/` for the eight tool ids and `/reados/publications/<slug>/` for the four slugs (BOOK-108-*), and
record the version id in kevos-internal's deployment queue.

## Registers

Batches 106 to 108 keep their registers here in `.kevos/knowledge/` although the owner's decision of 20 Dec 2026
places them in kevos-internal. Moving them is a separate change for the owner to approve.
