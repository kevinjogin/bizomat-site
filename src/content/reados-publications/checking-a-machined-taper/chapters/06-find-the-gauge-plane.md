---
book: checking-a-machined-taper
chapterSlug: find-the-gauge-plane
order: 6
title: "Find the gauge plane"
description: "Estimate the axial effect of a measured size difference and test whether one translation can explain two comparison diameters."
draft: false
---

A demonstration mandrel sits farther out of a sleeve than it did yesterday. Both calculated taper angles look correct. Before changing an angle setting, ask whether a change in absolute diameter at a known plane can explain the difference.

This is an illustration. Two ideal coaxial cones with equal straight slopes can coincide at all sections after a suitable axial translation. On M80 the diameter changes by 0.050 mm for each millimetre along the axis. A common diameter difference of 0.050 mm therefore has an axial equivalent of one millimetre. The sign of an assembly projection depends on how the sleeve and mandrel are orientated. Define the sense in part coordinates before calling anything proud or recessed.

## Follow one diameter through the assembly

The 30 mm section lies 40 mm from A on the nominal mandrel. If every diameter increases by 0.050 mm, that section moves to 41 mm from A. Matching it to the same sleeve section requires a change in axial position. Compare a second target diameter. If its plane moves by a different amount, a single rigid translation cannot bring both ideal profiles together.

This inverse model becomes sensitive on shallow tapers. Divide a diameter difference by the diametral slope to convert it to an axial equivalent. A 0.010 mm diameter difference produces 0.200 mm of plane movement in this example. On a parallel cylinder a unique plane for a prescribed diameter may not exist. A program should identify this degeneracy instead of printing a huge engagement length.

## Test the assumptions before interpreting seating

Real assemblies can seat on a shoulder, a burr, a stop or a short band of contact. A repeatable projection is not proof of distributed contact along the cone. A transfer mark near one end can be useful qualitative evidence, but its extent depends on the surface, medium, pressure and procedure. Do not assign a percentage of bearing contact from an unqualified image.

A single training sleeve answers a different question from a calibrated master or an interchangeability study across several sleeves. Preserve both item identifiers and their condition. Comparing a different sleeve after a change of shift can create a convincing but false shift in a batch of mandrels.

This chapter uses an unloaded ideal geometry to investigate a classroom question. It does not specify an insertion force, spindle retention method or production release procedure. For a real assembly the responsible technical authority must establish what contact and function are required and what method can demonstrate them.

```figure
type: svg
title: A gauge diameter selects a plane
caption: Station distance is axial. The vertical change is exaggerated for readability.
alt: The training cone decreases from diameter 32 mm at A to 28 mm at B.
viewbox: 0 0 530 240
body:
<path class="lf dsh" d="M44.00 125.00L468.00 125.00"/>
<path class="la" d="M80.00 49.00L427.00 85.00"/>
<path class="la" d="M80.00 201.00L427.00 165.00"/>
<path class="lf" d="M80.00 45.00L80.00 208.00"/>
<path class="lf" d="M427.00 80.00L427.00 177.00"/>
<text class="txs" x="48" y="29">A   32 mm</text>
<text class="txs" x="390" y="64">B   28 mm</text>
<text class="txs" x="173" y="231">Axial separation 80 mm</text>
<path class="lf dsh" d="M166.75 58.00L166.75 192.00"/>
<path class="lf dsh" d="M253.50 67.00L253.50 183.00"/>
<path class="lf dsh" d="M340.25 76.00L340.25 174.00"/>
<text class="txs" x="195" y="103">30 mm section</text>
```

```figure
type: layers
title: Evidence for an axial estimate
caption: Estimate the axial effect of a measured size difference and test whether one translation can explain two comparison diameters.
- One gauge | Locates one ideal section
- Two gauges | Test whether the shift changes with diameter
- Mating test | Adds evidence about actual contact
```

## Follow the gauge plane with a moving ruler

Draw two straight diameter profiles on tracing paper. Give them the same slope and offset the second upwards by fifty micrometres on diameter. Place a horizontal ruler across both at the target diameter. The intersections lie one millimetre apart along the axial coordinate of the M80. Now slide the ruler up and down while keeping it horizontal. The axial difference stays constant. A uniform size offset on equal slopes is equivalent to a translation of this ideal cone along its axis.

