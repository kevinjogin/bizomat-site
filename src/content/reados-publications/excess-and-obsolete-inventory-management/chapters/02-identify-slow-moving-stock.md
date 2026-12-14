---
book: excess-and-obsolete-inventory-management
chapterSlug: identify-slow-moving-stock
order: 2
title: "Identify slow moving stock"
description: "Use verified issues and a defined review window to distinguish long supply from zero consumption."
draft: false
---

A carton can stay on one shelf for six months while other cartons of the same item move every day. An item can also arrive yesterday for a project cancelled this morning. To understand demand, follow the issues made to real users and connect each one to the item being reviewed.

## Choose the observation window

Use six complete months for this exercise. Pull production consumption and service issues for the relevant item, revision and site. Reverse genuine returns against their original issues. Set aside internal moves, count corrections and changes to storage locations. An item moved ten times between warehouses may still have no customer use.

For the two older lots in the opening case, suppose the AUD 30,000 family has more than nine months of supply at its recent use rate. The AUD 15,000 family has no verified consumption in the window. The team can now describe AUD 45,000 as slow or non moving under its review policy. The evidence came from the issue history in addition to the receipt ages.

## Test one smaller line

Take a separate shelf holding 180 pieces at AUD 25 each. Sixty pieces went into production in six months. Divide to get ten per month. At that pace the shelf represents eighteen months of cover. The local review limit of nine months corresponds to 90 pieces. Another 90 worth AUD 2,250 need a closer look.

When the measured use is zero, leave months of cover undefined. Ask whether the item protects an installed product, whether it was unavailable during the period or whether demand now appears under a new item code. A zero issue history alone cannot distinguish those explanations.

## Check for a misleading average

Draw six boxes for the six months. Put ten pieces in each. Draw another six boxes and put all sixty pieces in the first. Both histories have the same average. A planner would ask different questions about the second pattern, especially if the original customer project is complete.

In the records below, issues are measured in pieces. The target column shows the unrounded allowance based on the selected months of cover. Round a fractional target up to protect whole pieces before valuing the quantity above it. When no issues appear the sheet flags the full shelf for investigation. Keep a separate field for authorised protection so that the review team can see why a line is being retained.

Each variation holds the other assumptions constant. Verify any suggested action against future commitments before releasing stock.

Review the preceding method in [Read the ageing report](/reados/publications/excess-and-obsolete-inventory-management/read-the-ageing-report/).

```figure
type: layers
title: From issue history to cover test
caption: Use verified issues and a defined review window to distinguish long supply from zero consumption.
- Record | Issue history
- Calculate | Monthly use
- Check | Cover test
```

```figure
type: svg
title: No recorded use
caption: Excess value AUD against issues in the no recorded use worksheet. Lines connect simulated observations.
alt: The plotted values range from 0.00000 to 4500.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Excess value AUD</text>
<text class="txs" x="3" y="70">5040.00</text>
<text class="txs" x="3" y="178">-540.00</text>
<text class="txs" x="82" y="193">0.0</text>
<text class="txs" x="388" y="193">144.0</text>
<text class="txs" x="172" y="220">Issues</text>
<path class="la" d="M90.00 77.45 L104.58 81.81 L119.17 86.16 L133.75 90.52 L148.33 94.87 L162.92 99.23 L177.50 103.58 L192.08 107.94 L206.67 112.29 L221.25 116.65 L235.83 121.00 L250.42 125.35 L265.00 129.71 L279.58 134.06 L294.17 138.42 L308.75 142.77 L323.33 147.13 L337.92 151.48 L352.50 155.84 L367.08 160.19 L381.67 164.55 L396.25 164.55 L410.83 164.55 L425.42 164.55 L440.00 164.55"/>
<circle class="bxa" cx="90.00" cy="77.45" r="3"/>
<circle class="bxa" cx="104.58" cy="81.81" r="3"/>
<circle class="bxa" cx="119.17" cy="86.16" r="3"/>
<circle class="bxa" cx="133.75" cy="90.52" r="3"/>
<circle class="bxa" cx="148.33" cy="94.87" r="3"/>
<circle class="bxa" cx="162.92" cy="99.23" r="3"/>
<circle class="bxa" cx="177.50" cy="103.58" r="3"/>
<circle class="bxa" cx="192.08" cy="107.94" r="3"/>
<circle class="bxa" cx="206.67" cy="112.29" r="3"/>
<circle class="bxa" cx="221.25" cy="116.65" r="3"/>
<circle class="bxa" cx="235.83" cy="121.00" r="3"/>
<circle class="bxa" cx="250.42" cy="125.35" r="3"/>
<circle class="bxa" cx="265.00" cy="129.71" r="3"/>
<circle class="bxa" cx="279.58" cy="134.06" r="3"/>
<circle class="bxa" cx="294.17" cy="138.42" r="3"/>
<circle class="bxa" cx="308.75" cy="142.77" r="3"/>
<circle class="bxa" cx="323.33" cy="147.13" r="3"/>
<circle class="bxa" cx="337.92" cy="151.48" r="3"/>
<circle class="bxa" cx="352.50" cy="155.84" r="3"/>
<circle class="bxa" cx="367.08" cy="160.19" r="3"/>
<circle class="bxa" cx="381.67" cy="164.55" r="3"/>
<circle class="bxa" cx="396.25" cy="164.55" r="3"/>
<circle class="bxa" cx="410.83" cy="164.55" r="3"/>
<circle class="bxa" cx="425.42" cy="164.55" r="3"/>
<circle class="bxa" cx="440.00" cy="164.55" r="3"/>
```

