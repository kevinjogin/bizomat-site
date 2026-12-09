---
book: inspecting-a-bolt-circle
chapterSlug: build-the-station-list
order: 2
title: "Build a station list you can check"
description: "Calculate signed coordinates from a radius, phase and station count, then find a quadrant or numbering error before inspection."
draft: false
---

One technician has written eight angles on a job card. Another has written eight pairs of coordinates. Both sheets describe the same drawing, yet the last hole on one sheet sits in the wrong quadrant. Before measuring a real plate, check the nominal sheet against a picture simple enough to draw from memory.

This is an illustration. On the Wattle Creek plate the diameter through the eight ideal centres is 100 mm. Half of this gives a radius of 50 mm. One full turn contains eight equal intervals. Dividing 360 degrees by eight gives 45 degrees per interval. Number the intervals from zero because the first hole lies on the reference ray before any step has been taken.

```figure
type: svg
title: Two phase settings on one pitch circle
alt: Two eight-station layouts alternate around one circle, with their first radii separated by 22.5 degrees.
caption: Rotating the entire list preserves the radius and spacing.
viewbox: 0 0 420 260
body:
<circle class="lf dsh" cx="144.00" cy="138.00" r="91"/>
<circle class="bxa" cx="144.00" cy="138.00" r="3"/>
<circle class="bxa" cx="235.00" cy="138.00" r="4"/>
<circle class="bxa" cx="208.35" cy="73.65" r="4"/>
<circle class="bxa" cx="144.00" cy="47.00" r="4"/>
<circle class="bxa" cx="79.65" cy="73.65" r="4"/>
<circle class="bxa" cx="53.00" cy="138.00" r="4"/>
<circle class="bxa" cx="79.65" cy="202.35" r="4"/>
<circle class="bxa" cx="144.00" cy="229.00" r="4"/>
<circle class="bxa" cx="208.35" cy="202.35" r="4"/>
<circle class="bx" cx="228.07" cy="103.18" r="5"/>
<circle class="bx" cx="178.82" cy="53.93" r="5"/>
<circle class="bx" cx="109.18" cy="53.93" r="5"/>
<circle class="bx" cx="59.93" cy="103.18" r="5"/>
<circle class="bx" cx="59.93" cy="172.82" r="5"/>
<circle class="bx" cx="109.18" cy="222.07" r="5"/>
<circle class="bx" cx="178.82" cy="222.07" r="5"/>
<circle class="bx" cx="228.07" cy="172.82" r="5"/>
<path class="la" d="M144.00 138.00L235.00 138.00"/>
<path class="lf" d="M144.00 138.00L228.07 103.18"/>
<text class="txs" x="275.0" y="85.0">Filled dots</text>
<text class="txs" x="275.0" y="105.0">Original list</text>
<text class="txs" x="275.0" y="160.0">Open circles</text>
<text class="txs" x="275.0" y="180.0">Rotated list</text>
```

## Build the list from absolute angles

For hole number i, measure the angle from the marked positive X ray as (i minus one) times 45 degrees. The coordinates are radius times cosine and radius times sine. Use the same angle for both components. In software that expects radians, multiply degrees by pi divided by 180 once at the interface. Writing the unit into the column header is more robust than expecting every user of the sheet to remember the calculator setting.

H2 is one eighth of a turn above the ray. Its two components are equal and positive, each about 35.355 mm. H4 has an equally large horizontal component to the left. Copying the magnitude without the sign mirrors H4 across the vertical axis and places it on H2. A list of radial distances can still appear perfect because squaring a coordinate removes its sign.

Build each target independently from the original radius and absolute angle. Adding a rounded step in X and Y around the circle can accumulate small discrepancies. Worse, a straight step from H1 to H2 is a chord with a particular direction. Repeating that same vector marches along a straight line. It is the *angle* that repeats in regular increments. The direction of the chord turns with the pattern.

## Use independent checks on the nominal sheet

The four cardinal positions on the unrotated plate should be easy to recognise. The X coordinate at the rightmost centre is positive fifty and the Y coordinate is zero. At the top these values exchange places. Across a diameter each coordinate changes sign. The opposite pairs have the same midpoint. Add their two X readings and their two Y readings separately and halve both sums. With the nominal origin at the pilot every answer should be zero to the displayed precision.

