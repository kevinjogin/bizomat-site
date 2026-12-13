---
book: reducing-machine-changeover-time
chapterSlug: rebuild-the-observed-stop
order: 2
title: "Rebuild the observed stop"
description: "Reconstruct elapsed time from overlapping activity records without adding simultaneous minutes twice."
draft: false
---

An observer hands Mara two cards. One shows sixteen minutes of work. The other shows eleven. Across the top of the observation sheet someone has written nineteen minutes. A quick addition suggests eight minutes have disappeared. The cards carry start times, so the team can settle the question without asking anyone to remember how busy the cell felt.

This is a rehearsal of two work packages in a separate observation window. The original change still contains both packages in sequence. A rehearsal tells the team how to read a record of simultaneous work before anyone proposes a new schedule.

## Put both cards on one clock

Take the beginning of the first package as zero. The first worker records a finish at sixteen. The second begins at eight and finishes at nineteen. Sketch a line for each worker against the same minute marks. Between zero and eight only the first line is occupied. Between eight and sixteen both are occupied. The final three minutes belong to the second worker alone.

Count the occupied minutes on each line and add them for labour. With one person assigned to each package that gives 27 person minutes. Count each occupied minute on the common clock once and the answer is nineteen. The difference of eight is the interval when both people were occupied together.

## Work from the boundaries

For two intervals, take the later start and the earlier finish. Subtract that start from that finish. If the answer is negative, enter zero overlap. A negative value before that correction is a clue that the two records are separated. It cannot be deducted as though the workers had somehow added extra labour.

Consider a second start at minute twenty. The first line is empty after sixteen. The second line ends at 31. Labour remains 27 person minutes and there are four uncovered minutes. Joel needs all 31 in his schedule until someone explains why those four minutes can be avoided.

## Follow an uncovered interval

Mara checks a delivery docket and sees that the correct carton sample reached the desk at minute nineteen. This is evidence of a delivery time. It still leaves a question about the minute from nineteen to twenty. A worker may have been checking the sample or the two clocks may differ. Record the source and ask for the missing observation.

A common mistake is to label every uncovered minute as operator delay. Use a neutral description such as awaiting evidence. When a separate inspection record arrives, add the interval to the observation and recalculate the occupied time. The elapsed window stays fixed unless the new evidence changes an endpoint.

## Extend the sketch to a third person

A reviewer attends from minute ten to twelve in the original nineteen minute rehearsal. Labour rises by two minutes. Coverage stays at nineteen because both minutes were already occupied. Subtracting every pair of overlaps would now deduct some minutes too often.

Instead, mark every start and finish along the common line. For each interval between adjacent marks, count the people present. Multiply by duration for labour and add the duration once for coverage whenever the count is positive. This method also lets a supervisor see exactly when three people would need to be available together.

Review the preceding method in [Choose the finish event](/reados/publications/reducing-machine-changeover-time/choose-the-finish-event/).

```figure
type: layers
title: From activity windows to uncovered time
caption: Reconstruct elapsed time from overlapping activity records without adding simultaneous minutes twice.
- Record | Activity windows
- Calculate | Shared minutes
- Check | Uncovered time
```

