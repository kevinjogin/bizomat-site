---
book: shaft-runout-and-roundness-inspection
chapterSlug: follow-the-face-track
order: 5
title: "Follow the face track"
description: "Compare axial indication at two track radii and test whether the traces agree with a tilted plane."
draft: false
---

The inspection request now includes an end face. A radial reading on the journal cannot answer how far the face moves along the axis. The team prepares two circular face tracks at radii of twenty and forty millimetres.

## Compare a plane at two radii

For a flat tilted plane through the chosen reference, the axial height change along the steepest diameter equals that diameter multiplied by the slope. Doubling the track radius doubles the height range if the same tilt is responsible and the extrema are captured. The high direction should also remain aligned.

In the first comparison the inner trace runs from minus six to positive six micrometres. Its total change of twelve micrometres spans a forty millimetre diameter. Express twelve micrometres as 0.012 mm and divide by forty. The dimensionless slope is 0.0003. At forty millimetres radius the corresponding diameter is eighty and the predicted total change is 0.024 mm.

A frequent error divides full travel by radius. That pairs the difference between opposite points with only half their separation. Either divide full travel by diameter or use half the centred travel over the radius under the stated plane model.

## Predict the outer trace point by point

For these constructed traces the inner and outer observations use a common height origin chosen at the plane centre. Multiply each inner value by two and subtract the prediction from the outer measurement. A positive residual means the outer reading lies above the prediction at that mark.

With an arbitrary common baseline the simple doubling also doubles the baseline. The third record illustrates this failure. Establish the origins before interpreting the residual as local shape. If the purpose is to compare centred traces, retain the original levels and document the centring operation.

## Evaluate the limits of a two track check

A high region at the outer track can sit entirely between the original extreme values. The range comparison may still look ideal. A change in the angular position of the peak can likewise leave both ranges unchanged. The point by point comparison exposes both possibilities.

The records use micrometres for all indications and millimetres only for track radii. Difference is outer less inner. Outer residual is outer less twice inner. Keep face results on their own record alongside the angle witness and track radius. Combining radial and axial observations into a single range would remove their physical meaning.

Review the preceding method in [Test the eccentricity explanation](/reados/publications/shaft-runout-and-roundness-inspection/test-the-eccentricity-explanation/).

```figure
type: layers
title: From face radius to slope comparison
caption: Compare axial indication at two track radii and test whether the traces agree with a tilted plane.
- Locate | Face radius
- Establish | Opposite height change
- Check | Slope comparison
```

```figure
type: svg
title: Outer high region
caption: Outer residual µm against angle deg in the outer high region worksheet. Lines connect simulated observations.
alt: The plotted values range from 0.00000 to 5.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Outer residual µm</text>
<text class="txs" x="3" y="70">5.6000</text>
<text class="txs" x="3" y="178">-0.6000</text>
<text class="txs" x="82" y="193">0.000</text>
<text class="txs" x="388" y="193">360.000</text>
<text class="txs" x="172" y="220">Angle deg</text>
<path class="la" d="M90.00 164.55 L104.58 164.55 L119.17 164.55 L133.75 164.55 L148.33 164.55 L162.92 164.55 L177.50 77.45 L192.08 164.55 L206.67 164.55 L221.25 164.55 L235.83 164.55 L250.42 164.55 L265.00 164.55 L279.58 164.55 L294.17 164.55 L308.75 164.55 L323.33 164.55 L337.92 164.55 L352.50 164.55 L367.08 164.55 L381.67 164.55 L396.25 164.55 L410.83 164.55 L425.42 164.55 L440.00 164.55"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="104.58" cy="164.55" r="3"/>
<circle class="bxa" cx="119.17" cy="164.55" r="3"/>
<circle class="bxa" cx="133.75" cy="164.55" r="3"/>
<circle class="bxa" cx="148.33" cy="164.55" r="3"/>
<circle class="bxa" cx="162.92" cy="164.55" r="3"/>
<circle class="bxa" cx="177.50" cy="77.45" r="3"/>
<circle class="bxa" cx="192.08" cy="164.55" r="3"/>
<circle class="bxa" cx="206.67" cy="164.55" r="3"/>
<circle class="bxa" cx="221.25" cy="164.55" r="3"/>
<circle class="bxa" cx="235.83" cy="164.55" r="3"/>
<circle class="bxa" cx="250.42" cy="164.55" r="3"/>
<circle class="bxa" cx="265.00" cy="164.55" r="3"/>
<circle class="bxa" cx="279.58" cy="164.55" r="3"/>
<circle class="bxa" cx="294.17" cy="164.55" r="3"/>
<circle class="bxa" cx="308.75" cy="164.55" r="3"/>
<circle class="bxa" cx="323.33" cy="164.55" r="3"/>
<circle class="bxa" cx="337.92" cy="164.55" r="3"/>
<circle class="bxa" cx="352.50" cy="164.55" r="3"/>
<circle class="bxa" cx="367.08" cy="164.55" r="3"/>
<circle class="bxa" cx="381.67" cy="164.55" r="3"/>
<circle class="bxa" cx="396.25" cy="164.55" r="3"/>
<circle class="bxa" cx="410.83" cy="164.55" r="3"/>
<circle class="bxa" cx="425.42" cy="164.55" r="3"/>
<circle class="bxa" cx="440.00" cy="164.55" r="3"/>
```

