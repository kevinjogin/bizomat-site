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
- Categories are a closed list (test). Use an existing category: Projects, Decide, Quality, Engineering, Money, Running and so on.
  A new category also needs a topic in `src/utils/workos-topics.ts` (batch 107 added Running under Sport & Fitness).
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
| race-time-predictor | Running | Riegel power-law prediction, personal exponent from two races, standard distance table, extrapolation warning |
| vdot-training-paces | Running | Daniels–Gilbert VDOT from a race, equivalent race times, easy, marathon, threshold, interval and repetition paces |
| heart-rate-zones | Running | Maximum heart rate estimates (Tanaka, Gellish, 220 − age), zones by reserve or % of maximum, easy ceiling |
| aerobic-step-test | Running | Two five-stage heart rate step tests: speed gained, heart rate saved, marathon speed guide |
| training-load-acwr | Running | Session RPE load, acute and chronic load, ACWR (coupled and uncoupled), monotony and strain |
| grade-adjusted-pace | Running | Minetti energy cost of gradient by section, course time and flat-equivalent distance |
| sweat-rate-fluid-plan | Running | Sweat rate, hourly fluid capped at sweat rate, carbohydrate and sodium per hour |
| training-block-taper | Running | Weekly build to peak with recovery weeks, linear taper and capped long run |

Validation: `.kevos/knowledge/batch-107-reference.py` (numpy, bisection for VDOT) and the batch 107 section of
`tests/tools-calculators.test.ts`; records in `.kevos/knowledge/FORMULA_REGISTRY.json` and
`docs/reados/batch-107-validation.md`.

## Rules learned in batch 107

- A new tool category needs: the closed list in `tests/tools-calculators.test.ts`, a topic in
  `src/utils/workos-topics.ts`, and unit names used by inputs in `UNIT_NAMES` (`public/tools/input-guides.js`).
- A new Library category needs a taxonomy entry, a `READOS_SUBJECTS` entry and a `DISCOVERY_TOPIC` decision in
  `src/utils/knowledge.ts` (`tests/knowledge-links.test.ts`).
- Training tools are general guidance for healthy adults: they say they do not replace a doctor, physiotherapist or
  qualified coach, and the fluid plan never advises drinking more than the measured sweat rate.

## Batch 107, second set (file `handbook107b`, 1,119 tools in total)

| Tool id | Category | What it calculates |
| --- | --- | --- |
| resource-levelling | Projects | Early-start histogram and exact smoothing within float: peak, Σr², days over a limit (8 activities) |
| prospective-fault-current | Engineering | Network, transformer and cable impedance; I″k, X/R, κ and i_p at two points; breaking capacity |
| motor-starting-voltage-dip | Engineering | Starting current, board dip, starter voltage, torque; DOL, star-delta, autotransformer and soft starter compared |
| transformer-loading-efficiency | Engineering | Loading, efficiency per period, maximum-efficiency load, all-day efficiency, loss cost, regulation |
| abc-xyz-classification | Inventory | Annual usage value, ABC and XYZ classes, combined class and policy (8 items) |
| earned-schedule-forecast | Projects | ES, SPI(t), SV(t), IEAC(t), TSPI(t), cost SPI, CPI and EAC |

Validation: `.kevos/knowledge/batch-107b-reference.py` (independent, standard library) and the batch 107 second set section of
`tests/tools-calculators.test.ts`; records in `docs/reados/batch-107b-validation.md`.

## Rules learned in batch 107, second set

- Heading fields need a `key` (unique within the tool).
- Two input definitions with the same `what` text on differently labelled fields fail the input audit; a `what`
  starting "The value of" fails as a generic instruction.
- Arrays returned from the VM engine are from another realm: compare with `Array.from(...)` in tests.
- Electrical tools are preliminary: they never replace AS/NZS 3000 design by a licensed electrician, and the
  result checks say so.
- Exact searches in the browser carry a step limit and report when it is reached.
- Integer fields marked for sensitivity are skipped by the sensitivity table when ±10 % gives a non-integer.
- Two parallel sessions both used `handbook107` and the same book slugs; check `main` and the open pull requests for
  file keys, tool ids and slugs before starting a batch.

## Batch 109 tools (file `handbook109`, 1,132 tools in total with batch 108 merged)

| Tool id | Category | What it calculates |
| --- | --- | --- |
| gauge-rr-study | Quality | Average and range gauge study: EV, AV, GRR, PV, TV, shares, ndc, share of tolerance |
| customer-lifetime-value | Money | Discounted lifetime value with retention, value to acquisition cost, payback, retention needed |
| ups-battery-runtime | Engineering | Battery current, Peukert runtime with ageing and temperature factors, capacity and strings needed |
| off-grid-solar-sizing | Engineering | Array kWp and panels, battery energy, series and parallel units, days of autonomy |
| price-elasticity-profit | Money | Profit at a new price, break-even volume change, most profitable price on two demand curves |
| critical-chain-buffers | Projects | Root square and cut and paste buffers, planned duration, buffer zone and burn ratio |
| system-availability-redundancy | Maintenance | k-out-of-n subsystems in series, downtime a year, weakest subsystem |
| strength-training-load | Planning | Epley and Brzycki maximum with reps in reserve, training load, weekly sets and volume |

Validation: `.kevos/knowledge/batch-109-reference.py` (also rebuilds the gauge constants from d2 and d3) and the batch
109 section of `tests/tools-calculators.test.ts`; records in `docs/reados/batch-109-validation.md`.

- Batch 109: check open pull requests for batch names and tool file names before naming a batch (#213 took 108).
