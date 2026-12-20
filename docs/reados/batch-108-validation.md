# Batch 108 validation record

Five KEVOS® tools (file `handbook108`) and one Library book on Pareto analysis, 20 December 2026, branch
`claude/project-thread-t7hqp9`. The owner chose the subject ("next batch can be Pareto analysis").

## Method

Every formula has an expected value from hand calculation and an independent Python implementation
(`.kevos/knowledge/batch-108-reference.py`, written separately from the browser code; `math.erfc` for the
p-values). The expected values are asserted in `tests/tools-calculators.test.ts` (section "Batch 108") against the
browser scripts run unchanged in a VM. Each tool is also tested at boundaries, invalid inputs and a case where the
result must change (for example two fewer counts moving a category out of the vital few). Formula records:
`.kevos/knowledge/BATCH-108-REGISTRY.json`.

## Results

| Tool | Cases checked | Key expected values | Status |
| --- | --- | --- | --- |
| pareto-analysis | default; cut-off exactly reached and just missed; Other ranked or kept last; flat data with a large Other; two categories; all zero | total 356; vital few 3 of 8 at 80.0562 %; leading 20 % carries 57.7528 % | PASS |
| cost-weighted-pareto | default; equal unit costs (orders agree); all costs zero | total A$10,299; vital few by cost 5, 2, 4 = A$8,940; largest rank change 4 | PASS |
| pareto-before-after | default; problem moved (others rise); confirmed fall with a rise elsewhere at 90 %; 99 % level; rate increase; identical periods; target outside n; no events | rates 6.5577 and 4.9583 per 1,000; z −3.32069, p 0.000898; target z −6.22752; others z +0.41949 | PASS |
| abc-inventory-classification | default; B cut-off not above A; eight equal items | A$268,700; A 1, 2, 3 (81.3175 %); B 5, 4 (13.7328 %); C 7, 6, 8; equal items need 7 for 80 % | PASS |
| customer-profit-whale-curve | default; no loss-makers; total profit negative | total A$198,000; peak A$235,000 after 6 (118.6869 %); loss-makers 7 and 8, A$37,000 on 13.2841 % of revenue | PASS |

The p-value uses a Chebyshev fit of erfc with fractional error below 1.2e-7; against Python's `math.erfc` it agrees
to 6e-11 at the default case.

Tests run on 20 December 2026: `tests/tools-calculators.test.ts`, `tests/tool-input-guides.test.ts` and
`tests/tools-on-demand.test.ts` (1,239 of 1,239 pass), `tests/reados-covers.test.ts` and
`tests/knowledge-links.test.ts` (18 of 18 pass). Then `npm ci` and `npm run verify`: astro check 0 errors and
0 warnings, 1,622 of 1,622 tests, 4,954 pages verified including the new book, chapter and tool routes.

## Book

`pareto-analysis-by-the-numbers` (Operations), six chapters, about 7,100 words, 17 figures. Frontmatter within the
content schema limits, no H1 lines, every tool link matched by an approved `book-link` entry (11 entries), cover
motif and tone `ledger`/`paper`, unique among published books. Every figure in the worked examples was recalculated
with the tools or by hand; one slip found during review (the expected count in the "problem moved" scenario) was
corrected before commit.

## Limitations

- The tools have no free-text inputs, so categories, items and customers are numbered; the book shows how to keep
  the names alongside.
- The tools page shows results as a table; the Pareto chart itself is drawn in the book's figures, not by the tool.
- The before and after test assumes independent events at a steady rate within each period and uses the normal
  approximation; the result warns when fewer than about 20 events make it rough.
- ABC ranks by money only, and the whale curve's peak is not the profit after dropping loss-makers; both say so.