## Record A · Uniform tilt

Determine the height change across the outer diameter and the corresponding dimensionless slope.

| Angle deg | At 20 mm | At 40 mm | Predicted µm | Difference µm | Outer residual µm | Abs residual |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 6 | 12 | 12 | 6 | 0 | 0 |
| 15 | 5.795555 | 11.59111 | 11.59111 | 5.795555 | 0 | 0 |
| 30 | 5.196152 | 10.392305 | 10.392305 | 5.196152 | 0 | 0 |
| 45 | 4.242641 | 8.485281 | 8.485281 | 4.242641 | 0 | 0 |
| 60 | 3 | 6 | 6 | 3 | 0 | 0 |
| 75 | 1.552914 | 3.105829 | 3.105829 | 1.552914 | 0 | 0 |
| 90 | 0 | 0 | 0 | 0 | 0 | 0 |
| 105 | -1.552914 | -3.105829 | -3.105829 | -1.552914 | 0 | 0 |
| 120 | -3 | -6 | -6 | -3 | 0 | 0 |
| 135 | -4.242641 | -8.485281 | -8.485281 | -4.242641 | 0 | 0 |
| 150 | -5.196152 | -10.392305 | -10.392305 | -5.196152 | 0 | 0 |
| 165 | -5.795555 | -11.59111 | -11.59111 | -5.795555 | 0 | 0 |
| 180 | -6 | -12 | -12 | -6 | 0 | 0 |
| 195 | -5.795555 | -11.59111 | -11.59111 | -5.795555 | 0 | 0 |
| 210 | -5.196152 | -10.392305 | -10.392305 | -5.196152 | 0 | 0 |
| 225 | -4.242641 | -8.485281 | -8.485281 | -4.242641 | 0 | 0 |
| 240 | -3 | -6 | -6 | -3 | 0 | 0 |
| 255 | -1.552914 | -3.105829 | -3.105829 | -1.552914 | 0 | 0 |
| 270 | 0 | 0 | 0 | 0 | 0 | 0 |
| 285 | 1.552914 | 3.105829 | 3.105829 | 1.552914 | 0 | 0 |
| 300 | 3 | 6 | 6 | 3 | 0 | 0 |
| 315 | 4.242641 | 8.485281 | 8.485281 | 4.242641 | 0 | 0 |
| 330 | 5.196152 | 10.392305 | 10.392305 | 5.196152 | 0 | 0 |
| 345 | 5.795555 | 11.59111 | 11.59111 | 5.795555 | 0 | 0 |
| 360 | 6 | 12 | 12 | 6 | 0 | 0 |


### Interpretation

The outer extremes differ by 24 micrometres over eighty millimetres. Convert the difference to 0.024 millimetre before dividing to obtain 0.0003. The inner track gives the same ratio.

## Record B · Outer high region

Why does the extra movement at ninety degrees disappear from a comparison based solely on the extremes?

