---
book: pareto-analysis-by-the-numbers
chapterSlug: counting-or-costing
order: 3
title: "Counting or costing"
description: "Weight each category by what one occurrence costs, compare the cost ranking with the count ranking, and decide which ranking fits the improvement goal."
draft: false
---

A Pareto table by count answers "what happens most often?". A Pareto table by cost answers "what costs us most?". The two are often different, and choosing the wrong one sends a team to work on a frequent nuisance while an expensive failure continues.

This is an illustration, continuing the fictional fabrication shop.

## Cost of one occurrence

Priya asks the production planner and the workshop foreman what each kind of defect costs to put right, including grinding, rewelding, inspection and any delay to dispatch. They agree on averages:

| Category | Cost per occurrence | Occurrences | Cost in the month |
| --- | --- | --- | --- |
| A Porosity | A$35 | 48 | A$1,680 |
| B Undercut | A$20 | 31 | A$620 |
| C Spatter | A$8 | 22 | A$176 |
| D Lack of fusion | A$260 | 9 | A$2,340 |
| E Distortion | A$150 | 6 | A$900 |
| F Crack | A$900 | 3 | A$2,700 |
| G Misalignment | A$60 | 12 | A$720 |
| H Undersize weld | A$45 | 5 | A$225 |
| Total | | 136 | A$9,361 |

Lack of fusion is expensive because it is found only by closer inspection, needs the weld cut out and rewelded and may need a further test. A crack is the most expensive of all: the weld is removed, the cause investigated and the repair procedure approved before rewelding.

## The cost ranking

Sorting by cost gives a very different order:

| Rank | Category | Cost | Share | Cumulative |
| --- | --- | --- | --- | --- |
| 1 | F Crack | A$2,700 | 28.8 % | 28.8 % |
| 2 | D Lack of fusion | A$2,340 | 25.0 % | 53.9 % |
| 3 | A Porosity | A$1,680 | 17.9 % | 71.8 % |
| 4 | E Distortion | A$900 | 9.6 % | 81.4 % |
| 5 | G Misalignment | A$720 | 7.7 % | 89.1 % |
| 6 | B Undercut | A$620 | 6.6 % | 95.7 % |
| 7 | H Undersize weld | A$225 | 2.4 % | 98.1 % |
| 8 | C Spatter | A$176 | 1.9 % | 100 % |

By cost, the vital few at 80 % are crack, lack of fusion, porosity and distortion. Cracks, the smallest category by count, are the largest by cost. Spatter, third by count, is last by cost. The KEVOS® [Pareto analysis](/tools/pareto-analysis/) calculator shows both rankings in one table and reports "COST RANKING DIFFERS" when the largest category by count is not the largest by cost.

```figure
type: compare
title: The month's defects ranked two ways
cols: Rank by count | Rank by cost
caption: This is an illustration. Only porosity is in the vital few on both lists.
- A Porosity | 1 | 3
- B Undercut | 2 | 6
- C Spatter | 3 | 8
- * F Crack | 8 | 1
- * D Lack of fusion | 5 | 2
- E Distortion | 6 | 4
```

## Which ranking should guide the work?

Neither ranking is right in general. The choice depends on what the improvement is for:

- **Reduce cost or rework hours:** rank by cost.
- **Reduce the number of nonconformances a customer sees, or the inspection load:** rank by count.
- **Reduce risk to safety or structural integrity:** neither ranking is enough. A single crack in a primary member matters more than any number of spatter balls, whatever they cost to fix. Severity belongs in a risk method such as failure mode and effects analysis, which ranks by severity before frequency.

Priya's manager wants rework cost down, and the structural engineer is uneasy about any crack at all. Porosity sits in both vital few lists and is the largest single category by count. Priya proposes two actions: a cause study on porosity, which is frequent and moderately expensive, and an immediate investigation of the three cracks, because of their cost and their consequences.

## How reliable is a cost per occurrence?

Costs per occurrence are estimates. A small error in a frequent category matters more than the same error in a rare one, because it is multiplied by a larger count. Before acting on a cost Pareto, test whether the order changes if each cost is 20 % higher or lower. In Priya's data, cracks stay first unless their cost falls below about A$780, so the conclusion is robust.

## Common mistakes

- Using the price of the part instead of the cost of putting the defect right.
- Leaving out delay, re-inspection and administration, which often exceed the repair labour.
- Treating a cost ranking as a risk ranking.

## Bringing it together

Porosity is the one category that matters on both counts. Chapter 4 drills into it to find something a welding supervisor can actually change.

---

*Source: KEVOS notes on Pareto analysis. This chapter is general information.*
