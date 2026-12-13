---
book: inspecting-precision-bores
chapterSlug: compare-four-directions
order: 4
title: "Compare four directions"
description: "Find the spread between sampled diameters and explain why a small spread cannot prove an acceptable bore."
draft: false
---

At the middle station the team adds two diagonal observations. In angular order the four diameters are 50.006, 50.004, 49.998 and 50.002 mm. The direction carrying the smallest diameter is now visible in a four line sketch.

```figure
type: svg
title: Four diameters through one centre
caption: A diameter joins opposite marks.
alt: Circular section marked every forty five degrees with the origin to the right.
viewbox: 0 0 500 240
body:
<circle class="la" cx="250" cy="120" r="83"/>
<path class="lf" d="M250.0 120.0 L338.0 120.0"/>
<text class="txs" x="349.0" y="124.0">0°</text>
<path class="lf" d="M250.0 120.0 L312.2253967444162 182.22539674441617"/>
<text class="txs" x="316.78174593052023" y="196.8319984622144">45°</text>
<path class="lf" d="M250.0 120.0 L250.0 208.0"/>
<text class="txs" x="239.0" y="227.0">90°</text>
<path class="lf" d="M250.0 120.0 L187.77460325558383 182.22539674441617"/>
<text class="txs" x="161.21825406947977" y="196.83199846221441">135°</text>
<path class="lf" d="M250.0 120.0 L162.0 120.00000000000001"/>
<path class="lf" d="M250.0 120.0 L187.7746032555838 57.77460325558383"/>
<path class="lf" d="M250.0 120.0 L249.99999999999997 32.0"/>
<path class="lf" d="M250.0 120.0 L312.2253967444162 57.774603255583806"/>
```

## Read diameter as a line

Mark zero degrees at the right side in the entrance view. Move clockwise through 45, 90 and 135 degrees. Each observation spans the two ends of its line. A further 45 degrees returns to the first diameter with the contacts exchanged. A repeat in that position can challenge the instrument arrangement, but it supplies no new line through the circle.

The largest measured diameter is on the original horizontal line. The smallest is on the vertical. Their difference is 0.008 mm or eight micrometres. The exercise allows a sampled spread of ten. The spread comparison therefore succeeds even though the vertical reading is below the individual size minimum.

## Move the pattern relative to the marks

Consider an ideal diameter signal that varies as four plus four times the cosine of twice the measurement angle. Its units are micrometres above fifty millimetres. At zero the signal reaches eight and at ninety it reaches zero. Turn the pattern fifteen degrees relative to the four marked lines. The high and low values are now between the original directions.

For the last experiment replace twice the angle with four times the angle. This creates more changes within the same half turn. A direction set that captures the extremes for one orientation can give equal readings at another. The plot follows the sampled spread as the simulated pattern turns. It is not a polar drawing of the bore.

## Keep the claim small

The range of the measured diameters describes those measurements. It does not identify the centre of a best fitting circle. It also cannot reveal every odd lobed disturbance. For a familiar example, a positive radial departure on one side can have a corresponding negative departure opposite it. Their sum conceals both contributions.

In the first record the step changes a signed amplitude. In the second every direction has the same offset. The final two records rotate an unchanged mathematical pattern. All four direction columns, the minimum and the spread are in micrometres. Keep these experiments separate from the four actual teaching readings at the start of the chapter.

Compare the diameters on four marked lines and identify the sampled spread and its extreme directions. See the [BIZOMAT guide](/tools/bore-ovality-check/) for the inputs and use the [calculator](/tools/?tool=bore-ovality-check) to check the applicable step.

Review the preceding method in [Challenge the zero](/reados/publications/inspecting-precision-bores/challenge-the-zero/).

```figure
type: layers
title: From one depth to extreme directions
caption: Find the spread between sampled diameters and explain why a small spread cannot prove an acceptable bore.
- Locate | One depth
- Establish | Four diameters
- Check | Extreme directions
```

