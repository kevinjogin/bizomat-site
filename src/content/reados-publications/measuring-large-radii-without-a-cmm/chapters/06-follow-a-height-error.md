---
book: measuring-large-radii-without-a-cmm
chapterSlug: follow-a-height-error
order: 6
title: "Follow a height error"
description: "Separate the effects of height, diameter and span on the radius inferred from one setup."
draft: false
---

The inspectors return to the two original heights. The difference is only two divisions on one of their instruments. Whether that is small depends on which dimension the drawing controls. A notebook full of radius digits can hide the effect of moving one division.

## Reduce the perturbed reading in full

Keep the outside span at 110 and the diameter at ten. The higher observation gives a rise of 5.020. Divide 2500 by twice that rise, then add half the rise and the roll radius. The result is 256.513984 to six decimal places. At a height of 14.980 the same arithmetic gives about 258.494. The two departures about 257.5 differ slightly in magnitude.

Write the centre expression as b squared divided by twice h, plus half h. Increasing h reduces the first term and increases the second. Near the working point their combined rate is one half minus b squared divided by twice h squared. Substitution gives minus 49.5 millimetres of radius per millimetre of height.

## Change one entry with care

The rate with respect to half spacing is b divided by h, here ten. Outside span enters at half strength, so its rate is five. The diameter field is more interesting. Increasing it shortens the half spacing, reduces the rise and increases the final allowance. The three contributions per millimetre are minus five, positive 49.5 and positive one half. Together they give positive 45.

This last test represents editing a recorded diameter while holding two observations fixed. Physically changing the rolls under a template would also change the observed height. The worksheet answers a question about a mistaken entry. A replacement pair needs a fresh observation.

## Locate the shared source

If one scale error moves two entries together, alter those entries together when exploring its effect. A common additive displacement of H and L partly cancels here. A common scale factor is a different experiment. Multiplying every length by the same factor multiplies the recovered radius by that factor because the numerator scales twice and the denominator once.

These trials are sensitivity checks. The chosen shifts have no assigned probability or frequency. A defensible uncertainty evaluation would also need evidence about the instruments, alignment, repeatability and dependencies in the actual method.

Review the preceding method in [Choose the contact span](/reados/publications/measuring-large-radii-without-a-cmm/choose-the-contact-span/).

```figure
type: layers
title: From held inputs to radius movement
caption: Separate the effects of height, diameter and span on the radius inferred from one setup.
- Locate | Held inputs
- Establish | Changed readings
- Check | Radius movement
```

```figure
type: svg
title: Height alone
caption: Radius change mm against shift in the height alone worksheet. Lines connect simulated observations.
alt: The plotted values range from -2.20743 to 2.24793. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Radius change mm</text>
<text class="txs" x="3" y="70">2.7826</text>
<text class="txs" x="3" y="178">-2.7421</text>
<text class="txs" x="82" y="193">-0.045</text>
<text class="txs" x="388" y="193">0.045</text>
<text class="txs" x="172" y="220">Shift</text>
<path class="la" d="M90.00 77.45 L99.72 79.91 L109.44 82.37 L119.17 84.83 L128.89 87.29 L138.61 89.74 L148.33 92.19 L167.78 97.08 L187.22 101.96 L206.67 106.84 L226.11 111.70 L245.56 116.55 L265.00 121.40 L284.44 126.23 L303.89 131.05 L323.33 135.87 L342.78 140.67 L362.22 145.47 L381.67 150.25 L391.39 152.64 L401.11 155.03 L410.83 157.41 L420.56 159.79 L430.28 162.17 L440.00 164.55"/>
<circle class="bxa" cx="90.00" cy="77.45" r="3"/>
<circle class="bxa" cx="99.72" cy="79.91" r="3"/>
<circle class="bxa" cx="109.44" cy="82.37" r="3"/>
<circle class="bxa" cx="119.17" cy="84.83" r="3"/>
<circle class="bxa" cx="128.89" cy="87.29" r="3"/>
<circle class="bxa" cx="138.61" cy="89.74" r="3"/>
<circle class="bxa" cx="148.33" cy="92.19" r="3"/>
<circle class="bxa" cx="167.78" cy="97.08" r="3"/>
<circle class="bxa" cx="187.22" cy="101.96" r="3"/>
<circle class="bxa" cx="206.67" cy="106.84" r="3"/>
<circle class="bxa" cx="226.11" cy="111.70" r="3"/>
<circle class="bxa" cx="245.56" cy="116.55" r="3"/>
<circle class="bxa" cx="265.00" cy="121.40" r="3"/>
<circle class="bxa" cx="284.44" cy="126.23" r="3"/>
<circle class="bxa" cx="303.89" cy="131.05" r="3"/>
<circle class="bxa" cx="323.33" cy="135.87" r="3"/>
<circle class="bxa" cx="342.78" cy="140.67" r="3"/>
<circle class="bxa" cx="362.22" cy="145.47" r="3"/>
<circle class="bxa" cx="381.67" cy="150.25" r="3"/>
<circle class="bxa" cx="391.39" cy="152.64" r="3"/>
<circle class="bxa" cx="401.11" cy="155.03" r="3"/>
<circle class="bxa" cx="410.83" cy="157.41" r="3"/>
<circle class="bxa" cx="420.56" cy="159.79" r="3"/>
<circle class="bxa" cx="430.28" cy="162.17" r="3"/>
<circle class="bxa" cx="440.00" cy="164.55" r="3"/>
```

