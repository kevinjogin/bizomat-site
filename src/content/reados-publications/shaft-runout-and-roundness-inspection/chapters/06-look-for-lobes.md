---
book: shaft-runout-and-roundness-inspection
chapterSlug: look-for-lobes
order: 6
title: "Look for lobes"
description: "Compare radial profiles and diametral observations to see why an odd pattern can go undetected."
draft: false
---

The trainee measures several diameters across a separate roundness specimen and finds little variation. A profile trace from the training file shows three pronounced high regions. The apparent contradiction comes from pairing points on opposite sides of the section.

## Construct a radial profile

Begin with a nominal radius of twenty millimetres. Add a small radial deviation equal to five micrometres times the cosine of three times the angular position. The deviation reaches positive five at zero, 120 and 240 degrees. It reaches minus five halfway between these peaks. The total radial variation is ten micrometres.

At a point opposite the first mark, three times the angle has advanced by 540 degrees. Removing one complete cycle leaves a half turn. The sign reverses. A line through the reference centre therefore joins a positive contribution to an equal negative one. Adding the two radial distances produces forty millimetres throughout this model.

## Change the number of cycles

With two cycles per revolution, a half turn advances the signal by one full cycle. The two radial contributions now have the same sign. Their sum swings between minus ten and positive ten micrometres relative to nominal. Five cycles return to the cancellation behaviour of three. The parity of the order controls this simple opposing sum.

The last worksheet combines a three cycle contribution of amplitude five with a two cycle contribution of amplitude two. Adding opposite values leaves only twice the two cycle contribution. A modest variation in the sum can coexist with more pronounced changes of the separate radii.

## Keep the model distinct from the instrument

This exercise adds radial distances on a specified centre line. A real pair of opposed flat contacts follows supporting tangencies that may shift away from that line. A self centring bore gauge has its own contact geometry. The model explains loss of information. It is not a universal calibration equation for those instruments.

A sparse sample can also suggest the wrong number of peaks. Use an independently supported profile assessment with adequate angular detail before choosing a fixture conversion. The original two indicator sweeps provide no such confirmation by themselves.

In each table the base and radius columns are millimetres. The radial change, opposite change and summed departure are micrometres. Subtract the base radius before converting a radius column back to its small deviation. The last row closes the trace and represents the same direction as the first.

Review the preceding method in [Follow the face track](/reados/publications/shaft-runout-and-roundness-inspection/follow-the-face-track/).

```figure
type: layers
title: From angular profile to width response
caption: Compare radial profiles and diametral observations to see why an odd pattern can go undetected.
- Locate | Angular profile
- Establish | Opposing contribution
- Check | Width response
```

