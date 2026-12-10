---
book: indexing-without-losing-a-division
chapterSlug: look-beyond-closure
order: 5
title: "Look beyond closure"
description: "Compare step and station errors to expose a compensating pair of wrong moves that a correct final return can hide."
draft: false
---

The return ray coincides with the key. The inspector signs the closure box and then notices that the gap leading to station six looks narrow. Both observations can be right. Closure tests the sum of every move. It does not test where the dial stood when each line was engraved.

This is an illustration. At transition six the operator makes one whole crank turn and eleven forward spaces instead of twelve. The result is fourteen and a half degrees at the work. At transition ten the operator makes one whole turn and thirteen spaces. That produces fifteen and a half degrees. Every other move is nominal.

## Reconstruct the two ends of the plateau

At S5 the work is at seventy-five degrees. S6 should be ninety degrees but reaches only 89.5. The next three moves are individually correct. Nevertheless S7, S8 and S9 all remain half a degree behind target. At S10 the long move restores the expected absolute position. From there to closure the positions are correct in this model.

Two incorrect moves have put four marks in incorrect positions. A reader who lists only the transitions misses S7 through S9. A reader who calls all four intervening gaps defective also misreads the evidence. Keep a column for signed station departure and a second column for the change in that departure from the preceding station. Those columns answer different inspection questions.

```figure
type: svg
title: A closed dial with wrong intermediate marks
caption: Schematic station residual versus work station. A missing space at transition six is restored at transition ten.
alt: The station error drops by half a degree, remains on a plateau, then returns to zero.
viewbox: 0 0 530 240
body:
<path class="lf dsh" d="M55.00 83.00L460.00 83.00"/>
<text class="txs" x="58" y="56">Zero residual</text>
<text class="txs" x="167" y="186">Stations 6 to 9 behind target</text>
<path class="la" d="M55.00 83.00L144.00 83.00"/>
<path class="la" d="M144.00 83.00L160.00 157.00"/>
<path class="la" d="M160.00 157.00L282.00 157.00"/>
<path class="la" d="M282.00 157.00L301.00 83.00"/>
<path class="la" d="M301.00 83.00L460.00 83.00"/>
```

```figure
type: layers
title: Two missed counts, four displaced marks
caption: Compare step and station errors to expose a compensating pair of wrong moves that a correct final return can hide.
- Transition six | One space short
- Stations six through nine | Half a degree behind the target
- Transition ten | One extra space restores the angle
```

## Locate the fault from the shape of the record

Draw the absolute error at every station on one strip of paper. Draw the incoming gap error on a second strip using the same station labels. A run of level but displaced points on the first strip corresponds to zero gap errors inside the run on the second strip. The changes appear at the two ends. This is the discrete equivalent of looking at the change from one reading to the next.

Reverse the reasoning. If a gap error appears once and never receives a compensating correction, every subsequent station stays displaced and closure will fail. If equal opposite gap errors are adjacent, only one engraved station is displaced. Move them farther apart and more marks are affected although the number of wrong moves stays the same. The physical consequence depends on where the errors occur as well as their sum.

A useful inspection note names both positions in a faulty gap. Saying that station six is wrong can refer either to its own keyed location or to its spacing from station five. Those are separate claims with separate evidence. When the marks will carry numbers or align with an external pointer, a correctly spaced but displaced group may be just as relevant as a locally narrow interval.


## Trial A · Reconstruct a compensated pair

The instructor supplies a D24 crank ledger. The integer turn is present at every transition. Transition 6 used 11 forward spaces and transition 10 used 13. Every other move used twelve. Find the first incorrect station, last incorrect station and number of incorrect gaps. Check the final return independently of your conclusions about the intermediate marks.

