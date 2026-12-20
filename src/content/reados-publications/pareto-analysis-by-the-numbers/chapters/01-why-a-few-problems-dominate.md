---
book: pareto-analysis-by-the-numbers
chapterSlug: why-a-few-problems-dominate
order: 1
title: "Why a few problems dominate"
description: "Understand the vital few principle, where it comes from, why it appears in defect data and how to collect records that make a Pareto analysis possible."
draft: false
---

In most workplaces, problems are not spread evenly. A handful of defect types cause most of the rework, a few machines cause most of the downtime and a small number of customers raise most of the complaints. Joseph Juran called this the principle of the vital few and the useful many, and named it after the economist Vilfredo Pareto, who had noticed a similar imbalance in the distribution of wealth. The often-quoted "80/20" is a reminder, not a law: the real split may be 70/30 or 90/10, and in some data there is no strong imbalance at all.

The reason the pattern is so common is that problems have causes, and causes are not equal. One worn gas regulator can produce dozens of porous welds; one confusing drawing note can produce a run of wrong-sized parts. When causes of very different strength act on the same process, the categories they produce end up very different in size.

This is an illustration. Priya is the quality engineer at a fictional fabrication shop that welds beams, columns and brackets for commercial buildings. Inspectors check every weld visually and record each defect they find. Her manager asks a simple question: where should the welding supervisor spend his time next month?

## Start with a check sheet

A Pareto analysis is only as good as the records behind it. Before any calculation, the categories have to be defined so that two inspectors would put the same defect in the same place. Priya's check sheet has eight categories:

| Category | What the inspector records |
| --- | --- |
| A Porosity | gas pores visible in the weld surface |
| B Undercut | a groove melted into the parent metal at the weld toe |
| C Spatter | metal droplets stuck to the surface near the weld |
| D Lack of fusion | weld metal not fused to the parent metal or the previous run |
| E Distortion | the part bent out of tolerance by welding heat |
| F Crack | any crack in the weld or heat-affected zone |
| G Misalignment | parts welded out of position |
| H Undersize weld | weld leg or throat smaller than drawn |

Good categories share four properties:

- **They do not overlap.** A defect is counted once, in one category.
- **They are specific enough to act on.** "Poor workmanship" is not a category; "undercut" is.
- **There are not too many of them.** Six to ten categories usually work; a long tail can be grouped as "Other", as long as Other does not become the largest bar.
- **They cover one period and one process.** Mixing a month of shop welds with a year of site welds gives a ranking that describes neither.

```figure
type: steps
title: From a defect to a Pareto table
caption: Each step depends on the one before it. A badly defined category cannot be fixed by careful arithmetic later.
- Define | agree the categories and what each includes
- Record | one tick per defect, with date, job and welder
- Total | count each category for the period
- Rank | sort largest first and work out the shares
- * Act | study the causes of the vital few
```

## What a count does and does not tell you

A count tells you how often something happened. It does not tell you how much it mattered. A cracked weld that has to be gouged out, rewelded and tested is a very different event from a spatter ball that takes thirty seconds to grind off. Chapter 3 shows how to weight the count by cost, and why the two rankings can point in different directions.

A count also does not tell you why. Pareto analysis is a way of choosing where to look; the looking itself needs cause analysis, such as a cause-and-effect diagram, a five-whys discussion with the welders or a designed experiment.

## Common mistakes

- Starting the analysis before the categories are agreed, then arguing about the result.
- Letting "Other" grow until it is the biggest category.
- Counting defective parts in one category and defects in another, so the totals mean different things.
- Treating 80/20 as a target and forcing the data to fit it.

## Bringing it together

Priya's month of records holds 136 defects in eight well-defined categories. Chapter 2 turns them into a Pareto table and finds the vital few.

---

*Source: KEVOS notes on Pareto analysis. This chapter is general information.*
