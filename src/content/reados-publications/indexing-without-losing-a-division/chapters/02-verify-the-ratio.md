---
book: indexing-without-losing-a-division
chapterSlug: verify-the-ratio
order: 2
title: "Verify the head ratio"
description: "Carry units through the crank-to-spindle conversion and distinguish an exact fractional command from a rounded display."
draft: false
---

An inscription of forty on an index head is easy to copy into a worksheet. The harder question is where that forty belongs in the arithmetic. An answer of six hundred degrees per crank turn should make the reader stop. A reduction head moves the work slowly while the handle makes the larger motion.

This is an illustration. The D24 lesson assumes a verified fixed ratio of forty crank revolutions to one revolution of the work, with a stationary plate. Label each quantity even though the units on both sides are called turns. One crank turn moves the work through one fortieth of a revolution, or nine degrees. One division on the D24 is fifteen work degrees, so it takes more than one crank turn and less than two.

## Use a dimensional check

Write the required work movement as one twenty-fourth of a work turn. Multiply by forty crank turns per work turn. Cancel the work units and reduce the result to five thirds of a crank turn. Keep that fraction until a plate circle has been chosen. A decimal display of 1.67 does not specify an exact setting. Reusing that rounded value over twenty-four steps gives 40.08 crank turns in total, an excess of 0.72 work degrees.

A ratio can also be checked independently of the drawing for the dial. In a teaching record, four complete crank turns correspond to thirty-six work degrees. A keyed reference and an independent angular observation distinguish that movement from an apparent return of the crank pin. Repeat with a different number of complete turns to check the interpretation. Agreement in these trials supports the ratio used in planning. It says little about the error at any particular engraved station.

```figure
type: svg
title: The crank plate and its fractional movement
caption: Numbering starts at zero. The plate circle and the work circle are different objects.
alt: Equally spaced points around a circular reference.
viewbox: 0 0 530 240
body:
<circle class="lf" cx="150.00" cy="123.00" r="76.00"/>
<circle class="bxa" cx="150.00" cy="123.00" r="3.00"/>
<circle class="bxa" cx="226.00" cy="123.00" r="4.00"/>
<circle class="bx" cx="221.42" cy="97.01" r="4.00"/>
<circle class="bx" cx="208.22" cy="74.15" r="4.00"/>
<circle class="bx" cx="188.00" cy="57.18" r="4.00"/>
<circle class="bx" cx="163.20" cy="48.15" r="4.00"/>
<circle class="bx" cx="136.80" cy="48.15" r="4.00"/>
<circle class="bx" cx="112.00" cy="57.18" r="4.00"/>
<circle class="bx" cx="91.78" cy="74.15" r="4.00"/>
<circle class="bx" cx="78.58" cy="97.01" r="4.00"/>
<circle class="bx" cx="74.00" cy="123.00" r="4.00"/>
<circle class="bx" cx="78.58" cy="148.99" r="4.00"/>
<circle class="bx" cx="91.78" cy="171.85" r="4.00"/>
<circle class="bxa" cx="112.00" cy="188.82" r="4.00"/>
<circle class="bx" cx="136.80" cy="197.85" r="4.00"/>
<circle class="bx" cx="163.20" cy="197.85" r="4.00"/>
<circle class="bx" cx="188.00" cy="188.82" r="4.00"/>
<circle class="bx" cx="208.22" cy="171.85" r="4.00"/>
<circle class="bx" cx="221.42" cy="148.99" r="4.00"/>
<text class="txs" x="235" y="127">0</text>
<text class="txs" x="285" y="74">Crank plate</text>
<text class="txs" x="285" y="105">18 equal spaces</text>
<text class="txs" x="285" y="145">12 spaces = 2/3 turn</text>
```

```figure
type: layers
title: Trace the conversion
caption: Carry units through the crank-to-spindle conversion and distinguish an exact fractional command from a rounded display.
- Work | One division is one twenty-fourth of a turn
- Crank | Multiply work turns by forty
- Whole dial | Exact commands total forty crank turns
```

## Read the ratio from both directions

A learner draws a box labelled head with a crank on one side and a work spindle on the other. Above the crank write forty revolutions. Above the spindle write one. Below the spindle write the required work fraction. Scale the crank quantity by the same factor. The drawing recovers the arithmetic without relying on a memorised direction for the ratio. It also makes an immediate magnitude check possible. If forty crank turns make a full dial, one division on a dial with fewer than forty stations takes more than one crank turn.

