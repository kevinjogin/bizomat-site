---
book: manufacturing-traceability-and-product-recall-management
chapterSlug: reconcile-contained-stock
order: 6
title: "Reconcile contained stock"
description: "Balance factory holds, recoveries and current remote confirmations against a fixed exercise population."
draft: false
---

The team now knows the destination of most handles. The incident coordinator asks a narrower question. Which specific units are under verified control at the checkpoint? Mina opens a new column for current state and keeps the location history intact.

```figure
type: svg
title: Physical control
caption: Illustrative piece counts. Each bar uses the same scale.
alt: Scope 12000, Controlled 11400, Open 600.
viewbox: 0 0 500 225
body:
<text class="txs" x="10" y="35">Scope</text>
<path class="la" d="M180 31h235.00"/>
<text class="txs" x="430" y="35">12000</text>
<text class="txs" x="10" y="85">Controlled</text>
<path class="la" d="M180 81h223.25"/>
<text class="txs" x="430" y="85">11400</text>
<text class="txs" x="10" y="135">Open</text>
<path class="la" d="M180 131h11.75"/>
<text class="txs" x="430" y="135">600</text>
```

## Define mutually exclusive states

Source holds cover 2,400 units that never left the factory. Returned stock covers 3,600 units that came back and were physically accepted into control. Verified remote holds cover 5,400 still held elsewhere. A return received at the factory stays in the returned group and cannot also enter the original source group.

The factory therefore holds 6,000 units in total. Adding the remote group brings recorded control to 11,400. Divide by 12,000 to obtain 95 percent. Six hundred units remain open. This can include a known destination that has yet to provide evidence of control.

## Follow a change of custody

At midday a customer sends a list of sixty held handles. Later the same sixty arrive at the factory. Close the remote state against the handover record and create a return receipt. The factory count rises by sixty and the remote count falls by sixty. Total control stays the same if custody remained verified throughout.

If the transfer is still in transit at the checkpoint, apply the approved evidence rule and make any uncertainty visible. The simplified exercise recognises only the three stated categories. A unit outside those categories remains open for this comparison.

## Test the evidence behind zero

Take the union of all three lists and compare it with the original population. Check for intersections between the lists as well as serials that belong to a different order. A missing unit and a duplicate can cancel in an arithmetic total.

Keep the evidence reference, custodian and timestamp for each current state. If a confirmation is withdrawn, reopen the identity and show the resulting change in the next report. A zero balance in the worksheet means only that the entered quantities add up. It cannot establish that all required actions are finished or authorise release of any product.

Balance three mutually exclusive control states against the exercise scope. See the [BIZOMAT guide](/tools/recall-reconciliation/) for the inputs and use the [calculator](/tools/?tool=recall-reconciliation) to check the applicable step.

Review the preceding method in [Locate the affected shipments](/reados/publications/manufacturing-traceability-and-product-recall-management/locate-the-affected-shipments/).

```figure
type: layers
title: From verified states to unresolved units
caption: Balance factory holds, recoveries and current remote confirmations against a fixed exercise population.
- Record | Verified states
- Calculate | Controlled units
- Check | Unresolved units
```

