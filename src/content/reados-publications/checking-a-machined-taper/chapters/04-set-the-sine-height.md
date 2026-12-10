---
book: checking-a-machined-taper
chapterSlug: set-the-sine-height
order: 4
title: "Set the reference inclination"
description: "Calculate the height difference for an axis-supported mandrel and distinguish it from a generator-supported comparison."
draft: false
---

Two stacks are offered for a 100 mm sine bar. One is almost 2.5 mm high, the other almost 5 mm. Which is right depends on what the bar supports and which line on the mandrel the inspector wants to make horizontal.

This is an illustration. The Reed Bank fixture holds the mandrel axis parallel to the upper face of the sine bar. To make the descending upper generator horizontal, lift the end towards B and rotate the axis through the half-angle. An alternative fixture that rests one generator on the bar and compares the opposite generator has an included-angle relationship. Sketch the supported line and measured line before choosing an angle.

## Locate the hypotenuse

The calibrated roller centre distance is the hypotenuse of the setup triangle. The required support-level difference is that distance multiplied by the sine of the intended angle. Using tangent instead treats the roller centre distance as its own horizontal projection. On M80 the 100 mm axis-supported case needs about 2.4992 mm. Raising the wrong end gives almost twice the original surface slope in the comparison instead of removing it.

The [BIZOMAT sine bar calculator](/tools/?tool=sine-bar) accepts the roller spacing and angle and calculates their support height difference. It also estimates local angular sensitivity per micrometre of height error. Its [guide](/tools/sine-bar/) gives the input definitions. It cannot identify the geometry of a fixture from the number typed into the angle field.

## Interpret the traverse

Once the reference inclination is set, observe a signed height change along one generator using a validated stationary comparison. A flat trace means that the measured line is parallel to the traverse within this method's ability to resolve a change. An entirely oversized cone of nominal slope may give the same trace as a correctly sized one. A gauge-plane diameter therefore still needs independent size evidence.

Record both support levels. A low support 5.000 mm above a common base and a high support 7.500 mm above it give a difference of only 2.500 mm. Entering the entire high stack changes the model. Also distinguish roller spacing from indicator travel. The former sets reference inclination. The latter translates residual slope into an observed height change.

If the trace changes unexpectedly, perturb one support by a small known amount in the teaching setup and predict the sign of response. Return to the original condition and check whether the response repeats. This challenges the sign convention and sensitivity. A stable absolute fixture wedge can survive that test, so obtain an independent reference before assigning the remaining discrepancy to the workpiece.

```figure
type: svg
title: Difference between the two support levels
caption: In the axis-supported fixture the axis follows the line between the two roller centres. Drawing is schematic.
alt: Two equal rollers on different support levels with a line joining their centres.
viewbox: 0 0 530 240
body:
<path class="lf" d="M45.00 195.00L465.00 195.00"/>
<circle class="bx" cx="95.00" cy="176.00" r="19.00"/>
<circle class="bx" cx="389.00" cy="110.00" r="19.00"/>
<path class="la" d="M95.00 176.00L389.00 110.00"/>
<path class="lf dsh" d="M95.00 176.00L389.00 176.00"/>
<path class="la" d="M360.00 129.00L422.00 129.00"/>
<path class="la" d="M360.00 129.00L360.00 195.00"/>
<path class="la" d="M422.00 129.00L422.00 195.00"/>
<text class="txs" x="125" y="113">Calibrated roller spacing</text>
<text class="txs" x="430" y="165">Stack</text>
```

```figure
type: layers
title: Select a physical reference
caption: Calculate the height difference for an axis-supported mandrel and distinguish it from a generator-supported comparison.
- Axis supported | Use the half-angle to level a generator
- Lower generator supported | Opposing generators differ by the included angle
- Stack | Roller spacing multiplied by the sine of the target angle
```

## Sketch the support before selecting an angle

A sine bar supplies one geometrical relationship. The calibrated distance runs between the centres of its rollers. The height difference is vertical. These are the hypotenuse and one side of a right triangle. The bar itself cannot tell which line on the mandrel is parallel to its reference face. That information comes from the fixture. Begin by drawing the plate, the two support levels, the line between rollers and the part axis. Draw the generator that will be traversed last.

