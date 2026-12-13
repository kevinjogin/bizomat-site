---
book: shaft-runout-and-roundness-inspection
chapterSlug: match-the-v-block
order: 7
title: "Match the V block"
description: "Derive an ideal included angle and amplification for independently confirmed odd lobes and reject unsuitable setups."
draft: false
---

The laboratory supplies a second specimen with independent evidence of three equal lobes. The technician has two V supports available. One carries a sixty degree included angle and the other ninety. Can either indicated range be divided by three?

```figure
type: svg
title: A matched support for three equal lobes
caption: The included angle is sixty degrees. The indicator lies on its bisector. A circle represents the nominal shaft.
alt: A shaft between two inclined faces with each face thirty degrees from vertical.
viewbox: 0 0 500 240
body:
<circle class="la" cx="250" cy="100" r="55"/>
<path class="la" d="M155 45.455L250 210L345 45.455"/>
<path class="lf dsh" d="M250 13V45 M250 100V210 M202.37 127.5L250 100L297.63 127.5"/>
<text class="txs" x="265" y="25">Indicator</text>
<text class="txs" x="305" y="178">60 degrees</text>
<path class="lf" d="M300 174L250 189"/>
```

## Read the included angle

In this ideal construction the required included angle equals 180 degrees less 360 degrees divided by the confirmed odd lobe count. For three lobes subtract 120 from 180. The included angle is sixty degrees. Each face lies thirty degrees from the vertical bisector. The half angle is the quantity used in the sine calculation.

Let a small common change at the two lower support contacts act along their normals. A vertical centre movement projects onto each normal by the sine of the half angle. To supply the required normal movement, divide by that sine. At the matched orientation the upper surface contribution adds its own change. The resulting magnification of peak to valley movement is one plus the reciprocal of the half angle sine.

At thirty degrees the sine is one half. The factor becomes three. A full indicated travel of thirty micrometres corresponds to a radial peak to valley variation of ten in this model. Dividing again by two would switch from range to amplitude and answer a different question.

## Refuse an unsupported conversion

The ninety degree support does not satisfy the three lobe construction above. A reading obtained on it cannot be converted merely by selecting three in a calculator. Record the actual support and keep the conversion withheld. The calculator offers an unmatched option so the reader can still see the required angle without receiving a misleading radial value.

Other limitations include unequal lobes, mixed orders, contact away from the intended section and an indicator away from the bisector. If these are unresolved, seek a qualified form assessment. The conversion is conditional even when the arithmetic is exact.

## Compare the four exercise orders

The trial sheets use separate ideal specimens with three, five, seven and nine equal lobes. Each series varies full indicated travel. The limit of twelve micrometres applies to estimated radial variation, not raw indicator movement. The margin is twelve less the estimated variation. A nonnegative value clears only this particular exercise screen.

Keep the full calculated angle for the arithmetic. The rounded value shown for seven lobes is a display value. The permitted departure of an actual fixture from its intended geometry must be established independently.

Check the required V angle for a known odd lobe count and convert travel only for a matched support. See the [BIZOMAT guide](/tools/v-block-lobing/) for the inputs and use the [calculator](/tools/?tool=v-block-lobing) to check the applicable step.

Review the preceding method in [Look for lobes](/reados/publications/shaft-runout-and-roundness-inspection/look-for-lobes/).

```figure
type: layers
title: From known order to radial estimate
caption: Derive an ideal included angle and amplification for independently confirmed odd lobes and reject unsuitable setups.
- Locate | Known order
- Establish | Included angle
- Check | Radial estimate
```

