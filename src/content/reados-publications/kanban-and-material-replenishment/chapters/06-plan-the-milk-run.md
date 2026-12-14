---
book: kanban-and-material-replenishment
chapterSlug: plan-the-milk-run
order: 6
title: "Plan the milk run"
description: "Compare the minimum delivery trips with service frequency and the circuits that one route can complete."
draft: false
---

The internal delivery route begins and ends at the store. It calls at each assembly bench once, collects empty containers and returns for the next load. The team calls it the milk run. Some trips leave with every position occupied. Others carry only a few containers because one bench still needs its scheduled visit.

The route must deliver 96 containers during 480 operating minutes. Eight outbound positions are available on each circuit. The longest permitted time between visits is thirty minutes. Amir measures a complete circuit at 24 minutes including preparation for the next departure.

## Calculate two minimums

Divide 96 by eight to find twelve trips on load alone. Twelve evenly spaced visits across a repeating 480 minute window would be forty minutes apart. That violates the thirty minute service requirement.

Divide 480 by thirty to obtain sixteen visits. The larger requirement governs. Sixteen trips provide 128 delivery positions, with six containers per trip on average. Each departure can be thirty minutes after the last. A 24 minute circuit leaves six minutes before the next departure.

## Test the busiest trip

Suppose the first round requires ten containers and the second requires two. The average is still six but the first round has only eight positions. Check which requests could be brought forward under the agreed stock limits or whether another authorised delivery is needed. The spare positions on the second trip cannot restore an earlier missed commitment.

Measure the complete cycle from one ready departure to the next. A return journey that ends at the store entrance omits unloading, paperwork and preparing the next circuit. Include any shared resource waits where they actually occur. Use approved usable positions after accounting for returns and local restrictions.

## Look across the shift boundary

The example assumes a repeating service. Sixteen departures can occur at minute zero, thirty and so on through 450, with the next departure at 480. Counting that last departure in both shifts would create a fictitious extra trip. At each bench check the actual interval between consecutive visits, including the handover to the next shift.

For a single operating period with no following route, establish initial stock and the last required receipt separately. Breaks can also create a longer interruption than the average interval suggests. Mark them on the timeline before accepting the result. A negative margin in the sheets means the required spacing is shorter than the measured circuit. It calls for a revised plan, never a demand to travel faster.

Test whether the delivery and service requirements fit a repeating route. See the [BIZOMAT guide](/tools/milk-run-planner/) for the inputs and use the [calculator](/tools/?tool=milk-run-planner) to check the applicable step.

Review the preceding method in [Supply several workstations](/reados/publications/kanban-and-material-replenishment/supply-several-workstations/).

```figure
type: layers
title: From shift demand to circuit time
caption: Compare the minimum delivery trips with service frequency and the circuits that one route can complete.
- Record | Shift demand
- Calculate | Service spacing
- Check | Circuit time
```

