---
book: the-hidden-factory
chapterSlug: expose-the-displaced-order
order: 5
title: "Expose the displaced order"
description: "Find when repeat work forces new orders into a later shift and distinguish available cycles from usable output."
draft: false
---

An order for eight hundred new kits is due this week. Ash tells planning that correction work consumes the equivalent of 480 normal cycles. A sales coordinator immediately asks which customers should be told their orders will be short by 480 kits. Nina asks for a copy of the loading sheet before anyone picks up the phone.

Without returns the station could take twelve hundred normal cycles in the forty hours available. Four hundred of those cycles would have no order waiting for them. Some of the correction work can occupy that spare time. The question for customers is how much of the return load reaches into time already promised.

## Set up two versions of the week

Keep the same station, ordinary cycle, available hours and due orders in both versions. First calculate what could be completed without return work. Limit the result to the quantity requested. In this example the station could complete all eight hundred ordinary cycles with eight hundred minutes to spare.

Now allocate the 960 minutes of return work. Subtract from 2,400 available minutes to leave 1,440. Two minutes per normal cycle gives 720 complete cycles. The difference between the two feasible outputs is eighty. This is the portion of new work displaced by returns under the stated priorities.

## Separate an existing shortage

Suppose demand rises to thirteen hundred. The station would already be short by one hundred even if all return work disappeared. With returns the queue becomes 580. The increase attributable to the returns is 480. Assigning the whole queue to quality would ask the improvement team to solve a shortage that predates the defects.

At the opposite extreme, demand of six hundred fits alongside the full return load. The bench still consumes sixteen hours. The immediate effect on the number of normal cycles completed is zero. A useful investigation might look at labour, lead time or the ability to accept a rush order.

## Bring the due time back in

A weekly balance assumes work can be placed anywhere inside the week. Draw a line at midday Wednesday and repeat the balance using only station minutes available up to that point. Include the orders due by then and the returns that must precede them. A positive balance on Friday cannot rescue a missed Wednesday collection.

If a kit must pass another operation before dispatch, use the latest time that operation can accept it. Confirm the downstream queue with its owner. A completed normal cycle in these worksheets measures one station’s output. It does not establish that a full kit was cleared for shipment.

## Work back to a useful target

Eight hundred ordinary cycles require sixteen hundred minutes. That leaves eight hundred for returns. At eight minutes per visit the station can take a hundred visits while meeting this demand. Eliminating the twenty repeat visits would close the illustrated gap if everything else stayed fixed.

That last condition deserves attention. Refusing a necessary correction might create a replacement order or leave a kit unresolved. Either outcome changes the load. Nina asks the team for an improvement that prevents repeat work and preserves acceptance, then requests a revised loading sheet that includes any replacement jobs.

Review the preceding method in [Put a clock on rework](/reados/publications/the-hidden-factory/put-a-clock-on-rework/).

```figure
type: layers
title: From fresh demand to deferred units
caption: Find when repeat work forces new orders into a later shift and distinguish available cycles from usable output.
- Record | Fresh demand
- Calculate | Combined load
- Check | Deferred units
```

