# Batch 106 validation record

Eight KEVOS® tools (file `handbook106`) and nine Library books, 20 December 2026, branch `claude/kevos-batch-106`.

## Method

Every formula has an expected value from hand calculation, an independent Python implementation
(`.kevos/knowledge/batch-106-reference.py`; numpy's eigen-solver for the pairwise weights) or both. The expected
values are asserted in `tests/tools-calculators.test.ts` (section "Batch 106") against the browser scripts run
unchanged in a VM. Each tool is also tested at boundaries, invalid inputs and a case where the result must change
(for example one more day than an activity's float). Formula records: `.kevos/knowledge/FORMULA_REGISTRY.json`.

## Results

| Tool | Cases checked | Key expected values | Status |
| --- | --- | --- | --- |
| cpm-network-schedule | default network; deadline 26; loop; self link; predecessor outside n; milestones only; float absorbed and exceeded | T 27; critical A, C, E, G, H; F floats 9 and 9; D 1 and 1; B 1 and 0 | PASS |
| ahp-decision-matrix | default; perfectly consistent matrix; strongly inconsistent matrix; reversed judgement | w1 0.5650091; λmax 4.1169824; CR 0.0433268; consistent weights 8/15, 4/15, 2/15, 1/15 with CR 0 | PASS |
| fmea-risk-priority | default; no flags; one mode; maximum ratings; out-of-range and non-integer ratings | top RPN 245; order 2, 3, 1, 5, 4; 4 flagged | PASS |
| voltage-drop-check | 3-phase copper; single-phase; aluminium over limit; reactance makes limit unreachable; zero power factor; recalculation at Lmax and Amin | 10.0536307 V, 2.5134 %; Lmax 119.3599 m; Amin 2.98972 mm² | PASS |
| power-factor-correction | delta; star; single-phase; target not above existing; target 1.0 | 118.3993 kvar; 785.1599 µF delta; 2355.4798 µF star; A$688.26 a month | PASS |
| lumen-method-lighting | default; spacing fails at Hm 1; one luminaire; square room exactly 16; large hall with even-grid rule | K 2.5; N 33.33; 5 × 7 = 35; 420 lx; 6.5625 W/m² | PASS |
| cash-conversion-cycle | default; target met; reduction above current DSO; all balances zero | DSO 63.875; DIO 70.1923; DPO 42.1154; CCC 91.9519; release A$585,205.48 | PASS |
| wacc-hurdle-rate | default; IRR below hurdle; all equity; no capital | ke 11.0 %; WACC 8.56 %; hurdle 10.56 %; margin 3.44 points | PASS |

`npm ci` then `npm run verify` on 20 December 2026, with the owner's approval: astro check 0 errors and
0 warnings (884 files); tests 1,617 of 1,617 pass; production build verified 4,942 pages (metadata, one H1, links,
images, JSON-LD), including the 9 new book routes with their chapters and the 8 new `/tools/<id>/` pages.
Brand files the build rewrites were restored and not committed.

## Books

All nine books: frontmatter checked against the content schema limits, 47 figures rendered with the site's figure
renderer, no H1 lines, every tool link matched by an approved `book-link` entry, unique cover motif and tone.
Worked examples were recalculated with the tools or by hand; four arithmetic slips found during review were
corrected before commit (a tie case, a cost threshold, two rounding statements).

## Limitations

- Electrical and lighting tools are preliminary design aids. They do not check current rating, protection, fault
  loop impedance, uniformity, glare or code compliance, and say so in their results.
- The health guide is general information without doses, built from government and product information sources;
  a review by a health professional is recommended before publication.
