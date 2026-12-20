---
book: critical-path-scheduling-by-the-numbers
chapterSlug: from-work-list-to-network
order: 1
title: "From a work list to a network"
description: "Define activities at the right size, write finish-to-start logic that people agree with, and draw a network you can calculate."
draft: false
---

Priya runs projects for a fabrication shop that is adding a press brake cell to its main bay. The owner wants the cell producing in six weeks. Priya's first list has thirty lines copied from the machine supplier's checklist, the electrician's quote and her own notes. It is complete, but it cannot answer the owner's question: will six weeks be enough, and what could stop it?

This is an illustration. The shop, the people and every figure in this book are invented. The aim is to show the method with numbers you can check.

## What counts as an activity

An activity is a piece of work with a clear start, a clear finish, a duration and someone responsible for it. "Electrical" is not an activity, because nobody can say when it is finished. "Install the switchboard and cable to the machine isolator" is, because a licensed electrician can tell you when it is done and how long it takes.

Size matters. If activities are too small, the network becomes a maze that nobody updates. If they are too large, a single activity hides a delay that should have been visible. A practical test is that each activity should be reported on at least once between reviews: on a six-week project reviewed weekly, activities of a few days to two weeks work well.

Priya groups her thirty lines into eight activities:

| Activity | Description | Duration (working days) |
| --- | --- | --- |
| A | Survey the bay and design the cell layout | 5 |
| B | Finalise the machine and guarding specification | 3 |
| C | Pour and cure the reinforced machine foundation | 8 |
| D | Install the electrical supply to the cell | 4 |
| E | Set, level and anchor the press brake | 6 |
| F | Fabricate the guarding panels | 2 |
| G | Fit the guarding and commission the safety system | 5 |
| H | Trial production and operator training | 3 |

Durations come from the people doing the work. The concrete contractor gave the eight days for C, including curing to the strength the anchor supplier requires. Priya records where each figure came from, because the first question at any review is "who said so?".

## Writing the logic

Logic says what must be finished before something else can start. The critical path method in its simplest form uses only finish-to-start links: the successor starts once the predecessor is finished. Priya asks one question for each activity: what physically or contractually has to be complete before this can begin?

- B needs the layout from A, because the guarding depends on where the machine and the operator stand.
- C needs A, because the foundation is poured where the layout puts the machine.
- D needs B, because the supply is sized for the machine that is specified.
- E needs C and D: the machine cannot be anchored to uncured concrete, and it cannot be levelled and run up without power.
- F needs B: the panels are made to the agreed guarding drawing.
- G needs E and F: guarding is fitted around the anchored machine.
- H needs G: nobody trains on an unguarded machine.

Notice what is not a dependency. F does not wait for C, even though both appear on the same weekly report. Preference is not logic. If Priya linked F to C because "we usually do it that way", the network would claim a delay that the work does not impose.

## Drawing the network

Draw each activity as a box and each dependency as an arrow from predecessor to successor. This activity-on-node form is what nearly all scheduling software uses. Put the start on the left and the finish on the right, so arrows run in one direction.

```figure
type: steps
title: The press brake cell network, in order of dependency
caption: This is an illustration. Each step lists the activities that can start once the step before it is finished. E and G each wait for two predecessors.
- Start | A, survey and layout
- After A | B, specification, and C, foundation
- After B | D, electrical supply, and F, guarding panels
- After C and D | E, set and anchor the machine
- After E and F | G, fit guarding and commission
- After G | H, trial and training
```

## Checking the logic before calculating

Three checks catch most network errors before any arithmetic is done.

**Every activity except the first has a predecessor, and every activity except the last has a successor.** A dangling activity, with no successor, finishes in mid-air: its delay never reaches the finish date, so the network cannot see it. Priya's H is the only activity with no successor, and A the only one with no predecessor.

**There are no loops.** If E needs G and G needs E, neither can start. Loops usually come from mixing two meanings of a task, such as "commission" meaning both a first power-up and a final sign-off. Split the task and the loop disappears.

**Each link is a real constraint.** Read every arrow aloud as "B cannot start until A is finished" and ask the person responsible whether that is true. A link that fails this test should be removed or replaced by a resource note.

## Common mistakes

- Copying a supplier's checklist as the activity list. Checklists are for completeness, not for scheduling.
- Using durations that include waiting time. A duration is working time once the activity can start; waiting is what the network calculates.
- Linking activities by habit or by the order they appear on a page.
- Leaving out approvals, deliveries and inspections. A permit or a concrete strength test is an activity if work waits for it.

## Bringing it together

Priya now has eight activities, a duration for each from the people responsible, and logic that each of them has agreed. That is enough to calculate the finish date, which Chapter 2 does by hand and with a calculator.

---

*Source: KEVOS notes on the critical path method, drawing on Kelley and Walker (1959). This chapter is general information.*