```figure
type: svg
title: One lost shift
caption: Deferred units against demand in the one lost shift worksheet. Lines connect simulated observations.
alt: The plotted values range from 120.00000 to 600.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Deferred units</text>
<text class="txs" x="3" y="70">657.60</text>
<text class="txs" x="3" y="178">62.40</text>
<text class="txs" x="82" y="193">600.0</text>
<text class="txs" x="388" y="193">1080.0</text>
<text class="txs" x="172" y="220">Demand</text>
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

## Record A · Normal demand

At a demand of eight hundred new units, find the queue left after allocating the return work. What is the latest demand level that still fits?

| Demand | Time min | Return min | Net min | Max cycles | Completed | Deferred | Slack min |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 600 | 2400 | 960 | 1440 | 720 | 600 | 0 | 240 |
| 620 | 2400 | 960 | 1440 | 720 | 620 | 0 | 200 |
| 640 | 2400 | 960 | 1440 | 720 | 640 | 0 | 160 |
| 660 | 2400 | 960 | 1440 | 720 | 660 | 0 | 120 |
| 680 | 2400 | 960 | 1440 | 720 | 680 | 0 | 80 |
| 700 | 2400 | 960 | 1440 | 720 | 700 | 0 | 40 |
| 720 | 2400 | 960 | 1440 | 720 | 720 | 0 | 0 |
| 740 | 2400 | 960 | 1440 | 720 | 720 | 20 | 0 |
| 760 | 2400 | 960 | 1440 | 720 | 720 | 40 | 0 |
| 780 | 2400 | 960 | 1440 | 720 | 720 | 60 | 0 |
| 800 | 2400 | 960 | 1440 | 720 | 720 | 80 | 0 |
| 820 | 2400 | 960 | 1440 | 720 | 720 | 100 | 0 |
| 840 | 2400 | 960 | 1440 | 720 | 720 | 120 | 0 |
| 860 | 2400 | 960 | 1440 | 720 | 720 | 140 | 0 |
| 880 | 2400 | 960 | 1440 | 720 | 720 | 160 | 0 |
| 900 | 2400 | 960 | 1440 | 720 | 720 | 180 | 0 |
| 920 | 2400 | 960 | 1440 | 720 | 720 | 200 | 0 |
| 940 | 2400 | 960 | 1440 | 720 | 720 | 220 | 0 |
| 960 | 2400 | 960 | 1440 | 720 | 720 | 240 | 0 |
| 980 | 2400 | 960 | 1440 | 720 | 720 | 260 | 0 |
| 1000 | 2400 | 960 | 1440 | 720 | 720 | 280 | 0 |
| 1020 | 2400 | 960 | 1440 | 720 | 720 | 300 | 0 |
| 1040 | 2400 | 960 | 1440 | 720 | 720 | 320 | 0 |
| 1060 | 2400 | 960 | 1440 | 720 | 720 | 340 | 0 |
| 1080 | 2400 | 960 | 1440 | 720 | 720 | 360 | 0 |


### Interpretation

The 960 return minutes leave 1,440 for ordinary cycles, enough for 720 starts. Eight hundred requests leave eighty deferred. Demand of 720 fills the period exactly. A count of 480 equivalent cycles describes all the return load, which is much larger than the current shortfall.

## Record B · Half the return load

The return load halves. How much of the theoretical gain is used at the same eight hundred unit demand?

| Demand | Time min | Return min | Net min | Max cycles | Completed | Deferred | Slack min |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 600 | 2400 | 480 | 1920 | 960 | 600 | 0 | 720 |
| 620 | 2400 | 480 | 1920 | 960 | 620 | 0 | 680 |
| 640 | 2400 | 480 | 1920 | 960 | 640 | 0 | 640 |
| 660 | 2400 | 480 | 1920 | 960 | 660 | 0 | 600 |
| 680 | 2400 | 480 | 1920 | 960 | 680 | 0 | 560 |
| 700 | 2400 | 480 | 1920 | 960 | 700 | 0 | 520 |
| 720 | 2400 | 480 | 1920 | 960 | 720 | 0 | 480 |
| 740 | 2400 | 480 | 1920 | 960 | 740 | 0 | 440 |
| 760 | 2400 | 480 | 1920 | 960 | 760 | 0 | 400 |
| 780 | 2400 | 480 | 1920 | 960 | 780 | 0 | 360 |
| 800 | 2400 | 480 | 1920 | 960 | 800 | 0 | 320 |
| 820 | 2400 | 480 | 1920 | 960 | 820 | 0 | 280 |
| 840 | 2400 | 480 | 1920 | 960 | 840 | 0 | 240 |
| 860 | 2400 | 480 | 1920 | 960 | 860 | 0 | 200 |
| 880 | 2400 | 480 | 1920 | 960 | 880 | 0 | 160 |
| 900 | 2400 | 480 | 1920 | 960 | 900 | 0 | 120 |
| 920 | 2400 | 480 | 1920 | 960 | 920 | 0 | 80 |
| 940 | 2400 | 480 | 1920 | 960 | 940 | 0 | 40 |
| 960 | 2400 | 480 | 1920 | 960 | 960 | 0 | 0 |
| 980 | 2400 | 480 | 1920 | 960 | 960 | 20 | 0 |
| 1000 | 2400 | 480 | 1920 | 960 | 960 | 40 | 0 |
| 1020 | 2400 | 480 | 1920 | 960 | 960 | 60 | 0 |
| 1040 | 2400 | 480 | 1920 | 960 | 960 | 80 | 0 |
| 1060 | 2400 | 480 | 1920 | 960 | 960 | 100 | 0 |
| 1080 | 2400 | 480 | 1920 | 960 | 960 | 120 | 0 |


### Interpretation

The station now has capacity for 960 ordinary cycles. The additional capacity is 240. Only eighty more starts are needed to clear the previous queue. The unused 160 cycles leave 320 minutes of slack. The demand comparison prevents a threefold overstatement of the immediate shipment opportunity.

## Exercise · One lost shift

One shift is unavailable. With nine hundred new units requested and return work unchanged, calculate deferred demand. How many additional minutes would clear it under the model?

| Demand | Time min | Return min | Net min | Max cycles | Completed | Deferred | Slack min |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 600 | 1920 | 960 | 960 | 480 | 480 | 120 | 0 |
| 620 | 1920 | 960 | 960 | 480 | 480 | 140 | 0 |
| 640 | 1920 | 960 | 960 | 480 | 480 | 160 | 0 |
| 660 | 1920 | 960 | 960 | 480 | 480 | 180 | 0 |
| 680 | 1920 | 960 | 960 | 480 | 480 | 200 | 0 |
| 700 | 1920 | 960 | 960 | 480 | 480 | 220 | 0 |
| 720 | 1920 | 960 | 960 | 480 | 480 | 240 | 0 |
| 740 | 1920 | 960 | 960 | 480 | 480 | 260 | 0 |
| 760 | 1920 | 960 | 960 | 480 | 480 | 280 | 0 |
| 780 | 1920 | 960 | 960 | 480 | 480 | 300 | 0 |
| 800 | 1920 | 960 | 960 | 480 | 480 | 320 | 0 |
| 820 | 1920 | 960 | 960 | 480 | 480 | 340 | 0 |
| 840 | 1920 | 960 | 960 | 480 | 480 | 360 | 0 |
| 860 | 1920 | 960 | 960 | 480 | 480 | 380 | 0 |
| 880 | 1920 | 960 | 960 | 480 | 480 | 400 | 0 |
| 900 | 1920 | 960 | 960 | 480 | 480 | 420 | 0 |
| 920 | 1920 | 960 | 960 | 480 | 480 | 440 | 0 |
| 940 | 1920 | 960 | 960 | 480 | 480 | 460 | 0 |
| 960 | 1920 | 960 | 960 | 480 | 480 | 480 | 0 |
| 980 | 1920 | 960 | 960 | 480 | 480 | 500 | 0 |
| 1000 | 1920 | 960 | 960 | 480 | 480 | 520 | 0 |
| 1020 | 1920 | 960 | 960 | 480 | 480 | 540 | 0 |
| 1040 | 1920 | 960 | 960 | 480 | 480 | 560 | 0 |
| 1060 | 1920 | 960 | 960 | 480 | 480 | 580 | 0 |
| 1080 | 1920 | 960 | 960 | 480 | 480 | 600 | 0 |


### Worked answer

The shortened week leaves 960 minutes after returns. That permits 480 normal cycles. The queue is 420 units, requiring another 840 minutes or fourteen hours at the stated rate. Before requesting extra time, verify that the downstream operation can receive the work and that the demand is due in this period.
