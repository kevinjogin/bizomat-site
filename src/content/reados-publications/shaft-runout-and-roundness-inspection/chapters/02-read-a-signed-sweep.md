---
book: shaft-runout-and-roundness-inspection
chapterSlug: read-a-signed-sweep
order: 2
title: "Read a signed sweep"
description: "Calculate indicated travel from signed extremes and test an eight position record against a denser pass."
draft: false
---

The first slip says 32. The largest number on the original sheet is only 22. The smallest is minus ten. An inspector who subtracts ten from twenty two would report twelve and lose twenty micrometres of observed travel.

## Subtract signed readings

Think of the dial as a number line. From minus ten to zero is ten divisions. From zero to positive twenty two is another twenty two. The total movement between the two extremes is therefore 32 micrometres. Algebraically subtract the minimum including its sign from the maximum.

Add a constant of ten to every observation. The lowest now becomes zero and the highest becomes 32. The range survives. Adding a different constant to each observation would change the range. Preserve one instrument setting for the full track and document any interruption.

The classroom limit for this sampled range is 35 micrometres. The eight readings leave three micrometres between the observed range and that limit. The correct description is that the sampled range clears this comparison. A maximum between the marks might still change the result.

## Keep the extremes attached to their positions

At 135 degrees the first trace reads positive twenty two. At 315 degrees it reads minus ten. These marks happen to be opposite. Identifying that pair suggests a useful further check but cannot establish that a circular shaft is simply displaced from the reference axis. A mixed profile can have extremes at those same positions.

When several directions tie, keep each of them. Selecting the first high point on one pass and the last on another can manufacture an apparent phase change. Inspect the neighbouring values before assigning a single angular location.

## Read a running range

Each sheet below records observations every fifteen degrees. After each row, retain the lowest and highest observations encountered so far. The running range can stay level or increase. A falling value in that column signals an error in the record or a change in which observations are retained.

The last column marks the eight readings that would survive a coarser plan. Compute the range of just those rows separately. The running columns always refer to the denser pass. In the final trial one extra high reading is deliberately placed between two coarse marks. This is a comparison of sampling plans, not a reconstruction of the original training shaft between its observed positions.

Reduce the eight marked indications to sampled travel and locate both extremes. See the [BIZOMAT guide](/tools/shaft-runout/) for the inputs and use the [calculator](/tools/?tool=shaft-runout) to check the applicable step.

Review the preceding method in [Define the indicator track](/reados/publications/shaft-runout-and-roundness-inspection/define-the-indicator-track/).

```figure
type: layers
title: From low reading to sampled travel
caption: Calculate indicated travel from signed extremes and test an eight position record against a denser pass.
- Locate | Low reading
- Establish | High reading
- Check | Sampled travel
```