These checks catch different mistakes. Opposite pairs can agree even when every radius is wrong. All radii can agree even when the order is reversed. A correct set of points can be assigned to the wrong hole identifiers. Check one labelled point against an asymmetric physical reference. A regularly spaced bare ring offers several indistinguishable starting positions until the identifying feature breaks the symmetry.

Change the phase deliberately during spreadsheet qualification. Try an angle halfway between two standard stations. Now none of the holes sits on a cardinal axis and a copy error in a formula is less likely to hide behind a convenient zero. Then change the number of stations in a test copy. A sheet that assumes the fourth subsequent hole is always opposite should fail that deliberately odd-count trial rather than quietly label a near-opposite pair as a diameter.

## Enter values at the correct precision

Carry adequate precision between trigonometric steps and round for the report at the end. Compare two displayed values of 35.355 mm. Computing the radius back from those rounded components gives almost fifty, with a small rounding difference. That is expected. It is a different event from seeing a component of 35.535 mm, where a transposition has altered the target by eighteen hundredths of a millimetre.

The teaching drawing supplies an exact nominal radius for building the mathematical model. A produced plate, a measurement display and a decision rule each bring different limits to the result. Extra decimal places in a CSV export preserve intermediate work. They do not improve the accuracy of a measuring system. Label a printed sheet as nominal if its numbers come from the drawing and label an observation sheet as measured only when a reading exists.

One useful sign-off is to trace a point in reverse. Given the proposed coordinates, calculate the radius with a square root and locate the quadrant from the signs. A two-argument arctangent can recover the angular direction even when X is zero or negative. Ordinary inverse tangent of Y divided by X loses quadrant information. For H5 the physical direction is half a turn away from H1 although both points lie on the same horizontal line.

## Two nominal lists for a controlled change

Revision A places H1 on the engraved ray. A design exercise rotates the target through half a station while keeping the diameter, centre and number of holes unchanged. The two lists below describe different nominal requirements. They are never interchangeable as inspection targets.
| Hole | A angle in degrees | A X | A Y | Trial angle in degrees | Trial X | Trial Y |
| --- | --- | --- | --- | --- | --- | --- |
| H1 | 0 | 50.000 | 0.000 | 22.5 | 46.194 | 19.134 |
| H2 | 45 | 35.355 | 35.355 | 67.5 | 19.134 | 46.194 |
| H3 | 90 | 0.000 | 50.000 | 112.5 | -19.134 | 46.194 |
| H4 | 135 | -35.355 | 35.355 | 157.5 | -46.194 | 19.134 |
| H5 | 180 | -50.000 | 0.000 | 202.5 | -46.194 | -19.134 |
| H6 | 225 | -35.355 | -35.355 | 247.5 | -19.134 | -46.194 |
| H7 | 270 | 0.000 | -50.000 | 292.5 | 19.134 | -46.194 |
| H8 | 315 | 35.355 | -35.355 | 337.5 | 46.194 | -19.134 |

Find the station with the largest positive Y in the trial. Two stations tie because the vertical axis bisects their angular separation. Rounding the coordinates of the trial back onto cardinal axes would destroy the deliberate phase change. Instead, compare opposite midpoints in the trial to check a property that the design change preserves.

Now take H8 from the trial and reflect its Y coordinate through zero. The resulting pair agrees with H1 of the same trial. A duplicate coordinate pair is therefore an especially useful import diagnostic. Checking only that there are eight rows would miss it. Checking that there are eight distinct labelled positions drawn in the expected circular order catches both the duplicate and the corresponding empty station.

A setup file may deliberately sort centres by X for probing efficiency. Do not derive station numbers from its row order after sorting. Carry the original station identifier through the sort and rejoin measured readings by that identifier. Otherwise a perfectly measured point can be compared with the wrong nominal row, creating a fictitious position error of many millimetres.

```figure
type: layers
title: Nominal coordinates for the cardinal stations
caption: A positive half diameter is fifty millimetres on this part.
- H1 | X +50 mm and Y zero
- H3 | X zero and Y +50 mm
- H5 | X minus 50 mm and Y zero
- H7 | X zero and Y minus 50 mm
```

```figure
type: layers
title: Three checks on a station list
caption: Each check challenges a different possible transcription error.
- Radius | Square root of X squared plus Y squared
- Order | Follow labelled points anticlockwise
- Opposites | Each pair shares the pilot midpoint
```

## Read a coordinate export as a drawing change

