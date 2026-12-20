---
book: pareto-analysis-by-the-numbers
chapterSlug: building-the-pareto-table
order: 2
title: "Building the Pareto table"
description: "Sort categories by count, work out each share and the cumulative share, and apply a clear rule for which categories form the vital few."
draft: false
---

The Pareto table is a sorted list with two running totals. It takes ten minutes by hand and a few seconds with a calculator, and it is worth doing by hand once so that the numbers mean something.

This is an illustration, continuing the fictional fabrication shop.

## The month's counts

Priya's check sheets for the month give these totals:

| Category | Occurrences |
| --- | --- |
| A Porosity | 48 |
| B Undercut | 31 |
| C Spatter | 22 |
| D Lack of fusion | 9 |
| E Distortion | 6 |
| F Crack | 3 |
| G Misalignment | 12 |
| H Undersize weld | 5 |
| Total | 136 |

## Share and cumulative share

```figure
type: formula
title: Share and cumulative share
formula: share_i = n_i ÷ N × 100 %
formula: cumulative_k = share_1 + share_2 + … + share_k
caption: n_i is the count in category i and N the total of all categories. Categories are sorted from largest to smallest before the cumulative share is added up.
- n_i | count in category i
- N | total count
- k | position in the sorted list
```

Sorted largest first, the table becomes:

| Rank | Category | Count | Share | Cumulative |
| --- | --- | --- | --- | --- |
| 1 | A Porosity | 48 | 35.3 % | 35.3 % |
| 2 | B Undercut | 31 | 22.8 % | 58.1 % |
| 3 | C Spatter | 22 | 16.2 % | 74.3 % |
| 4 | G Misalignment | 12 | 8.8 % | 83.1 % |
| 5 | D Lack of fusion | 9 | 6.6 % | 89.7 % |
| 6 | E Distortion | 6 | 4.4 % | 94.1 % |
| 7 | H Undersize weld | 5 | 3.7 % | 97.8 % |
| 8 | F Crack | 3 | 2.2 % | 100 % |

When two categories have the same count, keep a fixed rule for their order, such as the earlier letter first, so that the table does not change each time it is drawn.

## Which categories are the vital few?

Teams use different rules, and the rule should be written down before the analysis. This book, and the KEVOS® [Pareto analysis](/tools/pareto-analysis/) calculator, use this one:

> The vital few are the leading categories up to and including the one whose cumulative share first reaches the cut-off.

With an 80 % cut-off, porosity, undercut and spatter reach 74.3 %, which is short. Misalignment takes the total to 83.1 %, so it is included. The vital few are A, B, C and G: four of the eight categories, carrying 113 of the 136 defects.

The cut-off is a choice. At 70 %, the vital few would be A, B and C, with 74.3 % of the defects. Many teams use 80 % because it usually leaves a short list; what matters is using the same rule each month so that results can be compared.

```figure
type: bars
title: Welding defects in the month, largest first
x: Category
y: Occurrences
caption: This is an illustration. The four highlighted categories reach the 80 % cut-off; the other four together hold 23 defects.
- * A Porosity | 48
- * B Undercut | 31
- * C Spatter | 22
- * G Misalignment | 12
- D Lack of fusion | 9
- E Distortion | 6
- H Undersize | 5
- F Crack | 3
```

## Reading the shape

A strong Pareto effect shows a few tall bars and a long, low tail, with the cumulative line rising steeply at first and then flattening. Priya's data has that shape: the first two categories alone hold more than half the defects.

If the cumulative line rises almost evenly, the categories are similar in size and no small group dominates. The calculator flags this when more than 60 % of the categories are needed to reach the cut-off. With eight categories of ten defects each, seven are needed to pass 80 %, which says that the categories, not the process, need rethinking: perhaps the defects share a common cause that cuts across the categories, such as an untrained welder or a damp batch of electrodes.

## Exercise

A machining cell records 40 rejects for burrs, 25 for wrong diameter, 15 for surface finish, 10 for wrong length, 6 for damage in handling and 4 for missing features. Find the vital few at 80 %.

*Guidance:* the total is 100, so the shares equal the counts. Burrs (40 %) and diameter (65 %) are short of 80 %; surface finish takes it to 80 % exactly, so the vital few are the first three categories.

## Common mistakes

- Drawing the bars in the order of the check sheet instead of largest first.
- Changing the cut-off rule between months.
- Reading the cumulative percentage of the wrong row when the table has ties.

## Bringing it together

By count, Priya's vital few are porosity, undercut, spatter and misalignment. Before taking that list to the supervisor, she asks a second question in Chapter 3: what did each category cost?

---

*Source: KEVOS notes on Pareto analysis. This chapter is general information.*
