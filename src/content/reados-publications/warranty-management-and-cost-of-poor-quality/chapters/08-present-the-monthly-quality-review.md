---
book: warranty-management-and-cost-of-poor-quality
chapterSlug: present-the-monthly-quality-review
order: 8
title: "Present the monthly quality review"
description: "Connect the service backlog to a monthly decision and reconcile case movements independently of expenses."
draft: false
---

The service desk closed 370 cases in a month with 350 new cases. A manager expects the queue to fall by twenty. The closing list shows a reduction of only ten. Jo adds a line for previously closed cases that customers had to reopen.

## Reconcile the queue

Begin with eighty open cases. Add 350 new cases and ten reopened files. The total available for work is 440. Subtract 370 confirmed closures to obtain seventy still open. The change is closing less opening, or negative ten. The closure percentage here is 370 divided by 440.

A reopened case is the same underlying file returning to the work queue. It differs from a new confirmed failure on the same serial, which can require its own case. In this monthly exercise each file appears once in the available population. Where multiple reopenings occur within a period, reconstruct the event sequence before using a unique case count.

## Keep the three views separate

The shipment view reports 320 distinct failed handles in 50,000 observed shipments. The service view reports seventy open cases at month end. The cost view reports AUD 16,500 of recorded failure costs and AUD 6,500 of confirmed supplier settlement in the linked example.

The monthly count of 350 new cases happens to match the accepted case count in the shipment example. Do not assume the files are identical. A recent service case can involve a product shipped long before the current review. Connect the views through references where an actual link exists.

## Ask for one decision

A short report could ask the service lead to review the ten reopened cases before expanding the pilot. Give the lead the case references and request the original symptom, closure evidence and reason for reopening. The buyer can pursue the AUD 3,000 awaiting supplier approval in parallel with the accounts team checking AUD 2,500 outstanding.

At the next meeting compare commitments with evidence. A case promised for closure remains in the queue until the agreed closure record exists. A payment promised for next month stays on the outstanding list.

The worksheets vary opening workload, new arrivals and confirmed closures. Read the closing count alongside the change. A shrinking queue may still contain the oldest and most difficult cases, so include the age of the oldest unresolved case in an actual briefing.

Review the preceding method in [Evaluate a corrective action](/reados/publications/warranty-management-and-cost-of-poor-quality/evaluate-a-corrective-action/).

```figure
type: layers
title: From opening cases to closing backlog
caption: Connect the service backlog to a monthly decision and reconcile case movements independently of expenses.
- Record | Opening cases
- Calculate | Monthly movements
- Check | Closing backlog
```

