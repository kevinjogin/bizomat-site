---
book: resource-levelling-by-the-numbers
chapterSlug: when-float-is-not-enough
order: 4
title: "When float is not enough"
description: "Build a resource-limited schedule with a priority rule, see how much the finish moves, and compare the cost of more people with the cost of more days."
draft: false
---

Smoothing cannot always meet a limit. When the best schedule inside the float still needs more people than are available, something else has to give: the finish date, the crew size or the way the work is done.

This is an illustration, continuing the fictional shutdown.

## Five fitters instead of six

The contractor rings: one fitter is injured and no replacement is available. With five fitters, the KEVOS® [resource levelling](/tools/resource-levelling/) calculator reports "LIMIT NOT MET WITHIN FLOAT": the smoothest thirteen-day schedule still needs six on its busiest days.

A quick look at the activities shows why. Six of the eight activities need three fitters. Two three-fitter activities together need six, so with five fitters no two of them can run at the same time. Those six activities hold 17 days of work between them, so the shutdown cannot take less than 17 days, whatever the order.

## A priority rule

Planners and scheduling software build resource-limited schedules with a priority rule. A common one is: of the activities whose predecessors have finished, schedule first the one with the earliest late start, at the earliest time the crew allows for its whole duration. Applied to Tom's network with five fitters, it schedules A, C, B, E with F, D, G and H, and finishes on day 19.

## A better order

Priority rules are quick but not always best. Tom tries a different order by hand: do the short activities B and D straight after isolation, while the gearbox is being prepared, and run the two-fitter activities E and G beside three-fitter work.

| Days | Activities | Fitters |
| --- | --- | --- |
| 1 to 2 | A | 3 |
| 3 to 4 | B | 3 |
| 5 to 6 | D with E | 5 |
| 7 | C with E | 5 |
| 8 to 9 | C with G | 5 |
| 10 | C | 3 |
| 11 to 15 | F | 3 |
| 16 to 17 | H | 3 |

This finishes on day 17, the shortest possible with five fitters, two days better than the priority rule. Small networks reward a few minutes with pencil and paper; large ones need software, and even then the result is good rather than proven best.

```figure
type: compare
title: Shutdown length for each crew size
cols: Fitters a day | Shutdown length
caption: This is an illustration. One fitter fewer costs four days even with the best order, and six with a simple priority rule.
- Early start, unlimited crew | 9 at the peak | 13 days
- * Smoothed within float | 6 | 13 days
- Limited, best order found | 5 | 17 days
- Limited, earliest-late-start rule | 5 | 19 days
```

## People or days?

Now the decision is commercial, not mathematical. Each extra day of shutdown costs the factory lost production; each extra fitter costs labour hire. Suppose the factory loses A$18,000 of contribution for each day the line is down and an extra fitter costs A$1,400 a day. Hiring a sixth fitter for the 13 days costs A$18,200; four extra days of shutdown would cost A$72,000. The extra fitter, even at a premium rate, is the obvious choice.

Other options are worth listing before deciding:

- **Overtime or a second shift** on critical activities.
- **Splitting an activity**, if the work allows it, so part of it can fill a gap.
- **Changing the method**, such as pre-assembling guards before the shutdown to take E off the crew altogether.
- **Different crew sizes**: some activities can run with two fitters for longer instead of three for less time.

## Common mistakes

- Accepting the first resource-limited schedule from software without trying another order.
- Comparing crew cost with nothing, when the real comparison is with the cost of a later finish.
- Forgetting that a longer shutdown also moves every downstream commitment, such as deliveries promised to customers.

## Bringing it together

With five fitters the best Tom can do is 17 days. He books a sixth fitter from a second contractor, and the 13-day smoothed plan stands. Chapter 5 covers what changes on real projects.

---

*Source: KEVOS notes on resource levelling. This chapter is general information.*