## Use the last column to estimate a slope

Choose two rows the same distance either side of zero shift. Subtract the lower shift result from the higher shift result, keeping the signs on the changes. Divide by the full distance between those shifts. Repeat with a wider pair and compare. A changing estimate can indicate curvature in the response or rounding in a small difference. The central row provides a separate check. Its change must vanish in every experiment. A nonzero entry there would suggest that a supposedly fixed input has also changed between sheets.

## Record A · Height alone

Estimate the central response per millimetre from equal positive and negative shifts.

| Shift | Outside L | Roll D | Height | Positive h | Surface R | Change |
| --- | --- | --- | --- | --- | --- | --- |
| -0.045000 | 110 | 10 | 14.955000 | 4.955000 | 259.747934 | 2.247934 |
| -0.042500 | 110 | 10 | 14.957500 | 4.957500 | 259.621967 | 2.121967 |
| -0.040000 | 110 | 10 | 14.960000 | 4.960000 | 259.496129 | 1.996129 |
| -0.037500 | 110 | 10 | 14.962500 | 4.962500 | 259.370419 | 1.870419 |
| -0.035000 | 110 | 10 | 14.965000 | 4.965000 | 259.244836 | 1.744836 |
| -0.032500 | 110 | 10 | 14.967500 | 4.967500 | 259.119382 | 1.619382 |
| -0.030000 | 110 | 10 | 14.970000 | 4.970000 | 258.994054 | 1.494054 |
| -0.025000 | 110 | 10 | 14.975000 | 4.975000 | 258.743781 | 1.243781 |
| -0.020000 | 110 | 10 | 14.980000 | 4.980000 | 258.494016 | 0.994016 |
| -0.015000 | 110 | 10 | 14.985000 | 4.985000 | 258.244757 | 0.744757 |
| -0.010000 | 110 | 10 | 14.990000 | 4.990000 | 257.996002 | 0.496002 |
| -0.005000 | 110 | 10 | 14.995000 | 4.995000 | 257.747750 | 0.247750 |
| 0.000000 | 110 | 10 | 15.000000 | 5.000000 | 257.500000 | 0.000000 |
| 0.005000 | 110 | 10 | 15.005000 | 5.005000 | 257.252750 | -0.247250 |
| 0.010000 | 110 | 10 | 15.010000 | 5.010000 | 257.005998 | -0.494002 |
| 0.015000 | 110 | 10 | 15.015000 | 5.015000 | 256.759743 | -0.740257 |
| 0.020000 | 110 | 10 | 15.020000 | 5.020000 | 256.513984 | -0.986016 |
| 0.025000 | 110 | 10 | 15.025000 | 5.025000 | 256.268719 | -1.231281 |
| 0.030000 | 110 | 10 | 15.030000 | 5.030000 | 256.023946 | -1.476054 |
| 0.032500 | 110 | 10 | 15.032500 | 5.032500 | 255.901744 | -1.598256 |
| 0.035000 | 110 | 10 | 15.035000 | 5.035000 | 255.779665 | -1.720335 |
| 0.037500 | 110 | 10 | 15.037500 | 5.037500 | 255.657708 | -1.842292 |
| 0.040000 | 110 | 10 | 15.040000 | 5.040000 | 255.535873 | -1.964127 |
| 0.042500 | 110 | 10 | 15.042500 | 5.042500 | 255.414160 | -2.085840 |
| 0.045000 | 110 | 10 | 15.045000 | 5.045000 | 255.292569 | -2.207431 |


### Interpretation

Subtract the radius at minus 0.005 from that at plus 0.005 and divide by 0.010. The result is close to minus 49.5. The sign describes the direction in which the estimate moves.

## Record B · Span alone

Why do the two ends of the shift series give almost equal and opposite changes?

