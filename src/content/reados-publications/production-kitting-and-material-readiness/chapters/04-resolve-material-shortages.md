---
book: production-kitting-and-material-readiness
chapterSlug: resolve-material-shortages
order: 4
title: "Resolve material shortages"
description: "Calculate the residual requirement and round a proposed purchase to the supplier pack multiple."
draft: false
---

The buyer receives a message asking for 80 sets urgently. A vendor sells clips in sealed packs of 25 and has no idea what a set means. The useful purchase enquiry names the part and revision, how many pieces are missing, the pack multiple and the latest acceptable arrival.

## Work from the same deadline

Use the original demand of a thousand clips. Stores has 841 free and another hundred will be available before the required time in this case. Subtract both quantities from demand to leave 59. If the answer goes below zero, set the purchase requirement to zero and investigate the surplus separately.

The buyer can repeat the arithmetic in the opposite direction. Beginning with 841 pieces and adding the confirmed hundred gives 941. A further 59 would bring the line exactly to the requirement. Record which purchase line supplies the hundred so that a second planner does not include it again in tomorrow’s review.

## Respect the supplier multiple

Two packs bring fifty clips. Nine would still be missing. Three packs bring 75 and leave sixteen after the order is picked. Divide the gap by the pack quantity and round any fractional pack up. For an exact multiple keep the whole result. When the gap is zero the request is zero packs.

Check whether the supplier also has a minimum order quantity or a minimum spend. The worksheets assume neither. A quote for loose stock can be worth comparing when a product is near the end of its life. Include freight on the same basis and check the offered revision before changing sources.

## Close the loop on the extra sixteen

Decide where the sixteen remaining pieces will be stored. A purchase that solved one job may become invisible to the next planner if the entire pack was charged to the first job and nothing was returned. Use a counted return and the correct inventory transaction after the run.

Keep an exception open until the receipt has passed the checks required for issue. An approved requisition, a purchase order and a physical receipt are distinct events. A single dated line with a named owner for the next event is often enough to keep people from chasing the same delivery twice.

The three sheets keep other variables fixed while changing the eligible receipt, then the demand, then the pack size. Notice the steps in the remaining balance whenever a boundary is crossed. A small change to an input can remove an entire pack from a request.

Test the remaining gap and the number of supplier packs to request. See the [BIZOMAT guide](/tools/material-shortage/) for the inputs and use the [calculator](/tools/?tool=material-shortage) to check the applicable step.

Review the preceding method in [Check component availability](/reados/publications/production-kitting-and-material-readiness/check-component-availability/).

```figure
type: layers
title: From deadline demand to purchase packs
caption: Calculate the residual requirement and round a proposed purchase to the supplier pack multiple.
- Record | Deadline demand
- Calculate | Net shortage
- Check | Purchase packs
```

```figure
type: svg
title: A better delivery promise
caption: Remaining pieces against due supply in the a better delivery promise worksheet. Lines connect simulated observations.
alt: The plotted values range from 1.00000 to 21.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Remaining pieces</text>
<text class="txs" x="3" y="70">23.40</text>
<text class="txs" x="3" y="178">-1.40</text>
<text class="txs" x="82" y="193">40.0</text>
<text class="txs" x="388" y="193">160.0</text>
<text class="txs" x="172" y="220">Due supply</text>
<path class="la" d="M90.00 142.77 L104.58 121.00 L119.17 99.23 L133.75 77.45 L148.33 164.55 L162.92 142.77 L177.50 121.00 L192.08 99.23 L206.67 77.45 L221.25 164.55 L235.83 142.77 L250.42 121.00 L265.00 99.23 L279.58 77.45 L294.17 164.55 L308.75 142.77 L323.33 121.00 L337.92 99.23 L352.50 77.45 L367.08 164.55 L381.67 142.77 L396.25 121.00 L410.83 99.23 L425.42 77.45 L440.00 164.55"/>
<circle class="bxa" cx="90.00" cy="142.77" r="3"/>
<circle class="bxa" cx="104.58" cy="121.00" r="3"/>
<circle class="bxa" cx="119.17" cy="99.23" r="3"/>
<circle class="bxa" cx="133.75" cy="77.45" r="3"/>
<circle class="bxa" cx="148.33" cy="164.55" r="3"/>
<circle class="bxa" cx="162.92" cy="142.77" r="3"/>
<circle class="bxa" cx="177.50" cy="121.00" r="3"/>
<circle class="bxa" cx="192.08" cy="99.23" r="3"/>
<circle class="bxa" cx="206.67" cy="77.45" r="3"/>
<circle class="bxa" cx="221.25" cy="164.55" r="3"/>
<circle class="bxa" cx="235.83" cy="142.77" r="3"/>
<circle class="bxa" cx="250.42" cy="121.00" r="3"/>
<circle class="bxa" cx="265.00" cy="99.23" r="3"/>
<circle class="bxa" cx="279.58" cy="77.45" r="3"/>
<circle class="bxa" cx="294.17" cy="164.55" r="3"/>
<circle class="bxa" cx="308.75" cy="142.77" r="3"/>
<circle class="bxa" cx="323.33" cy="121.00" r="3"/>
<circle class="bxa" cx="337.92" cy="99.23" r="3"/>
<circle class="bxa" cx="352.50" cy="77.45" r="3"/>
<circle class="bxa" cx="367.08" cy="164.55" r="3"/>
<circle class="bxa" cx="381.67" cy="142.77" r="3"/>
<circle class="bxa" cx="396.25" cy="121.00" r="3"/>
<circle class="bxa" cx="410.83" cy="99.23" r="3"/>
<circle class="bxa" cx="425.42" cy="77.45" r="3"/>
<circle class="bxa" cx="440.00" cy="164.55" r="3"/>
```

