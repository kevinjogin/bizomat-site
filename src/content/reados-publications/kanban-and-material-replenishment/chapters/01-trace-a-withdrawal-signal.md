---
book: kanban-and-material-replenishment
chapterSlug: trace-a-withdrawal-signal
order: 1
title: "Trace a withdrawal signal"
description: "Reconstruct line side stock from actual use and receipts and find a shortage inside a positive shift balance."
draft: false
---

An assembly bench has stopped for clips. The storekeeper opens the ERP and shows Amir several thousand pieces on hand. The clips sit less than a minute away on foot. By the time a usable container reaches the bench, the team has missed twelve assemblies.

This is an illustration. Each assembly uses one clip. The line normally consumes 120 clips per operating hour, or two per minute. Amir wants to find out how a store with plenty of material can still leave the person assembling the product with nothing to pick up.

## Follow one request all the way back

Ask the person using the clips to point out the last moment at which a refill could have been requested. Record when the actual request was made, when the store saw it, when the correct container became available and when it reached the point of use. A dispatch scan can precede usable receipt by several minutes.

On a push schedule the store might deliver the planned shift quantity before seeing any consumption. On this pull trial the bench signals actual withdrawal. A signal identifies an item, an agreed quantity and the place to which replacement belongs. It also gives the store a clear record of work still outstanding.

## Read the interval before the receipt

At the start of a short observation sixty clips are available. The next container arrives 36 minutes later. Demand over that interval is 72. The sixty clips last thirty minutes and twelve pieces of demand cannot be served. The new container holds sixty pieces. Immediately after receipt the bench again appears to have sixty available.

The worksheets assume missed consumption represents foregone output during the interruption. It is recorded separately and never subtracted from the incoming container. If the team works through a waiting queue after restart, record that recovery in another interval with its actual rate.

## Decide what to measure tomorrow

Amir marks each delivery with the quantity available immediately before receipt and the duration of any uncovered interval. He also records whether the correct part and revision arrived. A timely box of the wrong clips cannot provide cover.

Try the exercise with a different product mix. If the line consumes a group of clips at the start of a batch, a steady average can predict stock lasting longer than it actually does. List each withdrawal against time and compare the cumulative total with usable supply at that instant. The first point at which demand exceeds supply is where the investigation belongs.

```figure
type: layers
title: From starting pieces to receipt timing
caption: Reconstruct line side stock from actual use and receipts and find a shortage inside a positive shift balance.
- Record | Starting pieces
- Calculate | Consumption
- Check | Receipt timing
```

