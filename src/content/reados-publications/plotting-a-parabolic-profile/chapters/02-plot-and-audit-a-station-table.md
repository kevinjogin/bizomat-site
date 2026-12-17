---
book: plotting-a-parabolic-profile
chapterSlug: plot-and-audit-a-station-table
order: 2
title: "Plot and audit a station table"
description: "Use paired heights to find a transcription error and separate local dimensions from drawing coordinates."
draft: false
---

The print supplier wants a series of points measured from the left edge. Start with an intentionally sparse table. It is easier to spot a reference error in nine rows than in a long export.

## Plot the control stations

For an 800 mm span and 80 mm rise the quarter station has u = 200/800 = 0.25. Multiplying 320 × 0.25 × 0.75 gives 60 mm. The distance down from the crown is 20 mm.

| X from left (mm) | Y above baseline (mm) | Drop (mm) |
| ---: | ---: | ---: |
| 0 | 0 | 80 |
| 100 | 35 | 45 |
| 200 | 60 | 20 |
| 300 | 75 | 5 |
| 400 | 80 | 0 |
| 500 | 75 | 5 |
| 600 | 60 | 20 |
| 700 | 35 | 45 |
| 800 | 0 | 80 |

Read the table from both ends towards the centre. Equal distances from the crown have the same height. Each height plus its drop equals 80. These tests catch different problems. A reversed vertical axis can preserve the symmetry while exchanging the height and drop columns.

## Find a single wrong entry

A copied file lists 74 mm at both 300 and 500. Even the mirror check passes. Subtract each height from the next in the correct first half. The changes are +35, +25, +15 and +5 mm. Each change is 10 mm smaller than the previous one. A quadratic sampled at equal horizontal steps has a constant second difference.

The faulty first half gives +35, +25, +14 and +6. The changes in those increments are −10, −11 and −8. Check the underlying values before rounding or deleting any point. This test depends on equal X spacing.

## Take one independent sample

Try x = 175, between the tabulated points. The distance to the centre is 225 mm, so the drop is 225²/2000 = 25.3125 mm. The expected height is 54.6875 mm. A line joining the rows at 100 and 200 gives only 53.75 mm there. The vertices are correct in both files. The connection between them explains the discrepancy.

Keep the station table as an audit record. Label the curve entity separately so the next person knows whether the export contains a parabola or straight segments.

## Check your work

[Open Parabolic Profile Heights](/tools/parabola-station/). Compare stations 175 and 625. The heights should agree.
