---
book: checking-a-cylindrical-helix
chapterSlug: audit-a-segmented-3d-export
order: 4
title: "Audit a segmented 3D export"
description: "Reconcile a smooth path with a shorter polyline and quantify how the discrepancy accumulates across turns."
draft: false
---

A file viewer reports 289.14 mm for a blue trace that should measure 319.84 mm. The first and last points match the model. The reviewer checks the intermediate data and finds four equal segments per turn.

## Reconstruct a single segment

The first two points are (50, 0, 0) and (0, 50, 15). Their coordinate differences are −50, +50 and +15 mm. By Pythagoras the straight distance is √(2500 + 2500 + 225) = 72.2842 mm. Four such chords measure 289.1366 mm before rounding.

There are two shortcuts to avoid here. Measuring only the end view omits the 15 mm axial component. Using one quarter of the circumference for the horizontal component describes the unrolled surface path. The imported straight segment cuts inside that surface.

## Compare different resolutions

For n equal intervals, a circle of diameter D gives a transverse chord of D sin(π/n), using radians. Combine that chord with axial advance L/n by Pythagoras. Multiply by n for a complete turn. Subtract from the developed length.

| Intervals per turn | Polyline (mm) | Missing length per turn (mm) |
| ---: | ---: | ---: |
| 4 | 289.137 | 30.701 |
| 8 | 311.971 | 7.867 |
| 12 | 316.325 | 3.512 |
| 16 | 317.859 | 1.979 |
| 24 | 318.957 | 0.880 |
| 32 | 319.342 | 0.495 |

The studio wants the total difference below 2 mm over three full turns. At 24 intervals per turn the loss is about 2.641 mm. At 32 it is about 1.486 mm. The latter meets this particular length check. The file has 96 segments and 97 vertices if each shared endpoint is stored once.

## Keep the acceptance question precise

A different reviewer asks whether the line stays within 0.2 mm of the cylindrical surface. The length check cannot answer that. At the middle of each chord the radial inset is 50 × (1 − cos(π/32)), about 0.241 mm. The file meets the length request and misses the radial one.

For the handover, record the native curve type, path diameter, lead, hand, total turns, segmentation rule and the two checks separately. If the viewer refits a spline, sample the resulting entity again. The chord calculation assumes straight connections.

## Check your work

[Open Helix Chord and Path Length](/tools/helix-chord-length/). Enter three turns, then compare 24 and 32 intervals per turn against the 2 mm request.
