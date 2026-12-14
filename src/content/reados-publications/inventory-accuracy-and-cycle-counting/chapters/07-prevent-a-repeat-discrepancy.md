---
book: inventory-accuracy-and-cycle-counting
chapterSlug: prevent-a-repeat-discrepancy
order: 7
title: "Prevent a repeat discrepancy"
description: "Trace pack conversion errors and design a follow up check that tests the cause rather than the correction."
draft: false
---

A receiving clerk sees six packs on a supplier docket. The product label says twenty fittings per pack. The purchase screen still converts each pack to 24 pieces. If the clerk enters six, the ERP will record 144 pieces against a physical delivery of 120.

This is a separate investigation from the transfer between P14 and R08. Both examples create a difference of 24. One changes the location of existing stock. The other changes the quantity the system believes entered the building. A correction that works for one case could make the other worse.

## Trace the conversion in both directions

Read the purchase unit, the stock unit and the conversion in force on the receipt date. Compare a supplier label with the receipt transaction. Then convert the posted quantity back into purchase packs using the observed pack size. In the example 144 pieces would require 7.2 packs of twenty. Six observed packs cannot support that posting.

The worksheet records excess posted as ERP receipt less physical receipt. A positive entry describes a system overstatement. When the same error is viewed from a later physical count, the signed count variance is negative. Write the subtraction beside the heading when sending these figures to another department.

## Find the affected population

Obtain the first delivery carrying the revised label and the last delivery known to use the former conversion. Review any mixed stock between those dates. A supplier can ship old and new pack sizes on the same order. Count the groups separately before applying a conversion.

Search other sites using the same purchasing record. Check which transactions use a default and which capture actual pieces. Multiplying the latest discrepancy by every historic receipt would overstate the exposure if earlier packs really contained 24.

## Test the prevention measure

Ask the authorised owner to review the conversion and the way the system presents both units. For the next delivery select a known pack quantity, predict the expected stock increase and compare it with the accepted posting. Save the supplier label and transaction reference together.

Repeat the check after a change of supplier, pack revision or purchasing unit. Keep first count discrepancies separate from corrected balances so the next review can detect recurrence. A one time correction may restore the current record while leaving tomorrow’s receiving screen ready to repeat exactly the same mistake.

Review the preceding method in [Measure record accuracy](/reados/publications/inventory-accuracy-and-cycle-counting/measure-record-accuracy/).

```figure
type: layers
title: From pack label to repeat exposure
caption: Trace pack conversion errors and design a follow up check that tests the cause rather than the correction.
- Record | Pack label
- Calculate | Posted quantity
- Check | Repeat exposure
```

