---
book: running-track-geometry-by-the-numbers
chapterSlug: staggers-and-the-break-line
order: 2
title: "Staggers and the break line"
description: "Derive the stagger for races run in lanes, add the cut-in allowance for the 800 m and 4 × 400 m, and check painted start lines against the published plan."
draft: false
---

With the track confirmed as standard, Priya turns to the start lines. The 400 m starts are painted in a diagonal row across the bend, lane 8 far ahead of lane 1. She wants to know where each line should be and how to check the paint.

This is an illustration. The club and its figures are invented.

## Why starts are staggered

In a race run entirely in lanes, every athlete must cover the same distance to a common finish line. The straights are the same length in every lane, so all the difference comes from the bends. Each bend is half a circle. Half a circle at radius rn is π·rn long, so lane n runs π·(rn − r1) further than lane 1 on every bend it runs in lanes. Starting lane n that much further ahead per bend makes the races equal.

```figure
type: formula
title: Stagger for a race run in lanes
formula: stagger in lane n = bends × π·(rn − r1)
caption: The straight lengths cancel. Only the bends run in lanes count.
- bends | number of bends run in lanes: 1 for the 200 m, 2 for the 400 m, 3 for the 4 × 100 m
- rn − r1 | difference in radius of the lines of running, m
step: 400 m, lane 2: r2 − r1 = 37.92 − 36.80 = 1.12 m, stagger = 2π × 1.12 = 7.037 m
step: 400 m, lane 8: r8 − r1 = 45.24 − 36.80 = 8.44 m, stagger = 2π × 8.44 = 53.030 m
```

So a 400 m runner in lane 8 really does start 53 m ahead of lane 1. Each runs exactly 400 m along their own line of running.

## The break line

In the 800 m, athletes run the first bend in lanes and then may leave their lanes at the break line, an arc marked across the track at the end of that bend. After it they head for the inside of the track.

An athlete starting in lane n does not run around the second bend in lane n. From the break line they run diagonally down the back straight towards lane 1. A diagonal is longer than the straight it replaces, so they need a small extra allowance. If the athlete runs straight from their lane's line of running at the break line to lane 1's line of running at the end of the back straight, the diagonal covers the straight length S and a sideways move of (rn − r1):

```figure
type: formula
title: Cut-in allowance after the break line
formula: allowance = √(S² + (rn − r1)²) − S
caption: Added to the stagger of races that leave their lanes after a break line: the 800 m (one bend in lanes) and the 4 × 400 m relay (three bends in lanes).
- S | length of the straight, m
- rn − r1 | sideways distance to lane 1's line of running, m
step: Lane 2: √(84.39² + 1.12²) − 84.39 = 0.0074 m
step: Lane 8: √(84.39² + 8.44²) − 84.39 = 0.421 m
step: 800 m stagger in lane 8: π × 8.44 + 0.421 = 26.936 m
```

The allowance is small in the inner lanes and grows with the square of the sideways distance: less than a centimetre in lane 2, but 42 cm in lane 8.

## Exact values and marking values

The World Athletics marking plan lists staggers to the millimetre. Priya compares the geometry with the published figures for lanes 2 to 4.

```figure
type: compare
title: Staggers on the standard track, metres
cols: Exact value | Published plan
rowhead: Race and lane
- 200 m, lane 2 | 3.5186 | 3.519
- 400 m, lane 2 | 7.0372 | 7.038
- 400 m, lane 4 | 22.3681 | 22.370
- 800 m, lane 3 | 7.3838 | 7.384
- * 4 × 400 m, lane 4 | 33.6273 | 33.630
caption: The published values are slightly larger. They are reproduced exactly when the one-bend value is rounded up to the next millimetre, multiplied by the number of bends, and the cut-in allowance is added.
```

The differences of one to three millimetres are rounding, not geometry. The KEVOS calculator shows both the exact stagger and a marking value built that way, which matches the published plan for lanes 2 to 4 in all four races.

## Checking the paint

Staggers are measured along each lane's line of running from the start line of lane 1 to the start line of lane n, not straight across the track. Priya and a helper run a tape along the line of running in lane 4, 0.20 m from the inner line, from the lane 1 400 m start to the lane 4 start. It reads 22.37 m. The start line is in the right place.

In lane 7 the tape reads 45.31 m against 45.365 m calculated. The line is about 55 mm short: a lane 7 runner would run 55 mm less than 400 m. Priya notes it for the contractor to remark after resurfacing.

## Common mistakes

- Measuring a stagger in a straight line across the bend instead of along the line of running.
- Using the 400 m stagger for the 800 m: the 800 m runs only one bend in lanes, so its stagger is about half, plus the allowance.
- Forgetting the cut-in allowance; in lane 8 it is 42 cm, enough to give the inside of lane 8 an unfair start.
- Re-painting start lines from an old drawing without checking the track is still standard after a rebuild.

## Bringing it together

A stagger is the extra length of the bends run in lanes. Races that cut in after a break line add a small allowance for the diagonal. Measured along the line of running, the painted starts can be checked with nothing more than a tape. Chapter 3 applies the same geometry to a track that is not standard.

---

*Source: KEVOS notes on athletics facility geometry, with the World Athletics 400 m standard track marking plan for comparison. This chapter is general information.*
