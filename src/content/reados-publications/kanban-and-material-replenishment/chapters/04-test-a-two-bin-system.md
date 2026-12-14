---
book: kanban-and-material-replenishment
chapterSlug: test-a-two-bin-system
order: 4
title: "Test a two bin system"
description: "Size one reserve bin for the full empty to refill interval and check both bins against the agreed reserve."
draft: false
---

At a second bench the operator empties one bin and turns to a full reserve bin. The empty bin triggers replenishment. The operator wants to know how much material the second bin should hold. Counting the contents of both bins at the start of the shift would give a misleading answer.

Only the reserve bin can supply the interval that begins with the empty signal. Amir measures 45 minutes from that signal to a usable replacement. This is a different replenishment arrangement from the opening signal in the previous chapters.

```figure
type: svg
title: Inside the second bin
caption: Illustrative piece counts. Each bar uses the same scale.
alt: Full bin 120, Expected use 90, Reserve 15, Pack rounding 15.
viewbox: 0 0 500 225
body:
<text class="txs" x="10" y="35">Full bin</text>
<path class="la" d="M180 31h235.00"/>
<text class="txs" x="430" y="35">120</text>
<text class="txs" x="10" y="85">Expected use</text>
<path class="la" d="M180 81h176.25"/>
<text class="txs" x="430" y="85">90</text>
<text class="txs" x="10" y="135">Reserve</text>
<path class="la" d="M180 131h29.38"/>
<text class="txs" x="430" y="135">15</text>
<text class="txs" x="10" y="185">Pack rounding</text>
<path class="la" d="M180 181h29.38"/>
<text class="txs" x="430" y="185">15</text>
```

## Protect the whole wait with one bin

Consumption remains two pieces per minute. The expected wait consumes ninety pieces. The team wants fifteen pieces remaining at the expected refill time. Add those fifteen to ninety for a protected quantity of 105.

The store issues complete packs of twenty. Five packs give one hundred, which covers the expected consumption but leaves only ten. Six packs provide 120 pieces. Specify six packs per bin for this trial. When both equal bins are full they contain 240 pieces altogether.

## Explain the thirty pieces left

At the expected receipt the working bin has thirty pieces left. Fifteen were deliberately requested as reserve. The other fifteen arose from pack rounding. If supply is delayed another ten minutes, the team uses twenty of those thirty and still has ten available. It has protected production but fallen below the requested reserve.

At the illustrated demand a full 120 piece bin gives sixty minutes of cover. That figure describes the time to exhaustion. The maximum elapsed time that preserves fifteen pieces is 52.5 minutes. Use the appropriate limit when setting a review trigger.

## Check the return to normal

After the replacement arrives the team continues using the partly consumed bin until it empties. Its empty signal then starts the next cycle with the replacement available as reserve. If staff begin drawing from both bins simultaneously, the next empty signal may find a partly used reserve. The original calculation no longer represents the observed method.

During a trial, record the quantity remaining in the second bin at every refill and whether it was full at the original signal. Check that the store can restore a full bin repeatedly at the required frequency. A large starting stock can conceal a replenishment service that gradually falls behind.

The exercises vary elapsed time, reserve and pack multiple independently. Each row assumes the new full bin quantity is physically acceptable under the site’s existing handling arrangements.

Round protected demand to whole packs in each reserve bin. See the [BIZOMAT guide](/tools/two-bin-replenishment/) for the inputs and use the [calculator](/tools/?tool=two-bin-replenishment) to check the applicable step.

Review the preceding method in [Choose a container quantity](/reados/publications/kanban-and-material-replenishment/choose-a-container-quantity/).

```figure
type: layers
title: From empty signal to full pair
caption: Size one reserve bin for the full empty to refill interval and check both bins against the agreed reserve.
- Record | Empty signal
- Calculate | Reserve pieces
- Check | Full pair
```