```figure
type: svg
title: Rotating two lobe model
caption: Sample spread µm against rotation deg in the rotating two lobe model worksheet. Lines connect simulated observations.
alt: The plotted values range from 6.92820 to 8.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Sample spread µm</text>
<text class="txs" x="3" y="70">8.1286</text>
<text class="txs" x="3" y="178">6.7996</text>
<text class="txs" x="82" y="193">0.000</text>
<text class="txs" x="388" y="193">360.000</text>
<text class="txs" x="172" y="220">Rotation deg</text>
<path class="la" d="M90.00 77.45 L104.58 164.55 L119.17 164.55 L133.75 77.45 L148.33 164.55 L162.92 164.55 L177.50 77.45 L192.08 164.55 L206.67 164.55 L221.25 77.45 L235.83 164.55 L250.42 164.55 L265.00 77.45 L279.58 164.55 L294.17 164.55 L308.75 77.45 L323.33 164.55 L337.92 164.55 L352.50 77.45 L367.08 164.55 L381.67 164.55 L396.25 77.45 L410.83 164.55 L425.42 164.55 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="77.45" r="3"/>
<circle class="bxa" cx="104.58" cy="164.55" r="3"/>
<circle class="bxa" cx="119.17" cy="164.55" r="3"/>
<circle class="bxa" cx="133.75" cy="77.45" r="3"/>
<circle class="bxa" cx="148.33" cy="164.55" r="3"/>
<circle class="bxa" cx="162.92" cy="164.55" r="3"/>
<circle class="bxa" cx="177.50" cy="77.45" r="3"/>
<circle class="bxa" cx="192.08" cy="164.55" r="3"/>
<circle class="bxa" cx="206.67" cy="164.55" r="3"/>
<circle class="bxa" cx="221.25" cy="77.45" r="3"/>
<circle class="bxa" cx="235.83" cy="164.55" r="3"/>
<circle class="bxa" cx="250.42" cy="164.55" r="3"/>
<circle class="bxa" cx="265.00" cy="77.45" r="3"/>
<circle class="bxa" cx="279.58" cy="164.55" r="3"/>
<circle class="bxa" cx="294.17" cy="164.55" r="3"/>
<circle class="bxa" cx="308.75" cy="77.45" r="3"/>
<circle class="bxa" cx="323.33" cy="164.55" r="3"/>
<circle class="bxa" cx="337.92" cy="164.55" r="3"/>
<circle class="bxa" cx="352.50" cy="77.45" r="3"/>
<circle class="bxa" cx="367.08" cy="164.55" r="3"/>
<circle class="bxa" cx="381.67" cy="164.55" r="3"/>
<circle class="bxa" cx="396.25" cy="77.45" r="3"/>
<circle class="bxa" cx="410.83" cy="164.55" r="3"/>
<circle class="bxa" cx="425.42" cy="164.55" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Record A · Even change

Compare steps zero and twenty four. Why is the spread the same while the narrow line has changed?

| Step | Zero | 45 deg | 90 deg | 135 deg | Spread | Minimum |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | -2 | 4 | 10 | 4 | 12 | -2 |
| 1 | -1.5 | 4 | 9.5 | 4 | 11 | -1.5 |
| 2 | -1 | 4 | 9 | 4 | 10 | -1 |
| 3 | -0.5 | 4 | 8.5 | 4 | 9 | -0.5 |
| 4 | 0 | 4 | 8 | 4 | 8 | 0 |
| 5 | 0.5 | 4 | 7.5 | 4 | 7 | 0.5 |
| 6 | 1 | 4 | 7 | 4 | 6 | 1 |
| 7 | 1.5 | 4 | 6.5 | 4 | 5 | 1.5 |
| 8 | 2 | 4 | 6 | 4 | 4 | 2 |
| 9 | 2.5 | 4 | 5.5 | 4 | 3 | 2.5 |
| 10 | 3 | 4 | 5 | 4 | 2 | 3 |
| 11 | 3.5 | 4 | 4.5 | 4 | 1 | 3.5 |
| 12 | 4 | 4 | 4 | 4 | 0 | 4 |
| 13 | 4.5 | 4 | 3.5 | 4 | 1 | 3.5 |
| 14 | 5 | 4 | 3 | 4 | 2 | 3 |
| 15 | 5.5 | 4 | 2.5 | 4 | 3 | 2.5 |
| 16 | 6 | 4 | 2 | 4 | 4 | 2 |
| 17 | 6.5 | 4 | 1.5 | 4 | 5 | 1.5 |
| 18 | 7 | 4 | 1 | 4 | 6 | 1 |
| 19 | 7.5 | 4 | 0.5 | 4 | 7 | 0.5 |
| 20 | 8 | 4 | 0 | 4 | 8 | 0 |
| 21 | 8.5 | 4 | -0.5 | 4 | 9 | -0.5 |
| 22 | 9 | 4 | -1 | 4 | 10 | -1 |
| 23 | 9.5 | 4 | -1.5 | 4 | 11 | -1.5 |
| 24 | 10 | 4 | -2 | 4 | 12 | -2 |


### Interpretation

The signed amplitude changes from minus six to positive six. The two extreme lines exchange roles. The range remains twelve and the lowest offset remains minus two. A range alone loses the orientation.

## Record B · Uniform undersize

Which row first passes the spread check while failing the size check?

| Step | Zero | 45 deg | 90 deg | 135 deg | Spread | Minimum |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | -2 | -2 | -2 | -2 | 0 | -2 |
| 1 | -2 | -2 | -2 | -2 | 0 | -2 |
| 2 | -2 | -2 | -2 | -2 | 0 | -2 |
| 3 | -2 | -2 | -2 | -2 | 0 | -2 |
| 4 | -2 | -2 | -2 | -2 | 0 | -2 |
| 5 | -2 | -2 | -2 | -2 | 0 | -2 |
| 6 | -2 | -2 | -2 | -2 | 0 | -2 |
| 7 | -2 | -2 | -2 | -2 | 0 | -2 |
| 8 | -2 | -2 | -2 | -2 | 0 | -2 |
| 9 | -2 | -2 | -2 | -2 | 0 | -2 |
| 10 | -2 | -2 | -2 | -2 | 0 | -2 |
| 11 | -2 | -2 | -2 | -2 | 0 | -2 |
| 12 | -2 | -2 | -2 | -2 | 0 | -2 |
| 13 | -2 | -2 | -2 | -2 | 0 | -2 |
| 14 | -2 | -2 | -2 | -2 | 0 | -2 |
| 15 | -2 | -2 | -2 | -2 | 0 | -2 |
| 16 | -2 | -2 | -2 | -2 | 0 | -2 |
| 17 | -2 | -2 | -2 | -2 | 0 | -2 |
| 18 | -2 | -2 | -2 | -2 | 0 | -2 |
| 19 | -2 | -2 | -2 | -2 | 0 | -2 |
| 20 | -2 | -2 | -2 | -2 | 0 | -2 |
| 21 | -2 | -2 | -2 | -2 | 0 | -2 |
| 22 | -2 | -2 | -2 | -2 | 0 | -2 |
| 23 | -2 | -2 | -2 | -2 | 0 | -2 |
| 24 | -2 | -2 | -2 | -2 | 0 | -2 |


### Interpretation

The very first row already does both. Every direction is two micrometres below fifty and the spread vanishes. Perfect agreement across directions gives no protection against uniform undersize.

## Record C · Rotating two lobe model

Compare rotation zero with fifteen degrees. Has the underlying amplitude changed?

| Rotation deg | Zero | 45 deg | 90 deg | 135 deg | Spread | Minimum |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 8 | 4 | 0 | 4 | 8 | 0 |
| 15 | 7.464102 | 6 | 0.535898 | 2 | 6.928203 | 0.535898 |
| 30 | 6 | 7.464102 | 2 | 0.535898 | 6.928203 | 0.535898 |
| 45 | 4 | 8 | 4 | 0 | 8 | 0 |
| 60 | 2 | 7.464102 | 6 | 0.535898 | 6.928203 | 0.535898 |
| 75 | 0.535898 | 6 | 7.464102 | 2 | 6.928203 | 0.535898 |
| 90 | 0 | 4 | 8 | 4 | 8 | 0 |
| 105 | 0.535898 | 2 | 7.464102 | 6 | 6.928203 | 0.535898 |
| 120 | 2 | 0.535898 | 6 | 7.464102 | 6.928203 | 0.535898 |
| 135 | 4 | 0 | 4 | 8 | 8 | 0 |
| 150 | 6 | 0.535898 | 2 | 7.464102 | 6.928203 | 0.535898 |
| 165 | 7.464102 | 2 | 0.535898 | 6 | 6.928203 | 0.535898 |
| 180 | 8 | 4 | 0 | 4 | 8 | 0 |
| 195 | 7.464102 | 6 | 0.535898 | 2 | 6.928203 | 0.535898 |
| 210 | 6 | 7.464102 | 2 | 0.535898 | 6.928203 | 0.535898 |
| 225 | 4 | 8 | 4 | 0 | 8 | 0 |
| 240 | 2 | 7.464102 | 6 | 0.535898 | 6.928203 | 0.535898 |
| 255 | 0.535898 | 6 | 7.464102 | 2 | 6.928203 | 0.535898 |
| 270 | 0 | 4 | 8 | 4 | 8 | 0 |
| 285 | 0.535898 | 2 | 7.464102 | 6 | 6.928203 | 0.535898 |
| 300 | 2 | 0.535898 | 6 | 7.464102 | 6.928203 | 0.535898 |
| 315 | 4 | 0 | 4 | 8 | 8 | 0 |
| 330 | 6 | 0.535898 | 2 | 7.464102 | 6.928203 | 0.535898 |
| 345 | 7.464102 | 2 | 0.535898 | 6 | 6.928203 | 0.535898 |
| 360 | 8 | 4 | 0 | 4 | 8 | 0 |


### Interpretation

At zero the extremes lie on measured lines and the spread is eight. At fifteen degrees the spread falls to about 6.928. The amplitude remains four. Only the relation between the marks and the pattern has moved.

## Exercise · Rotating four lobe model

Predict the reading if the four lobe model were turned 22.5 degrees relative to the first mark. Use the neighbouring rows to check plausibility.

| Rotation deg | Zero | 45 deg | 90 deg | 135 deg | Spread | Minimum |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 8 | 0 | 8 | 0 | 8 | 0 |
| 15 | 6 | 2 | 6 | 2 | 4 | 2 |
| 30 | 2 | 6 | 2 | 6 | 4 | 2 |
| 45 | 0 | 8 | 0 | 8 | 8 | 0 |
| 60 | 2 | 6 | 2 | 6 | 4 | 2 |
| 75 | 6 | 2 | 6 | 2 | 4 | 2 |
| 90 | 8 | 0 | 8 | 0 | 8 | 0 |
| 105 | 6 | 2 | 6 | 2 | 4 | 2 |
| 120 | 2 | 6 | 2 | 6 | 4 | 2 |
| 135 | 0 | 8 | 0 | 8 | 8 | 0 |
| 150 | 2 | 6 | 2 | 6 | 4 | 2 |
| 165 | 6 | 2 | 6 | 2 | 4 | 2 |
| 180 | 8 | 0 | 8 | 0 | 8 | 0 |
| 195 | 6 | 2 | 6 | 2 | 4 | 2 |
| 210 | 2 | 6 | 2 | 6 | 4 | 2 |
| 225 | 0 | 8 | 0 | 8 | 8 | 0 |
| 240 | 2 | 6 | 2 | 6 | 4 | 2 |
| 255 | 6 | 2 | 6 | 2 | 4 | 2 |
| 270 | 8 | 0 | 8 | 0 | 8 | 0 |
| 285 | 6 | 2 | 6 | 2 | 4 | 2 |
| 300 | 2 | 6 | 2 | 6 | 4 | 2 |
| 315 | 0 | 8 | 0 | 8 | 8 | 0 |
| 330 | 2 | 6 | 2 | 6 | 4 | 2 |
| 345 | 6 | 2 | 6 | 2 | 4 | 2 |
| 360 | 8 | 0 | 8 | 0 | 8 | 0 |


### Worked answer

Four times 22.5 degrees gives ninety. The cosine terms vanish on all four measured lines. Each offset becomes four and their spread is zero even though the continuous teaching pattern spans eight. The neighbouring rows on either side have exchanged their high directions.
