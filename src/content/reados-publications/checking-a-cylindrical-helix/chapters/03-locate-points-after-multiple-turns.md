---
book: checking-a-cylindrical-helix
chapterSlug: locate-points-after-multiple-turns
order: 3
title: "Locate points after multiple turns"
description: "Separate end phase from total rotation to check an exported point list in three dimensions."
draft: false
---

A reviewer compares the first and fifth quarter-turn points. In the end view they lie exactly on top of each other. Deleting one as a duplicate would remove a whole revolution from the point list.

## Keep two angular quantities

Use accumulated rotation θ to calculate Z. Use the start angle plus θ to locate the point around the axis. You can subtract completed turns from the angle used in the end view because sine and cosine repeat every 360°. The axial travel continues to grow.

For a starting angle of zero, radius 50 mm and lead 60 mm, use these coordinates.

- X = 50 cos θ
- Y = 50 sin θ
- Z = 60 × θ/360

The formulas use degrees. In a spreadsheet that expects radians, convert the angle inside the sine and cosine functions. Keep the original degree value for the division by 360.

| Total rotation | X (mm) | Y (mm) | Z (mm) |
| ---: | ---: | ---: | ---: |
| 0° | 50 | 0 | 0 |
| 90° | 0 | 50 | 15 |
| 180° | −50 | 0 | 30 |
| 270° | 0 | −50 | 45 |
| 360° | 50 | 0 | 60 |
| 450° | 0 | 50 | 75 |

## Check a point away from the axes

At 405° the end phase is 45°. Both transverse coordinates are about 35.3553 mm. The height is 67.5 mm. Check that X² + Y² is approximately 2500 mm². This catches a radius error but cannot distinguish mirrored points. Follow the sign of Y over the first quarter turn as a second test.

## Rotate the seam

A designer moves the start to 270° without changing its height. Add 270° only to the angle used for X and Y. After 450° the total orientation is 720°, equivalent to zero. The endpoint is (50, 0, 75) mm. A result of 120 mm for Z means the seam rotation crept into the advance calculation.

## Find the missing information

An export contains only X = 0 and Y = 50. Which turn does it belong to?

It could be 90°, 450°, 810° or another turn. Ask for Z or the cumulative rotation and the start convention. Matching the end view alone cannot establish a unique point.

## Check your work

[Open Helix Station Coordinates](/tools/helix-station-xyz/). Keep the start at zero and compare 90° with 450°. Which coordinate reveals the extra turn?