In one arrangement a fixture locates the mandrel by its axis. To level the upper generator the axis needs an inclination equal in magnitude to the mandrel half-angle. Select the direction that makes the two opposite slopes cancel. In a different geometric arrangement the lower generator follows the reference. Upper and lower generators differ by the full included angle. Choosing the same magnitude as before would leave a systematic rise on the upper surface. A real support contacting a conical body along two lines may introduce an additional fixture geometry. The two ideal drawings do not describe every possible V-block.

The ideal M80 half-angle gives just under two and a half millimetres of support difference on a hundred millimetre bar. The included angle gives just under five millimetres. These numbers are close enough to familiar round heights to tempt an inspector to choose the nearest plausible stack without checking the geometry. A sketch bearing the support definition is more valuable than another decimal place on a stack list.

## Use the observed direction as an independent test

A level traverse is expected to have the same height at its two prescribed endpoints in the ideal model. Imagine raising the support under the already high end. If the traverse gets steeper, the adjustment reinforced the original slope. Establish which support was raised, which end of the part is A and which direction the probe traversed. An entry saying adjust up can reverse meaning when a fixture is mounted on the opposite side of the bench.

A residual rise divided by the horizontal span gives the tangent of a small residual inclination for a straight trace. Use the correct projected span. For a shallow angle the tangent and the angle expressed in radians are numerically close. The approximation does not make a reading in millimetres into degrees. If the trace changes sign or bows in the middle, one endpoint slope is also an inadequate description of the measured surface.

To separate an overall slope from local form, retain intermediate readings during the traverse. If both ends read equally but the middle is high, changing the bar inclination to flatten the first half will tilt the second half the other way. The best next test may be repeating the middle station after independently checking the supports. A tilt adjustment alone cannot remove curvature from a rigid part.

## Trace plausible errors through the setup

A thin contaminant under one support changes the height difference. Equal contamination under both supports produces a different ideal effect, lifting both ends together. Unequal contact, rocking or deformation may invalidate either simple model. Record what was cleaned or reseated and which observations were repeated afterward. A height calculation cannot certify the physical contact state.

The comparison tables show the exact inverse-sine calculation for deliberately small changes in support difference. Compare the sensitivity of a longer bar with a shorter one while the same target inclination is maintained. A given micrometre change in height usually produces a smaller angular change on the longer span. That observation does not automatically make the larger setup better. The part and its fixture must still be supported as the method intends and the actual roller distance must be known.

When writing the inspection report, distinguish a calculated stack, a measured support difference and an observed level trace. They can all be expressed with impressive numerical precision and still refer to three different things. A reviewer should be able to find the angle convention, the particular support geometry and at least one observation that tests the assembled setup.

For a final sign check set the target angle to zero on the paper model. Equal roller heights must then give zero inclination. A formula that still asks for a full roller spacing of height has interchanged sine and cosine or exchanged the reference angle with its complement.


## Trial A · Compare support height settings

The calibrated roller centre distance is 100 mm. The target inclination is the half-angle of the axis relative to a generator. The teaching fixture references that specific pair of lines. Calculate the required support difference. Then predict how several small errors in that difference alter the resulting inclination. The table uses arcseconds for the small angular departure.

| Height error µm | Actual height mm | Resulting angle degrees | Error arcseconds |
| --- | --- | --- | --- |
| -10 | 2.489219 | 1.426365 | -20.633 |
| -5 | 2.494219 | 1.429231 | -10.316 |
| -2 | 2.497219 | 1.430950 | -4.127 |
| -1 | 2.498219 | 1.431523 | -2.063 |
| 0 | 2.499219 | 1.432096 | 0.000 |
| 1 | 2.500219 | 1.432669 | 2.063 |
| 2 | 2.501219 | 1.433242 | 4.127 |
| 5 | 2.504219 | 1.434962 | 10.316 |
| 10 | 2.509219 | 1.437828 | 20.633 |


### Interpretation

The required height is 2.499219 mm from roller spacing multiplied by the sine of 1.432096 degrees. A taller stack increases the magnitude of the tilt in this configuration. The entry for one micrometre is a sensitivity to the height difference only. It excludes roller spacing uncertainty, support geometry and the question of which physical line follows the reference. A plausible stack number is insufficient evidence that the correct surface will be level.

