---
book: shaft-runout-and-roundness-inspection
chapterSlug: compare-repeated-sweeps
order: 3
title: "Compare repeated sweeps"
description: "Match two passes by physical angle and identify differences concealed by similar ranges."
draft: false
---

The second strip gives a range one micrometre larger than the first. A supervisor asks whether any particular mark moved by more than one. The two strips alone cannot answer. The original angular sheets can.

## Put the passes on one scale

The repeat readings in the original order are minus seven, three, eighteen, twenty three, eleven, minus one, minus four and minus ten micrometres. The maximum of twenty three and minimum of minus ten recover the second range of 33. The highest and lowest sampled marks remain at 135 and 315 degrees.

Subtract the first observation from the second at every matching mark. The eight signed changes are one, zero, two, one, minus one, minus two, one and zero. Their sum is two. Divide by eight for a mean shift of positive 0.25 micrometre. The greatest absolute change is two. Both ninety and 225 degrees reach that value with opposite signs.

The classroom comparison allows three micrometres at any matched position. The eight changes meet that condition. Subtracting the two ranges would have reported only one micrometre. Averaging the signed changes would have reported even less. Each statistic answers its own question.

## Leave the zero in place

A common shift of four on every observation would preserve the range while failing the paired comparison at every mark. Removing the average shift first would make such a repeat look ideal. Report the original comparison before exploring what removal of a known reference change would do.

If the instrument was reset between passes, recover the reference history. Without that link a comparison of shapes may still be informative, but the original absolute agreement question remains open. Likewise, an angular mismatch can give large local differences where the signal changes quickly.

## Look beyond two turns

These paired readings describe two observations per position on one setup. They do not quantify a complete measurement system across operators, instruments and days. Record which operations were repeated. Repeating only the indicator contact and repeating the whole mounting are different experiments.

The following records include the closure mark and use a separate fourteen micrometre cosine as the first sweep. The decision column compares each absolute difference with three. The original eight marks occur every third row beginning at zero and excluding the final return. The extra points help locate where the two sweeps first separate.

Compare the first and repeat sweeps at eight matching angles and find the largest absolute difference. See the [BIZOMAT guide](/tools/dial-indicator-repeatability/) for the inputs and use the [calculator](/tools/?tool=dial-indicator-repeatability) to check the applicable step.

Review the preceding method in [Read a signed sweep](/reados/publications/shaft-runout-and-roundness-inspection/read-a-signed-sweep/).

```figure
type: layers
title: From common index to largest disagreement
caption: Match two passes by physical angle and identify differences concealed by similar ranges.
- Locate | Common index
- Establish | Signed change
- Check | Largest disagreement
```

