---
book: kanban-and-material-replenishment
chapterSlug: investigate-a-missed-refill
order: 7
title: "Investigate a missed refill"
description: "Quantify the effect of a late signal and a missed collection on the next usable receipt."
draft: false
---

A refill request enters the system at minute eleven. The next container arrives at minute sixty. On the previous shift an apparently similar request entered at minute ten and the replacement arrived at thirty. The difference between the two signal times is one minute. The difference between the receipts is half an hour.

Amir checks the collection timetable. Requests accepted by minute ten travel on the first collection. The next opportunity is minute forty. Both journeys take twenty minutes after collection. The line between those two departures explains the sudden jump in lead time.

## Reconstruct the sequence

Take minute zero as the point at which the protected stock became available for consumption. The bench has a hundred pieces and uses two each minute. It can operate for fifty minutes. The signal delay is measured from this common starting point. It is already inside the elapsed time to receipt.

A request at eleven waits 29 minutes for collection. Twenty more minutes take it to sixty. Demand to that point is 120 pieces and the starting stock supplies one hundred. Twenty pieces of opportunity are lost. Adding the eleven minute delay again would count the first part of the interval twice.

## Check what the timestamp means

A system may record when a request was created, when it was accepted or when a picking list was printed. Ask which event controls the collection. A request saved at ten but received by the store at eleven may miss the first trip. Use the actual rule for equality at the cut off.

If the service operates only at stated collection times, do not interpolate between the two sides of a missed departure. The line on the chart connects sampled rows. It represents a jump at the collection boundary. A signal halfway between ten and eleven still misses the first trip under this rule.

## Compare interventions on the same clock

Moving the signal back to the first trip would restore receipt at thirty. Shortening the journey to fifteen minutes after the second pickup would still leave five minutes uncovered. Increasing opening stock to 120 pieces would cover the later receipt with nothing left at arrival.

The team can now investigate why the signal missed its slot. Check for delayed handover, a request held until several accumulate or an earlier collection than advertised. Measure another set of visits after the selected change. Amir retains both the actual pickup and the requested pickup so that a future review can distinguish a late instruction from a missed collection.

Review the preceding method in [Plan the milk run](/reados/publications/kanban-and-material-replenishment/plan-the-milk-run/).

```figure
type: layers
title: From signal delay to stock gap
caption: Quantify the effect of a late signal and a missed collection on the next usable receipt.
- Record | Signal delay
- Calculate | Collection slot
- Check | Stock gap
```

