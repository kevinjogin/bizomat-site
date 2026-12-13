---
book: inspecting-precision-bores
chapterSlug: trace-the-axial-profile
order: 5
title: "Trace the axial profile"
description: "Separate end slope from a middle departure and investigate apparent bellmouth with intermediate depths."
draft: false
---

Along line A the original three measurements are 50.012, 50.006 and 50.009 mm. The exit is smaller than the entrance. Describing the whole bore as a taper would still leave the tightest observation unexplained.

## Draw a line between the ends

Work in micrometres above fifty. The signed end change is nine less twelve, or minus three. Divide by sixty millimetres of travel for a slope of minus 0.05 micrometre per millimetre. This is a change of diameter. It is not a wall angle.

At exactly halfway a straight transition would have an offset equal to the mean of twelve and nine. That is 10.5. The actual middle is six. Subtract the prediction from the observed offset to get minus 4.5. The sign places the observation below the end line. The total sampled range is six because the entrance is largest and the middle smallest.

For a station elsewhere, add to the entrance reading the end change multiplied by the fraction of the span already travelled. A point one quarter of the way along receives one quarter of the signed change. A simple average there would be wrong.

## Compare two causes of the same departure

A locally enlarged entrance can raise the end line over the rest of a sound bore. A restriction at the middle can lower the middle reading beneath an unchanged line. Both effects can produce a negative middle departure. Compare the second and third sheets below. The three station calculation alone needs support from neighbouring observations.

To investigate bellmouth, seek a larger opening that transitions into a more consistent interior. Keep edge breaks outside the measured land. An enlarged reading on a chamfer tells you very little about that cylindrical region. A larger middle than both ends suggests a barrel pattern in that direction. Test the other directions before extending this description to the component.

## Revisit line B

The end offsets there are eighteen and fourteen. The predicted middle is sixteen. The measured middle is minus two. Its departure is minus eighteen and the sampled range reaches twenty. Both quantities differ considerably from line A even though the end slopes look similar.

In the sheets below positions are millimetres and the changes from each end use the local reading less that end reading. The absolute size column retains millimetres. A small end slope alone would miss the feature that matters to the sleeve.

Use equally spaced diameters to calculate the end slope, middle departure and axial spread. See the [BIZOMAT guide](/tools/bore-profile-analysis/) for the inputs and use the [calculator](/tools/?tool=bore-profile-analysis) to check the applicable step.

Review the preceding method in [Compare four directions](/reados/publications/inspecting-precision-bores/compare-four-directions/).

```figure
type: layers
title: From end change to local departure
caption: Separate end slope from a middle departure and investigate apparent bellmouth with intermediate depths.
- Locate | End change
- Establish | Midpoint prediction
- Check | Local departure
```