## Trial B · Compare support height settings

The calibrated roller centre distance is 150 mm. The target inclination is the included angle between opposing generators. The teaching fixture references that specific pair of lines. Calculate the required support difference. Then predict how several small errors in that difference alter the resulting inclination. The table uses arcseconds for the small angular departure.

| Height error µm | Actual height mm | Resulting angle degrees | Error arcseconds |
| --- | --- | --- | --- |
| -10 | 7.485315 | 2.860368 | -13.768 |
| -5 | 7.490315 | 2.862280 | -6.884 |
| -2 | 7.493315 | 2.863427 | -2.754 |
| -1 | 7.494315 | 2.863810 | -1.377 |
| 0 | 7.495315 | 2.864192 | 0.000 |
| 1 | 7.496315 | 2.864575 | 1.377 |
| 2 | 7.497315 | 2.864957 | 2.754 |
| 5 | 7.500315 | 2.866105 | 6.884 |
| 10 | 7.505315 | 2.868017 | 13.768 |


### Interpretation

The required height is 7.495315 mm from roller spacing multiplied by the sine of 2.864192 degrees. A taller stack increases the magnitude of the tilt in this configuration. The entry for one micrometre is a sensitivity to the height difference only. It excludes roller spacing uncertainty, support geometry and the question of which physical line follows the reference. A plausible stack number is insufficient evidence that the correct surface will be level.

## Trial C · Compare support height settings

The calibrated roller centre distance is 200 mm. The target inclination is the half-angle of the axis relative to a generator. The teaching fixture references that specific pair of lines. Calculate the required support difference. Then predict how several small errors in that difference alter the resulting inclination. The table uses arcseconds for the small angular departure.

| Height error µm | Actual height mm | Resulting angle degrees | Error arcseconds |
| --- | --- | --- | --- |
| -10 | 4.988438 | 1.429231 | -10.316 |
| -5 | 4.993438 | 1.430663 | -5.158 |
| -2 | 4.996438 | 1.431523 | -2.063 |
| -1 | 4.997438 | 1.431810 | -1.032 |
| 0 | 4.998438 | 1.432096 | 0.000 |
| 1 | 4.999438 | 1.432383 | 1.032 |
| 2 | 5.000438 | 1.432669 | 2.063 |
| 5 | 5.003438 | 1.433529 | 5.158 |
| 10 | 5.008438 | 1.434962 | 10.316 |


### Interpretation

The required height is 4.998438 mm from roller spacing multiplied by the sine of 1.432096 degrees. A taller stack increases the magnitude of the tilt in this configuration. The entry for one micrometre is a sensitivity to the height difference only. It excludes roller spacing uncertainty, support geometry and the question of which physical line follows the reference. A plausible stack number is insufficient evidence that the correct surface will be level.

## Exercise · Compare support height settings

The calibrated roller centre distance is 125 mm. The target inclination is the included angle between opposing generators. The teaching fixture references that specific pair of lines. Calculate the required support difference. Then predict how several small errors in that difference alter the resulting inclination. The table uses arcseconds for the small angular departure.

| Height error µm | Actual height mm | Resulting angle degrees | Error arcseconds |
| --- | --- | --- | --- |
| -10 | 6.236096 | 2.859603 | -16.522 |
| -5 | 6.241096 | 2.861898 | -8.261 |
| -2 | 6.244096 | 2.863274 | -3.304 |
| -1 | 6.245096 | 2.863733 | -1.652 |
| 0 | 6.246096 | 2.864192 | 0.000 |
| 1 | 6.247096 | 2.864651 | 1.652 |
| 2 | 6.248096 | 2.865110 | 3.304 |
| 5 | 6.251096 | 2.866487 | 8.261 |
| 10 | 6.256096 | 2.868782 | 16.522 |


### Worked answer

The required height is 6.246096 mm from roller spacing multiplied by the sine of 2.864192 degrees. A taller stack increases the magnitude of the tilt in this configuration. The entry for one micrometre is a sensitivity to the height difference only. It excludes roller spacing uncertainty, support geometry and the question of which physical line follows the reference. A plausible stack number is insufficient evidence that the correct surface will be level.
