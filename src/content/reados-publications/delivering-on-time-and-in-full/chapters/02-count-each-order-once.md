---
book: delivering-on-time-and-in-full
chapterSlug: count-each-order-once
order: 2
title: "Count each order once"
description: "Reconcile overlapping timing and quantity failures to calculate order based OTIF."
draft: false
---

The warehouse reports six incomplete orders. Transport reports eight outside the promised window. Ben subtracts fourteen from a hundred and drafts an apology for fourteen failed orders. Lila asks for the names. Only eleven distinct order numbers appear on the two lists.

The customer measure is called on time in full, usually shortened to OTIF. An order must pass both agreed conditions to count as a success. A single order can create two reasons for investigation while costing only one pass in the customer measure.

```figure
type: svg
title: Distinct misses
caption: Illustrative order counts. Each bar uses the same scale.
alt: Failed orders 11, Timing only 5, Short only 3, Both 3.
viewbox: 0 0 500 225
body:
<text class="txs" x="10" y="35">Failed orders</text>
<path class="la" d="M180 31h235.00"/>
<text class="txs" x="430" y="35">11</text>
<text class="txs" x="10" y="85">Timing only</text>
<path class="la" d="M180 81h106.82"/>
<text class="txs" x="430" y="85">5</text>
<text class="txs" x="10" y="135">Short only</text>
<path class="la" d="M180 131h64.09"/>
<text class="txs" x="430" y="135">3</text>
<text class="txs" x="10" y="185">Both</text>
<path class="la" d="M180 181h64.09"/>
<text class="txs" x="430" y="185">3</text>
```

## Build four groups

Match the timing list to the quantity list using the same order identifiers and reporting period. Three orders appear in both. Remove those three from each list temporarily. Five orders now have timing problems alone and three have quantity problems alone. Restore the three shared identifiers as their own group.

These groups contain eleven different orders. The remaining 89 passed both tests. Add all four groups and check the sum against the original hundred. If it differs, inspect duplicate receipt lines, orders from another month and identifiers that changed when an order was split.

## Use the result to decide what to fix

If transport prevents all five timing only failures next month under otherwise identical conditions, the result reaches 94. Solving timing for the three shared failures as well still leaves their quantity problems. The final step to 95 requires at least one more order to pass both tests.

A department can improve its own measure without immediately changing the combined measure. Keep both failure reasons on the shared orders so each team can follow its work. Give the customer one coordinated response for each order and identify who will confirm that both issues have been resolved.

## Check the arithmetic before rounding

For a population smaller than one hundred, multiply orders due by the target fraction and round any fractional required pass upwards. At nineteen orders a 95 percent target requires all nineteen. Eighteen from nineteen gives about 94.74 percent. Rounding the headline to a whole percent would hide the miss.

The worksheets below hold the population at a hundred to expose the overlap directly. Read the final column as the additional passes needed within that fixed population. Once the month has closed, it describes the size of the gap. A later recovery can satisfy the customer without changing the historic promise.

Reconcile the two failure lists and the gap to a target. See the [BIZOMAT guide](/tools/otif-calculator/) for the inputs and use the [calculator](/tools/?tool=otif-calculator) to check the applicable step.

Review the preceding method in [Set the delivery promise](/reados/publications/delivering-on-time-and-in-full/set-the-delivery-promise/).

```figure
type: layers
title: From timing list to passing orders
caption: Reconcile overlapping timing and quantity failures to calculate order based OTIF.
- Record | Timing list
- Calculate | Shared misses
- Check | Passing orders
```