## Record A · A better delivery promise

Find the smallest displayed timely supply that cuts the purchase from three packs to two. What happens to the leftover balance at the boundary?

| Trial | Due supply | Demand | Pack | Free | Reserve | Gap | Packs | After pick |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 40 | 1000 | 25 | 841 | 0 | 119 | 5 | 6 |
| 2 | 45 | 1000 | 25 | 841 | 0 | 114 | 5 | 11 |
| 3 | 50 | 1000 | 25 | 841 | 0 | 109 | 5 | 16 |
| 4 | 55 | 1000 | 25 | 841 | 0 | 104 | 5 | 21 |
| 5 | 60 | 1000 | 25 | 841 | 0 | 99 | 4 | 1 |
| 6 | 65 | 1000 | 25 | 841 | 0 | 94 | 4 | 6 |
| 7 | 70 | 1000 | 25 | 841 | 0 | 89 | 4 | 11 |
| 8 | 75 | 1000 | 25 | 841 | 0 | 84 | 4 | 16 |
| 9 | 80 | 1000 | 25 | 841 | 0 | 79 | 4 | 21 |
| 10 | 85 | 1000 | 25 | 841 | 0 | 74 | 3 | 1 |
| 11 | 90 | 1000 | 25 | 841 | 0 | 69 | 3 | 6 |
| 12 | 95 | 1000 | 25 | 841 | 0 | 64 | 3 | 11 |
| 13 | 100 | 1000 | 25 | 841 | 0 | 59 | 3 | 16 |
| 14 | 105 | 1000 | 25 | 841 | 0 | 54 | 3 | 21 |
| 15 | 110 | 1000 | 25 | 841 | 0 | 49 | 2 | 1 |
| 16 | 115 | 1000 | 25 | 841 | 0 | 44 | 2 | 6 |
| 17 | 120 | 1000 | 25 | 841 | 0 | 39 | 2 | 11 |
| 18 | 125 | 1000 | 25 | 841 | 0 | 34 | 2 | 16 |
| 19 | 130 | 1000 | 25 | 841 | 0 | 29 | 2 | 21 |
| 20 | 135 | 1000 | 25 | 841 | 0 | 24 | 1 | 1 |
| 21 | 140 | 1000 | 25 | 841 | 0 | 19 | 1 | 6 |
| 22 | 145 | 1000 | 25 | 841 | 0 | 14 | 1 | 11 |
| 23 | 150 | 1000 | 25 | 841 | 0 | 9 | 1 | 16 |
| 24 | 155 | 1000 | 25 | 841 | 0 | 4 | 1 | 21 |
| 25 | 160 | 1000 | 25 | 841 | 0 | 0 | 0 | 1 |


### Interpretation

At 105 incoming the gap is 54. Three packs leave 21 pieces. At 110 incoming the gap is 49 and two packs leave one piece. Trials 14 and 15 show how receiving five more pieces can reduce the new purchase by a full pack.

## Record B · An amended demand

Compare a request for 940 pieces with one for 950. What should procurement do if the earlier instruction has already been acknowledged?

