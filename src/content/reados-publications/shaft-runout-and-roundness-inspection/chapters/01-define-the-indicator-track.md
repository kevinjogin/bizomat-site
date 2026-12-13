---
book: shaft-runout-and-roundness-inspection
chapterSlug: define-the-indicator-track
order: 1
title: "Define the indicator track"
description: "Record a datum, track and angular origin before interpreting a revolution of an inspection shaft."
draft: false
---

A training shaft arrives with two strips of paper around its journal. One says 32 micrometres and the other says 33. The instructor asks where the high point was. Neither strip answers. The numbers describe movement over a turn, but all the information about position has gone.

This is an illustration. The dimensions, readings and comparison limits belong to the exercises. They describe a supervised inspection record. Actual work requires an approved measuring arrangement and the datum specified on the drawing.

```figure
type: svg
title: Eight physical marks on one track
caption: Read clockwise from the rightmost mark in this end view.
alt: Circular section marked every forty five degrees with the origin to the right.
viewbox: 0 0 500 240
body:
<circle class="la" cx="250" cy="120" r="83"/>
<path class="lf" d="M320.0 120.0 L338.0 120.0"/>
<text class="txs" x="349.0" y="124.0">0°</text>
<path class="lf" d="M299.49747468305833 169.49747468305833 L312.2253967444162 182.22539674441617"/>
<text class="txs" x="316.78174593052023" y="196.8319984622144">45°</text>
<path class="lf" d="M250.0 190.0 L250.0 208.0"/>
<text class="txs" x="239.0" y="227.0">90°</text>
<path class="lf" d="M200.50252531694167 169.49747468305833 L187.77460325558383 182.22539674441617"/>
<text class="txs" x="161.21825406947977" y="196.83199846221441">135°</text>
<path class="lf" d="M180.0 120.00000000000001 L162.0 120.00000000000001"/>
<text class="txs" x="129.0" y="124.00000000000001">180°</text>
<path class="lf" d="M200.50252531694167 70.50252531694167 L187.7746032555838 57.77460325558383"/>
<text class="txs" x="161.21825406947977" y="51.168001537785614">225°</text>
<path class="lf" d="M250.0 50.0 L249.99999999999997 32.0"/>
<text class="txs" x="238.99999999999997" y="21.0">270°</text>
<path class="lf" d="M299.49747468305833 70.50252531694167 L312.2253967444162 57.774603255583806"/>
<text class="txs" x="316.7817459305202" y="51.168001537785585">315°</text>
```

## Put a track on the sketch

Draw the reference axis through the inspection arrangement. Mark the cylindrical band at which a radial reading will be taken. Give the band an axial position measured from a named shoulder. A second band a few millimetres away can have different behaviour. Put a separate identifier beside any contact on the end face. That contact measures axial movement at a stated radius.

Look from the named end and choose a physical witness for zero degrees. In this book the witness starts at the right and angular positions increase clockwise in that view. Record whether positive readings mean movement towards or away from the indicator. The convention must remain fixed across a comparison.

## Preserve both ends of a turn

The original sheet has marks at intervals of 45 degrees. Eight distinct positions fill a turn. A final return to the zero mark is a useful ninth observation when available. It tests closure and should be recorded separately. Counting that ninth value in an angular mean gives the starting direction twice the weight of the others.

On the first pass the signed readings are minus eight, three, sixteen, twenty two, twelve, one, minus five and minus ten micrometres. Copy those values beside their marks before reducing the range. The highest sampled point lies at 135 degrees. On a sheet read from the other end, that same physical witness can acquire a different angular label.

## Challenge the indexing

The practice sheets below use a simpler reference wave of fourteen times the cosine of the physical angle. They include a final return observation. The expected column assumes the nominal travel is the physical angle. Pair error compares the raw reading with that expectation. The corrected column removes only an independently known zero shift.

A comparison using a different kind of registration appears in [Give each reading an address](/reados/publications/inspecting-precision-bores/give-each-reading-an-address/). A bore diameter repeats after a half turn. A single marked point on the journal needs a full revolution.

```figure
type: layers
title: From reference axis to angular witness
caption: Record a datum, track and angular origin before interpreting a revolution of an inspection shaft.
- Locate | Reference axis
- Establish | Contact track
- Check | Angular witness
```