## Record A · No recorded use

Compare the first two rows. How would you describe each to a buyer without inventing a number of months of cover for the first row?

| Trial | Issues | Months | On hand | Limit months | AUD each | Monthly use | Target units | Over target AUD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 0 | 6 | 180 | 9 | 25 | 0.0 | 0.0 | 4500 |
| 2 | 6 | 6 | 180 | 9 | 25 | 1.0 | 9.0 | 4275 |
| 3 | 12 | 6 | 180 | 9 | 25 | 2.0 | 18.0 | 4050 |
| 4 | 18 | 6 | 180 | 9 | 25 | 3.0 | 27.0 | 3825 |
| 5 | 24 | 6 | 180 | 9 | 25 | 4.0 | 36.0 | 3600 |
| 6 | 30 | 6 | 180 | 9 | 25 | 5.0 | 45.0 | 3375 |
| 7 | 36 | 6 | 180 | 9 | 25 | 6.0 | 54.0 | 3150 |
| 8 | 42 | 6 | 180 | 9 | 25 | 7.0 | 63.0 | 2925 |
| 9 | 48 | 6 | 180 | 9 | 25 | 8.0 | 72.0 | 2700 |
| 10 | 54 | 6 | 180 | 9 | 25 | 9.0 | 81.0 | 2475 |
| 11 | 60 | 6 | 180 | 9 | 25 | 10.0 | 90.0 | 2250 |
| 12 | 66 | 6 | 180 | 9 | 25 | 11.0 | 99.0 | 2025 |
| 13 | 72 | 6 | 180 | 9 | 25 | 12.0 | 108.0 | 1800 |
| 14 | 78 | 6 | 180 | 9 | 25 | 13.0 | 117.0 | 1575 |
| 15 | 84 | 6 | 180 | 9 | 25 | 14.0 | 126.0 | 1350 |
| 16 | 90 | 6 | 180 | 9 | 25 | 15.0 | 135.0 | 1125 |
| 17 | 96 | 6 | 180 | 9 | 25 | 16.0 | 144.0 | 900 |
| 18 | 102 | 6 | 180 | 9 | 25 | 17.0 | 153.0 | 675 |
| 19 | 108 | 6 | 180 | 9 | 25 | 18.0 | 162.0 | 450 |
| 20 | 114 | 6 | 180 | 9 | 25 | 19.0 | 171.0 | 225 |
| 21 | 120 | 6 | 180 | 9 | 25 | 20.0 | 180.0 | 0 |
| 22 | 126 | 6 | 180 | 9 | 25 | 21.0 | 189.0 | 0 |
| 23 | 132 | 6 | 180 | 9 | 25 | 22.0 | 198.0 | 0 |
| 24 | 138 | 6 | 180 | 9 | 25 | 23.0 | 207.0 | 0 |
| 25 | 144 | 6 | 180 | 9 | 25 | 24.0 | 216.0 | 0 |


### Interpretation

Trial 1 has no recorded consumption across six months. Verify the history and review all 180 units. Trial 2 records six issues in units, or one per month. It has 180 months of cover at that rate and 171 units above the nine month limit, valued at AUD 4,275.

## Record B · A longer review window

The same 60 units appear in both a three month and a six month extract. What happened to the planning estimate when the observer doubled the window?