Now change the requirement to eighty stations. One division takes half a crank turn. Selecting an integer turn automatically would already pass the target. At forty stations one division takes exactly one crank turn, so the pin returns to its original plate hole after every movement. A ledger recording only destination hole would contain the same number on every line although the work moved through a complete revolution. The ratio calculation belongs beside the pin record.

For the D24 compare two equivalent descriptions. Five thirds of a crank turn is an exact quantity. One full turn plus twelve forward spaces on an eighteen-hole circle is a physical representation of it. Converting back gives one plus twelve eighteenths, which reduces to five thirds. That round trip checks the representation. It does not show that the mechanism is actually configured as assumed or that the operator completed the indicated turn.

## Separate an arithmetic audit from a setup audit

An arithmetic audit starts with the assumed ratio, angle requirement and stationary-circle model. Recalculate independently using work degrees per crank revolution. A setup audit starts from the physical assembly or its verified description. Identify the actual ratio, plate arrangement, direction and initial alignment. Agreement between two spreadsheets that copied the same incorrect head ratio is strong evidence of consistent arithmetic and weak evidence about the workpiece.

On a paper trial, a colleague reports that eight complete crank turns corresponded to seventy-two work degrees against an independent reference. This supports the forty to one reduction over that interval. An observation of the crank pin alone would show only that it returned to its starting hole eight times. A second independent work observation at an intermediate position helps distinguish a genuinely correct conversion from a coincidence of starting and ending marks.

Consider the information lost when a calculator displays 1.67. It could be the rounded image of five thirds, or it could be an exact instruction for one hundred and sixty-seven hundredths. The display itself cannot recover the original intention. Preserve the numerator and denominator on the method sheet. In software retain exact integer counts of whole turns, circle holes and spaces wherever those quantities are available. Convert to decimal degrees for comparison and reporting at the last practicable stage.

## Diagnose an unexpected full-turn discrepancy

A trial mark appears nine degrees behind its intended position. On this head that is exactly one crank revolution on the work side. Several faults could produce a similar reading, including a missing integer turn, an incorrectly established reference or an error in the independent reading. An exact numerical signature suggests an investigation. It does not uniquely identify a cause. Compare preceding and following work positions before deciding whether the departure is local, progressive or common to all marks.

If the previous station is correct and all later stations remain nine degrees behind, a missed turn on the intervening move fits the pattern. If every station including zero is nine degrees behind the keyed reference, a common orientation offset fits better. If the discrepancy grows at each step, suspect an incorrect repeated command or conversion. The distinction matters because correcting the next move would affect only future marks. It cannot relocate a mark already engraved.

## A check on units after reduction

Carry an angle measured on the crank back to the work. One hundred and eighty crank degrees is half a crank revolution and produces four and a half work degrees. One hundred and eighty work degrees, by contrast, requires twenty complete crank revolutions. Both statements legitimately contain the same number of degrees. A drawing that fails to name the rotating body leaves their meaning open.

Finally compare the total command for one complete dial with the head ratio. Multiply the exact per-step command by the number of intervals. The result must be forty crank turns for one work revolution. This check will catch a reversed division or a rounded setting. It will not detect a short move followed by a compensating long move. Later chapters add the station-based observations needed to expose that failure.


## Trial A · Audit rounded crank instructions

A proposed routing card uses a forty to one head for 24 divisions. A spreadsheet prints required crank turns to two decimal places. Compare the exact fraction with the value carried forward if a later worksheet treats the display as exact. These comparisons describe ideal angular motion; they do not suggest using a decimal value as a physical detent.

| Moves | Exact cumulative crank turns | Target work degrees | Rounded command work degrees | Signed excess degrees |
| --- | --- | --- | --- | --- |
| 1 | 5/3 | 15.000 | 15.030 | 0.030 |
| 2 | 10/3 | 30.000 | 30.060 | 0.060 |
| 3 | 5 | 45.000 | 45.090 | 0.090 |
| 4 | 20/3 | 60.000 | 60.120 | 0.120 |
| 5 | 25/3 | 75.000 | 75.150 | 0.150 |
| 6 | 10 | 90.000 | 90.180 | 0.180 |
| 8 | 40/3 | 120.000 | 120.240 | 0.240 |
| 12 | 20 | 180.000 | 180.360 | 0.360 |
| 24 | 40 | 360.000 | 360.720 | 0.720 |


### Interpretation