```figure
type: svg
title: Signal delay
caption: Receipt minute against signal in the signal delay worksheet. Lines connect simulated observations.
alt: The plotted values range from 30.00000 to 60.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Receipt minute</text>
<text class="txs" x="3" y="70">63.60</text>
<text class="txs" x="3" y="178">26.40</text>
<text class="txs" x="82" y="193">0.0</text>
<text class="txs" x="388" y="193">24.0</text>
<text class="txs" x="172" y="220">Signal</text>
<path class="la" d="M90.00 164.55 L104.58 164.55 L119.17 164.55 L133.75 164.55 L148.33 164.55 L162.92 164.55 L177.50 164.55 L192.08 164.55 L206.67 164.55 L221.25 164.55 L235.83 164.55 L250.42 77.45 L265.00 77.45 L279.58 77.45 L294.17 77.45 L308.75 77.45 L323.33 77.45 L337.92 77.45 L352.50 77.45 L367.08 77.45 L381.67 77.45 L396.25 77.45 L410.83 77.45 L425.42 77.45 L440.00 77.45"/>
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
<circle class="bxa" cx="250.42" cy="77.45" r="3"/>
<circle class="bxa" cx="265.00" cy="77.45" r="3"/>
<circle class="bxa" cx="279.58" cy="77.45" r="3"/>
<circle class="bxa" cx="294.17" cy="77.45" r="3"/>
<circle class="bxa" cx="308.75" cy="77.45" r="3"/>
<circle class="bxa" cx="323.33" cy="77.45" r="3"/>
<circle class="bxa" cx="337.92" cy="77.45" r="3"/>
<circle class="bxa" cx="352.50" cy="77.45" r="3"/>
<circle class="bxa" cx="367.08" cy="77.45" r="3"/>
<circle class="bxa" cx="381.67" cy="77.45" r="3"/>
<circle class="bxa" cx="396.25" cy="77.45" r="3"/>
<circle class="bxa" cx="410.83" cy="77.45" r="3"/>
<circle class="bxa" cx="425.42" cy="77.45" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Record A · Signal delay

Compare signals at minutes ten and eleven. How much later is the refill, and how much of that difference becomes lost production under the stated opening stock?

| Signal | Stock | Signal | Pickup | Travel | Cover | Receipt | Gap min | Lost units |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 100 | 0 | 10 | 20 | 50 | 30 | 0 | 0 |
| 1 | 100 | 1 | 10 | 20 | 50 | 30 | 0 | 0 |
| 2 | 100 | 2 | 10 | 20 | 50 | 30 | 0 | 0 |
| 3 | 100 | 3 | 10 | 20 | 50 | 30 | 0 | 0 |
| 4 | 100 | 4 | 10 | 20 | 50 | 30 | 0 | 0 |
| 5 | 100 | 5 | 10 | 20 | 50 | 30 | 0 | 0 |
| 6 | 100 | 6 | 10 | 20 | 50 | 30 | 0 | 0 |
| 7 | 100 | 7 | 10 | 20 | 50 | 30 | 0 | 0 |
| 8 | 100 | 8 | 10 | 20 | 50 | 30 | 0 | 0 |
| 9 | 100 | 9 | 10 | 20 | 50 | 30 | 0 | 0 |
| 10 | 100 | 10 | 10 | 20 | 50 | 30 | 0 | 0 |
| 11 | 100 | 11 | 40 | 20 | 50 | 60 | 10 | 20 |
| 12 | 100 | 12 | 40 | 20 | 50 | 60 | 10 | 20 |
| 13 | 100 | 13 | 40 | 20 | 50 | 60 | 10 | 20 |
| 14 | 100 | 14 | 40 | 20 | 50 | 60 | 10 | 20 |
| 15 | 100 | 15 | 40 | 20 | 50 | 60 | 10 | 20 |
| 16 | 100 | 16 | 40 | 20 | 50 | 60 | 10 | 20 |
| 17 | 100 | 17 | 40 | 20 | 50 | 60 | 10 | 20 |
| 18 | 100 | 18 | 40 | 20 | 50 | 60 | 10 | 20 |
| 19 | 100 | 19 | 40 | 20 | 50 | 60 | 10 | 20 |
| 20 | 100 | 20 | 40 | 20 | 50 | 60 | 10 | 20 |
| 21 | 100 | 21 | 40 | 20 | 50 | 60 | 10 | 20 |
| 22 | 100 | 22 | 40 | 20 | 50 | 60 | 10 | 20 |
| 23 | 100 | 23 | 40 | 20 | 50 | 60 | 10 | 20 |
| 24 | 100 | 24 | 40 | 20 | 50 | 60 | 10 | 20 |


### Interpretation

A signal accepted at ten catches that pickup and arrives at thirty. A signal at eleven waits until forty and arrives at sixty. The receipt moves thirty minutes. One hundred pieces cover fifty minutes so only the last ten minutes become a shortage, equivalent to twenty pieces. Confirm the actual acceptance rule at the collection boundary.

## Record B · Travel time

After missing the first collection, find the longest travel time that avoids any shortfall. What happens if travel takes fifteen minutes?

| Travel | Stock | Signal | Pickup | Travel | Cover | Receipt | Gap min | Lost units |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 10 | 100 | 11 | 40 | 10 | 50 | 50 | 0 | 0 |
| 11 | 100 | 11 | 40 | 11 | 50 | 51 | 1 | 2 |
| 12 | 100 | 11 | 40 | 12 | 50 | 52 | 2 | 4 |
| 13 | 100 | 11 | 40 | 13 | 50 | 53 | 3 | 6 |
| 14 | 100 | 11 | 40 | 14 | 50 | 54 | 4 | 8 |
| 15 | 100 | 11 | 40 | 15 | 50 | 55 | 5 | 10 |
| 16 | 100 | 11 | 40 | 16 | 50 | 56 | 6 | 12 |
| 17 | 100 | 11 | 40 | 17 | 50 | 57 | 7 | 14 |
| 18 | 100 | 11 | 40 | 18 | 50 | 58 | 8 | 16 |
| 19 | 100 | 11 | 40 | 19 | 50 | 59 | 9 | 18 |
| 20 | 100 | 11 | 40 | 20 | 50 | 60 | 10 | 20 |
| 21 | 100 | 11 | 40 | 21 | 50 | 61 | 11 | 22 |
| 22 | 100 | 11 | 40 | 22 | 50 | 62 | 12 | 24 |
| 23 | 100 | 11 | 40 | 23 | 50 | 63 | 13 | 26 |
| 24 | 100 | 11 | 40 | 24 | 50 | 64 | 14 | 28 |
| 25 | 100 | 11 | 40 | 25 | 50 | 65 | 15 | 30 |
| 26 | 100 | 11 | 40 | 26 | 50 | 66 | 16 | 32 |
| 27 | 100 | 11 | 40 | 27 | 50 | 67 | 17 | 34 |
| 28 | 100 | 11 | 40 | 28 | 50 | 68 | 18 | 36 |
| 29 | 100 | 11 | 40 | 29 | 50 | 69 | 19 | 38 |
| 30 | 100 | 11 | 40 | 30 | 50 | 70 | 20 | 40 |
| 31 | 100 | 11 | 40 | 31 | 50 | 71 | 21 | 42 |
| 32 | 100 | 11 | 40 | 32 | 50 | 72 | 22 | 44 |
| 33 | 100 | 11 | 40 | 33 | 50 | 73 | 23 | 46 |
| 34 | 100 | 11 | 40 | 34 | 50 | 74 | 24 | 48 |


### Interpretation

The second pickup occurs at forty and the stock lasts to fifty. Ten minutes of travel fit exactly. Fifteen minutes bring the receipt to 55, giving five uncovered minutes or ten pieces of demand. A small change to travel cannot recover all the time lost by missing the collection, but it can prevent some interruption.

## Exercise · Opening pieces

Determine the smallest starting stock that covers the delayed receipt at sixty. Compare it with the original hundred pieces. Is this evidence that every bench should carry more stock?

| Stock | Stock | Signal | Pickup | Travel | Cover | Receipt | Gap min | Lost units |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 80 | 80 | 11 | 40 | 20 | 40 | 60 | 20 | 40 |
| 84 | 84 | 11 | 40 | 20 | 42 | 60 | 18 | 36 |
| 88 | 88 | 11 | 40 | 20 | 44 | 60 | 16 | 32 |
| 92 | 92 | 11 | 40 | 20 | 46 | 60 | 14 | 28 |
| 96 | 96 | 11 | 40 | 20 | 48 | 60 | 12 | 24 |
| 100 | 100 | 11 | 40 | 20 | 50 | 60 | 10 | 20 |
| 104 | 104 | 11 | 40 | 20 | 52 | 60 | 8 | 16 |
| 108 | 108 | 11 | 40 | 20 | 54 | 60 | 6 | 12 |
| 112 | 112 | 11 | 40 | 20 | 56 | 60 | 4 | 8 |
| 116 | 116 | 11 | 40 | 20 | 58 | 60 | 2 | 4 |
| 120 | 120 | 11 | 40 | 20 | 60 | 60 | 0 | 0 |
| 124 | 124 | 11 | 40 | 20 | 62 | 60 | 0 | 0 |
| 128 | 128 | 11 | 40 | 20 | 64 | 60 | 0 | 0 |
| 132 | 132 | 11 | 40 | 20 | 66 | 60 | 0 | 0 |
| 136 | 136 | 11 | 40 | 20 | 68 | 60 | 0 | 0 |
| 140 | 140 | 11 | 40 | 20 | 70 | 60 | 0 | 0 |
| 144 | 144 | 11 | 40 | 20 | 72 | 60 | 0 | 0 |
| 148 | 148 | 11 | 40 | 20 | 74 | 60 | 0 | 0 |
| 152 | 152 | 11 | 40 | 20 | 76 | 60 | 0 | 0 |
| 156 | 156 | 11 | 40 | 20 | 78 | 60 | 0 | 0 |
| 160 | 160 | 11 | 40 | 20 | 80 | 60 | 0 | 0 |
| 164 | 164 | 11 | 40 | 20 | 82 | 60 | 0 | 0 |
| 168 | 168 | 11 | 40 | 20 | 84 | 60 | 0 | 0 |
| 172 | 172 | 11 | 40 | 20 | 86 | 60 | 0 | 0 |
| 176 | 176 | 11 | 40 | 20 | 88 | 60 | 0 | 0 |


### Worked answer

At two per minute the bench needs 120 pieces, twenty more than the original. This covers the simulated delay exactly. Before adding material investigate signal timing and the frequency of missed visits. A single delayed observation supports a contingency calculation. It does not establish a common reserve requirement for all benches.
