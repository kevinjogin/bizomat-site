---
book: critical-path-scheduling-by-the-numbers
chapterSlug: the-forward-and-backward-pass
order: 2
title: "The forward and backward pass"
description: "Calculate the earliest and latest start and finish of every activity, find the project duration and identify the critical path by hand."
draft: false
---

With the network agreed, Priya can answer the owner's question. Two passes through the network give every activity four numbers: how early it can start and finish, and how late it can start and finish without delaying the project. The activities whose early and late times are equal form the critical path.

This is an illustration. It uses the fictional press brake cell network from Chapter 1. Times are counted in working days from the start, with day 0 as the moment work begins.

## The forward pass

The forward pass runs from left to right and asks how early each activity can happen.

```figure
type: formula
title: Forward pass
formula: ES = largest EF of all predecessors (0 if none)
formula: EF = ES + duration
caption: ES is the earliest start and EF the earliest finish, both in working days from the start. An activity with two predecessors waits for the later of them.
- ES | earliest start
- EF | earliest finish
```

Working through the network in order:

- A has no predecessor: ES = 0, EF = 0 + 5 = 5.
- B and C follow A: both have ES = 5. B finishes at 8, C at 13.
- D and F follow B: both have ES = 8. D finishes at 12, F at 10.
- E follows C and D. C finishes at 13 and D at 12, so E waits for C: ES = 13, EF = 19.
- G follows E and F. E finishes at 19, F at 10: ES = 19, EF = 24.
- H follows G: ES = 24, EF = 27.

The largest earliest finish is 27, so the project takes 27 working days. With five working days a week that is five weeks and two days, inside the owner's six weeks if nothing goes wrong.

## The backward pass

The backward pass runs from right to left and asks how late each activity can happen without moving the finish from day 27.

```figure
type: formula
title: Backward pass
formula: LF = smallest LS of all successors (the project duration if none)
formula: LS = LF − duration
caption: LF is the latest finish and LS the latest start. An activity with two successors must finish in time for the earlier of them.
- LF | latest finish
- LS | latest start
```

- H has no successor: LF = 27, LS = 24.
- G is followed by H: LF = 24, LS = 19.
- E is followed by G: LF = 19, LS = 13. F is also followed by G: LF = 19, LS = 17.
- D is followed by E: LF = 13, LS = 9. C is followed by E: LF = 13, LS = 5.
- B is followed by D (LS 9) and F (LS 17). It must finish in time for the earlier: LF = 9, LS = 6.
- A is followed by B (LS 6) and C (LS 5): LF = 5, LS = 0.

The backward pass ends at A with a latest start of 0, matching its earliest start. If the backward pass ever ends with a negative latest start, the project cannot meet the finish it was given; that is useful when you run the backward pass from a contract date instead of the calculated one.

## Reading the table

| Activity | Duration | ES | EF | LS | LF | Total float |
| --- | --- | --- | --- | --- | --- | --- |
| A | 5 | 0 | 5 | 0 | 5 | 0 |
| B | 3 | 5 | 8 | 6 | 9 | 1 |
| C | 8 | 5 | 13 | 5 | 13 | 0 |
| D | 4 | 8 | 12 | 9 | 13 | 1 |
| E | 6 | 13 | 19 | 13 | 19 | 0 |
| F | 2 | 8 | 10 | 17 | 19 | 9 |
| G | 5 | 19 | 24 | 19 | 24 | 0 |
| H | 3 | 24 | 27 | 24 | 27 | 0 |

Total float is the latest start less the earliest start. Activities with zero total float, A, C, E, G and H, form the critical path. Their durations add up to the project duration: 5 + 8 + 6 + 5 + 3 = 27. That sum is a useful check on any hand calculation.

The critical path runs through the concrete foundation, not the electrical work. That surprised Priya, who had expected the electrician to be the constraint. The numbers say the foundation, at eight days including curing, takes longer than the specification and electrical work together, which take seven.

## Checking with a calculator

Priya enters the network in the KEVOS® [critical path schedule](/tools/cpm-network-schedule/) calculator: the eight durations, each activity's predecessors and a deadline of 30 working days. It reports a duration of 27 days, the critical activities A, C, E, G and H, and a margin of 3 days to the deadline, with the same table of early and late times. The calculator refuses a network with a loop or a predecessor that is not in use, which catches typing errors before they reach a report.

## Common mistakes

- Taking the earlier of two predecessors' finishes in the forward pass. An activity waits for its last predecessor, so take the larger.
- Taking the later of two successors' starts in the backward pass. An activity must be finished before its first successor needs it, so take the smaller.
- Counting day 1 as the first day in one place and day 0 in another. Pick one convention and state it on the schedule.
- Calling the activity with the longest duration critical. Criticality comes from the whole path, not one activity: C is critical here, but the five-day G is too.

## Bringing it together

Two passes give the project duration, every activity's window and the critical path. The table also shows that B, D and F have room to move. Chapter 3 explains how much room, and who may use it.

---

*Source: KEVOS notes on the critical path method, drawing on Kelley and Walker (1959). This chapter is general information.*
