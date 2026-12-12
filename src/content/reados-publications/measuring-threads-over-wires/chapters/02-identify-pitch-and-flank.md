---
book: measuring-threads-over-wires
chapterSlug: identify-pitch-and-flank
order: 2
title: "Identify pitch and flank angle"
description: "Recover pitch from several crest intervals and distinguish the flank half-angle from the full thread angle."
draft: false
---

The first inspector counts six bright crests in a magnified image and divides the distance from the first to the last by six. The result is unexpectedly small. Drawing those six centres as dots exposes the fault. Only five intervals separate six successive centres. Counting the end features and counting the spaces between them are different operations.

This is an illustration. On the Heath Street screw five nominal intervals occupy 7.500 mm axially. Fifteen occupy 22.500 mm. A check over a longer baseline reduces the influence of the same absolute endpoint reading error on the average pitch. It can also conceal local irregularity. An extra distance in one gap and a corresponding shortfall in the next can leave the total entirely unchanged.

```figure
type: svg
title: Three pitches from four crest centres
caption: The distance from the first crest centre to the fourth is 4.500 mm on the training thread. Cross section is schematic.
alt: Four flat crests have centre lines at zero, one and a half, three and four and a half millimetres.
viewbox: 0 0 500 240
body:
<path class="la" d="M28 159L65 95H85L132 176H138L185 95H205L252 176H258L305 95H325L372 176H378L425 95H445L482 159"/>
<path class="lf" d="M75 64H435"/>
<path class="lf dsh" d="M75 52V113"/><text class="txs" x="60" y="39">0.00</text>
<path class="lf dsh" d="M195 52V113"/><text class="txs" x="180" y="39">1.50</text>
<path class="lf dsh" d="M315 52V113"/><text class="txs" x="300" y="39">3.00</text>
<path class="lf dsh" d="M435 52V113"/><text class="txs" x="420" y="39">4.50</text>
<text class="txs" x="152" y="215">Axial position in mm</text>
```

## Work from coordinates as well as counts

Identify the same feature on each crest. On a truncated crest its left edge, right edge and apparent centre can give different coordinates. If widths vary, mixing edge and centre observations corrupts the spacing series. Define the optical convention and retain the original observations before forming averages. A burr at one edge can affect a centre calculated from both edges. Write down the ambiguity or inspect a more suitable feature.

Repeat the first-to-last calculation with successive pairs. A displaced crest makes the gap into it too large and the gap out of it too small. A counting mistake halfway through a sequence instead shifts every subsequent label. A scale error tends to grow with span. Each pattern suggests a different follow-up, and none is recoverable from the mean pitch alone. The comparison records below retain a consistent origin for precisely this reason.

## Locate the angle on the drawing

In the symmetric sixty-degree model the half-angle is thirty degrees. Measure it from the thread-profile bisector to one flank in axial section, not from the screw axis to the flank. The latter complement is sixty degrees for this example, an unfortunate coincidence with the full included angle. A number copied without its defining lines can survive a visual sanity check and still be wrong in a trigonometric expression.

Pitch and lead are equal on this single-start demonstration screw. On a multi-start screw pitch remains the axial spacing between adjacent corresponding thread forms, while the lead of a particular helix is the axial advance per revolution. Counting the starts requires tracing the separate helices or reliable drawing information. A side silhouette showing the same pitch does not establish the number of starts. Keep a separate field for these quantities even when the first exercise gives them the same numerical value.

If an optical image is tilted relative to the axial coordinate, its projected spacing can differ from the intended axial spacing. Increasing magnification makes a blurred or tilted image larger. It does not establish the axis. Re-establish the setup with its physical reference before interpreting the last decimal place. A believable pitch and an apparently familiar profile are clues to a designation, not authority to assign drawing limits from memory.

Review the preceding method in [Read the thread drawing](/reados/publications/measuring-threads-over-wires/read-the-thread-drawing/).

```figure
type: layers
title: Count the spaces
caption: Recover pitch from several crest intervals and distinguish the flank half-angle from the full thread angle.
- First crest | Establish the coordinate origin
- Last crest | Subtract the first coordinate
- Interval count | One less than the inclusive crest count
```

