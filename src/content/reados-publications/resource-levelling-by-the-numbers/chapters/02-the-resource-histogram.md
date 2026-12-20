---
book: resource-levelling-by-the-numbers
chapterSlug: the-resource-histogram
order: 2
title: "The resource histogram"
description: "Run the forward and backward pass, place each activity at its early start and add up the crew needed on each day to draw the resource histogram."
draft: false
---

A resource histogram is a bar chart of how many people a schedule needs on each day. It is the first thing to draw once a network has dates, because it shows at a glance whether the plan can be staffed.

This is an illustration, continuing the fictional shutdown.

## Early and late starts

The forward pass gives each activity its earliest start; the backward pass, working from the project finish, gives its latest start. The difference is total float. For Tom's network (days counted from the start of the shutdown, so day 0 is the first morning):

| Activity | Duration | Early start | Late start | Total float | Fitters |
| --- | --- | --- | --- | --- | --- |
| A | 2 | 0 | 0 | 0 | 3 |
| B | 2 | 2 | 4 | 2 | 3 |
| C | 4 | 2 | 2 | 0 | 3 |
| D | 2 | 2 | 7 | 5 | 3 |
| E | 3 | 4 | 6 | 2 | 2 |
| F | 5 | 6 | 6 | 0 | 3 |
| G | 2 | 7 | 9 | 2 | 2 |
| H | 2 | 11 | 11 | 0 | 3 |

The critical path is A, C, F, H, and the shutdown lasts 13 days. The KEVOS® [critical path schedule](/tools/cpm-network-schedule/) calculator gives the same dates.

## Adding up each day

At early start, every activity runs from its early start for its duration. On day 3 of the shutdown (index 2), B, C and D all begin, each with three fitters: nine people. Repeating this for every day gives the histogram:

```figure
type: bars
title: Fitters needed each day at early start
x: Shutdown day
y: Fitters
caption: This is an illustration. Days 3 and 4 need nine fitters; the contractor can supply six.
- 1 | 3
- 2 | 3
- * 3 | 9
- * 4 | 9
- 5 | 5
- 6 | 5
- 7 | 5
- 8 | 5
- 9 | 5
- 10 | 3
- 11 | 3
- 12 | 3
- 13 | 3
```

The total is 61 fitter-days. Spread evenly over 13 days, that would be 4.7 fitters a day, so no schedule of this length can have a peak below 4.7. That average is a useful floor: if the crew limit were below it, no rearrangement could help.

## Measuring how smooth a profile is

The peak is the first measure, because it sets the crew size. A second measure separates two profiles with the same peak: the **sum of squares** of the daily resource. For the early-start profile:

3² + 3² + 9² + 9² + 5² × 5 + 3² × 4 = 9 + 9 + 81 + 81 + 125 + 36 = 341.

Squaring makes large days count much more than small ones, so a lower sum of squares means a flatter profile for the same total work. Burgess and Killebrew used this measure in 1962 to compare smoothed schedules, and it is still the standard one.

```figure
type: formula
title: Measures of a resource profile
formula: peak = max(r_1, r_2, … , r_T)
formula: S = r_1² + r_2² + … + r_T²
caption: r_t is the resource needed on day t and T the project duration. The total of r_t is fixed by the work; smoothing lowers the peak and S without changing it.
- r_t | resource on day t
- T | duration in days
- S | sum of squares
```

## Common mistakes

- Drawing the histogram from the late-start schedule, which hides the start-up peak and uses up all the float.
- Counting an activity on its finish day as well as its start day, so each duration gains a day.
- Adding different trades into one histogram.

## Bringing it together

At early start Tom needs nine fitters on days 3 and 4. Chapter 3 moves activities within their float to bring that peak down without moving the finish date.

---

*Source: KEVOS notes on resource levelling. This chapter is general information.*
