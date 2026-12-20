---
book: critical-chain-scheduling-by-the-numbers
chapterSlug: introducing-critical-chain
order: 5
title: "Introducing critical chain in an organisation"
description: "Relay-runner behaviour, ending bad multitasking, honest estimates and the main criticisms: what an organisation must change for critical chain to work, and its limits."
draft: false
---

The arithmetic of critical chain fits on one page. The hard part is the behaviour it depends on. A buffer protects a project only if people pass on early finishes, start work as soon as it is ready and stop switching between jobs. None of that happens because a schedule says so.

This is an illustration, completing the fictional packaging line case in Toowoomba.

## Relay-runner behaviour

Goldratt's image for the right behaviour is a relay runner. The runner waits ready at the handover, runs the leg as fast as is safe, and passes the baton the moment the leg is done. For project work this means three things:

- **Be ready.** The next resource is told a few days ahead that its task is coming, so it is not busy elsewhere when the input arrives.
- **Work it through.** Once started, the task is worked without interruption until done.
- **Hand over at once.** The finish is reported immediately, even if early, and the next task starts.

At the plant, Rachel set up a one-line alert: when a task owner's remaining estimate fell to three days, the next task's owner got a message. When the fitters finished B a day and a half early, C started the same afternoon, and that gain went straight to the buffer.

## Ending bad multitasking

The single largest gain in many organisations comes not from buffers but from stopping people working several chain tasks at once. If a controls engineer splits the week across three projects, each of their tasks takes about three times as long from start to finish as when worked alone, whatever the estimate said.

The usual remedy is to limit the number of projects released into work at the same time, and to set a clear priority among them by buffer status: the project whose buffer is in the worst state gets the shared resource first. The packaging line ran alongside two smaller projects at the plant. The engineering manager agreed that during commissioning (E), the controls engineer would work only on the line. That single decision mattered more than any buffer calculation.

```figure
type: checklist
title: What has to change for critical chain to work
caption: The buffer arithmetic is the easy part. These are the habits the buffer depends on.
- Estimates given in two forms | safe and aggressive, by the people doing the work
- Aggressive durations treated as targets, not deadlines | nobody blamed for an overrun
- Early finishes reported at once | the next task starts as soon as its input is ready
- Fewer projects in progress at once | shared people work one chain task at a time
- Priority by buffer status | the project in the worst zone gets the shared resource
- x Task dates published as commitments | only the chain start and buffer end are committed
```

## Honest estimates

Asking for aggressive estimates can backfire. If managers treat them as promises and punish overruns, people will quietly pad them, and the buffer then sits on top of hidden safety. The organisation has to show, early and visibly, that overruns within the buffer are expected and that early finishes are welcomed, not used to cut the next estimate. At the kick-off Rachel told the team to expect about half the tasks to overrun their aggressive estimates, and nobody was blamed when they did.

## Criticisms and limits

Critical chain is not magic, and it has fair critics.

- **Shared causes of delay.** The root square method assumes task delays are independent. A late supplier, a wet month or one overloaded specialist can delay several tasks together. Then the root square buffer is too small. Rachel's panel delay hit only task D, but a supplier delay on parts for both B and C would have pushed both. Use the cut and paste buffer, or the larger of the two, when risks are clearly linked.
- **Estimates are still judgement.** The buffer is sized from safe and aggressive estimates, which are opinions. A biased estimate gives a biased buffer.
- **The chain can move.** As tasks finish early or late, a feeding chain or a different resource conflict can become the longest path. The chain should be checked whenever a large change occurs.
- **Not every project suits it.** Projects with fixed external dates for each step, such as a shutdown governed by permits for each day, may gain little from removing task dates.
- **Much of the benefit comes from the behaviour.** Some of the improvement reported for critical chain comes from ending multitasking and focusing on one chain, which an organisation could do without buffers. That is not a reason to avoid it, but it is a reason to measure the result honestly.

## Starting small

The plant's next step is modest: use critical chain on the next two capital projects, keep the same reporting, and compare the finish dates with the plant's earlier projects. Rachel keeps the buffer calculation with each project's file, so that each later review can see the safe and aggressive estimates, the buffer and the zone at each report.

## Common mistakes

- Introducing buffers without changing how tasks are started, worked and handed over.
- Releasing every project at once and hoping the buffers cope.
- Using root square on a project whose risks plainly move together.
- Claiming the method guarantees a date.

## Exercise

A plant has three projects sharing one controls engineer. Project 1 is at 50 % complete with 70 % of its buffer used; Project 2 at 30 % with 20 % used; Project 3 at 80 % with 60 % used. Who gets the engineer first?

*Answer:* Project 1 is in the red zone with a burn ratio of 1.4, Project 3 is yellow with 0.75, Project 2 is green with 0.67. Project 1 gets the engineer first, then Project 3.

## Bringing it together

The packaging line ran on day 51, nine days inside its deadline, after 69.6 % of its buffer had absorbed ordinary overruns and one supplier delay. The schedule made that possible; the habits of the people doing the work made it happen.

---

*Source: KEVOS notes on critical chain scheduling. This chapter is general information.*
