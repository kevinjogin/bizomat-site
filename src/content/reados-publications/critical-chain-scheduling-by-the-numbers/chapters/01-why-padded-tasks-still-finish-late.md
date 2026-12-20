---
book: critical-chain-scheduling-by-the-numbers
chapterSlug: why-padded-tasks-still-finish-late
order: 1
title: "Why padded tasks still finish late"
description: "Safe and aggressive estimates, and the four behaviours that spend safety before it is needed: student syndrome, Parkinson's law, multitasking and merge bias."
draft: false
---

Ask a fitter how long a job will take and the answer is rarely the time it usually takes. It is a time they are confident of meeting, with room for the part that arrives late, the bolt that will not come out and the call to another job. That room is safety, and it is sensible. The puzzle is why projects built from such estimates still finish late.

This is an illustration, following a fictional packaging line installation in Toowoomba.

## Safe and aggressive estimates

Critical chain uses two estimates for each task.

- The **safe** estimate is the duration the person is confident of meeting, perhaps nine times in ten.
- The **aggressive** estimate is the duration the task would take if it went reasonably well and nobody was interrupted, close to an even chance.

Task durations are skewed: a task can rarely finish much earlier than its aggressive estimate, but it can finish much later. The gap between the two estimates is the safety that protects against the long tail.

Rachel, the project lead at the plant, collects both estimates from the people who will do each task on the critical work of the installation.

| Task | Work | Safe (days) | Aggressive (days) | Safety (days) |
| --- | --- | --- | --- | --- |
| A | Remove the old line and prepare the floor | 10 | 6 | 4 |
| B | Install the conveyors and filler | 15 | 8 | 7 |
| C | Install the wrapper and labeller | 8 | 5 | 3 |
| D | Electrical and controls wiring | 12 | 7 | 5 |
| E | Commissioning and integration testing | 20 | 12 | 8 |
| F | Operator training and validation run | 6 | 4 | 2 |
| Total | | 71 | 42 | 29 |

Safety is 29 of the 71 safe days, 41 %. For task B it is 7 of 15 days, 47 %. That is typical, not careless.

## Four ways safety gets spent

If every task carried 41 % safety, finishing late should be rare. Four common behaviours spend the safety before it is needed.

**Student syndrome.** When a task has plenty of time, people start it late, as students start an assignment the night before. Other work seems more urgent. The safety is used up at the start, so when the real problem appears near the end there is none left.

**Parkinson's law.** Work expands to fill the time available. A task estimated at 15 days that could be done in 10 is rarely reported finished on day 10: the time is spent on polishing, or the finish is not announced because early finishes are seen as proof of padded estimates. So early finishes are lost, while late finishes are passed on in full. Over a chain of tasks, the delays add up and the gains do not.

**Multitasking.** A fitter split between three projects works on each in turn. Every task takes longer from start to finish than if it were done in one block, because each waits while the others are worked on, and switching costs time too. The estimates may have been right for focused work; the delivery is not.

**Merge bias.** Where two paths join, the next task can start only when both are done. If each path has an 80 % chance of finishing on time and they are independent, both finish on time with probability 0.8 × 0.8 = 0.64. A delay on either path delays the merge, while an early finish on one path is wasted waiting for the other.

```figure
type: checklist
title: Where the safety in task estimates goes
caption: Each behaviour spends safety that the estimate meant to keep for real trouble.
- x Student syndrome | the task starts late because there seems to be time
- x Parkinson's law | the task fills its estimate and early finishes are not passed on
- x Multitasking | the task is worked in pieces between other jobs
- x Merge bias | a late path delays the merge, an early one waits
```

## What critical chain changes

Critical chain's answer has two parts. First, schedule tasks at their aggressive estimates, so there is no slack inside a task to fill or to waste. Second, pool part of the safety that was removed into a single **project buffer** at the end of the chain. Pooled safety protects better than scattered safety, for the same reason an insurer needs less reserve per policy than a single household needs savings: delays on some tasks are offset by early finishes on others, provided early finishes are passed on.

This works only if behaviour changes too. People must start a task as soon as its input is ready, work it without interruption, and hand it on the moment it is finished. Chapter 5 returns to that.

## Common mistakes

- Asking for one estimate and assuming it is aggressive.
- Treating aggressive estimates as deadlines and blaming people who miss them, which teaches them to pad again.
- Cutting estimates without pooling any of the safety in a buffer.
- Ignoring multitasking, which can undo any schedule.

## Exercise

Three paths of a project merge into one task. Each has a 90 % chance of finishing by its planned date, independently. What is the chance that the merge task can start on time?

*Answer:* 0.9 × 0.9 × 0.9 = 0.729, about 73 %. With three paths at 80 % each, it is 0.512, about 51 %.

## Bringing it together

Rachel's six chain tasks hold 29 days of safety, and the plant's ordinary habits would spend most of it. Chapter 2 builds the chain itself, starting from the critical path.

---

*Source: KEVOS notes on critical chain scheduling. This chapter is general information.*
