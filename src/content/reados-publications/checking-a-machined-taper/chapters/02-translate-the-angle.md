---
book: checking-a-machined-taper
chapterSlug: translate-the-angle
order: 2
title: "Translate the ratio into an angle"
description: "Derive radial slope, diametral taper, half-angle and included angle from one clearly defined axial section."
draft: false
---

A drawing note reads one in twenty. One reader draws a one-millimetre diameter change over twenty along the axis. Another draws a one-millimetre radial rise over twenty. Both triangles are mathematically respectable. Only one describes M80.

This is an illustration. The training drawing defines its taper on diameter. The positive drop of four millimetres divided by the 80 mm axial separation gives 0.050 mm per millimetre. The radial slope is half that value, or 0.025. Taking the inverse tangent of the radial slope gives a half-angle of approximately 1.4321 degrees. Doubling that angle gives the included angle of approximately 2.8642 degrees.

## Draw the triangle that belongs to the quantity

Start with the line from one side of the large diameter to the same side of the small diameter. Its axial projection is 80 mm. Its radial change is 2 mm. These are the adjacent and opposite sides for the half-angle, respectively. The sloping length on the surface is a hypotenuse. Substituting a tape measurement along the generator for the axial dimension changes the triangle. A steep synthetic example makes that mistake easier to see than the shallow M80 example.

The [BIZOMAT taper geometry calculator](/tools/?tool=taper-geometry) accepts the large diameter, small diameter and axial length. It returns the diametral ratio and both angles. Its [guide](/tools/taper-geometry/) defines the inputs. The result is an ideal straight cone through the two entered sections. The calculator has no measurement from the middle, no information about the mounting and no basis for identifying a standard mating interface.

## Reverse the calculation

Given a proposed half-angle, reconstruct the small diameter by subtracting twice the axial length times the tangent of that angle from the large diameter. If the included angle is mislabelled as the half-angle, the predicted small end is close to 24 mm rather than the drawing's 28 mm. This reverse test challenges the physical interpretation as well as the arithmetic.

Sorting the two measured diameters numerically can hide a labelling error. Preserve A and B in their observed order first and check their expected direction. Then pass the larger and smaller values to the calculator. A signed derivative is useful when predicting sizes along the positive axis. A positive taper magnitude is convenient when comparing ratio conventions. A well-designed record keeps the sign where it matters without requiring anyone to infer it from the order of a pair of unsigned numbers.

```figure
type: svg
title: One edge of the axial section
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
<path class="lf dsh" d="M80.00 49.00L427.00 49.00"/>
<path class="lf" d="M427.00 49.00L427.00 85.00"/>
<text class="txs" x="162" y="41">2 mm radial change</text>
```

```figure
type: layers
title: Three descriptions of the same cone
caption: Derive radial slope, diametral taper, half-angle and included angle from one clearly defined axial section.
- Full diameter | Falls 4 mm over the span
- One radius | Falls 2 mm over the span
- Included angle | Twice the generator half-angle
```

## A drawing review at two scales

Try describing M80 on a sheet of squared paper using one square per millimetre in both directions. The top edge descends only two squares in a run of eighty. Now draw the same axial section with the radial direction magnified ten times. Its apparently steep angle makes the generator easier to see, but an angle measured with a protractor on this second sketch would be wrong. Write dimensions on the sketch and calculate from them. A diagram may communicate topology accurately while deliberately distorting scale.

The same issue arises in a plotted inspection report. A profile plotted with a micrometre vertical axis and a millimetre horizontal axis can appear to have a steep incline. The visual angle depends on plotting scale, page width and screen zoom. The diametral rate calculated from labelled coordinates is independent of all three. Give the rate or angle explicitly next to a plot intended to support a setup decision.

A designer writes one in twenty on a note. Before converting it, complete the sentence. If the intended meaning is one millimetre change in full diameter over twenty millimetres of axial travel, the M80 model agrees. If the writer meant one millimetre of radial motion over the same axial travel, the full diameter change would be twice as large. Ask for the feature definition when an inherited note does not settle this distinction. A standard name or a familiar-looking number is no substitute for the actual drawing requirement.

## Distinguish a programmed motion from a feature dimension