```figure
type: svg
title: Peak between marks
caption: Indication µm against angle deg in the peak between marks worksheet. Lines connect simulated observations.
alt: The plotted values range from -16.00000 to 16.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Indication µm</text>
<text class="txs" x="3" y="70">19.8400</text>
<text class="txs" x="3" y="178">-19.8400</text>
<text class="txs" x="82" y="193">0.000</text>
<text class="txs" x="388" y="193">360.000</text>
<text class="txs" x="172" y="220">Angle deg</text>
<path class="la" d="M90.00 78.94 L104.58 77.45 L119.17 78.94 L133.75 83.29 L148.33 90.21 L162.92 99.23 L177.50 109.73 L192.08 121.00 L206.67 132.27 L221.25 142.77 L235.83 151.79 L250.42 158.71 L265.00 163.06 L279.58 164.55 L294.17 163.06 L308.75 158.71 L323.33 151.79 L337.92 142.77 L352.50 132.27 L367.08 121.00 L381.67 109.73 L396.25 99.23 L410.83 90.21 L425.42 83.29 L440.00 78.94"/>
<circle class="bxa" cx="90.00" cy="78.94" r="3"/>
<circle class="bxa" cx="104.58" cy="77.45" r="3"/>
<circle class="bxa" cx="119.17" cy="78.94" r="3"/>
<circle class="bxa" cx="133.75" cy="83.29" r="3"/>
<circle class="bxa" cx="148.33" cy="90.21" r="3"/>
<circle class="bxa" cx="162.92" cy="99.23" r="3"/>
<circle class="bxa" cx="177.50" cy="109.73" r="3"/>
<circle class="bxa" cx="192.08" cy="121.00" r="3"/>
<circle class="bxa" cx="206.67" cy="132.27" r="3"/>
<circle class="bxa" cx="221.25" cy="142.77" r="3"/>
<circle class="bxa" cx="235.83" cy="151.79" r="3"/>
<circle class="bxa" cx="250.42" cy="158.71" r="3"/>
<circle class="bxa" cx="265.00" cy="163.06" r="3"/>
<circle class="bxa" cx="279.58" cy="164.55" r="3"/>
<circle class="bxa" cx="294.17" cy="163.06" r="3"/>
<circle class="bxa" cx="308.75" cy="158.71" r="3"/>
<circle class="bxa" cx="323.33" cy="151.79" r="3"/>
<circle class="bxa" cx="337.92" cy="142.77" r="3"/>
<circle class="bxa" cx="352.50" cy="132.27" r="3"/>
<circle class="bxa" cx="367.08" cy="121.00" r="3"/>
<circle class="bxa" cx="381.67" cy="109.73" r="3"/>
<circle class="bxa" cx="396.25" cy="99.23" r="3"/>
<circle class="bxa" cx="410.83" cy="90.21" r="3"/>
<circle class="bxa" cx="425.42" cy="83.29" r="3"/>
<circle class="bxa" cx="440.00" cy="78.94" r="3"/>
```

## Record A · Centred wave

At what angle has this running range first reached the full value?

| Angle deg | Index | Reading µm | Low so far | High so far | Range so far | Eight marks |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 16 | 16 | 16 | 0 | Yes |
| 15 | 1 | 15.454813 | 15.454813 | 16 | 0.545187 | No |
| 30 | 2 | 13.856406 | 13.856406 | 16 | 2.143594 | No |
| 45 | 3 | 11.313708 | 11.313708 | 16 | 4.686292 | Yes |
| 60 | 4 | 8 | 8 | 16 | 8 | No |
| 75 | 5 | 4.141105 | 4.141105 | 16 | 11.858895 | No |
| 90 | 6 | 0 | 0 | 16 | 16 | Yes |
| 105 | 7 | -4.141105 | -4.141105 | 16 | 20.141105 | No |
| 120 | 8 | -8 | -8 | 16 | 24 | No |
| 135 | 9 | -11.313708 | -11.313708 | 16 | 27.313708 | Yes |
| 150 | 10 | -13.856406 | -13.856406 | 16 | 29.856406 | No |
| 165 | 11 | -15.454813 | -15.454813 | 16 | 31.454813 | No |
| 180 | 12 | -16 | -16 | 16 | 32 | Yes |
| 195 | 13 | -15.454813 | -16 | 16 | 32 | No |
| 210 | 14 | -13.856406 | -16 | 16 | 32 | No |
| 225 | 15 | -11.313708 | -16 | 16 | 32 | Yes |
| 240 | 16 | -8 | -16 | 16 | 32 | No |
| 255 | 17 | -4.141105 | -16 | 16 | 32 | No |
| 270 | 18 | 0 | -16 | 16 | 32 | Yes |
| 285 | 19 | 4.141105 | -16 | 16 | 32 | No |
| 300 | 20 | 8 | -16 | 16 | 32 | No |
| 315 | 21 | 11.313708 | -16 | 16 | 32 | Yes |
| 330 | 22 | 13.856406 | -16 | 16 | 32 | No |
| 345 | 23 | 15.454813 | -16 | 16 | 32 | No |
| 360 | 24 | 16 | -16 | 16 | 32 | No |


