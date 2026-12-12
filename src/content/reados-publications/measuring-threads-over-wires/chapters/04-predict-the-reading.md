---
book: measuring-threads-over-wires
chapterSlug: predict-the-reading
order: 4
title: "Predict the reading over wires"
description: "Translate a pitch diameter and both drawing limits into expected over-wire readings for the selected set."
draft: false
---

Before the micrometer is read, an inspector can write a plausible expected span and both limiting spans on the sheet. A prediction made in advance catches a misplaced decimal or a confused diameter more readily than a calculation adjusted after the observation arrives. It also establishes which instrument range and resolution the procedure requires.

This is an illustration. Define the wire offset as the amount added to pitch diameter to obtain the external span in the axial model. For symmetric included angle twice alpha, wire diameter W and pitch P, the offset equals W multiplied by one plus the cosecant of alpha, less half the pitch multiplied by the cotangent of alpha. All length inputs use millimetres. On a sixty-degree thread this simplifies to three times W less approximately 0.8660254 times P.

## Test the sign with an actual substitution

For the 1.500 mm pitch and 0.850 mm set, the wire term is 2.550 mm and the pitch term is approximately 1.299038 mm. Their difference is about 1.250962 mm. Adding this to 18.500 mm predicts a span of approximately 19.750962 mm. The larger 0.900 mm wires give a 1.400962 mm offset and a predicted span of 19.900962 mm. These values explain why both original slips are initially plausible.

Move the part size upwards by ten micrometres while keeping wire and pitch fixed. The predicted span increases by exactly ten micrometres. Move the wire diameter upwards by the same amount at fixed part size. The span increases by thirty micrometres. A worksheet that gives identical sensitivities for these two inputs has lost the distinction between thread geometry and measurement arrangement.

## Translate the tolerance window once

The drawing interval is an interval on pitch diameter. Add the same wire offset to both endpoints to express it on the raw-span scale. The window width remains unchanged. Its position shifts. This is a useful hand check on an automated report. A window that doubles or triples in width after a change of wire implies that the tolerance itself has been multiplied by a wire sensitivity.

A different wire set requires a different span window. The limits on the actual screw do not change when the drawer changes. Label the printed window with the set identifier and drawing revision so a correct old chart cannot be applied to a new inspection by accident. If the readings are transferred as rounded values, retain the underlying precision used to make the decision. An endpoint rounded for display is not an independently specified boundary.

Finally separate prediction from confirmation. A span within a precomputed window supports the particular size comparison under its model. It does not independently verify the input pitch, flank form or identity of the wires. A compensating error in two inputs can produce a nominal-looking answer. The reason to preserve raw observations and conditions is to make such alternatives testable.

Review the preceding method in [Choose the measuring wires](/reados/publications/measuring-threads-over-wires/choose-the-wires/).

```figure
type: layers
title: Transfer the window
caption: Translate a pitch diameter and both drawing limits into expected over-wire readings for the selected set.
- Lower value | Add the wire offset to the lower drawing limit
- Upper value | Add the same offset to the upper drawing limit
- Cross-check | Both windows have the same width
```

