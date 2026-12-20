---
book: resource-levelling-by-the-numbers
chapterSlug: levelling-on-real-projects
order: 5
title: "Levelling on real projects"
description: "Handle several trades, calendars and float ownership, keep a levelled plan up to date as work progresses, and avoid the common traps in scheduling software."
draft: false
---

A textbook network has one resource and fixed durations. A real shutdown or construction project has several trades, shared equipment, working calendars and contracts that say who owns the float. The principles from the earlier chapters still apply; there are just more of them at once.

This is an illustration, continuing the fictional shutdown.

## Several resources

Tom's full plan also needs one electrician for isolation, testing and commissioning, and a mobile crane for one day to lift the gearbox. Each resource gets its own histogram. A move that smooths fitters can create a peak for the electrician, so the order of work matters:

1. Level the scarcest or most expensive resource first, usually a crane, a specialist or a hired machine.
2. Fix those activities in place, then smooth the more flexible trades around them.
3. Check every histogram again at the end.

```figure
type: checklist
title: Before issuing a levelled plan
caption: The open item is the one most often missed. A plan that has used all its float is fragile.
- x Every trade has its own histogram | fitters, electrician, crane
- x Scarcest resource fixed first | crane on day 4 only
- x Working calendar applied | no work on the public holiday
- x Moved activities flagged | D, E and G now have little float
- ? Margin kept for delays | at least one day of float on the longest non-critical path
```

## Calendars and units

Durations should be in working days on the calendar that applies. A seven-day shutdown and a five-day maintenance roster give different finish dates for the same network. For long projects, plan in weeks: levelling a two-year project day by day adds detail that no one can trust. The KEVOS® [resource levelling](/tools/resource-levelling/) calculator handles up to 120 time units, so a project longer than that is better planned in weeks.

## Who owns the float?

Smoothing uses float. On a contract, float may belong to the project, to the principal or to the contractor, and the contract should say so. A contractor who smooths its crews by using all the float in its own activities leaves the principal no margin for its own delays, such as late design information. Agree float ownership before levelling, and record which activities have been moved.

## Keeping the plan current

A levelled plan is a forecast. Every progress update changes it:

- An activity that finishes early frees people sooner; another can start early.
- An activity that runs late consumes float and may push a moved activity onto the critical path.
- A new activity, such as an unexpected repair found during the shutdown, needs its own crew.

Update the network, recalculate early and late starts, then smooth again. Treat moved activities as near-critical until they are done.

## Scheduling software

Most scheduling programs can level resources automatically. They are fast and handle thousands of activities, but they share the limits of the priority rule seen in Chapter 4: the result depends on the rule chosen and is rarely the best possible. They can also hide decisions, such as delaying an activity past a contractual milestone or splitting work that should not be split. Read the levelled schedule as a draft and check its histograms, its moved activities and its finish date before issuing it.

## Exercise

Tom's crane can come only on day 5, and the gearbox lift is the first day of activity C. What does that do to the critical path?

*Guidance:* C cannot start until day 5 (index 4), two days after its early start, so the whole critical chain moves by two days and the shutdown takes 15 days unless the lift can move or C's work can be re-sequenced. Fixed resource dates are constraints and belong in the network before any levelling.

## Common mistakes

- Levelling all resources at once and accepting whatever the software produces.
- Planning a long project day by day.
- Forgetting to re-level after the first progress update.

## Bringing it together

Resource levelling turns a critical path schedule into a plan people can work to. Draw the histogram, smooth within float, decide openly when the finish has to move, and keep the plan current as the work goes on.

---

*Source: KEVOS notes on resource levelling. This chapter is general information.*
