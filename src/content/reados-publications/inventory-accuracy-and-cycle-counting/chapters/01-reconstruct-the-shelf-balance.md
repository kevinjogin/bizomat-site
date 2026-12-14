---
book: inventory-accuracy-and-cycle-counting
chapterSlug: reconstruct-the-shelf-balance
order: 1
title: "Reconstruct the shelf balance"
description: "Bring receipts, issues and a physical count to the same cut off before investigating a difference."
draft: false
---

Rosa arrives at the picking shelf with a blank count sheet. The printed location is P14. The item is a small fitting sold in cartons of 24 and issued to assembly by the piece. Nineteen intact cartons and twenty loose fittings sit behind the location label. Before she opens the ERP screen, what number should she write?

This is an illustration. The count is 476 pieces. Rosa keeps the nineteen cartons and twenty loose pieces on the sheet as well. Those two observations will matter when a colleague asks whether somebody counted an open carton as full.

```figure
type: svg
title: The picking shelf
caption: Illustrative piece counts. Each bar uses the same scale.
alt: ERP quantity 500, Counted 476, Short 24.
viewbox: 0 0 500 225
body:
<text class="txs" x="10" y="35">ERP quantity</text>
<path class="la" d="M180 31h235.00"/>
<text class="txs" x="430" y="35">500</text>
<text class="txs" x="10" y="85">Counted</text>
<path class="la" d="M180 81h223.72"/>
<text class="txs" x="430" y="85">476</text>
<text class="txs" x="10" y="135">Short</text>
<path class="la" d="M180 131h11.28"/>
<text class="txs" x="430" y="135">24</text>
```

## Give the count an address and a time

Write the site, location, item identifier, unit of measure and stock status on the record. Add the lot or serial identity where the business tracks it. A good fitting on the picking shelf and a damaged fitting awaiting review may look alike. Their approved uses differ. The count must keep those states separate.

Rosa records the time of the physical observation. The supervisor has a snapshot taken before the morning picks. An order collected between those events belongs in the reconciliation. A later order still waiting on the printer does not. Where a location cannot be held for counting, keep a movement log covering the entire interval.

## Build the expected balance

The previous agreed balance was 440 pieces. Receiving confirms 120 pieces put away. Assembly issues total sixty. Adding the receipts and deducting the issues gives five hundred expected. Subtract that expectation from the physical count to get negative 24.

The difference happens to equal a full carton. This is a good reason to look for carton movements. It is weak evidence for deciding that one went missing. A delayed issue, an extra receipt posting or an incorrect conversion can produce the same result.

## Test the clock before the quantity

Imagine that assembly took twelve pieces after the snapshot and before Rosa counted. To compare the observation with the earlier record, put those twelve back on paper. Alternatively bring the ERP expectation forward by subtracting twelve. Both methods give the same remaining difference. Applying both corrections would remove the movement twice.

Keep the original observation unchanged while testing explanations. In the following sheets each row represents a separate reconstruction. The add back column refers only to verified later picks. If material also arrived after the snapshot, deduct that later receipt when working backwards. Start a new reconciliation if the sequence of events cannot be established.

```figure
type: layers
title: From opening balance to shelf count
caption: Bring receipts, issues and a physical count to the same cut off before investigating a difference.
- Record | Opening balance
- Calculate | Posted moves
- Check | Shelf count
```