| Shift | Outside L | Roll D | Height | Positive h | Surface R | Change |
| --- | --- | --- | --- | --- | --- | --- |
| -0.045000 | 109.955000 | 10 | 15 | 5 | 257.275051 | -0.224949 |
| -0.042500 | 109.957500 | 10 | 15 | 5 | 257.287545 | -0.212455 |
| -0.040000 | 109.960000 | 10 | 15 | 5 | 257.300040 | -0.199960 |
| -0.037500 | 109.962500 | 10 | 15 | 5 | 257.312535 | -0.187465 |
| -0.035000 | 109.965000 | 10 | 15 | 5 | 257.325031 | -0.174969 |
| -0.032500 | 109.967500 | 10 | 15 | 5 | 257.337526 | -0.162474 |
| -0.030000 | 109.970000 | 10 | 15 | 5 | 257.350022 | -0.149978 |
| -0.025000 | 109.975000 | 10 | 15 | 5 | 257.375016 | -0.124984 |
| -0.020000 | 109.980000 | 10 | 15 | 5 | 257.400010 | -0.099990 |
| -0.015000 | 109.985000 | 10 | 15 | 5 | 257.425006 | -0.074994 |
| -0.010000 | 109.990000 | 10 | 15 | 5 | 257.450002 | -0.049998 |
| -0.005000 | 109.995000 | 10 | 15 | 5 | 257.475001 | -0.024999 |
| 0.000000 | 110.000000 | 10 | 15 | 5 | 257.500000 | 0.000000 |
| 0.005000 | 110.005000 | 10 | 15 | 5 | 257.525001 | 0.025001 |
| 0.010000 | 110.010000 | 10 | 15 | 5 | 257.550003 | 0.050003 |
| 0.015000 | 110.015000 | 10 | 15 | 5 | 257.575006 | 0.075006 |
| 0.020000 | 110.020000 | 10 | 15 | 5 | 257.600010 | 0.100010 |
| 0.025000 | 110.025000 | 10 | 15 | 5 | 257.625016 | 0.125016 |
| 0.030000 | 110.030000 | 10 | 15 | 5 | 257.650023 | 0.150023 |
| 0.032500 | 110.032500 | 10 | 15 | 5 | 257.662526 | 0.162526 |
| 0.035000 | 110.035000 | 10 | 15 | 5 | 257.675031 | 0.175031 |
| 0.037500 | 110.037500 | 10 | 15 | 5 | 257.687535 | 0.187535 |
| 0.040000 | 110.040000 | 10 | 15 | 5 | 257.700040 | 0.200040 |
| 0.042500 | 110.042500 | 10 | 15 | 5 | 257.712545 | 0.212545 |
| 0.045000 | 110.045000 | 10 | 15 | 5 | 257.725051 | 0.225051 |


### Interpretation

The squared span contributes a small positive second order term on both sides. Around the centre the slope is five. The last digit carries some of the curvature.

## Record C · Diameter entry alone

A diameter entry rises by five micrometres. Which other dimensions are held on the slip?

| Shift | Outside L | Roll D | Height | Positive h | Surface R | Change |
| --- | --- | --- | --- | --- | --- | --- |
| -0.045000 | 110 | 9.955000 | 15 | 5.045000 | 255.493113 | -2.006887 |
| -0.042500 | 110 | 9.957500 | 15 | 5.042500 | 255.603664 | -1.896336 |
| -0.040000 | 110 | 9.960000 | 15 | 5.040000 | 255.714325 | -1.785675 |
| -0.037500 | 110 | 9.962500 | 15 | 5.037500 | 255.825097 | -1.674903 |
| -0.035000 | 110 | 9.965000 | 15 | 5.035000 | 255.935979 | -1.564021 |
| -0.032500 | 110 | 9.967500 | 15 | 5.032500 | 256.046971 | -1.453029 |
| -0.030000 | 110 | 9.970000 | 15 | 5.030000 | 256.158074 | -1.341926 |
| -0.025000 | 110 | 9.975000 | 15 | 5.025000 | 256.380613 | -1.119387 |
| -0.020000 | 110 | 9.980000 | 15 | 5.020000 | 256.603596 | -0.896404 |
| -0.015000 | 110 | 9.985000 | 15 | 5.015000 | 256.827025 | -0.672975 |
| -0.010000 | 110 | 9.990000 | 15 | 5.010000 | 257.050901 | -0.449099 |
| -0.005000 | 110 | 9.995000 | 15 | 5.005000 | 257.275225 | -0.224775 |
| 0.000000 | 110 | 10.000000 | 15 | 5.000000 | 257.500000 | 0.000000 |
| 0.005000 | 110 | 10.005000 | 15 | 4.995000 | 257.725226 | 0.225226 |
| 0.010000 | 110 | 10.010000 | 15 | 4.990000 | 257.950904 | 0.450904 |
| 0.015000 | 110 | 10.015000 | 15 | 4.985000 | 258.177037 | 0.677037 |
| 0.020000 | 110 | 10.020000 | 15 | 4.980000 | 258.403624 | 0.903624 |
| 0.025000 | 110 | 10.025000 | 15 | 4.975000 | 258.630669 | 1.130669 |
| 0.030000 | 110 | 10.030000 | 15 | 4.970000 | 258.858172 | 1.358172 |
| 0.032500 | 110 | 10.032500 | 15 | 4.967500 | 258.972095 | 1.472095 |
| 0.035000 | 110 | 10.035000 | 15 | 4.965000 | 259.086134 | 1.586134 |
| 0.037500 | 110 | 10.037500 | 15 | 4.962500 | 259.200287 | 1.700287 |
| 0.040000 | 110 | 10.040000 | 15 | 4.960000 | 259.314556 | 1.814556 |
| 0.042500 | 110 | 10.042500 | 15 | 4.957500 | 259.428941 | 1.928941 |
| 0.045000 | 110 | 10.045000 | 15 | 4.955000 | 259.543442 | 2.043442 |


