---
book: resource-levelling-by-the-numbers
chapterSlug: why-resources-break-schedules
order: 1
title: "Why resources break schedules"
description: "See why a critical path schedule can be impossible to staff, and learn the difference between resource smoothing and resource levelling."
draft: false
---

The critical path method finds the shortest time in which a project can finish if every activity starts as soon as its predecessors allow. That early-start schedule is a useful benchmark, but it often asks for work to pile up at the start: every activity that can begin does begin, and the crew needed on some days is far larger than on others.

A schedule that needs nine fitters on Tuesday and three on Friday is expensive even when it can be staffed. Labour hire charges minimum engagements, overtime adds penalty rates, and a crowded work area slows everyone down and raises the risk of injury. A schedule that needs more people than exist is not a schedule at all.

This is an illustration. Tom plans a thirteen-day shutdown to replace the main drive of a packaging line. His network has eight activities:

| Activity | Description | Days | Fitters each day | Predecessors |
| --- | --- | --- | --- | --- |
| A | Isolate, lock out and clean down | 2 | 3 | none |
| B | Remove old guards | 2 | 3 | A |
| C | Replace the main drive gearbox | 4 | 3 | A |
| D | Replace roller bearings | 2 | 3 | A |
| E | Install new guards | 3 | 2 | B |
| F | Align and commission the drive | 5 | 3 | C |
| G | Adjust and lubricate rollers | 2 | 2 | D and E |
| H | Test run and hand back | 2 | 3 | F and G |

The maintenance contractor can provide six fitters a day.

## Two problems with two names

The words are used loosely, so this book follows the PMBOK Guide's meanings:

- **Resource smoothing** moves activities only within their float. The finish date does not change. It reduces peaks and valleys but cannot guarantee that a limit is met.
- **Resource levelling** moves activities as far as needed to keep within a resource limit, even if that delays the finish.

Smoothing is always tried first, because it costs nothing in time. Levelling is what happens when smoothing is not enough. The KEVOS® [resource levelling](/tools/resource-levelling/) calculator does the first: it finds the smoothest schedule inside the float and tells you whether that is within your limit.

```figure
type: decision
title: Smoothing or levelling?
question: Can the crew limit be met by moving activities within their float?
caption: Try smoothing first. Levelling changes the finish date, which usually needs the client's or sponsor's agreement.
- * Yes | the finish date holds | resource smoothing: move non-critical activities within float
- No | the work needs more people than the float can spread | resource levelling: delay activities, add people or change the method
```

## What has to be known first

Levelling builds on three things:

1. **A sound network.** Every activity, duration and dependency is agreed with the people who will do the work.
2. **A forward and backward pass.** Early and late starts show how far each activity can move.
3. **Resource needs per activity per day.** Here, fitters each day. Equipment, such as a crane or a scissor lift, can be treated the same way.

## Common mistakes

- Treating an early-start schedule as a crew plan.
- Levelling before the logic is right, so the levelled schedule inherits every error.
- Mixing trades: three fitters and an electrician are not "four people" if the electrician cannot do fitting.

## Bringing it together

Tom's network is sound and his crew limit is six fitters. Chapter 2 shows what the early-start schedule asks of them.

---

*Source: KEVOS notes on resource levelling. This chapter is general information.*
