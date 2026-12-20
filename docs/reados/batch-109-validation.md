# Batch 109 validation record

Eight KEVOS® tools (file `handbook109`) and six Library books, 21 December 2026, branch `claude/kevos-batch-109`
(based on `claude/kevos-batch-107` at fc0ed16, which already merges `main` at d0afb91). Named batch 109 because an
open pull request (#213) already uses the name batch 108 and the file `handbook108`.

## Method

Every formula has an expected value from an independent Python implementation
(`.kevos/knowledge/batch-109-reference.py`, standard library only, written separately from the browser code). For the
gauge study it also rebuilds the published constants K1, K2 and K3 from first principles (d2 and d3 of the range by
numerical integration, d2* by Duncan's approximation); all eleven constants agree to four decimals. Expected values
are asserted in `tests/tools-calculators.test.ts` (section "Batch 109") against the browser scripts run unchanged in a
VM, with boundary, invalid-input and changed-result cases. Formula records: `.kevos/knowledge/FORMULA_REGISTRY.json`
(F-109-01 to F-109-08).

## Results

| Tool | Cases checked | Key expected values | Status |
| --- | --- | --- | --- |
| gauge-rr-study | default; 2 operators × 2 trials × 5 parts; equal operator averages; part range 0.2 and 0.005; no tolerance; no variation; no part spread; 11 parts | EV 0.0026586; AV 0.0023034; GRR 0.0035176 mm; 21.82 %; ndc 6; 10.55 % of tolerance | PASS |
| customer-lifetime-value | default; retention 50 %; acquisition cost 600 and 0; one year with no retention; no discount; 100 % retention refused | A$474.77 over 10 years; A$480 with no horizon; 3.17 to 1; 9.375 months; 67.66 % retention for 3 to 1 | PASS |
| ups-battery-runtime | default; 60 minutes required; two strings; k = 1; k out of range | 56.61 A; 52.18 min; 84.79 min at k = 1; 63.04 Ah; 2 strings and 112.3 Ah for 60 min | PASS |
| off-grid-solar-sizing | default; 2 peak sun hours; unit voltage not dividing the system voltage; 25.6 V system | 2.587 kWp; 6 panels; 24.19 kWh; 4 × 3 units; 3.81 days | PASS |
| price-elasticity-profit | straight line; constant elasticity; 10 % cut; inelastic constant demand; no change; positive elasticity refused | +A$120; break-even −8.20 %; optimum A$51.625 (line) and A$58.67 (constant); cut −A$2,640 | PASS |
| critical-chain-buffers | default; green and red zones; cut and paste; eight tasks; aggressive above safe; zero duration | root square 12.92 days; cut and paste 14.5; plan 54.92; 46.4 % used; burn 1.16 | PASS |
| system-availability-redundancy | default; second compressor; single unit; one of two; needed above installed | 98.0206 %; 173.4 h a year; 96.6722 % with no redundancy; 99.9425 % with a second compressor | PASS |
| strength-training-load | average; Epley; Brzycki; a single; more than 15 reps; fractional reps | Epley 98.67 kg; Brzycki 96.0 kg; 73.0 → 72.5 kg; 8 sets a week; 4,640 kg; next 75 kg | PASS |

Test runs on 21 December 2026 (Node 22.24, no `npm ci` in the cloud session):

- `node --test tests/tools-calculators.test.ts tests/tool-input-guides.test.ts tests/tools-on-demand.test.ts`: all pass.
- `node --test "tests/**/*.test.ts"`: 1,633 of 1,634 pass; after merging `main` (batch 108, #213), 1,638 of 1,639. The one failure, `tests/contact-client.test.ts`, needs
  `esbuild` from `npm ci` and fails the same way without the dependencies (known issue).
- `npm run verify` (astro check, tests and the production build) runs in the pull request's CI and on the release
  machine before deployment.

## Books

Six books, 31 chapters, about 31,000 words: frontmatter within the content schema limits, every figure parsed and
rendered by `tests/kevos-figures.test.ts`, every tool link matched by an approved `book-link` entry (38 new entries),
a unique cover motif and tone for each (set in `src/utils/reados-covers.ts`), and library, chapter and link tests
passing. Worked examples were recalculated with the tools and in Python.

Two tools have no new book on purpose, to avoid duplicating existing reading, and are linked by reviewed entries
instead: customer-lifetime-value to the edited chapter "Customer lifetime value, acquisition cost and retention"
(collection Pricing, Margins and Profitability), and system-availability-redundancy to the redundancy chapter of
Breakdowns and Buffers by the Numbers.

## Limitations

- The UPS and off-grid solar tools and books are preliminary design aids. They refer real designs to licensed
  electricians and qualified designers, the battery maker's constant-power tables and AS/NZS 3000, AS/NZS 4509.2,
  AS/NZS 5033 and AS/NZS 5139.
- The strength training book and tool are general fitness information for healthy adults with health cautions,
  emergency and healthdirect numbers, and dietitian referral; they give no supplement or medicine amounts. The two
  supplied muscle-gain ebooks were assessed and not used as sources.
- The gauge study uses the average and range method; the books say when the analysis of variance method is needed.
