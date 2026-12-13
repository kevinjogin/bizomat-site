---
book: inspecting-precision-bores
chapterSlug: challenge-the-zero
order: 3
title: "Challenge the zero"
description: "Use bracketed reference observations to separate an instrument change from an apparent change of bore size."
draft: false
---

A second inspection is proposed for the low reading at depth thirty. The operator suggests setting the comparator once and checking the ring again after the last sleeve. What sort of reference movement could that plan miss?

## Bracket a reading

Keep an opening ring observation, the work observation and a closing ring observation in acquisition order. A difference between the two ring observations is evidence about the measuring system over that interval. It is tempting to assign half the difference to the work reading. That assumes a particular time history and a particular position of the observation within it.

Consider an opening indication of two and a closing indication of eight. The work reading was fourteen. With a stable early reference of two the implied size is 50.012 mm. If the reference had already moved to eight the implied size is 50.006 mm. An intermediate estimate of 50.009 mm requires more than the two endpoint checks.

## Make a change observable

The training series uses a comparison piece of constant size 50.012 mm. Every work observation has a contemporary ring check. The ring and work indications share the same additive shift. This deliberately simple arrangement lets us calculate what an observer would lose by discarding intermediate references.

The raw size column uses only the opening reference of two. The paired column uses the current reference. Both use a fifty millimetre ring and a positive size response. The unchecked error column is the difference expressed in micrometres. The sequence column is acquisition order and says nothing about elapsed time unless the observations are equally timed.

## Return to the suspect sleeve

For the confirmation run mark the original direction and depth before reading the work. Observe the ring and repeat the physical contact on the sleeve. Compare the repeat with the original at the same address. Record any change of setting, operator or instrument between attempts.

In the running case a new reference check gives two, the work gives zero and the return to the ring gives two again. The paired comparison repeats the low observation. That makes a persistent zero shift a less persuasive explanation for this particular finding. It leaves the support and the direction of measurement to investigate.

A real instrument can change response as well as zero. One setting size alone cannot distinguish a scale change from an additive change across the full measuring range. Use the applicable calibration evidence for that question.

Review the preceding method in [Transfer the setting ring](/reados/publications/inspecting-precision-bores/transfer-the-setting-ring/).

```figure
type: layers
title: From opening check to closing check
caption: Use bracketed reference observations to separate an instrument change from an apparent change of bore size.
- Locate | Opening check
- Establish | Part sequence
- Check | Closing check
```