```figure
type: svg
title: Common identifiers
caption: Passing orders against both in the common identifiers worksheet. Lines connect simulated observations.
alt: The plotted values range from 46.00000 to 70.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Passing orders</text>
<text class="txs" x="3" y="70">72.88</text>
<text class="txs" x="3" y="178">43.12</text>
<text class="txs" x="82" y="193">0.0</text>
<text class="txs" x="388" y="193">24.0</text>
<text class="txs" x="172" y="220">Both</text>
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

## Record A · Timing failures

With six quantity misses and three shared identifiers, locate the original result and the best possible result in this series. Could changing timing alone deliver 95 percent while every quantity failure remains?

| Timing | Due | Timing | Short | Both | Misses | Passed | OTIF % | Gap to 95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 3 | 100 | 3 | 6 | 3 | 6 | 94 | 94 | 1 |
| 4 | 100 | 4 | 6 | 3 | 7 | 93 | 93 | 2 |
| 5 | 100 | 5 | 6 | 3 | 8 | 92 | 92 | 3 |
| 6 | 100 | 6 | 6 | 3 | 9 | 91 | 91 | 4 |
| 7 | 100 | 7 | 6 | 3 | 10 | 90 | 90 | 5 |
| 8 | 100 | 8 | 6 | 3 | 11 | 89 | 89 | 6 |
| 9 | 100 | 9 | 6 | 3 | 12 | 88 | 88 | 7 |
| 10 | 100 | 10 | 6 | 3 | 13 | 87 | 87 | 8 |
| 11 | 100 | 11 | 6 | 3 | 14 | 86 | 86 | 9 |
| 12 | 100 | 12 | 6 | 3 | 15 | 85 | 85 | 10 |
| 13 | 100 | 13 | 6 | 3 | 16 | 84 | 84 | 11 |
| 14 | 100 | 14 | 6 | 3 | 17 | 83 | 83 | 12 |
| 15 | 100 | 15 | 6 | 3 | 18 | 82 | 82 | 13 |
| 16 | 100 | 16 | 6 | 3 | 19 | 81 | 81 | 14 |
| 17 | 100 | 17 | 6 | 3 | 20 | 80 | 80 | 15 |
| 18 | 100 | 18 | 6 | 3 | 21 | 79 | 79 | 16 |
| 19 | 100 | 19 | 6 | 3 | 22 | 78 | 78 | 17 |
| 20 | 100 | 20 | 6 | 3 | 23 | 77 | 77 | 18 |
| 21 | 100 | 21 | 6 | 3 | 24 | 76 | 76 | 19 |
| 22 | 100 | 22 | 6 | 3 | 25 | 75 | 75 | 20 |
| 23 | 100 | 23 | 6 | 3 | 26 | 74 | 74 | 21 |
| 24 | 100 | 24 | 6 | 3 | 27 | 73 | 73 | 22 |
| 25 | 100 | 25 | 6 | 3 | 28 | 72 | 72 | 23 |
| 26 | 100 | 26 | 6 | 3 | 29 | 71 | 71 | 24 |
| 27 | 100 | 27 | 6 | 3 | 30 | 70 | 70 | 25 |


### Interpretation

Eight timing failures give eleven distinct misses and 89 passes. Even when only the three shared timing failures remain, six orders still fail quantity. The best result is 94 percent. Meeting 95 requires at least one fewer quantity failure, together with a timing list that leaves no additional misses beyond the allowed five.

## Record B · Quantity failures

Hold eight timing failures and three shared identifiers fixed. How far does the score move if quantity failures fall from ten to six? Which orders must have changed status?

| Short | Due | Timing | Short | Both | Misses | Passed | OTIF % | Gap to 95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 3 | 100 | 8 | 3 | 3 | 8 | 92 | 92 | 3 |
| 4 | 100 | 8 | 4 | 3 | 9 | 91 | 91 | 4 |
| 5 | 100 | 8 | 5 | 3 | 10 | 90 | 90 | 5 |
| 6 | 100 | 8 | 6 | 3 | 11 | 89 | 89 | 6 |
| 7 | 100 | 8 | 7 | 3 | 12 | 88 | 88 | 7 |
| 8 | 100 | 8 | 8 | 3 | 13 | 87 | 87 | 8 |
| 9 | 100 | 8 | 9 | 3 | 14 | 86 | 86 | 9 |
| 10 | 100 | 8 | 10 | 3 | 15 | 85 | 85 | 10 |
| 11 | 100 | 8 | 11 | 3 | 16 | 84 | 84 | 11 |
| 12 | 100 | 8 | 12 | 3 | 17 | 83 | 83 | 12 |
| 13 | 100 | 8 | 13 | 3 | 18 | 82 | 82 | 13 |
| 14 | 100 | 8 | 14 | 3 | 19 | 81 | 81 | 14 |
| 15 | 100 | 8 | 15 | 3 | 20 | 80 | 80 | 15 |
| 16 | 100 | 8 | 16 | 3 | 21 | 79 | 79 | 16 |
| 17 | 100 | 8 | 17 | 3 | 22 | 78 | 78 | 17 |
| 18 | 100 | 8 | 18 | 3 | 23 | 77 | 77 | 18 |
| 19 | 100 | 8 | 19 | 3 | 24 | 76 | 76 | 19 |
| 20 | 100 | 8 | 20 | 3 | 25 | 75 | 75 | 20 |
| 21 | 100 | 8 | 21 | 3 | 26 | 74 | 74 | 21 |
| 22 | 100 | 8 | 22 | 3 | 27 | 73 | 73 | 22 |
| 23 | 100 | 8 | 23 | 3 | 28 | 72 | 72 | 23 |
| 24 | 100 | 8 | 24 | 3 | 29 | 71 | 71 | 24 |
| 25 | 100 | 8 | 25 | 3 | 30 | 70 | 70 | 25 |
| 26 | 100 | 8 | 26 | 3 | 31 | 69 | 69 | 26 |
| 27 | 100 | 8 | 27 | 3 | 32 | 68 | 68 | 27 |


### Interpretation

Ten short orders with three overlaps give fifteen distinct misses and 85 passes. Six short orders give eleven misses and 89 passes. The four recovered orders came from the quantity only group under the fixed overlap assumption. Solving a shortage on an order still late would leave that order outside the passing group.

## Exercise · Common identifiers

Two teams disagree about a list of 28 timing misses and 26 short orders. Find the overlap needed to report seventy passing orders. What evidence would settle the dispute?

| Both | Due | Timing | Short | Both | Misses | Passed | OTIF % | Gap to 95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 100 | 28 | 26 | 0 | 54 | 46 | 46 | 49 |
| 1 | 100 | 28 | 26 | 1 | 53 | 47 | 47 | 48 |
| 2 | 100 | 28 | 26 | 2 | 52 | 48 | 48 | 47 |
| 3 | 100 | 28 | 26 | 3 | 51 | 49 | 49 | 46 |
| 4 | 100 | 28 | 26 | 4 | 50 | 50 | 50 | 45 |
| 5 | 100 | 28 | 26 | 5 | 49 | 51 | 51 | 44 |
| 6 | 100 | 28 | 26 | 6 | 48 | 52 | 52 | 43 |
| 7 | 100 | 28 | 26 | 7 | 47 | 53 | 53 | 42 |
| 8 | 100 | 28 | 26 | 8 | 46 | 54 | 54 | 41 |
| 9 | 100 | 28 | 26 | 9 | 45 | 55 | 55 | 40 |
| 10 | 100 | 28 | 26 | 10 | 44 | 56 | 56 | 39 |
| 11 | 100 | 28 | 26 | 11 | 43 | 57 | 57 | 38 |
| 12 | 100 | 28 | 26 | 12 | 42 | 58 | 58 | 37 |
| 13 | 100 | 28 | 26 | 13 | 41 | 59 | 59 | 36 |
| 14 | 100 | 28 | 26 | 14 | 40 | 60 | 60 | 35 |
| 15 | 100 | 28 | 26 | 15 | 39 | 61 | 61 | 34 |
| 16 | 100 | 28 | 26 | 16 | 38 | 62 | 62 | 33 |
| 17 | 100 | 28 | 26 | 17 | 37 | 63 | 63 | 32 |
| 18 | 100 | 28 | 26 | 18 | 36 | 64 | 64 | 31 |
| 19 | 100 | 28 | 26 | 19 | 35 | 65 | 65 | 30 |
| 20 | 100 | 28 | 26 | 20 | 34 | 66 | 66 | 29 |
| 21 | 100 | 28 | 26 | 21 | 33 | 67 | 67 | 28 |
| 22 | 100 | 28 | 26 | 22 | 32 | 68 | 68 | 27 |
| 23 | 100 | 28 | 26 | 23 | 31 | 69 | 69 | 26 |
| 24 | 100 | 28 | 26 | 24 | 30 | 70 | 70 | 25 |


### Worked answer

Seventy passing orders leave thirty distinct misses. Adding the two failure counts gives 54, so 24 identifiers must appear on both lists. That leaves four timing only and two quantity only. Match the identifiers within the same due population and remove duplicate receipt lines before accepting that result. A pair of departmental percentages cannot establish the intersection.