```figure
type: svg
title: Refill minutes
caption: Pieces per bin against minutes in the refill minutes worksheet. Lines connect simulated observations.
alt: The plotted values range from 100.00000 to 140.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Pieces per bin</text>
<text class="txs" x="3" y="70">144.80</text>
<text class="txs" x="3" y="178">95.20</text>
<text class="txs" x="82" y="193">33.0</text>
<text class="txs" x="388" y="193">57.0</text>
<text class="txs" x="172" y="220">Minutes</text>
<path class="la" d="M90.00 164.55 L104.58 164.55 L119.17 164.55 L133.75 164.55 L148.33 164.55 L162.92 164.55 L177.50 164.55 L192.08 164.55 L206.67 164.55 L221.25 164.55 L235.83 121.00 L250.42 121.00 L265.00 121.00 L279.58 121.00 L294.17 121.00 L308.75 121.00 L323.33 121.00 L337.92 121.00 L352.50 121.00 L367.08 121.00 L381.67 77.45 L396.25 77.45 L410.83 77.45 L425.42 77.45 L440.00 77.45"/>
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
<circle class="bxa" cx="235.83" cy="121.00" r="3"/>
<circle class="bxa" cx="250.42" cy="121.00" r="3"/>
<circle class="bxa" cx="265.00" cy="121.00" r="3"/>
<circle class="bxa" cx="279.58" cy="121.00" r="3"/>
<circle class="bxa" cx="294.17" cy="121.00" r="3"/>
<circle class="bxa" cx="308.75" cy="121.00" r="3"/>
<circle class="bxa" cx="323.33" cy="121.00" r="3"/>
<circle class="bxa" cx="337.92" cy="121.00" r="3"/>
<circle class="bxa" cx="352.50" cy="121.00" r="3"/>
<circle class="bxa" cx="367.08" cy="121.00" r="3"/>
<circle class="bxa" cx="381.67" cy="77.45" r="3"/>
<circle class="bxa" cx="396.25" cy="77.45" r="3"/>
<circle class="bxa" cx="410.83" cy="77.45" r="3"/>
<circle class="bxa" cx="425.42" cy="77.45" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Record A · Refill minutes

With fifteen reserve pieces, compare a refill at 42 minutes with one at 43. How much extra material does the later plan authorise across the two bins?

| Minutes | Use | Reserve | Pack | Need | Packs | One bin | Pair | Left on refill |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 33 | 66 | 15 | 20 | 81 | 5 | 100 | 200 | 34 |
| 34 | 68 | 15 | 20 | 83 | 5 | 100 | 200 | 32 |
| 35 | 70 | 15 | 20 | 85 | 5 | 100 | 200 | 30 |
| 36 | 72 | 15 | 20 | 87 | 5 | 100 | 200 | 28 |
| 37 | 74 | 15 | 20 | 89 | 5 | 100 | 200 | 26 |
| 38 | 76 | 15 | 20 | 91 | 5 | 100 | 200 | 24 |
| 39 | 78 | 15 | 20 | 93 | 5 | 100 | 200 | 22 |
| 40 | 80 | 15 | 20 | 95 | 5 | 100 | 200 | 20 |
| 41 | 82 | 15 | 20 | 97 | 5 | 100 | 200 | 18 |
| 42 | 84 | 15 | 20 | 99 | 5 | 100 | 200 | 16 |
| 43 | 86 | 15 | 20 | 101 | 6 | 120 | 240 | 34 |
| 44 | 88 | 15 | 20 | 103 | 6 | 120 | 240 | 32 |
| 45 | 90 | 15 | 20 | 105 | 6 | 120 | 240 | 30 |
| 46 | 92 | 15 | 20 | 107 | 6 | 120 | 240 | 28 |
| 47 | 94 | 15 | 20 | 109 | 6 | 120 | 240 | 26 |
| 48 | 96 | 15 | 20 | 111 | 6 | 120 | 240 | 24 |
| 49 | 98 | 15 | 20 | 113 | 6 | 120 | 240 | 22 |
| 50 | 100 | 15 | 20 | 115 | 6 | 120 | 240 | 20 |
| 51 | 102 | 15 | 20 | 117 | 6 | 120 | 240 | 18 |
| 52 | 104 | 15 | 20 | 119 | 6 | 120 | 240 | 16 |
| 53 | 106 | 15 | 20 | 121 | 7 | 140 | 280 | 34 |
| 54 | 108 | 15 | 20 | 123 | 7 | 140 | 280 | 32 |
| 55 | 110 | 15 | 20 | 125 | 7 | 140 | 280 | 30 |
| 56 | 112 | 15 | 20 | 127 | 7 | 140 | 280 | 28 |
| 57 | 114 | 15 | 20 | 129 | 7 | 140 | 280 | 26 |


### Interpretation

At 42 minutes demand is 84 and the protected quantity is 99. Five packs supply one hundred per bin. At 43 minutes the requirement rises to 101 and needs six packs. Each bin gains twenty pieces, so the pair increases by forty. The change is entirely due to crossing a pack boundary.

## Record B · Reserve choice

The current bin holds one hundred pieces. Find the greatest reserve it can retain after 45 minutes and the first reserve that requires a larger bin. Why is stock left unchanged over several rows?

| Reserve | Use | Reserve | Pack | Need | Packs | One bin | Pair | Left on refill |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 90 | 0 | 20 | 90 | 5 | 100 | 200 | 10 |
| 1 | 90 | 1 | 20 | 91 | 5 | 100 | 200 | 10 |
| 2 | 90 | 2 | 20 | 92 | 5 | 100 | 200 | 10 |
| 3 | 90 | 3 | 20 | 93 | 5 | 100 | 200 | 10 |
| 4 | 90 | 4 | 20 | 94 | 5 | 100 | 200 | 10 |
| 5 | 90 | 5 | 20 | 95 | 5 | 100 | 200 | 10 |
| 6 | 90 | 6 | 20 | 96 | 5 | 100 | 200 | 10 |
| 7 | 90 | 7 | 20 | 97 | 5 | 100 | 200 | 10 |
| 8 | 90 | 8 | 20 | 98 | 5 | 100 | 200 | 10 |
| 9 | 90 | 9 | 20 | 99 | 5 | 100 | 200 | 10 |
| 10 | 90 | 10 | 20 | 100 | 5 | 100 | 200 | 10 |
| 11 | 90 | 11 | 20 | 101 | 6 | 120 | 240 | 30 |
| 12 | 90 | 12 | 20 | 102 | 6 | 120 | 240 | 30 |
| 13 | 90 | 13 | 20 | 103 | 6 | 120 | 240 | 30 |
| 14 | 90 | 14 | 20 | 104 | 6 | 120 | 240 | 30 |
| 15 | 90 | 15 | 20 | 105 | 6 | 120 | 240 | 30 |
| 16 | 90 | 16 | 20 | 106 | 6 | 120 | 240 | 30 |
| 17 | 90 | 17 | 20 | 107 | 6 | 120 | 240 | 30 |
| 18 | 90 | 18 | 20 | 108 | 6 | 120 | 240 | 30 |
| 19 | 90 | 19 | 20 | 109 | 6 | 120 | 240 | 30 |
| 20 | 90 | 20 | 20 | 110 | 6 | 120 | 240 | 30 |
| 21 | 90 | 21 | 20 | 111 | 6 | 120 | 240 | 30 |
| 22 | 90 | 22 | 20 | 112 | 6 | 120 | 240 | 30 |
| 23 | 90 | 23 | 20 | 113 | 6 | 120 | 240 | 30 |
| 24 | 90 | 24 | 20 | 114 | 6 | 120 | 240 | 30 |


### Interpretation

Consumption takes ninety pieces. Ten remain in the current bin. A reserve request of eleven requires 101 pieces and therefore 120 after rounding. Every reserve from eleven through 24 on this sheet uses the same six packs. The quantity left after expected consumption is thirty throughout that range.

## Exercise · Pack multiple

Compare packs of fifteen and twenty for a protected need of 105. Calculate the additional cover provided by the larger pack size and the change in the full pair.

| Pack | Use | Reserve | Pack | Need | Packs | One bin | Pair | Left on refill |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 5 | 90 | 15 | 5 | 105 | 21 | 105 | 210 | 15 |
| 6 | 90 | 15 | 6 | 105 | 18 | 108 | 216 | 18 |
| 7 | 90 | 15 | 7 | 105 | 15 | 105 | 210 | 15 |
| 8 | 90 | 15 | 8 | 105 | 14 | 112 | 224 | 22 |
| 9 | 90 | 15 | 9 | 105 | 12 | 108 | 216 | 18 |
| 10 | 90 | 15 | 10 | 105 | 11 | 110 | 220 | 20 |
| 11 | 90 | 15 | 11 | 105 | 10 | 110 | 220 | 20 |
| 12 | 90 | 15 | 12 | 105 | 9 | 108 | 216 | 18 |
| 13 | 90 | 15 | 13 | 105 | 9 | 117 | 234 | 27 |
| 14 | 90 | 15 | 14 | 105 | 8 | 112 | 224 | 22 |
| 15 | 90 | 15 | 15 | 105 | 7 | 105 | 210 | 15 |
| 16 | 90 | 15 | 16 | 105 | 7 | 112 | 224 | 22 |
| 17 | 90 | 15 | 17 | 105 | 7 | 119 | 238 | 29 |
| 18 | 90 | 15 | 18 | 105 | 6 | 108 | 216 | 18 |
| 19 | 90 | 15 | 19 | 105 | 6 | 114 | 228 | 24 |
| 20 | 90 | 15 | 20 | 105 | 6 | 120 | 240 | 30 |
| 21 | 90 | 15 | 21 | 105 | 5 | 105 | 210 | 15 |
| 22 | 90 | 15 | 22 | 105 | 5 | 110 | 220 | 20 |
| 23 | 90 | 15 | 23 | 105 | 5 | 115 | 230 | 25 |
| 24 | 90 | 15 | 24 | 105 | 5 | 120 | 240 | 30 |
| 25 | 90 | 15 | 25 | 105 | 5 | 125 | 250 | 35 |
| 26 | 90 | 15 | 26 | 105 | 5 | 130 | 260 | 40 |
| 27 | 90 | 15 | 27 | 105 | 4 | 108 | 216 | 18 |
| 28 | 90 | 15 | 28 | 105 | 4 | 112 | 224 | 22 |
| 29 | 90 | 15 | 29 | 105 | 4 | 116 | 232 | 26 |


### Worked answer

Seven packs of fifteen supply exactly 105 pieces. Six packs of twenty supply 120. Fifteen extra pieces give seven and a half minutes of consumption at two per minute. The full pair grows from 210 to 240. Keep the agreed reserve separate from the extra stock created by rounding.
