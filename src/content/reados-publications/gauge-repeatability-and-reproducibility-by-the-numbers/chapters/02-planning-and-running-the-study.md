---
book: gauge-repeatability-and-reproducibility-by-the-numbers
chapterSlug: planning-and-running-the-study
order: 2
title: "Planning and running the crossed study"
description: "Choose ten parts across the process spread, three operators and three trials, measure blind in random order and record the ranges and averages the calculation needs."
draft: false
---

The arithmetic in Chapter 3 cannot rescue parts that all look alike, operators who know which part they are measuring, or a study run differently from daily work.

This is an illustration, continuing the fictional Bendigo machining shop.

## The crossed design

In a crossed study every operator measures every part, several times. The usual plan is:

- **10 parts**, chosen to cover the spread of the process, not taken in a row off the machine;
- **3 operators**, the people who normally use the gauge;
- **3 trials**, so each operator measures each part three times.

That is 10 × 3 × 3 = 90 readings. Smaller plans, such as two operators and two trials, are allowed, but each estimate rests on less data. The plan is called crossed because each part is measured by each operator; when a test destroys the part, the design must be nested instead, which is outside this book.

## Choosing the parts

The parts carry the part variation that the gauge is judged against. If Lena took ten pins in a row from the grinder, they would differ by little more than the gauge's own noise, and the study would condemn a perfectly good micrometer. Pins picked only at the limits would flatter it.

The aim is a set that spans the normal spread of the process. Lena pulls pins from a week of production, measures them once on the shop's reference gauge in the metrology room, and picks ten that run from near the bottom to near the top of the usual spread. Lena numbers them 1 to 10 on the end face, where the micrometer does not touch.

Chapter 4 shows how much the choice of parts changes the result.

## Running it blind and random

Two habits keep the study honest.

**Blind.** The operator must not know which part is in front of them, or what they read last time. Otherwise memory, not the gauge, produces the repeat readings. Lena hands each pin over herself, reads the number from the end face, and writes the result.

**Random order.** Each trial measures the ten parts in a fresh random order, drawn from a spreadsheet. Random order spreads warming of the parts, warming of the micrometer in the hand, and fatigue across all parts, rather than loading them onto the last few.

Everything else stays as in daily work: the same micrometer, the same bench, the same method sheet and the same environment. Pins sit on the bench for an hour first so that they are at room temperature.

```figure
type: steps
title: Running the crossed study
caption: This is an illustration. Each trial is a complete pass of all ten parts by one operator, in a new random order.
- Choose and number ten parts | spanning the process spread, marks away from the measuring zone
- Soak parts and gauge | same bench, same temperature, gauge checked on its setting master
- Trial 1 | operators A, B and C each measure all ten parts in random order, blind
- Trials 2 and 3 | repeat with new random orders, without access to earlier readings
- * Summarise | range and average for each operator and part, then the operator and part averages
```

## The data sheet

For each operator and each part, the sheet records three readings, their range (largest minus smallest) and their average. At the foot of each operator's columns go two summary figures:

- **R̄** for that operator: the average of the ten part ranges;
- **X̄** for that operator: the average of all 30 readings.

Across the bottom, each part has a part average over all nine readings. The range of those ten part averages, Rp, is the largest minus the smallest.

As an example of one cell, operator A reads part 1 as 9.978, 9.981 and 9.979 mm. The range is 0.003 mm and the average 9.9793 mm. Ninety readings reduce to the figures below, which are all the average and range calculation needs.

| Operator | Average range R̄ (mm) | Operator average X̄ (mm) |
| --- | --- | --- |
| A | 0.0040 | 10.0020 |
| B | 0.0050 | 9.9990 |
| C | 0.0045 | 10.0035 |

The range of the ten part averages is Rp = 0.050 mm, and the tolerance is 0.20 mm. These are the inputs of the KEVOS® [gauge R&R study](/tools/gauge-rr-study/) calculator, which uses three operators, three trials and ten parts as its defaults.

Before calculating, Lena scans the ranges. One cell, operator B on part 7, shows a range of 0.012 mm, three times any other. The sheet shows one reading written as 10.021 instead of 10.012, and a blind repeat by B confirms the transposition. The corrected reading goes on the sheet with a note. One wild range can inflate R̄ noticeably, so this scan comes before any arithmetic; a range that is large because the reading really was large stays in.

## Common mistakes

- Taking consecutive parts from the machine, so that part variation is tiny and the gauge looks poor.
- Letting operators see the part numbers or earlier readings.
- Measuring in the same order every trial.
- Changing a reading because it looks odd, without a documented cause.

## Exercise

A supervisor proposes a quicker study: two operators, two trials and five parts. How many readings is that, and what does the shop lose?

*Answer:* 2 × 2 × 5 = 20 readings instead of 90. Each average range rests on fewer ranges, the operator difference on only two operators, and the part range on five parts, so every estimate is less certain. Chapter 3 works this smaller study and finds a gauge R&R of 0.004337 mm.

## Bringing it together

Lena has 90 blind readings in random order, reduced to three average ranges, three operator averages and one part range. Chapter 3 turns them into the gauge's repeatability and reproducibility.

---

*Source: KEVOS notes on measurement system analysis. This chapter is general information.*