| Arriving station | Forward spaces | Gap degrees | Unwrapped position degrees | Station error degrees |
| --- | --- | --- | --- | --- |
| 1 | 12 | 15.0 | 15.0 | 0.0 |
| 2 | 12 | 15.0 | 30.0 | 0.0 |
| 3 | 12 | 15.0 | 45.0 | 0.0 |
| 4 | 12 | 15.0 | 60.0 | 0.0 |
| 5 | 12 | 15.0 | 75.0 | 0.0 |
| 6 | 11 | 14.5 | 89.5 | -0.5 |
| 7 | 12 | 15.0 | 104.5 | -0.5 |
| 8 | 12 | 15.0 | 119.5 | -0.5 |
| 9 | 12 | 15.0 | 134.5 | -0.5 |
| 10 | 13 | 15.5 | 150.0 | 0.0 |
| 11 | 12 | 15.0 | 165.0 | 0.0 |
| 12 | 12 | 15.0 | 180.0 | 0.0 |
| 13 | 12 | 15.0 | 195.0 | 0.0 |
| 14 | 12 | 15.0 | 210.0 | 0.0 |
| 15 | 12 | 15.0 | 225.0 | 0.0 |
| 16 | 12 | 15.0 | 240.0 | 0.0 |
| 17 | 12 | 15.0 | 255.0 | 0.0 |
| 18 | 12 | 15.0 | 270.0 | 0.0 |
| 19 | 12 | 15.0 | 285.0 | 0.0 |
| 20 | 12 | 15.0 | 300.0 | 0.0 |
| 21 | 12 | 15.0 | 315.0 | 0.0 |
| 22 | 12 | 15.0 | 330.0 | 0.0 |
| 23 | 12 | 15.0 | 345.0 | 0.0 |
| 24 | 12 | 15.0 | 360.0 | 0.0 |


### Interpretation

The displaced run extends from S6 through S9 inclusive, so 4 engraved marks are affected. Each has a signed displacement of -0.500 degrees. Two gaps differ from nominal. Both the initial and final keyed readings agree in this ideal record. Moving the second correction one transition earlier would shorten the plateau by one mark without changing its height. A final-position check cannot identify which of these ledgers produced the dial.

## Trial B · Reconstruct a compensated pair

The instructor supplies a D24 crank ledger. The integer turn is present at every transition. Transition 4 used 13 forward spaces and transition 7 used 11. Every other move used twelve. Find the first incorrect station, last incorrect station and number of incorrect gaps. Check the final return independently of your conclusions about the intermediate marks.

| Arriving station | Forward spaces | Gap degrees | Unwrapped position degrees | Station error degrees |
| --- | --- | --- | --- | --- |
| 1 | 12 | 15.0 | 15.0 | 0.0 |
| 2 | 12 | 15.0 | 30.0 | 0.0 |
| 3 | 12 | 15.0 | 45.0 | 0.0 |
| 4 | 13 | 15.5 | 60.5 | 0.5 |
| 5 | 12 | 15.0 | 75.5 | 0.5 |
| 6 | 12 | 15.0 | 90.5 | 0.5 |
| 7 | 11 | 14.5 | 105.0 | 0.0 |
| 8 | 12 | 15.0 | 120.0 | 0.0 |
| 9 | 12 | 15.0 | 135.0 | 0.0 |
| 10 | 12 | 15.0 | 150.0 | 0.0 |
| 11 | 12 | 15.0 | 165.0 | 0.0 |
| 12 | 12 | 15.0 | 180.0 | 0.0 |
| 13 | 12 | 15.0 | 195.0 | 0.0 |
| 14 | 12 | 15.0 | 210.0 | 0.0 |
| 15 | 12 | 15.0 | 225.0 | 0.0 |
| 16 | 12 | 15.0 | 240.0 | 0.0 |
| 17 | 12 | 15.0 | 255.0 | 0.0 |
| 18 | 12 | 15.0 | 270.0 | 0.0 |
| 19 | 12 | 15.0 | 285.0 | 0.0 |
| 20 | 12 | 15.0 | 300.0 | 0.0 |
| 21 | 12 | 15.0 | 315.0 | 0.0 |
| 22 | 12 | 15.0 | 330.0 | 0.0 |
| 23 | 12 | 15.0 | 345.0 | 0.0 |
| 24 | 12 | 15.0 | 360.0 | 0.0 |


### Interpretation

The displaced run extends from S4 through S6 inclusive, so 3 engraved marks are affected. Each has a signed displacement of +0.500 degrees. Two gaps differ from nominal. Both the initial and final keyed readings agree in this ideal record. Moving the second correction one transition earlier would shorten the plateau by one mark without changing its height. A final-position check cannot identify which of these ledgers produced the dial.

## Trial C · Reconstruct a compensated pair

The instructor supplies a D24 crank ledger. The integer turn is present at every transition. Transition 11 used 10 forward spaces and transition 18 used 14. Every other move used twelve. Find the first incorrect station, last incorrect station and number of incorrect gaps. Check the final return independently of your conclusions about the intermediate marks.

