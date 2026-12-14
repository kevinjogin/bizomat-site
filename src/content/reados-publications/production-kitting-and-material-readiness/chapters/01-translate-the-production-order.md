---
book: production-kitting-and-material-readiness
chapterSlug: translate-the-production-order
order: 1
title: "Translate the production order"
description: "Convert a released order into component quantities and reconcile earlier issues against verified material at the bench."
draft: false
---

At seven on Monday morning the order on the printer says 500 handles. The stores ticket says 1,000. Before anyone rings the customer, look at the unit printed after each number. One counts finished assemblies. The other counts retaining clips. The first task of the shift is to make it possible to read either document and arrive at the same physical pick.

This is an illustration. The order, parts and company are fictional. Each worksheet changes one assumption at a time. Read across a row as one possible world. Adding down a column would combine alternative versions of the same order.

```figure
type: svg
title: One order in pieces
caption: Illustrative piece counts. Each bar uses the same scale.
alt: Clips 1000, Pins 500, Bodies 500.
viewbox: 0 0 500 225
body:
<text class="txs" x="10" y="35">Clips</text>
<path class="la" d="M180 31h235.00"/>
<text class="txs" x="430" y="35">1000</text>
<text class="txs" x="10" y="85">Pins</text>
<path class="la" d="M180 81h117.50"/>
<text class="txs" x="430" y="85">500</text>
<text class="txs" x="10" y="135">Bodies</text>
<path class="la" d="M180 131h117.50"/>
<text class="txs" x="430" y="135">500</text>
```

## Start with one handle

Ask the planner for the released bill of materials and its effective revision. Read the header quantity. A list for ten handles might show twenty clips, ten pins and ten bodies. Divide each line by ten before multiplying by the production quantity. Check that the pin belongs to the same revision as the body. A matching drawing description alone cannot settle interchangeability.

Lay a sample set out on paper and write the item code beside each position. Two identical clips at separate positions create one demand line for two pieces. Two different clips that happen to look alike require separate lines. A useful picking ticket gives the storekeeper the location and issue unit as well as the quantity.

## Follow an earlier issue

In a variation on the opening order, the night shift sent 180 clips to the bench. Five went into a marked loss container and fifteen went back to stores. The team can point to 160 usable clips in the staging area. The order still needs 1,000 in total. A fresh request should cover the remaining 840.

Check the direction of the return. Fifteen came off the bench and may also have increased the store balance. Credit them once at their current location. If a return awaits inspection, exclude it from usable supply until someone records a release.

## Hand over a reproducible request

Keep the issue reference and the recount time with the amended ticket. A colleague should be able to start with 840 requested, add 160 staged and recover the original thousand. When a pick is already on a trolley, confirm whether the trolley was included in the recount.

The first sheet varies customer quantity. The second tests other products packed at the same station. The third examines how much confidence to put in an earlier staging entry. All three assume whole pieces and no additional loss allowance. A different order with a documented allowance needs its own calculation.

```figure
type: layers
title: From order quantity to outstanding pick
caption: Convert a released order into component quantities and reconcile earlier issues against verified material at the bench.
- Record | Order quantity
- Calculate | Gross demand
- Check | Outstanding pick
```

