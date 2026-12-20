---
book: critical-chain-scheduling-by-the-numbers
chapterSlug: sizing-the-project-buffer
order: 3
title: "Sizing the project buffer"
description: "Size the project buffer by cut and paste and by root square, compare the plans against the deadline, see when each method fits, and protect the chain with feeding buffers."
draft: false
---

The safety removed from the tasks does not vanish. Part of it goes back as a project buffer after the last task, where it protects the finish date rather than any single task. The question is how much to put back.

This is an illustration, continuing the fictional packaging line in Toowoomba.

## Two methods

```figure
type: formula
title: Project buffer
formula: Cut and paste: B = ½ × Σ(s − a)
formula: Root square: B = √Σ(s − a)²
caption: Both methods start from the same safety removed from each task on the chain. The planned duration is the aggressive chain plus the buffer.
- B | project buffer, in days
- s | safe duration of a task on the chain
- a | aggressive duration of the same task
- Σ | sum over every task on the critical chain
```

**Cut and paste** puts back half of the safety removed. It is simple and easy to explain.

**Root square** treats each task's safety as a measure of its own uncertainty, and assumes the tasks' delays are independent. Independent uncertainties combine as the square root of the sum of their squares, just as independent errors do in measurement. Long chains of independent tasks need proportionally less buffer, because delays and early finishes partly cancel.

## Rachel's buffer

The safety removed per task is 4, 7, 3, 5, 8 and 2 days, 29 days in all.

**Cut and paste:** B = 29 ÷ 2 = 14.5 days. The plan is 42 + 14.5 = 56.5 days, 3.5 days inside the 60-day deadline.

**Root square:** the squares are 16, 49, 9, 25, 64 and 4, which sum to 167. B = √167 = 12.92 days. The plan is 42 + 12.92 = 54.92 days, a margin of 5.08 days.

The [critical chain buffers](/tools/critical-chain-buffers/) calculator, with the root square method selected, gives the aggressive chain of 42 days, buffers of 12.92 days by root square and 14.5 days by cut and paste, a planned duration of 54.92 days against the sum of safe durations of 71 days, and a margin of 5.08 days. Switched to cut and paste, it gives a planned duration of 56.5 days and a margin of 3.5 days.

```figure
type: bars
title: Planned durations for the packaging line
unit: days
caption: This is an illustration. The 60-day deadline is set by the plant's new supply contract.
- Sum of safe durations | 71
- Critical path at safe durations | 63
- Aggressive chain plus cut and paste buffer | 56.5
- * Aggressive chain plus root square buffer | 54.92
```

Both critical chain plans meet the deadline; neither of the schedules built from safe estimates does. The plant commits to the deadline, not to the plan's 54.92 days, and keeps the margin as a reserve for the sponsor.

## When each method fits

- **Short chains.** With few tasks, root square can give a buffer larger than half the safety. With only Rachel's first four tasks, safety of 19 days gives 9.5 days by cut and paste but √99 = 9.95 days by root square. Neither method is generous on a short chain, so check that the buffer still covers the worst single task.
- **Long chains.** With many tasks, cut and paste grows in proportion to the chain, while root square grows more slowly. Cut and paste can then give more protection than the project needs, and root square can give too little if delays are linked.
- **Linked delays.** Root square assumes independence. If several tasks share a cause of delay, such as the same supplier, the same crew or the same wet season, their delays move together and the root square buffer is too small. Use the larger of the two, or add a judgement for the shared risk, and say so in the plan.

## Scope that grows

Late in planning, the plant asks to add two more tasks to the chain: G, a second validation run (9 safe, 5 aggressive), and H, a hygiene audit of the new line (7 safe, 4 aggressive). With all eight tasks, the calculator gives a sum of safe durations of 87 days, an aggressive chain of 51 days, a root square buffer of 13.86 days and a plan of 64.86 days: 4.86 days past the deadline. Buffer arithmetic cannot absorb new work; Rachel takes the result to the sponsor and the audit is moved after handover.

## Feeding buffers, in words

A feeding chain, such as the integrator's software in Chapter 2, joins the critical chain at a merge. If it is late, it delays the critical chain and spends the project buffer. A **feeding buffer** is a block of time placed at the end of the feeding chain, before the merge, so that the feeding work is scheduled to finish early enough to absorb its own delays. It is usually sized by the same method as the project buffer, applied to the safety removed from the feeding chain's tasks. Feeding buffers also counter merge bias, because each joining path carries its own protection. The calculator sizes the project buffer only; feeding buffers have to be worked out separately.

## Common mistakes

- Removing safety and adding no buffer at all.
- Using root square when delays clearly share a cause.
- Forgetting feeding buffers, so that a feeding chain becomes critical unseen.

## Exercise

A four-task chain has safe and aggressive durations of 10/6, 15/8, 8/5 and 12/7 days, and a deadline of 30 days. Size the buffer both ways and check the deadline.

*Answer:* Safety is 4 + 7 + 3 + 5 = 19 days; the aggressive chain is 26 days. Cut and paste gives 9.5 days and a plan of 35.5 days. Root square gives √(16 + 49 + 9 + 25) = √99 = 9.95 days and a plan of 35.95 days. Both miss the 30-day deadline, by about 6 days with root square; the calculator gives a margin of −5.95 days.

## Bringing it together

Rachel's plan is a 42-day aggressive chain and a 12.92-day root square buffer: 54.92 days, 5.08 days inside the deadline. Chapter 4 uses the buffer to run the project.

---

*Source: KEVOS notes on critical chain scheduling. This chapter is general information.*
