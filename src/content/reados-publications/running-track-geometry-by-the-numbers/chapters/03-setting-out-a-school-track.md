---
book: running-track-geometry-by-the-numbers
chapterSlug: setting-out-a-school-track
order: 3
title: "Setting out a school track"
description: "Design a 400 m training track that fits a smaller field, with a tighter radius and narrower lanes, and work out its own straights, lap lengths and staggers."
draft: false
---

Riverbend's junior coach teaches physical education at a nearby school. The school wants to paint a 400 m grass track for its athletics carnival, but its oval is only about 75 m wide between the fences. A standard track, 92.5 m wide, will not fit. Priya offers to work out a track that does.

This is an illustration. The school and its figures are invented.

## Choosing the radius and lanes

The width of an oval track is twice the outer radius: 2 × (R + total lane width). With a 75 m field and a margin to the fences, the school settles on:

- six lanes, each 1.00 m wide, a common choice for school grass tracks;
- a bend radius of 30.0 m at the inside line, so the track is 2 × (30 + 6) = 72 m wide.

The inside is a painted line, not a raised kerb. Priya asks the carnival referee which measuring offsets to use; the school's association measures lane 1 at 0.30 m from the inner line, so she keeps the same offsets as the standard track for this exercise.

## Finding the straights

The lap in lane 1 must still be 400 m. With the line of running at 30.30 m:

```figure
type: formula
title: Straight length for a 400 m lap
formula: S = (400 − 2·π·r1) ÷ 2
caption: The tighter the bends, the longer the straights must be to make up the distance.
- r1 | radius of the line of running in lane 1, m
step: S = (400 − 2π × 30.30) ÷ 2 = (400 − 190.38) ÷ 2 = 104.81 m
step: Overall length = 104.81 + 2 × (30 + 6) = 176.81 m, almost the same as a standard track
```

The track is 20 m narrower than a standard track but about the same length. The field is 185 m long, so it fits.

## Staggers on the school track

Lane widths of 1.00 m change every stagger. The radius of the line of running in lane n is now 30 + (n − 1) × 1.00 + 0.20 m.

```figure
type: compare
title: School track: lap length and 400 m stagger
cols: Line of running radius (m) | Lap (m) | 400 m stagger (m)
rowhead: Lane
- 1 | 30.30 | 400.000 | 0
- 2 | 31.20 | 405.655 | 5.655
- 3 | 32.20 | 411.938 | 11.938
- 4 | 33.20 | 418.221 | 18.221
- 5 | 34.20 | 424.504 | 24.504
- * 6 | 35.20 | 430.788 | 30.788
caption: This is an illustration. Narrower lanes mean smaller staggers: lane 6 starts 30.8 m ahead, against 37.7 m on a standard track.
```

Using the standard track's staggers on this field would give every outer lane a long start. In lane 6 the error would be 37.70 − 30.79 = 6.9 m.

## Setting out on the ground

Priya's method for the school uses two pegs and a tape:

1. Peg the two bend centres on the long axis of the field, 104.81 m apart.
2. Swing a tape from each centre to mark the inner line at 30.0 m and each lane line 1.00 m further out.
3. Join the bends with straight lines tangent to them.
4. Measure each start line along that lane's line of running from the finish line, using the staggers above.
5. Check the lap in lane 1 by wheeling a measuring wheel along the line of running; it should read 400 m.

```figure
type: checklist
title: Before the school paints its lines
caption: The open item is the one that changes the staggers. Confirm it before painting.
- x Field large enough: 72 m wide, 177 m long, plus margins
- x Bend centres pegged 104.81 m apart on one axis
- x Lane 1 measured as 400 m along the line of running
- ? Measuring offset for lane 1 confirmed with the carnival's rules | 0.30 m from a kerb, often 0.20 m from a painted line
- x Staggers calculated for 1.00 m lanes, not copied from a standard track
```

If the association measures lane 1 at 0.20 m from the painted line instead, r1 becomes 30.20 m, the straights 105.12 m, and every stagger grows by π × 0.10 = 0.31 m per bend run in lanes: re-run the calculation rather than adjusting by eye.

## Common mistakes

- Copying staggers from a standard track onto a track with different lane widths.
- Keeping 84.39 m straights with a smaller radius, which gives a lap well short of 400 m.
- Setting out the bends from the wrong point: the radius is measured from the bend centre to the inside line.
- Measuring with a wheel along the inside line instead of the line of running.

## Bringing it together

The geometry of Chapters 1 and 2 works for any oval with equal straights and single-radius bends. Choose the radius and lanes to fit the site, find the straights that make a 400 m lap, then calculate that track's own staggers. Chapter 4 turns the same dimensions into surfacing quantities and a budget.

---

*Source: KEVOS notes on athletics facility geometry. This chapter is general information; check the measuring rules of the competition the track will host.*