### Interpretation

At 180 degrees both extremes have appeared and the range reaches 32. That can only be confirmed by finishing the turn. The first half alone contains no promise about the second.

## Record B · Offset scale

Can a positive shift of eight make the part meet a tighter travel limit?

| Angle deg | Index | Reading µm | Low so far | High so far | Range so far | Eight marks |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 24 | 24 | 24 | 0 | Yes |
| 15 | 1 | 23.454813 | 23.454813 | 24 | 0.545187 | No |
| 30 | 2 | 21.856406 | 21.856406 | 24 | 2.143594 | No |
| 45 | 3 | 19.313708 | 19.313708 | 24 | 4.686292 | Yes |
| 60 | 4 | 16 | 16 | 24 | 8 | No |
| 75 | 5 | 12.141105 | 12.141105 | 24 | 11.858895 | No |
| 90 | 6 | 8 | 8 | 24 | 16 | Yes |
| 105 | 7 | 3.858895 | 3.858895 | 24 | 20.141105 | No |
| 120 | 8 | 0 | 0 | 24 | 24 | No |
| 135 | 9 | -3.313708 | -3.313708 | 24 | 27.313708 | Yes |
| 150 | 10 | -5.856406 | -5.856406 | 24 | 29.856406 | No |
| 165 | 11 | -7.454813 | -7.454813 | 24 | 31.454813 | No |
| 180 | 12 | -8 | -8 | 24 | 32 | Yes |
| 195 | 13 | -7.454813 | -8 | 24 | 32 | No |
| 210 | 14 | -5.856406 | -8 | 24 | 32 | No |
| 225 | 15 | -3.313708 | -8 | 24 | 32 | Yes |
| 240 | 16 | 0 | -8 | 24 | 32 | No |
| 255 | 17 | 3.858895 | -8 | 24 | 32 | No |
| 270 | 18 | 8 | -8 | 24 | 32 | Yes |
| 285 | 19 | 12.141105 | -8 | 24 | 32 | No |
| 300 | 20 | 16 | -8 | 24 | 32 | No |
| 315 | 21 | 19.313708 | -8 | 24 | 32 | Yes |
| 330 | 22 | 21.856406 | -8 | 24 | 32 | No |
| 345 | 23 | 23.454813 | -8 | 24 | 32 | No |
| 360 | 24 | 24 | -8 | 24 | 32 | No |


### Interpretation

The extremes move to positive 24 and minus eight. Their difference remains 32. A constant zero adjustment changes the signed endpoints together.

## Record C · Peak between marks

Use only the rows marked Yes and then use the full sheet. How much travel goes missing?

| Angle deg | Index | Reading µm | Low so far | High so far | Range so far | Eight marks |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 15.454813 | 15.454813 | 15.454813 | 0 | Yes |
| 15 | 1 | 16 | 15.454813 | 16 | 0.545187 | No |
| 30 | 2 | 15.454813 | 15.454813 | 16 | 0.545187 | No |
| 45 | 3 | 13.856406 | 13.856406 | 16 | 2.143594 | Yes |
| 60 | 4 | 11.313708 | 11.313708 | 16 | 4.686292 | No |
| 75 | 5 | 8 | 8 | 16 | 8 | No |
| 90 | 6 | 4.141105 | 4.141105 | 16 | 11.858895 | Yes |
| 105 | 7 | 0 | 0 | 16 | 16 | No |
| 120 | 8 | -4.141105 | -4.141105 | 16 | 20.141105 | No |
| 135 | 9 | -8 | -8 | 16 | 24 | Yes |
| 150 | 10 | -11.313708 | -11.313708 | 16 | 27.313708 | No |
| 165 | 11 | -13.856406 | -13.856406 | 16 | 29.856406 | No |
| 180 | 12 | -15.454813 | -15.454813 | 16 | 31.454813 | Yes |
| 195 | 13 | -16 | -16 | 16 | 32 | No |
| 210 | 14 | -15.454813 | -16 | 16 | 32 | No |
| 225 | 15 | -13.856406 | -16 | 16 | 32 | Yes |
| 240 | 16 | -11.313708 | -16 | 16 | 32 | No |
| 255 | 17 | -8 | -16 | 16 | 32 | No |
| 270 | 18 | -4.141105 | -16 | 16 | 32 | Yes |
| 285 | 19 | 0 | -16 | 16 | 32 | No |
| 300 | 20 | 4.141105 | -16 | 16 | 32 | No |
| 315 | 21 | 8 | -16 | 16 | 32 | Yes |
| 330 | 22 | 11.313708 | -16 | 16 | 32 | No |
| 345 | 23 | 13.856406 | -16 | 16 | 32 | No |
| 360 | 24 | 15.454813 | -16 | 16 | 32 | No |