```figure
type: svg
title: Local change
caption: Paired change µm against angle deg in the local change worksheet. Lines connect simulated observations.
alt: The plotted values range from 0.00000 to 6.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Paired change µm</text>
<text class="txs" x="3" y="70">6.7200</text>
<text class="txs" x="3" y="178">-0.7200</text>
<text class="txs" x="82" y="193">0.000</text>
<text class="txs" x="388" y="193">360.000</text>
<text class="txs" x="172" y="220">Angle deg</text>
<path class="la" d="M90.00 164.55 L104.58 164.55 L119.17 164.55 L133.75 164.55 L148.33 164.55 L162.92 164.55 L177.50 164.55 L192.08 164.55 L206.67 164.55 L221.25 77.45 L235.83 164.55 L250.42 164.55 L265.00 164.55 L279.58 164.55 L294.17 164.55 L308.75 164.55 L323.33 164.55 L337.92 164.55 L352.50 164.55 L367.08 164.55 L381.67 164.55 L396.25 164.55 L410.83 164.55 L425.42 164.55 L440.00 164.55"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="104.58" cy="164.55" r="3"/>
<circle class="bxa" cx="119.17" cy="164.55" r="3"/>
<circle class="bxa" cx="133.75" cy="164.55" r="3"/>
<circle class="bxa" cx="148.33" cy="164.55" r="3"/>
<circle class="bxa" cx="162.92" cy="164.55" r="3"/>
<circle class="bxa" cx="177.50" cy="164.55" r="3"/>
<circle class="bxa" cx="192.08" cy="164.55" r="3"/>
<circle class="bxa" cx="206.67" cy="164.55" r="3"/>
<circle class="bxa" cx="221.25" cy="77.45" r="3"/>
<circle class="bxa" cx="235.83" cy="164.55" r="3"/>
<circle class="bxa" cx="250.42" cy="164.55" r="3"/>
<circle class="bxa" cx="265.00" cy="164.55" r="3"/>
<circle class="bxa" cx="279.58" cy="164.55" r="3"/>
<circle class="bxa" cx="294.17" cy="164.55" r="3"/>
<circle class="bxa" cx="308.75" cy="164.55" r="3"/>
<circle class="bxa" cx="323.33" cy="164.55" r="3"/>
<circle class="bxa" cx="337.92" cy="164.55" r="3"/>
<circle class="bxa" cx="352.50" cy="164.55" r="3"/>
<circle class="bxa" cx="367.08" cy="164.55" r="3"/>
<circle class="bxa" cx="381.67" cy="164.55" r="3"/>
<circle class="bxa" cx="396.25" cy="164.55" r="3"/>
<circle class="bxa" cx="410.83" cy="164.55" r="3"/>
<circle class="bxa" cx="425.42" cy="164.55" r="3"/>
<circle class="bxa" cx="440.00" cy="164.55" r="3"/>
```

## Record A · Common shift

Both sweeps cover the same range. How many of the eight original marks exceed the paired limit?

| Angle deg | First µm | Repeat µm | Change µm | Absolute µm | Limit µm | Decision |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 14 | 18 | 4 | 4 | 3 | Review |
| 15 | 13.522962 | 17.522962 | 4 | 4 | 3 | Review |
| 30 | 12.124356 | 16.124356 | 4 | 4 | 3 | Review |
| 45 | 9.899495 | 13.899495 | 4 | 4 | 3 | Review |
| 60 | 7 | 11 | 4 | 4 | 3 | Review |
| 75 | 3.623467 | 7.623467 | 4 | 4 | 3 | Review |
| 90 | 0 | 4 | 4 | 4 | 3 | Review |
| 105 | -3.623467 | 0.376533 | 4 | 4 | 3 | Review |
| 120 | -7 | -3 | 4 | 4 | 3 | Review |
| 135 | -9.899495 | -5.899495 | 4 | 4 | 3 | Review |
| 150 | -12.124356 | -8.124356 | 4 | 4 | 3 | Review |
| 165 | -13.522962 | -9.522962 | 4 | 4 | 3 | Review |
| 180 | -14 | -10 | 4 | 4 | 3 | Review |
| 195 | -13.522962 | -9.522962 | 4 | 4 | 3 | Review |
| 210 | -12.124356 | -8.124356 | 4 | 4 | 3 | Review |
| 225 | -9.899495 | -5.899495 | 4 | 4 | 3 | Review |
| 240 | -7 | -3 | 4 | 4 | 3 | Review |
| 255 | -3.623467 | 0.376533 | 4 | 4 | 3 | Review |
| 270 | 0 | 4 | 4 | 4 | 3 | Review |
| 285 | 3.623467 | 7.623467 | 4 | 4 | 3 | Review |
| 300 | 7 | 11 | 4 | 4 | 3 | Review |
| 315 | 9.899495 | 13.899495 | 4 | 4 | 3 | Review |
| 330 | 12.124356 | 16.124356 | 4 | 4 | 3 | Review |
| 345 | 13.522962 | 17.522962 | 4 | 4 | 3 | Review |
| 360 | 14 | 18 | 4 | 4 | 3 | Review |


### Interpretation

Every one of the eight changes by four. Their ranges both remain 28. The three micrometre paired limit detects the common displacement that a comparison of ranges would discard.

