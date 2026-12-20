---
book: pareto-analysis-by-the-numbers
chapterSlug: weighting-by-cost-and-consequence
order: 4
title: "Weighting by cost and consequence"
description: "Rank the same problems by what each occurrence costs, see how the priority changes, and keep safety and customer harm ahead of both frequency and cost."
draft: false
---

The most frequent problem is not always the most expensive. A misaligned label is a nuisance: an operator peels it and applies a new one by hand. A wrong date code can mean a whole case quarantined, checked and relabelled, and a penalty from the customer if a single bottle escapes. Counting both as "one reject" treats them as equal. They are not.

This is an illustration, continuing the fictional Harbourline study.

## Putting a cost on each occurrence

Harbourline's operations manager, Tom, works with the accountant to estimate the average cost of one occurrence of each category. They include material lost, labour to rework or sort, line time lost, and the expected cost of claims. The figures are averages: some seal leaks cost a few dollars, others spoil a whole shipper.

| Category | Rejects | Cost per occurrence | Cost over two weeks |
| --- | --- | --- | --- |
| 1. Label misaligned | 148 | A$4 | A$592 |
| 2. Seal leak | 96 | A$35 | A$3,360 |
| 3. Short fill | 41 | A$12 | A$492 |
| 4. Carton crushed | 27 | A$60 | A$1,620 |
| 5. Wrong date code | 18 | A$220 | A$3,960 |
| 6. Cap missing | 11 | A$25 | A$275 |

The six categories cost A$10,299 in the fortnight. Foreign matter is left out of this table on purpose: it is a food safety issue handled under Harbourline's food safety plan, where any occurrence is investigated whatever it costs.

## Two rankings side by side

```figure
type: formula
title: The cost-weighted Pareto
formula: Cost of a category = occurrences × cost per occurrence
caption: Rank once by occurrences and once by cost; find the vital few in each ranking at the same cut-off; compare the two.
- occurrences | from the check sheet
- cost per occurrence | an agreed average for the category
```

The KEVOS® [cost-weighted Pareto](/tools/cost-weighted-pareto/) calculator ranks the six categories both ways.

```figure
type: compare
title: Rank by count and by cost
cols: Rank by count | Rank by cost | Share of cost | Cumulative share of cost
rowhead: Category
- * 5. Wrong date code | 5 | 1 | 38.45 % | 38.45 %
- * 2. Seal leak | 2 | 2 | 32.62 % | 71.07 %
- * 4. Carton crushed | 4 | 3 | 15.73 % | 86.80 %
- 1. Label misaligned | 1 | 4 | 5.75 % | 92.55 %
- 3. Short fill | 3 | 5 | 4.78 % | 97.33 %
- 6. Cap missing | 6 | 6 | 2.67 % | 100.00 %
caption: This is an illustration. The vital few by cost are wrong date codes, seal leaks and crushed cartons, A$8,940 or 86.8 % of the cost.
```

By count, the vital few are labels, seal leaks and short fills. By cost, they are date codes, seal leaks and crushed cartons. Only seal leaks appear in both. Label misalignment, first by count, falls to fourth by cost, a change of three places; wrong date codes rise from fifth to first, a change of four.

```figure
type: bars
title: Cost of line 2 rejects by category over two weeks
x: Category, in order of cost
y: Cost, A$
caption: This is an illustration. Compare with the count-based chart in Chapter 3, where label misalignment led.
- * Wrong date code | 3960
- * Seal leak | 3360
- * Carton crushed | 1620
- Label misaligned | 592
- Short fill | 492
- Cap missing | 275
```

## Which ranking to use

When the rankings disagree, cost usually decides where improvement pays back, because the purpose of the work is to reduce loss. Tom's team now has a stronger case for working on date codes and seal leaks than on labels.

That does not make the count-based Pareto wrong. Frequency matters for other reasons. Frequent problems interrupt operators, hide other problems and are often cheap to fix. Priya's team had already found the worn guide rail on the labeller, and replacing it costs less than a day's rejects. Harbourline decides to do both: fit the new rail now, and open a project on date coding and seal leaks.

## Severity comes first

Cost is not the only weight. A problem that could injure someone, breach food safety law or reach a customer as a hazard is handled by severity, ahead of both frequency and cost. The same principle drives the severity-first rule in failure mode and effects analysis: a rare, serious problem should never wait behind a frequent, trivial one. In a cost-weighted Pareto, keep such categories out of the ranking or flag them, as Harbourline did with foreign matter.

## Getting the costs right

A cost-weighted Pareto is only as good as the cost per occurrence. Three cautions apply.

- Use one costing basis for every category. If seal leaks include line time but date codes do not, the ranking is biased.
- Count each cost once. A crushed carton that leads to a customer claim should not be counted under both categories.
- Remember the spread. An average of A$220 for date codes may hide one recall-level event among many cheap ones. Where the spread is wide, look at the worst cases as well as the average.

## Common mistakes

- Using frequency alone to justify a project whose real purpose is to save money.
- Estimating costs for the favourite category in detail and guessing the rest.
- Putting safety-critical categories into a cost ranking where they can come last.
- Treating the cost per occurrence as fixed when it changes with volume or customer.

## Questions to ask

- Does the order change when cost is used instead of count?
- Which categories carry safety or legal consequences, and how are they handled?
- Has finance agreed the cost per occurrence for every category?
- Is there a cheap fix for a frequent, low-cost problem that is worth doing anyway?

## Bringing it together

Weighting by cost moved date codes and seal leaks to the top of Harbourline's list. The labeller rail was fixed anyway, because it was cheap. The next chapter asks whether that fix actually worked.

---

*Source: KEVOS notes on Pareto analysis, drawing on Juran and De Feo (2016) for the cost of poor quality. This chapter is general information.*
