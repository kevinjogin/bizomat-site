---
book: measuring-large-radii-without-a-cmm
chapterSlug: recover-a-concave-radius
order: 3
title: "Recover a concave radius"
description: "Build a right triangle through the roll centres and restore the surface radius."
draft: false
---

The first inspector has supplied three measurements. They are a ten millimetre roll diameter, an outside span of 110 and a plate height of fifteen. On the template itself there is no convenient point at which to put the centre of a large compass. We can locate that centre on paper.

```figure
type: svg
title: Internal contact
caption: The plate supports two equal rolls. The dashed line joins their centres. Vertical separation is exaggerated.
alt: The central surface lies above the tops of the two rolls.
viewbox: 0 0 500 240
body:
<path class="la" d="M30 160H470"/>
<circle class="lf" cx="99" cy="125" r="35"/>
<circle class="lf" cx="401" cy="125" r="35"/>
<path class="lf dsh" d="M99 125H401"/>
<path class="la" d="M55 111.474 A340.0125 340.0125 0 0 1 445 111.474"/>
<path class="lf" d="M250 50V160"/>
<text class="txs" x="259" y="105">H</text>
<text class="txs" x="215" y="179">Plate</text>
<text class="txs" x="178" y="212">Outside span L</text>
<path class="lf" d="M64 172V190H436V172"/>
```

## Use a smaller circle first

The common centre of curvature lies below the roll centre line in the end view. The distance from that centre to either roll centre is A. The template surface lies one roll radius further out. Imagine shrinking the template circle by five all round. Its new arc passes through both roll centres. At the middle it still rises five above their horizontal line because the original surface stood five above the roll tops.

Call that rise h. In the hollow setup h equals H minus D. The horizontal leg of the right triangle is b. Its vertical leg is A minus h. The hypotenuse is A. Pythagoras gives the square of b plus the square of the vertical leg equal to the square of A. Expand the bracket. Both copies of A squared cancel, leaving twice A times h equal to b squared plus h squared.

Divide the sum of the two squares by twice the rise. For this template the numerator is 2500 plus 25. The denominator is ten. The answer 252.5 locates the roll centres. Add the roll radius of five to recover the surface radius of 257.5.

## Run the calculation backwards

Take away the roll radius again. Square 252.5 and subtract the square of fifty. The positive square root gives 247.5. Subtract that from 252.5 to obtain the shallow rise of five. Add the diameter and the predicted plate height returns to fifteen. The other mathematical intersection of the circle belongs to the far side of the construction.

A common mistake drops the square of the rise as a small term. Here that shortcut gives 250 for the centre radius. It leaves an error of 2.5 in the surface result, larger than the entire disagreement between the inspectors. Keeping the full expression costs one multiplication.

## Where the arithmetic stops

A circular arc is an assumption in this calculation. A different curve could pass through the central observation while making the same two tangencies. The reverse calculation tests internal consistency. A useful challenge requires a fresh observation, such as another span on known sound material.

Use the outside span, common roll diameter and central height to recover the template radius. See the [BIZOMAT guide](/tools/arc-radius-rolls/) for the inputs and use the [calculator](/tools/?tool=arc-radius-rolls) to check the applicable step.

Review the preceding method in [Find the roll centres](/reados/publications/measuring-large-radii-without-a-cmm/find-the-roll-centres/).

```figure
type: layers
title: From half span to internal tangent
caption: Build a right triangle through the roll centres and restore the surface radius.
- Locate | Half span
- Establish | Rise above rolls
- Check | Internal tangent
```