Draw a third profile with a different slope through the same intersection at the middle gauge. At that one diameter there is no displacement between the profiles. Move the ruler towards the large end and the separation appears in one direction. Move it towards the small end and the separation changes sign. Agreement at a single gauge plane therefore does not establish agreement of slope. The pair of separated gauge diameters supplies information that the single mating mark cannot.

Decide what is measured and what is inferred. In one experiment the inspector observes diameter at a nominated axial plane and calculates the location corresponding to another target diameter. In a second experiment a physical master contacts the part and an axial stand-off is measured. The first result depends on the assumed profile model. The second depends on the geometry and condition of the contact. They can reveal different aspects of the same assembly and need different labels in the record.

## A sign check before interpreting stand-off

At a fixed plane the comparison M80 measures 0.025 mm larger than the drawing. To find the same target diameter on that part, travel towards its smaller end. With the positive coordinate defined towards B, the predicted shift is positive half a millimetre. Reverse the coordinate convention and the reported sign reverses too. The two inspectors should still point to the same physical side of the nominated plane.

An assembly drawing may measure projection of the large end above a sleeve face. That dimension does not necessarily have the same positive direction as the part coordinate. Draw the two faces in assembly and put an arrow on the reported projection. A sign copied directly from the part calculation to an assembly report can predict the opposite mounting result even when the magnitude is correct.

If a reading suggests a larger shift than appears plausible, return to units. Fifty micrometres on diameter is 0.050 mm, while the nominal diameter rate is 0.050 mm per millimetre. Their quotient is one millimetre. Using the radius rate with a diameter deviation doubles the predicted shift. This particular mistake produces a tidy result that can survive an informal arithmetic check.

## Limit the inverse prediction to the evidence

An inverse estimate is most reliable within the range bracketed by actual measured sections, provided a straight and monotonic profile is a justified approximation. When the chosen diameter lies beyond the measured span, the calculation is an extrapolation. The part may terminate in a chamfer, relief or shoulder before the predicted diameter is reached. Distinguish the mathematical coordinate from a physically usable section.

A bowed or wavy profile raises a different difficulty. The target diameter can be reached at an unexpected axial position, and in a non-monotonic local region it may be reached more than once. Interpolating between just the end diameters hides that possibility. Take local readings that bracket the specific gauge diameter and record the tested orientation before claiming a unique section.

In the comparison sheets the observation is a diameter model with known slope. The task is deliberately reversible. Take one predicted plane, substitute it back into the comparison model and recover the prescribed diameter. If the round trip works but a physical assembly result still disagrees, investigate the contact hypothesis and datum transfer before changing the arithmetic.

One useful handover entry gives both the calculated gauge coordinate and the two measured planes that bracket it. Another records the direction in which the part enters the reference sleeve. These simple statements let the next inspector test the model without guessing whether a positive number means deeper engagement, greater projection or merely increasing distance from the drawing origin.


## Trial A · Trace a gauge diameter

The comparison cone has diameter 32.025 mm at A and loses 0.05000 mm on diameter per axial millimetre. Use its ideal straight model over the extended teaching span. For each prescribed gauge diameter find the axial coordinate on the comparison cone. Preserve the sign of the difference from the drawing plane. Predicted locations beyond the measured span require an explicit extrapolation note.

| Gauge diameter mm | Drawing plane mm | Comparison plane mm | Plane shift mm |
| --- | --- | --- | --- |
| 32.000 | 0.000 | 0.500 | 0.500 |
| 31.500 | 10.000 | 10.500 | 0.500 |
| 31.000 | 20.000 | 20.500 | 0.500 |
| 30.500 | 30.000 | 30.500 | 0.500 |
| 30.000 | 40.000 | 40.500 | 0.500 |
| 29.500 | 50.000 | 50.500 | 0.500 |
| 29.000 | 60.000 | 60.500 | 0.500 |
| 28.500 | 70.000 | 70.500 | 0.500 |
| 28.000 | 80.000 | 80.500 | 0.500 |


### Interpretation

The plane shift is 0.500 mm at the large gauge and 0.500 mm at the small gauge. The shifts agree because the two slopes agree. One translation explains every tabulated gauge diameter. These values locate mathematical sections. A mating surface can make contact at a high spot before the predicted plane reaches the comparison face. State that limitation when converting a size observation into an engagement estimate.

## Trial B · Trace a gauge diameter

