# Batch 107 validation record

Eight KEVOS® tools (file `handbook107`) and eight Library books, 20 December 2026, branch `claude/kevos-batch-107`
(based on `deploy/batch-106` at 8039712, the source of the live site).

## Method

Every formula has an expected value from an independent Python implementation
(`.kevos/knowledge/batch-107-reference.py`, standard library only, written separately from the browser code) and,
where practical, a hand calculation shown in the books. The expected values are asserted in
`tests/tools-calculators.test.ts` (section "Batch 107") against the browser scripts run unchanged in a VM. Each tool is
also tested at boundaries, invalid inputs and a case where the result must change. Formula records:
`.kevos/knowledge/FORMULA_REGISTRY.json` (F-107-01 to F-107-11).

## Results

| Tool | Cases checked | Key expected values | Status |
| --- | --- | --- | --- |
| pareto-analysis | default; cost ranking equal to count; flat distribution; tie; no costs; no occurrences; non-integer count | count vital few A, B, C, G 83.09 %; cost vital few F, D, A, E 81.40 % | PASS |
| resource-levelling | default; limits 5, 8, 9, 10; loop; over 120 days; non-integer duration; two activities in series | T 13; peak 9 → 6; Σr² 341 → 305; D, E, G +2 days | PASS |
| prospective-fault-current | default; device under-rated; no cable; very stiff network; voltage factor out of range | 27.966 kA and 64.220 kA peak at the terminals; 21.937 kA and 43.662 kA at the board | PASS |
| motor-starting-voltage-dip | DOL; star-delta; autotransformer; soft starter; too much load torque; weak supply; current limit above locked-rotor current | 858 A, 3.915 % dip, 91.98 % starter voltage, 186.1 % torque | PASS |
| transformer-loading-efficiency | default; idle hours; overload; heavy load; 25 hours; resistance above impedance; equal losses at the best load | 98.970 %; 365.15 kVA; 99.75 kWh a day; A$9,102.19 a year; regulation 2.3506 % | PASS |
| abc-xyz-classification | default; no AZ item; CV equal to a limit; limits out of order; no usage | 2 A, 3 B, 3 C; A share 81.48 %; item B AZ | PASS |
| earned-schedule-forecast | default; on schedule; inside period 1; complete and late; no progress; EV above budget; falling planned value | ES 4.5; SPI(t) 0.75; IEAC(t) 13.33; TSPI(t) 1.375; cost SPI 1.0 at late completion | PASS |
| running-pace-heart-rate | default; same distance; marathon from 10 km (range flag); 180-formula adjustment; measured maximum; maximum below resting; invalid option | 2:01:21; 5:45 per km; zone 2 132–144; MAF 140; stride 1.023 m | PASS |

Test runs on 20 December 2026 (Node 22.24, no `npm ci` in the cloud session):

- `node --test tests/tools-calculators.test.ts`: 1,226 of 1,226 pass.
- `node --test "tests/**/*.test.ts"`: 1,619 of 1,620 pass. The one failure, `tests/contact-client.test.ts`, needs
  `esbuild` from `npm ci` and fails the same way without the dependencies (known issue from batch 106).
- `npm run verify` (astro check, tests and the production build) needs `npm ci`; it is to be run on the release machine
  before deployment.

## Books

All eight books (41 chapters, about 28,000 words): frontmatter within the content schema limits, every figure parsed
and rendered by `tests/kevos-figures.test.ts`, every tool link matched by an approved `book-link` entry (37 new
entries), a unique cover motif and tone for each, and library, publication and SEO tests passing. Worked examples
were recalculated with the tools; slips found in review were corrected before commit (a transformer loss comparison
and a matrix figure that the renderer draws as two by two, replaced by a table).

## Limitations

- Electrical tools are preliminary design aids: three-phase bolted faults only, a constant-impedance motor model and
  transformer losses at reference temperature. Their results say so and refer real designs to a licensed electrical
  engineer and AS/NZS 3000.
- The running guide and tool are general fitness information, with health warnings and emergency advice. They use the
  owner's supplied notes anonymised, and correct two physiology statements in those notes.