```figure
type: svg
title: Ten millimetre pair
caption: Surface radius mm against outside l in the ten millimetre pair worksheet. Lines connect simulated observations.
alt: The plotted values range from 90.37940 to 489.94977. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Surface radius mm</text>
<text class="txs" x="3" y="70">537.8982</text>
<text class="txs" x="3" y="178">42.4310</text>
<text class="txs" x="82" y="193">65.000</text>
<text class="txs" x="388" y="193">155.000</text>
<text class="txs" x="172" y="220">Outside L</text>
<path class="la" d="M90.00 164.55 L99.72 162.97 L109.44 161.33 L119.17 159.64 L128.89 157.90 L138.61 156.09 L148.33 154.24 L167.78 150.38 L187.22 146.31 L206.67 142.04 L226.11 137.58 L245.56 132.94 L265.00 128.12 L284.44 123.12 L303.89 117.96 L323.33 112.63 L342.78 107.14 L362.22 101.49 L381.67 95.70 L391.39 92.75 L401.11 89.76 L410.83 86.73 L420.56 83.67 L430.28 80.58 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="99.72" cy="162.97" r="3"/>
<circle class="bxa" cx="109.44" cy="161.33" r="3"/>
<circle class="bxa" cx="119.17" cy="159.64" r="3"/>
<circle class="bxa" cx="128.89" cy="157.90" r="3"/>
<circle class="bxa" cx="138.61" cy="156.09" r="3"/>
<circle class="bxa" cx="148.33" cy="154.24" r="3"/>
<circle class="bxa" cx="167.78" cy="150.38" r="3"/>
<circle class="bxa" cx="187.22" cy="146.31" r="3"/>
<circle class="bxa" cx="206.67" cy="142.04" r="3"/>
<circle class="bxa" cx="226.11" cy="137.58" r="3"/>
<circle class="bxa" cx="245.56" cy="132.94" r="3"/>
<circle class="bxa" cx="265.00" cy="128.12" r="3"/>
<circle class="bxa" cx="284.44" cy="123.12" r="3"/>
<circle class="bxa" cx="303.89" cy="117.96" r="3"/>
<circle class="bxa" cx="323.33" cy="112.63" r="3"/>
<circle class="bxa" cx="342.78" cy="107.14" r="3"/>
<circle class="bxa" cx="362.22" cy="101.49" r="3"/>
<circle class="bxa" cx="381.67" cy="95.70" r="3"/>
<circle class="bxa" cx="391.39" cy="92.75" r="3"/>
<circle class="bxa" cx="401.11" cy="89.76" r="3"/>
<circle class="bxa" cx="410.83" cy="86.73" r="3"/>
<circle class="bxa" cx="420.56" cy="83.67" r="3"/>
<circle class="bxa" cx="430.28" cy="80.58" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Read the trials as independent problems

In the first two chapters the different spans belonged to one circle. The next four sheets are sets of separate geometry problems. Each line gives a new combination of height and span. The surface radius is free to change. Cover the last two columns, calculate both values and use the difference between them to check the roll allowance. In the plotted series the last point represents a different example from the first. Connecting them makes the arithmetic trend visible. It does not trace a physical surface.

## Record A · Ten millimetre pair

At 110 find the vertical leg below the roll centre line. How can you test it?

| Outside L | Roll D | Height | Half span | Positive h | Centre radius | Surface R |
| --- | --- | --- | --- | --- | --- | --- |
| 65 | 10 | 14.550000 | 27.500000 | 4.550000 | 85.379396 | 90.379396 |
| 67.500000 | 10 | 14.575000 | 28.750000 | 4.575000 | 92.622199 | 97.622199 |
| 70 | 10 | 14.600000 | 30.000000 | 4.600000 | 100.126087 | 105.126087 |
| 72.500000 | 10 | 14.625000 | 31.250000 | 4.625000 | 107.886824 | 112.886824 |
| 75 | 10 | 14.650000 | 32.500000 | 4.650000 | 115.900269 | 120.900269 |
| 77.500000 | 10 | 14.675000 | 33.750000 | 4.675000 | 124.162366 | 129.162366 |
| 80 | 10 | 14.700000 | 35.000000 | 4.700000 | 132.669149 | 137.669149 |
| 85 | 10 | 14.750000 | 37.500000 | 4.750000 | 150.401316 | 155.401316 |
| 90 | 10 | 14.800000 | 40.000000 | 4.800000 | 169.066667 | 174.066667 |
| 95 | 10 | 14.850000 | 42.500000 | 4.850000 | 188.636340 | 193.636340 |
| 100 | 10 | 14.900000 | 45.000000 | 4.900000 | 209.082653 | 214.082653 |
| 105 | 10 | 14.950000 | 47.500000 | 4.950000 | 230.379040 | 235.379040 |
| 110 | 10 | 15.000000 | 50.000000 | 5.000000 | 252.500000 | 257.500000 |
| 115 | 10 | 15.050000 | 52.500000 | 5.050000 | 275.421040 | 280.421040 |
| 120 | 10 | 15.100000 | 55.000000 | 5.100000 | 299.118627 | 304.118627 |
| 125 | 10 | 15.150000 | 57.500000 | 5.150000 | 323.570146 | 328.570146 |
| 130 | 10 | 15.200000 | 60.000000 | 5.200000 | 348.753846 | 353.753846 |
| 135 | 10 | 15.250000 | 62.500000 | 5.250000 | 374.648810 | 379.648810 |
| 140 | 10 | 15.300000 | 65.000000 | 5.300000 | 401.234906 | 406.234906 |
| 142.500000 | 10 | 15.325000 | 66.250000 | 5.325000 | 414.781045 | 419.781045 |
| 145 | 10 | 15.350000 | 67.500000 | 5.350000 | 428.492757 | 433.492757 |
| 147.500000 | 10 | 15.375000 | 68.750000 | 5.375000 | 442.367733 | 447.367733 |
| 150 | 10 | 15.400000 | 70.000000 | 5.400000 | 456.403704 | 461.403704 |
| 152.500000 | 10 | 15.425000 | 71.250000 | 5.425000 | 470.598445 | 475.598445 |
| 155 | 10 | 15.450000 | 72.500000 | 5.450000 | 484.949771 | 489.949771 |


### Interpretation

Subtract five from 252.5 to get 247.5. Combine that leg with fifty by Pythagoras. The hypotenuse must recover the centre radius before any surface allowance.

## Record B · Larger pair

Reconstruct the central triangle with the twelve millimetre pair. What would a single diameter substitution miss?

| Outside L | Roll D | Height | Half span | Positive h | Centre radius | Surface R |
| --- | --- | --- | --- | --- | --- | --- |
| 65 | 12 | 17.550000 | 26.500000 | 5.550000 | 66.040766 | 72.040766 |
| 67.500000 | 12 | 17.575000 | 27.750000 | 5.575000 | 71.851401 | 77.851401 |
| 70 | 12 | 17.600000 | 29.000000 | 5.600000 | 77.889286 | 83.889286 |
| 72.500000 | 12 | 17.625000 | 30.250000 | 5.625000 | 84.151389 | 90.151389 |
| 75 | 12 | 17.650000 | 31.500000 | 5.650000 | 90.634735 | 96.634735 |
| 77.500000 | 12 | 17.675000 | 32.750000 | 5.675000 | 97.336399 | 103.336399 |
| 80 | 12 | 17.700000 | 34.000000 | 5.700000 | 104.253509 | 110.253509 |
| 85 | 12 | 17.750000 | 36.500000 | 5.750000 | 118.722826 | 124.722826 |
| 90 | 12 | 17.800000 | 39.000000 | 5.800000 | 134.020690 | 140.020690 |
| 95 | 12 | 17.850000 | 41.500000 | 5.850000 | 150.125855 | 156.125855 |
| 100 | 12 | 17.900000 | 44.000000 | 5.900000 | 167.017797 | 173.017797 |
| 105 | 12 | 17.950000 | 46.500000 | 5.950000 | 184.676681 | 190.676681 |
| 110 | 12 | 18.000000 | 49.000000 | 6.000000 | 203.083333 | 209.083333 |
| 115 | 12 | 18.050000 | 51.500000 | 6.050000 | 222.219215 | 228.219215 |
| 120 | 12 | 18.100000 | 54.000000 | 6.100000 | 242.066393 | 248.066393 |
| 125 | 12 | 18.150000 | 56.500000 | 6.150000 | 262.607520 | 268.607520 |
| 130 | 12 | 18.200000 | 59.000000 | 6.200000 | 283.825806 | 289.825806 |
| 135 | 12 | 18.250000 | 61.500000 | 6.250000 | 305.705000 | 311.705000 |
| 140 | 12 | 18.300000 | 64.000000 | 6.300000 | 328.229365 | 334.229365 |
| 142.500000 | 12 | 18.325000 | 65.250000 | 6.325000 | 339.728706 | 345.728706 |
| 145 | 12 | 18.350000 | 66.500000 | 6.350000 | 351.383661 | 357.383661 |
| 147.500000 | 12 | 18.375000 | 67.750000 | 6.375000 | 363.192402 | 369.192402 |
| 150 | 12 | 18.400000 | 69.000000 | 6.400000 | 375.153125 | 381.153125 |
| 152.500000 | 12 | 18.425000 | 70.250000 | 6.425000 | 387.264056 | 393.264056 |
| 155 | 12 | 18.450000 | 71.500000 | 6.450000 | 399.523450 | 405.523450 |


### Interpretation

At 110 the half span falls to 49 and the rise is six. The centre radius is 203.0833 and adding six gives 209.0833. The diameter sets both triangle legs and the correction.

## Record C · Small pair

Which central example produces a larger radius despite the smaller rolls? Explain the influence of rise.

| Outside L | Roll D | Height | Half span | Positive h | Centre radius | Surface R |
| --- | --- | --- | --- | --- | --- | --- |
| 65 | 8 | 11.550000 | 28.500000 | 3.550000 | 116.176408 | 120.176408 |
| 67.500000 | 8 | 11.575000 | 29.750000 | 3.575000 | 125.572465 | 129.572465 |
| 70 | 8 | 11.600000 | 31.000000 | 3.600000 | 135.272222 | 139.272222 |
| 72.500000 | 8 | 11.625000 | 32.250000 | 3.625000 | 145.269397 | 149.269397 |
| 75 | 8 | 11.650000 | 33.500000 | 3.650000 | 155.557877 | 159.557877 |
| 77.500000 | 8 | 11.675000 | 34.750000 | 3.675000 | 166.131718 | 170.131718 |
| 80 | 8 | 11.700000 | 36.000000 | 3.700000 | 176.985135 | 180.985135 |
| 85 | 8 | 11.750000 | 38.500000 | 3.750000 | 199.508333 | 203.508333 |
| 90 | 8 | 11.800000 | 41.000000 | 3.800000 | 223.084211 | 227.084211 |
| 95 | 8 | 11.850000 | 43.500000 | 3.850000 | 247.671753 | 251.671753 |
| 100 | 8 | 11.900000 | 46.000000 | 3.900000 | 273.232051 | 277.232051 |
| 105 | 8 | 11.950000 | 48.500000 | 3.950000 | 299.728165 | 303.728165 |
| 110 | 8 | 12.000000 | 51.000000 | 4.000000 | 327.125000 | 331.125000 |
| 115 | 8 | 12.050000 | 53.500000 | 4.050000 | 355.389198 | 359.389198 |
| 120 | 8 | 12.100000 | 56.000000 | 4.100000 | 384.489024 | 388.489024 |
| 125 | 8 | 12.150000 | 58.500000 | 4.150000 | 414.394277 | 418.394277 |
| 130 | 8 | 12.200000 | 61.000000 | 4.200000 | 445.076190 | 449.076190 |
| 135 | 8 | 12.250000 | 63.500000 | 4.250000 | 476.507353 | 480.507353 |
| 140 | 8 | 12.300000 | 66.000000 | 4.300000 | 508.661628 | 512.661628 |
| 142.500000 | 8 | 12.325000 | 67.250000 | 4.325000 | 525.002095 | 529.002095 |
| 145 | 8 | 12.350000 | 68.500000 | 4.350000 | 541.514080 | 545.514080 |
| 147.500000 | 8 | 12.375000 | 69.750000 | 4.375000 | 558.194643 | 562.194643 |
| 150 | 8 | 12.400000 | 71.000000 | 4.400000 | 575.040909 | 579.040909 |
| 152.500000 | 8 | 12.425000 | 72.250000 | 4.425000 | 592.050071 | 596.050071 |
| 155 | 8 | 12.450000 | 73.500000 | 4.450000 | 609.219382 | 613.219382 |


### Interpretation

Four millimetres divides the squared half span through twice the rise. With 51 as the half span the centre radius reaches 327.125. The extra four brings it to 331.125.

## Exercise · Wide rolls

For the fourteen millimetre pair use the central height to predict radius. Then recover the outside measurement from your result.

| Outside L | Roll D | Height | Half span | Positive h | Centre radius | Surface R |
| --- | --- | --- | --- | --- | --- | --- |
| 65 | 14 | 20.550000 | 25.500000 | 6.550000 | 52.912405 | 59.912405 |
| 67.500000 | 14 | 20.575000 | 26.750000 | 6.575000 | 57.702899 | 64.702899 |
| 70 | 14 | 20.600000 | 28.000000 | 6.600000 | 62.693939 | 69.693939 |
| 72.500000 | 14 | 20.625000 | 29.250000 | 6.625000 | 67.883255 | 74.883255 |
| 75 | 14 | 20.650000 | 30.500000 | 6.650000 | 73.268609 | 80.268609 |
| 77.500000 | 14 | 20.675000 | 31.750000 | 6.675000 | 78.847800 | 85.847800 |
| 80 | 14 | 20.700000 | 33.000000 | 6.700000 | 84.618657 | 91.618657 |
| 85 | 14 | 20.750000 | 35.500000 | 6.750000 | 96.726852 | 103.726852 |
| 90 | 14 | 20.800000 | 38.000000 | 6.800000 | 109.576471 | 116.576471 |
| 95 | 14 | 20.850000 | 40.500000 | 6.850000 | 123.151277 | 130.151277 |
| 100 | 14 | 20.900000 | 43.000000 | 6.900000 | 137.435507 | 144.435507 |
| 105 | 14 | 20.950000 | 45.500000 | 6.950000 | 152.413849 | 159.413849 |
| 110 | 14 | 21.000000 | 48.000000 | 7.000000 | 168.071429 | 175.071429 |
| 115 | 14 | 21.050000 | 50.500000 | 7.050000 | 184.393794 | 191.393794 |
| 120 | 14 | 21.100000 | 53.000000 | 7.100000 | 201.366901 | 208.366901 |
| 125 | 14 | 21.150000 | 55.500000 | 7.150000 | 218.977098 | 225.977098 |
| 130 | 14 | 21.200000 | 58.000000 | 7.200000 | 237.211111 | 244.211111 |
| 135 | 14 | 21.250000 | 60.500000 | 7.250000 | 256.056034 | 263.056034 |
| 140 | 14 | 21.300000 | 63.000000 | 7.300000 | 275.499315 | 282.499315 |
| 142.500000 | 14 | 21.325000 | 64.250000 | 7.325000 | 285.441510 | 292.441510 |
| 145 | 14 | 21.350000 | 65.500000 | 7.350000 | 295.528741 | 302.528741 |
| 147.500000 | 14 | 21.375000 | 66.750000 | 7.375000 | 305.759534 | 312.759534 |
| 150 | 14 | 21.400000 | 68.000000 | 7.400000 | 316.132432 | 323.132432 |
| 152.500000 | 14 | 21.425000 | 69.250000 | 7.425000 | 326.646002 | 333.646002 |
| 155 | 14 | 21.450000 | 70.500000 | 7.450000 | 337.298826 | 344.298826 |


### Worked answer

Rise is seven and half span is 48. Divide the sum of their squares by fourteen and add seven to obtain about 175.0714. Remove seven, double the remainder, subtract seven and multiply by seven. The square root is 48. Double it and restore fourteen to recover 110.