| Angle deg | At 20 mm | At 40 mm | Predicted µm | Difference µm | Outer residual µm | Abs residual |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 6 | 12 | 12 | 6 | 0 | 0 |
| 15 | 5.795555 | 11.59111 | 11.59111 | 5.795555 | 0 | 0 |
| 30 | 5.196152 | 10.392305 | 10.392305 | 5.196152 | 0 | 0 |
| 45 | 4.242641 | 8.485281 | 8.485281 | 4.242641 | 0 | 0 |
| 60 | 3 | 6 | 6 | 3 | 0 | 0 |
| 75 | 1.552914 | 3.105829 | 3.105829 | 1.552914 | 0 | 0 |
| 90 | 0 | 5 | 0 | 5 | 5 | 5 |
| 105 | -1.552914 | -3.105829 | -3.105829 | -1.552914 | 0 | 0 |
| 120 | -3 | -6 | -6 | -3 | 0 | 0 |
| 135 | -4.242641 | -8.485281 | -8.485281 | -4.242641 | 0 | 0 |
| 150 | -5.196152 | -10.392305 | -10.392305 | -5.196152 | 0 | 0 |
| 165 | -5.795555 | -11.59111 | -11.59111 | -5.795555 | 0 | 0 |
| 180 | -6 | -12 | -12 | -6 | 0 | 0 |
| 195 | -5.795555 | -11.59111 | -11.59111 | -5.795555 | 0 | 0 |
| 210 | -5.196152 | -10.392305 | -10.392305 | -5.196152 | 0 | 0 |
| 225 | -4.242641 | -8.485281 | -8.485281 | -4.242641 | 0 | 0 |
| 240 | -3 | -6 | -6 | -3 | 0 | 0 |
| 255 | -1.552914 | -3.105829 | -3.105829 | -1.552914 | 0 | 0 |
| 270 | 0 | 0 | 0 | 0 | 0 | 0 |
| 285 | 1.552914 | 3.105829 | 3.105829 | 1.552914 | 0 | 0 |
| 300 | 3 | 6 | 6 | 3 | 0 | 0 |
| 315 | 4.242641 | 8.485281 | 8.485281 | 4.242641 | 0 | 0 |
| 330 | 5.196152 | 10.392305 | 10.392305 | 5.196152 | 0 | 0 |
| 345 | 5.795555 | 11.59111 | 11.59111 | 5.795555 | 0 | 0 |
| 360 | 6 | 12 | 12 | 6 | 0 | 0 |


### Interpretation

The added five remains between the outer extremes of positive and negative twelve. The predicted value at ninety is zero. The residual records the whole change.

## Record C · Common axial motion

What is the sign of the residual when a positive three is added to both tracks?

| Angle deg | At 20 mm | At 40 mm | Predicted µm | Difference µm | Outer residual µm | Abs residual |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 9 | 15 | 18 | 6 | -3 | 3 |
| 15 | 8.795555 | 14.59111 | 17.59111 | 5.795555 | -3 | 3 |
| 30 | 8.196152 | 13.392305 | 16.392305 | 5.196152 | -3 | 3 |
| 45 | 7.242641 | 11.485281 | 14.485281 | 4.242641 | -3 | 3 |
| 60 | 6 | 9 | 12 | 3 | -3 | 3 |
| 75 | 4.552914 | 6.105829 | 9.105829 | 1.552914 | -3 | 3 |
| 90 | 3 | 3 | 6 | 0 | -3 | 3 |
| 105 | 1.447086 | -0.105829 | 2.894171 | -1.552914 | -3 | 3 |
| 120 | 0 | -3 | 0 | -3 | -3 | 3 |
| 135 | -1.242641 | -5.485281 | -2.485281 | -4.242641 | -3 | 3 |
| 150 | -2.196152 | -7.392305 | -4.392305 | -5.196152 | -3 | 3 |
| 165 | -2.795555 | -8.59111 | -5.59111 | -5.795555 | -3 | 3 |
| 180 | -3 | -9 | -6 | -6 | -3 | 3 |
| 195 | -2.795555 | -8.59111 | -5.59111 | -5.795555 | -3 | 3 |
| 210 | -2.196152 | -7.392305 | -4.392305 | -5.196152 | -3 | 3 |
| 225 | -1.242641 | -5.485281 | -2.485281 | -4.242641 | -3 | 3 |
| 240 | 0 | -3 | 0 | -3 | -3 | 3 |
| 255 | 1.447086 | -0.105829 | 2.894171 | -1.552914 | -3 | 3 |
| 270 | 3 | 3 | 6 | 0 | -3 | 3 |
| 285 | 4.552914 | 6.105829 | 9.105829 | 1.552914 | -3 | 3 |
| 300 | 6 | 9 | 12 | 3 | -3 | 3 |
| 315 | 7.242641 | 11.485281 | 14.485281 | 4.242641 | -3 | 3 |
| 330 | 8.196152 | 13.392305 | 16.392305 | 5.196152 | -3 | 3 |
| 345 | 8.795555 | 14.59111 | 17.59111 | 5.795555 | -3 | 3 |
| 360 | 9 | 15 | 18 | 6 | -3 | 3 |


