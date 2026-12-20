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

## Batch 107 tools (file `handbook107`, 1,113 tools in total)

| Tool id | Category | What it calculates |
| --- | --- | --- |
| pareto-analysis | Quality | Shares, cumulative shares and vital few by count and by cost (8 categories) |
| resource-levelling | Projects | Early-start histogram and exact smoothing within float: peak, Σr², days over a limit (8 activities) |
| prospective-fault-current | Engineering | Network, transformer and cable impedance; I″k, X/R, κ and i_p at two points; breaking capacity |
| motor-starting-voltage-dip | Engineering | Starting current, board dip, starter voltage, torque; DOL, star-delta, autotransformer and soft starter compared |
| transformer-loading-efficiency | Engineering | Loading, efficiency per period, maximum-efficiency load, all-day efficiency, loss cost, regulation |
| abc-xyz-classification | Inventory | Annual usage value, ABC and XYZ classes, combined class and policy (8 items) |
| earned-schedule-forecast | Projects | ES, SPI(t), SV(t), IEAC(t), TSPI(t), cost SPI, CPI and EAC |
| running-pace-heart-rate | Planning | Riegel prediction, paces, heart rate reserve zones, 180 formula, stride length |

Validation: `.kevos/knowledge/batch-107-reference.py` (independent, standard library) and the batch 107 section of
`tests/tools-calculators.test.ts`; records in `docs/reados/batch-107-validation.md`.

## Rules learned in this batch

- Heading fields need a `key` (unique within the tool).
- Two input definitions with the same `what` text on differently labelled fields fail the input audit; a `what`
  starting "The value of" fails as a generic instruction.
- Arrays returned from the VM engine are from another realm: compare with `Array.from(...)` in tests.
- Electrical tools are preliminary: they never replace AS/NZS 3000 design by a licensed electrician, and the
  result checks say so.

- Batch 107: exact searches in the browser carry a step limit and report when it is reached.
- Batch 107: integer fields marked for sensitivity are skipped by the sensitivity table when ±10 % gives a non-integer.

## Batch 108 tools (file `handbook108`, 1,121 tools in total)

| Tool id | Category | What it calculates |
| --- | --- | --- |
| track-lane-stagger | Geometry | Line of running, lap length per lane, stagger and marking value for 200, 400, 800 m and relays (cut-in allowance) |
| running-track-surface-quantities | Quoting | Oval area, overall size, lane line length and paint, surfacing volume, budget with contingency |
| throw-release-range | Mechanics | Drag-free range, flight time, peak, best angle for the release height, gain from speed against angle |
| jump-energy-height | Mechanics | Pole vault and high jump energy model: centre-of-mass rise, bar cleared, speed needed |
| sprint-wind-drag | Mechanics | Air density from pressure and temperature, drag force and power with wind, change from still air |
| combined-events-points | Mathematics | Decathlon and heptathlon points per event and total (IAAF 2001 tables formula) |
| heats-and-lanes-allocation | Operations | Heats and sizes, qualifiers by place and time, serpentine seeding, track time for the round |
| race-pace-splits | Planning | Speed, pace per km and lap, lap clock times with even or negative split, Riegel prediction |

Validation: `.kevos/knowledge/batch-108-reference.py` and the batch 108 section of `tests/tools-calculators.test.ts`;
records in `docs/reados/batch-108-validation.md`. `race-pace-splits` shares only the Riegel line with
`running-pace-heart-rate` (batch 107); the two are cross-linked.

- Batch 108: a stagger marking value rounds each bend's stagger up to the millimetre, which reproduces the World
  Athletics plan; the exact stagger is shown beside it.