```figure
type: svg
title: Marked track
caption: Reading µm against travel deg in the marked track worksheet. Lines connect simulated observations.
alt: The plotted values range from -14.00000 to 14.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Reading µm</text>
<text class="txs" x="3" y="70">17.3600</text>
<text class="txs" x="3" y="178">-17.3600</text>
<text class="txs" x="82" y="193">0.000</text>
<text class="txs" x="388" y="193">360.000</text>
<text class="txs" x="172" y="220">Travel deg</text>
<path class="la" d="M90.00 77.45 L104.58 78.94 L119.17 83.29 L133.75 90.21 L148.33 99.23 L162.92 109.73 L177.50 121.00 L192.08 132.27 L206.67 142.77 L221.25 151.79 L235.83 158.71 L250.42 163.06 L265.00 164.55 L279.58 163.06 L294.17 158.71 L308.75 151.79 L323.33 142.77 L337.92 132.27 L352.50 121.00 L367.08 109.73 L381.67 99.23 L396.25 90.21 L410.83 83.29 L425.42 78.94 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="77.45" r="3"/>
<circle class="bxa" cx="104.58" cy="78.94" r="3"/>
<circle class="bxa" cx="119.17" cy="83.29" r="3"/>
<circle class="bxa" cx="133.75" cy="90.21" r="3"/>
<circle class="bxa" cx="148.33" cy="99.23" r="3"/>
<circle class="bxa" cx="162.92" cy="109.73" r="3"/>
<circle class="bxa" cx="177.50" cy="121.00" r="3"/>
<circle class="bxa" cx="192.08" cy="132.27" r="3"/>
<circle class="bxa" cx="206.67" cy="142.77" r="3"/>
<circle class="bxa" cx="221.25" cy="151.79" r="3"/>
<circle class="bxa" cx="235.83" cy="158.71" r="3"/>
<circle class="bxa" cx="250.42" cy="163.06" r="3"/>
<circle class="bxa" cx="265.00" cy="164.55" r="3"/>
<circle class="bxa" cx="279.58" cy="163.06" r="3"/>
<circle class="bxa" cx="294.17" cy="158.71" r="3"/>
<circle class="bxa" cx="308.75" cy="151.79" r="3"/>
<circle class="bxa" cx="323.33" cy="142.77" r="3"/>
<circle class="bxa" cx="337.92" cy="132.27" r="3"/>
<circle class="bxa" cx="352.50" cy="121.00" r="3"/>
<circle class="bxa" cx="367.08" cy="109.73" r="3"/>
<circle class="bxa" cx="381.67" cy="99.23" r="3"/>
<circle class="bxa" cx="396.25" cy="90.21" r="3"/>
<circle class="bxa" cx="410.83" cy="83.29" r="3"/>
<circle class="bxa" cx="425.42" cy="78.94" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Record A · Marked track

Locate the high and low readings. Why should the final row stay separate from the first?

| Travel deg | Mark deg | Zero µm | Reading µm | Corrected µm | Expected µm | Pair error µm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 14 | 14 | 14 | 0 |
| 15 | 15 | 0 | 13.522962 | 13.522962 | 13.522962 | 0 |
| 30 | 30 | 0 | 12.124356 | 12.124356 | 12.124356 | 0 |
| 45 | 45 | 0 | 9.899495 | 9.899495 | 9.899495 | 0 |
| 60 | 60 | 0 | 7 | 7 | 7 | 0 |
| 75 | 75 | 0 | 3.623467 | 3.623467 | 3.623467 | 0 |
| 90 | 90 | 0 | 0 | 0 | 0 | 0 |
| 105 | 105 | 0 | -3.623467 | -3.623467 | -3.623467 | 0 |
| 120 | 120 | 0 | -7 | -7 | -7 | 0 |
| 135 | 135 | 0 | -9.899495 | -9.899495 | -9.899495 | 0 |
| 150 | 150 | 0 | -12.124356 | -12.124356 | -12.124356 | 0 |
| 165 | 165 | 0 | -13.522962 | -13.522962 | -13.522962 | 0 |
| 180 | 180 | 0 | -14 | -14 | -14 | 0 |
| 195 | 195 | 0 | -13.522962 | -13.522962 | -13.522962 | 0 |
| 210 | 210 | 0 | -12.124356 | -12.124356 | -12.124356 | 0 |
| 225 | 225 | 0 | -9.899495 | -9.899495 | -9.899495 | 0 |
| 240 | 240 | 0 | -7 | -7 | -7 | 0 |
| 255 | 255 | 0 | -3.623467 | -3.623467 | -3.623467 | 0 |
| 270 | 270 | 0 | 0 | 0 | 0 | 0 |
| 285 | 285 | 0 | 3.623467 | 3.623467 | 3.623467 | 0 |
| 300 | 300 | 0 | 7 | 7 | 7 | 0 |
| 315 | 315 | 0 | 9.899495 | 9.899495 | 9.899495 | 0 |
| 330 | 330 | 0 | 12.124356 | 12.124356 | 12.124356 | 0 |
| 345 | 345 | 0 | 13.522962 | 13.522962 | 13.522962 | 0 |
| 360 | 0 | 0 | 14 | 14 | 14 | 0 |


### Interpretation

The high is fourteen at the starting mark and the low minus fourteen halfway around. The last reading returns to the first mark. Retain it as a closure check and avoid counting that direction twice.

## Record B · Reverse order

A reversed sweep appears to agree perfectly even before remapping. Why is this an unsuitable test of the labels?

| Travel deg | Mark deg | Zero µm | Reading µm | Corrected µm | Expected µm | Pair error µm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 14 | 14 | 14 | 0 |
| 15 | 345 | 0 | 13.522962 | 13.522962 | 13.522962 | 0 |
| 30 | 330 | 0 | 12.124356 | 12.124356 | 12.124356 | 0 |
| 45 | 315 | 0 | 9.899495 | 9.899495 | 9.899495 | 0 |
| 60 | 300 | 0 | 7 | 7 | 7 | 0 |
| 75 | 285 | 0 | 3.623467 | 3.623467 | 3.623467 | 0 |
| 90 | 270 | 0 | 0 | 0 | 0 | 0 |
| 105 | 255 | 0 | -3.623467 | -3.623467 | -3.623467 | 0 |
| 120 | 240 | 0 | -7 | -7 | -7 | 0 |
| 135 | 225 | 0 | -9.899495 | -9.899495 | -9.899495 | 0 |
| 150 | 210 | 0 | -12.124356 | -12.124356 | -12.124356 | 0 |
| 165 | 195 | 0 | -13.522962 | -13.522962 | -13.522962 | 0 |
| 180 | 180 | 0 | -14 | -14 | -14 | 0 |
| 195 | 165 | 0 | -13.522962 | -13.522962 | -13.522962 | 0 |
| 210 | 150 | 0 | -12.124356 | -12.124356 | -12.124356 | 0 |
| 225 | 135 | 0 | -9.899495 | -9.899495 | -9.899495 | 0 |
| 240 | 120 | 0 | -7 | -7 | -7 | 0 |
| 255 | 105 | 0 | -3.623467 | -3.623467 | -3.623467 | 0 |
| 270 | 90 | 0 | 0 | 0 | 0 | 0 |
| 285 | 75 | 0 | 3.623467 | 3.623467 | 3.623467 | 0 |
| 300 | 60 | 0 | 7 | 7 | 7 | 0 |
| 315 | 45 | 0 | 9.899495 | 9.899495 | 9.899495 | 0 |
| 330 | 30 | 0 | 12.124356 | 12.124356 | 12.124356 | 0 |
| 345 | 15 | 0 | 13.522962 | 13.522962 | 13.522962 | 0 |
| 360 | 0 | 0 | 14 | 14 | 14 | 0 |


### Interpretation

The cosine used here has mirror symmetry about the starting line. Equal travel in opposite directions gives equal height. An asymmetric feature or an independent witness is needed to reveal a reversal.

## Record C · Shifted origin

At travel zero, which physical mark did the observer actually read? How does that affect the apparent first difference?

| Travel deg | Mark deg | Zero µm | Reading µm | Corrected µm | Expected µm | Pair error µm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 45 | 0 | 9.899495 | 9.899495 | 14 | -4.100505 |
| 15 | 60 | 0 | 7 | 7 | 13.522962 | -6.522962 |
| 30 | 75 | 0 | 3.623467 | 3.623467 | 12.124356 | -8.500889 |
| 45 | 90 | 0 | 0 | 0 | 9.899495 | -9.899495 |
| 60 | 105 | 0 | -3.623467 | -3.623467 | 7 | -10.623467 |
| 75 | 120 | 0 | -7 | -7 | 3.623467 | -10.623467 |
| 90 | 135 | 0 | -9.899495 | -9.899495 | 0 | -9.899495 |
| 105 | 150 | 0 | -12.124356 | -12.124356 | -3.623467 | -8.500889 |
| 120 | 165 | 0 | -13.522962 | -13.522962 | -7 | -6.522962 |
| 135 | 180 | 0 | -14 | -14 | -9.899495 | -4.100505 |
| 150 | 195 | 0 | -13.522962 | -13.522962 | -12.124356 | -1.398606 |
| 165 | 210 | 0 | -12.124356 | -12.124356 | -13.522962 | 1.398606 |
| 180 | 225 | 0 | -9.899495 | -9.899495 | -14 | 4.100505 |
| 195 | 240 | 0 | -7 | -7 | -13.522962 | 6.522962 |
| 210 | 255 | 0 | -3.623467 | -3.623467 | -12.124356 | 8.500889 |
| 225 | 270 | 0 | 0 | 0 | -9.899495 | 9.899495 |
| 240 | 285 | 0 | 3.623467 | 3.623467 | -7 | 10.623467 |
| 255 | 300 | 0 | 7 | 7 | -3.623467 | 10.623467 |
| 270 | 315 | 0 | 9.899495 | 9.899495 | 0 | 9.899495 |
| 285 | 330 | 0 | 12.124356 | 12.124356 | 3.623467 | 8.500889 |
| 300 | 345 | 0 | 13.522962 | 13.522962 | 7 | 6.522962 |
| 315 | 0 | 0 | 14 | 14 | 9.899495 | 4.100505 |
| 330 | 15 | 0 | 13.522962 | 13.522962 | 12.124356 | 1.398606 |
| 345 | 30 | 0 | 12.124356 | 12.124356 | 13.522962 | -1.398606 |
| 360 | 45 | 0 | 9.899495 | 9.899495 | 14 | -4.100505 |


### Interpretation

The starting mark is 45 degrees. Its value is about 9.8995 instead of fourteen. The apparent error of about minus 4.1005 is a registration error in this comparison.

## Exercise · Zero moved

Find the raw range and the corrected range. Does range agreement validate the instrument zero?

| Travel deg | Mark deg | Zero µm | Reading µm | Corrected µm | Expected µm | Pair error µm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 6 | 20 | 14 | 14 | 6 |
| 15 | 15 | 6 | 19.522962 | 13.522962 | 13.522962 | 6 |
| 30 | 30 | 6 | 18.124356 | 12.124356 | 12.124356 | 6 |
| 45 | 45 | 6 | 15.899495 | 9.899495 | 9.899495 | 6 |
| 60 | 60 | 6 | 13 | 7 | 7 | 6 |
| 75 | 75 | 6 | 9.623467 | 3.623467 | 3.623467 | 6 |
| 90 | 90 | 6 | 6 | 0 | 0 | 6 |
| 105 | 105 | 6 | 2.376533 | -3.623467 | -3.623467 | 6 |
| 120 | 120 | 6 | -1 | -7 | -7 | 6 |
| 135 | 135 | 6 | -3.899495 | -9.899495 | -9.899495 | 6 |
| 150 | 150 | 6 | -6.124356 | -12.124356 | -12.124356 | 6 |
| 165 | 165 | 6 | -7.522962 | -13.522962 | -13.522962 | 6 |
| 180 | 180 | 6 | -8 | -14 | -14 | 6 |
| 195 | 195 | 6 | -7.522962 | -13.522962 | -13.522962 | 6 |
| 210 | 210 | 6 | -6.124356 | -12.124356 | -12.124356 | 6 |
| 225 | 225 | 6 | -3.899495 | -9.899495 | -9.899495 | 6 |
| 240 | 240 | 6 | -1 | -7 | -7 | 6 |
| 255 | 255 | 6 | 2.376533 | -3.623467 | -3.623467 | 6 |
| 270 | 270 | 6 | 6 | 0 | 0 | 6 |
| 285 | 285 | 6 | 9.623467 | 3.623467 | 3.623467 | 6 |
| 300 | 300 | 6 | 13 | 7 | 7 | 6 |
| 315 | 315 | 6 | 15.899495 | 9.899495 | 9.899495 | 6 |
| 330 | 330 | 6 | 18.124356 | 12.124356 | 12.124356 | 6 |
| 345 | 345 | 6 | 19.522962 | 13.522962 | 13.522962 | 6 |
| 360 | 0 | 6 | 20 | 14 | 14 | 6 |


### Worked answer

The raw readings run from minus eight to twenty and the corrected readings from minus fourteen to fourteen. Both cover 28. A constant displacement changes neither range, so range agreement cannot validate zero.