| Trial | Due supply | Demand | Pack | Free | Reserve | Gap | Packs | After pick |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 100 | 900 | 25 | 841 | 0 | 0 | 0 | 41 |
| 2 | 100 | 910 | 25 | 841 | 0 | 0 | 0 | 31 |
| 3 | 100 | 920 | 25 | 841 | 0 | 0 | 0 | 21 |
| 4 | 100 | 930 | 25 | 841 | 0 | 0 | 0 | 11 |
| 5 | 100 | 940 | 25 | 841 | 0 | 0 | 0 | 1 |
| 6 | 100 | 950 | 25 | 841 | 0 | 9 | 1 | 16 |
| 7 | 100 | 960 | 25 | 841 | 0 | 19 | 1 | 6 |
| 8 | 100 | 970 | 25 | 841 | 0 | 29 | 2 | 21 |
| 9 | 100 | 980 | 25 | 841 | 0 | 39 | 2 | 11 |
| 10 | 100 | 990 | 25 | 841 | 0 | 49 | 2 | 1 |
| 11 | 100 | 1000 | 25 | 841 | 0 | 59 | 3 | 16 |
| 12 | 100 | 1010 | 25 | 841 | 0 | 69 | 3 | 6 |
| 13 | 100 | 1020 | 25 | 841 | 0 | 79 | 4 | 21 |
| 14 | 100 | 1030 | 25 | 841 | 0 | 89 | 4 | 11 |
| 15 | 100 | 1040 | 25 | 841 | 0 | 99 | 4 | 1 |
| 16 | 100 | 1050 | 25 | 841 | 0 | 109 | 5 | 16 |
| 17 | 100 | 1060 | 25 | 841 | 0 | 119 | 5 | 6 |
| 18 | 100 | 1070 | 25 | 841 | 0 | 129 | 6 | 21 |
| 19 | 100 | 1080 | 25 | 841 | 0 | 139 | 6 | 11 |
| 20 | 100 | 1090 | 25 | 841 | 0 | 149 | 6 | 1 |
| 21 | 100 | 1100 | 25 | 841 | 0 | 159 | 7 | 16 |
| 22 | 100 | 1110 | 25 | 841 | 0 | 169 | 7 | 6 |
| 23 | 100 | 1120 | 25 | 841 | 0 | 179 | 8 | 21 |
| 24 | 100 | 1130 | 25 | 841 | 0 | 189 | 8 | 11 |
| 25 | 100 | 1140 | 25 | 841 | 0 | 199 | 8 | 1 |


### Interpretation

Trial 5 leaves a single piece after the pick without a purchase. Trial 6 needs nine pieces and a pack of 25 leaves 16. Check existing acknowledgements before placing a new order. An earlier commitment may already cover the change if it will arrive in time.

## Exercise · Two pack offers

A second vendor offers packs of 20 at the same unit price and lead time as packs of 25. Which proposal leaves fewer pieces for the next order?

| Trial | Due supply | Demand | Pack | Free | Reserve | Gap | Packs | After pick |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 100 | 1000 | 10 | 841 | 0 | 59 | 6 | 1 |
| 2 | 100 | 1000 | 11 | 841 | 0 | 59 | 6 | 7 |
| 3 | 100 | 1000 | 12 | 841 | 0 | 59 | 5 | 1 |
| 4 | 100 | 1000 | 13 | 841 | 0 | 59 | 5 | 6 |
| 5 | 100 | 1000 | 14 | 841 | 0 | 59 | 5 | 11 |
| 6 | 100 | 1000 | 15 | 841 | 0 | 59 | 4 | 1 |
| 7 | 100 | 1000 | 16 | 841 | 0 | 59 | 4 | 5 |
| 8 | 100 | 1000 | 17 | 841 | 0 | 59 | 4 | 9 |
| 9 | 100 | 1000 | 18 | 841 | 0 | 59 | 4 | 13 |
| 10 | 100 | 1000 | 19 | 841 | 0 | 59 | 4 | 17 |
| 11 | 100 | 1000 | 20 | 841 | 0 | 59 | 3 | 1 |
| 12 | 100 | 1000 | 21 | 841 | 0 | 59 | 3 | 4 |
| 13 | 100 | 1000 | 22 | 841 | 0 | 59 | 3 | 7 |
| 14 | 100 | 1000 | 23 | 841 | 0 | 59 | 3 | 10 |
| 15 | 100 | 1000 | 24 | 841 | 0 | 59 | 3 | 13 |
| 16 | 100 | 1000 | 25 | 841 | 0 | 59 | 3 | 16 |
| 17 | 100 | 1000 | 26 | 841 | 0 | 59 | 3 | 19 |
| 18 | 100 | 1000 | 27 | 841 | 0 | 59 | 3 | 22 |
| 19 | 100 | 1000 | 28 | 841 | 0 | 59 | 3 | 25 |
| 20 | 100 | 1000 | 29 | 841 | 0 | 59 | 3 | 28 |
| 21 | 100 | 1000 | 30 | 841 | 0 | 59 | 2 | 1 |
| 22 | 100 | 1000 | 31 | 841 | 0 | 59 | 2 | 3 |
| 23 | 100 | 1000 | 32 | 841 | 0 | 59 | 2 | 5 |
| 24 | 100 | 1000 | 33 | 841 | 0 | 59 | 2 | 7 |
| 25 | 100 | 1000 | 34 | 841 | 0 | 59 | 2 | 9 |


### Worked answer

Trial 11 buys 60 against a 59 piece gap and leaves one. Trial 16 buys 75 and leaves 16. The smaller pack saves 15 purchased pieces. Verify any minimum invoice charge and confirm both vendors offer the approved component before comparing landed cost.
