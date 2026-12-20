# Batch 108 validation record

Eight KEVOS® tools (file `handbook108`) and four Library books on athletics, 20 December 2026, branch
`claude/kevos-batch-108` (based on `claude/kevos-batch-107`, which is based on `deploy/batch-106` at 8039712).

## Method

Every formula has an expected value from an independent Python implementation
(`.kevos/knowledge/batch-108-reference.py`, standard library only, written separately from the browser code) and a
hand calculation shown in the books. The expected values are asserted in `tests/tools-calculators.test.ts` (section
"Batch 108") against the browser scripts run unchanged in a VM, with boundary, invalid-input and warning cases.
Formula records: `.kevos/knowledge/FORMULA_REGISTRY.json` (F-108-01 to F-108-08).

Published checks: the World Athletics 400 m standard track marking plan (staggers for lanes 2 to 4 of the 200 m,
400 m, 800 m and 4 × 400 m) and two combined-events totals on the public record (decathlon 9045, 2015; heptathlon
7291, 1988).

## Results

| Tool | Key expected values | Status |
| --- | --- | --- |
| track-lane-stagger | lane 1 lap 400.0012 m; 400 m lane 2 stagger 7.0372 m (marking 7.038); lane 8 53.0301 m; 800 m lane 8 26.9360 m; 12 plan values equal | PASS |
| running-track-surface-quantities | oval 4,184.875 m²; 176.91 × 92.52 m; lines 3,459.63 m; 54.40 m³; AUD 454,444.64 | PASS |
| throw-release-range | 13.5 m/s, 37°, 2.1 m: 20.309 m, 1.884 s; best 42.09°, 20.571 m | PASS |
| jump-energy-height | pole vault rise 4.140 m, peak 5.490 m; high jump rise 1.032 m | PASS |
| sprint-wind-drag | 10 m/s, +2 m/s wind: 8.714 N against 13.616 N in still air (−36 %); −2 m/s: +44 % | PASS |
| combined-events-points | 9045 and 7291 reproduced event by event | PASS |
| heats-and-lanes-allocation | 27 athletes, 8 lanes: heats of 7, 7, 7, 6; serpentine seeds; 24 minutes | PASS |
| race-pace-splits | 1500 m in 4:00.00: 6.25 m/s, 64.0 s a lap, 5000 m predicted 14:19.9; 2 % negative split ends at 240.0 s | PASS |

## Suites

- `node --test "tests/**/*.test.ts"`: 1,627 of 1,628 pass. The one failure, `tests/contact-client.test.ts`, needs
  the `esbuild` package (KI-013) and fails the same way without these changes.
- Not run here: `npm run check` and `npm run build` (no `node_modules`; package installs are blocked in this
  session). Run `npm run verify` before deploying.

## Originality and rights

The supplied Athletics.pdf (UK Athletics, Know the Game: Athletics, A & C Black, all rights reserved) was read for
topics only. A scan of every 8-word run in the four books and four tool files against its OCR text found none
shared. No rule text, scoring table or illustration from World Athletics is reproduced; the combined-events
coefficients are the published formula's parameters, cited to the IAAF 2001 tables.