The exact command is 5/3 crank turns per step. The displayed command is 1.67. At full closure the rounded model differs by +0.7200 work degrees. The discrepancy is systematic, so every repetition adds the same signed amount. Rechecking only the first rounded result does not reveal the accumulated error. Convert the final number back into crank turns to check which side of the transmission it describes.

## Trial B · Audit rounded crank instructions

A proposed routing card uses a forty to one head for 16 divisions. A spreadsheet prints required crank turns to two decimal places. Compare the exact fraction with the value carried forward if a later worksheet treats the display as exact. These comparisons describe ideal angular motion; they do not suggest using a decimal value as a physical detent.

| Moves | Exact cumulative crank turns | Target work degrees | Rounded command work degrees | Signed excess degrees |
| --- | --- | --- | --- | --- |
| 1 | 5/2 | 22.500 | 22.500 | 0.000 |
| 2 | 5 | 45.000 | 45.000 | 0.000 |
| 3 | 15/2 | 67.500 | 67.500 | 0.000 |
| 4 | 10 | 90.000 | 90.000 | 0.000 |
| 5 | 25/2 | 112.500 | 112.500 | 0.000 |
| 6 | 15 | 135.000 | 135.000 | 0.000 |
| 8 | 20 | 180.000 | 180.000 | 0.000 |
| 12 | 30 | 270.000 | 270.000 | 0.000 |
| 16 | 40 | 360.000 | 360.000 | 0.000 |


### Interpretation

The exact command is 5/2 crank turns per step. The displayed command is 2.50. At full closure the rounded model differs by +0.0000 work degrees. Here the display is exact. Decimal notation is not itself the failure; discarding part of the value is. Convert the final number back into crank turns to check which side of the transmission it describes.

## Trial C · Audit rounded crank instructions

A proposed routing card uses a forty to one head for 32 divisions. A spreadsheet prints required crank turns to two decimal places. Compare the exact fraction with the value carried forward if a later worksheet treats the display as exact. These comparisons describe ideal angular motion; they do not suggest using a decimal value as a physical detent.

| Moves | Exact cumulative crank turns | Target work degrees | Rounded command work degrees | Signed excess degrees |
| --- | --- | --- | --- | --- |
| 1 | 5/4 | 11.250 | 11.250 | 0.000 |
| 2 | 5/2 | 22.500 | 22.500 | 0.000 |
| 3 | 15/4 | 33.750 | 33.750 | 0.000 |
| 4 | 5 | 45.000 | 45.000 | 0.000 |
| 5 | 25/4 | 56.250 | 56.250 | 0.000 |
| 6 | 15/2 | 67.500 | 67.500 | 0.000 |
| 8 | 10 | 90.000 | 90.000 | 0.000 |
| 12 | 15 | 135.000 | 135.000 | 0.000 |
| 32 | 40 | 360.000 | 360.000 | 0.000 |


### Interpretation

The exact command is 5/4 crank turns per step. The displayed command is 1.25. At full closure the rounded model differs by +0.0000 work degrees. Here the display is exact. Decimal notation is not itself the failure; discarding part of the value is. Convert the final number back into crank turns to check which side of the transmission it describes.

## Exercise · Audit rounded crank instructions

A proposed routing card uses a forty to one head for 48 divisions. A spreadsheet prints required crank turns to two decimal places. Compare the exact fraction with the value carried forward if a later worksheet treats the display as exact. These comparisons describe ideal angular motion; they do not suggest using a decimal value as a physical detent.

| Moves | Exact cumulative crank turns | Target work degrees | Rounded command work degrees | Signed excess degrees |
| --- | --- | --- | --- | --- |
| 1 | 5/6 | 7.500 | 7.470 | -0.030 |
| 2 | 5/3 | 15.000 | 14.940 | -0.060 |
| 3 | 5/2 | 22.500 | 22.410 | -0.090 |
| 4 | 10/3 | 30.000 | 29.880 | -0.120 |
| 5 | 25/6 | 37.500 | 37.350 | -0.150 |
| 6 | 5 | 45.000 | 44.820 | -0.180 |
| 8 | 20/3 | 60.000 | 59.760 | -0.240 |
| 12 | 10 | 90.000 | 89.640 | -0.360 |
| 48 | 40 | 360.000 | 358.560 | -1.440 |


### Worked answer

The exact command is 5/6 crank turns per step. The displayed command is 0.83. At full closure the rounded model differs by -1.4400 work degrees. The discrepancy is systematic, so every repetition adds the same signed amount. Rechecking only the first rounded result does not reveal the accumulated error. Convert the final number back into crank turns to check which side of the transmission it describes.
