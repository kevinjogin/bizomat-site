---
book: inspecting-shaft-keyways-and-keyseats
chapterSlug: check-the-hub-envelope
order: 7
title: "Check the hub envelope"
description: "Compare available radial space with projection and keep the separate width question visible."
draft: false
---

The hub drawing adds another question. The trial shaft has to share space with a mating groove. Even a key seated exactly as predicted could stand too high for that groove. The useful comparison needs both parts expressed from one centre.

## Establish the radial reference

Assume a concentric exercise assembly with a forty millimetre shaft and a bore of 40.040. The difference in diameters is 0.040. Along the radial centre line the bore surface lies only 0.020 above the shaft crown. The other half of the diameter difference appears on the opposite side.

The exercise specifies groove depth from the bore at that centre line out to a flat roof. Add a depth of 3.090 to the radial difference to get 3.110 above the shaft crown. Subtract the predicted seated projection of 3.078784. The remaining geometric space is 0.031216. With the disputed key at its high point the space becomes negative 0.028784.

Negative space means overlap in the assumed geometry. It does not tell the inspector how an actual assembly would deform or relocate. A different centre position changes the roof reference. A drawing that dimensions the roof across the bore also needs conversion before using the stated depth chain.

## Treat width as a separate condition

Subtract actual key width from the available groove width at the relevant section. This gives total width difference. Allocating half to each side assumes centred lateral placement. Offset, angular misalignment and corner geometry can prevent the use of that entire difference. The last worksheet records a width deficit even when the radial calculation looks comfortable.

A measurement of key height supplies no evidence of key width. Use corresponding sections on both parts and check the angular and axial registration required by the assembly. A narrow end of the hub might meet the high part of the key only at one insertion position. The final seated position alone cannot describe that path.

## State what the comparison can answer

The exercise asks whether the idealised sections overlap in two directions. It does not establish a fit class, torque capacity, material suitability or acceptable working clearance. Those questions need their own requirements. Carry the smallest credible radial space forward alongside the independent width finding and the assumed alignment.

Review the preceding method in [Map the length](/reados/publications/inspecting-shaft-keyways-and-keyseats/map-the-length/).

```figure
type: layers
title: From bore difference to radial space
caption: Compare available radial space with projection and keep the separate width question visible.
- Locate | Bore difference
- Establish | Groove roof
- Check | Radial space
```

