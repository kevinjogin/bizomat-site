---
book: plotting-a-parabolic-profile
chapterSlug: choose-the-export-spacing
order: 4
title: "Choose the export spacing"
description: "Calculate the worst vertical gap, choose a practical point count and verify the exported file independently."
draft: false
---

The receiver can import only straight segments. The designer allocates 0.25 mm of vertical separation to this conversion. How many points should be sent for the 800 × 80 mm panel?

## Find the largest gap

For any one interval, the straight chord agrees with the curve at both ends. Their vertical difference is another parabola with its peak halfway between those ends. With horizontal interval width w the peak gap is H × (w/S)². For n equal intervals, w = S/n, so **maximum gap = H/n²**.

Check the rule directly over the first 100 mm. The chord midpoint is halfway between 0 and 35, or 17.5 mm. The parabola at 50 is 18.75 mm. Their difference is 1.25 mm, exactly 80/8².

| Intervals | Vertices | Nominal step (mm) | Gap (mm) |
| ---: | ---: | ---: | ---: |
| 8 | 9 | 100 | 1.2500 |
| 10 | 11 | 80 | 0.8000 |
| 17 | 18 | 47.0588 | 0.2768 |
| 18 | 19 | 44.4444 | 0.2469 |
| 20 | 21 | 40 | 0.2000 |

## Choose a count the receiver can reproduce

Solve n ≥ √(80/0.25). The result is 17.8885, so the smallest whole count is 18. A file of 18 vertices has only 17 intervals and misses the target. For this job the drafter chooses 20 intervals. Each step is a whole 40 mm and the crown appears as a vertex. The remaining 0.05 mm is a margin on this ideal comparison alone.

Calculate each X from the index times the full span divided by n. Repeatedly adding a rounded step can shift the endpoint. With irregular spacing, use the largest horizontal interval in the width formula and confirm the vertices themselves are on the intended curve.

## Check the returned geometry

At x = 20 the true height is 7.8 mm. The exported line from (0, 0) to (40, 15.2) reaches 7.6 mm. Record the 0.2 mm result, revision, units and inspection direction. Check another midpoint near the crown. If the receiver fits a spline through the points, repeat the comparison against that new entity.

## A change request

The allowable vertical gap falls to 0.1 mm. What changes?

√800 is about 28.28. Use at least 29 intervals. If a crown vertex is also required, choose 30 equal intervals. The resulting gap is about 0.0889 mm. A normal profile tolerance would require a separate assessment.

## Check your work

[Open Parabolic Polyline Spacing](/tools/parabola-chord-gap/). Enter a gap budget of 0.1 mm and compare 29 with 30 intervals.
