---
book: checking-a-cylindrical-helix
chapterSlug: unroll-the-trace-and-label-both-angles
order: 2
title: "Unroll the trace and label both angles"
description: "Develop one revolution into a triangle and use it to reconcile two apparently contradictory angle dimensions."
draft: false
---

The drawing gives an angle of 79.19°. A colleague measures 10.81° in the flat layout. Before revising either file, draw the cylinder seam on paper and open the surface out along that seam.

## Construct a full turn

The cylinder circumference is π times the path diameter. At 100 mm diameter the developed width is 314.1593 mm. Mark the start at the lower left. At the opposite edge mark the end 60 mm above the start. Join the marks with a straight diagonal.

The horizontal side of this rectangle represents motion around the cylinder. The vertical side runs parallel to its axis. Constant lead gives a straight line in this flat view because equal amounts of rotation produce equal axial advances.

**Length per turn = √((πD)² + L²)**

Here D is the diameter and L is the lead. For the blue line, the diagonal is 319.8375 mm. A surface trace must exceed either of its two developed components.

## Name the reference on the drawing

The angle above the horizontal is atan(60/314.1593), or 10.8125°. The same line makes 79.1875° with the vertical. They add to 90°. Use wording such as “10.8125° from the end plane” or “79.1875° from the axis” alongside the dimension. The isolated phrase “helix angle” can leave the reader guessing.

| Rotation | Around cylinder (mm) | Axial rise (mm) | Trace (mm) |
| ---: | ---: | ---: | ---: |
| 90° | 78.540 | 15 | 79.959 |
| 360° | 314.159 | 60 | 319.838 |
| 450° | 392.699 | 75 | 399.797 |
| 720° | 628.319 | 120 | 639.675 |

## A partial turn

The graphic ends after 450°. Divide by 360 to get 1.25 turns and multiply the diagonal by 1.25. This predicts about 399.797 mm of developed centreline. The straight distance between the endpoints in space is much shorter because that line passes through the cylinder.

## Try another layout

The designer keeps the diameter and doubles the lead. Does the developed length double?

The width stays at 314.1593 mm. Only the vertical component doubles. The new length is √(314.1593² + 120²), about 336.30 mm. This is a useful check when a spreadsheet accidentally multiplies every dimension by the lead ratio.

## Check your work

[Open Unrolled Helix Length](/tools/helix-development/). Try a lead of 120 mm and a rotation of 360°. Compare both angles with the original drawing.
