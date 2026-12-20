---
book: pareto-analysis-by-the-numbers
chapterSlug: before-and-after
order: 5
title: "Before and after"
description: "Compare Pareto tables before and after an improvement, check that the change is real rather than chance, and keep the analysis running as a routine."
draft: false
---

An improvement is finished only when the data show that it worked. Comparing Pareto tables before and after is a simple, visual way to do this, as long as both cover the same kind of period and use the same categories.

This is an illustration, continuing the fictional fabrication shop.

## The month after

With the screen and curtain in place at Bay 3, the next month's records show 14 porosity defects instead of 48. The other categories are, by coincidence, unchanged.

| Category | Before | After |
| --- | --- | --- |
| A Porosity | 48 | 14 |
| B Undercut | 31 | 31 |
| C Spatter | 22 | 22 |
| G Misalignment | 12 | 12 |
| D Lack of fusion | 9 | 9 |
| E Distortion | 6 | 6 |
| H Undersize weld | 5 | 5 |
| F Crack | 3 | 3 |
| Total | 136 | 102 |

Running the new month through the KEVOS® [Pareto analysis](/tools/pareto-analysis/) calculator gives a new order. Undercut is now first with 30.4 %, spatter second, porosity third with 13.7 %, and the vital few at 80 % are undercut, spatter, porosity, misalignment and lack of fusion, five categories holding 86.3 % of the defects. Cost falls from A$9,361 to A$8,171, and porosity's cost from A$1,680 to A$490.

```figure
type: compare
title: Porosity before and after the screen at Bay 3
cols: Before | After
caption: This is an illustration. Draw before and after charts on the same scale, with the categories in the same order, so the change is easy to see.
- Porosity defects | 48 | 14
- Share of all defects | 35.3 % | 13.7 %
- Cost of porosity | A$1,680 | A$490
- Total cost of defects | A$9,361 | A$8,171
```

## Is the change real?

A fall from 48 to 14 is large, but defect counts vary from month to month even when nothing changes. Two quick checks help:

1. **Compare with the usual variation.** If porosity has ranged from 40 to 55 over the past six months, 14 is far outside that range.
2. **Use a simple count test.** For counts that behave like random events, the standard deviation is roughly the square root of the count. Around 48, that is about 7, so a month of 34 or fewer would already be unusual; 14 is well beyond it.

For a careful conclusion, plot the monthly counts on a c-chart, which gives control limits for counts of defects, and look for a sustained shift rather than one good month.

## Make sure the improvement did not move the problem

Check the other categories as well. A change that reduces one defect can increase another: a screen that blocks the draught might also trap fumes, or a new procedure might slow work and increase misalignment. In Priya's case the other counts did not move, so the gain is real.

## Keep the analysis running

A Pareto table is most useful as a routine. Priya now:

- runs the analysis monthly with the same categories and cut-off;
- records the cost per occurrence assumptions and reviews them every six months;
- keeps both the count and the cost rankings on one page;
- starts each improvement from the current vital few, not last year's.

When the order stops changing and the totals stop falling, the large, easy causes have gone and the remaining defects may need deeper methods such as designed experiments or capability studies.

## Exercise

Next month undercut falls from 31 to 12 after the welders retrain on travel speed. With the other categories as in the "after" column, what is the total, and which category is now first?

*Guidance:* the total becomes 83. Spatter, at 22, is now first with 26.5 %, followed by porosity at 14 and undercut and misalignment at 12 each.

## Common mistakes

- Comparing a month with a quarter, or changing categories between the two tables.
- Declaring success on one good month.
- Forgetting to check that other categories did not rise.

## Bringing it together

A Pareto analysis chose the problem, a drill-down found its likely cause, and a before-and-after table confirmed the fix. The same cycle, repeated monthly, keeps a team working on the problems that matter most.

---

*Source: KEVOS notes on Pareto analysis. This chapter is general information.*
