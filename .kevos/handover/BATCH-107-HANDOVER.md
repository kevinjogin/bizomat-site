# Batch 107 handover

Date: 20 December 2026. Branch: `claude/kevos-batch-107` on `kevinjogin/bizomat-site`, based on `deploy/batch-106`
(8039712, the live site's source). Owner's yes to deploy once everything is created: 20 Dec 2026, 13:13 and 13:14 UTC
("Deploy only once all are created, I say yes"; "update both copies and deploy to cloudflare main site").

## What was done

- 8 new tools in `public/tools/*-handbook107.js` (1,105 → 1,113): Pareto analysis, resource levelling, prospective
  fault current, motor starting voltage dip, transformer loading and losses, ABC and XYZ classification, earned
  schedule forecast, running race prediction and heart rate zones. Registered in `src/utils/workos-tools.ts`; counts
  updated in five tests and `scripts/tools/input-guides.mjs`; batch 107 tests added.
- 8 new books in `src/content/reados-publications/` (216 → 224), 41 chapters, about 28,000 words.
- 37 approved book-link relationships in `src/data/knowledge-links.json`; 8 covers in `src/utils/reados-covers.ts`.
- Registries appended in `.kevos/knowledge/` (books, tools, formulas, knowledge map, opportunities, resources);
  independent reference `.kevos/knowledge/batch-107-reference.py`; validation in `docs/reados/batch-107-validation.md`.

## Resources

- Micro habits PDF: 3-page tip sheet, scored 2.15 of 5 and not used; an edited collection on work habits already exists.
- The Shingle Solution: re-supplied; batch 106's decision not to use it stands.
- Owner's running notes (12 files; 10 with content): used, anonymised, for the running guide. Personal links, other
  people's names and race result links left out; unsourced health-benefit lists not reproduced.
- Hadd essay: third-party, background only. Daniels: cited as further reading, no tables.

## Deployment (to do)

The live site deploys from the owner's PC with the local Resources wrapper (`outputs\resources`,
`wrangler.knowledge.json`), which is not in Git; cloud sessions could not reach Cloudflare's upload for the 412 MB
asset set in batch 106. The PC session should: fetch this branch into the deployment checkout, `npm ci` if needed,
`npm run verify`, `node scripts/kevos/quota.mjs`, build and deploy kevos-resources with the existing wrapper, then
check `/tools/<id>/` for the eight tool ids and `/reados/publications/<slug>/` for the eight slugs in
`.kevos/knowledge/BOOK_REGISTRY.json` (BOOK-107-*), and record the version id.

## Proposed memory updates (for kevos-internal)

1. CURRENT_STATE: Library 224 and tools 1,113 on `claude/kevos-batch-107`; VALIDATED, deploy approved by the owner.
2. DEVELOPMENT_LOG: batch 107 as above.
3. DECISION_LOG: running guide placed in Medical (no fitness category exists; owner may ask for one); owner notes
   used anonymised; micro habits PDF not used.
4. KNOWN_ISSUES: `tests/contact-client.test.ts` needs `esbuild`; library figures of type `matrix` draw a 2 × 2 grid
   only, so use a table for larger matrices.
5. PUBLISHING_QUEUE and DEPLOYMENT_QUEUE: one release, checks as above.

## Next recommended batch

Customer lifetime value (Business), standby battery and UPS autonomy (Engineering), first-pass sigma and DPMO only if
it adds to the rolled throughput yield tool, gauge R&R (Quality), and books that pair with them. Christianity only if
the owner supplies authorised resources and asks for a category.