```figure
type: svg
title: Container demand
caption: Required circuits against bins in the container demand worksheet. Lines connect simulated observations.
alt: The plotted values range from 16.00000 to 22.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Required circuits</text>
<text class="txs" x="3" y="70">22.72</text>
<text class="txs" x="3" y="178">15.28</text>
<text class="txs" x="82" y="193">80.0</text>
<text class="txs" x="388" y="193">176.0</text>
<text class="txs" x="172" y="220">Bins</text>
<path class="la" d="M90.00 164.55 L104.58 164.55 L119.17 164.55 L133.75 164.55 L148.33 164.55 L162.92 164.55 L177.50 164.55 L192.08 164.55 L206.67 164.55 L221.25 164.55 L235.83 164.55 L250.42 164.55 L265.00 164.55 L279.58 150.03 L294.17 150.03 L308.75 135.52 L323.33 135.52 L337.92 121.00 L352.50 121.00 L367.08 106.48 L381.67 106.48 L396.25 91.97 L410.83 91.97 L425.42 77.45 L440.00 77.45"/>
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
<circle class="bxa" cx="279.58" cy="150.03" r="3"/>
<circle class="bxa" cx="294.17" cy="150.03" r="3"/>
<circle class="bxa" cx="308.75" cy="135.52" r="3"/>
<circle class="bxa" cx="323.33" cy="135.52" r="3"/>
<circle class="bxa" cx="337.92" cy="121.00" r="3"/>
<circle class="bxa" cx="352.50" cy="121.00" r="3"/>
<circle class="bxa" cx="367.08" cy="106.48" r="3"/>
<circle class="bxa" cx="381.67" cy="106.48" r="3"/>
<circle class="bxa" cx="396.25" cy="91.97" r="3"/>
<circle class="bxa" cx="410.83" cy="91.97" r="3"/>
<circle class="bxa" cx="425.42" cy="77.45" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Record A · Container demand

With eight positions and a thirty minute service interval, find the largest demand served by sixteen trips. Then find the largest listed demand that still fits a 24 minute circuit on one route.

| Bins | Bins | Interval | Duration | Load trips | Visit trips | Rounds | Spacing | Margin |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 80 | 80 | 30 | 24 | 10 | 16 | 16 | 30 | 6 |
| 84 | 84 | 30 | 24 | 11 | 16 | 16 | 30 | 6 |
| 88 | 88 | 30 | 24 | 11 | 16 | 16 | 30 | 6 |
| 92 | 92 | 30 | 24 | 12 | 16 | 16 | 30 | 6 |
| 96 | 96 | 30 | 24 | 12 | 16 | 16 | 30 | 6 |
| 100 | 100 | 30 | 24 | 13 | 16 | 16 | 30 | 6 |
| 104 | 104 | 30 | 24 | 13 | 16 | 16 | 30 | 6 |
| 108 | 108 | 30 | 24 | 14 | 16 | 16 | 30 | 6 |
| 112 | 112 | 30 | 24 | 14 | 16 | 16 | 30 | 6 |
| 116 | 116 | 30 | 24 | 15 | 16 | 16 | 30 | 6 |
| 120 | 120 | 30 | 24 | 15 | 16 | 16 | 30 | 6 |
| 124 | 124 | 30 | 24 | 16 | 16 | 16 | 30 | 6 |
| 128 | 128 | 30 | 24 | 16 | 16 | 16 | 30 | 6 |
| 132 | 132 | 30 | 24 | 17 | 16 | 17 | 28.2353 | 4.2353 |
| 136 | 136 | 30 | 24 | 17 | 16 | 17 | 28.2353 | 4.2353 |
| 140 | 140 | 30 | 24 | 18 | 16 | 18 | 26.6667 | 2.6667 |
| 144 | 144 | 30 | 24 | 18 | 16 | 18 | 26.6667 | 2.6667 |
| 148 | 148 | 30 | 24 | 19 | 16 | 19 | 25.2632 | 1.2632 |
| 152 | 152 | 30 | 24 | 19 | 16 | 19 | 25.2632 | 1.2632 |
| 156 | 156 | 30 | 24 | 20 | 16 | 20 | 24 | 0 |
| 160 | 160 | 30 | 24 | 20 | 16 | 20 | 24 | 0 |
| 164 | 164 | 30 | 24 | 21 | 16 | 21 | 22.8571 | -1.1429 |
| 168 | 168 | 30 | 24 | 21 | 16 | 21 | 22.8571 | -1.1429 |
| 172 | 172 | 30 | 24 | 22 | 16 | 22 | 21.8182 | -2.1818 |
| 176 | 176 | 30 | 24 | 22 | 16 | 22 | 21.8182 | -2.1818 |


### Interpretation

Sixteen trips supply 128 positions. At 132 a seventeenth trip is necessary. The shift allows twenty complete circuits of 24 minutes, supplying 160 positions. The next listed demand of 164 needs 21 rounds and leaves a negative time margin. This assumes the required containers are spread across the available trips.

## Record B · Service interval

Find the tightest service interval that one route can meet at 24 minutes per circuit. Then find the first listed interval where the load requirement alone determines the minimum number of rounds with no tie.

| Interval | Bins | Interval | Duration | Load trips | Visit trips | Rounds | Spacing | Margin |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 20 | 96 | 20 | 24 | 12 | 24 | 24 | 20 | -4 |
| 21 | 96 | 21 | 24 | 12 | 23 | 23 | 20.8696 | -3.1304 |
| 22 | 96 | 22 | 24 | 12 | 22 | 22 | 21.8182 | -2.1818 |
| 23 | 96 | 23 | 24 | 12 | 21 | 21 | 22.8571 | -1.1429 |
| 24 | 96 | 24 | 24 | 12 | 20 | 20 | 24 | 0 |
| 25 | 96 | 25 | 24 | 12 | 20 | 20 | 24 | 0 |
| 26 | 96 | 26 | 24 | 12 | 19 | 19 | 25.2632 | 1.2632 |
| 27 | 96 | 27 | 24 | 12 | 18 | 18 | 26.6667 | 2.6667 |
| 28 | 96 | 28 | 24 | 12 | 18 | 18 | 26.6667 | 2.6667 |
| 29 | 96 | 29 | 24 | 12 | 17 | 17 | 28.2353 | 4.2353 |
| 30 | 96 | 30 | 24 | 12 | 16 | 16 | 30 | 6 |
| 31 | 96 | 31 | 24 | 12 | 16 | 16 | 30 | 6 |
| 32 | 96 | 32 | 24 | 12 | 15 | 15 | 32 | 8 |
| 33 | 96 | 33 | 24 | 12 | 15 | 15 | 32 | 8 |
| 34 | 96 | 34 | 24 | 12 | 15 | 15 | 32 | 8 |
| 35 | 96 | 35 | 24 | 12 | 14 | 14 | 34.2857 | 10.2857 |
| 36 | 96 | 36 | 24 | 12 | 14 | 14 | 34.2857 | 10.2857 |
| 37 | 96 | 37 | 24 | 12 | 13 | 13 | 36.9231 | 12.9231 |
| 38 | 96 | 38 | 24 | 12 | 13 | 13 | 36.9231 | 12.9231 |
| 39 | 96 | 39 | 24 | 12 | 13 | 13 | 36.9231 | 12.9231 |
| 40 | 96 | 40 | 24 | 12 | 12 | 12 | 40 | 16 |
| 41 | 96 | 41 | 24 | 12 | 12 | 12 | 40 | 16 |
| 42 | 96 | 42 | 24 | 12 | 12 | 12 | 40 | 16 |
| 43 | 96 | 43 | 24 | 12 | 12 | 12 | 40 | 16 |
| 44 | 96 | 44 | 24 | 12 | 11 | 12 | 40 | 16 |


### Interpretation

At 24 minutes twenty rounds fit exactly. A shorter interval requires more than twenty visits. Twelve load trips are needed for 96 containers. At forty minutes both requirements equal twelve. At 41 through 43 the service count still rounds up to twelve. At 44 it falls to eleven and load alone determines the twelve rounds.

## Exercise · Round duration

Actual turnaround increases the circuit to 32 minutes. How many trips still fit, and can sufficient transport slots alone establish that the service promise is met?

| Duration | Bins | Interval | Duration | Load trips | Visit trips | Rounds | Spacing | Margin |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 16 | 96 | 30 | 16 | 12 | 16 | 16 | 30 | 14 |
| 17 | 96 | 30 | 17 | 12 | 16 | 16 | 30 | 13 |
| 18 | 96 | 30 | 18 | 12 | 16 | 16 | 30 | 12 |
| 19 | 96 | 30 | 19 | 12 | 16 | 16 | 30 | 11 |
| 20 | 96 | 30 | 20 | 12 | 16 | 16 | 30 | 10 |
| 21 | 96 | 30 | 21 | 12 | 16 | 16 | 30 | 9 |
| 22 | 96 | 30 | 22 | 12 | 16 | 16 | 30 | 8 |
| 23 | 96 | 30 | 23 | 12 | 16 | 16 | 30 | 7 |
| 24 | 96 | 30 | 24 | 12 | 16 | 16 | 30 | 6 |
| 25 | 96 | 30 | 25 | 12 | 16 | 16 | 30 | 5 |
| 26 | 96 | 30 | 26 | 12 | 16 | 16 | 30 | 4 |
| 27 | 96 | 30 | 27 | 12 | 16 | 16 | 30 | 3 |
| 28 | 96 | 30 | 28 | 12 | 16 | 16 | 30 | 2 |
| 29 | 96 | 30 | 29 | 12 | 16 | 16 | 30 | 1 |
| 30 | 96 | 30 | 30 | 12 | 16 | 16 | 30 | 0 |
| 31 | 96 | 30 | 31 | 12 | 16 | 16 | 30 | -1 |
| 32 | 96 | 30 | 32 | 12 | 16 | 16 | 30 | -2 |
| 33 | 96 | 30 | 33 | 12 | 16 | 16 | 30 | -3 |
| 34 | 96 | 30 | 34 | 12 | 16 | 16 | 30 | -4 |
| 35 | 96 | 30 | 35 | 12 | 16 | 16 | 30 | -5 |
| 36 | 96 | 30 | 36 | 12 | 16 | 16 | 30 | -6 |
| 37 | 96 | 30 | 37 | 12 | 16 | 16 | 30 | -7 |
| 38 | 96 | 30 | 38 | 12 | 16 | 16 | 30 | -8 |
| 39 | 96 | 30 | 39 | 12 | 16 | 16 | 30 | -9 |
| 40 | 96 | 30 | 40 | 12 | 16 | 16 | 30 | -10 |


### Worked answer

Fifteen complete rounds fit into 480 minutes. Their 120 outbound positions exceed the 96 containers required. The service promise needs sixteen rounds, so the plan still misses one visit. At the required thirty minute spacing the circuit overruns by two minutes each time. Review timing or resources before accepting the route.