## Record B · Local change

Where is the largest local change and what happens to the overall travel?

| Angle deg | First µm | Repeat µm | Change µm | Absolute µm | Limit µm | Decision |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 14 | 14 | 0 | 0 | 3 | Inside |
| 15 | 13.522962 | 13.522962 | 0 | 0 | 3 | Inside |
| 30 | 12.124356 | 12.124356 | 0 | 0 | 3 | Inside |
| 45 | 9.899495 | 9.899495 | 0 | 0 | 3 | Inside |
| 60 | 7 | 7 | 0 | 0 | 3 | Inside |
| 75 | 3.623467 | 3.623467 | 0 | 0 | 3 | Inside |
| 90 | 0 | 0 | 0 | 0 | 3 | Inside |
| 105 | -3.623467 | -3.623467 | 0 | 0 | 3 | Inside |
| 120 | -7 | -7 | 0 | 0 | 3 | Inside |
| 135 | -9.899495 | -3.899495 | 6 | 6 | 3 | Review |
| 150 | -12.124356 | -12.124356 | 0 | 0 | 3 | Inside |
| 165 | -13.522962 | -13.522962 | 0 | 0 | 3 | Inside |
| 180 | -14 | -14 | 0 | 0 | 3 | Inside |
| 195 | -13.522962 | -13.522962 | 0 | 0 | 3 | Inside |
| 210 | -12.124356 | -12.124356 | 0 | 0 | 3 | Inside |
| 225 | -9.899495 | -9.899495 | 0 | 0 | 3 | Inside |
| 240 | -7 | -7 | 0 | 0 | 3 | Inside |
| 255 | -3.623467 | -3.623467 | 0 | 0 | 3 | Inside |
| 270 | 0 | 0 | 0 | 0 | 3 | Inside |
| 285 | 3.623467 | 3.623467 | 0 | 0 | 3 | Inside |
| 300 | 7 | 7 | 0 | 0 | 3 | Inside |
| 315 | 9.899495 | 9.899495 | 0 | 0 | 3 | Inside |
| 330 | 12.124356 | 12.124356 | 0 | 0 | 3 | Inside |
| 345 | 13.522962 | 13.522962 | 0 | 0 | 3 | Inside |
| 360 | 14 | 14 | 0 | 0 | 3 | Inside |


### Interpretation

At 135 degrees the repeat rises by six. Neither extreme moves. This local change therefore leaves overall travel at 28 while exceeding the paired limit.

## Record C · One index late

Which correction to the record should be tested before applying a zero adjustment?

| Angle deg | First µm | Repeat µm | Change µm | Absolute µm | Limit µm | Decision |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 14 | 9.899495 | -4.100505 | 4.100505 | 3 | Review |
| 15 | 13.522962 | 7 | -6.522962 | 6.522962 | 3 | Review |
| 30 | 12.124356 | 3.623467 | -8.500889 | 8.500889 | 3 | Review |
| 45 | 9.899495 | 0 | -9.899495 | 9.899495 | 3 | Review |
| 60 | 7 | -3.623467 | -10.623467 | 10.623467 | 3 | Review |
| 75 | 3.623467 | -7 | -10.623467 | 10.623467 | 3 | Review |
| 90 | 0 | -9.899495 | -9.899495 | 9.899495 | 3 | Review |
| 105 | -3.623467 | -12.124356 | -8.500889 | 8.500889 | 3 | Review |
| 120 | -7 | -13.522962 | -6.522962 | 6.522962 | 3 | Review |
| 135 | -9.899495 | -14 | -4.100505 | 4.100505 | 3 | Review |
| 150 | -12.124356 | -13.522962 | -1.398606 | 1.398606 | 3 | Inside |
| 165 | -13.522962 | -12.124356 | 1.398606 | 1.398606 | 3 | Inside |
| 180 | -14 | -9.899495 | 4.100505 | 4.100505 | 3 | Review |
| 195 | -13.522962 | -7 | 6.522962 | 6.522962 | 3 | Review |
| 210 | -12.124356 | -3.623467 | 8.500889 | 8.500889 | 3 | Review |
| 225 | -9.899495 | 0 | 9.899495 | 9.899495 | 3 | Review |
| 240 | -7 | 3.623467 | 10.623467 | 10.623467 | 3 | Review |
| 255 | -3.623467 | 7 | 10.623467 | 10.623467 | 3 | Review |
| 270 | 0 | 9.899495 | 9.899495 | 9.899495 | 3 | Review |
| 285 | 3.623467 | 12.124356 | 8.500889 | 8.500889 | 3 | Review |
| 300 | 7 | 13.522962 | 6.522962 | 6.522962 | 3 | Review |
| 315 | 9.899495 | 14 | 4.100505 | 4.100505 | 3 | Review |
| 330 | 12.124356 | 13.522962 | 1.398606 | 1.398606 | 3 | Inside |
| 345 | 13.522962 | 12.124356 | -1.398606 | 1.398606 | 3 | Inside |
| 360 | 14 | 9.899495 | -4.100505 | 4.100505 | 3 | Review |


