---
book: running-track-geometry-by-the-numbers
chapterSlug: surfacing-quantities-and-budgets
order: 4
title: "Surfacing quantities and budgets"
description: "Calculate the surfaced area, overall size, lane line length and material volume of an oval track, build a first budget, and know what it leaves out."
draft: false
---

The club committee asks Priya for a first budget for resurfacing, and whether going from eight lanes to six would save much. The contractor will quote properly later; the committee wants to know the order of cost.

This is an illustration. The club, its rates and its figures are invented.

## The area of the running lanes

The running surface is the strip between the kerb and the outside of the last lane. Its width is W = lanes × lane width. The two straights are rectangles, and the two bends together make one ring.

```figure
type: formula
title: Surfaced area of the oval lanes
formula: area = 2·S·W + π·((R + W)² − R²)     W = lanes × w
caption: The straights are rectangles; the two half-rings of the bends add up to one full ring.
- S | straight length, m
- R | radius of the inside edge, m
- W | total width of the lanes, m
step: Eight standard lanes: W = 8 × 1.22 = 9.76 m
step: Straights 2 × 84.39 × 9.76 = 1 647.3 m²; bends π × (46.26² − 36.50²) = 2 537.6 m²; total 4 184.9 m²
step: Overall size: 84.39 + 2 × 46.26 = 176.91 m long and 2 × 46.26 = 92.52 m wide
```

The bends hold more than 60 per cent of the surface, because the outer lanes sweep around large circles.

## Lane lines

Each lane has a 50 mm line on its outer side. The centre of the line for lane k sits at a radius of R + k·w − 0.025 m, so its length around the oval is 2·S + 2·π times that radius. Adding all eight lines gives 3 460 m of line on the standard track, about 173 m² of paint at 50 mm wide. Start lines, relay zones, hurdle marks and lane numbers come on top and are usually priced separately.

## A first budget

Priya uses two rates the committee has from a recent quotation for a similar club: A$95 per square metre to supply and lay a 13 mm synthetic surface on the existing base, and A$4.50 per metre for line marking. She adds 10 per cent contingency.

```figure
type: compare
title: Eight lanes against six on the standard radius
cols: Eight lanes | Six lanes
rowhead: Item
- Width of lanes | 9.76 m | 7.32 m
- Surfaced area | 4 184.9 m² | 3 082.5 m²
- Lane lines | 3 459.6 m | 2 548.7 m
- Surfacing volume at 13 mm | 54.4 m³ | 40.1 m³
- * Budget with 10% contingency | A$454,445 | A$334,742
caption: This is an illustration with invented rates. Six lanes save about a quarter of the surface, but the club would lose the lanes it needs to host its regional meet.
```

The saving from six lanes is real, about A$120,000 on these rates. The committee notes that the regional championships need eight lanes and keeps the eight-lane option.

## What the estimate leaves out

The quantities cover the running lanes and lane lines only. A real project adds some or all of:

- the run-out areas behind the 100 m start and beyond the finish, and the D areas inside the bends, which can add a large area: enter them as extra areas once they are measured from the plan;
- jump runways, throwing circles and their landing areas;
- repair or replacement of the base, drainage and kerbs, often the largest cost on an old track;
- certification surveys, line marking of every event, equipment, fencing and access for machinery.

The KEVOS [track surface quantities calculator](/tools/running-track-surface-quantities/) takes your own rates and extra areas; it holds no prices.

## Common mistakes

- Working out the bend area with the radius of lane 1's line of running instead of the inside edge.
- Forgetting the run-out areas, which a contractor will include.
- Treating a rate per square metre from one project as transferable when the base condition is different.
- Leaving out contingency at concept stage.

## Exercises

1. A standard track has nine lanes. What is its overall width, and how much longer is a lap in lane 9 than in lane 1?
2. What is the 200 m stagger in lane 5 of the standard track?
3. A training track has a 32 m bend radius at a raised kerb and 1.22 m lanes. What straight length gives a 400 m lap in lane 1?
4. What is the cut-in allowance for lane 6 in the 800 m on the standard track?
5. On the six-lane school track of Chapter 3, what is the surfaced area?

**Answers.** (1) 2 × (36.50 + 10.98) = 94.96 m; r9 = 36.50 + 8 × 1.22 + 0.20 = 46.46 m, so 2π × (46.46 − 36.80) = 60.70 m longer. (2) π × (41.58 − 36.80) = 15.02 m. (3) (400 − 2π × 32.30) ÷ 2 = 98.53 m. (4) √(84.39² + 6.00²) − 84.39 = 0.213 m. (5) 2 × 104.81 × 6 + π × (36² − 30²) = 1 257.7 + 1 244.1 = 2 501.8 m².

## Glossary

- **Break line**: an arc across the track after which athletes in some races may leave their lanes.
- **Construction radius**: the radius of the bends to the inside edge of the track, including a raised kerb.
- **Cut-in allowance**: the extra distance added to a stagger for the diagonal run after the break line.
- **Line of running**: the theoretical path along which distance is measured in each lane.
- **Marking value**: a stagger rounded for painting; on the standard track, the one-bend value rounded up to the millimetre, times the bends, plus the allowance.
- **Stagger**: how far ahead of lane 1 a lane's start line is placed so every athlete runs the same distance.

## Bringing it together

Two dimensions, the radius and the straight, set the whole track: its laps, its staggers, its area and its lines. With those and the lane width, a club can check its markings, set out a training track and build a first budget before talking to contractors.

---

*Source: KEVOS notes on athletics facility geometry and estimating. The rates are invented; obtain quotations for real projects.*