```figure
type: svg
title: Three equal lobes
caption: Radial variation µm against travel µm in the three equal lobes worksheet. Lines connect simulated observations.
alt: The plotted values range from 0.00000 to 20.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Radial variation µm</text>
<text class="txs" x="3" y="70">22.4000</text>
<text class="txs" x="3" y="178">-2.4000</text>
<text class="txs" x="82" y="193">0.000</text>
<text class="txs" x="388" y="193">60.000</text>
<text class="txs" x="172" y="220">Travel µm</text>
<path class="la" d="M90.00 164.55 L104.58 160.92 L119.17 157.29 L133.75 153.66 L148.33 150.03 L162.92 146.40 L177.50 142.77 L192.08 139.15 L206.67 135.52 L221.25 131.89 L235.83 128.26 L250.42 124.63 L265.00 121.00 L279.58 117.37 L294.17 113.74 L308.75 110.11 L323.33 106.48 L337.92 102.85 L352.50 99.23 L367.08 95.60 L381.67 91.97 L396.25 88.34 L410.83 84.71 L425.42 81.08 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="104.58" cy="160.92" r="3"/>
<circle class="bxa" cx="119.17" cy="157.29" r="3"/>
<circle class="bxa" cx="133.75" cy="153.66" r="3"/>
<circle class="bxa" cx="148.33" cy="150.03" r="3"/>
<circle class="bxa" cx="162.92" cy="146.40" r="3"/>
<circle class="bxa" cx="177.50" cy="142.77" r="3"/>
<circle class="bxa" cx="192.08" cy="139.15" r="3"/>
<circle class="bxa" cx="206.67" cy="135.52" r="3"/>
<circle class="bxa" cx="221.25" cy="131.89" r="3"/>
<circle class="bxa" cx="235.83" cy="128.26" r="3"/>
<circle class="bxa" cx="250.42" cy="124.63" r="3"/>
<circle class="bxa" cx="265.00" cy="121.00" r="3"/>
<circle class="bxa" cx="279.58" cy="117.37" r="3"/>
<circle class="bxa" cx="294.17" cy="113.74" r="3"/>
<circle class="bxa" cx="308.75" cy="110.11" r="3"/>
<circle class="bxa" cx="323.33" cy="106.48" r="3"/>
<circle class="bxa" cx="337.92" cy="102.85" r="3"/>
<circle class="bxa" cx="352.50" cy="99.23" r="3"/>
<circle class="bxa" cx="367.08" cy="95.60" r="3"/>
<circle class="bxa" cx="381.67" cy="91.97" r="3"/>
<circle class="bxa" cx="396.25" cy="88.34" r="3"/>
<circle class="bxa" cx="410.83" cy="84.71" r="3"/>
<circle class="bxa" cx="425.42" cy="81.08" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Record A · Three equal lobes

At thirty micrometres of travel find the required angle and estimate the radial variation.

| Travel µm | Order | Angle deg | Factor | Radial variation µm | Margin µm | Screen |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 3 | 60 | 3 | 0 | 12 | Inside |
| 2.5 | 3 | 60 | 3 | 0.833333 | 11.166667 | Inside |
| 5 | 3 | 60 | 3 | 1.666667 | 10.333333 | Inside |
| 7.5 | 3 | 60 | 3 | 2.5 | 9.5 | Inside |
| 10 | 3 | 60 | 3 | 3.333333 | 8.666667 | Inside |
| 12.5 | 3 | 60 | 3 | 4.166667 | 7.833333 | Inside |
| 15 | 3 | 60 | 3 | 5 | 7 | Inside |
| 17.5 | 3 | 60 | 3 | 5.833333 | 6.166667 | Inside |
| 20 | 3 | 60 | 3 | 6.666667 | 5.333333 | Inside |
| 22.5 | 3 | 60 | 3 | 7.5 | 4.5 | Inside |
| 25 | 3 | 60 | 3 | 8.333333 | 3.666667 | Inside |
| 27.5 | 3 | 60 | 3 | 9.166667 | 2.833333 | Inside |
| 30 | 3 | 60 | 3 | 10 | 2 | Inside |
| 32.5 | 3 | 60 | 3 | 10.833333 | 1.166667 | Inside |
| 35 | 3 | 60 | 3 | 11.666667 | 0.333333 | Inside |
| 37.5 | 3 | 60 | 3 | 12.5 | -0.5 | Outside |
| 40 | 3 | 60 | 3 | 13.333333 | -1.333333 | Outside |
| 42.5 | 3 | 60 | 3 | 14.166667 | -2.166667 | Outside |
| 45 | 3 | 60 | 3 | 15 | -3 | Outside |
| 47.5 | 3 | 60 | 3 | 15.833333 | -3.833333 | Outside |
| 50 | 3 | 60 | 3 | 16.666667 | -4.666667 | Outside |
| 52.5 | 3 | 60 | 3 | 17.5 | -5.5 | Outside |
| 55 | 3 | 60 | 3 | 18.333333 | -6.333333 | Outside |
| 57.5 | 3 | 60 | 3 | 19.166667 | -7.166667 | Outside |
| 60 | 3 | 60 | 3 | 20 | -8 | Outside |


### Interpretation

Three lobes give an included angle of sixty degrees. The half angle sine is one half. The factor is three and the estimated radial variation is ten micrometres.

## Record B · Five equal lobes

Would the same travel clear a twelve micrometre comparison for five confirmed equal lobes?

| Travel µm | Order | Angle deg | Factor | Radial variation µm | Margin µm | Screen |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 5 | 108 | 2.236068 | 0 | 12 | Inside |
| 2.5 | 5 | 108 | 2.236068 | 1.118034 | 10.881966 | Inside |
| 5 | 5 | 108 | 2.236068 | 2.236068 | 9.763932 | Inside |
| 7.5 | 5 | 108 | 2.236068 | 3.354102 | 8.645898 | Inside |
| 10 | 5 | 108 | 2.236068 | 4.472136 | 7.527864 | Inside |
| 12.5 | 5 | 108 | 2.236068 | 5.59017 | 6.40983 | Inside |
| 15 | 5 | 108 | 2.236068 | 6.708204 | 5.291796 | Inside |
| 17.5 | 5 | 108 | 2.236068 | 7.826238 | 4.173762 | Inside |
| 20 | 5 | 108 | 2.236068 | 8.944272 | 3.055728 | Inside |
| 22.5 | 5 | 108 | 2.236068 | 10.062306 | 1.937694 | Inside |
| 25 | 5 | 108 | 2.236068 | 11.18034 | 0.81966 | Inside |
| 27.5 | 5 | 108 | 2.236068 | 12.298374 | -0.298374 | Outside |
| 30 | 5 | 108 | 2.236068 | 13.416408 | -1.416408 | Outside |
| 32.5 | 5 | 108 | 2.236068 | 14.534442 | -2.534442 | Outside |
| 35 | 5 | 108 | 2.236068 | 15.652476 | -3.652476 | Outside |
| 37.5 | 5 | 108 | 2.236068 | 16.77051 | -4.77051 | Outside |
| 40 | 5 | 108 | 2.236068 | 17.888544 | -5.888544 | Outside |
| 42.5 | 5 | 108 | 2.236068 | 19.006578 | -7.006578 | Outside |
| 45 | 5 | 108 | 2.236068 | 20.124612 | -8.124612 | Outside |
| 47.5 | 5 | 108 | 2.236068 | 21.242646 | -9.242646 | Outside |
| 50 | 5 | 108 | 2.236068 | 22.36068 | -10.36068 | Outside |
| 52.5 | 5 | 108 | 2.236068 | 23.478714 | -11.478714 | Outside |
| 55 | 5 | 108 | 2.236068 | 24.596748 | -12.596748 | Outside |
| 57.5 | 5 | 108 | 2.236068 | 25.714782 | -13.714782 | Outside |
| 60 | 5 | 108 | 2.236068 | 26.832816 | -14.832816 | Outside |


### Interpretation

The matched angle becomes 108 degrees. Dividing thirty by about 2.2361 gives about 13.4164. That exceeds the exercise limit even though the raw travel is unchanged.

## Record C · Seven equal lobes

Which listed travel is the last to remain inside the comparison window?

| Travel µm | Order | Angle deg | Factor | Radial variation µm | Margin µm | Screen |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 7 | 128.571429 | 2.109916 | 0 | 12 | Inside |
| 2.5 | 7 | 128.571429 | 2.109916 | 1.184881 | 10.815119 | Inside |
| 5 | 7 | 128.571429 | 2.109916 | 2.369762 | 9.630238 | Inside |
| 7.5 | 7 | 128.571429 | 2.109916 | 3.554643 | 8.445357 | Inside |
| 10 | 7 | 128.571429 | 2.109916 | 4.739525 | 7.260475 | Inside |
| 12.5 | 7 | 128.571429 | 2.109916 | 5.924406 | 6.075594 | Inside |
| 15 | 7 | 128.571429 | 2.109916 | 7.109287 | 4.890713 | Inside |
| 17.5 | 7 | 128.571429 | 2.109916 | 8.294168 | 3.705832 | Inside |
| 20 | 7 | 128.571429 | 2.109916 | 9.479049 | 2.520951 | Inside |
| 22.5 | 7 | 128.571429 | 2.109916 | 10.66393 | 1.33607 | Inside |
| 25 | 7 | 128.571429 | 2.109916 | 11.848811 | 0.151189 | Inside |
| 27.5 | 7 | 128.571429 | 2.109916 | 13.033693 | -1.033693 | Outside |
| 30 | 7 | 128.571429 | 2.109916 | 14.218574 | -2.218574 | Outside |
| 32.5 | 7 | 128.571429 | 2.109916 | 15.403455 | -3.403455 | Outside |
| 35 | 7 | 128.571429 | 2.109916 | 16.588336 | -4.588336 | Outside |
| 37.5 | 7 | 128.571429 | 2.109916 | 17.773217 | -5.773217 | Outside |
| 40 | 7 | 128.571429 | 2.109916 | 18.958098 | -6.958098 | Outside |
| 42.5 | 7 | 128.571429 | 2.109916 | 20.142979 | -8.142979 | Outside |
| 45 | 7 | 128.571429 | 2.109916 | 21.327861 | -9.327861 | Outside |
| 47.5 | 7 | 128.571429 | 2.109916 | 22.512742 | -10.512742 | Outside |
| 50 | 7 | 128.571429 | 2.109916 | 23.697623 | -11.697623 | Outside |
| 52.5 | 7 | 128.571429 | 2.109916 | 24.882504 | -12.882504 | Outside |
| 55 | 7 | 128.571429 | 2.109916 | 26.067385 | -14.067385 | Outside |
| 57.5 | 7 | 128.571429 | 2.109916 | 27.252266 | -15.252266 | Outside |
| 60 | 7 | 128.571429 | 2.109916 | 28.437147 | -16.437147 | Outside |


### Interpretation

At 25 the radial estimate is about 11.8488. At 27.5 it already exceeds twelve. The last inside row is therefore 25, provided the support matches the required angle.

## Exercise · Nine equal lobes

The support is stamped ninety degrees and the profile shows nine equal lobes. Can the row at thirty be used for release?

| Travel µm | Order | Angle deg | Factor | Radial variation µm | Margin µm | Screen |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 9 | 140 | 2.064178 | 0 | 12 | Inside |
| 2.5 | 9 | 140 | 2.064178 | 1.211136 | 10.788864 | Inside |
| 5 | 9 | 140 | 2.064178 | 2.422272 | 9.577728 | Inside |
| 7.5 | 9 | 140 | 2.064178 | 3.633408 | 8.366592 | Inside |
| 10 | 9 | 140 | 2.064178 | 4.844544 | 7.155456 | Inside |
| 12.5 | 9 | 140 | 2.064178 | 6.05568 | 5.94432 | Inside |
| 15 | 9 | 140 | 2.064178 | 7.266816 | 4.733184 | Inside |
| 17.5 | 9 | 140 | 2.064178 | 8.477952 | 3.522048 | Inside |
| 20 | 9 | 140 | 2.064178 | 9.689088 | 2.310912 | Inside |
| 22.5 | 9 | 140 | 2.064178 | 10.900224 | 1.099776 | Inside |
| 25 | 9 | 140 | 2.064178 | 12.11136 | -0.11136 | Outside |
| 27.5 | 9 | 140 | 2.064178 | 13.322496 | -1.322496 | Outside |
| 30 | 9 | 140 | 2.064178 | 14.533632 | -2.533632 | Outside |
| 32.5 | 9 | 140 | 2.064178 | 15.744768 | -3.744768 | Outside |
| 35 | 9 | 140 | 2.064178 | 16.955904 | -4.955904 | Outside |
| 37.5 | 9 | 140 | 2.064178 | 18.16704 | -6.16704 | Outside |
| 40 | 9 | 140 | 2.064178 | 19.378176 | -7.378176 | Outside |
| 42.5 | 9 | 140 | 2.064178 | 20.589312 | -8.589312 | Outside |
| 45 | 9 | 140 | 2.064178 | 21.800448 | -9.800448 | Outside |
| 47.5 | 9 | 140 | 2.064178 | 23.011584 | -11.011584 | Outside |
| 50 | 9 | 140 | 2.064178 | 24.22272 | -12.22272 | Outside |
| 52.5 | 9 | 140 | 2.064178 | 25.433856 | -13.433856 | Outside |
| 55 | 9 | 140 | 2.064178 | 26.644992 | -14.644992 | Outside |
| 57.5 | 9 | 140 | 2.064178 | 27.856128 | -15.856128 | Outside |
| 60 | 9 | 140 | 2.064178 | 29.067264 | -17.067264 | Outside |


### Worked answer

No. The model requires 140 degrees. Its conditional estimate of about 14.5336 applies only with the matched support. Withhold the conversion and obtain a suitable independent form observation.