```figure
type: svg
title: Packs received
caption: Excess posted against packs in the packs received worksheet. Lines connect simulated observations.
alt: The plotted values range from 0.00000 to 96.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Excess posted</text>
<text class="txs" x="3" y="70">107.52</text>
<text class="txs" x="3" y="178">-11.52</text>
<text class="txs" x="82" y="193">0.0</text>
<text class="txs" x="388" y="193">24.0</text>
<text class="txs" x="172" y="220">Packs</text>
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

## Record A · Packs received

A delivery consists of six sealed packs. The label says twenty each but the ERP uses 24. How much surplus does the posting create in the system, and how would it appear at the next physical count?

| Packs | Packs | Actual | ERP pack | Physical | Posted | Per pack gap | Excess posted | Value AUD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 20 | 24 | 0 | 0 | 4 | 0 | 0 |
| 1 | 1 | 20 | 24 | 20 | 24 | 4 | 4 | 10 |
| 2 | 2 | 20 | 24 | 40 | 48 | 4 | 8 | 20 |
| 3 | 3 | 20 | 24 | 60 | 72 | 4 | 12 | 30 |
| 4 | 4 | 20 | 24 | 80 | 96 | 4 | 16 | 40 |
| 5 | 5 | 20 | 24 | 100 | 120 | 4 | 20 | 50 |
| 6 | 6 | 20 | 24 | 120 | 144 | 4 | 24 | 60 |
| 7 | 7 | 20 | 24 | 140 | 168 | 4 | 28 | 70 |
| 8 | 8 | 20 | 24 | 160 | 192 | 4 | 32 | 80 |
| 9 | 9 | 20 | 24 | 180 | 216 | 4 | 36 | 90 |
| 10 | 10 | 20 | 24 | 200 | 240 | 4 | 40 | 100 |
| 11 | 11 | 20 | 24 | 220 | 264 | 4 | 44 | 110 |
| 12 | 12 | 20 | 24 | 240 | 288 | 4 | 48 | 120 |
| 13 | 13 | 20 | 24 | 260 | 312 | 4 | 52 | 130 |
| 14 | 14 | 20 | 24 | 280 | 336 | 4 | 56 | 140 |
| 15 | 15 | 20 | 24 | 300 | 360 | 4 | 60 | 150 |
| 16 | 16 | 20 | 24 | 320 | 384 | 4 | 64 | 160 |
| 17 | 17 | 20 | 24 | 340 | 408 | 4 | 68 | 170 |
| 18 | 18 | 20 | 24 | 360 | 432 | 4 | 72 | 180 |
| 19 | 19 | 20 | 24 | 380 | 456 | 4 | 76 | 190 |
| 20 | 20 | 20 | 24 | 400 | 480 | 4 | 80 | 200 |
| 21 | 21 | 20 | 24 | 420 | 504 | 4 | 84 | 210 |
| 22 | 22 | 20 | 24 | 440 | 528 | 4 | 88 | 220 |
| 23 | 23 | 20 | 24 | 460 | 552 | 4 | 92 | 230 |
| 24 | 24 | 20 | 24 | 480 | 576 | 4 | 96 | 240 |


### Interpretation

The shelf receives 120 pieces and the ERP records 144. The system overstates the receipt by 24 pieces worth A$60. With all other movements correct the count would show a shortage of 24 against the system. The worksheet measures posting less physical, so its sign is opposite to the stock variance report.

## Record B · True pack size

The supplier changes to 28 pieces per pack without changing the printed product code. Keep six packs and the stored conversion of 24. Predict the direction of the next count difference.

| Actual | Packs | Actual | ERP pack | Physical | Posted | Per pack gap | Excess posted | Value AUD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 12 | 6 | 12 | 24 | 72 | 144 | 12 | 72 | 180 |
| 13 | 6 | 13 | 24 | 78 | 144 | 11 | 66 | 165 |
| 14 | 6 | 14 | 24 | 84 | 144 | 10 | 60 | 150 |
| 15 | 6 | 15 | 24 | 90 | 144 | 9 | 54 | 135 |
| 16 | 6 | 16 | 24 | 96 | 144 | 8 | 48 | 120 |
| 17 | 6 | 17 | 24 | 102 | 144 | 7 | 42 | 105 |
| 18 | 6 | 18 | 24 | 108 | 144 | 6 | 36 | 90 |
| 19 | 6 | 19 | 24 | 114 | 144 | 5 | 30 | 75 |
| 20 | 6 | 20 | 24 | 120 | 144 | 4 | 24 | 60 |
| 21 | 6 | 21 | 24 | 126 | 144 | 3 | 18 | 45 |
| 22 | 6 | 22 | 24 | 132 | 144 | 2 | 12 | 30 |
| 23 | 6 | 23 | 24 | 138 | 144 | 1 | 6 | 15 |
| 24 | 6 | 24 | 24 | 144 | 144 | 0 | 0 | 0 |
| 25 | 6 | 25 | 24 | 150 | 144 | -1 | -6 | -15 |
| 26 | 6 | 26 | 24 | 156 | 144 | -2 | -12 | -30 |
| 27 | 6 | 27 | 24 | 162 | 144 | -3 | -18 | -45 |
| 28 | 6 | 28 | 24 | 168 | 144 | -4 | -24 | -60 |
| 29 | 6 | 29 | 24 | 174 | 144 | -5 | -30 | -75 |
| 30 | 6 | 30 | 24 | 180 | 144 | -6 | -36 | -90 |
| 31 | 6 | 31 | 24 | 186 | 144 | -7 | -42 | -105 |
| 32 | 6 | 32 | 24 | 192 | 144 | -8 | -48 | -120 |
| 33 | 6 | 33 | 24 | 198 | 144 | -9 | -54 | -135 |
| 34 | 6 | 34 | 24 | 204 | 144 | -10 | -60 | -150 |
| 35 | 6 | 35 | 24 | 210 | 144 | -11 | -66 | -165 |
| 36 | 6 | 36 | 24 | 216 | 144 | -12 | -72 | -180 |


### Interpretation

Six packs physically contain 168 pieces while 144 are posted. Excess posted is negative 24 and the count would show positive 24. Verify the pack revision and affected receipt dates. A conversion that overstated an earlier shipment can understate a later one. A single blanket adjustment across both lots would conceal that history.

## Exercise · Stored conversion

At which stored conversion does the error disappear? If the system is then configured one piece too high, calculate the effect over six packs and over ten identical deliveries.

| ERP pack | Packs | Actual | ERP pack | Physical | Posted | Per pack gap | Excess posted | Value AUD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 12 | 6 | 20 | 12 | 120 | 72 | -8 | -48 | -120 |
| 13 | 6 | 20 | 13 | 120 | 78 | -7 | -42 | -105 |
| 14 | 6 | 20 | 14 | 120 | 84 | -6 | -36 | -90 |
| 15 | 6 | 20 | 15 | 120 | 90 | -5 | -30 | -75 |
| 16 | 6 | 20 | 16 | 120 | 96 | -4 | -24 | -60 |
| 17 | 6 | 20 | 17 | 120 | 102 | -3 | -18 | -45 |
| 18 | 6 | 20 | 18 | 120 | 108 | -2 | -12 | -30 |
| 19 | 6 | 20 | 19 | 120 | 114 | -1 | -6 | -15 |
| 20 | 6 | 20 | 20 | 120 | 120 | 0 | 0 | 0 |
| 21 | 6 | 20 | 21 | 120 | 126 | 1 | 6 | 15 |
| 22 | 6 | 20 | 22 | 120 | 132 | 2 | 12 | 30 |
| 23 | 6 | 20 | 23 | 120 | 138 | 3 | 18 | 45 |
| 24 | 6 | 20 | 24 | 120 | 144 | 4 | 24 | 60 |
| 25 | 6 | 20 | 25 | 120 | 150 | 5 | 30 | 75 |
| 26 | 6 | 20 | 26 | 120 | 156 | 6 | 36 | 90 |
| 27 | 6 | 20 | 27 | 120 | 162 | 7 | 42 | 105 |
| 28 | 6 | 20 | 28 | 120 | 168 | 8 | 48 | 120 |
| 29 | 6 | 20 | 29 | 120 | 174 | 9 | 54 | 135 |
| 30 | 6 | 20 | 30 | 120 | 180 | 10 | 60 | 150 |
| 31 | 6 | 20 | 31 | 120 | 186 | 11 | 66 | 165 |
| 32 | 6 | 20 | 32 | 120 | 192 | 12 | 72 | 180 |
| 33 | 6 | 20 | 33 | 120 | 198 | 13 | 78 | 195 |
| 34 | 6 | 20 | 34 | 120 | 204 | 14 | 84 | 210 |
| 35 | 6 | 20 | 35 | 120 | 210 | 15 | 90 | 225 |
| 36 | 6 | 20 | 36 | 120 | 216 | 16 | 96 | 240 |


### Worked answer

A conversion of twenty matches the physical pack. At 21 the posting exceeds physical receipt by six pieces per delivery. Ten such receipts add sixty excess pieces worth A$150 at the illustrated cost. Verify that the same pack definition applied to every delivery before extending the sample result across a month.