The comparison cone has diameter 31.960 mm at A and loses 0.05000 mm on diameter per axial millimetre. Use its ideal straight model over the extended teaching span. For each prescribed gauge diameter find the axial coordinate on the comparison cone. Preserve the sign of the difference from the drawing plane. Predicted locations beyond the measured span require an explicit extrapolation note.

| Gauge diameter mm | Drawing plane mm | Comparison plane mm | Plane shift mm |
| --- | --- | --- | --- |
| 32.000 | 0.000 | -0.800 | -0.800 |
| 31.500 | 10.000 | 9.200 | -0.800 |
| 31.000 | 20.000 | 19.200 | -0.800 |
| 30.500 | 30.000 | 29.200 | -0.800 |
| 30.000 | 40.000 | 39.200 | -0.800 |
| 29.500 | 50.000 | 49.200 | -0.800 |
| 29.000 | 60.000 | 59.200 | -0.800 |
| 28.500 | 70.000 | 69.200 | -0.800 |
| 28.000 | 80.000 | 79.200 | -0.800 |


### Interpretation

The plane shift is -0.800 mm at the large gauge and -0.800 mm at the small gauge. The shifts agree because the two slopes agree. One translation explains every tabulated gauge diameter. These values locate mathematical sections. A mating surface can make contact at a high spot before the predicted plane reaches the comparison face. State that limitation when converting a size observation into an engagement estimate.

## Trial C · Trace a gauge diameter

The comparison cone has diameter 32.015 mm at A and loses 0.05050 mm on diameter per axial millimetre. Use its ideal straight model over the extended teaching span. For each prescribed gauge diameter find the axial coordinate on the comparison cone. Preserve the sign of the difference from the drawing plane. Predicted locations beyond the measured span require an explicit extrapolation note.

| Gauge diameter mm | Drawing plane mm | Comparison plane mm | Plane shift mm |
| --- | --- | --- | --- |
| 32.000 | 0.000 | 0.297 | 0.297 |
| 31.500 | 10.000 | 10.198 | 0.198 |
| 31.000 | 20.000 | 20.099 | 0.099 |
| 30.500 | 30.000 | 30.000 | 0.000 |
| 30.000 | 40.000 | 39.901 | -0.099 |
| 29.500 | 50.000 | 49.802 | -0.198 |
| 29.000 | 60.000 | 59.703 | -0.297 |
| 28.500 | 70.000 | 69.604 | -0.396 |
| 28.000 | 80.000 | 79.505 | -0.495 |


### Interpretation

The plane shift is 0.297 mm at the large gauge and -0.495 mm at the small gauge. The shifts differ because the rates differ. One translation can align a chosen gauge diameter but cannot align every diameter along the span. These values locate mathematical sections. A mating surface can make contact at a high spot before the predicted plane reaches the comparison face. State that limitation when converting a size observation into an engagement estimate.

## Exercise · Trace a gauge diameter

The comparison cone has diameter 32.035 mm at A and loses 0.04900 mm on diameter per axial millimetre. Use its ideal straight model over the extended teaching span. For each prescribed gauge diameter find the axial coordinate on the comparison cone. Preserve the sign of the difference from the drawing plane. Predicted locations beyond the measured span require an explicit extrapolation note.

| Gauge diameter mm | Drawing plane mm | Comparison plane mm | Plane shift mm |
| --- | --- | --- | --- |
| 32.000 | 0.000 | 0.714 | 0.714 |
| 31.500 | 10.000 | 10.918 | 0.918 |
| 31.000 | 20.000 | 21.122 | 1.122 |
| 30.500 | 30.000 | 31.327 | 1.327 |
| 30.000 | 40.000 | 41.531 | 1.531 |
| 29.500 | 50.000 | 51.735 | 1.735 |
| 29.000 | 60.000 | 61.939 | 1.939 |
| 28.500 | 70.000 | 72.143 | 2.143 |
| 28.000 | 80.000 | 82.347 | 2.347 |


### Worked answer

The plane shift is 0.714 mm at the large gauge and 2.347 mm at the small gauge. The shifts differ because the rates differ. One translation can align a chosen gauge diameter but cannot align every diameter along the span. These values locate mathematical sections. A mating surface can make contact at a high spot before the predicted plane reaches the comparison face. State that limitation when converting a size observation into an engagement estimate.
