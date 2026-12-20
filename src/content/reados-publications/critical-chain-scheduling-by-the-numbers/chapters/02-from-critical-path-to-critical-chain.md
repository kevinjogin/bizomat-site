---
book: critical-chain-scheduling-by-the-numbers
chapterSlug: from-critical-path-to-critical-chain
order: 2
title: "From critical path to critical chain"
description: "Start from the critical path, add the resource conflicts the network ignores, find the critical chain and take the safety out of each task on it."
draft: false
---

The critical path is the longest chain of dependent tasks through a network, assuming every resource is there when needed. The critical chain is the longest chain once resources are taken into account too. On many projects they differ, and the difference is often where the schedule goes wrong.

This is an illustration, continuing the fictional packaging line in Toowoomba.

## The critical path

Rachel's network has six tasks. After the old line is removed (A), the conveyors and filler (B) and the wrapper and labeller (C) can both be installed. Electrical and controls wiring (D) follows both. Commissioning (E) follows D, and training and the validation run (F) follow E.

With the safe durations from Chapter 1, the [critical path schedule](/tools/cpm-network-schedule/) calculator gives:

- Project duration 63 days, against a 60-day deadline: 3 days late.
- Critical path A, B, D, E and F: 10 + 15 + 12 + 20 + 6 = 63 days.
- Task C has 7 days of float: it can finish on day 18 at the earliest and must finish by day 25, when D starts.

On paper, C fits comfortably beside B.

## The resource the network does not show

Both B and C are mechanical installation work, and the plant has one contracted crew of four fitters for it. B needs all four for its full duration; so does C. The network lets them run side by side from day 10, which would need eight fitters.

The [resource levelling](/tools/resource-levelling/) calculator confirms that no rearrangement inside the float fixes this. With a limit of four fitters per day (A needs three, B four, C four and E two), the busiest day at early start needs eight, and after the search through every start within float the peak is still eight, on 8 days. The tool's verdict is LIMIT NOT MET WITHIN FLOAT. C's 7 days of float cannot absorb an 8-day task that has to wait 15 days for the crew.

So C must follow B. That **resource dependency** is as real as any logical link: C cannot start until the fitters are available.

## The critical chain

With C after B, the longest sequence of dependent work becomes A, B, C, D, E, F: every task on one chain. At safe durations it is 10 + 15 + 8 + 12 + 20 + 6 = 71 days, 8 days longer than the critical path and 11 days past the deadline.

```figure
type: compare
title: Critical path and critical chain for the packaging line
caption: This is an illustration. The crew conflict puts C on the chain and lengthens it by 8 days at safe durations.
rowhead: Measure
cols: Critical path | Critical chain
best: 2
- Dependencies used | logical links only | logical links and the fitting crew
- Sequence | A, B, D, E, F (C has 7 days float) | A, B, C, D, E, F
- Length at safe durations | 63 days | 71 days
- Length at aggressive durations | 37 days | 42 days
```

A critical path schedule would have shown Rachel a project 3 days late. The real position, with the crew counted, was 11 days late at safe estimates. A plant that discovered this in week 3, when C could not start, would have had no warning.

## Taking the safety out

The next step is to schedule each chain task at its aggressive duration. The chain becomes 6 + 8 + 5 + 7 + 12 + 4 = 42 days, and 71 − 42 = 29 days of safety are removed.

The [critical chain buffers](/tools/critical-chain-buffers/) calculator lists the safety removed from each task: A 4 days, B 7, C 3, D 5, E 8 and F 2, a total of 29 days, and the aggressive chain of 42 days. Chapter 3 decides how much of that safety goes back as a project buffer.

Three rules keep the aggressive schedule honest:

- **Aggressive durations are not deadlines.** About half the tasks should overrun them. That is what the buffer is for, and nobody is blamed for it.
- **No task dates in the middle.** Only the start of the chain and the end of the buffer are committed. Tasks start when their input is ready.
- **Resources are alerted, not booked to a date.** The fitters are told when B is a few days from finishing, so that C starts the moment B ends.

## Feeding chains

Not every task is on the critical chain. The control system's software is written off-site by an integrator and must be ready before commissioning (E). That is a **feeding chain**: a path that joins the critical chain. Chapter 3 explains how a feeding buffer protects the critical chain from it.

## Common mistakes

- Building the chain from the critical path alone and ignoring shared people, cranes, test rigs or specialist contractors.
- Resolving a resource conflict by assuming overtime that has not been agreed.
- Publishing task start and finish dates at aggressive durations, which turns them into deadlines.
- Forgetting that a resource dependency can move the critical chain onto tasks with float.

## Exercise

Using the aggressive durations, what is the length of the critical path (ignoring the crew), and how much float does C have?

*Answer:* A, B, D, E and F give 6 + 8 + 7 + 12 + 4 = 37 days. C can finish on day 6 + 5 = 11 and D starts on day 6 + 8 = 14, so C has 3 days of float. With the crew conflict, C follows B and the chain is 42 days.

## Bringing it together

The packaging line's critical chain runs through all six tasks: 71 days at safe estimates, 42 days at aggressive ones, with 29 days of safety removed. Chapter 3 sizes the buffer.

---

*Source: KEVOS notes on critical chain scheduling. This chapter is general information.*
