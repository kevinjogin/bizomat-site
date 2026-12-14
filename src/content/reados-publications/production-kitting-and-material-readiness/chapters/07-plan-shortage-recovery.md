---
book: production-kitting-and-material-readiness
chapterSlug: plan-shortage-recovery
order: 7
title: "Plan shortage recovery"
description: "Work back from dispatch to the last usable receipt and test the effect of a late delivery."
draft: false
---

The short clips are finally on a vehicle. Dispatch wants to know whether to hold a collection slot. A tracking reference alone cannot answer the question. Work backwards from the booked departure and establish the last time an incoming carton can enter the remaining process.

## Draw one clock

Use minutes after the morning shift begins. In the example the shift starts at seven and the vehicle leaves at minute 420, two in the afternoon. Packing needs 20 minutes, the remaining production run needs 160 and receipt inspection needs 30. The operations are sequential with staff available throughout this example.

Subtract the three durations from 420. The last workable arrival is minute 210, half past ten. A promised arrival at minute 180 leaves thirty minutes spare. Make the starting event explicit. Arrival here means material is presented for inspection. Time waiting outside the gate must be added separately when a carrier quotes a gate time.

## Test a credible delay

Suppose the vehicle reaches receiving at minute 200 but the inspector is tied up until minute 220. Inspection finishes at 250. The run ends at 410 and packing ends at 430. The order misses dispatch by ten minutes. Use the later of physical arrival and resource availability as the effective start in this variation.

The margin is dispatch time less finish time. A negative number states how far the current plan misses the commitment. It does not automatically establish which activity can be shortened. Ask the relevant owners for available slots before proposing an earlier arrival or a revised collection.

## Record a fallback

A useful recovery message includes the last workable presentation time, who will confirm it and the next available dispatch slot. If the carrier cannot confirm by the agreed review, the planner can agree a revised promise while alternatives remain available. A new customer promise should carry a record of who accepted it.

At end of shift compare actual inspection start, release, first completed part and final pack with the planned events. A recurring delay between receiving and inspection may deserve a scheduled receiving appointment. A delay during the run has a different owner.

Use the records below with all durations in minutes. The first changes arrival, the second inspection duration and the third run duration. The ready column means the part has cleared inspection. The finish column includes packing. Keep any additional dispatch checks in the real timetable even though the example assumes immediate collection.

Review the preceding method in [Allocate shared components](/reados/publications/production-kitting-and-material-readiness/allocate-shared-components/).

```figure
type: layers
title: From dispatch time to receipt margin
caption: Work back from dispatch to the last usable receipt and test the effect of a late delivery.
- Record | Dispatch time
- Calculate | Time required
- Check | Receipt margin
```

```figure
type: svg
title: Latest possible receipt
caption: Spare minutes against arrival in the latest possible receipt worksheet. Lines connect simulated observations.
alt: The plotted values range from -60.00000 to 60.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Spare minutes</text>
<text class="txs" x="3" y="70">74.40</text>
<text class="txs" x="3" y="178">-74.40</text>
<text class="txs" x="82" y="193">150.0</text>
<text class="txs" x="388" y="193">270.0</text>
<text class="txs" x="172" y="220">Arrival</text>
<path class="la" d="M90.00 77.45 L104.58 81.08 L119.17 84.71 L133.75 88.34 L148.33 91.97 L162.92 95.60 L177.50 99.23 L192.08 102.85 L206.67 106.48 L221.25 110.11 L235.83 113.74 L250.42 117.37 L265.00 121.00 L279.58 124.63 L294.17 128.26 L308.75 131.89 L323.33 135.52 L337.92 139.15 L352.50 142.77 L367.08 146.40 L381.67 150.03 L396.25 153.66 L410.83 157.29 L425.42 160.92 L440.00 164.55"/>
<circle class="bxa" cx="90.00" cy="77.45" r="3"/>
<circle class="bxa" cx="104.58" cy="81.08" r="3"/>
<circle class="bxa" cx="119.17" cy="84.71" r="3"/>
<circle class="bxa" cx="133.75" cy="88.34" r="3"/>
<circle class="bxa" cx="148.33" cy="91.97" r="3"/>
<circle class="bxa" cx="162.92" cy="95.60" r="3"/>
<circle class="bxa" cx="177.50" cy="99.23" r="3"/>
<circle class="bxa" cx="192.08" cy="102.85" r="3"/>
<circle class="bxa" cx="206.67" cy="106.48" r="3"/>
<circle class="bxa" cx="221.25" cy="110.11" r="3"/>
<circle class="bxa" cx="235.83" cy="113.74" r="3"/>
<circle class="bxa" cx="250.42" cy="117.37" r="3"/>
<circle class="bxa" cx="265.00" cy="121.00" r="3"/>
<circle class="bxa" cx="279.58" cy="124.63" r="3"/>
<circle class="bxa" cx="294.17" cy="128.26" r="3"/>
<circle class="bxa" cx="308.75" cy="131.89" r="3"/>
<circle class="bxa" cx="323.33" cy="135.52" r="3"/>
<circle class="bxa" cx="337.92" cy="139.15" r="3"/>
<circle class="bxa" cx="352.50" cy="142.77" r="3"/>
<circle class="bxa" cx="367.08" cy="146.40" r="3"/>
<circle class="bxa" cx="381.67" cy="150.03" r="3"/>
<circle class="bxa" cx="396.25" cy="153.66" r="3"/>
<circle class="bxa" cx="410.83" cy="157.29" r="3"/>
<circle class="bxa" cx="425.42" cy="160.92" r="3"/>
<circle class="bxa" cx="440.00" cy="164.55" r="3"/>
```