```figure
type: svg
title: Posted issues
caption: Difference in pieces against issued in the posted issues worksheet. Lines connect simulated observations.
alt: The plotted values range from -48.00000 to 0.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Difference in pieces</text>
<text class="txs" x="3" y="70">5.76</text>
<text class="txs" x="3" y="178">-53.76</text>
<text class="txs" x="82" y="193">36.0</text>
<text class="txs" x="388" y="193">84.0</text>
<text class="txs" x="172" y="220">Issued</text>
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

## Record A · Posted issues

The ERP shows sixty issues and the count is 476. Rebuild the difference and find the issue quantity that would remove it. Which record would you need before accepting that explanation?

| Issued | Start | In | Out | ERP | Count now | Add back | Delta | Absolute |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 36 | 440 | 120 | 36 | 524 | 476 | 0 | -48 | 48 |
| 38 | 440 | 120 | 38 | 522 | 476 | 0 | -46 | 46 |
| 40 | 440 | 120 | 40 | 520 | 476 | 0 | -44 | 44 |
| 42 | 440 | 120 | 42 | 518 | 476 | 0 | -42 | 42 |
| 44 | 440 | 120 | 44 | 516 | 476 | 0 | -40 | 40 |
| 46 | 440 | 120 | 46 | 514 | 476 | 0 | -38 | 38 |
| 48 | 440 | 120 | 48 | 512 | 476 | 0 | -36 | 36 |
| 50 | 440 | 120 | 50 | 510 | 476 | 0 | -34 | 34 |
| 52 | 440 | 120 | 52 | 508 | 476 | 0 | -32 | 32 |
| 54 | 440 | 120 | 54 | 506 | 476 | 0 | -30 | 30 |
| 56 | 440 | 120 | 56 | 504 | 476 | 0 | -28 | 28 |
| 58 | 440 | 120 | 58 | 502 | 476 | 0 | -26 | 26 |
| 60 | 440 | 120 | 60 | 500 | 476 | 0 | -24 | 24 |
| 62 | 440 | 120 | 62 | 498 | 476 | 0 | -22 | 22 |
| 64 | 440 | 120 | 64 | 496 | 476 | 0 | -20 | 20 |
| 66 | 440 | 120 | 66 | 494 | 476 | 0 | -18 | 18 |
| 68 | 440 | 120 | 68 | 492 | 476 | 0 | -16 | 16 |
| 70 | 440 | 120 | 70 | 490 | 476 | 0 | -14 | 14 |
| 72 | 440 | 120 | 72 | 488 | 476 | 0 | -12 | 12 |
| 74 | 440 | 120 | 74 | 486 | 476 | 0 | -10 | 10 |
| 76 | 440 | 120 | 76 | 484 | 476 | 0 | -8 | 8 |
| 78 | 440 | 120 | 78 | 482 | 476 | 0 | -6 | 6 |
| 80 | 440 | 120 | 80 | 480 | 476 | 0 | -4 | 4 |
| 82 | 440 | 120 | 82 | 478 | 476 | 0 | -2 | 2 |
| 84 | 440 | 120 | 84 | 476 | 476 | 0 | 0 | 0 |


### Interpretation

Opening stock of 440 plus 120 received less sixty issued gives five hundred. The count is 24 below that. The last row shows 84 issued and no difference. That extra 24 requires evidence of an actual issue before the cut off. Changing the issue record simply to obtain agreement would destroy the evidence being tested.

## Record B · Receipts recorded

The delivery paperwork lists five cartons of 24 pieces. Compare the results if only four cartons had reached the shelf. Would that prove a supplier shortage?

| Received | Start | In | Out | ERP | Count now | Add back | Delta | Absolute |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 96 | 440 | 96 | 60 | 476 | 476 | 0 | 0 | 0 |
| 98 | 440 | 98 | 60 | 478 | 476 | 0 | -2 | 2 |
| 100 | 440 | 100 | 60 | 480 | 476 | 0 | -4 | 4 |
| 102 | 440 | 102 | 60 | 482 | 476 | 0 | -6 | 6 |
| 104 | 440 | 104 | 60 | 484 | 476 | 0 | -8 | 8 |
| 106 | 440 | 106 | 60 | 486 | 476 | 0 | -10 | 10 |
| 108 | 440 | 108 | 60 | 488 | 476 | 0 | -12 | 12 |
| 110 | 440 | 110 | 60 | 490 | 476 | 0 | -14 | 14 |
| 112 | 440 | 112 | 60 | 492 | 476 | 0 | -16 | 16 |
| 114 | 440 | 114 | 60 | 494 | 476 | 0 | -18 | 18 |
| 116 | 440 | 116 | 60 | 496 | 476 | 0 | -20 | 20 |
| 118 | 440 | 118 | 60 | 498 | 476 | 0 | -22 | 22 |
| 120 | 440 | 120 | 60 | 500 | 476 | 0 | -24 | 24 |
| 122 | 440 | 122 | 60 | 502 | 476 | 0 | -26 | 26 |
| 124 | 440 | 124 | 60 | 504 | 476 | 0 | -28 | 28 |
| 126 | 440 | 126 | 60 | 506 | 476 | 0 | -30 | 30 |
| 128 | 440 | 128 | 60 | 508 | 476 | 0 | -32 | 32 |
| 130 | 440 | 130 | 60 | 510 | 476 | 0 | -34 | 34 |
| 132 | 440 | 132 | 60 | 512 | 476 | 0 | -36 | 36 |
| 134 | 440 | 134 | 60 | 514 | 476 | 0 | -38 | 38 |
| 136 | 440 | 136 | 60 | 516 | 476 | 0 | -40 | 40 |
| 138 | 440 | 138 | 60 | 518 | 476 | 0 | -42 | 42 |
| 140 | 440 | 140 | 60 | 520 | 476 | 0 | -44 | 44 |
| 142 | 440 | 142 | 60 | 522 | 476 | 0 | -46 | 46 |
| 144 | 440 | 144 | 60 | 524 | 476 | 0 | -48 | 48 |


### Interpretation

Five cartons give 120 receipts and a difference of negative 24. Four give 96 receipts and an exact match. The fifth carton may still be in receiving or may have gone to another location. Check the accepted quantity on the receiving record and the separate put away confirmation before contacting the supplier.

## Exercise · Later picks

Suppose the shelf was counted after the ERP snapshot and twelve pieces were picked between the two events. Find the comparable count. How many later picks would be needed to explain the entire gap?

| Later picks | Start | In | Out | ERP | Count now | Add back | Delta | Absolute |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 440 | 120 | 60 | 500 | 476 | 0 | -24 | 24 |
| 1 | 440 | 120 | 60 | 500 | 476 | 1 | -23 | 23 |
| 2 | 440 | 120 | 60 | 500 | 476 | 2 | -22 | 22 |
| 3 | 440 | 120 | 60 | 500 | 476 | 3 | -21 | 21 |
| 4 | 440 | 120 | 60 | 500 | 476 | 4 | -20 | 20 |
| 5 | 440 | 120 | 60 | 500 | 476 | 5 | -19 | 19 |
| 6 | 440 | 120 | 60 | 500 | 476 | 6 | -18 | 18 |
| 7 | 440 | 120 | 60 | 500 | 476 | 7 | -17 | 17 |
| 8 | 440 | 120 | 60 | 500 | 476 | 8 | -16 | 16 |
| 9 | 440 | 120 | 60 | 500 | 476 | 9 | -15 | 15 |
| 10 | 440 | 120 | 60 | 500 | 476 | 10 | -14 | 14 |
| 11 | 440 | 120 | 60 | 500 | 476 | 11 | -13 | 13 |
| 12 | 440 | 120 | 60 | 500 | 476 | 12 | -12 | 12 |
| 13 | 440 | 120 | 60 | 500 | 476 | 13 | -11 | 11 |
| 14 | 440 | 120 | 60 | 500 | 476 | 14 | -10 | 10 |
| 15 | 440 | 120 | 60 | 500 | 476 | 15 | -9 | 9 |
| 16 | 440 | 120 | 60 | 500 | 476 | 16 | -8 | 8 |
| 17 | 440 | 120 | 60 | 500 | 476 | 17 | -7 | 7 |
| 18 | 440 | 120 | 60 | 500 | 476 | 18 | -6 | 6 |
| 19 | 440 | 120 | 60 | 500 | 476 | 19 | -5 | 5 |
| 20 | 440 | 120 | 60 | 500 | 476 | 20 | -4 | 4 |
| 21 | 440 | 120 | 60 | 500 | 476 | 21 | -3 | 3 |
| 22 | 440 | 120 | 60 | 500 | 476 | 22 | -2 | 2 |
| 23 | 440 | 120 | 60 | 500 | 476 | 23 | -1 | 1 |
| 24 | 440 | 120 | 60 | 500 | 476 | 24 | 0 | 0 |


### Worked answer

Add twelve to the observed 476 to recover 488 at the snapshot. Twelve pieces remain unexplained against five hundred. A verified later pick of 24 would restore five hundred. Check that the pick occurred after the snapshot and that no later receipt also affected the shelf before using this reconciliation.
