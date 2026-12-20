---
book: resource-levelling-by-the-numbers
chapterSlug: smoothing-within-float
order: 3
title: "Smoothing within float"
description: "Move non-critical activities within their float to lower the peak and the sum of squares, by hand and by an exact search, without moving the finish date."
draft: false
---

Every non-critical activity can start anywhere between its early and late start without delaying the project. Smoothing chooses those starts to make the resource profile as flat as possible.

This is an illustration, continuing the fictional shutdown.

## Which activities can move?

A, C, F and H are critical and stay where they are. B, D, E and G have float. They are not independent: moving B later moves E's earliest start, and G cannot start until both D and E have finished. Any move must keep every activity after its predecessors and before its successors, and must keep the finish at day 13.

## A hand method

Burgess and Killebrew's method works backwards through the network. Take the non-critical activity that starts latest, try each start within the room its neighbours currently allow, keep the start with the lowest sum of squares, and repeat for the next activity. Pass through the network again until nothing changes. It is simple and usually good, but it can get stuck: moving one activity alone may make things worse, while moving two together would help.

Tom tries it on paper. Moving D two days later, from day 2 to day 4, takes three fitters off days 3 and 4 and puts them on days 5 and 6. Moving E and G two days later each follows naturally, because G must still finish after D and before H.

## An exact search

With eight activities and a few days of float each, there are few enough combinations to try them all. The KEVOS® [resource levelling](/tools/resource-levelling/) calculator does exactly that: it tries every whole-day start between early and late start that keeps the logic, and keeps the schedule with the lowest peak, then the lowest sum of squares, then the least movement. For Tom's network it examines 95 search steps and finds:

| Activity | Early start | Smoothed start | Moved |
| --- | --- | --- | --- |
| D | 2 | 4 | 2 days |
| E | 4 | 6 | 2 days |
| G | 7 | 9 | 2 days |

```figure
type: compare
title: Resource profile before and after smoothing
cols: Early start | Smoothed
caption: This is an illustration. The finish stays at day 13 and the total stays at 61 fitter-days; the peak falls from nine to six.
- Peak fitters | 9 | 6
- Days over the six-fitter limit | 2 | 0
- Sum of squares | 341 | 305
- Project duration | 13 days | 13 days
```

The smoothed histogram is 3, 3, 6, 6, 6, 6, 5, 5, 5, 5, 5, 3, 3. The crew of six is enough every day.

```figure
type: bars
title: Fitters needed each day after smoothing
x: Shutdown day
y: Fitters
caption: This is an illustration. Moving D, E and G two days each fills the valley after the start-up peak.
- 1 | 3
- 2 | 3
- * 3 | 6
- * 4 | 6
- * 5 | 6
- * 6 | 6
- 7 | 5
- 8 | 5
- 9 | 5
- 10 | 5
- 11 | 5
- 12 | 3
- 13 | 3
```

## The cost of smoothing: float used

Smoothing is free in time but not in risk. D had five days of float and now has three; E and G had two and now have none. If E runs a day late in the smoothed schedule, G and then H slip, and the shutdown finishes on day 14. A smoothed schedule is a tighter schedule, and the moved activities need the same attention as the critical ones.

## Exercise

Suppose the new guards arrive late, so E cannot start before the eighth day of the shutdown (index 7). What does that do to the smoothed schedule?

*Guidance:* E then runs on shutdown days 8 to 10 (indexes 7 to 9), so G cannot start before index 10, one day after its late start of 9, and the shutdown slips one day to 14. A constraint like this belongs in the network before any smoothing.

## Common mistakes

- Moving critical activities "just a little" and finding the finish date has moved.
- Using up all the float in smoothing and leaving no margin for delays.
- Smoothing one trade without checking that it does not create a peak in another.

## Bringing it together

With six fitters, Tom can keep the thirteen-day finish. Chapter 4 asks what happens if the contractor can supply only five.

---

*Source: KEVOS notes on resource levelling. This chapter is general information.*
