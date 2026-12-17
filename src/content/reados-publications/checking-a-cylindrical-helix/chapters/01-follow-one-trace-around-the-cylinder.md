---
book: checking-a-cylindrical-helix
chapterSlug: follow-one-trace-around-the-cylinder
order: 1
title: "Follow one trace around the cylinder"
description: "Identify the controlling diameter, axial lead, start line and viewing direction on a cylinder drawing."
draft: false
---

A display model has a coloured line winding around a transparent cylinder. Two CAD files show the same spacing between neighbouring lines in front view. In one model a single trace rises 30 mm per turn. In the other, two traces each rise 60 mm per turn. The studio needs the second model. How can the reviewer distinguish them?

## Track one colour

Imagine marking the near side with a vertical line parallel to the cylinder axis. Call this the seam. Colour one continuous trace blue and the other grey. At the seam, a blue crossing appears at zero, grey at 30 mm, blue at 60 mm and grey at 90 mm. The spacing between neighbouring marks is 30 mm, while the blue line returns to the seam 60 mm higher.

The **lead** is the axial advance of one trace in a complete revolution. With two identical, evenly staggered starts it is twice the adjacent axial spacing measured on that seam. This shortcut depends on uniform starts. If the drawing shows a pair of unrelated curves, follow each one separately.

## Write the coordinate agreement

For the rest of this workbook the blue trace has these properties.

| Drawing item | Agreed value |
| --- | --- |
| Path diameter | 100 mm |
| Axial lead | 60 mm per turn |
| Axis | Positive Z |
| Start | X = 50, Y = 0, Z = 0 mm |
| View | From positive Z towards the origin |
| Motion as Z increases | Anticlockwise |

The path diameter runs through the centre of the blue line. A transparent cover outside the line has a different diameter. A 2 mm radial difference changes the diameter by 4 mm. This affects distance around the surface even if the lead stays fixed.

## Challenge the model

Hide the grey trace and follow the blue line through two complete turns. It should cross the seam at Z = 60 and 120 mm. If it reaches only 60 mm after two turns, the CAD field probably received the adjacent spacing.

A second file has seam crossings every 20 mm and exactly three equally staggered starts. Following one colour takes three spacings to return, so its lead is 60 mm too. Counting visible lines alone would give no reliable indication of the length of a single trace.
