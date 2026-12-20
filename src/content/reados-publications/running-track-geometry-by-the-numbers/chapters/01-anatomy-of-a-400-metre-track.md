---
book: running-track-geometry-by-the-numbers
chapterSlug: anatomy-of-a-400-metre-track
order: 1
title: "Anatomy of a 400 metre track"
description: "Learn the parts of an oval track, why distance is measured along a line of running, and how a 36.5 m radius and 84.39 m straights make a 400 m lap."
draft: false
---

Priya is the volunteer facilities officer at Riverbend Athletics. The club's track is due for resurfacing, and before the contractor arrives she wants to check every start line painted on it. Her first question is basic: where exactly is a 400 m lap measured?

This is an illustration. The club and its figures are invented.

## Two straights and two bends

A standard outdoor track is an oval of two equal straights joined by two semicircular bends of the same radius. World Athletics publishes the dimensions of its 400 m standard track:

- the construction radius of the bends, measured to the inside edge of the track including the raised kerb, is 36.50 m;
- each straight is 84.39 m long;
- every lane is 1.22 m wide, with a tolerance of 0.01 m either way, and the 50 mm line on the outer side of a lane belongs to that lane.

Most competition tracks have eight lanes; some have six or nine.

## The line of running

Nobody runs on the kerb. An athlete running on the inside of lane 1 has a body that is some way out from the kerb, so the rules measure distance along a theoretical line of running:

- in lane 1, 0.30 m outside the raised kerb (0.20 m outside a painted line where there is no kerb);
- in every other lane, 0.20 m outside the outer edge of the line on the inner side of the lane.

So the radius of the line of running in lane 1 is 36.50 + 0.30 = 36.80 m, and in lane n it is 36.50 + (n − 1) × 1.22 + 0.20 m.

```figure
type: formula
title: Lap length along the line of running
formula: lap in lane n = 2·S + 2·π·rn     r1 = R + 0.30     rn = R + (n − 1)·w + 0.20
caption: Both bends together make one full circle, so a lap is two straights plus one circumference.
- S | length of one straight, m
- R | construction radius of the bends, m
- w | lane width including its outer line, m
- rn | radius of the line of running in lane n, m
step: Lane 1 of the standard track: 2 × 84.39 + 2π × 36.80 = 168.78 + 231.22 = 400.001 m
step: Lane 8: r8 = 36.50 + 7 × 1.22 + 0.20 = 45.24 m, so the lap is 168.78 + 2π × 45.24 = 453.031 m
```

The 84.39 m straights are not an accident. They are the length that makes lane 1 measure 400 m around a 36.5 m radius: (400 − 2π × 36.80) ÷ 2 = 84.39 m to the nearest centimetre.

## Every lane is longer than the one inside it

Each lane's line of running is 1.22 m further out than the one inside it (except between lanes 1 and 2, where the measuring offsets differ). One full circle at a radius 1.22 m larger is 2π × 1.22 = 7.67 m longer. That is why a lap in lane 8 is 53 m longer than a lap in lane 1.

```figure
type: bars
title: Lap length in each lane of the 400 m standard track
unit: m
max: 460
caption: Calculated along the line of running. Lane 2 is 7.04 m longer than lane 1; each lane beyond adds 7.67 m.
- Lane 1 | 400.001
- Lane 2 | 407.038
- Lane 3 | 414.704
- Lane 4 | 422.369
- Lane 5 | 430.035
- Lane 6 | 437.700
- Lane 7 | 445.366
- * Lane 8 | 453.031
```

## Priya's first check

Priya measures her track with a long tape and the club's site drawing. The kerb radius is 36.5 m and the straights 84.4 m, within the tape's accuracy. The lanes measure 1.22 m from line centre to line centre. Her track is a standard track, so the published dimensions apply and she can move on to the start lines.

## Common mistakes

- Measuring a lap along the kerb, which gives 2 × 84.39 + 2π × 36.50 = 398.12 m, almost two metres short.
- Measuring lanes 2 to 8 at 0.30 m from the line, as in lane 1, instead of 0.20 m.
- Forgetting that the line on the outer edge of a lane is part of that lane's width.
- Assuming every older track is a standard track: some have different radii or compound bends.

## Bringing it together

A track is two straights and one circle split in half. Distance is measured along a line of running inside each lane, and because the outer lanes run around bigger circles, they are longer. Chapter 2 turns that difference into staggered starts.

---

*Source: KEVOS notes on athletics facility geometry, using the World Athletics 400 m standard track dimensions. This chapter is general information; tracks for records are certified by the governing body.*