```figure
type: svg
title: Receipt minute
caption: Unserved pieces against minute in the receipt minute worksheet. Lines connect simulated observations.
alt: The plotted values range from 0.00000 to 24.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Unserved pieces</text>
<text class="txs" x="3" y="70">26.88</text>
<text class="txs" x="3" y="178">-2.88</text>
<text class="txs" x="82" y="193">18.0</text>
<text class="txs" x="388" y="193">42.0</text>
<text class="txs" x="172" y="220">Minute</text>
<path class="la" d="M90.00 164.55 L104.58 164.55 L119.17 164.55 L133.75 164.55 L148.33 164.55 L162.92 164.55 L177.50 164.55 L192.08 164.55 L206.67 164.55 L221.25 164.55 L235.83 164.55 L250.42 164.55 L265.00 164.55 L279.58 157.29 L294.17 150.03 L308.75 142.77 L323.33 135.52 L337.92 128.26 L352.50 121.00 L367.08 113.74 L381.67 106.48 L396.25 99.23 L410.83 91.97 L425.42 84.71 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="104.58" cy="164.55" r="3"/>
<circle class="bxa" cx="119.17" cy="164.55" r="3"/>
<circle class="bxa" cx="133.75" cy="164.55" r="3"/>
<circle class="bxa" cx="148.33" cy="164.55" r="3"/>
<circle class="bxa" cx="162.92" cy="164.55" r="3"/>
<circle class="bxa" cx="177.50" cy="164.55" r="3"/>
<circle class="bxa" cx="192.08" cy="164.55" r="3"/>
<circle class="bxa" cx="206.67" cy="164.55" r="3"/>
<circle class="bxa" cx="221.25" cy="164.55" r="3"/>
<circle class="bxa" cx="235.83" cy="164.55" r="3"/>
<circle class="bxa" cx="250.42" cy="164.55" r="3"/>
<circle class="bxa" cx="265.00" cy="164.55" r="3"/>
<circle class="bxa" cx="279.58" cy="157.29" r="3"/>
<circle class="bxa" cx="294.17" cy="150.03" r="3"/>
<circle class="bxa" cx="308.75" cy="142.77" r="3"/>
<circle class="bxa" cx="323.33" cy="135.52" r="3"/>
<circle class="bxa" cx="337.92" cy="128.26" r="3"/>
<circle class="bxa" cx="352.50" cy="121.00" r="3"/>
<circle class="bxa" cx="367.08" cy="113.74" r="3"/>
<circle class="bxa" cx="381.67" cy="106.48" r="3"/>
<circle class="bxa" cx="396.25" cy="99.23" r="3"/>
<circle class="bxa" cx="410.83" cy="91.97" r="3"/>
<circle class="bxa" cx="425.42" cy="84.71" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Record A · Receipt minute

Find the last receipt minute that avoids a shortage. Compare the position at minute 36 with that boundary. Why does the stock immediately after receipt look identical in both rows?

| Minute | Start | Per min | Wait | Demand | Served | Unserved | Received | After |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 18 | 60 | 2 | 18 | 36 | 36 | 0 | 60 | 84 |
| 19 | 60 | 2 | 19 | 38 | 38 | 0 | 60 | 82 |
| 20 | 60 | 2 | 20 | 40 | 40 | 0 | 60 | 80 |
| 21 | 60 | 2 | 21 | 42 | 42 | 0 | 60 | 78 |
| 22 | 60 | 2 | 22 | 44 | 44 | 0 | 60 | 76 |
| 23 | 60 | 2 | 23 | 46 | 46 | 0 | 60 | 74 |
| 24 | 60 | 2 | 24 | 48 | 48 | 0 | 60 | 72 |
| 25 | 60 | 2 | 25 | 50 | 50 | 0 | 60 | 70 |
| 26 | 60 | 2 | 26 | 52 | 52 | 0 | 60 | 68 |
| 27 | 60 | 2 | 27 | 54 | 54 | 0 | 60 | 66 |
| 28 | 60 | 2 | 28 | 56 | 56 | 0 | 60 | 64 |
| 29 | 60 | 2 | 29 | 58 | 58 | 0 | 60 | 62 |
| 30 | 60 | 2 | 30 | 60 | 60 | 0 | 60 | 60 |
| 31 | 60 | 2 | 31 | 62 | 60 | 2 | 60 | 60 |
| 32 | 60 | 2 | 32 | 64 | 60 | 4 | 60 | 60 |
| 33 | 60 | 2 | 33 | 66 | 60 | 6 | 60 | 60 |
| 34 | 60 | 2 | 34 | 68 | 60 | 8 | 60 | 60 |
| 35 | 60 | 2 | 35 | 70 | 60 | 10 | 60 | 60 |
| 36 | 60 | 2 | 36 | 72 | 60 | 12 | 60 | 60 |
| 37 | 60 | 2 | 37 | 74 | 60 | 14 | 60 | 60 |
| 38 | 60 | 2 | 38 | 76 | 60 | 16 | 60 | 60 |
| 39 | 60 | 2 | 39 | 78 | 60 | 18 | 60 | 60 |
| 40 | 60 | 2 | 40 | 80 | 60 | 20 | 60 | 60 |
| 41 | 60 | 2 | 41 | 82 | 60 | 22 | 60 | 60 |
| 42 | 60 | 2 | 42 | 84 | 60 | 24 | 60 | 60 |


### Interpretation

Sixty pieces at two per minute last thirty minutes. At minute 36 the bench has missed six minutes of work or twelve pieces of demand. Both rows receive sixty pieces onto an empty bench. The balance after receipt cannot show the lost opportunity. Preserve the shortage interval separately when reviewing the shift.

## Record B · Starting stock

The visit remains at minute 36. Find the minimum starting quantity that prevents missed consumption and the quantity needed for an additional four minutes of cover. Which stock should count towards that allowance?

| Start | Start | Per min | Wait | Demand | Served | Unserved | Received | After |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 42 | 42 | 2 | 36 | 72 | 42 | 30 | 60 | 60 |
| 44 | 44 | 2 | 36 | 72 | 44 | 28 | 60 | 60 |
| 46 | 46 | 2 | 36 | 72 | 46 | 26 | 60 | 60 |
| 48 | 48 | 2 | 36 | 72 | 48 | 24 | 60 | 60 |
| 50 | 50 | 2 | 36 | 72 | 50 | 22 | 60 | 60 |
| 52 | 52 | 2 | 36 | 72 | 52 | 20 | 60 | 60 |
| 54 | 54 | 2 | 36 | 72 | 54 | 18 | 60 | 60 |
| 56 | 56 | 2 | 36 | 72 | 56 | 16 | 60 | 60 |
| 58 | 58 | 2 | 36 | 72 | 58 | 14 | 60 | 60 |
| 60 | 60 | 2 | 36 | 72 | 60 | 12 | 60 | 60 |
| 62 | 62 | 2 | 36 | 72 | 62 | 10 | 60 | 60 |
| 64 | 64 | 2 | 36 | 72 | 64 | 8 | 60 | 60 |
| 66 | 66 | 2 | 36 | 72 | 66 | 6 | 60 | 60 |
| 68 | 68 | 2 | 36 | 72 | 68 | 4 | 60 | 60 |
| 70 | 70 | 2 | 36 | 72 | 70 | 2 | 60 | 60 |
| 72 | 72 | 2 | 36 | 72 | 72 | 0 | 60 | 60 |
| 74 | 74 | 2 | 36 | 72 | 72 | 0 | 60 | 62 |
| 76 | 76 | 2 | 36 | 72 | 72 | 0 | 60 | 64 |
| 78 | 78 | 2 | 36 | 72 | 72 | 0 | 60 | 66 |
| 80 | 80 | 2 | 36 | 72 | 72 | 0 | 60 | 68 |
| 82 | 82 | 2 | 36 | 72 | 72 | 0 | 60 | 70 |
| 84 | 84 | 2 | 36 | 72 | 72 | 0 | 60 | 72 |
| 86 | 86 | 2 | 36 | 72 | 72 | 0 | 60 | 74 |
| 88 | 88 | 2 | 36 | 72 | 72 | 0 | 60 | 76 |
| 90 | 90 | 2 | 36 | 72 | 72 | 0 | 60 | 78 |


### Interpretation

Thirty six minutes require 72 pieces. Four further minutes need eight more, giving eighty pieces. Count only usable material assigned to the bench and available at the beginning of the interval. A container awaiting acceptance at the store cannot cover a bench interruption even if the ERP includes it in total stock.

## Exercise · Demand rate

At a fixed wait of 36 minutes and sixty starting pieces, what is the highest listed whole consumption rate with no shortage? Compare that with the exact sustainable rate for the interval.

| Rate | Start | Per min | Wait | Demand | Served | Unserved | Received | After |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 60 | 1 | 36 | 36 | 36 | 0 | 60 | 84 |
| 2 | 60 | 2 | 36 | 72 | 60 | 12 | 60 | 60 |
| 3 | 60 | 3 | 36 | 108 | 60 | 48 | 60 | 60 |
| 4 | 60 | 4 | 36 | 144 | 60 | 84 | 60 | 60 |
| 5 | 60 | 5 | 36 | 180 | 60 | 120 | 60 | 60 |
| 6 | 60 | 6 | 36 | 216 | 60 | 156 | 60 | 60 |
| 7 | 60 | 7 | 36 | 252 | 60 | 192 | 60 | 60 |
| 8 | 60 | 8 | 36 | 288 | 60 | 228 | 60 | 60 |
| 9 | 60 | 9 | 36 | 324 | 60 | 264 | 60 | 60 |
| 10 | 60 | 10 | 36 | 360 | 60 | 300 | 60 | 60 |
| 11 | 60 | 11 | 36 | 396 | 60 | 336 | 60 | 60 |
| 12 | 60 | 12 | 36 | 432 | 60 | 372 | 60 | 60 |
| 13 | 60 | 13 | 36 | 468 | 60 | 408 | 60 | 60 |
| 14 | 60 | 14 | 36 | 504 | 60 | 444 | 60 | 60 |
| 15 | 60 | 15 | 36 | 540 | 60 | 480 | 60 | 60 |
| 16 | 60 | 16 | 36 | 576 | 60 | 516 | 60 | 60 |
| 17 | 60 | 17 | 36 | 612 | 60 | 552 | 60 | 60 |
| 18 | 60 | 18 | 36 | 648 | 60 | 588 | 60 | 60 |
| 19 | 60 | 19 | 36 | 684 | 60 | 624 | 60 | 60 |
| 20 | 60 | 20 | 36 | 720 | 60 | 660 | 60 | 60 |
| 21 | 60 | 21 | 36 | 756 | 60 | 696 | 60 | 60 |
| 22 | 60 | 22 | 36 | 792 | 60 | 732 | 60 | 60 |
| 23 | 60 | 23 | 36 | 828 | 60 | 768 | 60 | 60 |
| 24 | 60 | 24 | 36 | 864 | 60 | 804 | 60 | 60 |
| 25 | 60 | 25 | 36 | 900 | 60 | 840 | 60 | 60 |


### Worked answer

One piece per minute fits and leaves 24 pieces before receipt. Two pieces require 72 and leave twelve unserved. The exact boundary is sixty divided by 36, about 1.667 pieces per minute. A whole rate table cannot show every boundary. Check the actual sequence of withdrawals where demand arrives in groups.