```figure
type: svg
title: Checking a shortened tolerance
caption: Lower margin mm against pitch diameter mm in the checking a shortened tolerance worksheet. Lines connect simulated observations.
alt: The plotted values range from -0.00480 to 0.02880. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Lower margin mm</text>
<text class="txs" x="12" y="73">0.0328</text>
<text class="txs" x="12" y="178">-0.0088</text>
<text class="txs" x="82" y="193">18.48</text>
<text class="txs" x="419" y="193">18.52</text>
<text class="txs" x="172" y="220">Pitch diameter mm</text>
<path class="la" d="M90.00 77.45 L115.00 83.67 L140.00 89.89 L165.00 96.12 L190.00 102.34 L215.00 108.56 L240.00 114.78 L265.00 121.00 L290.00 127.22 L315.00 133.44 L340.00 139.66 L365.00 145.88 L390.00 152.11 L415.00 158.33 L440.00 164.55"/>
<circle class="bxa" cx="90.00" cy="77.45" r="3"/>
<circle class="bxa" cx="115.00" cy="83.67" r="3"/>
<circle class="bxa" cx="140.00" cy="89.89" r="3"/>
<circle class="bxa" cx="165.00" cy="96.12" r="3"/>
<circle class="bxa" cx="190.00" cy="102.34" r="3"/>
<circle class="bxa" cx="215.00" cy="108.56" r="3"/>
<circle class="bxa" cx="240.00" cy="114.78" r="3"/>
<circle class="bxa" cx="265.00" cy="121.00" r="3"/>
<circle class="bxa" cx="290.00" cy="127.22" r="3"/>
<circle class="bxa" cx="315.00" cy="133.44" r="3"/>
<circle class="bxa" cx="340.00" cy="139.66" r="3"/>
<circle class="bxa" cx="365.00" cy="145.88" r="3"/>
<circle class="bxa" cx="390.00" cy="152.11" r="3"/>
<circle class="bxa" cx="415.00" cy="158.33" r="3"/>
<circle class="bxa" cx="440.00" cy="164.55" r="3"/>
```

## Check a change of units

The school worksheet uses millimetres throughout. If a wire certificate gives 850 micrometres, convert it to 0.850 mm before applying the coefficient. Carrying the micrometre label into a column formatted to display millimetres changes only the typography. An effective check is to compare the predicted span with the independently estimated screw size plus a small allowance. A predicted span measured in metres on this training screw must be investigated before the instrument is selected.

On a separate copy of the sheet, shift both pitch-diameter limits upwards by 0.020 mm and leave the wire definition unchanged. Both span limits should move upwards by 0.020 mm while their separation stays constant. Now restore the drawing and alter the wire input by 0.020 mm. On this thread the window shifts by 0.060 mm. Those two tests expose different spreadsheet dependencies with no physical alteration to a part.


## Record A · One wire set and two limits

The nominal pitch diameter for this trial is 18.500 mm and the drawing half-width is 0.025 mm. Use a matched set measuring 0.850 mm. Transfer both limits to the micrometer scale with the same wire offset. Positive margin to the lower boundary means the span lies above that boundary. Positive margin to the upper boundary means it lies below the upper boundary. The examples include deliberate points just beyond both limits.

| Pitch diameter mm | From nominal mm | Expected span mm | Lower margin mm | Upper margin mm | Point comparison |
| --- | --- | --- | --- | --- | --- |
| 18.4650 | -0.0350 | 19.71596 | -0.01000 | 0.06000 | Beyond point limits |
| 18.4700 | -0.0300 | 19.72096 | -0.00500 | 0.05500 | Beyond point limits |
| 18.4750 | -0.0250 | 19.72596 | 0.00000 | 0.05000 | Within point limits |
| 18.4800 | -0.0200 | 19.73096 | 0.00500 | 0.04500 | Within point limits |
| 18.4850 | -0.0150 | 19.73596 | 0.01000 | 0.04000 | Within point limits |
| 18.4900 | -0.0100 | 19.74096 | 0.01500 | 0.03500 | Within point limits |
| 18.4950 | -0.0050 | 19.74596 | 0.02000 | 0.03000 | Within point limits |
| 18.5000 | 0.0000 | 19.75096 | 0.02500 | 0.02500 | Within point limits |
| 18.5050 | 0.0050 | 19.75596 | 0.03000 | 0.02000 | Within point limits |
| 18.5100 | 0.0100 | 19.76096 | 0.03500 | 0.01500 | Within point limits |
| 18.5150 | 0.0150 | 19.76596 | 0.04000 | 0.01000 | Within point limits |
| 18.5200 | 0.0200 | 19.77096 | 0.04500 | 0.00500 | Within point limits |
| 18.5250 | 0.0250 | 19.77596 | 0.05000 | 0.00000 | Within point limits |
| 18.5300 | 0.0300 | 19.78096 | 0.05500 | -0.00500 | Beyond point limits |
| 18.5350 | 0.0350 | 19.78596 | 0.06000 | -0.01000 | Beyond point limits |


