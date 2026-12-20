---
book: critical-path-scheduling-by-the-numbers
chapterSlug: total-float-and-free-float
order: 3
title: "Total float, free float and who owns them"
description: "Separate the float an activity can use without touching any other activity from the float it shares with the rest of its path."
draft: false
---

The electrician calls Priya. The switchboard parts for activity D will arrive a day late. Should she worry? The table from Chapter 2 says D has one day of total float, so the project finish should not move. But the guarding fabricator also wants to start activity F three days late to finish another job. Can both slips be absorbed? To answer, Priya needs two kinds of float.

This is an illustration, using the fictional press brake cell network of the earlier chapters.

## Two kinds of float

```figure
type: formula
title: Total float and free float
formula: Total float = LS − ES = LF − EF
formula: Free float = earliest ES of the successors − own EF (project duration − EF if no successor)
caption: Total float is how far an activity can slip before the project finish moves. Free float is how far it can slip before any successor's earliest start moves.
- Total float | delay before the project finish moves
- Free float | delay before the next activity moves
```

From the table:

| Activity | Total float | Free float |
| --- | --- | --- |
| B | 1 | 0 |
| D | 1 | 1 |
| F | 9 | 9 |
| A, C, E, G, H | 0 | 0 |

B has one day of total float but no free float. If B slips one day, D and F start one day later, and D's total float falls to zero. B and D share the same day of float: it belongs to the path A–B–D–E, not to either activity alone.

D has one day of both. It can slip one day without moving E, because E is waiting for C anyway. The electrician's late parts are absorbed, provided B finishes on time.

F has nine days of each. It can start up to nine days late without moving G. The fabricator's three-day delay is comfortable.

## Shared float is the trap

Total float is shared along a path. If two activities on the same chain each assume they own its float, the second one to use it delays the project. Priya writes this rule on the schedule: **total float belongs to the project, not to the activity.** Only free float can be granted to one activity without affecting another.

In practice, before agreeing to any slip, ask two questions. Is the delay within the activity's free float? If yes, nothing else moves. If not, is it within total float? If yes, the finish holds, but every later activity on that path loses float and becomes more fragile. Record the change so nobody else counts on the same days.

## Testing slips with the calculator

The KEVOS® [critical path schedule](/tools/cpm-network-schedule/) calculator makes this quick. Priya raises F from 2 to 11 days, which uses all nine days of its float, and the project still finishes on day 27. At 12 days the project moves to day 28. She then raises D from 4 to 5 days: E still starts on day 13, because C finishes on day 13 as well, and B and D become critical alongside C. The project finish is unchanged, but there are now two critical paths into E, and a late foundation or late electrical work would each delay the machine.

That last result matters more than the single day. A network with two critical paths is more likely to slip than one with a single path of the same length, because either path can be late. Chapter 4 returns to this when shortening the schedule.

## Float and contracts

Contracts sometimes say who owns float. Some give it to the contractor, some to the owner, many say nothing. Where they say nothing, disputes over delay often come down to whether float was used before the delay occurred. Recording float at each update, and recording who used it and why, is the cheapest protection for both parties. This book does not give legal advice; the contract and, where needed, a lawyer decide what a clause means.

## Negative float

If the backward pass starts from a deadline earlier than the calculated finish, some activities show negative float. With a deadline of day 25 on this network, A, C, E, G and H would each show −2 days. Negative float is not an error: it says how many days must be recovered on that path to meet the date.

## Common mistakes

- Telling every activity owner their total float. They will each plan to use it.
- Reading float from a bar chart by eye. Bars show the earliest schedule; float needs the backward pass.
- Forgetting that float changes at every update. A day of float on Monday can be gone by Friday.
- Treating free float of zero as critical. B has zero free float but one day of total float; it is not critical, but it cannot slip without consuming D's room.

## Questions to ask

- Is this delay within the activity's free float, or does it borrow from later activities?
- Who else on this path is counting on the same float?
- Does using this float create a second critical path?
- Has the float position been recorded since the last update?

## Bringing it together

Free float can be given away; total float can only be lent. Priya agrees to the fabricator's three-day delay to F, records it, and tells the electrician that D's one spare day is now the only cushion on the electrical path.

---

*Source: KEVOS notes on network scheduling. This chapter is general information and not legal advice.*
