---
book: pareto-analysis-by-the-numbers
chapterSlug: building-and-reading-the-pareto
order: 3
title: "Building and reading the Pareto"
description: "Sort the categories, add up their shares, find the vital few at a chosen cut-off and read the cumulative curve, with a worked example from two weeks of rejects."
draft: false
---

Priya's two weeks of tally sheets add up to 356 rejected bottles. On their own, eight totals in the order they appear on the sheet say little. Sorted and added up, they say a great deal.

This is an illustration, continuing the fictional Harbourline study.

## The arithmetic

A Pareto table needs only three columns beyond the counts.

```figure
type: formula
title: The Pareto table
formula: Share = category count ÷ total × 100
formula: Cumulative share = running total ÷ total × 100
caption: Categories are sorted from largest to smallest before the running total is taken. Other is kept last whatever its size. The vital few are the smallest number of leading categories whose cumulative share reaches the chosen cut-off.
- Share | each category's part of the total
- Cumulative share | the leading categories' part together
```

| Rank | Category | Rejects | Share | Cumulative share |
| --- | --- | --- | --- | --- |
| 1 | Label misaligned | 148 | 41.57 % | 41.57 % |
| 2 | Seal leak | 96 | 26.97 % | 68.54 % |
| 3 | Short fill | 41 | 11.52 % | 80.06 % |
| 4 | Carton crushed | 27 | 7.58 % | 87.64 % |
| 5 | Wrong date code | 18 | 5.06 % | 92.70 % |
| 6 | Cap missing | 11 | 3.09 % | 95.79 % |
| 7 | Foreign matter | 6 | 1.69 % | 97.47 % |
| 8 | Other | 9 | 2.53 % | 100.00 % |

Other, with 9 rejects, is larger than foreign matter but stays last: it is a mixture, not a category.

## Drawing the chart

The Pareto chart puts the sorted counts as bars, largest on the left, and the cumulative share as a line rising above them. The bars show which category is largest; the line shows how quickly the total is used up.

```figure
type: bars
title: Line 2 rejects by category over two weeks
x: Category, largest first, Other last
y: Rejected bottles
caption: This is an illustration. 356 rejects in total. The first three bars hold 285 of them.
- * Label misaligned | 148
- * Seal leak | 96
- * Short fill | 41
- Carton crushed | 27
- Wrong date code | 18
- Cap missing | 11
- Foreign matter | 6
- Other | 9
```

```figure
type: line
title: Cumulative share of rejects
x: Number of leading categories
y: Cumulative share, %
ymin: 0
ymax: 100
legend: Cumulative share
mark: 3 | Vital few
caption: This is an illustration. The curve rises steeply over the first three categories and flattens after them; three of eight categories reach 80.06 %.
- 0 | 0
- 1 | 41.57
- 2 | 68.54
- 3 | 80.06
- 4 | 87.64
- 5 | 92.70
- 6 | 95.79
- 7 | 97.47
- 8 | 100
```

## Finding the vital few

With the conventional cut-off of 80 %, the vital few are the first three categories: label misalignment, seal leaks and short fills, together 80.06 % of the rejects. That is 3 of 8 categories, or 37.5 % of them. Had short fill been two rejects smaller, the three would have reached only 79.94 % and carton crushing would have joined the vital few. A sharp boundary on a cut-off is a convention, not a law of nature: look at the shape of the curve as well as the number.

The KEVOS® [Pareto analysis](/tools/pareto-analysis/) calculator produces this table from the eight counts, keeps Other last, and reports the vital few and their share. It also reads the cumulative curve at the leading 20 % of categories. With eight categories, 20 % is 1.6 categories, so it interpolates between the first category (41.57 %) and the first two (68.54 %): 41.57 + 0.6 × 26.97 = 57.75 %. Here the leading fifth of the categories carries well over half the rejects: a clearly concentrated problem.

## Reading the shape

Three shapes are worth recognising.

```figure
type: compare
title: Three Pareto shapes and what they mean
cols: What the curve does | What to do
rowhead: Shape
- * Steep then flat | Rises quickly over a few categories | Act on the vital few
- Steady climb | Needs most categories to reach 80 % | Regroup or stratify the data
- One giant bar | A single category holds most of the total | Split it into more specific categories
caption: The calculator flags the second shape when the vital few need more than half the categories.
```

A single dominant bar sounds ideal, but it can mean the category is too broad. If "Label misaligned" had held 90 % of the rejects, the next step would be to split it by labeller head or by product before choosing a fix.

## What the Pareto cannot tell you

The chart says where the rejects are, not why they happen. Label misalignment could be the applicator, the bottles, the label stock or the line speed. The Pareto chooses the problem; cause analysis, with tools such as a cause and effect diagram, observation at the machine and simple experiments, finds the cause. Priya's team spends the next fortnight on the labeller and finds a worn guide rail that lets bottles rotate before the label is applied.

## Common mistakes

- Plotting the categories in the order of the check sheet instead of largest first.
- Placing Other in its size order, where it can look like a real cause.
- Treating the cut-off as exact and ignoring a category just outside it.
- Jumping from the chart to a solution without finding the cause.

## Questions to ask

- How steep is the curve over the first few categories?
- Would one or two more events change which categories are in the vital few?
- Is the largest bar one problem or several sharing a name?
- Who will investigate the leading category, and by when?

## Bringing it together

The count-based Pareto puts label misalignment first. Before committing the team, Harbourline's operations manager asks a sharper question: which of these rejects costs the most? The next chapter answers it.

---

*Source: KEVOS notes on Pareto analysis, drawing on Ishikawa (1982) and Montgomery (2019) for constructing and reading the Pareto chart. This chapter is general information.*
