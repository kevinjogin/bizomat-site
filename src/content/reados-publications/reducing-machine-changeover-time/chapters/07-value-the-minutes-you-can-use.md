---
book: reducing-machine-changeover-time
chapterSlug: value-the-minutes-you-can-use
order: 7
title: "Value the minutes you can use"
description: "Translate recovered time into complete cycles, demand limited output and an incremental contribution estimate."
draft: false
---

Accounts asks Joel for the value of the improvement. He has eight changes on the coming schedule and expects to recover 31 minutes on each. He multiplies eight by 31 and divides by the ordinary two minute cycle. The answer is 124 cartons. Mara takes a pencil and draws eight small boxes around the changes on the roster.

Each box ends when the next committed activity begins. A carton that has only had its first minute of work cannot be carried across that boundary in this example. Four cartons disappear from Joel’s estimate as soon as he draws the boxes.

## Put the minutes where they occur

The original release took 72 minutes. The proposed release takes 41 under the trial conditions. A recovered window is the difference between those two release times. The shorter readiness interval is already reflected in the result. Adding the readiness saving again is a common way to promise more minutes than the change contains.

For each window deduct time already allocated elsewhere. Divide the remainder by the ordinary cycle duration and keep only the whole cycles that fit. A 31 minute window gives fifteen completed cycles and a spare minute. Eight windows give 120 complete cycles. The eight spare minutes still exist and can be recorded for another suitable use.

## Check the actual constraint

Ask where the cartons go next. If the next station can take only ten extra cartons in each window and there is no permitted buffer, ten is the useful limit. If a buffer is available, record its capacity and the time at which it must be empty. A queue can move a constraint into the following shift.

The ordinary two minute cycle is a steady production assumption. The three minute accepted cycle belongs to the preceding release calculation. Verify the rate after release against actual output. If the first few normal cycles take longer, use their observed sequence to check what really fits.

## Price only the extra demand

Sales can place 120 additional cartons in the period. The illustration assigns A$6 of contribution per extra carton after its incremental production costs, excluding GST. Eight full windows would support A$720. A ninth window adds capacity but no further contribution on the orders currently known.

The estimate is gross of the cost of the changeover project. Suppose extra attendance costs A$35 per change and is incurred on all eight occasions. Deduct A$280 to leave A$440 before any once only development cost. Confirm that attendance has not already been included in the unit contribution.

## Give spare time a separate account

If the team uses a window to avoid overtime on existing orders, compare the actual roster with the overtime that would otherwise have been required. The same minutes cannot be priced as both new sales and avoided overtime unless separate evidence shows how each benefit arose.

Joel keeps a line for unallocated minutes. At the end of the week he replaces planned cycles with completed units and checks which orders actually moved. If all the extra cartons merely arrived a day earlier, record the delivery effect. A permanent increase in sales needs evidence beyond a faster Tuesday afternoon.

Review the preceding method in [Test the new method across shifts](/reados/publications/reducing-machine-changeover-time/test-the-new-method-across-shifts/).

```figure
type: layers
title: From recovered minutes to demand limit
caption: Translate recovered time into complete cycles, demand limited output and an incremental contribution estimate.
- Record | Recovered minutes
- Calculate | Usable cycles
- Check | Demand limit
```

