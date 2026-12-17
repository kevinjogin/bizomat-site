---
book: plotting-a-parabolic-profile
chapterSlug: read-the-arch-from-three-dimensions
order: 1
title: "Read the arch from three dimensions"
description: "Recover the baseline, centre and rise from a drawing before entering a curve in CAD."
draft: false
---

A sign shop receives two outlines for the same display panel. Both are 800 mm wide and 80 mm high at the centre. One outline is a circular arc. The other is a parabola. The panels look identical in the thumbnail, but a printed band follows just one of them. How can the drafter tell which file to use?

## Establish what the drawing actually specifies

A width and a rise can describe several families of curves. Even a third point at the crown leaves the family open. Look for the word *parabolic*, a controlling equation or a reference model. If the only instruction says “smooth arch”, send the alternatives back for a decision. In this exercise the designer confirms a symmetric parabola.

Take the left end as (0, 0), the right end as (800, 0) and the crown as (400, 80). All dimensions are in millimetres. X runs right and Y runs up. Measure the rise perpendicular to the endpoint baseline. A drawing border makes a poor reference when the view has been rotated.

## Build a rule from the endpoints

Call the span S and the rise H. At station x, let u = x/S. The product u(1 − u) vanishes at either end. Its value at the centre is ¼. Multiply by 4H and both endpoints and the crown land exactly where specified.

**Height = 4H × u × (1 − u)**

An equivalent rule measures the drop from the crown. The drop grows with the square of the distance from the centre. For this panel the equation becomes y = 80 − (x − 400)²/2000. Substitute the left endpoint before doing anything else. The drop is 160,000/2000 = 80 mm, so the height is zero.

## A quick way to distinguish the files

At x = 200 the parabola stands 60 mm above the baseline. For a circle through the same three points the radius is (400² + 80²)/(2 × 80) = 1040 mm. Its centre lies 960 mm below the baseline. At the same station the circular height is √(1040² − 200²) − 960, about 60.59 mm. A difference of 0.59 mm is easy to miss at page scale.

## Try a shifted origin

The supplier locates the left endpoint at (125, 42) and leaves the axes parallel. What coordinates should the quarter station have?

Add the local dimensions once. The point becomes (325, 102). Substituting 325 directly into the local equation would sample a different part of the arch.