A control, drawing or spreadsheet may express the same cross-slide movement using a radial coordinate or a diametral coordinate. Imagine two displays observing an ideal transverse slide displacement of two millimetres. A radial display changes by two, while a display scaled to diameter changes by four. A number copied without its convention can make a correct geometric calculation unusable at the next desk. For this stationary paper exercise, keep all commanded movements off the inspection sheet and draw the physical triangle first.

A second ambiguity is the direction of the angle reference. The half-angle is measured from the axis to the generator in this book. The complementary angle measured from a plane normal to that axis is close to ninety degrees on the M80. Both angles can faithfully describe the same line. A worksheet field called simply angle cannot tell a colleague which one belongs in a sine-bar calculation. Give the two named lines in the field description, with a small section view if the setup can be inverted.

## Test a conversion without repeating the original arithmetic

Predict a diameter at a plane not used in the initial calculation. Using the M80 half-angle, a forward movement of thirty millimetres causes a radial change of three quarters of a millimetre. The full diameter therefore falls by one and a half millimetres, giving 30.500 mm at that section. Work backward from the smaller end as a second check. Travelling fifty millimetres towards A increases diameter by two and a half millimetres from 28.000, giving the same value.

This cross-check can find a missing factor of two when the wrong half-angle was entered. It cannot establish that the manufactured surface follows the calculated straight line. A measured middle diameter may disagree even when both forward and backward calculations are faultless. Preserve that disagreement as evidence. Do not tune the nominal angle separately at each observation merely to make the calculation pass.

A parallel cylinder supplies a useful limiting case. Allow the two endpoint diameters to approach one another while keeping the axial distance fixed. The half-angle should approach zero. The diameter change per unit length also approaches zero, while the axial distance required for a unit diameter change grows without bound. Software that prints a zero denominator or reports a steep cone in that situation has probably inverted the ratio. A zero axial separation, in contrast, supplies no finite measurement span from which to estimate a rate.


## Trial A · Translate a section drawing

On this comparison sketch the diameter at A is 32 mm. At an axial distance of 80 mm the diameter is 28 mm. Construct intermediate sections at eighths of the length. Compare the full diameter change with the movement of one straight generator relative to the axis. Decide which pair of lengths belongs in a tangent calculation for a single side.

| Axial distance mm | Diameter mm | Radius mm | Diameter change mm | Radial change mm |
| --- | --- | --- | --- | --- |
| 0.000 | 32.000 | 16.000 | 0.000 | 0.000 |
| 10.000 | 31.500 | 15.750 | 0.500 | 0.250 |
| 20.000 | 31.000 | 15.500 | 1.000 | 0.500 |
| 30.000 | 30.500 | 15.250 | 1.500 | 0.750 |
| 40.000 | 30.000 | 15.000 | 2.000 | 1.000 |
| 50.000 | 29.500 | 14.750 | 2.500 | 1.250 |
| 60.000 | 29.000 | 14.500 | 3.000 | 1.500 |
| 70.000 | 28.500 | 14.250 | 3.500 | 1.750 |
| 80.000 | 28.000 | 14.000 | 4.000 | 2.000 |


### Interpretation

The diameter changes by 0.050000 mm per axial millimetre. The half-angle is arctan of 0.025000, giving 1.43210 degrees. Doubling this angle gives 2.86419 degrees included. Taking arctan of the diametral rate instead gives 2.86241 degrees. The two expressions only look interchangeable on a sufficiently shallow drawing. Reverse the conversion by doubling the tangent of the half-angle before predicting the diameter drop.

## Trial B · Translate a section drawing

On this comparison sketch the diameter at A is 40 mm. At an axial distance of 60 mm the diameter is 37 mm. Construct intermediate sections at eighths of the length. Compare the full diameter change with the movement of one straight generator relative to the axis. Decide which pair of lengths belongs in a tangent calculation for a single side.

