---
book: critical-path-scheduling-by-the-numbers
chapterSlug: shortening-the-schedule
order: 4
title: "Shortening the schedule at the lowest cost"
description: "Crash the cheapest critical activities one day at a time, watch for a second critical path, and know when overlapping work is the better option."
draft: false
---

A customer order arrives that the new press brake could take, but only if the cell is producing by day 25, two days earlier than the plan. The owner asks Priya what it would cost. The tempting answer is "speed up the longest job". The critical path method gives a better one.

This is an illustration, using the fictional press brake cell network of the earlier chapters. The costs are invented.

## Two ways to shorten a project

**Crashing** adds resources to an activity to shorten it: a second crew, overtime, faster materials. It costs money and usually has a limit, because there is only so much room around a machine.

**Fast-tracking** overlaps activities that were planned in sequence, such as starting the guarding design before the machine specification is fully signed off. It costs little money but adds risk of rework, because the later activity starts on information that might change.

Either way, only work on the critical path shortens the project. A day saved on F, which has nine days of float, saves nothing.

## The crash options

Priya asks each contractor what a faster job would cost.

| Activity | Normal duration | Shortest duration | Extra cost per day saved |
| --- | --- | --- | --- |
| C, foundation | 8 | 6 | A$1,200 (accelerated mix and an extra finisher) |
| D, electrical | 4 | 3 | A$700 (second electrician) |
| E, set and anchor | 6 | 5 | A$2,000 (second rigging crew) |
| G, guarding and commissioning | 5 | 4 | A$900 (weekend work) |

A and H cannot be shortened: the survey is fixed by the surveyor's availability, and training needs the operators for three full shifts.

## Crashing one day at a time

The rule is to buy one day at a time, always from the cheapest activity that shortens every critical path, and to recalculate after each step.

**Step 1.** The critical path is A–C–E–G–H at 27 days. The next longest path is A–B–D–E–G–H at 26 days. The cheapest critical activity is G at A$900, and it lies on both paths. Crashing G by one day gives 26 days on the first path and 25 on the second. The project is now 26 days, for A$900.

**Step 2.** Only A–C–E–G–H is critical, at 26 days. G is at its limit. The options are C at A$1,200 or E at A$2,000. C is cheaper. Crashing C by one day gives 25 days on both paths. The project is 25 days, for a further A$1,200.

The total extra cost is A$900 + A$1,200 = A$2,100, and both paths are now critical.

```figure
type: bars
title: Project duration after each crash step
x: Step
y: Project duration, working days
caption: This is an illustration. Step 1 crashes G by one day for A$900; step 2 crashes C by one day for A$1,200. Two critical paths remain after step 2.
- Plan | 27
- After G | 26
- * After C | 25
```

## The trap of the obvious answer

Suppose Priya had followed instinct and paid to shorten the longest activity, C, by two days for A$2,400. Path A–C–E–G–H would fall to 25 days, but A–B–D–E–G–H would still be 26. The project would finish on day 26, one day late, and cost more than the correct answer. Crashing changes which paths are critical, so recalculate after every step. The KEVOS® [critical path schedule](/tools/cpm-network-schedule/) calculator does the recalculation instantly: enter the crashed durations and read the new duration and critical activities.

## When the two paths become one risk

After crashing, Priya has two critical paths. A one-day delay to the foundation or to the electrical work would now delay the cell. The schedule is shorter but more fragile. She tells the owner both facts: two days can be bought for A$2,100, and there will be no float left on either the foundation or the electrical path.

Uncertainty makes this worse. If each path has some chance of running long, the chance that both finish on time is lower than the chance for either one. The KEVOS® [PERT schedule check](/tools/pert-schedule-check/) estimates the chance of finishing a single path by a deadline from three-point estimates; with two critical paths, check each and treat the result as optimistic.

## Is the crash worth it?

The crash is worth buying if the value of finishing earlier exceeds its cost and its added risk. If the customer's order brings a margin of A$6,000 that would otherwise be lost, A$2,100 is well spent. If the gain is a vague hope of more work, it probably is not.

## Common mistakes

- Crashing an activity with float. It costs money and saves nothing.
- Crashing several days at once without recalculating, and missing the moment a second path becomes critical.
- Ignoring the cost of fragility: a schedule with several critical paths needs closer supervision.
- Fast-tracking activities whose overlap would force expensive rework if the earlier one changes.

## Bringing it together

The cheapest two days cost A$2,100, bought one day at a time from G and then C. The obvious choice, two days off the foundation, would have cost more and still missed the date. Chapter 5 turns to keeping the network accurate once work starts.

---

*Source: KEVOS notes on schedule compression. This chapter is general information.*