```figure
type: svg
title: A corrected opening register
caption: Closing against opening in the a corrected opening register worksheet. Lines connect simulated observations.
alt: The plotted values range from 22.00000 to 118.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Closing</text>
<text class="txs" x="3" y="70">129.52</text>
<text class="txs" x="3" y="178">10.48</text>
<text class="txs" x="82" y="193">32.0</text>
<text class="txs" x="388" y="193">128.0</text>
<text class="txs" x="172" y="220">Opening</text>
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

## Record A · A corrected opening register

Compare trials 1 and 13. The previous report omitted several unresolved files. How does a corrected opening affect the current backlog?

| Trial | Opening | New | Closed | Reopened | Intake | Available | Closing | Change | Closed % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 32 | 350 | 370 | 10 | 360 | 392 | 22 | -10 | 94.3878 |
| 2 | 36 | 350 | 370 | 10 | 360 | 396 | 26 | -10 | 93.4343 |
| 3 | 40 | 350 | 370 | 10 | 360 | 400 | 30 | -10 | 92.5 |
| 4 | 44 | 350 | 370 | 10 | 360 | 404 | 34 | -10 | 91.5842 |
| 5 | 48 | 350 | 370 | 10 | 360 | 408 | 38 | -10 | 90.6863 |
| 6 | 52 | 350 | 370 | 10 | 360 | 412 | 42 | -10 | 89.8058 |
| 7 | 56 | 350 | 370 | 10 | 360 | 416 | 46 | -10 | 88.9423 |
| 8 | 60 | 350 | 370 | 10 | 360 | 420 | 50 | -10 | 88.0952 |
| 9 | 64 | 350 | 370 | 10 | 360 | 424 | 54 | -10 | 87.2642 |
| 10 | 68 | 350 | 370 | 10 | 360 | 428 | 58 | -10 | 86.4486 |
| 11 | 72 | 350 | 370 | 10 | 360 | 432 | 62 | -10 | 85.6481 |
| 12 | 76 | 350 | 370 | 10 | 360 | 436 | 66 | -10 | 84.8624 |
| 13 | 80 | 350 | 370 | 10 | 360 | 440 | 70 | -10 | 84.0909 |
| 14 | 84 | 350 | 370 | 10 | 360 | 444 | 74 | -10 | 83.3333 |
| 15 | 88 | 350 | 370 | 10 | 360 | 448 | 78 | -10 | 82.5893 |
| 16 | 92 | 350 | 370 | 10 | 360 | 452 | 82 | -10 | 81.8584 |
| 17 | 96 | 350 | 370 | 10 | 360 | 456 | 86 | -10 | 81.1404 |
| 18 | 100 | 350 | 370 | 10 | 360 | 460 | 90 | -10 | 80.4348 |
| 19 | 104 | 350 | 370 | 10 | 360 | 464 | 94 | -10 | 79.7414 |
| 20 | 108 | 350 | 370 | 10 | 360 | 468 | 98 | -10 | 79.0598 |
| 21 | 112 | 350 | 370 | 10 | 360 | 472 | 102 | -10 | 78.3898 |
| 22 | 116 | 350 | 370 | 10 | 360 | 476 | 106 | -10 | 77.7311 |
| 23 | 120 | 350 | 370 | 10 | 360 | 480 | 110 | -10 | 77.0833 |
| 24 | 124 | 350 | 370 | 10 | 360 | 484 | 114 | -10 | 76.4463 |
| 25 | 128 | 350 | 370 | 10 | 360 | 488 | 118 | -10 | 75.8197 |


### Interpretation

The two results for closing are 22 and 70. The higher opening flows directly into closing. Current month intake and completed work are unchanged. Preserve an explicit opening correction so the team can reconcile the previous report to the revised list.

## Record B · A busy service month

Start at the centre row and test trial 25. Compare the closing queues with different numbers of new cases. When would this team stop reducing its queue?

| Trial | Opening | New | Closed | Reopened | Intake | Available | Closing | Change | Closed % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 80 | 290 | 370 | 10 | 300 | 380 | 10 | -70 | 97.3684 |
| 2 | 80 | 295 | 370 | 10 | 305 | 385 | 15 | -65 | 96.1039 |
| 3 | 80 | 300 | 370 | 10 | 310 | 390 | 20 | -60 | 94.8718 |
| 4 | 80 | 305 | 370 | 10 | 315 | 395 | 25 | -55 | 93.6709 |
| 5 | 80 | 310 | 370 | 10 | 320 | 400 | 30 | -50 | 92.5 |
| 6 | 80 | 315 | 370 | 10 | 325 | 405 | 35 | -45 | 91.358 |
| 7 | 80 | 320 | 370 | 10 | 330 | 410 | 40 | -40 | 90.2439 |
| 8 | 80 | 325 | 370 | 10 | 335 | 415 | 45 | -35 | 89.1566 |
| 9 | 80 | 330 | 370 | 10 | 340 | 420 | 50 | -30 | 88.0952 |
| 10 | 80 | 335 | 370 | 10 | 345 | 425 | 55 | -25 | 87.0588 |
| 11 | 80 | 340 | 370 | 10 | 350 | 430 | 60 | -20 | 86.0465 |
| 12 | 80 | 345 | 370 | 10 | 355 | 435 | 65 | -15 | 85.0575 |
| 13 | 80 | 350 | 370 | 10 | 360 | 440 | 70 | -10 | 84.0909 |
| 14 | 80 | 355 | 370 | 10 | 365 | 445 | 75 | -5 | 83.1461 |
| 15 | 80 | 360 | 370 | 10 | 370 | 450 | 80 | 0 | 82.2222 |
| 16 | 80 | 365 | 370 | 10 | 375 | 455 | 85 | 5 | 81.3187 |
| 17 | 80 | 370 | 370 | 10 | 380 | 460 | 90 | 10 | 80.4348 |
| 18 | 80 | 375 | 370 | 10 | 385 | 465 | 95 | 15 | 79.5699 |
| 19 | 80 | 380 | 370 | 10 | 390 | 470 | 100 | 20 | 78.7234 |
| 20 | 80 | 385 | 370 | 10 | 395 | 475 | 105 | 25 | 77.8947 |
| 21 | 80 | 390 | 370 | 10 | 400 | 480 | 110 | 30 | 77.0833 |
| 22 | 80 | 395 | 370 | 10 | 405 | 485 | 115 | 35 | 76.2887 |
| 23 | 80 | 400 | 370 | 10 | 410 | 490 | 120 | 40 | 75.5102 |
| 24 | 80 | 405 | 370 | 10 | 415 | 495 | 125 | 45 | 74.7475 |
| 25 | 80 | 410 | 370 | 10 | 420 | 500 | 130 | 50 | 74.0 |


### Interpretation

With the input for new set to 410, the result for closing is 130 compared with 70 in trial 13. At 360 new cases plus ten reopenings, 370 closures exactly match intake. Above that boundary the queue grows even if the team closes as many cases as in the original plan.

## Exercise · A temporary review team

Cover the result columns in trials 7 and 19. Estimate the closing balance under two different closure counts. How would you check whether the reduction was sustained?

| Trial | Opening | New | Closed | Reopened | Intake | Available | Closing | Change | Closed % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 80 | 350 | 310 | 10 | 360 | 440 | 130 | 50 | 70.4545 |
| 2 | 80 | 350 | 315 | 10 | 360 | 440 | 125 | 45 | 71.5909 |
| 3 | 80 | 350 | 320 | 10 | 360 | 440 | 120 | 40 | 72.7273 |
| 4 | 80 | 350 | 325 | 10 | 360 | 440 | 115 | 35 | 73.8636 |
| 5 | 80 | 350 | 330 | 10 | 360 | 440 | 110 | 30 | 75.0 |
| 6 | 80 | 350 | 335 | 10 | 360 | 440 | 105 | 25 | 76.1364 |
| 7 | 80 | 350 | 340 | 10 | 360 | 440 | 100 | 20 | 77.2727 |
| 8 | 80 | 350 | 345 | 10 | 360 | 440 | 95 | 15 | 78.4091 |
| 9 | 80 | 350 | 350 | 10 | 360 | 440 | 90 | 10 | 79.5455 |
| 10 | 80 | 350 | 355 | 10 | 360 | 440 | 85 | 5 | 80.6818 |
| 11 | 80 | 350 | 360 | 10 | 360 | 440 | 80 | 0 | 81.8182 |
| 12 | 80 | 350 | 365 | 10 | 360 | 440 | 75 | -5 | 82.9545 |
| 13 | 80 | 350 | 370 | 10 | 360 | 440 | 70 | -10 | 84.0909 |
| 14 | 80 | 350 | 375 | 10 | 360 | 440 | 65 | -15 | 85.2273 |
| 15 | 80 | 350 | 380 | 10 | 360 | 440 | 60 | -20 | 86.3636 |
| 16 | 80 | 350 | 385 | 10 | 360 | 440 | 55 | -25 | 87.5 |
| 17 | 80 | 350 | 390 | 10 | 360 | 440 | 50 | -30 | 88.6364 |
| 18 | 80 | 350 | 395 | 10 | 360 | 440 | 45 | -35 | 89.7727 |
| 19 | 80 | 350 | 400 | 10 | 360 | 440 | 40 | -40 | 90.9091 |
| 20 | 80 | 350 | 405 | 10 | 360 | 440 | 35 | -45 | 92.0455 |
| 21 | 80 | 350 | 410 | 10 | 360 | 440 | 30 | -50 | 93.1818 |
| 22 | 80 | 350 | 415 | 10 | 360 | 440 | 25 | -55 | 94.3182 |
| 23 | 80 | 350 | 420 | 10 | 360 | 440 | 20 | -60 | 95.4545 |
| 24 | 80 | 350 | 425 | 10 | 360 | 440 | 15 | -65 | 96.5909 |
| 25 | 80 | 350 | 430 | 10 | 360 | 440 | 10 | -70 | 97.7273 |


### Worked answer

Trial 7 gives 100 for closing. Trial 19 gives 40. Thirty additional closures cut the ending queue by thirty. Follow those files into the next review window and compare reopenings. A short burst of administrative closures can conceal unresolved customer work.