```figure
type: svg
title: Separating a displaced crest
caption: Recovered pitch mm against intervals from origin in the separating a displaced crest worksheet. Lines connect simulated observations.
alt: The plotted values range from 1.50000 to 1.50400. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Recovered pitch mm</text>
<text class="txs" x="12" y="73">1.5045</text>
<text class="txs" x="12" y="178">1.4995</text>
<text class="txs" x="82" y="193">1.00</text>
<text class="txs" x="419" y="193">15.00</text>
<text class="txs" x="172" y="220">Intervals from origin</text>
<path class="la" d="M90.00 164.55 L115.00 164.55 L140.00 164.55 L165.00 164.55 L190.00 164.55 L215.00 77.45 L240.00 164.55 L265.00 164.55 L290.00 164.55 L315.00 164.55 L340.00 164.55 L365.00 164.55 L390.00 164.55 L415.00 164.55 L440.00 164.55"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="115.00" cy="164.55" r="3"/>
<circle class="bxa" cx="140.00" cy="164.55" r="3"/>
<circle class="bxa" cx="165.00" cy="164.55" r="3"/>
<circle class="bxa" cx="190.00" cy="164.55" r="3"/>
<circle class="bxa" cx="215.00" cy="77.45" r="3"/>
<circle class="bxa" cx="240.00" cy="164.55" r="3"/>
<circle class="bxa" cx="265.00" cy="164.55" r="3"/>
<circle class="bxa" cx="290.00" cy="164.55" r="3"/>
<circle class="bxa" cx="315.00" cy="164.55" r="3"/>
<circle class="bxa" cx="340.00" cy="164.55" r="3"/>
<circle class="bxa" cx="365.00" cy="164.55" r="3"/>
<circle class="bxa" cx="390.00" cy="164.55" r="3"/>
<circle class="bxa" cx="415.00" cy="164.55" r="3"/>
<circle class="bxa" cx="440.00" cy="164.55" r="3"/>
```

## Try the short-baseline error test

Assume the last crest coordinate is high by 0.018 mm and the first is exact in an isolated paper trial. Over three intervals the inferred mean pitch is high by 0.006 mm. Over twelve intervals the same endpoint error adds only 0.0015 mm to the mean pitch. This arithmetic describes the effect of one fixed endpoint error. If every interval really is long by the same amount, lengthening the baseline preserves that mean pitch departure. Comparing a short and long baseline therefore tests different explanations for an observed discrepancy.

Retain an identifiable first crest in each image. If the operator moves the camera between measurements and establishes a fresh origin on a different physical crest, those baselines no longer share the original endpoint. Enter the new origin explicitly before treating changes in the mean as evidence of a changing pitch.


## Record A · Counting crest intervals

The first crest centre lies at stage position 21 mm. The specified pitch on this trial is 1.500 mm. Each row represents a different endpoint measured from that same first crest. Compute the positive axial span and divide by the number of enclosed intervals. The row with six intervals spans seven crest centres including both ends. An endpoint observation is independent of counting the intervening visible crests.

| Intervals from origin | Crests inclusive | End coordinate mm | Positive span mm | Inferred pitch mm | Pitch departure mm | Observation |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 2 | 22.5000 | 1.5000 | 1.50000 | 0.00000 | Agrees with drawing |
| 2 | 3 | 24.0000 | 3.0000 | 1.50000 | 0.00000 | Agrees with drawing |
| 3 | 4 | 25.5000 | 4.5000 | 1.50000 | 0.00000 | Agrees with drawing |
| 4 | 5 | 27.0000 | 6.0000 | 1.50000 | 0.00000 | Agrees with drawing |
| 5 | 6 | 28.5000 | 7.5000 | 1.50000 | 0.00000 | Agrees with drawing |
| 6 | 7 | 30.0000 | 9.0000 | 1.50000 | 0.00000 | Agrees with drawing |
| 7 | 8 | 31.5000 | 10.5000 | 1.50000 | 0.00000 | Agrees with drawing |
| 8 | 9 | 33.0000 | 12.0000 | 1.50000 | 0.00000 | Agrees with drawing |
| 9 | 10 | 34.5000 | 13.5000 | 1.50000 | 0.00000 | Agrees with drawing |
| 10 | 11 | 36.0000 | 15.0000 | 1.50000 | 0.00000 | Agrees with drawing |
| 11 | 12 | 37.5000 | 16.5000 | 1.50000 | 0.00000 | Agrees with drawing |
| 12 | 13 | 39.0000 | 18.0000 | 1.50000 | 0.00000 | Agrees with drawing |
| 13 | 14 | 40.5000 | 19.5000 | 1.50000 | 0.00000 | Agrees with drawing |
| 14 | 15 | 42.0000 | 21.0000 | 1.50000 | 0.00000 | Agrees with drawing |
| 15 | 16 | 43.5000 | 22.5000 | 1.50000 | 0.00000 | Agrees with drawing |