A supplier sends a new file carrying eight X and Y values but no drawing revision. Seven points agree with revision A after sorting by station. H2 now has X 35.355 and Y minus 35.355. A reviewer suspects the design changed phase. Test that explanation before accepting it. A genuine uniform phase change would move every labelled station by the same angle, preserving its radius. Here only one record changed. The altered H2 coincides with H8 while leaving the intended H2 location vacant. This signature fits a sign or station assignment problem more closely than a new phase. Refer the file to its owner and keep it outside the approved nominal list until identified.

Another incoming file lists a circle of diameter 100 at X 35 and Y 20. Its coordinates are in a fixture frame whose origin is independent of the part pilot. Add 35 to each nominal X and 20 to each nominal Y to express the unrotated ring in that frame. An H5 fixture coordinate of minus 15 mm in X is entirely plausible even though the centre is on the positive side of the fixture origin. The circle extends fifty to either side of its own centre. A check that rejects every negative fixture coordinate would silently discard a valid point.

Now suppose a spreadsheet contains a cell called “start angle” and another called “rotation offset”. It is possible to represent exactly the same physical rotation in either of these cells. If both are set to the angle shown on the drawing, the list rotates twice. Write down the frame in which each term applies. A start angle belongs to the station layout in part coordinates. A fixture rotation transforms that complete part layout into its mounted orientation. A useful qualification example keeps one angle at zero and changes the other, then reverses their roles while holding the physical interpretation constant.

## What an angle error looks like at the rim

The distance between a point at radius R and its intended position after an angular error e is twice R times the sine of half the absolute error. At a radius of fifty millimetres and an angular error of one degree that distance is about 0.873 mm. A small-looking angular slip therefore becomes a readily measurable linear position discrepancy. The same angular error on a pattern half as large produces half the displacement.

Contrast a common one-degree phase error with an actual step of 46 degrees where 45 was required. In the first case every station is one degree ahead, including the first. In the second case H1 remains on the ray, H2 advances one extra degree and H8 advances seven extra degrees. The remaining gap back to H1 is no longer equal to the other seven. A closed loop drawn by joining the last point to the first still forms a polygon, so a visual impression of closure cannot validate equal spacing. Calculate the last interval explicitly.

Use an independently constructed chord as a second check on the angle list. At nominal radius fifty a 90 degree pair forms a right isosceles triangle. Its chord is fifty times the square root of two. On the unrotated plate H1 to H3 gives this result from the coordinate differences directly. The trial plate rotated about its centre gives the same length even though neither component of the displacement equals fifty. This makes a good fixture for checking software conversions between polar and rectangular data.

## Check a sheet after a change in units

A coordinate export can carry an explicit unit on the drawing and a different unit in the file header. Select one known nonzero length as a sentinel. On the original plate the distance from the pilot to H1 is fifty millimetres. Recompute this from the imported values before sending the list downstream. A unit error can preserve the circular shape, every sign, every angle and every opposite midpoint while scaling the entire arrangement. A visually perfect plot with automatically scaled axes is especially poor evidence of correct dimensions.

Check both coordinate axes with a second station. A mixed file that converts X correctly while leaving Y in another unit produces an ellipse. H1 can pass the sentinel test because its Y component is zero. H3 provides the complementary check on the Y axis, while H2 challenges the conversion of two nonzero components together. These three named points give a concise qualification set for a file transfer that previously lost unit information.

## Exercise and worked answer

The drawing owner issues a trial with six stations on an 80 mm pitch circle and a starting phase of 30 degrees anticlockwise from the marked ray. Compute H1 and H4 in part coordinates, identify the opposite station to H2, and describe a check that would catch a reversed rotation direction. Treat this as a separate trial, retaining the original eight-hole drawing for the Wattle Creek display.

The radius is forty and the angular step is sixty degrees. H1 is at 30 degrees, so its coordinates are approximately positive 34.641 mm and positive 20.000 mm. H4 lies three intervals later, at 210 degrees. Its components are minus 34.641 mm and minus 20.000 mm. Their midpoint is the part origin and their chord is 80 mm. H2 at 90 degrees lies at the top. Its opposite is H5 at 270 degrees at the bottom.

To challenge handedness, check the labelled sequence beginning at the marked H1 location. In the intended positive direction H2 goes to the upper cardinal position. With a negative interval while retaining the positive starting phase, H2 would instead be at minus 30 degrees, in the lower right quadrant. Both versions put all six centres on the right radius. Their radii and several pair distances agree, but only one places that labelled station in the required direction. Save this six-station trial with the spreadsheet qualification records under its own identifier.
