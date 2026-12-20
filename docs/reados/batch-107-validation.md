# Batch 107 validation record

Eight KEVOS® running and endurance tools (file `handbook107`) and seven Library books in the new Sport and Fitness
subject, 20 December 2026, branch `claude/project-thread-8tivpf`.

## Method

Every formula has an expected value from an independent Python implementation
(`.kevos/knowledge/batch-107-reference.py`; numpy, with its own bisection for the VDOT race-time solve) and, where
practical, a hand calculation. The expected values are asserted in `tests/tools-calculators.test.ts` (section
"Batch 107") against the browser scripts run unchanged in a VM. Each tool is also tested at boundaries, invalid
inputs and a case where the result must change. Formula records: `.kevos/knowledge/FORMULA_REGISTRY.json`.
Calculations are deterministic and run in the browser; no AI service is used for any of them.

## Results

| Tool | Cases checked | Key expected values | Status |
| --- | --- | --- | --- |
| race-time-predictor | standard exponent; own exponent from two races; distances too close; exponent out of range; extrapolation warning | half 1:40:00 to marathon 12420.538 s; own b 1.06957, marathon 12592.839 s | PASS |
| vdot-training-paces | 10 km in 45:00; out-of-range VDOT | VDOT 45.263; marathon 12435.10 s; T 274.57, I 249.42, R 237.57 s/km; easy 317.97 to 380.73 s/km | PASS |
| heart-rate-zones | reserve and % of maximum; estimates; rest too close to maximum | Tanaka max 176.5 bpm at 45; zone 2 lower bound 127.9 bpm | PASS |
| aerobic-step-test | two five-stage tests; speed outside test B range | mean speed gain 4.107 %; 6.47 bpm saved at stage 2; marathon guide 5.164 m/s | PASS |
| training-load-acwr | four weeks of sessions; identical sessions (monotony undefined) | acute 1515 AU; ACWR 1.1085; monotony 1.0477; strain 1587.2 | PASS |
| grade-adjusted-pace | four-section course; steep climb and descent warnings; gradient limit | 5048.05 s; flat-equivalent 15.297 km | PASS |
| sweat-rate-fluid-plan | one-hour test; post-run mass above pre-run | 1.12 L/h; intake 0.72 L/h; 43.2 g/h carbohydrate; 1008 mg/h sodium | PASS |
| training-block-taper | 50 to 70 km build; no recovery week straight before the taper | peak reached week 6; 9 weeks at peak; race week 35 km; total 1113.07 km | PASS |

`npm run verify` on 20 December 2026: astro check 0 errors (888 files); tests 1,625 of 1,625 pass; production build verified 4,990 pages (metadata, one H1, links, images, JSON-LD), including the 7 new book routes with their chapters and the 8 new `/tools/<id>/` pages. Brand files the build rewrites were restored and not committed.

## Books

Seven books, 33 chapters, about 27,400 words, 86 figures. Frontmatter checked against the content schema, figures
rendered with the site's figure renderer, no H1 lines, every tool link matched by an approved `book-link` entry
(29 new entries), unique cover motif and tone (new motifs `stride` and `heartbeat`). Worked examples were
recalculated with the tools; slips found in review were corrected before commit (an F(10) fraction, a 1500 m
prediction, race splits, the gradient of minimum cost and a coaching anecdote's figures).

## Sources and copyright

The owner's PDFs (training apps review, Abel Kirui notes, Hadd's approach, strength basics, the ultramarathon
building blocks chapter) were used as references only: ideas are summarised in original words and cited; no tables,
routines, photos, product names or prices are reproduced, and the PDFs are not committed. "Epic Runs of the World"
was not used (photographed commercial travel book). Equations come from the published papers named in each guide.

## Limitations

- The tools and books are general guidance for healthy adults. They do not replace a doctor, physiotherapist or
  qualified coach, and say so. Age formulas for maximum heart rate are estimates with a wide spread.
- The fluid plan never advises drinking more than the measured sweat rate and warns about overdrinking.
- The app book names no product; its scores are an example of the method.