| Axial distance mm | Diameter mm | Radius mm | Diameter change mm | Radial change mm |
| --- | --- | --- | --- | --- |
| 0.000 | 40.000 | 20.000 | 0.000 | 0.000 |
| 7.500 | 39.625 | 19.812 | 0.375 | 0.188 |
| 15.000 | 39.250 | 19.625 | 0.750 | 0.375 |
| 22.500 | 38.875 | 19.438 | 1.125 | 0.562 |
| 30.000 | 38.500 | 19.250 | 1.500 | 0.750 |
| 37.500 | 38.125 | 19.062 | 1.875 | 0.938 |
| 45.000 | 37.750 | 18.875 | 2.250 | 1.125 |
| 52.500 | 37.375 | 18.688 | 2.625 | 1.312 |
| 60.000 | 37.000 | 18.500 | 3.000 | 1.500 |


### Interpretation

The diameter changes by 0.050000 mm per axial millimetre. The half-angle is arctan of 0.025000, giving 1.43210 degrees. Doubling this angle gives 2.86419 degrees included. Taking arctan of the diametral rate instead gives 2.86241 degrees. The two expressions only look interchangeable on a sufficiently shallow drawing. Reverse the conversion by doubling the tangent of the half-angle before predicting the diameter drop.

## Trial C · Translate a section drawing

On this comparison sketch the diameter at A is 28 mm. At an axial distance of 45 mm the diameter is 25 mm. Construct intermediate sections at eighths of the length. Compare the full diameter change with the movement of one straight generator relative to the axis. Decide which pair of lengths belongs in a tangent calculation for a single side.

| Axial distance mm | Diameter mm | Radius mm | Diameter change mm | Radial change mm |
| --- | --- | --- | --- | --- |
| 0.000 | 28.000 | 14.000 | 0.000 | 0.000 |
| 5.625 | 27.625 | 13.812 | 0.375 | 0.188 |
| 11.250 | 27.250 | 13.625 | 0.750 | 0.375 |
| 16.875 | 26.875 | 13.438 | 1.125 | 0.562 |
| 22.500 | 26.500 | 13.250 | 1.500 | 0.750 |
| 28.125 | 26.125 | 13.062 | 1.875 | 0.938 |
| 33.750 | 25.750 | 12.875 | 2.250 | 1.125 |
| 39.375 | 25.375 | 12.688 | 2.625 | 1.312 |
| 45.000 | 25.000 | 12.500 | 3.000 | 1.500 |


### Interpretation

The diameter changes by 0.066667 mm per axial millimetre. The half-angle is arctan of 0.033333, giving 1.90915 degrees. Doubling this angle gives 3.81830 degrees included. Taking arctan of the diametral rate instead gives 3.81407 degrees. The two expressions only look interchangeable on a sufficiently shallow drawing. Reverse the conversion by doubling the tangent of the half-angle before predicting the diameter drop.

## Exercise · Translate a section drawing

On this comparison sketch the diameter at A is 24 mm. At an axial distance of 60 mm the diameter is 18 mm. Construct intermediate sections at eighths of the length. Compare the full diameter change with the movement of one straight generator relative to the axis. Decide which pair of lengths belongs in a tangent calculation for a single side.

| Axial distance mm | Diameter mm | Radius mm | Diameter change mm | Radial change mm |
| --- | --- | --- | --- | --- |
| 0.000 | 24.000 | 12.000 | 0.000 | 0.000 |
| 7.500 | 23.250 | 11.625 | 0.750 | 0.375 |
| 15.000 | 22.500 | 11.250 | 1.500 | 0.750 |
| 22.500 | 21.750 | 10.875 | 2.250 | 1.125 |
| 30.000 | 21.000 | 10.500 | 3.000 | 1.500 |
| 37.500 | 20.250 | 10.125 | 3.750 | 1.875 |
| 45.000 | 19.500 | 9.750 | 4.500 | 2.250 |
| 52.500 | 18.750 | 9.375 | 5.250 | 2.625 |
| 60.000 | 18.000 | 9.000 | 6.000 | 3.000 |


### Worked answer

The diameter changes by 0.100000 mm per axial millimetre. The half-angle is arctan of 0.050000, giving 2.86241 degrees. Doubling this angle gives 5.72481 degrees included. Taking arctan of the diametral rate instead gives 5.71059 degrees. The two expressions only look interchangeable on a sufficiently shallow drawing. Reverse the conversion by doubling the tangent of the half-angle before predicting the diameter drop.