### Interpretation

The lower span boundary is 19.72596 mm and the upper is 19.77596 mm. Their difference is 0.05000 mm, exactly the width of the pitch-diameter tolerance before rounding. That invariant is an independent spreadsheet check. A negative margin identifies the side of the band crossed. Boundary equality in this table concerns the point estimate only. A separately assigned decision allowance may still require review at the same point.

## Record B · Replacing the set

The nominal pitch diameter for this trial is 18.500 mm and the drawing half-width is 0.025 mm. Use a matched set measuring 0.900 mm. Transfer both limits to the micrometer scale with the same wire offset. Positive margin to the lower boundary means the span lies above that boundary. Positive margin to the upper boundary means it lies below the upper boundary. The examples include deliberate points just beyond both limits.

| Pitch diameter mm | From nominal mm | Expected span mm | Lower margin mm | Upper margin mm | Point comparison |
| --- | --- | --- | --- | --- | --- |
| 18.4650 | -0.0350 | 19.86596 | -0.01000 | 0.06000 | Beyond point limits |
| 18.4700 | -0.0300 | 19.87096 | -0.00500 | 0.05500 | Beyond point limits |
| 18.4750 | -0.0250 | 19.87596 | 0.00000 | 0.05000 | Within point limits |
| 18.4800 | -0.0200 | 19.88096 | 0.00500 | 0.04500 | Within point limits |
| 18.4850 | -0.0150 | 19.88596 | 0.01000 | 0.04000 | Within point limits |
| 18.4900 | -0.0100 | 19.89096 | 0.01500 | 0.03500 | Within point limits |
| 18.4950 | -0.0050 | 19.89596 | 0.02000 | 0.03000 | Within point limits |
| 18.5000 | 0.0000 | 19.90096 | 0.02500 | 0.02500 | Within point limits |
| 18.5050 | 0.0050 | 19.90596 | 0.03000 | 0.02000 | Within point limits |
| 18.5100 | 0.0100 | 19.91096 | 0.03500 | 0.01500 | Within point limits |
| 18.5150 | 0.0150 | 19.91596 | 0.04000 | 0.01000 | Within point limits |
| 18.5200 | 0.0200 | 19.92096 | 0.04500 | 0.00500 | Within point limits |
| 18.5250 | 0.0250 | 19.92596 | 0.05000 | 0.00000 | Within point limits |
| 18.5300 | 0.0300 | 19.93096 | 0.05500 | -0.00500 | Beyond point limits |
| 18.5350 | 0.0350 | 19.93596 | 0.06000 | -0.01000 | Beyond point limits |


### Interpretation

The lower span boundary is 19.87596 mm and the upper is 19.92596 mm. Their difference is 0.05000 mm, exactly the width of the pitch-diameter tolerance before rounding. That invariant is an independent spreadsheet check. A negative margin identifies the side of the band crossed. Boundary equality in this table concerns the point estimate only. A separately assigned decision allowance may still require review at the same point.

## Record C · Testing a new nominal size

The nominal pitch diameter for this trial is 19.000 mm and the drawing half-width is 0.030 mm. Use a matched set measuring 0.875 mm. Transfer both limits to the micrometer scale with the same wire offset. Positive margin to the lower boundary means the span lies above that boundary. Positive margin to the upper boundary means it lies below the upper boundary. The examples include deliberate points just beyond both limits.

