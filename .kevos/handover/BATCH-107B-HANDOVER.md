# Batch 107, second set: handover

Dates: built 20 December 2026, merged with `main` 21 December 2026. Pull request 211, branch
`claude/kevos-batch-107` on `kevinjogin/bizomat-site`. Owner's yes: "Deploy only once all are created, I say yes" and
"update both copies and deploy to cloudflare main site" (20 Dec 2026), then "Merge and deploy 107" (21 Dec 2026).

## Why a second set

Two sessions built a "batch 107" at the same time. Pull request 212 (eight running tools and seven Sport and Fitness
books, file `handbook107`) was merged first. This set was then merged with `main`:

- tool file renamed from `handbook107` to `handbook107b`, records renamed to `107b` and registry ids to `107B`;
- the running tool and running guide withdrawn: pull request 212 already publishes race prediction, heart rate zones
  and *Heart Rate Training by the Numbers*;
- the Pareto tool and *Pareto Analysis by the Numbers* withdrawn: batch 108 (pull request 213, merged 20 Dec 2026)
  has five Pareto tools and its own book with the same slug and tool id; the ABC and XYZ book lists that book under
  `related`.

## What this set adds

- 6 tools in `public/tools/*-handbook107b.js` (1,118 → 1,124 with batch 108): resource levelling, prospective fault current, motor
  starting voltage dip, transformer loading and losses, ABC and XYZ classification, earned schedule forecast.
- 6 books (224 → 230 authored publications with batch 108), 30 chapters: resource levelling, prospective fault current, motor
  starting, transformer loading and losses, ABC and XYZ inventory classification, earned schedule.
- 29 approved book-link entries; 6 covers; registries `BOOK-107B-*`, `TOOL-107B-*`, `F-107B-*`, `OPP-107B-*`,
  `RES-0015` to `RES-0020`; reference `.kevos/knowledge/batch-107b-reference.py`; record
  `docs/reados/batch-107b-validation.md`.

## For whoever merges next

Pull request 213 (Pareto) is merged with the file key `handbook108`. Branch `claude/kevos-batch-108` (athletics) also
uses `handbook108`, so it must rename its file key, keep every earlier key in `TOOL_FILES`/`FILES`, and add its
tools to the count (1,124 after this set and batch 108).

## Deployment (to do)

The live site deploys from the owner's PC with the local Resources wrapper (`outputs\resources`,
`wrangler.knowledge.json`), which is not in Git, keeping the live changes that are not in GitHub. After merging:
fetch `main` into the deployment checkout, `npm ci` if needed, `npm run verify`, `node scripts/kevos/quota.mjs`, build
and deploy kevos-resources with the existing wrapper, then check `/tools/<id>/` for the six tool ids above and
`/reados/publications/<slug>/` for the six slugs (`BOOK-107B-*`), plus the eight running tools and seven Sport and
Fitness books from pull request 212 if they are not live yet, and record the version id.

## Next recommended batch

Customer lifetime value (Business), standby battery and UPS autonomy (Engineering), gauge R&R (Quality). Check `main`
and the open pull requests for file keys, tool ids and slugs before starting.