### Interpretation

The outside reading and height stay fixed. The apparent change is about positive 0.2252 because the half spacing, rise and final radius correction all change together.

## Exercise · Coupled readings

A common error raises both height and outside reading by 0.005. Compare the actual change with the sum of the local slopes.

| Shift | Outside L | Roll D | Height | Positive h | Surface R | Change |
| --- | --- | --- | --- | --- | --- | --- |
| -0.045000 | 109.955000 | 10 | 14.955000 | 4.955000 | 259.520942 | 2.020942 |
| -0.042500 | 109.957500 | 10 | 14.957500 | 4.957500 | 259.407691 | 1.907691 |
| -0.040000 | 109.960000 | 10 | 14.960000 | 4.960000 | 259.294556 | 1.794556 |
| -0.037500 | 109.962500 | 10 | 14.962500 | 4.962500 | 259.181537 | 1.681537 |
| -0.035000 | 109.965000 | 10 | 14.965000 | 4.965000 | 259.068634 | 1.568634 |
| -0.032500 | 109.967500 | 10 | 14.967500 | 4.967500 | 258.955845 | 1.455845 |
| -0.030000 | 109.970000 | 10 | 14.970000 | 4.970000 | 258.843172 | 1.343172 |
| -0.025000 | 109.975000 | 10 | 14.975000 | 4.975000 | 258.618169 | 1.118169 |
| -0.020000 | 109.980000 | 10 | 14.980000 | 4.980000 | 258.393624 | 0.893624 |
| -0.015000 | 109.985000 | 10 | 14.985000 | 4.985000 | 258.169537 | 0.669537 |
| -0.010000 | 109.990000 | 10 | 14.990000 | 4.990000 | 257.945904 | 0.445904 |
| -0.005000 | 109.995000 | 10 | 14.995000 | 4.995000 | 257.722726 | 0.222726 |
| 0.000000 | 110.000000 | 10 | 15.000000 | 5.000000 | 257.500000 | 0.000000 |
| 0.005000 | 110.005000 | 10 | 15.005000 | 5.005000 | 257.277725 | -0.222275 |
| 0.010000 | 110.010000 | 10 | 15.010000 | 5.010000 | 257.055901 | -0.444099 |
| 0.015000 | 110.015000 | 10 | 15.015000 | 5.015000 | 256.834525 | -0.665475 |
| 0.020000 | 110.020000 | 10 | 15.020000 | 5.020000 | 256.613596 | -0.886404 |
| 0.025000 | 110.025000 | 10 | 15.025000 | 5.025000 | 256.393113 | -1.106887 |
| 0.030000 | 110.030000 | 10 | 15.030000 | 5.030000 | 256.173074 | -1.326926 |
| 0.032500 | 110.032500 | 10 | 15.032500 | 5.032500 | 256.063221 | -1.436779 |
| 0.035000 | 110.035000 | 10 | 15.035000 | 5.035000 | 255.953479 | -1.546521 |
| 0.037500 | 110.037500 | 10 | 15.037500 | 5.037500 | 255.843847 | -1.656153 |
| 0.040000 | 110.040000 | 10 | 15.040000 | 5.040000 | 255.734325 | -1.765675 |
| 0.042500 | 110.042500 | 10 | 15.042500 | 5.042500 | 255.624914 | -1.875086 |
| 0.045000 | 110.045000 | 10 | 15.045000 | 5.045000 | 255.515613 | -1.984387 |


### Worked answer

The slopes combine to minus 44.5. Multiplication predicts minus 0.2225. Full reduction gives about minus 0.2223. Keep both effects together when moving one shared input.
