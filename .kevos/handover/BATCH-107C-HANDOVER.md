# Batch 107, third set: handover

Date: 21 December 2026. Branch `claude/kevos-batch-107c`, from `main` at f30c64c. Not merged, not deployed.

## What was done

A batch 107 session stopped at a usage limit on 20 December with nothing committed. Its files were recovered from its
transcript. By then most of its subjects had been delivered separately: race times (pull request 212), Pareto (213),
and resource levelling, motor starting and fault current (211, open). This branch adds only the rest:

- 3 tools in `public/tools/*-handbook107c.js`: `running-power-model`, `critical-power-two-tests`,
  `interval-power-targets` (1,118 → 1,121 tools).
- 2 books: `running-power-by-the-numbers` and `critical-power-by-the-numbers`, 5 chapters each, with 15 approved
  book-link relationships and their covers.
- Records: `.kevos/knowledge/BATCH-107C-REGISTRY.json`, `batch-107c-reference.py` and
  `docs/reados/batch-107c-validation.md`.

The recovered race time tool was dropped because `race-time-predictor` does the same work.

## Merging with pull requests 211 and 214

Whichever merges later needs `handbook107c` kept beside the other keys in `TOOL_FILES` and `FILES`, and the tool counts
raised by 3, in `tests/tools-calculators.test.ts`, `tests/tool-input-guides.test.ts`, `tests/tools-on-demand.test.ts`,
`tests/knowledge-links.test.ts` and `scripts/tools/input-guides.mjs`: 1,127 with 211, 1,135 with 211 and 214.
The shared registries and `.kevos/modules/` were left alone because those pull requests rewrite them.

## Next

- Merge `BATCH-107C-REGISTRY.json` into the shared registries, and add the tools and books to the module notes.
- Deployment waits for the owner. After it, check the three `/tools/<id>/` pages and both books with their chapters.