```figure
type: svg
title: Nominal projection
caption: Radial space mm against groove depth in the nominal projection worksheet. Lines connect simulated observations.
alt: The plotted values range from -0.01378 to 0.07622. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Radial space mm</text>
<text class="txs" x="3" y="70">0.0870</text>
<text class="txs" x="3" y="178">-0.0246</text>
<text class="txs" x="82" y="193">3.045</text>
<text class="txs" x="388" y="193">3.135</text>
<text class="txs" x="172" y="220">Groove depth</text>
<path class="la" d="M90.00 164.55 L99.72 162.13 L109.44 159.71 L119.17 157.29 L128.89 154.87 L138.61 152.45 L148.33 150.03 L167.78 145.19 L187.22 140.35 L206.67 135.52 L226.11 130.68 L245.56 125.84 L265.00 121.00 L284.44 116.16 L303.89 111.32 L323.33 106.48 L342.78 101.65 L362.22 96.81 L381.67 91.97 L391.39 89.55 L401.11 87.13 L410.83 84.71 L420.56 82.29 L430.28 79.87 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="99.72" cy="162.13" r="3"/>
<circle class="bxa" cx="109.44" cy="159.71" r="3"/>
<circle class="bxa" cx="119.17" cy="157.29" r="3"/>
<circle class="bxa" cx="128.89" cy="154.87" r="3"/>
<circle class="bxa" cx="138.61" cy="152.45" r="3"/>
<circle class="bxa" cx="148.33" cy="150.03" r="3"/>
<circle class="bxa" cx="167.78" cy="145.19" r="3"/>
<circle class="bxa" cx="187.22" cy="140.35" r="3"/>
<circle class="bxa" cx="206.67" cy="135.52" r="3"/>
<circle class="bxa" cx="226.11" cy="130.68" r="3"/>
<circle class="bxa" cx="245.56" cy="125.84" r="3"/>
<circle class="bxa" cx="265.00" cy="121.00" r="3"/>
<circle class="bxa" cx="284.44" cy="116.16" r="3"/>
<circle class="bxa" cx="303.89" cy="111.32" r="3"/>
<circle class="bxa" cx="323.33" cy="106.48" r="3"/>
<circle class="bxa" cx="342.78" cy="101.65" r="3"/>
<circle class="bxa" cx="362.22" cy="96.81" r="3"/>
<circle class="bxa" cx="381.67" cy="91.97" r="3"/>
<circle class="bxa" cx="391.39" cy="89.55" r="3"/>
<circle class="bxa" cx="401.11" cy="87.13" r="3"/>
<circle class="bxa" cx="410.83" cy="84.71" r="3"/>
<circle class="bxa" cx="420.56" cy="82.29" r="3"/>
<circle class="bxa" cx="430.28" cy="79.87" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Write two lines for clearance

On the first line enter bore, shaft, half their difference, roof depth and projection. On the second enter the two widths and their difference. Keep the smaller available width if a section narrows within the intended contact region. Where measurements refer to different assembly positions, identify those positions before selecting any controlling pair. The worksheet supplies the width difference directly as a separate observation. It is held fixed in each series while roof depth changes. This lets the reader test whether changing a radial dimension can ever remove a width deficit.

## Record A · Nominal projection

At the middle groove depth calculate the roof above the shaft crown.

| Groove depth | Bore | Shaft | Projection | Roof | Radial space | Width gap |
| --- | --- | --- | --- | --- | --- | --- |
| 3.045000 | 40.040000 | 40 | 3.078784 | 3.065000 | -0.013784 | 0.040000 |
| 3.047500 | 40.040000 | 40 | 3.078784 | 3.067500 | -0.011284 | 0.040000 |
| 3.050000 | 40.040000 | 40 | 3.078784 | 3.070000 | -0.008784 | 0.040000 |
| 3.052500 | 40.040000 | 40 | 3.078784 | 3.072500 | -0.006284 | 0.040000 |
| 3.055000 | 40.040000 | 40 | 3.078784 | 3.075000 | -0.003784 | 0.040000 |
| 3.057500 | 40.040000 | 40 | 3.078784 | 3.077500 | -0.001284 | 0.040000 |
| 3.060000 | 40.040000 | 40 | 3.078784 | 3.080000 | 0.001216 | 0.040000 |
| 3.065000 | 40.040000 | 40 | 3.078784 | 3.085000 | 0.006216 | 0.040000 |
| 3.070000 | 40.040000 | 40 | 3.078784 | 3.090000 | 0.011216 | 0.040000 |
| 3.075000 | 40.040000 | 40 | 3.078784 | 3.095000 | 0.016216 | 0.040000 |
| 3.080000 | 40.040000 | 40 | 3.078784 | 3.100000 | 0.021216 | 0.040000 |
| 3.085000 | 40.040000 | 40 | 3.078784 | 3.105000 | 0.026216 | 0.040000 |
| 3.090000 | 40.040000 | 40 | 3.078784 | 3.110000 | 0.031216 | 0.040000 |
| 3.095000 | 40.040000 | 40 | 3.078784 | 3.115000 | 0.036216 | 0.040000 |
| 3.100000 | 40.040000 | 40 | 3.078784 | 3.120000 | 0.041216 | 0.040000 |
| 3.105000 | 40.040000 | 40 | 3.078784 | 3.125000 | 0.046216 | 0.040000 |
| 3.110000 | 40.040000 | 40 | 3.078784 | 3.130000 | 0.051216 | 0.040000 |
| 3.115000 | 40.040000 | 40 | 3.078784 | 3.135000 | 0.056216 | 0.040000 |
| 3.120000 | 40.040000 | 40 | 3.078784 | 3.140000 | 0.061216 | 0.040000 |
| 3.122500 | 40.040000 | 40 | 3.078784 | 3.142500 | 0.063716 | 0.040000 |
| 3.125000 | 40.040000 | 40 | 3.078784 | 3.145000 | 0.066216 | 0.040000 |
| 3.127500 | 40.040000 | 40 | 3.078784 | 3.147500 | 0.068716 | 0.040000 |
| 3.130000 | 40.040000 | 40 | 3.078784 | 3.150000 | 0.071216 | 0.040000 |
| 3.132500 | 40.040000 | 40 | 3.078784 | 3.152500 | 0.073716 | 0.040000 |
| 3.135000 | 40.040000 | 40 | 3.078784 | 3.155000 | 0.076216 | 0.040000 |


### Interpretation

Half the bore difference contributes 0.020. Add 3.090 to obtain 3.110. Subtract 3.078784 to leave about 0.0312 of radial space.

## Record B · Original high point

How much of the original centre clearance survives the raised key?

| Groove depth | Bore | Shaft | Projection | Roof | Radial space | Width gap |
| --- | --- | --- | --- | --- | --- | --- |
| 3.045000 | 40.040000 | 40 | 3.138784 | 3.065000 | -0.073784 | 0.040000 |
| 3.047500 | 40.040000 | 40 | 3.138784 | 3.067500 | -0.071284 | 0.040000 |
| 3.050000 | 40.040000 | 40 | 3.138784 | 3.070000 | -0.068784 | 0.040000 |
| 3.052500 | 40.040000 | 40 | 3.138784 | 3.072500 | -0.066284 | 0.040000 |
| 3.055000 | 40.040000 | 40 | 3.138784 | 3.075000 | -0.063784 | 0.040000 |
| 3.057500 | 40.040000 | 40 | 3.138784 | 3.077500 | -0.061284 | 0.040000 |
| 3.060000 | 40.040000 | 40 | 3.138784 | 3.080000 | -0.058784 | 0.040000 |
| 3.065000 | 40.040000 | 40 | 3.138784 | 3.085000 | -0.053784 | 0.040000 |
| 3.070000 | 40.040000 | 40 | 3.138784 | 3.090000 | -0.048784 | 0.040000 |
| 3.075000 | 40.040000 | 40 | 3.138784 | 3.095000 | -0.043784 | 0.040000 |
| 3.080000 | 40.040000 | 40 | 3.138784 | 3.100000 | -0.038784 | 0.040000 |
| 3.085000 | 40.040000 | 40 | 3.138784 | 3.105000 | -0.033784 | 0.040000 |
| 3.090000 | 40.040000 | 40 | 3.138784 | 3.110000 | -0.028784 | 0.040000 |
| 3.095000 | 40.040000 | 40 | 3.138784 | 3.115000 | -0.023784 | 0.040000 |
| 3.100000 | 40.040000 | 40 | 3.138784 | 3.120000 | -0.018784 | 0.040000 |
| 3.105000 | 40.040000 | 40 | 3.138784 | 3.125000 | -0.013784 | 0.040000 |
| 3.110000 | 40.040000 | 40 | 3.138784 | 3.130000 | -0.008784 | 0.040000 |
| 3.115000 | 40.040000 | 40 | 3.138784 | 3.135000 | -0.003784 | 0.040000 |
| 3.120000 | 40.040000 | 40 | 3.138784 | 3.140000 | 0.001216 | 0.040000 |
| 3.122500 | 40.040000 | 40 | 3.138784 | 3.142500 | 0.003716 | 0.040000 |
| 3.125000 | 40.040000 | 40 | 3.138784 | 3.145000 | 0.006216 | 0.040000 |
| 3.127500 | 40.040000 | 40 | 3.138784 | 3.147500 | 0.008716 | 0.040000 |
| 3.130000 | 40.040000 | 40 | 3.138784 | 3.150000 | 0.011216 | 0.040000 |
| 3.132500 | 40.040000 | 40 | 3.138784 | 3.152500 | 0.013716 | 0.040000 |
| 3.135000 | 40.040000 | 40 | 3.138784 | 3.155000 | 0.016216 | 0.040000 |


### Interpretation

The raised projection consumes all of it. At 3.090 the model predicts an overlap of about 0.0288. Increasing groove depth by that amount would only approach zero geometric space.

## Record C · Tighter bore

Why does reducing bore diameter by 0.030 remove only 0.015 of roof height?

| Groove depth | Bore | Shaft | Projection | Roof | Radial space | Width gap |
| --- | --- | --- | --- | --- | --- | --- |
| 3.045000 | 40.010000 | 40 | 3.078784 | 3.050000 | -0.028784 | 0.040000 |
| 3.047500 | 40.010000 | 40 | 3.078784 | 3.052500 | -0.026284 | 0.040000 |
| 3.050000 | 40.010000 | 40 | 3.078784 | 3.055000 | -0.023784 | 0.040000 |
| 3.052500 | 40.010000 | 40 | 3.078784 | 3.057500 | -0.021284 | 0.040000 |
| 3.055000 | 40.010000 | 40 | 3.078784 | 3.060000 | -0.018784 | 0.040000 |
| 3.057500 | 40.010000 | 40 | 3.078784 | 3.062500 | -0.016284 | 0.040000 |
| 3.060000 | 40.010000 | 40 | 3.078784 | 3.065000 | -0.013784 | 0.040000 |
| 3.065000 | 40.010000 | 40 | 3.078784 | 3.070000 | -0.008784 | 0.040000 |
| 3.070000 | 40.010000 | 40 | 3.078784 | 3.075000 | -0.003784 | 0.040000 |
| 3.075000 | 40.010000 | 40 | 3.078784 | 3.080000 | 0.001216 | 0.040000 |
| 3.080000 | 40.010000 | 40 | 3.078784 | 3.085000 | 0.006216 | 0.040000 |
| 3.085000 | 40.010000 | 40 | 3.078784 | 3.090000 | 0.011216 | 0.040000 |
| 3.090000 | 40.010000 | 40 | 3.078784 | 3.095000 | 0.016216 | 0.040000 |
| 3.095000 | 40.010000 | 40 | 3.078784 | 3.100000 | 0.021216 | 0.040000 |
| 3.100000 | 40.010000 | 40 | 3.078784 | 3.105000 | 0.026216 | 0.040000 |
| 3.105000 | 40.010000 | 40 | 3.078784 | 3.110000 | 0.031216 | 0.040000 |
| 3.110000 | 40.010000 | 40 | 3.078784 | 3.115000 | 0.036216 | 0.040000 |
| 3.115000 | 40.010000 | 40 | 3.078784 | 3.120000 | 0.041216 | 0.040000 |
| 3.120000 | 40.010000 | 40 | 3.078784 | 3.125000 | 0.046216 | 0.040000 |
| 3.122500 | 40.010000 | 40 | 3.078784 | 3.127500 | 0.048716 | 0.040000 |
| 3.125000 | 40.010000 | 40 | 3.078784 | 3.130000 | 0.051216 | 0.040000 |
| 3.127500 | 40.010000 | 40 | 3.078784 | 3.132500 | 0.053716 | 0.040000 |
| 3.130000 | 40.010000 | 40 | 3.078784 | 3.135000 | 0.056216 | 0.040000 |
| 3.132500 | 40.010000 | 40 | 3.078784 | 3.137500 | 0.058716 | 0.040000 |
| 3.135000 | 40.010000 | 40 | 3.078784 | 3.140000 | 0.061216 | 0.040000 |


### Interpretation

The axes coincide in this construction. Only the change in radius contributes to the roof position. Other registrations need their own centre displacement.

## Exercise · Width restriction

Choose a row with positive radial space and explain the separate reason to hold this trial.

| Groove depth | Bore | Shaft | Projection | Roof | Radial space | Width gap |
| --- | --- | --- | --- | --- | --- | --- |
| 3.045000 | 40.040000 | 40 | 3.078784 | 3.065000 | -0.013784 | -0.010000 |
| 3.047500 | 40.040000 | 40 | 3.078784 | 3.067500 | -0.011284 | -0.010000 |
| 3.050000 | 40.040000 | 40 | 3.078784 | 3.070000 | -0.008784 | -0.010000 |
| 3.052500 | 40.040000 | 40 | 3.078784 | 3.072500 | -0.006284 | -0.010000 |
| 3.055000 | 40.040000 | 40 | 3.078784 | 3.075000 | -0.003784 | -0.010000 |
| 3.057500 | 40.040000 | 40 | 3.078784 | 3.077500 | -0.001284 | -0.010000 |
| 3.060000 | 40.040000 | 40 | 3.078784 | 3.080000 | 0.001216 | -0.010000 |
| 3.065000 | 40.040000 | 40 | 3.078784 | 3.085000 | 0.006216 | -0.010000 |
| 3.070000 | 40.040000 | 40 | 3.078784 | 3.090000 | 0.011216 | -0.010000 |
| 3.075000 | 40.040000 | 40 | 3.078784 | 3.095000 | 0.016216 | -0.010000 |
| 3.080000 | 40.040000 | 40 | 3.078784 | 3.100000 | 0.021216 | -0.010000 |
| 3.085000 | 40.040000 | 40 | 3.078784 | 3.105000 | 0.026216 | -0.010000 |
| 3.090000 | 40.040000 | 40 | 3.078784 | 3.110000 | 0.031216 | -0.010000 |
| 3.095000 | 40.040000 | 40 | 3.078784 | 3.115000 | 0.036216 | -0.010000 |
| 3.100000 | 40.040000 | 40 | 3.078784 | 3.120000 | 0.041216 | -0.010000 |
| 3.105000 | 40.040000 | 40 | 3.078784 | 3.125000 | 0.046216 | -0.010000 |
| 3.110000 | 40.040000 | 40 | 3.078784 | 3.130000 | 0.051216 | -0.010000 |
| 3.115000 | 40.040000 | 40 | 3.078784 | 3.135000 | 0.056216 | -0.010000 |
| 3.120000 | 40.040000 | 40 | 3.078784 | 3.140000 | 0.061216 | -0.010000 |
| 3.122500 | 40.040000 | 40 | 3.078784 | 3.142500 | 0.063716 | -0.010000 |
| 3.125000 | 40.040000 | 40 | 3.078784 | 3.145000 | 0.066216 | -0.010000 |
| 3.127500 | 40.040000 | 40 | 3.078784 | 3.147500 | 0.068716 | -0.010000 |
| 3.130000 | 40.040000 | 40 | 3.078784 | 3.150000 | 0.071216 | -0.010000 |
| 3.132500 | 40.040000 | 40 | 3.078784 | 3.152500 | 0.073716 | -0.010000 |
| 3.135000 | 40.040000 | 40 | 3.078784 | 3.155000 | 0.076216 | -0.010000 |


### Worked answer

The middle line has about 0.0312 of radial space. The available width is smaller than the key by 0.010. A favourable roof result cannot establish side clearance.