```figure
type: svg
title: A factory search
caption: Open against source in the a factory search worksheet. Lines connect simulated observations.
alt: The plotted values range from 0.00000 to 1200.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Open</text>
<text class="txs" x="3" y="70">1344.00</text>
<text class="txs" x="3" y="178">-144.00</text>
<text class="txs" x="82" y="193">1800.0</text>
<text class="txs" x="388" y="193">3000.0</text>
<text class="txs" x="172" y="220">Source</text>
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

## Record A · A factory search

Compare trials 1 and 13. A second locked location appears on the stock map. How many identities still lack evidence of control after the revised count?

| Trial | Source | Returned | Remote | Scope | At factory | Controlled | Open | Control % | Open % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 1800 | 3600 | 5400 | 12000 | 5400 | 10800 | 1200 | 90.0 | 10.0 |
| 2 | 1850 | 3600 | 5400 | 12000 | 5450 | 10850 | 1150 | 90.4167 | 9.5833 |
| 3 | 1900 | 3600 | 5400 | 12000 | 5500 | 10900 | 1100 | 90.8333 | 9.1667 |
| 4 | 1950 | 3600 | 5400 | 12000 | 5550 | 10950 | 1050 | 91.25 | 8.75 |
| 5 | 2000 | 3600 | 5400 | 12000 | 5600 | 11000 | 1000 | 91.6667 | 8.3333 |
| 6 | 2050 | 3600 | 5400 | 12000 | 5650 | 11050 | 950 | 92.0833 | 7.9167 |
| 7 | 2100 | 3600 | 5400 | 12000 | 5700 | 11100 | 900 | 92.5 | 7.5 |
| 8 | 2150 | 3600 | 5400 | 12000 | 5750 | 11150 | 850 | 92.9167 | 7.0833 |
| 9 | 2200 | 3600 | 5400 | 12000 | 5800 | 11200 | 800 | 93.3333 | 6.6667 |
| 10 | 2250 | 3600 | 5400 | 12000 | 5850 | 11250 | 750 | 93.75 | 6.25 |
| 11 | 2300 | 3600 | 5400 | 12000 | 5900 | 11300 | 700 | 94.1667 | 5.8333 |
| 12 | 2350 | 3600 | 5400 | 12000 | 5950 | 11350 | 650 | 94.5833 | 5.4167 |
| 13 | 2400 | 3600 | 5400 | 12000 | 6000 | 11400 | 600 | 95.0 | 5.0 |
| 14 | 2450 | 3600 | 5400 | 12000 | 6050 | 11450 | 550 | 95.4167 | 4.5833 |
| 15 | 2500 | 3600 | 5400 | 12000 | 6100 | 11500 | 500 | 95.8333 | 4.1667 |
| 16 | 2550 | 3600 | 5400 | 12000 | 6150 | 11550 | 450 | 96.25 | 3.75 |
| 17 | 2600 | 3600 | 5400 | 12000 | 6200 | 11600 | 400 | 96.6667 | 3.3333 |
| 18 | 2650 | 3600 | 5400 | 12000 | 6250 | 11650 | 350 | 97.0833 | 2.9167 |
| 19 | 2700 | 3600 | 5400 | 12000 | 6300 | 11700 | 300 | 97.5 | 2.5 |
| 20 | 2750 | 3600 | 5400 | 12000 | 6350 | 11750 | 250 | 97.9167 | 2.0833 |
| 21 | 2800 | 3600 | 5400 | 12000 | 6400 | 11800 | 200 | 98.3333 | 1.6667 |
| 22 | 2850 | 3600 | 5400 | 12000 | 6450 | 11850 | 150 | 98.75 | 1.25 |
| 23 | 2900 | 3600 | 5400 | 12000 | 6500 | 11900 | 100 | 99.1667 | 0.8333 |
| 24 | 2950 | 3600 | 5400 | 12000 | 6550 | 11950 | 50 | 99.5833 | 0.4167 |
| 25 | 3000 | 3600 | 5400 | 12000 | 6600 | 12000 | 0 | 100.0 | 0.0 |


### Interpretation

The two results for open are 1,200 and 600. The new source holds reduce the opening gap one for one. Match the tag, lot and serial list to the population. Stock of the correct design from another component lot cannot be credited simply because it looks identical.

## Record B · A van returns

Start at the centre row and test trial 25. Calculate the gap when the recovered count rises and remote holds stay constant. Under what condition is that result valid?

| Trial | Source | Returned | Remote | Scope | At factory | Controlled | Open | Control % | Open % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2400 | 3000 | 5400 | 12000 | 5400 | 10800 | 1200 | 90.0 | 10.0 |
| 2 | 2400 | 3050 | 5400 | 12000 | 5450 | 10850 | 1150 | 90.4167 | 9.5833 |
| 3 | 2400 | 3100 | 5400 | 12000 | 5500 | 10900 | 1100 | 90.8333 | 9.1667 |
| 4 | 2400 | 3150 | 5400 | 12000 | 5550 | 10950 | 1050 | 91.25 | 8.75 |
| 5 | 2400 | 3200 | 5400 | 12000 | 5600 | 11000 | 1000 | 91.6667 | 8.3333 |
| 6 | 2400 | 3250 | 5400 | 12000 | 5650 | 11050 | 950 | 92.0833 | 7.9167 |
| 7 | 2400 | 3300 | 5400 | 12000 | 5700 | 11100 | 900 | 92.5 | 7.5 |
| 8 | 2400 | 3350 | 5400 | 12000 | 5750 | 11150 | 850 | 92.9167 | 7.0833 |
| 9 | 2400 | 3400 | 5400 | 12000 | 5800 | 11200 | 800 | 93.3333 | 6.6667 |
| 10 | 2400 | 3450 | 5400 | 12000 | 5850 | 11250 | 750 | 93.75 | 6.25 |
| 11 | 2400 | 3500 | 5400 | 12000 | 5900 | 11300 | 700 | 94.1667 | 5.8333 |
| 12 | 2400 | 3550 | 5400 | 12000 | 5950 | 11350 | 650 | 94.5833 | 5.4167 |
| 13 | 2400 | 3600 | 5400 | 12000 | 6000 | 11400 | 600 | 95.0 | 5.0 |
| 14 | 2400 | 3650 | 5400 | 12000 | 6050 | 11450 | 550 | 95.4167 | 4.5833 |
| 15 | 2400 | 3700 | 5400 | 12000 | 6100 | 11500 | 500 | 95.8333 | 4.1667 |
| 16 | 2400 | 3750 | 5400 | 12000 | 6150 | 11550 | 450 | 96.25 | 3.75 |
| 17 | 2400 | 3800 | 5400 | 12000 | 6200 | 11600 | 400 | 96.6667 | 3.3333 |
| 18 | 2400 | 3850 | 5400 | 12000 | 6250 | 11650 | 350 | 97.0833 | 2.9167 |
| 19 | 2400 | 3900 | 5400 | 12000 | 6300 | 11700 | 300 | 97.5 | 2.5 |
| 20 | 2400 | 3950 | 5400 | 12000 | 6350 | 11750 | 250 | 97.9167 | 2.0833 |
| 21 | 2400 | 4000 | 5400 | 12000 | 6400 | 11800 | 200 | 98.3333 | 1.6667 |
| 22 | 2400 | 4050 | 5400 | 12000 | 6450 | 11850 | 150 | 98.75 | 1.25 |
| 23 | 2400 | 4100 | 5400 | 12000 | 6500 | 11900 | 100 | 99.1667 | 0.8333 |
| 24 | 2400 | 4150 | 5400 | 12000 | 6550 | 11950 | 50 | 99.5833 | 0.4167 |
| 25 | 2400 | 4200 | 5400 | 12000 | 6600 | 12000 | 0 | 100.0 | 0.0 |


### Interpretation

With the input for returned set to 4,200, the result for open is 0 compared with 600 in trial 13. The gap reaches zero only if the additional returns came from previously unresolved units. A return collected from an already confirmed remote hold changes custody but leaves overall control unchanged. Reconcile the origin of each return.

## Exercise · Late confirmations

Cover the result columns in trials 7 and 19. Two customers send updated hold lists. How much does the open balance change if the lists contain only new evidence?

| Trial | Source | Returned | Remote | Scope | At factory | Controlled | Open | Control % | Open % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2400 | 3600 | 4800 | 12000 | 6000 | 10800 | 1200 | 90.0 | 10.0 |
| 2 | 2400 | 3600 | 4850 | 12000 | 6000 | 10850 | 1150 | 90.4167 | 9.5833 |
| 3 | 2400 | 3600 | 4900 | 12000 | 6000 | 10900 | 1100 | 90.8333 | 9.1667 |
| 4 | 2400 | 3600 | 4950 | 12000 | 6000 | 10950 | 1050 | 91.25 | 8.75 |
| 5 | 2400 | 3600 | 5000 | 12000 | 6000 | 11000 | 1000 | 91.6667 | 8.3333 |
| 6 | 2400 | 3600 | 5050 | 12000 | 6000 | 11050 | 950 | 92.0833 | 7.9167 |
| 7 | 2400 | 3600 | 5100 | 12000 | 6000 | 11100 | 900 | 92.5 | 7.5 |
| 8 | 2400 | 3600 | 5150 | 12000 | 6000 | 11150 | 850 | 92.9167 | 7.0833 |
| 9 | 2400 | 3600 | 5200 | 12000 | 6000 | 11200 | 800 | 93.3333 | 6.6667 |
| 10 | 2400 | 3600 | 5250 | 12000 | 6000 | 11250 | 750 | 93.75 | 6.25 |
| 11 | 2400 | 3600 | 5300 | 12000 | 6000 | 11300 | 700 | 94.1667 | 5.8333 |
| 12 | 2400 | 3600 | 5350 | 12000 | 6000 | 11350 | 650 | 94.5833 | 5.4167 |
| 13 | 2400 | 3600 | 5400 | 12000 | 6000 | 11400 | 600 | 95.0 | 5.0 |
| 14 | 2400 | 3600 | 5450 | 12000 | 6000 | 11450 | 550 | 95.4167 | 4.5833 |
| 15 | 2400 | 3600 | 5500 | 12000 | 6000 | 11500 | 500 | 95.8333 | 4.1667 |
| 16 | 2400 | 3600 | 5550 | 12000 | 6000 | 11550 | 450 | 96.25 | 3.75 |
| 17 | 2400 | 3600 | 5600 | 12000 | 6000 | 11600 | 400 | 96.6667 | 3.3333 |
| 18 | 2400 | 3600 | 5650 | 12000 | 6000 | 11650 | 350 | 97.0833 | 2.9167 |
| 19 | 2400 | 3600 | 5700 | 12000 | 6000 | 11700 | 300 | 97.5 | 2.5 |
| 20 | 2400 | 3600 | 5750 | 12000 | 6000 | 11750 | 250 | 97.9167 | 2.0833 |
| 21 | 2400 | 3600 | 5800 | 12000 | 6000 | 11800 | 200 | 98.3333 | 1.6667 |
| 22 | 2400 | 3600 | 5850 | 12000 | 6000 | 11850 | 150 | 98.75 | 1.25 |
| 23 | 2400 | 3600 | 5900 | 12000 | 6000 | 11900 | 100 | 99.1667 | 0.8333 |
| 24 | 2400 | 3600 | 5950 | 12000 | 6000 | 11950 | 50 | 99.5833 | 0.4167 |
| 25 | 2400 | 3600 | 6000 | 12000 | 6000 | 12000 | 0 | 100.0 | 0.0 |


### Worked answer

Trial 7 gives 900 for open. Trial 19 gives 300. The difference equals the increase in confirmed remote holds. Check for repeated serials across customers where the distributor and end user both replied. Retain one current state and link both messages to it.