### Interpretation

Doubling the inner value doubles its offset too. The outer observation contains the offset only once. Subtracting the prediction gives minus three throughout.

## Exercise · Track phase change

Both tracks have the expected ranges. Show why the common plane prediction fails anyway.

| Angle deg | At 20 mm | At 40 mm | Predicted µm | Difference µm | Outer residual µm | Abs residual |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 6 | 8.485281 | 12 | 2.485281 | -3.514719 | 3.514719 |
| 15 | 5.795555 | 10.392305 | 11.59111 | 4.59675 | -1.198805 | 1.198805 |
| 30 | 5.196152 | 11.59111 | 10.392305 | 6.394957 | 1.198805 | 1.198805 |
| 45 | 4.242641 | 12 | 8.485281 | 7.757359 | 3.514719 | 3.514719 |
| 60 | 3 | 11.59111 | 6 | 8.59111 | 5.59111 | 5.59111 |
| 75 | 1.552914 | 10.392305 | 3.105829 | 8.839391 | 7.286476 | 7.286476 |
| 90 | 0 | 8.485281 | 0 | 8.485281 | 8.485281 | 8.485281 |
| 105 | -1.552914 | 6 | -3.105829 | 7.552914 | 9.105829 | 9.105829 |
| 120 | -3 | 3.105829 | -6 | 6.105829 | 9.105829 | 9.105829 |
| 135 | -4.242641 | 0 | -8.485281 | 4.242641 | 8.485281 | 8.485281 |
| 150 | -5.196152 | -3.105829 | -10.392305 | 2.090324 | 7.286476 | 7.286476 |
| 165 | -5.795555 | -6 | -11.59111 | -0.204445 | 5.59111 | 5.59111 |
| 180 | -6 | -8.485281 | -12 | -2.485281 | 3.514719 | 3.514719 |
| 195 | -5.795555 | -10.392305 | -11.59111 | -4.59675 | 1.198805 | 1.198805 |
| 210 | -5.196152 | -11.59111 | -10.392305 | -6.394957 | -1.198805 | 1.198805 |
| 225 | -4.242641 | -12 | -8.485281 | -7.757359 | -3.514719 | 3.514719 |
| 240 | -3 | -11.59111 | -6 | -8.59111 | -5.59111 | 5.59111 |
| 255 | -1.552914 | -10.392305 | -3.105829 | -8.839391 | -7.286476 | 7.286476 |
| 270 | 0 | -8.485281 | 0 | -8.485281 | -8.485281 | 8.485281 |
| 285 | 1.552914 | -6 | 3.105829 | -7.552914 | -9.105829 | 9.105829 |
| 300 | 3 | -3.105829 | 6 | -6.105829 | -9.105829 | 9.105829 |
| 315 | 4.242641 | 0 | 8.485281 | -4.242641 | -8.485281 | 8.485281 |
| 330 | 5.196152 | 3.105829 | 10.392305 | -2.090324 | -7.286476 | 7.286476 |
| 345 | 5.795555 | 6 | 11.59111 | 0.204445 | -5.59111 | 5.59111 |
| 360 | 6 | 8.485281 | 12 | 2.485281 | -3.514719 | 3.514719 |


### Worked answer

At ninety degrees the inner reading is zero. The outer reading is about 8.4853. The high point has moved through 45 degrees. A single plane with the stated registration cannot explain both phases.