## Record A · Latest possible receipt

Find the last displayed arrival that meets dispatch and the effect of slipping one interval. State the units for your answer.

| Trial | Arrival | Inspection | Run | Pack | Dispatch | Ready | Finish | Margin |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 150 | 30 | 160 | 20 | 420 | 180 | 360 | 60 |
| 2 | 155 | 30 | 160 | 20 | 420 | 185 | 365 | 55 |
| 3 | 160 | 30 | 160 | 20 | 420 | 190 | 370 | 50 |
| 4 | 165 | 30 | 160 | 20 | 420 | 195 | 375 | 45 |
| 5 | 170 | 30 | 160 | 20 | 420 | 200 | 380 | 40 |
| 6 | 175 | 30 | 160 | 20 | 420 | 205 | 385 | 35 |
| 7 | 180 | 30 | 160 | 20 | 420 | 210 | 390 | 30 |
| 8 | 185 | 30 | 160 | 20 | 420 | 215 | 395 | 25 |
| 9 | 190 | 30 | 160 | 20 | 420 | 220 | 400 | 20 |
| 10 | 195 | 30 | 160 | 20 | 420 | 225 | 405 | 15 |
| 11 | 200 | 30 | 160 | 20 | 420 | 230 | 410 | 10 |
| 12 | 205 | 30 | 160 | 20 | 420 | 235 | 415 | 5 |
| 13 | 210 | 30 | 160 | 20 | 420 | 240 | 420 | 0 |
| 14 | 215 | 30 | 160 | 20 | 420 | 245 | 425 | -5 |
| 15 | 220 | 30 | 160 | 20 | 420 | 250 | 430 | -10 |
| 16 | 225 | 30 | 160 | 20 | 420 | 255 | 435 | -15 |
| 17 | 230 | 30 | 160 | 20 | 420 | 260 | 440 | -20 |
| 18 | 235 | 30 | 160 | 20 | 420 | 265 | 445 | -25 |
| 19 | 240 | 30 | 160 | 20 | 420 | 270 | 450 | -30 |
| 20 | 245 | 30 | 160 | 20 | 420 | 275 | 455 | -35 |
| 21 | 250 | 30 | 160 | 20 | 420 | 280 | 460 | -40 |
| 22 | 255 | 30 | 160 | 20 | 420 | 285 | 465 | -45 |
| 23 | 260 | 30 | 160 | 20 | 420 | 290 | 470 | -50 |
| 24 | 265 | 30 | 160 | 20 | 420 | 295 | 475 | -55 |
| 25 | 270 | 30 | 160 | 20 | 420 | 300 | 480 | -60 |


### Interpretation

Trial 13 starts at minute 210 and reaches dispatch at minute 420. Trial 14 finishes at minute 425, five minutes late. Zero margin leaves no allowance for variation, so the earlier slot is preferable when an alternative exists.

## Record B · An inspection queue

A new queue increases inspection time from 30 to 65 minutes. How much time must the team recover with the same arrival?