```figure
type: svg
title: Steady movement
caption: Unchecked error µm against sequence in the steady movement worksheet. Lines connect simulated observations.
alt: The plotted values range from 0.00000 to 6.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Unchecked error µm</text>
<text class="txs" x="3" y="70">6.7200</text>
<text class="txs" x="3" y="178">-0.7200</text>
<text class="txs" x="82" y="193">0.000</text>
<text class="txs" x="388" y="193">24.000</text>
<text class="txs" x="172" y="220">Sequence</text>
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

## Record A · Stable zero

Does a stable reference reading of two introduce a two micrometre error when subtracted correctly?

| Sequence | Ring before | Ring now | Work | Unchecked error | Raw size mm | Paired size mm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 1 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 2 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 3 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 4 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 5 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 6 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 7 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 8 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 9 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 10 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 11 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 12 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 13 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 14 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 15 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 16 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 17 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 18 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 19 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 20 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 21 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 22 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 23 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 24 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |


### Interpretation

No. All paired differences are twelve. The nonzero setting disappears when the reference and work readings share it. The first reference also remains valid throughout this ideal series.

## Record B · Steady movement

At which sequence does an opening correction alone first introduce a three micrometre error?

| Sequence | Ring before | Ring now | Work | Unchecked error | Raw size mm | Paired size mm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 1 | 2 | 2.25 | 14.25 | 0.25 | 50.01225 | 50.012 |
| 2 | 2 | 2.5 | 14.5 | 0.5 | 50.0125 | 50.012 |
| 3 | 2 | 2.75 | 14.75 | 0.75 | 50.01275 | 50.012 |
| 4 | 2 | 3 | 15 | 1 | 50.013 | 50.012 |
| 5 | 2 | 3.25 | 15.25 | 1.25 | 50.01325 | 50.012 |
| 6 | 2 | 3.5 | 15.5 | 1.5 | 50.0135 | 50.012 |
| 7 | 2 | 3.75 | 15.75 | 1.75 | 50.01375 | 50.012 |
| 8 | 2 | 4 | 16 | 2 | 50.014 | 50.012 |
| 9 | 2 | 4.25 | 16.25 | 2.25 | 50.01425 | 50.012 |
| 10 | 2 | 4.5 | 16.5 | 2.5 | 50.0145 | 50.012 |
| 11 | 2 | 4.75 | 16.75 | 2.75 | 50.01475 | 50.012 |
| 12 | 2 | 5 | 17 | 3 | 50.015 | 50.012 |
| 13 | 2 | 5.25 | 17.25 | 3.25 | 50.01525 | 50.012 |
| 14 | 2 | 5.5 | 17.5 | 3.5 | 50.0155 | 50.012 |
| 15 | 2 | 5.75 | 17.75 | 3.75 | 50.01575 | 50.012 |
| 16 | 2 | 6 | 18 | 4 | 50.016 | 50.012 |
| 17 | 2 | 6.25 | 18.25 | 4.25 | 50.01625 | 50.012 |
| 18 | 2 | 6.5 | 18.5 | 4.5 | 50.0165 | 50.012 |
| 19 | 2 | 6.75 | 18.75 | 4.75 | 50.01675 | 50.012 |
| 20 | 2 | 7 | 19 | 5 | 50.017 | 50.012 |
| 21 | 2 | 7.25 | 19.25 | 5.25 | 50.01725 | 50.012 |
| 22 | 2 | 7.5 | 19.5 | 5.5 | 50.0175 | 50.012 |
| 23 | 2 | 7.75 | 19.75 | 5.75 | 50.01775 | 50.012 |
| 24 | 2 | 8 | 20 | 6 | 50.018 | 50.012 |


### Interpretation

At sequence twelve the current reference has reached five. The original reference is two. Their difference is three, which also separates the raw and paired size columns in micrometres.

## Record C · Step at halfway

Compare the two observations on either side of the jump. Would linear interpolation between opening and closing checks recover them?

| Sequence | Ring before | Ring now | Work | Unchecked error | Raw size mm | Paired size mm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 1 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 2 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 3 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 4 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 5 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 6 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 7 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 8 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 9 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 10 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 11 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 12 | 2 | 8 | 20 | 6 | 50.018 | 50.012 |
| 13 | 2 | 8 | 20 | 6 | 50.018 | 50.012 |
| 14 | 2 | 8 | 20 | 6 | 50.018 | 50.012 |
| 15 | 2 | 8 | 20 | 6 | 50.018 | 50.012 |
| 16 | 2 | 8 | 20 | 6 | 50.018 | 50.012 |
| 17 | 2 | 8 | 20 | 6 | 50.018 | 50.012 |
| 18 | 2 | 8 | 20 | 6 | 50.018 | 50.012 |
| 19 | 2 | 8 | 20 | 6 | 50.018 | 50.012 |
| 20 | 2 | 8 | 20 | 6 | 50.018 | 50.012 |
| 21 | 2 | 8 | 20 | 6 | 50.018 | 50.012 |
| 22 | 2 | 8 | 20 | 6 | 50.018 | 50.012 |
| 23 | 2 | 8 | 20 | 6 | 50.018 | 50.012 |
| 24 | 2 | 8 | 20 | 6 | 50.018 | 50.012 |


### Interpretation

Sequence eleven still has the original reference. Sequence twelve has already moved by six. A straight interpolation would spread that single abrupt event over the entire series and miscorrect both observations.

## Exercise · Return to origin

The closing reading matches the opening reading. Find the largest undetected error if the intermediate ring checks were discarded.

| Sequence | Ring before | Ring now | Work | Unchecked error | Raw size mm | Paired size mm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |
| 1 | 2 | 2.5 | 14.5 | 0.5 | 50.0125 | 50.012 |
| 2 | 2 | 3 | 15 | 1 | 50.013 | 50.012 |
| 3 | 2 | 3.5 | 15.5 | 1.5 | 50.0135 | 50.012 |
| 4 | 2 | 4 | 16 | 2 | 50.014 | 50.012 |
| 5 | 2 | 4.5 | 16.5 | 2.5 | 50.0145 | 50.012 |
| 6 | 2 | 5 | 17 | 3 | 50.015 | 50.012 |
| 7 | 2 | 5.5 | 17.5 | 3.5 | 50.0155 | 50.012 |
| 8 | 2 | 6 | 18 | 4 | 50.016 | 50.012 |
| 9 | 2 | 6.5 | 18.5 | 4.5 | 50.0165 | 50.012 |
| 10 | 2 | 7 | 19 | 5 | 50.017 | 50.012 |
| 11 | 2 | 7.5 | 19.5 | 5.5 | 50.0175 | 50.012 |
| 12 | 2 | 8 | 20 | 6 | 50.018 | 50.012 |
| 13 | 2 | 7.5 | 19.5 | 5.5 | 50.0175 | 50.012 |
| 14 | 2 | 7 | 19 | 5 | 50.017 | 50.012 |
| 15 | 2 | 6.5 | 18.5 | 4.5 | 50.0165 | 50.012 |
| 16 | 2 | 6 | 18 | 4 | 50.016 | 50.012 |
| 17 | 2 | 5.5 | 17.5 | 3.5 | 50.0155 | 50.012 |
| 18 | 2 | 5 | 17 | 3 | 50.015 | 50.012 |
| 19 | 2 | 4.5 | 16.5 | 2.5 | 50.0145 | 50.012 |
| 20 | 2 | 4 | 16 | 2 | 50.014 | 50.012 |
| 21 | 2 | 3.5 | 15.5 | 1.5 | 50.0135 | 50.012 |
| 22 | 2 | 3 | 15 | 1 | 50.013 | 50.012 |
| 23 | 2 | 2.5 | 14.5 | 0.5 | 50.0125 | 50.012 |
| 24 | 2 | 2 | 14 | 0 | 50.012 | 50.012 |


### Worked answer

At sequence twelve the reference reaches eight, six above the opening value. The apparent diameter becomes 50.018. Paired readings preserve 50.012. Agreement at the two ends cannot exclude this excursion.