```figure
type: svg
title: Shorter first task
caption: Covered minutes against b starts in the shorter first task worksheet. Lines connect simulated observations.
alt: The plotted values range from 11.00000 to 19.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Covered minutes</text>
<text class="txs" x="3" y="70">19.96</text>
<text class="txs" x="3" y="178">10.04</text>
<text class="txs" x="82" y="193">0.0</text>
<text class="txs" x="388" y="193">24.0</text>
<text class="txs" x="172" y="220">B starts</text>
<path class="la" d="M90.00 164.55 L104.58 153.66 L119.17 142.77 L133.75 131.89 L148.33 121.00 L162.92 110.11 L177.50 99.23 L192.08 88.34 L206.67 77.45 L221.25 77.45 L235.83 77.45 L250.42 77.45 L265.00 77.45 L279.58 77.45 L294.17 77.45 L308.75 77.45 L323.33 77.45 L337.92 77.45 L352.50 77.45 L367.08 77.45 L381.67 77.45 L396.25 77.45 L410.83 77.45 L425.42 77.45 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="104.58" cy="153.66" r="3"/>
<circle class="bxa" cx="119.17" cy="142.77" r="3"/>
<circle class="bxa" cx="133.75" cy="131.89" r="3"/>
<circle class="bxa" cx="148.33" cy="121.00" r="3"/>
<circle class="bxa" cx="162.92" cy="110.11" r="3"/>
<circle class="bxa" cx="177.50" cy="99.23" r="3"/>
<circle class="bxa" cx="192.08" cy="88.34" r="3"/>
<circle class="bxa" cx="206.67" cy="77.45" r="3"/>
<circle class="bxa" cx="221.25" cy="77.45" r="3"/>
<circle class="bxa" cx="235.83" cy="77.45" r="3"/>
<circle class="bxa" cx="250.42" cy="77.45" r="3"/>
<circle class="bxa" cx="265.00" cy="77.45" r="3"/>
<circle class="bxa" cx="279.58" cy="77.45" r="3"/>
<circle class="bxa" cx="294.17" cy="77.45" r="3"/>
<circle class="bxa" cx="308.75" cy="77.45" r="3"/>
<circle class="bxa" cx="323.33" cy="77.45" r="3"/>
<circle class="bxa" cx="337.92" cy="77.45" r="3"/>
<circle class="bxa" cx="352.50" cy="77.45" r="3"/>
<circle class="bxa" cx="367.08" cy="77.45" r="3"/>
<circle class="bxa" cx="381.67" cy="77.45" r="3"/>
<circle class="bxa" cx="396.25" cy="77.45" r="3"/>
<circle class="bxa" cx="410.83" cy="77.45" r="3"/>
<circle class="bxa" cx="425.42" cy="77.45" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Record A · Both teams logged

Start both packages at the opening of the observed interval. Compare labour, covered time and elapsed time. Then delay the second start by five minutes. Which quantities change?

| B starts | A ends | B ends | Labour | Overlap | Covered | Gap | Elapsed |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 16 | 11 | 27 | 11 | 16 | 0 | 16 |
| 1 | 16 | 12 | 27 | 11 | 16 | 0 | 16 |
| 2 | 16 | 13 | 27 | 11 | 16 | 0 | 16 |
| 3 | 16 | 14 | 27 | 11 | 16 | 0 | 16 |
| 4 | 16 | 15 | 27 | 11 | 16 | 0 | 16 |
| 5 | 16 | 16 | 27 | 11 | 16 | 0 | 16 |
| 6 | 16 | 17 | 27 | 10 | 17 | 0 | 17 |
| 7 | 16 | 18 | 27 | 9 | 18 | 0 | 18 |
| 8 | 16 | 19 | 27 | 8 | 19 | 0 | 19 |
| 9 | 16 | 20 | 27 | 7 | 20 | 0 | 20 |
| 10 | 16 | 21 | 27 | 6 | 21 | 0 | 21 |
| 11 | 16 | 22 | 27 | 5 | 22 | 0 | 22 |
| 12 | 16 | 23 | 27 | 4 | 23 | 0 | 23 |
| 13 | 16 | 24 | 27 | 3 | 24 | 0 | 24 |
| 14 | 16 | 25 | 27 | 2 | 25 | 0 | 25 |
| 15 | 16 | 26 | 27 | 1 | 26 | 0 | 26 |
| 16 | 16 | 27 | 27 | 0 | 27 | 0 | 27 |
| 17 | 16 | 28 | 27 | 0 | 27 | 1 | 28 |
| 18 | 16 | 29 | 27 | 0 | 27 | 2 | 29 |
| 19 | 16 | 30 | 27 | 0 | 27 | 3 | 30 |
| 20 | 16 | 31 | 27 | 0 | 27 | 4 | 31 |
| 21 | 16 | 32 | 27 | 0 | 27 | 5 | 32 |
| 22 | 16 | 33 | 27 | 0 | 27 | 6 | 33 |
| 23 | 16 | 34 | 27 | 0 | 27 | 7 | 34 |
| 24 | 16 | 35 | 27 | 0 | 27 | 8 | 35 |


### Interpretation

The two records still contain 27 person minutes. With an immediate start the shorter package finishes at eleven. After a five minute delay it finishes at sixteen, alongside the first package. Covered time and elapsed time remain sixteen. The finish of the shorter package has moved without moving the end of the stop.

## Record B · Shorter first task

The first package now takes eight minutes. Locate the last start of the second package that leaves no unexplained gap. What changes one minute later?

| B starts | A ends | B ends | Labour | Overlap | Covered | Gap | Elapsed |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 8 | 11 | 19 | 8 | 11 | 0 | 11 |
| 1 | 8 | 12 | 19 | 7 | 12 | 0 | 12 |
| 2 | 8 | 13 | 19 | 6 | 13 | 0 | 13 |
| 3 | 8 | 14 | 19 | 5 | 14 | 0 | 14 |
| 4 | 8 | 15 | 19 | 4 | 15 | 0 | 15 |
| 5 | 8 | 16 | 19 | 3 | 16 | 0 | 16 |
| 6 | 8 | 17 | 19 | 2 | 17 | 0 | 17 |
| 7 | 8 | 18 | 19 | 1 | 18 | 0 | 18 |
| 8 | 8 | 19 | 19 | 0 | 19 | 0 | 19 |
| 9 | 8 | 20 | 19 | 0 | 19 | 1 | 20 |
| 10 | 8 | 21 | 19 | 0 | 19 | 2 | 21 |
| 11 | 8 | 22 | 19 | 0 | 19 | 3 | 22 |
| 12 | 8 | 23 | 19 | 0 | 19 | 4 | 23 |
| 13 | 8 | 24 | 19 | 0 | 19 | 5 | 24 |
| 14 | 8 | 25 | 19 | 0 | 19 | 6 | 25 |
| 15 | 8 | 26 | 19 | 0 | 19 | 7 | 26 |
| 16 | 8 | 27 | 19 | 0 | 19 | 8 | 27 |
| 17 | 8 | 28 | 19 | 0 | 19 | 9 | 28 |
| 18 | 8 | 29 | 19 | 0 | 19 | 10 | 29 |
| 19 | 8 | 30 | 19 | 0 | 19 | 11 | 30 |
| 20 | 8 | 31 | 19 | 0 | 19 | 12 | 31 |
| 21 | 8 | 32 | 19 | 0 | 19 | 13 | 32 |
| 22 | 8 | 33 | 19 | 0 | 19 | 14 | 33 |
| 23 | 8 | 34 | 19 | 0 | 19 | 15 | 34 |
| 24 | 8 | 35 | 19 | 0 | 19 | 16 | 35 |


### Interpretation

At eight the second task begins as the first ends. Their nineteen person minutes cover nineteen elapsed minutes. Starting at nine introduces one uncovered minute. The elapsed interval is twenty even though the logged work remains nineteen. An uncovered minute deserves a question about what was missing from the observation.

## Exercise · Long second task

A supervisor reports 32 person minutes and a 38 minute interval in which the second team worked for twenty minutes. Find its start, the overlap and the gap. Could a missing operator account for the difference?

| B starts | A ends | B ends | Labour | Overlap | Covered | Gap | Elapsed |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 12 | 20 | 32 | 12 | 20 | 0 | 20 |
| 1 | 12 | 21 | 32 | 11 | 21 | 0 | 21 |
| 2 | 12 | 22 | 32 | 10 | 22 | 0 | 22 |
| 3 | 12 | 23 | 32 | 9 | 23 | 0 | 23 |
| 4 | 12 | 24 | 32 | 8 | 24 | 0 | 24 |
| 5 | 12 | 25 | 32 | 7 | 25 | 0 | 25 |
| 6 | 12 | 26 | 32 | 6 | 26 | 0 | 26 |
| 7 | 12 | 27 | 32 | 5 | 27 | 0 | 27 |
| 8 | 12 | 28 | 32 | 4 | 28 | 0 | 28 |
| 9 | 12 | 29 | 32 | 3 | 29 | 0 | 29 |
| 10 | 12 | 30 | 32 | 2 | 30 | 0 | 30 |
| 11 | 12 | 31 | 32 | 1 | 31 | 0 | 31 |
| 12 | 12 | 32 | 32 | 0 | 32 | 0 | 32 |
| 13 | 12 | 33 | 32 | 0 | 32 | 1 | 33 |
| 14 | 12 | 34 | 32 | 0 | 32 | 2 | 34 |
| 15 | 12 | 35 | 32 | 0 | 32 | 3 | 35 |
| 16 | 12 | 36 | 32 | 0 | 32 | 4 | 36 |
| 17 | 12 | 37 | 32 | 0 | 32 | 5 | 37 |
| 18 | 12 | 38 | 32 | 0 | 32 | 6 | 38 |
| 19 | 12 | 39 | 32 | 0 | 32 | 7 | 39 |
| 20 | 12 | 40 | 32 | 0 | 32 | 8 | 40 |
| 21 | 12 | 41 | 32 | 0 | 32 | 9 | 41 |
| 22 | 12 | 42 | 32 | 0 | 32 | 10 | 42 |
| 23 | 12 | 43 | 32 | 0 | 32 | 11 | 43 |
| 24 | 12 | 44 | 32 | 0 | 32 | 12 | 44 |


### Worked answer

The second package ends at 38 and must have begun at eighteen. The first team finished at twelve. There is no overlap and a six minute gap. A missing operator is one possible explanation. A material wait or an unrecorded approval could leave exactly the same pattern. Ask for evidence before assigning a cause.