| Trial | Issues | Months | On hand | Limit months | AUD each | Monthly use | Target units | Over target AUD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 60 | 1 | 180 | 9 | 25 | 60.0 | 540.0 | 0 |
| 2 | 60 | 2 | 180 | 9 | 25 | 30.0 | 270.0 | 0 |
| 3 | 60 | 3 | 180 | 9 | 25 | 20.0 | 180.0 | 0 |
| 4 | 60 | 4 | 180 | 9 | 25 | 15.0 | 135.0 | 1125 |
| 5 | 60 | 5 | 180 | 9 | 25 | 12.0 | 108.0 | 1800 |
| 6 | 60 | 6 | 180 | 9 | 25 | 10.0 | 90.0 | 2250 |
| 7 | 60 | 7 | 180 | 9 | 25 | 8.5714 | 77.1429 | 2550 |
| 8 | 60 | 8 | 180 | 9 | 25 | 7.5 | 67.5 | 2800 |
| 9 | 60 | 9 | 180 | 9 | 25 | 6.6667 | 60.0 | 3000 |
| 10 | 60 | 10 | 180 | 9 | 25 | 6.0 | 54.0 | 3150 |
| 11 | 60 | 11 | 180 | 9 | 25 | 5.4545 | 49.0909 | 3250 |
| 12 | 60 | 12 | 180 | 9 | 25 | 5.0 | 45.0 | 3375 |
| 13 | 60 | 13 | 180 | 9 | 25 | 4.6154 | 41.5385 | 3450 |
| 14 | 60 | 14 | 180 | 9 | 25 | 4.2857 | 38.5714 | 3525 |
| 15 | 60 | 15 | 180 | 9 | 25 | 4.0 | 36.0 | 3600 |
| 16 | 60 | 16 | 180 | 9 | 25 | 3.75 | 33.75 | 3650 |
| 17 | 60 | 17 | 180 | 9 | 25 | 3.5294 | 31.7647 | 3700 |
| 18 | 60 | 18 | 180 | 9 | 25 | 3.3333 | 30.0 | 3750 |
| 19 | 60 | 19 | 180 | 9 | 25 | 3.1579 | 28.4211 | 3775 |
| 20 | 60 | 20 | 180 | 9 | 25 | 3.0 | 27.0 | 3825 |
| 21 | 60 | 21 | 180 | 9 | 25 | 2.8571 | 25.7143 | 3850 |
| 22 | 60 | 22 | 180 | 9 | 25 | 2.7273 | 24.5455 | 3875 |
| 23 | 60 | 23 | 180 | 9 | 25 | 2.6087 | 23.4783 | 3900 |
| 24 | 60 | 24 | 180 | 9 | 25 | 2.5 | 22.5 | 3925 |
| 25 | 60 | 25 | 180 | 9 | 25 | 2.4 | 21.6 | 3950 |


### Interpretation

Trial 3 implies 20 units a month and a target of 180. Trial 6 implies ten units a month and a target of 90. The second view flags AUD 2,250. Inspect the timing of those issues because one project withdrawal can dominate either average.

## Exercise · An extra carton

At what displayed shelf quantity does value first exceed the target? What would a carton of ten beyond that point add?

| Trial | Issues | Months | On hand | Limit months | AUD each | Monthly use | Target units | Over target AUD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 60 | 6 | 60 | 9 | 25 | 10.0 | 90.0 | 0 |
| 2 | 60 | 6 | 70 | 9 | 25 | 10.0 | 90.0 | 0 |
| 3 | 60 | 6 | 80 | 9 | 25 | 10.0 | 90.0 | 0 |
| 4 | 60 | 6 | 90 | 9 | 25 | 10.0 | 90.0 | 0 |
| 5 | 60 | 6 | 100 | 9 | 25 | 10.0 | 90.0 | 250 |
| 6 | 60 | 6 | 110 | 9 | 25 | 10.0 | 90.0 | 500 |
| 7 | 60 | 6 | 120 | 9 | 25 | 10.0 | 90.0 | 750 |
| 8 | 60 | 6 | 130 | 9 | 25 | 10.0 | 90.0 | 1000 |
| 9 | 60 | 6 | 140 | 9 | 25 | 10.0 | 90.0 | 1250 |
| 10 | 60 | 6 | 150 | 9 | 25 | 10.0 | 90.0 | 1500 |
| 11 | 60 | 6 | 160 | 9 | 25 | 10.0 | 90.0 | 1750 |
| 12 | 60 | 6 | 170 | 9 | 25 | 10.0 | 90.0 | 2000 |
| 13 | 60 | 6 | 180 | 9 | 25 | 10.0 | 90.0 | 2250 |
| 14 | 60 | 6 | 190 | 9 | 25 | 10.0 | 90.0 | 2500 |
| 15 | 60 | 6 | 200 | 9 | 25 | 10.0 | 90.0 | 2750 |
| 16 | 60 | 6 | 210 | 9 | 25 | 10.0 | 90.0 | 3000 |
| 17 | 60 | 6 | 220 | 9 | 25 | 10.0 | 90.0 | 3250 |
| 18 | 60 | 6 | 230 | 9 | 25 | 10.0 | 90.0 | 3500 |
| 19 | 60 | 6 | 240 | 9 | 25 | 10.0 | 90.0 | 3750 |
| 20 | 60 | 6 | 250 | 9 | 25 | 10.0 | 90.0 | 4000 |
| 21 | 60 | 6 | 260 | 9 | 25 | 10.0 | 90.0 | 4250 |
| 22 | 60 | 6 | 270 | 9 | 25 | 10.0 | 90.0 | 4500 |
| 23 | 60 | 6 | 280 | 9 | 25 | 10.0 | 90.0 | 4750 |
| 24 | 60 | 6 | 290 | 9 | 25 | 10.0 | 90.0 | 5000 |
| 25 | 60 | 6 | 300 | 9 | 25 | 10.0 | 90.0 | 5250 |


### Worked answer

Nine months at ten per month protects 90. Trial 5 is the first above that quantity and flags ten units worth AUD 250. Trial 6 adds another ten, raising the flagged amount to AUD 500. Check service commitments before treating either carton as available for transfer.