```figure
type: svg
title: Demand capped
caption: Additional units against changes in the demand capped worksheet. Lines connect simulated observations.
alt: The plotted values range from 0.00000 to 120.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Additional units</text>
<text class="txs" x="3" y="70">134.40</text>
<text class="txs" x="3" y="178">-14.40</text>
<text class="txs" x="82" y="193">0.0</text>
<text class="txs" x="388" y="193">24.0</text>
<text class="txs" x="172" y="220">Changes</text>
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

## Record A · Spare demand

Compare eight separate changeovers with a single pool of 248 recovered minutes. Why are four cycles missing from the sheet?

| Changes | Saved min | Other use | Usable min | Cycles | Demand | Additional | Gross AUD |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 0 | 0 | 500 | 0 | 0 |
| 1 | 31 | 0 | 31 | 15 | 500 | 15 | 90 |
| 2 | 62 | 0 | 62 | 30 | 500 | 30 | 180 |
| 3 | 93 | 0 | 93 | 45 | 500 | 45 | 270 |
| 4 | 124 | 0 | 124 | 60 | 500 | 60 | 360 |
| 5 | 155 | 0 | 155 | 75 | 500 | 75 | 450 |
| 6 | 186 | 0 | 186 | 90 | 500 | 90 | 540 |
| 7 | 217 | 0 | 217 | 105 | 500 | 105 | 630 |
| 8 | 248 | 0 | 248 | 120 | 500 | 120 | 720 |
| 9 | 279 | 0 | 279 | 135 | 500 | 135 | 810 |
| 10 | 310 | 0 | 310 | 150 | 500 | 150 | 900 |
| 11 | 341 | 0 | 341 | 165 | 500 | 165 | 990 |
| 12 | 372 | 0 | 372 | 180 | 500 | 180 | 1080 |
| 13 | 403 | 0 | 403 | 195 | 500 | 195 | 1170 |
| 14 | 434 | 0 | 434 | 210 | 500 | 210 | 1260 |
| 15 | 465 | 0 | 465 | 225 | 500 | 225 | 1350 |
| 16 | 496 | 0 | 496 | 240 | 500 | 240 | 1440 |
| 17 | 527 | 0 | 527 | 255 | 500 | 255 | 1530 |
| 18 | 558 | 0 | 558 | 270 | 500 | 270 | 1620 |
| 19 | 589 | 0 | 589 | 285 | 500 | 285 | 1710 |
| 20 | 620 | 0 | 620 | 300 | 500 | 300 | 1800 |
| 21 | 651 | 0 | 651 | 315 | 500 | 315 | 1890 |
| 22 | 682 | 0 | 682 | 330 | 500 | 330 | 1980 |
| 23 | 713 | 0 | 713 | 345 | 500 | 345 | 2070 |
| 24 | 744 | 0 | 744 | 360 | 500 | 360 | 2160 |


### Interpretation

Each 31 minute window supports fifteen complete two minute cycles and leaves one minute stranded. Across eight separate windows that is 120 cycles. A single uninterrupted pool could support 124. Combining the stranded minutes assumes the job can move unfinished between windows without loss, an assumption deliberately excluded here.

## Record B · Demand capped

Demand covers only 120 extra units in the period. Locate the first change that uses the whole demand allowance and identify the value of one further change on this measure.

| Changes | Saved min | Other use | Usable min | Cycles | Demand | Additional | Gross AUD |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 0 | 0 | 120 | 0 | 0 |
| 1 | 31 | 0 | 31 | 15 | 120 | 15 | 90 |
| 2 | 62 | 0 | 62 | 30 | 120 | 30 | 180 |
| 3 | 93 | 0 | 93 | 45 | 120 | 45 | 270 |
| 4 | 124 | 0 | 124 | 60 | 120 | 60 | 360 |
| 5 | 155 | 0 | 155 | 75 | 120 | 75 | 450 |
| 6 | 186 | 0 | 186 | 90 | 120 | 90 | 540 |
| 7 | 217 | 0 | 217 | 105 | 120 | 105 | 630 |
| 8 | 248 | 0 | 248 | 120 | 120 | 120 | 720 |
| 9 | 279 | 0 | 279 | 135 | 120 | 120 | 720 |
| 10 | 310 | 0 | 310 | 150 | 120 | 120 | 720 |
| 11 | 341 | 0 | 341 | 165 | 120 | 120 | 720 |
| 12 | 372 | 0 | 372 | 180 | 120 | 120 | 720 |
| 13 | 403 | 0 | 403 | 195 | 120 | 120 | 720 |
| 14 | 434 | 0 | 434 | 210 | 120 | 120 | 720 |
| 15 | 465 | 0 | 465 | 225 | 120 | 120 | 720 |
| 16 | 496 | 0 | 496 | 240 | 120 | 120 | 720 |
| 17 | 527 | 0 | 527 | 255 | 120 | 120 | 720 |
| 18 | 558 | 0 | 558 | 270 | 120 | 120 | 720 |
| 19 | 589 | 0 | 589 | 285 | 120 | 120 | 720 |
| 20 | 620 | 0 | 620 | 300 | 120 | 120 | 720 |
| 21 | 651 | 0 | 651 | 315 | 120 | 120 | 720 |
| 22 | 682 | 0 | 682 | 330 | 120 | 120 | 720 |
| 23 | 713 | 0 | 713 | 345 | 120 | 120 | 720 |
| 24 | 744 | 0 | 744 | 360 | 120 | 120 | 720 |


### Interpretation

Eight changes provide 120 complete cycles. The ninth takes capacity to 135 but leaves additional units at 120 and gross contribution at A$720. There may be another worthwhile use for the spare minutes. The present demand record gives no basis for pricing that other use.

## Exercise · Short window

Seven minutes in every recovered window are already committed to another activity. Compare the output and gross contribution from twelve changes with the unrestricted first sheet. State the assumption behind the difference.

| Changes | Saved min | Other use | Usable min | Cycles | Demand | Additional | Gross AUD |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 0 | 0 | 500 | 0 | 0 |
| 1 | 31 | 7 | 24 | 12 | 500 | 12 | 72 |
| 2 | 62 | 14 | 48 | 24 | 500 | 24 | 144 |
| 3 | 93 | 21 | 72 | 36 | 500 | 36 | 216 |
| 4 | 124 | 28 | 96 | 48 | 500 | 48 | 288 |
| 5 | 155 | 35 | 120 | 60 | 500 | 60 | 360 |
| 6 | 186 | 42 | 144 | 72 | 500 | 72 | 432 |
| 7 | 217 | 49 | 168 | 84 | 500 | 84 | 504 |
| 8 | 248 | 56 | 192 | 96 | 500 | 96 | 576 |
| 9 | 279 | 63 | 216 | 108 | 500 | 108 | 648 |
| 10 | 310 | 70 | 240 | 120 | 500 | 120 | 720 |
| 11 | 341 | 77 | 264 | 132 | 500 | 132 | 792 |
| 12 | 372 | 84 | 288 | 144 | 500 | 144 | 864 |
| 13 | 403 | 91 | 312 | 156 | 500 | 156 | 936 |
| 14 | 434 | 98 | 336 | 168 | 500 | 168 | 1008 |
| 15 | 465 | 105 | 360 | 180 | 500 | 180 | 1080 |
| 16 | 496 | 112 | 384 | 192 | 500 | 192 | 1152 |
| 17 | 527 | 119 | 408 | 204 | 500 | 204 | 1224 |
| 18 | 558 | 126 | 432 | 216 | 500 | 216 | 1296 |
| 19 | 589 | 133 | 456 | 228 | 500 | 228 | 1368 |
| 20 | 620 | 140 | 480 | 240 | 500 | 240 | 1440 |
| 21 | 651 | 147 | 504 | 252 | 500 | 252 | 1512 |
| 22 | 682 | 154 | 528 | 264 | 500 | 264 | 1584 |
| 23 | 713 | 161 | 552 | 276 | 500 | 276 | 1656 |
| 24 | 744 | 168 | 576 | 288 | 500 | 288 | 1728 |


### Worked answer

The available window is 24 minutes, enough for twelve cycles. Twelve changes support 144 units and A$864. The first sheet supports 180 units and A$1,080. The difference is A$216 at six dollars per additional unit. It assumes enough confirmed demand and no compensating value assigned to the other activity.