| Arriving station | Forward spaces | Gap degrees | Unwrapped position degrees | Station error degrees |
| --- | --- | --- | --- | --- |
| 1 | 12 | 15.0 | 15.0 | 0.0 |
| 2 | 12 | 15.0 | 30.0 | 0.0 |
| 3 | 12 | 15.0 | 45.0 | 0.0 |
| 4 | 12 | 15.0 | 60.0 | 0.0 |
| 5 | 12 | 15.0 | 75.0 | 0.0 |
| 6 | 12 | 15.0 | 90.0 | 0.0 |
| 7 | 12 | 15.0 | 105.0 | 0.0 |
| 8 | 12 | 15.0 | 120.0 | 0.0 |
| 9 | 12 | 15.0 | 135.0 | 0.0 |
| 10 | 12 | 15.0 | 150.0 | 0.0 |
| 11 | 10 | 14.0 | 164.0 | -1.0 |
| 12 | 12 | 15.0 | 179.0 | -1.0 |
| 13 | 12 | 15.0 | 194.0 | -1.0 |
| 14 | 12 | 15.0 | 209.0 | -1.0 |
| 15 | 12 | 15.0 | 224.0 | -1.0 |
| 16 | 12 | 15.0 | 239.0 | -1.0 |
| 17 | 12 | 15.0 | 254.0 | -1.0 |
| 18 | 14 | 16.0 | 270.0 | 0.0 |
| 19 | 12 | 15.0 | 285.0 | 0.0 |
| 20 | 12 | 15.0 | 300.0 | 0.0 |
| 21 | 12 | 15.0 | 315.0 | 0.0 |
| 22 | 12 | 15.0 | 330.0 | 0.0 |
| 23 | 12 | 15.0 | 345.0 | 0.0 |
| 24 | 12 | 15.0 | 360.0 | 0.0 |


### Interpretation

The displaced run extends from S11 through S17 inclusive, so 7 engraved marks are affected. Each has a signed displacement of -1.000 degrees. Two gaps differ from nominal. Both the initial and final keyed readings agree in this ideal record. Moving the second correction one transition earlier would shorten the plateau by one mark without changing its height. A final-position check cannot identify which of these ledgers produced the dial.

## Exercise · Reconstruct a compensated pair

The instructor supplies a D24 crank ledger. The integer turn is present at every transition. Transition 2 used 13 forward spaces and transition 22 used 11. Every other move used twelve. Find the first incorrect station, last incorrect station and number of incorrect gaps. Check the final return independently of your conclusions about the intermediate marks.

| Arriving station | Forward spaces | Gap degrees | Unwrapped position degrees | Station error degrees |
| --- | --- | --- | --- | --- |
| 1 | 12 | 15.0 | 15.0 | 0.0 |
| 2 | 13 | 15.5 | 30.5 | 0.5 |
| 3 | 12 | 15.0 | 45.5 | 0.5 |
| 4 | 12 | 15.0 | 60.5 | 0.5 |
| 5 | 12 | 15.0 | 75.5 | 0.5 |
| 6 | 12 | 15.0 | 90.5 | 0.5 |
| 7 | 12 | 15.0 | 105.5 | 0.5 |
| 8 | 12 | 15.0 | 120.5 | 0.5 |
| 9 | 12 | 15.0 | 135.5 | 0.5 |
| 10 | 12 | 15.0 | 150.5 | 0.5 |
| 11 | 12 | 15.0 | 165.5 | 0.5 |
| 12 | 12 | 15.0 | 180.5 | 0.5 |
| 13 | 12 | 15.0 | 195.5 | 0.5 |
| 14 | 12 | 15.0 | 210.5 | 0.5 |
| 15 | 12 | 15.0 | 225.5 | 0.5 |
| 16 | 12 | 15.0 | 240.5 | 0.5 |
| 17 | 12 | 15.0 | 255.5 | 0.5 |
| 18 | 12 | 15.0 | 270.5 | 0.5 |
| 19 | 12 | 15.0 | 285.5 | 0.5 |
| 20 | 12 | 15.0 | 300.5 | 0.5 |
| 21 | 12 | 15.0 | 315.5 | 0.5 |
| 22 | 11 | 14.5 | 330.0 | 0.0 |
| 23 | 12 | 15.0 | 345.0 | 0.0 |
| 24 | 12 | 15.0 | 360.0 | 0.0 |


### Worked answer

The displaced run extends from S2 through S21 inclusive, so 20 engraved marks are affected. Each has a signed displacement of +0.500 degrees. Two gaps differ from nominal. Both the initial and final keyed readings agree in this ideal record. Moving the second correction one transition earlier would shorten the plateau by one mark without changing its height. A final-position check cannot identify which of these ledgers produced the dial.