### Interpretation

The eight marks give about 30.9096 against 32 on the denser grid. The loss of about 1.0904 arises because neither peak lies on the coarse grid.

## Exercise · Narrow excursion

A comparison limit is 35. Explain the conflicting decisions from the two sampling plans and identify the next observation.

| Angle deg | Index | Reading µm | Low so far | High so far | Range so far | Eight marks |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 16 | 16 | 16 | 0 | Yes |
| 15 | 1 | 27.454813 | 16 | 27.454813 | 11.454813 | No |
| 30 | 2 | 13.856406 | 13.856406 | 27.454813 | 13.598407 | No |
| 45 | 3 | 11.313708 | 11.313708 | 27.454813 | 16.141105 | Yes |
| 60 | 4 | 8 | 8 | 27.454813 | 19.454813 | No |
| 75 | 5 | 4.141105 | 4.141105 | 27.454813 | 23.313708 | No |
| 90 | 6 | 0 | 0 | 27.454813 | 27.454813 | Yes |
| 105 | 7 | -4.141105 | -4.141105 | 27.454813 | 31.595918 | No |
| 120 | 8 | -8 | -8 | 27.454813 | 35.454813 | No |
| 135 | 9 | -11.313708 | -11.313708 | 27.454813 | 38.768522 | Yes |
| 150 | 10 | -13.856406 | -13.856406 | 27.454813 | 41.31122 | No |
| 165 | 11 | -15.454813 | -15.454813 | 27.454813 | 42.909626 | No |
| 180 | 12 | -16 | -16 | 27.454813 | 43.454813 | Yes |
| 195 | 13 | -15.454813 | -16 | 27.454813 | 43.454813 | No |
| 210 | 14 | -13.856406 | -16 | 27.454813 | 43.454813 | No |
| 225 | 15 | -11.313708 | -16 | 27.454813 | 43.454813 | Yes |
| 240 | 16 | -8 | -16 | 27.454813 | 43.454813 | No |
| 255 | 17 | -4.141105 | -16 | 27.454813 | 43.454813 | No |
| 270 | 18 | 0 | -16 | 27.454813 | 43.454813 | Yes |
| 285 | 19 | 4.141105 | -16 | 27.454813 | 43.454813 | No |
| 300 | 20 | 8 | -16 | 27.454813 | 43.454813 | No |
| 315 | 21 | 11.313708 | -16 | 27.454813 | 43.454813 | Yes |
| 330 | 22 | 13.856406 | -16 | 27.454813 | 43.454813 | No |
| 345 | 23 | 15.454813 | -16 | 27.454813 | 43.454813 | No |
| 360 | 24 | 16 | -16 | 27.454813 | 43.454813 | No |


### Worked answer

The eight marks still span 32. At fifteen degrees the reading reaches about 27.4548 and the full sampled range reaches 43.4548. Repeat the region around fifteen degrees and preserve the larger indication for review.
