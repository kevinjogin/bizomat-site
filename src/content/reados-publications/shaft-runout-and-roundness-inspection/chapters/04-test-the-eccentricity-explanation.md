---
book: shaft-runout-and-roundness-inspection
chapterSlug: test-the-eccentricity-explanation
order: 4
title: "Test the eccentricity explanation"
description: "Check the conditions behind a half range estimate using opposite readings and independent profile evidence."
draft: false
---

Someone writes sixteen micrometres of eccentricity beside the first range of 32. The arithmetic is easy to follow. What assumptions would make the division by two meaningful?

## Start with a perfect circle

Imagine a circular section whose centre is displaced from a fixed rotation axis by a distance e. With an ideal radial follower and the centre displacement directed towards the follower, the surface reaches its greatest distance along that line. Half a turn later the displacement points away. The two extreme distances differ by twice e for this ideal arrangement.

This reasoning uses true extremes and a circular section. It also assumes the rotation axis and contact geometry behave as modelled. A journal with shape error, reference motion or an interrupted track can produce similar indicator travel. Dividing a sampled range by two does not remove those terms.

## Test the simple wave

For the worksheets use a simplified projected displacement of twelve times the cosine of the angle, in micrometres. At an opposite position the cosine changes sign. Add the two readings. A pure centred wave gives zero. A fixed offset appears twice. Subtract the opposite reading instead and divide by two to preserve the first wave while cancelling the fixed offset.

Now add four times the cosine of twice the angle. A half turn advances this second component through a full cycle. It therefore appears twice in the sum. Replace it with three times the angular frequency and the extra signal cancels in the sum just like the original wave. A vanishing opposite sum cannot establish that only one frequency was present.

## Challenge the actual slip

At zero and 180 degrees the original observations add to four. At 45 and 225 they also add to four. At ninety and 270 they add to eleven. At 135 and 315 they add to twelve. A single constant offset on a pure projected wave would give the same sum at each pair. The recorded differences justify further investigation.

This arithmetic neither identifies a particular harmonic nor locates a physical fault. It tells the inspector which simple explanation has failed a check. Preserve the range as travel and leave eccentricity unassigned until the necessary geometry is verified.

In the comparison sheets the residual is the first reading less the proposed twelve micrometre cosine. The opposite column uses the same constructed profile half a turn away. Opposite pairs recur in reverse order in the second half of the sheet.

Review the preceding method in [Compare repeated sweeps](/reados/publications/shaft-runout-and-roundness-inspection/compare-repeated-sweeps/).

```figure
type: layers
title: From ideal circle to model residual
caption: Check the conditions behind a half range estimate using opposite readings and independent profile evidence.
- Locate | Ideal circle
- Establish | Opposite readings
- Check | Model residual
```

