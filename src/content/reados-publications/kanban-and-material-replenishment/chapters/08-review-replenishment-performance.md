---
book: kanban-and-material-replenishment
chapterSlug: review-replenishment-performance
order: 8
title: "Review replenishment performance"
description: "Relate service reliability to actual interruption minutes and choose a focused improvement trial."
draft: false
---

The route meets 152 of 160 appointments. Management sees 95 percent on time. Assembly reports 24 minutes of lost production. The storekeeper points out that several late visits caused no interruption last month. All three observations can be true.

Amir places an arrival time beside each promised visit and records how much usable material remained at the scheduled time. This lets him distinguish a late visit from a late visit that exhausted a bench. Both matter, but they lead to different decisions.

## Calculate two measures from the same visits

In the illustration eight visits arrive nine minutes late. Each affected bench had six minutes of material remaining when the visit was due. The uncovered interval is therefore three minutes on each occasion. Eight separate interruptions consume 24 minutes and represent 48 pieces of missed consumption at two per minute.

The on time rate uses the 152 punctual visits divided by all 160 due. The interruption calculation uses the time beyond available cover on each late visit. A delivery one minute late counts against punctuality even if the bench has an hour of material. It contributes no interruption in that case.

## Avoid multiplying the wrong average

Suppose one visit is twelve minutes late and another is punctual. Both benches have six minutes of cover. The average delay is six minutes. Subtracting six from that average suggests no loss. In reality the first bench loses six minutes and the other loses none. Calculate each positive uncovered interval before summing.

The worksheets deliberately give every late visit the same delay and cover within a row. This makes multiplication valid for those rows. In a working register retain the actual distribution. Where several interruptions overlap on the same production line, combine overlapping time intervals before reporting elapsed line downtime.

## Put one decision on the monthly page

The supervisor could trial an earlier signal or change the available cover. Give the trial an owner, a start date and a group of comparable routes. Track the visit count, missed appointments, lost minutes, average stock and any extra trips. An improvement that depends on unrecorded express deliveries will be difficult to repeat.

Amir chooses to review requests received just after collection. At the next review he will compare the number missing that departure and the actual interruption minutes on those visits. He keeps the scheduled time unchanged through the trial. Revising the promise after the vehicle arrives would improve the score without changing a single delivery.

Review the preceding method in [Investigate a missed refill](/reados/publications/kanban-and-material-replenishment/investigate-a-missed-refill/).

```figure
type: layers
title: From due visits to lost minutes
caption: Relate service reliability to actual interruption minutes and choose a focused improvement trial.
- Record | Due visits
- Calculate | Late arrivals
- Check | Lost minutes
```

