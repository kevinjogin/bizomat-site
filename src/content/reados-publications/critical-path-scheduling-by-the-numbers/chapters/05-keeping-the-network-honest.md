---
book: critical-path-scheduling-by-the-numbers
chapterSlug: keeping-the-network-honest
order: 5
title: "Keeping the network honest"
description: "Update a schedule with actual dates and remaining durations, spot the errors that hide the real critical path, and practise with worked problems."
draft: false
---

A network is only useful while it matches the work. By the second week of the press brake project, the foundation is a day behind and the guarding fabricator has finished early. Priya's original table is already history. This chapter covers updating the schedule, the errors that make critical paths wrong, and practice problems with answers.

This is an illustration, using the fictional project of the earlier chapters.

## Updating with remaining duration

At each update, choose a status date, then record for every activity:

- **finished** activities: the actual start and finish;
- **started** activities: the actual start and the **remaining duration**, the working days still needed from the status date;
- **not started** activities: the original or revised duration.

Then run the forward pass again from the status date. Started activities begin at the status date with their remaining duration; not-started activities follow their predecessors as before.

Ask for remaining duration, not per cent complete. "Seventy per cent done" invites optimism and says nothing about time; "three more days" can be checked against the crew and the material on site.

## A worked update

On day 10, Priya records: A and B finished; F finished on day 10; C started on day 5 and needs four more days because a pour was rained off; D started on day 8 and needs one more day.

- C finishes on day 10 + 4 = 14, a day later than planned.
- D finishes on day 11.
- E waits for C: it starts on day 14 and finishes on day 20.
- G waits for E (F is already done): days 20 to 25.
- H: days 25 to 28.

The forecast finish is day 28, one day later than the plan of day 27, and the critical path still runs through the foundation. Priya now knows exactly where the day went and can decide whether to buy it back by crashing G, as in Chapter 4.

## Errors that hide the critical path

**Missing logic.** An activity without a successor cannot delay anything in the calculation, however late it is. Every activity except the last needs a successor.

**Fixed dates in place of logic.** Typing a start date into an activity, instead of linking it to its predecessor, freezes it. When the predecessor slips, the frozen activity does not move, and the schedule shows float that does not exist. Use a date constraint only for a real external date, such as a delivery promised by a supplier, and label it.

**Resources ignored.** The basic method assumes unlimited people and equipment. If one crane is needed by E and by another job on the same days, one of them waits, whatever the network says. Check resource clashes separately and add a link where one activity really must wait for another to release a resource.

**Durations padded everywhere.** If every estimate includes its own buffer, the critical path is long and nobody can see where the margin is. Prefer honest durations with a visible contingency at the end of the project.

**Stale logic.** Plans change. If the team decides to fit the guarding in two stages, the network must change too, or the critical path describes a project that no longer exists.

## How this applies to a small Australian business

Most small projects do not need scheduling software. A network of eight to twenty activities can be drawn on one page and calculated by hand in minutes, or entered in a calculator such as the KEVOS® [critical path schedule](/tools/cpm-network-schedule/). The discipline matters more than the tool: logic agreed with the people doing the work, durations from those people, and an update at each weekly meeting.

## Practice problems

**Problem 1.** Activities: A 4 days, no predecessor; B 6 days after A; C 3 days after A; D 5 days after C; E 2 days after B and D. Find the project duration, the critical path, and the total and free float of B.

**Problem 2.** In Problem 1, the deadline is 13 days. B can be shortened at A$300 a day, C at A$400 a day and D at A$500 a day, each by up to one day. E cannot be shortened. What is the cheapest way to meet the deadline?

**Problem 3.** In Problem 1, at a status date of day 8, A is finished, C finished on day 8, and B needs three more days. D has not started. What is the forecast finish?

## Answers

**Problem 1.** Forward pass: A 0–4, B 4–10, C 4–7, D 7–12, E 12–14. Duration 14 days. Backward pass: E 12–14, D 7–12, B 6–12, C 4–7, A 0–4. The critical path is A, C, D, E. B has total float of 2 days (LS 6 − ES 4) and free float of 2 days (E's ES 12 − B's EF 10).

**Problem 2.** The critical path is A–C–D–E. B is not critical, so shortening it saves nothing. Between C at A$400 and D at A$500, crash C by one day. A–C–D–E becomes 13 days and A–B–E is 12 days, so the project takes 13 days for A$400.

**Problem 3.** D starts on day 8 and finishes on day 13. B finishes on day 8 + 3 = 11. E waits for D: days 13 to 15. The forecast finish is day 15, one day later than the plan, and the delay came from C finishing a day late on the critical path.

## Bringing it together

The critical path method is a small amount of arithmetic applied with discipline. Agree the logic, calculate both passes, read float correctly, shorten only critical work and update honestly. Done that way, a schedule tells a manager where to look before a delay arrives, not after.

---

*Source: KEVOS notes on network scheduling and schedule control. This chapter is general information.*