```figure
type: svg
title: Three lobes
caption: Radial change µm against angle deg in the three lobes worksheet. Lines connect simulated observations.
alt: The plotted values range from -5.00000 to 5.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Radial change µm</text>
<text class="txs" x="3" y="70">6.2000</text>
<text class="txs" x="3" y="178">-6.2000</text>
<text class="txs" x="82" y="193">0.000</text>
<text class="txs" x="388" y="193">360.000</text>
<text class="txs" x="172" y="220">Angle deg</text>
<path class="la" d="M90.00 77.45 L104.58 90.21 L119.17 121.00 L133.75 151.79 L148.33 164.55 L162.92 151.79 L177.50 121.00 L192.08 90.21 L206.67 77.45 L221.25 90.21 L235.83 121.00 L250.42 151.79 L265.00 164.55 L279.58 151.79 L294.17 121.00 L308.75 90.21 L323.33 77.45 L337.92 90.21 L352.50 121.00 L367.08 151.79 L381.67 164.55 L396.25 151.79 L410.83 121.00 L425.42 90.21 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="77.45" r="3"/>
<circle class="bxa" cx="104.58" cy="90.21" r="3"/>
<circle class="bxa" cx="119.17" cy="121.00" r="3"/>
<circle class="bxa" cx="133.75" cy="151.79" r="3"/>
<circle class="bxa" cx="148.33" cy="164.55" r="3"/>
<circle class="bxa" cx="162.92" cy="151.79" r="3"/>
<circle class="bxa" cx="177.50" cy="121.00" r="3"/>
<circle class="bxa" cx="192.08" cy="90.21" r="3"/>
<circle class="bxa" cx="206.67" cy="77.45" r="3"/>
<circle class="bxa" cx="221.25" cy="90.21" r="3"/>
<circle class="bxa" cx="235.83" cy="121.00" r="3"/>
<circle class="bxa" cx="250.42" cy="151.79" r="3"/>
<circle class="bxa" cx="265.00" cy="164.55" r="3"/>
<circle class="bxa" cx="279.58" cy="151.79" r="3"/>
<circle class="bxa" cx="294.17" cy="121.00" r="3"/>
<circle class="bxa" cx="308.75" cy="90.21" r="3"/>
<circle class="bxa" cx="323.33" cy="77.45" r="3"/>
<circle class="bxa" cx="337.92" cy="90.21" r="3"/>
<circle class="bxa" cx="352.50" cy="121.00" r="3"/>
<circle class="bxa" cx="367.08" cy="151.79" r="3"/>
<circle class="bxa" cx="381.67" cy="164.55" r="3"/>
<circle class="bxa" cx="396.25" cy="151.79" r="3"/>
<circle class="bxa" cx="410.83" cy="121.00" r="3"/>
<circle class="bxa" cx="425.42" cy="90.21" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Record A · Three lobes

At the first mark how much does the opposing sum reveal of the three lobe variation?

| Angle deg | Opposite deg | Base mm | Radius mm | Radial change µm | Opposite µm | Sum µm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 180 | 20 | 20.005 | 5 | -5 | 0 |
| 15 | 195 | 20 | 20.003536 | 3.535534 | -3.535534 | 0 |
| 30 | 210 | 20 | 20 | 0 | 0 | 0 |
| 45 | 225 | 20 | 19.996464 | -3.535534 | 3.535534 | 0 |
| 60 | 240 | 20 | 19.995 | -5 | 5 | 0 |
| 75 | 255 | 20 | 19.996464 | -3.535534 | 3.535534 | 0 |
| 90 | 270 | 20 | 20 | 0 | 0 | 0 |
| 105 | 285 | 20 | 20.003536 | 3.535534 | -3.535534 | 0 |
| 120 | 300 | 20 | 20.005 | 5 | -5 | 0 |
| 135 | 315 | 20 | 20.003536 | 3.535534 | -3.535534 | 0 |
| 150 | 330 | 20 | 20 | 0 | 0 | 0 |
| 165 | 345 | 20 | 19.996464 | -3.535534 | 3.535534 | 0 |
| 180 | 0 | 20 | 19.995 | -5 | 5 | 0 |
| 195 | 15 | 20 | 19.996464 | -3.535534 | 3.535534 | 0 |
| 210 | 30 | 20 | 20 | 0 | 0 | 0 |
| 225 | 45 | 20 | 20.003536 | 3.535534 | -3.535534 | 0 |
| 240 | 60 | 20 | 20.005 | 5 | -5 | 0 |
| 255 | 75 | 20 | 20.003536 | 3.535534 | -3.535534 | 0 |
| 270 | 90 | 20 | 20 | 0 | 0 | 0 |
| 285 | 105 | 20 | 19.996464 | -3.535534 | 3.535534 | 0 |
| 300 | 120 | 20 | 19.995 | -5 | 5 | 0 |
| 315 | 135 | 20 | 19.996464 | -3.535534 | 3.535534 | 0 |
| 330 | 150 | 20 | 20 | 0 | 0 | 0 |
| 345 | 165 | 20 | 20.003536 | 3.535534 | -3.535534 | 0 |
| 360 | 180 | 20 | 20.005 | 5 | -5 | 0 |


### Interpretation

The first contribution is positive five and the opposite one negative five. Their sum is zero. The individual radial deviations still span ten over the revolution.

## Record B · Two lobes

Compare the largest opposing sum with the radial amplitude for two lobes.

| Angle deg | Opposite deg | Base mm | Radius mm | Radial change µm | Opposite µm | Sum µm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 180 | 20 | 20.005 | 5 | 5 | 10 |
| 15 | 195 | 20 | 20.00433 | 4.330127 | 4.330127 | 8.660254 |
| 30 | 210 | 20 | 20.0025 | 2.5 | 2.5 | 5 |
| 45 | 225 | 20 | 20 | 0 | 0 | 0 |
| 60 | 240 | 20 | 19.9975 | -2.5 | -2.5 | -5 |
| 75 | 255 | 20 | 19.99567 | -4.330127 | -4.330127 | -8.660254 |
| 90 | 270 | 20 | 19.995 | -5 | -5 | -10 |
| 105 | 285 | 20 | 19.99567 | -4.330127 | -4.330127 | -8.660254 |
| 120 | 300 | 20 | 19.9975 | -2.5 | -2.5 | -5 |
| 135 | 315 | 20 | 20 | 0 | 0 | 0 |
| 150 | 330 | 20 | 20.0025 | 2.5 | 2.5 | 5 |
| 165 | 345 | 20 | 20.00433 | 4.330127 | 4.330127 | 8.660254 |
| 180 | 0 | 20 | 20.005 | 5 | 5 | 10 |
| 195 | 15 | 20 | 20.00433 | 4.330127 | 4.330127 | 8.660254 |
| 210 | 30 | 20 | 20.0025 | 2.5 | 2.5 | 5 |
| 225 | 45 | 20 | 20 | 0 | 0 | 0 |
| 240 | 60 | 20 | 19.9975 | -2.5 | -2.5 | -5 |
| 255 | 75 | 20 | 19.99567 | -4.330127 | -4.330127 | -8.660254 |
| 270 | 90 | 20 | 19.995 | -5 | -5 | -10 |
| 285 | 105 | 20 | 19.99567 | -4.330127 | -4.330127 | -8.660254 |
| 300 | 120 | 20 | 19.9975 | -2.5 | -2.5 | -5 |
| 315 | 135 | 20 | 20 | 0 | 0 | 0 |
| 330 | 150 | 20 | 20.0025 | 2.5 | 2.5 | 5 |
| 345 | 165 | 20 | 20.00433 | 4.330127 | 4.330127 | 8.660254 |
| 360 | 180 | 20 | 20.005 | 5 | 5 | 10 |


### Interpretation

The two contributions reinforce one another. Their largest sum is ten for an individual amplitude of five. The full range of the summed signal is twenty.

## Record C · Five lobes

Does cancellation depend on having exactly three lobes? Use the five lobe record to answer.

| Angle deg | Opposite deg | Base mm | Radius mm | Radial change µm | Opposite µm | Sum µm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 180 | 20 | 20.005 | 5 | -5 | 0 |
| 15 | 195 | 20 | 20.001294 | 1.294095 | -1.294095 | 0 |
| 30 | 210 | 20 | 19.99567 | -4.330127 | 4.330127 | 0 |
| 45 | 225 | 20 | 19.996464 | -3.535534 | 3.535534 | 0 |
| 60 | 240 | 20 | 20.0025 | 2.5 | -2.5 | 0 |
| 75 | 255 | 20 | 20.00483 | 4.829629 | -4.829629 | 0 |
| 90 | 270 | 20 | 20 | 0 | 0 | 0 |
| 105 | 285 | 20 | 19.99517 | -4.829629 | 4.829629 | 0 |
| 120 | 300 | 20 | 19.9975 | -2.5 | 2.5 | 0 |
| 135 | 315 | 20 | 20.003536 | 3.535534 | -3.535534 | 0 |
| 150 | 330 | 20 | 20.00433 | 4.330127 | -4.330127 | 0 |
| 165 | 345 | 20 | 19.998706 | -1.294095 | 1.294095 | 0 |
| 180 | 0 | 20 | 19.995 | -5 | 5 | 0 |
| 195 | 15 | 20 | 19.998706 | -1.294095 | 1.294095 | 0 |
| 210 | 30 | 20 | 20.00433 | 4.330127 | -4.330127 | 0 |
| 225 | 45 | 20 | 20.003536 | 3.535534 | -3.535534 | 0 |
| 240 | 60 | 20 | 19.9975 | -2.5 | 2.5 | 0 |
| 255 | 75 | 20 | 19.99517 | -4.829629 | 4.829629 | 0 |
| 270 | 90 | 20 | 20 | 0 | 0 | 0 |
| 285 | 105 | 20 | 20.00483 | 4.829629 | -4.829629 | 0 |
| 300 | 120 | 20 | 20.0025 | 2.5 | -2.5 | 0 |
| 315 | 135 | 20 | 19.996464 | -3.535534 | 3.535534 | 0 |
| 330 | 150 | 20 | 19.99567 | -4.330127 | 4.330127 | 0 |
| 345 | 165 | 20 | 20.001294 | 1.294095 | -1.294095 | 0 |
| 360 | 180 | 20 | 20.005 | 5 | -5 | 0 |


### Interpretation

The fifth order also changes sign across a half turn. Its opposing sum vanishes at every sampled angle even though the individual values vary.

## Exercise · Mixed orders

Identify which component remains in the mixed opposing sum and explain why a small diametral signal cannot bound the other component.

| Angle deg | Opposite deg | Base mm | Radius mm | Radial change µm | Opposite µm | Sum µm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 180 | 20 | 20.007 | 7 | -3 | 4 |
| 15 | 195 | 20 | 20.005268 | 5.267585 | -1.803483 | 3.464102 |
| 30 | 210 | 20 | 20.001 | 1 | 1 | 2 |
| 45 | 225 | 20 | 19.996464 | -3.535534 | 3.535534 | 0 |
| 60 | 240 | 20 | 19.994 | -6 | 4 | -2 |
| 75 | 255 | 20 | 19.994732 | -5.267585 | 1.803483 | -3.464102 |
| 90 | 270 | 20 | 19.998 | -2 | -2 | -4 |
| 105 | 285 | 20 | 20.001803 | 1.803483 | -5.267585 | -3.464102 |
| 120 | 300 | 20 | 20.004 | 4 | -6 | -2 |
| 135 | 315 | 20 | 20.003536 | 3.535534 | -3.535534 | 0 |
| 150 | 330 | 20 | 20.001 | 1 | 1 | 2 |
| 165 | 345 | 20 | 19.998197 | -1.803483 | 5.267585 | 3.464102 |
| 180 | 0 | 20 | 19.997 | -3 | 7 | 4 |
| 195 | 15 | 20 | 19.998197 | -1.803483 | 5.267585 | 3.464102 |
| 210 | 30 | 20 | 20.001 | 1 | 1 | 2 |
| 225 | 45 | 20 | 20.003536 | 3.535534 | -3.535534 | 0 |
| 240 | 60 | 20 | 20.004 | 4 | -6 | -2 |
| 255 | 75 | 20 | 20.001803 | 1.803483 | -5.267585 | -3.464102 |
| 270 | 90 | 20 | 19.998 | -2 | -2 | -4 |
| 285 | 105 | 20 | 19.994732 | -5.267585 | 1.803483 | -3.464102 |
| 300 | 120 | 20 | 19.994 | -6 | 4 | -2 |
| 315 | 135 | 20 | 19.996464 | -3.535534 | 3.535534 | 0 |
| 330 | 150 | 20 | 20.001 | 1 | 1 | 2 |
| 345 | 165 | 20 | 20.005268 | 5.267585 | -1.803483 | 3.464102 |
| 360 | 180 | 20 | 20.007 | 7 | -3 | 4 |


### Worked answer

The second order contributes twice its two micrometre amplitude, giving a summed amplitude of four. The third order cancels in every pair. Changing its amplitude would leave the summed signal unchanged in this model.