| Trial | Arrival | Inspection | Run | Pack | Dispatch | Ready | Finish | Margin |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 180 | 10 | 160 | 20 | 420 | 190 | 370 | 50 |
| 2 | 180 | 15 | 160 | 20 | 420 | 195 | 375 | 45 |
| 3 | 180 | 20 | 160 | 20 | 420 | 200 | 380 | 40 |
| 4 | 180 | 25 | 160 | 20 | 420 | 205 | 385 | 35 |
| 5 | 180 | 30 | 160 | 20 | 420 | 210 | 390 | 30 |
| 6 | 180 | 35 | 160 | 20 | 420 | 215 | 395 | 25 |
| 7 | 180 | 40 | 160 | 20 | 420 | 220 | 400 | 20 |
| 8 | 180 | 45 | 160 | 20 | 420 | 225 | 405 | 15 |
| 9 | 180 | 50 | 160 | 20 | 420 | 230 | 410 | 10 |
| 10 | 180 | 55 | 160 | 20 | 420 | 235 | 415 | 5 |
| 11 | 180 | 60 | 160 | 20 | 420 | 240 | 420 | 0 |
| 12 | 180 | 65 | 160 | 20 | 420 | 245 | 425 | -5 |
| 13 | 180 | 70 | 160 | 20 | 420 | 250 | 430 | -10 |
| 14 | 180 | 75 | 160 | 20 | 420 | 255 | 435 | -15 |
| 15 | 180 | 80 | 160 | 20 | 420 | 260 | 440 | -20 |
| 16 | 180 | 85 | 160 | 20 | 420 | 265 | 445 | -25 |
| 17 | 180 | 90 | 160 | 20 | 420 | 270 | 450 | -30 |
| 18 | 180 | 95 | 160 | 20 | 420 | 275 | 455 | -35 |
| 19 | 180 | 100 | 160 | 20 | 420 | 280 | 460 | -40 |
| 20 | 180 | 105 | 160 | 20 | 420 | 285 | 465 | -45 |
| 21 | 180 | 110 | 160 | 20 | 420 | 290 | 470 | -50 |
| 22 | 180 | 115 | 160 | 20 | 420 | 295 | 475 | -55 |
| 23 | 180 | 120 | 160 | 20 | 420 | 300 | 480 | -60 |
| 24 | 180 | 125 | 160 | 20 | 420 | 305 | 485 | -65 |
| 25 | 180 | 130 | 160 | 20 | 420 | 310 | 490 | -70 |


### Interpretation

The original trial 5 has 30 minutes spare. Trial 12 finishes five minutes late. Recover at least five minutes through an earlier arrival or an agreed schedule change. Keep the inspection requirement intact when revising the timeline.

## Exercise · A slower run

The shift estimates a 200 minute run for the balance. Calculate the revised dispatch time and identify a useful recovery proposal.

| Trial | Arrival | Inspection | Run | Pack | Dispatch | Ready | Finish | Margin |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 180 | 30 | 120 | 20 | 420 | 210 | 350 | 70 |
| 2 | 180 | 30 | 125 | 20 | 420 | 210 | 355 | 65 |
| 3 | 180 | 30 | 130 | 20 | 420 | 210 | 360 | 60 |
| 4 | 180 | 30 | 135 | 20 | 420 | 210 | 365 | 55 |
| 5 | 180 | 30 | 140 | 20 | 420 | 210 | 370 | 50 |
| 6 | 180 | 30 | 145 | 20 | 420 | 210 | 375 | 45 |
| 7 | 180 | 30 | 150 | 20 | 420 | 210 | 380 | 40 |
| 8 | 180 | 30 | 155 | 20 | 420 | 210 | 385 | 35 |
| 9 | 180 | 30 | 160 | 20 | 420 | 210 | 390 | 30 |
| 10 | 180 | 30 | 165 | 20 | 420 | 210 | 395 | 25 |
| 11 | 180 | 30 | 170 | 20 | 420 | 210 | 400 | 20 |
| 12 | 180 | 30 | 175 | 20 | 420 | 210 | 405 | 15 |
| 13 | 180 | 30 | 180 | 20 | 420 | 210 | 410 | 10 |
| 14 | 180 | 30 | 185 | 20 | 420 | 210 | 415 | 5 |
| 15 | 180 | 30 | 190 | 20 | 420 | 210 | 420 | 0 |
| 16 | 180 | 30 | 195 | 20 | 420 | 210 | 425 | -5 |
| 17 | 180 | 30 | 200 | 20 | 420 | 210 | 430 | -10 |
| 18 | 180 | 30 | 205 | 20 | 420 | 210 | 435 | -15 |
| 19 | 180 | 30 | 210 | 20 | 420 | 210 | 440 | -20 |
| 20 | 180 | 30 | 215 | 20 | 420 | 210 | 445 | -25 |
| 21 | 180 | 30 | 220 | 20 | 420 | 210 | 450 | -30 |
| 22 | 180 | 30 | 225 | 20 | 420 | 210 | 455 | -35 |
| 23 | 180 | 30 | 230 | 20 | 420 | 210 | 460 | -40 |
| 24 | 180 | 30 | 235 | 20 | 420 | 210 | 465 | -45 |
| 25 | 180 | 30 | 240 | 20 | 420 | 210 | 470 | -50 |


### Worked answer

Trial 17 finishes at minute 430, ten minutes beyond the limit. An arrival ten minutes earlier restores zero margin if inspection can start immediately. Ask receiving to confirm an available slot and agree a fallback with dispatch before relying on that change.
