# Batch 107, third set: validation record

Three KEVOS® tools (file `handbook107c`, category Running) and two Sport and Fitness books, 21 December 2026, branch
`claude/kevos-batch-107c`.

## Method

Expected values come from hand calculation and an independent Python implementation
(`.kevos/knowledge/batch-107c-reference.py`), and are asserted in `tests/tools-calculators.test.ts` ("Batch 107, third
set") against the browser scripts run unchanged in a VM. In addition, 1,500 random input sets per tool were compared
with the reference: every calculated result agreed to within 1e-14 relative. The two critical power implementations
use the same closed-form line through two points, so there the comparison checks the code, not the choice of model.

| Tool | Cases checked | Key expected values | Status |
| --- | --- | --- | --- |
| running-power-model | default; hill and headwind; lighter runner; tailwind equal to speed; steep descents; mass out of range | 238.778 W; 343.088 W; equivalent flat speed 16.867 km/h | PASS |
| critical-power-two-tests | power and distance modes; swapped tests; equal durations; short test not harder; tests too close; long prediction | CP 266.667 W, W′ 13.2 kJ; critical speed 3.92157 m/s, D′ 176.471 m | PASS |
| interval-power-targets | default; one rep; eight short reps; no reserve; standing recovery; recovery above CP | 295.046 W, τ 485.460 s; 272.667 W with recoveries at 280 W | PASS |

## Books

Every worked figure in both books was recalculated with a separate script. Corrected before commit: the draft said the
two-parameter model understates very short efforts; W′ ÷ t grows without limit as t shrinks, so it overstates them.

## Limitations

- The W′ recovery time constant was fitted to cycling; the tool and the book say so.
- The running power model does not cover braking on descents steeper than about 3 per cent, and says so.
- General information only: not medical or coaching advice.