```figure
type: svg
title: Narrow middle
caption: Departure µm against depth mm in the narrow middle worksheet. Lines connect simulated observations.
alt: The plotted values range from -4.50000 to 0.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Departure µm</text>
<text class="txs" x="3" y="70">0.5400</text>
<text class="txs" x="3" y="178">-5.0400</text>
<text class="txs" x="82" y="193">0.000</text>
<text class="txs" x="388" y="193">60.000</text>
<text class="txs" x="172" y="220">Depth mm</text>
<path class="la" d="M90.00 77.45 L104.58 84.71 L119.17 91.97 L133.75 99.23 L148.33 106.48 L162.92 113.74 L177.50 121.00 L192.08 128.26 L206.67 135.52 L221.25 142.77 L235.83 150.03 L250.42 157.29 L265.00 164.55 L279.58 157.29 L294.17 150.03 L308.75 142.77 L323.33 135.52 L337.92 128.26 L352.50 121.00 L367.08 113.74 L381.67 106.48 L396.25 99.23 L410.83 91.97 L425.42 84.71 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="77.45" r="3"/>
<circle class="bxa" cx="104.58" cy="84.71" r="3"/>
<circle class="bxa" cx="119.17" cy="91.97" r="3"/>
<circle class="bxa" cx="133.75" cy="99.23" r="3"/>
<circle class="bxa" cx="148.33" cy="106.48" r="3"/>
<circle class="bxa" cx="162.92" cy="113.74" r="3"/>
<circle class="bxa" cx="177.50" cy="121.00" r="3"/>
<circle class="bxa" cx="192.08" cy="128.26" r="3"/>
<circle class="bxa" cx="206.67" cy="135.52" r="3"/>
<circle class="bxa" cx="221.25" cy="142.77" r="3"/>
<circle class="bxa" cx="235.83" cy="150.03" r="3"/>
<circle class="bxa" cx="250.42" cy="157.29" r="3"/>
<circle class="bxa" cx="265.00" cy="164.55" r="3"/>
<circle class="bxa" cx="279.58" cy="157.29" r="3"/>
<circle class="bxa" cx="294.17" cy="150.03" r="3"/>
<circle class="bxa" cx="308.75" cy="142.77" r="3"/>
<circle class="bxa" cx="323.33" cy="135.52" r="3"/>
<circle class="bxa" cx="337.92" cy="128.26" r="3"/>
<circle class="bxa" cx="352.50" cy="121.00" r="3"/>
<circle class="bxa" cx="367.08" cy="113.74" r="3"/>
<circle class="bxa" cx="381.67" cy="106.48" r="3"/>
<circle class="bxa" cx="396.25" cy="99.23" r="3"/>
<circle class="bxa" cx="410.83" cy="91.97" r="3"/>
<circle class="bxa" cx="425.42" cy="84.71" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Record A · Linear change

What does the zero departure column establish on the first specimen?

| Depth mm | Observed µm | Size mm | End line µm | Departure µm | From entry µm | From exit µm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 12 | 50.012 | 12 | 0 | 0 | 3 |
| 2.5 | 11.875 | 50.011875 | 11.875 | 0 | -0.125 | 2.875 |
| 5 | 11.75 | 50.01175 | 11.75 | 0 | -0.25 | 2.75 |
| 7.5 | 11.625 | 50.011625 | 11.625 | 0 | -0.375 | 2.625 |
| 10 | 11.5 | 50.0115 | 11.5 | 0 | -0.5 | 2.5 |
| 12.5 | 11.375 | 50.011375 | 11.375 | 0 | -0.625 | 2.375 |
| 15 | 11.25 | 50.01125 | 11.25 | 0 | -0.75 | 2.25 |
| 17.5 | 11.125 | 50.011125 | 11.125 | 0 | -0.875 | 2.125 |
| 20 | 11 | 50.011 | 11 | 0 | -1 | 2 |
| 22.5 | 10.875 | 50.010875 | 10.875 | 0 | -1.125 | 1.875 |
| 25 | 10.75 | 50.01075 | 10.75 | 0 | -1.25 | 1.75 |
| 27.5 | 10.625 | 50.010625 | 10.625 | 0 | -1.375 | 1.625 |
| 30 | 10.5 | 50.0105 | 10.5 | 0 | -1.5 | 1.5 |
| 32.5 | 10.375 | 50.010375 | 10.375 | 0 | -1.625 | 1.375 |
| 35 | 10.25 | 50.01025 | 10.25 | 0 | -1.75 | 1.25 |
| 37.5 | 10.125 | 50.010125 | 10.125 | 0 | -1.875 | 1.125 |
| 40 | 10 | 50.01 | 10 | 0 | -2 | 1 |
| 42.5 | 9.875 | 50.009875 | 9.875 | 0 | -2.125 | 0.875 |
| 45 | 9.75 | 50.00975 | 9.75 | 0 | -2.25 | 0.75 |
| 47.5 | 9.625 | 50.009625 | 9.625 | 0 | -2.375 | 0.625 |
| 50 | 9.5 | 50.0095 | 9.5 | 0 | -2.5 | 0.5 |
| 52.5 | 9.375 | 50.009375 | 9.375 | 0 | -2.625 | 0.375 |
| 55 | 9.25 | 50.00925 | 9.25 | 0 | -2.75 | 0.25 |
| 57.5 | 9.125 | 50.009125 | 9.125 | 0 | -2.875 | 0.125 |
| 60 | 9 | 50.009 | 9 | 0 | -3 | 0 |


### Interpretation

The sampled diameters fall on the line between the measured ends. That line drops three micrometres in sixty millimetres. Straightness between sample positions remains an open question.

## Record B · Large entry

Why does an enlarged entrance produce a negative middle departure on an otherwise nearly linear specimen?

| Depth mm | Observed µm | Size mm | End line µm | Departure µm | From entry µm | From exit µm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 21 | 50.021 | 21 | 0 | 0 | 12 |
| 2.5 | 18.625 | 50.018625 | 20.5 | -1.875 | -2.375 | 9.625 |
| 5 | 16.25 | 50.01625 | 20 | -3.75 | -4.75 | 7.25 |
| 7.5 | 13.875 | 50.013875 | 19.5 | -5.625 | -7.125 | 4.875 |
| 10 | 11.5 | 50.0115 | 19 | -7.5 | -9.5 | 2.5 |
| 12.5 | 11.375 | 50.011375 | 18.5 | -7.125 | -9.625 | 2.375 |
| 15 | 11.25 | 50.01125 | 18 | -6.75 | -9.75 | 2.25 |
| 17.5 | 11.125 | 50.011125 | 17.5 | -6.375 | -9.875 | 2.125 |
| 20 | 11 | 50.011 | 17 | -6 | -10 | 2 |
| 22.5 | 10.875 | 50.010875 | 16.5 | -5.625 | -10.125 | 1.875 |
| 25 | 10.75 | 50.01075 | 16 | -5.25 | -10.25 | 1.75 |
| 27.5 | 10.625 | 50.010625 | 15.5 | -4.875 | -10.375 | 1.625 |
| 30 | 10.5 | 50.0105 | 15 | -4.5 | -10.5 | 1.5 |
| 32.5 | 10.375 | 50.010375 | 14.5 | -4.125 | -10.625 | 1.375 |
| 35 | 10.25 | 50.01025 | 14 | -3.75 | -10.75 | 1.25 |
| 37.5 | 10.125 | 50.010125 | 13.5 | -3.375 | -10.875 | 1.125 |
| 40 | 10 | 50.01 | 13 | -3 | -11 | 1 |
| 42.5 | 9.875 | 50.009875 | 12.5 | -2.625 | -11.125 | 0.875 |
| 45 | 9.75 | 50.00975 | 12 | -2.25 | -11.25 | 0.75 |
| 47.5 | 9.625 | 50.009625 | 11.5 | -1.875 | -11.375 | 0.625 |
| 50 | 9.5 | 50.0095 | 11 | -1.5 | -11.5 | 0.5 |
| 52.5 | 9.375 | 50.009375 | 10.5 | -1.125 | -11.625 | 0.375 |
| 55 | 9.25 | 50.00925 | 10 | -0.75 | -11.75 | 0.25 |
| 57.5 | 9.125 | 50.009125 | 9.5 | -0.375 | -11.875 | 0.125 |
| 60 | 9 | 50.009 | 9 | 0 | -12 | 0 |


### Interpretation

The entrance adds nine micrometres at one endpoint. That lifts the predicted middle by 4.5. The measured middle stays on the original line. The end reference has moved while the middle material has stayed put.

## Record C · Narrow middle

Find the lowest size and compare its location with the first two sheets.

| Depth mm | Observed µm | Size mm | End line µm | Departure µm | From entry µm | From exit µm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 12 | 50.012 | 12 | 0 | 0 | 3 |
| 2.5 | 11.5 | 50.0115 | 11.875 | -0.375 | -0.5 | 2.5 |
| 5 | 11 | 50.011 | 11.75 | -0.75 | -1 | 2 |
| 7.5 | 10.5 | 50.0105 | 11.625 | -1.125 | -1.5 | 1.5 |
| 10 | 10 | 50.01 | 11.5 | -1.5 | -2 | 1 |
| 12.5 | 9.5 | 50.0095 | 11.375 | -1.875 | -2.5 | 0.5 |
| 15 | 9 | 50.009 | 11.25 | -2.25 | -3 | 0 |
| 17.5 | 8.5 | 50.0085 | 11.125 | -2.625 | -3.5 | -0.5 |
| 20 | 8 | 50.008 | 11 | -3 | -4 | -1 |
| 22.5 | 7.5 | 50.0075 | 10.875 | -3.375 | -4.5 | -1.5 |
| 25 | 7 | 50.007 | 10.75 | -3.75 | -5 | -2 |
| 27.5 | 6.5 | 50.0065 | 10.625 | -4.125 | -5.5 | -2.5 |
| 30 | 6 | 50.006 | 10.5 | -4.5 | -6 | -3 |
| 32.5 | 6.25 | 50.00625 | 10.375 | -4.125 | -5.75 | -2.75 |
| 35 | 6.5 | 50.0065 | 10.25 | -3.75 | -5.5 | -2.5 |
| 37.5 | 6.75 | 50.00675 | 10.125 | -3.375 | -5.25 | -2.25 |
| 40 | 7 | 50.007 | 10 | -3 | -5 | -2 |
| 42.5 | 7.25 | 50.00725 | 9.875 | -2.625 | -4.75 | -1.75 |
| 45 | 7.5 | 50.0075 | 9.75 | -2.25 | -4.5 | -1.5 |
| 47.5 | 7.75 | 50.00775 | 9.625 | -1.875 | -4.25 | -1.25 |
| 50 | 8 | 50.008 | 9.5 | -1.5 | -4 | -1 |
| 52.5 | 8.25 | 50.00825 | 9.375 | -1.125 | -3.75 | -0.75 |
| 55 | 8.5 | 50.0085 | 9.25 | -0.75 | -3.5 | -0.5 |
| 57.5 | 8.75 | 50.00875 | 9.125 | -0.375 | -3.25 | -0.25 |
| 60 | 9 | 50.009 | 9 | 0 | -3 | 0 |


### Interpretation

The minimum is 50.006 halfway along the trace. The first two sheets have their smallest diameter at the exit. Identical middle departures in the second and third records have different physical explanations.

## Exercise · Barrel candidate

Determine whether the barrel candidate has the same end slope as the linear example. Identify the observation that separates them.

| Depth mm | Observed µm | Size mm | End line µm | Departure µm | From entry µm | From exit µm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 12 | 50.012 | 12 | 0 | 0 | 3 |
| 2.5 | 12.375 | 50.012375 | 11.875 | 0.5 | 0.375 | 3.375 |
| 5 | 12.75 | 50.01275 | 11.75 | 1 | 0.75 | 3.75 |
| 7.5 | 13.125 | 50.013125 | 11.625 | 1.5 | 1.125 | 4.125 |
| 10 | 13.5 | 50.0135 | 11.5 | 2 | 1.5 | 4.5 |
| 12.5 | 13.875 | 50.013875 | 11.375 | 2.5 | 1.875 | 4.875 |
| 15 | 14.25 | 50.01425 | 11.25 | 3 | 2.25 | 5.25 |
| 17.5 | 14.625 | 50.014625 | 11.125 | 3.5 | 2.625 | 5.625 |
| 20 | 15 | 50.015 | 11 | 4 | 3 | 6 |
| 22.5 | 15.375 | 50.015375 | 10.875 | 4.5 | 3.375 | 6.375 |
| 25 | 15.75 | 50.01575 | 10.75 | 5 | 3.75 | 6.75 |
| 27.5 | 16.125 | 50.016125 | 10.625 | 5.5 | 4.125 | 7.125 |
| 30 | 16.5 | 50.0165 | 10.5 | 6 | 4.5 | 7.5 |
| 32.5 | 15.875 | 50.015875 | 10.375 | 5.5 | 3.875 | 6.875 |
| 35 | 15.25 | 50.01525 | 10.25 | 5 | 3.25 | 6.25 |
| 37.5 | 14.625 | 50.014625 | 10.125 | 4.5 | 2.625 | 5.625 |
| 40 | 14 | 50.014 | 10 | 4 | 2 | 5 |
| 42.5 | 13.375 | 50.013375 | 9.875 | 3.5 | 1.375 | 4.375 |
| 45 | 12.75 | 50.01275 | 9.75 | 3 | 0.75 | 3.75 |
| 47.5 | 12.125 | 50.012125 | 9.625 | 2.5 | 0.125 | 3.125 |
| 50 | 11.5 | 50.0115 | 9.5 | 2 | -0.5 | 2.5 |
| 52.5 | 10.875 | 50.010875 | 9.375 | 1.5 | -1.125 | 1.875 |
| 55 | 10.25 | 50.01025 | 9.25 | 1 | -1.75 | 1.25 |
| 57.5 | 9.625 | 50.009625 | 9.125 | 0.5 | -2.375 | 0.625 |
| 60 | 9 | 50.009 | 9 | 0 | -3 | 0 |


### Worked answer

Both drop three micrometres between the end stations. At thirty the barrel candidate reaches 50.0165 against a straight prediction of 50.0105. The positive six micrometre departure distinguishes them.
