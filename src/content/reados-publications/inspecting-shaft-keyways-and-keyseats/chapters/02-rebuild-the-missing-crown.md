---
book: inspecting-shaft-keyways-and-keyseats
chapterSlug: rebuild-the-missing-crown
order: 2
title: "Rebuild the missing crown"
description: "Calculate the height lost across a centred chord and check it by a second construction."
draft: false
---

The original surface has been cut away over the middle of the seat. An inspector cannot put a contact on the missing crown. The intact circular section on either side supplies enough information to reconstruct its height under the assumptions of the training drawing.

```figure
type: svg
title: Reconstruct the upper chord
caption: Schematic section through the shaft. The dashed crown continues through the cut. The horizontal floor sets the bottom of the key.
alt: A flat floor lies below the chord between the side walls of a centred shaft groove.
viewbox: 0 0 500 240
body:
<path class="la" d="M220 34.606 A100 100 0 1 0 280 34.606 V79.212 H220 V34.606"/>
<path class="lf dsh" d="M220 34.606 A100 100 0 0 1 280 34.606 M220 34.606H280 M250 30V230"/>
<path class="lf" d="M280 79.212H379"/>
<text class="txs" x="383" y="83">Floor</text>
<path class="lf" d="M220 34.606H116"/>
<text class="txs" x="60" y="39">Chord</text>
<text class="txs" x="10" y="177">Opposite</text>
<text class="txs" x="10" y="193">surface</text>
<path class="lf" d="M88 190L131 230H250"/>
<path class="lf" d="M220 34.606L250 130L280 34.606"/>
<text class="txs" x="264" y="137">Axis</text>
```

## Construct half of the section

Let D be the shaft diameter and w the width between the parallel walls. Join the shaft centre to the upper intersection of the right wall with the original circle. That line has length D divided by two. The horizontal distance to the wall is half the width because the groove is centred.

The vertical leg of the triangle runs from the shaft centre up to the chord. Square the radius and remove the square of half the width. The square root of the remainder gives that leg. The missing height Y is the radius less the leg. Written using full dimensions, Y equals half the difference between D and the square root of D squared less w squared.

For the training shaft the radius is twenty and the half width six. The radial leg is the square root of 364, about 19.078784. The lost height is about 0.921216. As a quick closure test add that height back to the leg. Their sum must be twenty.

## Check the small difference another way

Multiply the difference of radius and leg by their sum. The product is the squared half width. Therefore divide 36 by twenty plus the square root of 364 to recover Y directly. This form keeps more useful digits when the groove is very narrow relative to the shaft.

Replacing the leg in that denominator with another full radius gives a convenient estimate of w squared divided by four times D. The denominator becomes too large. The result is always low for a nonzero width in this model. The estimate of 0.9000 misses enough here to matter in a close decision.

## Inspect the premise of symmetry

If the slot is displaced, the two walls lie different distances from the centre line. Their upper intersections are then at different heights. A horizontal floor has two different side depths even when the width is perfect. Repeating a centred calculation with more digits cannot restore the missing location information. Keep a separate observation of the groove position whenever symmetry is in question.

Review the preceding method in [Locate the depth origin](/reados/publications/inspecting-shaft-keyways-and-keyseats/locate-the-depth-origin/).

```figure
type: layers
title: From half width to missing height
caption: Calculate the height lost across a centred chord and check it by a second construction.
- Locate | Half width
- Establish | Radial leg
- Check | Missing height
```