```figure
type: svg
title: Two cycles added
caption: Opposite sum µm against angle deg in the two cycles added worksheet. Lines connect simulated observations.
alt: The plotted values range from -8.00000 to 8.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Opposite sum µm</text>
<text class="txs" x="3" y="70">9.9200</text>
<text class="txs" x="3" y="178">-9.9200</text>
<text class="txs" x="82" y="193">0.000</text>
<text class="txs" x="388" y="193">360.000</text>
<text class="txs" x="172" y="220">Angle deg</text>
<path class="la" d="M90.00 77.45 L104.58 83.29 L119.17 99.23 L133.75 121.00 L148.33 142.77 L162.92 158.71 L177.50 164.55 L192.08 158.71 L206.67 142.77 L221.25 121.00 L235.83 99.23 L250.42 83.29 L265.00 77.45 L279.58 83.29 L294.17 99.23 L308.75 121.00 L323.33 142.77 L337.92 158.71 L352.50 164.55 L367.08 158.71 L381.67 142.77 L396.25 121.00 L410.83 99.23 L425.42 83.29 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="77.45" r="3"/>
<circle class="bxa" cx="104.58" cy="83.29" r="3"/>
<circle class="bxa" cx="119.17" cy="99.23" r="3"/>
<circle class="bxa" cx="133.75" cy="121.00" r="3"/>
<circle class="bxa" cx="148.33" cy="142.77" r="3"/>
<circle class="bxa" cx="162.92" cy="158.71" r="3"/>
<circle class="bxa" cx="177.50" cy="164.55" r="3"/>
<circle class="bxa" cx="192.08" cy="158.71" r="3"/>
<circle class="bxa" cx="206.67" cy="142.77" r="3"/>
<circle class="bxa" cx="221.25" cy="121.00" r="3"/>
<circle class="bxa" cx="235.83" cy="99.23" r="3"/>
<circle class="bxa" cx="250.42" cy="83.29" r="3"/>
<circle class="bxa" cx="265.00" cy="77.45" r="3"/>
<circle class="bxa" cx="279.58" cy="83.29" r="3"/>
<circle class="bxa" cx="294.17" cy="99.23" r="3"/>
<circle class="bxa" cx="308.75" cy="121.00" r="3"/>
<circle class="bxa" cx="323.33" cy="142.77" r="3"/>
<circle class="bxa" cx="337.92" cy="158.71" r="3"/>
<circle class="bxa" cx="352.50" cy="164.55" r="3"/>
<circle class="bxa" cx="367.08" cy="158.71" r="3"/>
<circle class="bxa" cx="381.67" cy="142.77" r="3"/>
<circle class="bxa" cx="396.25" cy="121.00" r="3"/>
<circle class="bxa" cx="410.83" cy="99.23" r="3"/>
<circle class="bxa" cx="425.42" cy="83.29" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Record A · Single wave

Which two columns should agree in the single wave case and why?

| Angle deg | First µm | Opposite µm | Half difference | Opposite sum µm | Ideal µm | Residual µm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 12 | -12 | 12 | 0 | 12 | 0 |
| 15 | 11.59111 | -11.59111 | 11.59111 | 0 | 11.59111 | 0 |
| 30 | 10.392305 | -10.392305 | 10.392305 | 0 | 10.392305 | 0 |
| 45 | 8.485281 | -8.485281 | 8.485281 | 0 | 8.485281 | 0 |
| 60 | 6 | -6 | 6 | 0 | 6 | 0 |
| 75 | 3.105829 | -3.105829 | 3.105829 | 0 | 3.105829 | 0 |
| 90 | 0 | 0 | 0 | 0 | 0 | 0 |
| 105 | -3.105829 | 3.105829 | -3.105829 | 0 | -3.105829 | 0 |
| 120 | -6 | 6 | -6 | 0 | -6 | 0 |
| 135 | -8.485281 | 8.485281 | -8.485281 | 0 | -8.485281 | 0 |
| 150 | -10.392305 | 10.392305 | -10.392305 | 0 | -10.392305 | 0 |
| 165 | -11.59111 | 11.59111 | -11.59111 | 0 | -11.59111 | 0 |
| 180 | -12 | 12 | -12 | 0 | -12 | 0 |
| 195 | -11.59111 | 11.59111 | -11.59111 | 0 | -11.59111 | 0 |
| 210 | -10.392305 | 10.392305 | -10.392305 | 0 | -10.392305 | 0 |
| 225 | -8.485281 | 8.485281 | -8.485281 | 0 | -8.485281 | 0 |
| 240 | -6 | 6 | -6 | 0 | -6 | 0 |
| 255 | -3.105829 | 3.105829 | -3.105829 | 0 | -3.105829 | 0 |
| 270 | 0 | 0 | 0 | 0 | 0 | 0 |
| 285 | 3.105829 | -3.105829 | 3.105829 | 0 | 3.105829 | 0 |
| 300 | 6 | -6 | 6 | 0 | 6 | 0 |
| 315 | 8.485281 | -8.485281 | 8.485281 | 0 | 8.485281 | 0 |
| 330 | 10.392305 | -10.392305 | 10.392305 | 0 | 10.392305 | 0 |
| 345 | 11.59111 | -11.59111 | 11.59111 | 0 | 11.59111 | 0 |
| 360 | 12 | -12 | 12 | 0 | 12 | 0 |


### Interpretation

The opposite reading is the negative of the first. Half their difference therefore returns the first value, which also matches the ideal prediction. The sum vanishes throughout.

## Record B · Shifted baseline

How can the constant offset be recovered from one opposite pair?

| Angle deg | First µm | Opposite µm | Half difference | Opposite sum µm | Ideal µm | Residual µm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 15 | -9 | 12 | 6 | 12 | 3 |
| 15 | 14.59111 | -8.59111 | 11.59111 | 6 | 11.59111 | 3 |
| 30 | 13.392305 | -7.392305 | 10.392305 | 6 | 10.392305 | 3 |
| 45 | 11.485281 | -5.485281 | 8.485281 | 6 | 8.485281 | 3 |
| 60 | 9 | -3 | 6 | 6 | 6 | 3 |
| 75 | 6.105829 | -0.105829 | 3.105829 | 6 | 3.105829 | 3 |
| 90 | 3 | 3 | 0 | 6 | 0 | 3 |
| 105 | -0.105829 | 6.105829 | -3.105829 | 6 | -3.105829 | 3 |
| 120 | -3 | 9 | -6 | 6 | -6 | 3 |
| 135 | -5.485281 | 11.485281 | -8.485281 | 6 | -8.485281 | 3 |
| 150 | -7.392305 | 13.392305 | -10.392305 | 6 | -10.392305 | 3 |
| 165 | -8.59111 | 14.59111 | -11.59111 | 6 | -11.59111 | 3 |
| 180 | -9 | 15 | -12 | 6 | -12 | 3 |
| 195 | -8.59111 | 14.59111 | -11.59111 | 6 | -11.59111 | 3 |
| 210 | -7.392305 | 13.392305 | -10.392305 | 6 | -10.392305 | 3 |
| 225 | -5.485281 | 11.485281 | -8.485281 | 6 | -8.485281 | 3 |
| 240 | -3 | 9 | -6 | 6 | -6 | 3 |
| 255 | -0.105829 | 6.105829 | -3.105829 | 6 | -3.105829 | 3 |
| 270 | 3 | 3 | 0 | 6 | 0 | 3 |
| 285 | 6.105829 | -0.105829 | 3.105829 | 6 | 3.105829 | 3 |
| 300 | 9 | -3 | 6 | 6 | 6 | 3 |
| 315 | 11.485281 | -5.485281 | 8.485281 | 6 | 8.485281 | 3 |
| 330 | 13.392305 | -7.392305 | 10.392305 | 6 | 10.392305 | 3 |
| 345 | 14.59111 | -8.59111 | 11.59111 | 6 | 11.59111 | 3 |
| 360 | 15 | -9 | 12 | 6 | 12 | 3 |


### Interpretation

The opposite sum stays at six. Divide it by two to recover three. The opposite half difference still follows the original twelve micrometre wave.

## Record C · Two cycles added

Locate two positions where the opposing sum changes sign between them. What does this challenge?

| Angle deg | First µm | Opposite µm | Half difference | Opposite sum µm | Ideal µm | Residual µm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 16 | -8 | 12 | 8 | 12 | 4 |
| 15 | 15.055212 | -8.127008 | 11.59111 | 6.928203 | 11.59111 | 3.464102 |
| 30 | 12.392305 | -8.392305 | 10.392305 | 4 | 10.392305 | 2 |
| 45 | 8.485281 | -8.485281 | 8.485281 | 0 | 8.485281 | 0 |
| 60 | 4 | -8 | 6 | -4 | 6 | -2 |
| 75 | -0.358273 | -6.56993 | 3.105829 | -6.928203 | 3.105829 | -3.464102 |
| 90 | -4 | -4 | 0 | -8 | 0 | -4 |
| 105 | -6.56993 | -0.358273 | -3.105829 | -6.928203 | -3.105829 | -3.464102 |
| 120 | -8 | 4 | -6 | -4 | -6 | -2 |
| 135 | -8.485281 | 8.485281 | -8.485281 | 0 | -8.485281 | 0 |
| 150 | -8.392305 | 12.392305 | -10.392305 | 4 | -10.392305 | 2 |
| 165 | -8.127008 | 15.055212 | -11.59111 | 6.928203 | -11.59111 | 3.464102 |
| 180 | -8 | 16 | -12 | 8 | -12 | 4 |
| 195 | -8.127008 | 15.055212 | -11.59111 | 6.928203 | -11.59111 | 3.464102 |
| 210 | -8.392305 | 12.392305 | -10.392305 | 4 | -10.392305 | 2 |
| 225 | -8.485281 | 8.485281 | -8.485281 | 0 | -8.485281 | 0 |
| 240 | -8 | 4 | -6 | -4 | -6 | -2 |
| 255 | -6.56993 | -0.358273 | -3.105829 | -6.928203 | -3.105829 | -3.464102 |
| 270 | -4 | -4 | 0 | -8 | 0 | -4 |
| 285 | -0.358273 | -6.56993 | 3.105829 | -6.928203 | 3.105829 | -3.464102 |
| 300 | 4 | -8 | 6 | -4 | 6 | -2 |
| 315 | 8.485281 | -8.485281 | 8.485281 | 0 | 8.485281 | 0 |
| 330 | 12.392305 | -8.392305 | 10.392305 | 4 | 10.392305 | 2 |
| 345 | 15.055212 | -8.127008 | 11.59111 | 6.928203 | 11.59111 | 3.464102 |
| 360 | 16 | -8 | 12 | 8 | 12 | 4 |


### Interpretation

At zero the sum is positive eight. At ninety it is negative eight. A constant baseline alone cannot account for that reversal. The second cycle survives addition.

## Exercise · Three cycles added

The opposite sums all vanish. Find a reading that disproves the proposed pure twelve micrometre cosine anyway.

| Angle deg | First µm | Opposite µm | Half difference | Opposite sum µm | Ideal µm | Residual µm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 16 | -16 | 16 | 0 | 12 | 4 |
| 15 | 14.419537 | -14.419537 | 14.419537 | 0 | 11.59111 | 2.828427 |
| 30 | 10.392305 | -10.392305 | 10.392305 | 0 | 10.392305 | 0 |
| 45 | 5.656854 | -5.656854 | 5.656854 | 0 | 8.485281 | -2.828427 |
| 60 | 2 | -2 | 2 | 0 | 6 | -4 |
| 75 | 0.277401 | -0.277401 | 0.277401 | 0 | 3.105829 | -2.828427 |
| 90 | 0 | 0 | 0 | 0 | 0 | 0 |
| 105 | -0.277401 | 0.277401 | -0.277401 | 0 | -3.105829 | 2.828427 |
| 120 | -2 | 2 | -2 | 0 | -6 | 4 |
| 135 | -5.656854 | 5.656854 | -5.656854 | 0 | -8.485281 | 2.828427 |
| 150 | -10.392305 | 10.392305 | -10.392305 | 0 | -10.392305 | 0 |
| 165 | -14.419537 | 14.419537 | -14.419537 | 0 | -11.59111 | -2.828427 |
| 180 | -16 | 16 | -16 | 0 | -12 | -4 |
| 195 | -14.419537 | 14.419537 | -14.419537 | 0 | -11.59111 | -2.828427 |
| 210 | -10.392305 | 10.392305 | -10.392305 | 0 | -10.392305 | 0 |
| 225 | -5.656854 | 5.656854 | -5.656854 | 0 | -8.485281 | 2.828427 |
| 240 | -2 | 2 | -2 | 0 | -6 | 4 |
| 255 | -0.277401 | 0.277401 | -0.277401 | 0 | -3.105829 | 2.828427 |
| 270 | 0 | 0 | 0 | 0 | 0 | 0 |
| 285 | 0.277401 | -0.277401 | 0.277401 | 0 | 3.105829 | -2.828427 |
| 300 | 2 | -2 | 2 | 0 | 6 | -4 |
| 315 | 5.656854 | -5.656854 | 5.656854 | 0 | 8.485281 | -2.828427 |
| 330 | 10.392305 | -10.392305 | 10.392305 | 0 | 10.392305 | 0 |
| 345 | 14.419537 | -14.419537 | 14.419537 | 0 | 11.59111 | 2.828427 |
| 360 | 16 | -16 | 16 | 0 | 12 | 4 |


### Worked answer

At zero degrees the observation is sixteen and the proposed cosine is twelve. The extra four has a partner of opposite sign across the shaft. Adding opposite readings cancels both odd components.