```figure
type: svg
title: Late visits
caption: On time (%) against late in the late visits worksheet. Lines connect simulated observations.
alt: The plotted values range from 85.00000 to 100.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">On time (%)</text>
<text class="txs" x="3" y="70">101.80</text>
<text class="txs" x="3" y="178">83.20</text>
<text class="txs" x="82" y="193">0.0</text>
<text class="txs" x="388" y="193">24.0</text>
<text class="txs" x="172" y="220">Late</text>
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

## Record A · Late visits

Find the last late count that meets a 95 percent on time target and calculate total interruption minutes there. What happens to service and output opportunity with one further late visit?

| Late | Due | Late | Delay | Cover | On time | On time % | Lost min | Lost units |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 160 | 0 | 9 | 6 | 160 | 100 | 0 | 0 |
| 1 | 160 | 1 | 9 | 6 | 159 | 99.375 | 3 | 6 |
| 2 | 160 | 2 | 9 | 6 | 158 | 98.75 | 6 | 12 |
| 3 | 160 | 3 | 9 | 6 | 157 | 98.125 | 9 | 18 |
| 4 | 160 | 4 | 9 | 6 | 156 | 97.5 | 12 | 24 |
| 5 | 160 | 5 | 9 | 6 | 155 | 96.875 | 15 | 30 |
| 6 | 160 | 6 | 9 | 6 | 154 | 96.25 | 18 | 36 |
| 7 | 160 | 7 | 9 | 6 | 153 | 95.625 | 21 | 42 |
| 8 | 160 | 8 | 9 | 6 | 152 | 95 | 24 | 48 |
| 9 | 160 | 9 | 9 | 6 | 151 | 94.375 | 27 | 54 |
| 10 | 160 | 10 | 9 | 6 | 150 | 93.75 | 30 | 60 |
| 11 | 160 | 11 | 9 | 6 | 149 | 93.125 | 33 | 66 |
| 12 | 160 | 12 | 9 | 6 | 148 | 92.5 | 36 | 72 |
| 13 | 160 | 13 | 9 | 6 | 147 | 91.875 | 39 | 78 |
| 14 | 160 | 14 | 9 | 6 | 146 | 91.25 | 42 | 84 |
| 15 | 160 | 15 | 9 | 6 | 145 | 90.625 | 45 | 90 |
| 16 | 160 | 16 | 9 | 6 | 144 | 90 | 48 | 96 |
| 17 | 160 | 17 | 9 | 6 | 143 | 89.375 | 51 | 102 |
| 18 | 160 | 18 | 9 | 6 | 142 | 88.75 | 54 | 108 |
| 19 | 160 | 19 | 9 | 6 | 141 | 88.125 | 57 | 114 |
| 20 | 160 | 20 | 9 | 6 | 140 | 87.5 | 60 | 120 |
| 21 | 160 | 21 | 9 | 6 | 139 | 86.875 | 63 | 126 |
| 22 | 160 | 22 | 9 | 6 | 138 | 86.25 | 66 | 132 |
| 23 | 160 | 23 | 9 | 6 | 137 | 85.625 | 69 | 138 |
| 24 | 160 | 24 | 9 | 6 | 136 | 85 | 72 | 144 |


### Interpretation

Eight late visits leave 152 on time from 160, exactly 95 percent. Each consumes three uncovered minutes so 24 minutes are lost. A ninth leaves 151 on time or 94.375 percent. Total interruption rises to 27 minutes, equivalent to 54 pieces rather than 48 at the stated rate.

## Record B · Arrival delay

Hold eight late visits and six minutes of cover. Find the longest delay that leaves production uninterrupted and the effect of a delay of twelve minutes on the service percentage.

| Delay | Due | Late | Delay | Cover | On time | On time % | Lost min | Lost units |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 160 | 8 | 0 | 6 | 152 | 95 | 0 | 0 |
| 1 | 160 | 8 | 1 | 6 | 152 | 95 | 0 | 0 |
| 2 | 160 | 8 | 2 | 6 | 152 | 95 | 0 | 0 |
| 3 | 160 | 8 | 3 | 6 | 152 | 95 | 0 | 0 |
| 4 | 160 | 8 | 4 | 6 | 152 | 95 | 0 | 0 |
| 5 | 160 | 8 | 5 | 6 | 152 | 95 | 0 | 0 |
| 6 | 160 | 8 | 6 | 6 | 152 | 95 | 0 | 0 |
| 7 | 160 | 8 | 7 | 6 | 152 | 95 | 8 | 16 |
| 8 | 160 | 8 | 8 | 6 | 152 | 95 | 16 | 32 |
| 9 | 160 | 8 | 9 | 6 | 152 | 95 | 24 | 48 |
| 10 | 160 | 8 | 10 | 6 | 152 | 95 | 32 | 64 |
| 11 | 160 | 8 | 11 | 6 | 152 | 95 | 40 | 80 |
| 12 | 160 | 8 | 12 | 6 | 152 | 95 | 48 | 96 |
| 13 | 160 | 8 | 13 | 6 | 152 | 95 | 56 | 112 |
| 14 | 160 | 8 | 14 | 6 | 152 | 95 | 64 | 128 |
| 15 | 160 | 8 | 15 | 6 | 152 | 95 | 72 | 144 |
| 16 | 160 | 8 | 16 | 6 | 152 | 95 | 80 | 160 |
| 17 | 160 | 8 | 17 | 6 | 152 | 95 | 88 | 176 |
| 18 | 160 | 8 | 18 | 6 | 152 | 95 | 96 | 192 |
| 19 | 160 | 8 | 19 | 6 | 152 | 95 | 104 | 208 |
| 20 | 160 | 8 | 20 | 6 | 152 | 95 | 112 | 224 |
| 21 | 160 | 8 | 21 | 6 | 152 | 95 | 120 | 240 |
| 22 | 160 | 8 | 22 | 6 | 152 | 95 | 128 | 256 |
| 23 | 160 | 8 | 23 | 6 | 152 | 95 | 136 | 272 |
| 24 | 160 | 8 | 24 | 6 | 152 | 95 | 144 | 288 |


### Interpretation

A delay of six minutes consumes all the cushion and leaves no interruption. A twelve minute delay leaves six minutes uncovered per late visit. Eight visits lose 48 minutes or 96 pieces of opportunity. The on time percentage stays at 95 because the same eight visits still missed their appointments.

## Exercise · Stock cushion

A proposed change increases the cushion from six to eight minutes. Calculate the reduction in missed consumption and the smallest further change that would eliminate the remaining loss under these observations.

| Cover | Due | Late | Delay | Cover | On time | On time % | Lost min | Lost units |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 160 | 8 | 9 | 0 | 152 | 95 | 72 | 144 |
| 1 | 160 | 8 | 9 | 1 | 152 | 95 | 64 | 128 |
| 2 | 160 | 8 | 9 | 2 | 152 | 95 | 56 | 112 |
| 3 | 160 | 8 | 9 | 3 | 152 | 95 | 48 | 96 |
| 4 | 160 | 8 | 9 | 4 | 152 | 95 | 40 | 80 |
| 5 | 160 | 8 | 9 | 5 | 152 | 95 | 32 | 64 |
| 6 | 160 | 8 | 9 | 6 | 152 | 95 | 24 | 48 |
| 7 | 160 | 8 | 9 | 7 | 152 | 95 | 16 | 32 |
| 8 | 160 | 8 | 9 | 8 | 152 | 95 | 8 | 16 |
| 9 | 160 | 8 | 9 | 9 | 152 | 95 | 0 | 0 |
| 10 | 160 | 8 | 9 | 10 | 152 | 95 | 0 | 0 |
| 11 | 160 | 8 | 9 | 11 | 152 | 95 | 0 | 0 |
| 12 | 160 | 8 | 9 | 12 | 152 | 95 | 0 | 0 |
| 13 | 160 | 8 | 9 | 13 | 152 | 95 | 0 | 0 |
| 14 | 160 | 8 | 9 | 14 | 152 | 95 | 0 | 0 |
| 15 | 160 | 8 | 9 | 15 | 152 | 95 | 0 | 0 |
| 16 | 160 | 8 | 9 | 16 | 152 | 95 | 0 | 0 |
| 17 | 160 | 8 | 9 | 17 | 152 | 95 | 0 | 0 |
| 18 | 160 | 8 | 9 | 18 | 152 | 95 | 0 | 0 |
| 19 | 160 | 8 | 9 | 19 | 152 | 95 | 0 | 0 |
| 20 | 160 | 8 | 9 | 20 | 152 | 95 | 0 | 0 |
| 21 | 160 | 8 | 9 | 21 | 152 | 95 | 0 | 0 |
| 22 | 160 | 8 | 9 | 22 | 152 | 95 | 0 | 0 |
| 23 | 160 | 8 | 9 | 23 | 152 | 95 | 0 | 0 |
| 24 | 160 | 8 | 9 | 24 | 152 | 95 | 0 | 0 |


### Worked answer

Eight minutes of cover leave one minute uncovered on each of eight visits. Lost opportunity falls from 48 pieces to sixteen, a reduction of 32. One more minute of cover or one minute less delay would remove the residual loss. Compare the cost and reliability of both changes before extending a trial.