```figure
type: svg
title: Forty millimetre shaft
caption: Missing height mm against width in the forty millimetre shaft worksheet. Lines connect simulated observations.
alt: The plotted values range from 0.35471 to 1.78085. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Missing height mm</text>
<text class="txs" x="3" y="70">1.9520</text>
<text class="txs" x="3" y="178">0.1836</text>
<text class="txs" x="82" y="193">7.500</text>
<text class="txs" x="388" y="193">16.500</text>
<text class="txs" x="172" y="220">Width</text>
<path class="la" d="M90.00 164.55 L99.72 163.07 L109.44 161.53 L119.17 159.95 L128.89 158.31 L138.61 156.63 L148.33 154.89 L167.78 151.26 L187.22 147.43 L206.67 143.38 L226.11 139.12 L245.56 134.64 L265.00 129.95 L284.44 125.04 L303.89 119.90 L323.33 114.54 L342.78 108.95 L362.22 103.13 L381.67 97.08 L391.39 93.96 L401.11 90.78 L410.83 87.54 L420.56 84.24 L430.28 80.88 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="99.72" cy="163.07" r="3"/>
<circle class="bxa" cx="109.44" cy="161.53" r="3"/>
<circle class="bxa" cx="119.17" cy="159.95" r="3"/>
<circle class="bxa" cx="128.89" cy="158.31" r="3"/>
<circle class="bxa" cx="138.61" cy="156.63" r="3"/>
<circle class="bxa" cx="148.33" cy="154.89" r="3"/>
<circle class="bxa" cx="167.78" cy="151.26" r="3"/>
<circle class="bxa" cx="187.22" cy="147.43" r="3"/>
<circle class="bxa" cx="206.67" cy="143.38" r="3"/>
<circle class="bxa" cx="226.11" cy="139.12" r="3"/>
<circle class="bxa" cx="245.56" cy="134.64" r="3"/>
<circle class="bxa" cx="265.00" cy="129.95" r="3"/>
<circle class="bxa" cx="284.44" cy="125.04" r="3"/>
<circle class="bxa" cx="303.89" cy="119.90" r="3"/>
<circle class="bxa" cx="323.33" cy="114.54" r="3"/>
<circle class="bxa" cx="342.78" cy="108.95" r="3"/>
<circle class="bxa" cx="362.22" cy="103.13" r="3"/>
<circle class="bxa" cx="381.67" cy="97.08" r="3"/>
<circle class="bxa" cx="391.39" cy="93.96" r="3"/>
<circle class="bxa" cx="401.11" cy="90.78" r="3"/>
<circle class="bxa" cx="410.83" cy="87.54" r="3"/>
<circle class="bxa" cx="420.56" cy="84.24" r="3"/>
<circle class="bxa" cx="430.28" cy="80.88" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Use the limiting cases

Imagine closing the width until the walls meet on the centre line. The vertical leg becomes the full radius and the missing height vanishes. Now let the width approach the diameter. The leg approaches zero and the missing height approaches a full radius. A calculation that returns a full diameter at that limit has probably lost the final division by two. These extremes check the algebra. They are outside the useful range of the training seat. The last record holds the width constant so that only the diameter changes between rows.

## Record A · Forty millimetre shaft

Estimate the error of the quick approximation at width twelve. Which way would it shift a predicted floor reading?

| Width | D | Half width | Radius | Radial leg | Height Y | Approximation |
| --- | --- | --- | --- | --- | --- | --- |
| 7.500000 | 40 | 3.750000 | 20.000000 | 19.645292 | 0.354708 | 0.351562 |
| 7.750000 | 40 | 3.875000 | 20.000000 | 19.621019 | 0.378981 | 0.375391 |
| 8.000000 | 40 | 4.000000 | 20.000000 | 19.595918 | 0.404082 | 0.400000 |
| 8.250000 | 40 | 4.125000 | 20.000000 | 19.569987 | 0.430013 | 0.425391 |
| 8.500000 | 40 | 4.250000 | 20.000000 | 19.543221 | 0.456779 | 0.451562 |
| 8.750000 | 40 | 4.375000 | 20.000000 | 19.515619 | 0.484381 | 0.478516 |
| 9.000000 | 40 | 4.500000 | 20.000000 | 19.487175 | 0.512825 | 0.506250 |
| 9.500000 | 40 | 4.750000 | 20.000000 | 19.427751 | 0.572249 | 0.564063 |
| 10.000000 | 40 | 5.000000 | 20.000000 | 19.364917 | 0.635083 | 0.625000 |
| 10.500000 | 40 | 5.250000 | 20.000000 | 19.298640 | 0.701360 | 0.689063 |
| 11.000000 | 40 | 5.500000 | 20.000000 | 19.228885 | 0.771115 | 0.756250 |
| 11.500000 | 40 | 5.750000 | 20.000000 | 19.155613 | 0.844387 | 0.826562 |
| 12.000000 | 40 | 6.000000 | 20.000000 | 19.078784 | 0.921216 | 0.900000 |
| 12.500000 | 40 | 6.250000 | 20.000000 | 18.998355 | 1.001645 | 0.976562 |
| 13.000000 | 40 | 6.500000 | 20.000000 | 18.914280 | 1.085720 | 1.056250 |
| 13.500000 | 40 | 6.750000 | 20.000000 | 18.826511 | 1.173489 | 1.139063 |
| 14.000000 | 40 | 7.000000 | 20.000000 | 18.734994 | 1.265006 | 1.225000 |
| 14.500000 | 40 | 7.250000 | 20.000000 | 18.639675 | 1.360325 | 1.314062 |
| 15.000000 | 40 | 7.500000 | 20.000000 | 18.540496 | 1.459504 | 1.406250 |
| 15.250000 | 40 | 7.625000 | 20.000000 | 18.489440 | 1.510560 | 1.453516 |
| 15.500000 | 40 | 7.750000 | 20.000000 | 18.437394 | 1.562606 | 1.501562 |
| 15.750000 | 40 | 7.875000 | 20.000000 | 18.384351 | 1.615649 | 1.550391 |
| 16.000000 | 40 | 8.000000 | 20.000000 | 18.330303 | 1.669697 | 1.600000 |
| 16.250000 | 40 | 8.125000 | 20.000000 | 18.275239 | 1.724761 | 1.650391 |
| 16.500000 | 40 | 8.250000 | 20.000000 | 18.219152 | 1.780848 | 1.701563 |


### Interpretation

The approximation misses about 0.0212 of height. Subtracting too little leaves a predicted floor reading too large by that amount.

## Record B · Narrow shaft

At the same width, why does the smaller shaft show more missing height?

| Width | D | Half width | Radius | Radial leg | Height Y | Approximation |
| --- | --- | --- | --- | --- | --- | --- |
| 7.500000 | 32 | 3.750000 | 16.000000 | 15.554340 | 0.445660 | 0.439453 |
| 7.750000 | 32 | 3.875000 | 16.000000 | 15.523671 | 0.476329 | 0.469238 |
| 8.000000 | 32 | 4.000000 | 16.000000 | 15.491933 | 0.508067 | 0.500000 |
| 8.250000 | 32 | 4.125000 | 16.000000 | 15.459119 | 0.540881 | 0.531738 |
| 8.500000 | 32 | 4.250000 | 16.000000 | 15.425223 | 0.574777 | 0.564453 |
| 8.750000 | 32 | 4.375000 | 16.000000 | 15.390236 | 0.609764 | 0.598145 |
| 9.000000 | 32 | 4.500000 | 16.000000 | 15.354153 | 0.645847 | 0.632812 |
| 9.500000 | 32 | 4.750000 | 16.000000 | 15.278662 | 0.721338 | 0.705078 |
| 10.000000 | 32 | 5.000000 | 16.000000 | 15.198684 | 0.801316 | 0.781250 |
| 10.500000 | 32 | 5.250000 | 16.000000 | 15.114149 | 0.885851 | 0.861328 |
| 11.000000 | 32 | 5.500000 | 16.000000 | 15.024979 | 0.975021 | 0.945312 |
| 11.500000 | 32 | 5.750000 | 16.000000 | 14.931092 | 1.068908 | 1.033203 |
| 12.000000 | 32 | 6.000000 | 16.000000 | 14.832397 | 1.167603 | 1.125000 |
| 12.500000 | 32 | 6.250000 | 16.000000 | 14.728798 | 1.271202 | 1.220703 |
| 13.000000 | 32 | 6.500000 | 16.000000 | 14.620192 | 1.379808 | 1.320312 |
| 13.500000 | 32 | 6.750000 | 16.000000 | 14.506464 | 1.493536 | 1.423828 |
| 14.000000 | 32 | 7.000000 | 16.000000 | 14.387495 | 1.612505 | 1.531250 |
| 14.500000 | 32 | 7.250000 | 16.000000 | 14.263152 | 1.736848 | 1.642578 |
| 15.000000 | 32 | 7.500000 | 16.000000 | 14.133294 | 1.866706 | 1.757812 |
| 15.250000 | 32 | 7.625000 | 16.000000 | 14.066250 | 1.933750 | 1.816895 |
| 15.500000 | 32 | 7.750000 | 16.000000 | 13.997768 | 2.002232 | 1.876953 |
| 15.750000 | 32 | 7.875000 | 16.000000 | 13.927827 | 2.072173 | 1.937988 |
| 16.000000 | 32 | 8.000000 | 16.000000 | 13.856406 | 2.143594 | 2.000000 |
| 16.250000 | 32 | 8.125000 | 16.000000 | 13.783482 | 2.216518 | 2.062988 |
| 16.500000 | 32 | 8.250000 | 16.000000 | 13.709030 | 2.290970 | 2.126953 |


### Interpretation

The six millimetre half chord consumes more of the available radius. The radial leg ends further below the original crown. At width twelve the difference from the forty millimetre example is about 0.2464.

## Record C · Large shaft

Does the shortcut improve for a sixty millimetre shaft at width twelve?

| Width | D | Half width | Radius | Radial leg | Height Y | Approximation |
| --- | --- | --- | --- | --- | --- | --- |
| 7.500000 | 60 | 3.750000 | 30.000000 | 29.764702 | 0.235298 | 0.234375 |
| 7.750000 | 60 | 3.875000 | 30.000000 | 29.748687 | 0.251313 | 0.250260 |
| 8.000000 | 60 | 4.000000 | 30.000000 | 29.732137 | 0.267863 | 0.266667 |
| 8.250000 | 60 | 4.125000 | 30.000000 | 29.715053 | 0.284947 | 0.283594 |
| 8.500000 | 60 | 4.250000 | 30.000000 | 29.697433 | 0.302567 | 0.301042 |
| 8.750000 | 60 | 4.375000 | 30.000000 | 29.679275 | 0.320725 | 0.319010 |
| 9.000000 | 60 | 4.500000 | 30.000000 | 29.660580 | 0.339420 | 0.337500 |
| 9.500000 | 60 | 4.750000 | 30.000000 | 29.621572 | 0.378428 | 0.376042 |
| 10.000000 | 60 | 5.000000 | 30.000000 | 29.580399 | 0.419601 | 0.416667 |
| 10.500000 | 60 | 5.250000 | 30.000000 | 29.537053 | 0.462947 | 0.459375 |
| 11.000000 | 60 | 5.500000 | 30.000000 | 29.491524 | 0.508476 | 0.504167 |
| 11.500000 | 60 | 5.750000 | 30.000000 | 29.443802 | 0.556198 | 0.551042 |
| 12.000000 | 60 | 6.000000 | 30.000000 | 29.393877 | 0.606123 | 0.600000 |
| 12.500000 | 60 | 6.250000 | 30.000000 | 29.341736 | 0.658264 | 0.651042 |
| 13.000000 | 60 | 6.500000 | 30.000000 | 29.287369 | 0.712631 | 0.704167 |
| 13.500000 | 60 | 6.750000 | 30.000000 | 29.230763 | 0.769237 | 0.759375 |
| 14.000000 | 60 | 7.000000 | 30.000000 | 29.171904 | 0.828096 | 0.816667 |
| 14.500000 | 60 | 7.250000 | 30.000000 | 29.110780 | 0.889220 | 0.876042 |
| 15.000000 | 60 | 7.500000 | 30.000000 | 29.047375 | 0.952625 | 0.937500 |
| 15.250000 | 60 | 7.625000 | 30.000000 | 29.014813 | 0.985187 | 0.969010 |
| 15.500000 | 60 | 7.750000 | 30.000000 | 28.981675 | 1.018325 | 1.001042 |
| 15.750000 | 60 | 7.875000 | 30.000000 | 28.947960 | 1.052040 | 1.033594 |
| 16.000000 | 60 | 8.000000 | 30.000000 | 28.913665 | 1.086335 | 1.066667 |
| 16.250000 | 60 | 8.125000 | 30.000000 | 28.878788 | 1.121212 | 1.100260 |
| 16.500000 | 60 | 8.250000 | 30.000000 | 28.843327 | 1.156673 | 1.134375 |


### Interpretation

The approximation now gives 0.6000 against about 0.6061. The smaller error still needs comparison with the intended decision. Use the exact value in the record.

## Exercise · Variable diameter

Here the width stays at twelve. Predict the direction of the height change as diameter increases and verify it without subtracting close numbers.

| Diameter | D | Half width | Radius | Radial leg | Height Y | Approximation |
| --- | --- | --- | --- | --- | --- | --- |
| 31 | 31 | 6.000000 | 15.500000 | 14.291606 | 1.208394 | 1.161290 |
| 31.500000 | 31.500000 | 6.000000 | 15.750000 | 14.562366 | 1.187634 | 1.142857 |
| 32 | 32 | 6.000000 | 16.000000 | 14.832397 | 1.167603 | 1.125000 |
| 32.500000 | 32.500000 | 6.000000 | 16.250000 | 15.101738 | 1.148262 | 1.107692 |
| 33 | 33 | 6.000000 | 16.500000 | 15.370426 | 1.129574 | 1.090909 |
| 33.500000 | 33.500000 | 6.000000 | 16.750000 | 15.638494 | 1.111506 | 1.074627 |
| 34 | 34 | 6.000000 | 17.000000 | 15.905974 | 1.094026 | 1.058824 |
| 35 | 35 | 6.000000 | 17.500000 | 16.439282 | 1.060718 | 1.028571 |
| 36 | 36 | 6.000000 | 18.000000 | 16.970563 | 1.029437 | 1.000000 |
| 37 | 37 | 6.000000 | 18.500000 | 17.500000 | 1.000000 | 0.972973 |
| 38 | 38 | 6.000000 | 19.000000 | 18.027756 | 0.972244 | 0.947368 |
| 39 | 39 | 6.000000 | 19.500000 | 18.553975 | 0.946025 | 0.923077 |
| 40 | 40 | 6.000000 | 20.000000 | 19.078784 | 0.921216 | 0.900000 |
| 41 | 41 | 6.000000 | 20.500000 | 19.602296 | 0.897704 | 0.878049 |
| 42 | 42 | 6.000000 | 21.000000 | 20.124612 | 0.875388 | 0.857143 |
| 43 | 43 | 6.000000 | 21.500000 | 20.645823 | 0.854177 | 0.837209 |
| 44 | 44 | 6.000000 | 22.000000 | 21.166010 | 0.833990 | 0.818182 |
| 45 | 45 | 6.000000 | 22.500000 | 21.685248 | 0.814752 | 0.800000 |
| 46 | 46 | 6.000000 | 23.000000 | 22.203603 | 0.796397 | 0.782609 |
| 46.500000 | 46.500000 | 6.000000 | 23.250000 | 22.462469 | 0.787531 | 0.774194 |
| 47 | 47 | 6.000000 | 23.500000 | 22.721136 | 0.778864 | 0.765957 |
| 47.500000 | 47.500000 | 6.000000 | 23.750000 | 22.979611 | 0.770389 | 0.757895 |
| 48 | 48 | 6.000000 | 24.000000 | 23.237900 | 0.762100 | 0.750000 |
| 48.500000 | 48.500000 | 6.000000 | 24.250000 | 23.496010 | 0.753990 | 0.742268 |
| 49 | 49 | 6.000000 | 24.500000 | 23.753947 | 0.746053 | 0.734694 |


### Worked answer

Divide the fixed squared half width of 36 by the sum of radius and radial leg. That sum grows steadily, so the missing height falls. At diameter forty the quotient returns 0.921216.