### Interpretation

The sixth endpoint interval gives 1.50000 mm per interval and the fifteenth gives 1.50000 mm. The short and long baselines agree on this clean record. Agreement checks the count and the coordinate transfer at sampled crests. It does not measure flank angle. For a similar real record retain the raw coordinates so a second inspector can difference consecutive centres as well as calculate a long-baseline mean.

## Record B · Reading a reversed axis

The first crest centre lies at stage position 93 mm. The specified pitch on this trial is 1.500 mm. Each row represents a different endpoint measured from that same first crest. Compute the positive axial span and divide by the number of enclosed intervals. The row with six intervals spans seven crest centres including both ends. An endpoint observation is independent of counting the intervening visible crests.

| Intervals from origin | Crests inclusive | End coordinate mm | Positive span mm | Inferred pitch mm | Pitch departure mm | Observation |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 2 | 91.5000 | 1.5000 | 1.50000 | 0.00000 | Agrees with drawing |
| 2 | 3 | 90.0000 | 3.0000 | 1.50000 | 0.00000 | Agrees with drawing |
| 3 | 4 | 88.5000 | 4.5000 | 1.50000 | 0.00000 | Agrees with drawing |
| 4 | 5 | 87.0000 | 6.0000 | 1.50000 | 0.00000 | Agrees with drawing |
| 5 | 6 | 85.5000 | 7.5000 | 1.50000 | 0.00000 | Agrees with drawing |
| 6 | 7 | 84.0000 | 9.0000 | 1.50000 | 0.00000 | Agrees with drawing |
| 7 | 8 | 82.5000 | 10.5000 | 1.50000 | 0.00000 | Agrees with drawing |
| 8 | 9 | 81.0000 | 12.0000 | 1.50000 | 0.00000 | Agrees with drawing |
| 9 | 10 | 79.5000 | 13.5000 | 1.50000 | 0.00000 | Agrees with drawing |
| 10 | 11 | 78.0000 | 15.0000 | 1.50000 | 0.00000 | Agrees with drawing |
| 11 | 12 | 76.5000 | 16.5000 | 1.50000 | 0.00000 | Agrees with drawing |
| 12 | 13 | 75.0000 | 18.0000 | 1.50000 | 0.00000 | Agrees with drawing |
| 13 | 14 | 73.5000 | 19.5000 | 1.50000 | 0.00000 | Agrees with drawing |
| 14 | 15 | 72.0000 | 21.0000 | 1.50000 | 0.00000 | Agrees with drawing |
| 15 | 16 | 70.5000 | 22.5000 | 1.50000 | 0.00000 | Agrees with drawing |


### Interpretation

The reversed stage ends at 70.500 mm after fifteen gaps. Subtract that coordinate from the 93.000 mm origin to obtain a positive 22.500 mm span. Dividing by fifteen gives 1.500 mm per interval. The sign of a stage displacement records direction. A negative pitch in this calculation would indicate a failure to separate orientation from the positive spacing being measured.

## Record C · Checking a longer baseline

The first crest centre lies at stage position 115 mm. The specified pitch on this trial is 1.250 mm. Each row represents a different endpoint measured from that same first crest. Compute the positive axial span and divide by the number of enclosed intervals. The row with six intervals spans seven crest centres including both ends. An endpoint observation is independent of counting the intervening visible crests.

