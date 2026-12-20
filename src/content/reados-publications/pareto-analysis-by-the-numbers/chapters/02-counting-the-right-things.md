---
book: pareto-analysis-by-the-numbers
chapterSlug: counting-the-right-things
order: 2
title: "Counting the right things"
description: "Design categories that do not overlap, a check sheet operators will fill in, a fair period and a single unit, so that the Pareto points at something you can act on."
draft: false
---

A Pareto chart can only rank what it is given. Feed it vague categories and it will rank vagueness. Before Harbourline's team draws anything, Priya spends a morning with the shift leaders deciding what will be counted, how and for how long.

This is an illustration, continuing the fictional Harbourline study.

## Start from the question

The question decides the unit. Harbourline's question is "which rejects on line 2 should we tackle first?" A reject is a bottle taken off the line, so the first count is bottles rejected, by reason. Other questions would need other units:

- "Where are we losing time?" counts minutes of stoppage by cause.
- "What costs us most in quality?" counts dollars, which Chapter 4 adds.
- "What annoys customers most?" counts complaints by type.

Mixing units in one chart, such as minutes for some categories and occurrences for others, makes the ranking meaningless. Every category must be measured the same way.

## Categories that work

Good categories have four properties. They are observable by the person recording them, without investigation. They do not overlap, so each reject goes in exactly one box. They are specific enough to suggest where to look. And there are not too many: six to ten is manageable on a check sheet.

The first draft at Harbourline had a category called "operator error". Priya removed it. It describes a guess about the cause, not something an operator can see on the bottle, and nobody records their own errors reliably. She also split "label problem" into misaligned labels and wrong date codes, because those come from different machines and have very different consequences.

```figure
type: compare
title: Draft and final categories for line 2 rejects
cols: Problem with the draft | Final category
rowhead: Draft category
- Label problem | Two different machines and risks combined | Label misaligned; Wrong date code
- Operator error | A guessed cause, not an observation | Removed
- Leaking | Clear and observable | Seal leak
- Underweight | Clear and observable | Short fill
- * Packaging damage | Covered cartons and bottles alike | Carton crushed; Cap missing
- Contamination | Clear and observable | Foreign matter
caption: This is an illustration. The final list has seven named categories plus Other.
```

## The Other category

Some rejects will not fit any named category. They go into Other, which on a Pareto chart sits at the end whatever its size, because it is not one problem but a collection of small ones. If Other grows beyond about a tenth of the total, or becomes one of the largest bars, it is hiding a category that deserves a name. The remedy is to read the notes written against the Other entries and split it.

## The check sheet

Harbourline uses a simple tally sheet at the reject station: categories down the side, hours across the top, and a stroke for each bottle removed. A check sheet works when it is quicker to fill in than to ignore. Priya keeps it to one page, prints the category definitions on the back and asks the shift leader to initial it at the end of each shift.

```figure
type: checklist
title: Check sheet rules for the two-week count
caption: This is an illustration of Harbourline's rules.
- x One reject, one stroke, in one category only
- x The category definitions printed on the back of the sheet
- x Anything that fits no category goes in Other with a short note
- x The same sheet on both shifts, initialled at the end of each shift
- x Units produced recorded from the line counter for each shift
- ? Sheets collected daily and totalled by the quality technician
```

The last two rules matter later. Recording the units produced lets the team turn counts into rates, which is essential when comparing periods of different length or output (Chapter 5).

## A fair period

The period must be long enough to include the usual variety of products, shifts and suppliers, and short enough that the process has not changed during it. Two weeks covers Harbourline's full product rotation. A Pareto built from a single bad day will rank that day's special cause, which may never return.

Volume matters too. With only a few dozen events, the order of the smaller categories can change with a handful more. As a rough guide, aim for at least 50 events in total before reading much into the ranks below the first two or three.

## Stratify before you conclude

A flat Pareto, where most categories are needed to reach 80 %, does not mean there is nothing to find. It often means the problem is concentrated along a dimension the categories ignore. Splitting the same counts by machine, shift, product, supplier or time of day frequently reveals a sharp Pareto inside a flat one. This is called stratification, and it is the first thing to try when the chart refuses to point anywhere.

```figure
type: matrix
title: Reading the shape of a Pareto
x: Data volume
y: Concentration
hot: 2
caption: A clear vital few with enough data is the case to act on.
- Concentrated, little data | Promising, but count longer before committing
- Concentrated, plenty of data | Act on the vital few
- Flat, little data | Count longer and check the categories
- Flat, plenty of data | Regroup or stratify by another dimension
```

## Common mistakes

- Categories that name causes or blame people rather than describe what was seen.
- Mixing occurrences, minutes and dollars in one chart.
- A period that contains a process change, so two different processes are ranked together.
- Leaving a large Other bar unexamined.

## Questions to ask

- Can the operator decide the category without investigating?
- Would two people put the same reject in the same box?
- Is anything changing on the line during the counting period?
- Are units produced being recorded alongside the rejects?

## Bringing it together

Two weeks later, Priya has tallies for 356 rejects in seven categories plus Other, and the units produced on every shift. The next chapter turns them into a Pareto.

---

*Source: KEVOS notes on Pareto analysis, drawing on Ishikawa (1982) for check sheets and stratification and on Montgomery (2019) for defect counts. This chapter is general information.*