### Interpretation

The repeat samples the first trace 45 degrees ahead. Compare each repeat with the first observation at the next index. This restores the constructed alignment. Verify the physical marks before changing any real record.

## Exercise · Changing zero

At what position does the drift first exceed three and how does the closure check help?

| Angle deg | First µm | Repeat µm | Change µm | Absolute µm | Limit µm | Decision |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 14 | 14 | 0 | 0 | 3 | Inside |
| 15 | 13.522962 | 13.772962 | 0.25 | 0.25 | 3 | Inside |
| 30 | 12.124356 | 12.624356 | 0.5 | 0.5 | 3 | Inside |
| 45 | 9.899495 | 10.649495 | 0.75 | 0.75 | 3 | Inside |
| 60 | 7 | 8 | 1 | 1 | 3 | Inside |
| 75 | 3.623467 | 4.873467 | 1.25 | 1.25 | 3 | Inside |
| 90 | 0 | 1.5 | 1.5 | 1.5 | 3 | Inside |
| 105 | -3.623467 | -1.873467 | 1.75 | 1.75 | 3 | Inside |
| 120 | -7 | -5 | 2 | 2 | 3 | Inside |
| 135 | -9.899495 | -7.649495 | 2.25 | 2.25 | 3 | Inside |
| 150 | -12.124356 | -9.624356 | 2.5 | 2.5 | 3 | Inside |
| 165 | -13.522962 | -10.772962 | 2.75 | 2.75 | 3 | Inside |
| 180 | -14 | -11 | 3 | 3 | 3 | Inside |
| 195 | -13.522962 | -10.272962 | 3.25 | 3.25 | 3 | Review |
| 210 | -12.124356 | -8.624356 | 3.5 | 3.5 | 3 | Review |
| 225 | -9.899495 | -6.149495 | 3.75 | 3.75 | 3 | Review |
| 240 | -7 | -3 | 4 | 4 | 3 | Review |
| 255 | -3.623467 | 0.626533 | 4.25 | 4.25 | 3 | Review |
| 270 | 0 | 4.5 | 4.5 | 4.5 | 3 | Review |
| 285 | 3.623467 | 8.373467 | 4.75 | 4.75 | 3 | Review |
| 300 | 7 | 12 | 5 | 5 | 3 | Review |
| 315 | 9.899495 | 15.149495 | 5.25 | 5.25 | 3 | Review |
| 330 | 12.124356 | 17.624356 | 5.5 | 5.5 | 3 | Review |
| 345 | 13.522962 | 19.272962 | 5.75 | 5.75 | 3 | Review |
| 360 | 14 | 20 | 6 | 6 | 3 | Review |


### Worked answer

The change reaches three at 180 degrees and first exceeds it at 195. The final change reaches six on returning to the original mark. That closure difference deserves investigation before averaging.