| Intervals from origin | Crests inclusive | End coordinate mm | Positive span mm | Inferred pitch mm | Pitch departure mm | Observation |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 2 | 116.2500 | 1.2500 | 1.25000 | 0.00000 | Agrees with drawing |
| 2 | 3 | 117.5000 | 2.5000 | 1.25000 | 0.00000 | Agrees with drawing |
| 3 | 4 | 118.7500 | 3.7500 | 1.25000 | 0.00000 | Agrees with drawing |
| 4 | 5 | 120.0000 | 5.0000 | 1.25000 | 0.00000 | Agrees with drawing |
| 5 | 6 | 121.2500 | 6.2500 | 1.25000 | 0.00000 | Agrees with drawing |
| 6 | 7 | 122.5000 | 7.5000 | 1.25000 | 0.00000 | Agrees with drawing |
| 7 | 8 | 123.7500 | 8.7500 | 1.25000 | 0.00000 | Agrees with drawing |
| 8 | 9 | 125.0000 | 10.0000 | 1.25000 | 0.00000 | Agrees with drawing |
| 9 | 10 | 126.2500 | 11.2500 | 1.25000 | 0.00000 | Agrees with drawing |
| 10 | 11 | 127.5000 | 12.5000 | 1.25000 | 0.00000 | Agrees with drawing |
| 11 | 12 | 128.7500 | 13.7500 | 1.25000 | 0.00000 | Agrees with drawing |
| 12 | 13 | 130.0000 | 15.0000 | 1.25000 | 0.00000 | Agrees with drawing |
| 13 | 14 | 131.2500 | 16.2500 | 1.25000 | 0.00000 | Agrees with drawing |
| 14 | 15 | 132.5000 | 17.5000 | 1.25000 | 0.00000 | Agrees with drawing |
| 15 | 16 | 133.7500 | 18.7500 | 1.25000 | 0.00000 | Agrees with drawing |


### Interpretation

The sixth endpoint interval gives 1.25000 mm per interval and the fifteenth gives 1.25000 mm. The short and long baselines agree on this clean record. Agreement checks the count and the coordinate transfer at sampled crests. It does not measure flank angle. For a similar real record retain the raw coordinates so a second inspector can difference consecutive centres as well as calculate a long-baseline mean.

## Exercise · Separating a displaced crest

The first crest centre lies at stage position 43 mm. The specified pitch on this trial is 1.500 mm. Each row represents a different endpoint measured from that same first crest. Compute the positive axial span and divide by the number of enclosed intervals. The row with six intervals spans seven crest centres including both ends. An endpoint observation is independent of counting the intervening visible crests.

| Intervals from origin | Crests inclusive | End coordinate mm | Positive span mm | Inferred pitch mm | Pitch departure mm | Observation |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 2 | 44.5000 | 1.5000 | 1.50000 | 0.00000 | Agrees with drawing |
| 2 | 3 | 46.0000 | 3.0000 | 1.50000 | 0.00000 | Agrees with drawing |
| 3 | 4 | 47.5000 | 4.5000 | 1.50000 | 0.00000 | Agrees with drawing |
| 4 | 5 | 49.0000 | 6.0000 | 1.50000 | 0.00000 | Agrees with drawing |
| 5 | 6 | 50.5000 | 7.5000 | 1.50000 | 0.00000 | Agrees with drawing |
| 6 | 7 | 52.0240 | 9.0240 | 1.50400 | 0.00400 | Investigate this crest |
| 7 | 8 | 53.5000 | 10.5000 | 1.50000 | 0.00000 | Agrees with drawing |
| 8 | 9 | 55.0000 | 12.0000 | 1.50000 | 0.00000 | Agrees with drawing |
| 9 | 10 | 56.5000 | 13.5000 | 1.50000 | 0.00000 | Agrees with drawing |
| 10 | 11 | 58.0000 | 15.0000 | 1.50000 | 0.00000 | Agrees with drawing |
| 11 | 12 | 59.5000 | 16.5000 | 1.50000 | 0.00000 | Agrees with drawing |
| 12 | 13 | 61.0000 | 18.0000 | 1.50000 | 0.00000 | Agrees with drawing |
| 13 | 14 | 62.5000 | 19.5000 | 1.50000 | 0.00000 | Agrees with drawing |
| 14 | 15 | 64.0000 | 21.0000 | 1.50000 | 0.00000 | Agrees with drawing |
| 15 | 16 | 65.5000 | 22.5000 | 1.50000 | 0.00000 | Agrees with drawing |


### Worked answer

The sixth endpoint interval gives 1.50400 mm per interval and the fifteenth gives 1.50000 mm. Only the sixth endpoint is displaced. The adjacent intervals on either side of that crest have opposite errors. A correct first-to-last span hides them. For a similar real record retain the raw coordinates so a second inspector can difference consecutive centres as well as calculate a long-baseline mean. The sixth and seventh local gaps are 1.524 and 1.476 mm. Together they occupy exactly 3.000 mm.