```figure
type: svg
title: A changing order
caption: Pick quantity against handles in the a changing order worksheet. Lines connect simulated observations.
alt: The plotted values range from 640.00000 to 1120.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Pick quantity</text>
<text class="txs" x="3" y="70">1177.60</text>
<text class="txs" x="3" y="178">582.40</text>
<text class="txs" x="82" y="193">400.0</text>
<text class="txs" x="388" y="193">640.0</text>
<text class="txs" x="172" y="220">Handles</text>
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

## Record A · A changing order

The customer adds 40 handles to the original 500. Which trial represents the change and what amendment belongs on the picking ticket?

| Trial | Handles | Clips each | Staged | Loose lost | Returned | Gross | Usable staged | Pick |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 400 | 2 | 180 | 5 | 15 | 800 | 160 | 640 |
| 2 | 410 | 2 | 180 | 5 | 15 | 820 | 160 | 660 |
| 3 | 420 | 2 | 180 | 5 | 15 | 840 | 160 | 680 |
| 4 | 430 | 2 | 180 | 5 | 15 | 860 | 160 | 700 |
| 5 | 440 | 2 | 180 | 5 | 15 | 880 | 160 | 720 |
| 6 | 450 | 2 | 180 | 5 | 15 | 900 | 160 | 740 |
| 7 | 460 | 2 | 180 | 5 | 15 | 920 | 160 | 760 |
| 8 | 470 | 2 | 180 | 5 | 15 | 940 | 160 | 780 |
| 9 | 480 | 2 | 180 | 5 | 15 | 960 | 160 | 800 |
| 10 | 490 | 2 | 180 | 5 | 15 | 980 | 160 | 820 |
| 11 | 500 | 2 | 180 | 5 | 15 | 1000 | 160 | 840 |
| 12 | 510 | 2 | 180 | 5 | 15 | 1020 | 160 | 860 |
| 13 | 520 | 2 | 180 | 5 | 15 | 1040 | 160 | 880 |
| 14 | 530 | 2 | 180 | 5 | 15 | 1060 | 160 | 900 |
| 15 | 540 | 2 | 180 | 5 | 15 | 1080 | 160 | 920 |
| 16 | 550 | 2 | 180 | 5 | 15 | 1100 | 160 | 940 |
| 17 | 560 | 2 | 180 | 5 | 15 | 1120 | 160 | 960 |
| 18 | 570 | 2 | 180 | 5 | 15 | 1140 | 160 | 980 |
| 19 | 580 | 2 | 180 | 5 | 15 | 1160 | 160 | 1000 |
| 20 | 590 | 2 | 180 | 5 | 15 | 1180 | 160 | 1020 |
| 21 | 600 | 2 | 180 | 5 | 15 | 1200 | 160 | 1040 |
| 22 | 610 | 2 | 180 | 5 | 15 | 1220 | 160 | 1060 |
| 23 | 620 | 2 | 180 | 5 | 15 | 1240 | 160 | 1080 |
| 24 | 630 | 2 | 180 | 5 | 15 | 1260 | 160 | 1100 |
| 25 | 640 | 2 | 180 | 5 | 15 | 1280 | 160 | 1120 |


### Interpretation

Trial 15 calls for 540 handles. Multiply by two to get 1,080 clips, then deduct 160 usable clips already at the bench. The new open pick is 920. Amend the old pick by 80 if it is still active. Issuing another full 920 against an open 840 would duplicate the original request.

## Record B · A family of fittings

The same bench packs display sets with different numbers of clips. Compare the two and four clip versions for a run of 500. Is doubling the previous pick a sound shortcut?

| Trial | Handles | Clips each | Staged | Loose lost | Returned | Gross | Usable staged | Pick |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 500 | 1 | 180 | 5 | 15 | 500 | 160 | 340 |
| 2 | 500 | 2 | 180 | 5 | 15 | 1000 | 160 | 840 |
| 3 | 500 | 3 | 180 | 5 | 15 | 1500 | 160 | 1340 |
| 4 | 500 | 4 | 180 | 5 | 15 | 2000 | 160 | 1840 |
| 5 | 500 | 5 | 180 | 5 | 15 | 2500 | 160 | 2340 |
| 6 | 500 | 6 | 180 | 5 | 15 | 3000 | 160 | 2840 |
| 7 | 500 | 7 | 180 | 5 | 15 | 3500 | 160 | 3340 |
| 8 | 500 | 8 | 180 | 5 | 15 | 4000 | 160 | 3840 |
| 9 | 500 | 9 | 180 | 5 | 15 | 4500 | 160 | 4340 |
| 10 | 500 | 10 | 180 | 5 | 15 | 5000 | 160 | 4840 |
| 11 | 500 | 11 | 180 | 5 | 15 | 5500 | 160 | 5340 |
| 12 | 500 | 12 | 180 | 5 | 15 | 6000 | 160 | 5840 |
| 13 | 500 | 13 | 180 | 5 | 15 | 6500 | 160 | 6340 |
| 14 | 500 | 14 | 180 | 5 | 15 | 7000 | 160 | 6840 |
| 15 | 500 | 15 | 180 | 5 | 15 | 7500 | 160 | 7340 |
| 16 | 500 | 16 | 180 | 5 | 15 | 8000 | 160 | 7840 |
| 17 | 500 | 17 | 180 | 5 | 15 | 8500 | 160 | 8340 |
| 18 | 500 | 18 | 180 | 5 | 15 | 9000 | 160 | 8840 |
| 19 | 500 | 19 | 180 | 5 | 15 | 9500 | 160 | 9340 |
| 20 | 500 | 20 | 180 | 5 | 15 | 10000 | 160 | 9840 |
| 21 | 500 | 21 | 180 | 5 | 15 | 10500 | 160 | 10340 |
| 22 | 500 | 22 | 180 | 5 | 15 | 11000 | 160 | 10840 |
| 23 | 500 | 23 | 180 | 5 | 15 | 11500 | 160 | 11340 |
| 24 | 500 | 24 | 180 | 5 | 15 | 12000 | 160 | 11840 |
| 25 | 500 | 25 | 180 | 5 | 15 | 12500 | 160 | 12340 |


### Interpretation

Trials 2 and 4 require 840 and 1,840 more clips respectively. Doubling 840 gives 1,680 and leaves the bench short by 160. The shortcut deducts the staged material twice. Recalculate gross requirements for the selected version before taking the single credit.

## Exercise · A disputed staging ticket

The ticket says 200 were sent but a recount confirms that only 175 arrived before the losses and returns shown. How should the open quantity change?

| Trial | Handles | Clips each | Staged | Loose lost | Returned | Gross | Usable staged | Pick |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 500 | 2 | 100 | 5 | 15 | 1000 | 80 | 920 |
| 2 | 500 | 2 | 105 | 5 | 15 | 1000 | 85 | 915 |
| 3 | 500 | 2 | 110 | 5 | 15 | 1000 | 90 | 910 |
| 4 | 500 | 2 | 115 | 5 | 15 | 1000 | 95 | 905 |
| 5 | 500 | 2 | 120 | 5 | 15 | 1000 | 100 | 900 |
| 6 | 500 | 2 | 125 | 5 | 15 | 1000 | 105 | 895 |
| 7 | 500 | 2 | 130 | 5 | 15 | 1000 | 110 | 890 |
| 8 | 500 | 2 | 135 | 5 | 15 | 1000 | 115 | 885 |
| 9 | 500 | 2 | 140 | 5 | 15 | 1000 | 120 | 880 |
| 10 | 500 | 2 | 145 | 5 | 15 | 1000 | 125 | 875 |
| 11 | 500 | 2 | 150 | 5 | 15 | 1000 | 130 | 870 |
| 12 | 500 | 2 | 155 | 5 | 15 | 1000 | 135 | 865 |
| 13 | 500 | 2 | 160 | 5 | 15 | 1000 | 140 | 860 |
| 14 | 500 | 2 | 165 | 5 | 15 | 1000 | 145 | 855 |
| 15 | 500 | 2 | 170 | 5 | 15 | 1000 | 150 | 850 |
| 16 | 500 | 2 | 175 | 5 | 15 | 1000 | 155 | 845 |
| 17 | 500 | 2 | 180 | 5 | 15 | 1000 | 160 | 840 |
| 18 | 500 | 2 | 185 | 5 | 15 | 1000 | 165 | 835 |
| 19 | 500 | 2 | 190 | 5 | 15 | 1000 | 170 | 830 |
| 20 | 500 | 2 | 195 | 5 | 15 | 1000 | 175 | 825 |
| 21 | 500 | 2 | 200 | 5 | 15 | 1000 | 180 | 820 |
| 22 | 500 | 2 | 205 | 5 | 15 | 1000 | 185 | 815 |
| 23 | 500 | 2 | 210 | 5 | 15 | 1000 | 190 | 810 |
| 24 | 500 | 2 | 215 | 5 | 15 | 1000 | 195 | 805 |
| 25 | 500 | 2 | 220 | 5 | 15 | 1000 | 200 | 800 |


### Worked answer

At trial 21 the calculation credits 180, leaving 820 to pick. Trial 16 credits 155 and leaves 845. Increase the pick by 25 and open a separate investigation into the transfer. A discrepancy record lets stores resolve the missing quantity without delaying a corrected request.