| Pitch diameter mm | From nominal mm | Expected span mm | Lower margin mm | Upper margin mm | Point comparison |
| --- | --- | --- | --- | --- | --- |
| 18.9580 | -0.0420 | 20.28396 | -0.01200 | 0.07200 | Beyond point limits |
| 18.9640 | -0.0360 | 20.28996 | -0.00600 | 0.06600 | Beyond point limits |
| 18.9700 | -0.0300 | 20.29596 | 0.00000 | 0.06000 | Within point limits |
| 18.9760 | -0.0240 | 20.30196 | 0.00600 | 0.05400 | Within point limits |
| 18.9820 | -0.0180 | 20.30796 | 0.01200 | 0.04800 | Within point limits |
| 18.9880 | -0.0120 | 20.31396 | 0.01800 | 0.04200 | Within point limits |
| 18.9940 | -0.0060 | 20.31996 | 0.02400 | 0.03600 | Within point limits |
| 19.0000 | 0.0000 | 20.32596 | 0.03000 | 0.03000 | Within point limits |
| 19.0060 | 0.0060 | 20.33196 | 0.03600 | 0.02400 | Within point limits |
| 19.0120 | 0.0120 | 20.33796 | 0.04200 | 0.01800 | Within point limits |
| 19.0180 | 0.0180 | 20.34396 | 0.04800 | 0.01200 | Within point limits |
| 19.0240 | 0.0240 | 20.34996 | 0.05400 | 0.00600 | Within point limits |
| 19.0300 | 0.0300 | 20.35596 | 0.06000 | 0.00000 | Within point limits |
| 19.0360 | 0.0360 | 20.36196 | 0.06600 | -0.00600 | Beyond point limits |
| 19.0420 | 0.0420 | 20.36796 | 0.07200 | -0.01200 | Beyond point limits |


### Interpretation

The lower span boundary is 20.29596 mm and the upper is 20.35596 mm. Their difference is 0.06000 mm, exactly the width of the pitch-diameter tolerance before rounding. That invariant is an independent spreadsheet check. A negative margin identifies the side of the band crossed. Boundary equality in this table concerns the point estimate only. A separately assigned decision allowance may still require review at the same point.

## Exercise · Checking a shortened tolerance

The nominal pitch diameter for this trial is 18.500 mm and the drawing half-width is 0.012 mm. Use a matched set measuring 0.865 mm. Transfer both limits to the micrometer scale with the same wire offset. Positive margin to the lower boundary means the span lies above that boundary. Positive margin to the upper boundary means it lies below the upper boundary. The examples include deliberate points just beyond both limits.

| Pitch diameter mm | From nominal mm | Expected span mm | Lower margin mm | Upper margin mm | Point comparison |
| --- | --- | --- | --- | --- | --- |
| 18.4832 | -0.0168 | 19.77916 | -0.00480 | 0.02880 | Beyond point limits |
| 18.4856 | -0.0144 | 19.78156 | -0.00240 | 0.02640 | Beyond point limits |
| 18.4880 | -0.0120 | 19.78396 | 0.00000 | 0.02400 | Within point limits |
| 18.4904 | -0.0096 | 19.78636 | 0.00240 | 0.02160 | Within point limits |
| 18.4928 | -0.0072 | 19.78876 | 0.00480 | 0.01920 | Within point limits |
| 18.4952 | -0.0048 | 19.79116 | 0.00720 | 0.01680 | Within point limits |
| 18.4976 | -0.0024 | 19.79356 | 0.00960 | 0.01440 | Within point limits |
| 18.5000 | 0.0000 | 19.79596 | 0.01200 | 0.01200 | Within point limits |
| 18.5024 | 0.0024 | 19.79836 | 0.01440 | 0.00960 | Within point limits |
| 18.5048 | 0.0048 | 19.80076 | 0.01680 | 0.00720 | Within point limits |
| 18.5072 | 0.0072 | 19.80316 | 0.01920 | 0.00480 | Within point limits |
| 18.5096 | 0.0096 | 19.80556 | 0.02160 | 0.00240 | Within point limits |
| 18.5120 | 0.0120 | 19.80796 | 0.02400 | 0.00000 | Within point limits |
| 18.5144 | 0.0144 | 19.81036 | 0.02640 | -0.00240 | Beyond point limits |
| 18.5168 | 0.0168 | 19.81276 | 0.02880 | -0.00480 | Beyond point limits |


### Worked answer

The lower span boundary is 19.78396 mm and the upper is 19.80796 mm. Their difference is 0.02400 mm, exactly the width of the pitch-diameter tolerance before rounding. That invariant is an independent spreadsheet check. A negative margin identifies the side of the band crossed. Boundary equality in this table concerns the point estimate only. A separately assigned decision allowance may still require review at the same point.
