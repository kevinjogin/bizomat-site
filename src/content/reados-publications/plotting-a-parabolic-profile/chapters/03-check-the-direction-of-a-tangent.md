---
book: plotting-a-parabolic-profile
chapterSlug: check-the-direction-of-a-tangent
order: 3
title: "Check the direction of a tangent"
description: "Distinguish the slope at a single point from the slope of a line joining two drawing stations."
draft: false
---

A straight graphic stripe leaves the curved edge at x = 200. The draft shows a kink after import. The drafter picked the next point at 300 to set the direction. Both points are correct, so what went wrong?

## Measure the direction where the stripe starts

At 200 the curve is 60 mm high. At 300 it is 75 mm high. The joining line rises 15 mm over 100 mm and has slope 0.15. That line cuts across the curve.

For the parabola, take equal distances on each side of the point instead. At 100 the height is 35 and at 300 it is 75. Across that symmetric interval the slope is (75 − 35)/200 = 0.2. For an exact quadratic the squared terms at equal offsets cancel, giving the exact tangent slope at their midpoint.

The same calculation written for any station is **slope = (4H/S) × (1 − 2x/S)**. The angle from positive X is the inverse tangent of that slope. Use degrees for the CAD angular dimension.

| Station (mm) | Slope | Angle from positive X |
| ---: | ---: | ---: |
| 0 | 0.4 | 21.8014° |
| 200 | 0.2 | 11.3099° |
| 400 | 0 | 0° |
| 600 | −0.2 | −11.3099° |
| 800 | −0.4 | −21.8014° |

## Check the sign before applying a constraint

At the right quarter station the slope is negative. A line extending right from (600, 60) reaches (700, 40) after 100 horizontal millimetres. The arch itself reaches (700, 35). The five millimetres of separation are expected. A tangent agrees with the initial direction and then departs from the curve.

In CAD, constrain the stripe’s endpoint to the station, then apply tangency to the true curve. If the imported entity is a polyline, inspect which short edge the software treats as the reference.

## Drawing review

A colleague measures 8.5308° at the left quarter station. Which two rows would produce it?

The inverse tangent of 0.15 gives that angle. It belongs to the chord from 200 to 300. Its direction also agrees with the true tangent at 250, which explains why a visual check can look convincing.

## Check your work

[Open Parabolic Tangent Direction](/tools/parabola-tangent/). Try stations 200 and 600. Which sign changes?
