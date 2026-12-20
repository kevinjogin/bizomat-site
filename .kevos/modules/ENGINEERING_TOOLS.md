# KEVOS® engineering and management tools module (/tools/)

Owner of this file: the Library and tools batch thread.

## Where the tools live

- Browser scripts in `public/tools/`: `data-<file>.js` (register), `calc-<file>.js` (calculations),
  `guides-<file>.js` (method, limits, references) and `inputs-<file>.js` (field explanations). `core.js` has the
  shared result, check and sensitivity helpers.
- The file list is `TOOL_FILES` in `src/utils/workos-tools.ts`, repeated in `tests/tools-calculators.test.ts`.
  Tool counts are fixed in four tests and in `scripts/tools/input-guides.mjs` (`expectedTools`).
- A tool gets its own page at `/tools/<id>/` when its guide has a purpose, inputs, two method steps and a
  limitation; the live calculator is `/tools/?tool=<id>`.
- Categories are a closed list (test). Use an existing category: Projects, Decide, Quality, Engineering, Money and so on.
- Calculations are deterministic and run in the browser; no Worker or AI call is used for any calculation.

## Batch 106 tools (file `handbook106`, 1,105 tools in total)

| Tool id | Category | What it calculates |
| --- | --- | --- |
| cpm-network-schedule | Projects | Forward and backward pass, total and free float, critical activities, deadline margin (8 activities) |
| ahp-decision-matrix | Decide | Pairwise weights (eigenvector), consistency ratio, weighted scores and ranking of 3 options |
| fmea-risk-priority | Quality | RPN, S × O, severity-first action order, threshold flags (5 modes) |
| voltage-drop-check | Engineering | Resistance at temperature, drop in V and %, longest run, smallest conductor |
| power-factor-correction | Engineering | kvar, capacitance for delta, star or single-phase, current and demand saving |
| lumen-method-lighting | Engineering | Room index, luminaire count, even grid, spacing-to-height ratio, power density |
| cash-conversion-cycle | Money | DSO, DIO, DPO, cycle, working capital, cash released and funding saving |
| wacc-hurdle-rate | Money | CAPM cost of equity, after-tax debt, WACC, risk-adjusted hurdle, IRR margin |

Validation: expected values from hand calculation and an independent Python implementation
(`.kevos/knowledge/batch-106-reference.py`, numpy eigen-solver for AHP); records in
`.kevos/knowledge/FORMULA_REGISTRY.json` and `docs/reados/batch-106-validation.md`.

## Rules learned in this batch

- Heading fields need a `key` (unique within the tool).
- Two input definitions with the same `what` text on differently labelled fields fail the input audit; a `what`
  starting "The value of" fails as a generic instruction.
- Arrays returned from the VM engine are from another realm: compare with `Array.from(...)` in tests.
- Electrical tools are preliminary: they never replace AS/NZS 3000 design by a licensed electrician, and the
  result checks say so.
