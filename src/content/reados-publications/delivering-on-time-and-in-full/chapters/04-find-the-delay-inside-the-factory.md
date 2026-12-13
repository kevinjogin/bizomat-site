---
book: delivering-on-time-and-in-full
chapterSlug: find-the-delay-inside-the-factory
order: 4
title: "Find the delay inside the factory"
description: "Work backwards from a customer receiving window and identify how much delay the production plan can absorb."
draft: false
---

A freight upgrade is offered after the second missed delivery. The quotation promises to save three hours on the road. Before accepting it, Lila asks when the finished order was available for collection. It spent six hours waiting before production began and then missed the booked vehicle by ten minutes.

The team needs a timeline with the same finish event as the customer agreement. A transport quotation covers one part of that line. A late collection may add an overnight wait that is larger than the entire journey.

## Put each interval on the same clock

For a simple example allow 48 continuous hours from order release to the customer’s latest receipt time. The job waits six hours, production uses twenty, packing uses four and travel takes twelve. With immediate collection after packing, receipt occurs after 42 hours. The remaining six hours form the margin.

Subtract the journey from the deadline to find the latest departure at hour 36. Packing must begin by hour 32 and production by hour twelve. These times are relative to the original release. Write actual dates beside them when sending instructions to dispatch, especially if the trip crosses time zones.

## Find the missing interval

Suppose the vehicle leaves at hour 29 and the next at hour 41. The example order is packed at hour thirty. It therefore waits eleven hours for departure and reaches the customer at hour 53. A three hour reduction in travel would still leave it two hours late.

The worksheet assumes continuous availability. Replace that assumption with the actual collection calendar when selecting an intervention. Completing the order earlier may make a particular vehicle available. A small reduction that misses the same vehicle may have no effect at all on receipt.

## Keep responsibility attached to the evidence

Use production timestamps to confirm when the order became ready. Use the collection scan for departure and the signed receiving record for arrival. If the goods reached a gate but the customer could not receive them, record both events and apply the agreed rule.

Margin below zero is time beyond the latest receipt. A positive margin still requires a check of the earliest permitted arrival. Ben places the last feasible collection on the job card and gives the planner a warning time before it. This makes an alternative booking possible while a choice still exists.

Review the preceding method in [Read a partial shipment](/reados/publications/delivering-on-time-and-in-full/read-a-partial-shipment/).

```figure
type: layers
title: From time available to remaining margin
caption: Work backwards from a customer receiving window and identify how much delay the production plan can absorb.
- Record | Time available
- Calculate | Elapsed stages
- Check | Remaining margin
```

```figure
type: svg
title: Waiting to start
caption: Margin in hours against wait in the waiting to start worksheet. Lines connect simulated observations.
alt: The plotted values range from -12.00000 to 12.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Margin in hours</text>
<text class="txs" x="3" y="70">14.88</text>
<text class="txs" x="3" y="178">-14.88</text>
<text class="txs" x="82" y="193">0.0</text>
<text class="txs" x="388" y="193">24.0</text>
<text class="txs" x="172" y="220">Wait</text>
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

## Record A · Waiting to start

Identify the last waiting time that meets the customer window. If the job waits fifteen hours, which interval would you investigate first and how much time must be recovered?

| Wait | Window | Wait | Make | Pack | Travel | Elapsed | Margin | Late h |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 48 | 0 | 20 | 4 | 12 | 36 | 12 | 0 |
| 1 | 48 | 1 | 20 | 4 | 12 | 37 | 11 | 0 |
| 2 | 48 | 2 | 20 | 4 | 12 | 38 | 10 | 0 |
| 3 | 48 | 3 | 20 | 4 | 12 | 39 | 9 | 0 |
| 4 | 48 | 4 | 20 | 4 | 12 | 40 | 8 | 0 |
| 5 | 48 | 5 | 20 | 4 | 12 | 41 | 7 | 0 |
| 6 | 48 | 6 | 20 | 4 | 12 | 42 | 6 | 0 |
| 7 | 48 | 7 | 20 | 4 | 12 | 43 | 5 | 0 |
| 8 | 48 | 8 | 20 | 4 | 12 | 44 | 4 | 0 |
| 9 | 48 | 9 | 20 | 4 | 12 | 45 | 3 | 0 |
| 10 | 48 | 10 | 20 | 4 | 12 | 46 | 2 | 0 |
| 11 | 48 | 11 | 20 | 4 | 12 | 47 | 1 | 0 |
| 12 | 48 | 12 | 20 | 4 | 12 | 48 | 0 | 0 |
| 13 | 48 | 13 | 20 | 4 | 12 | 49 | -1 | 1 |
| 14 | 48 | 14 | 20 | 4 | 12 | 50 | -2 | 2 |
| 15 | 48 | 15 | 20 | 4 | 12 | 51 | -3 | 3 |
| 16 | 48 | 16 | 20 | 4 | 12 | 52 | -4 | 4 |
| 17 | 48 | 17 | 20 | 4 | 12 | 53 | -5 | 5 |
| 18 | 48 | 18 | 20 | 4 | 12 | 54 | -6 | 6 |
| 19 | 48 | 19 | 20 | 4 | 12 | 55 | -7 | 7 |
| 20 | 48 | 20 | 20 | 4 | 12 | 56 | -8 | 8 |
| 21 | 48 | 21 | 20 | 4 | 12 | 57 | -9 | 9 |
| 22 | 48 | 22 | 20 | 4 | 12 | 58 | -10 | 10 |
| 23 | 48 | 23 | 20 | 4 | 12 | 59 | -11 | 11 |
| 24 | 48 | 24 | 20 | 4 | 12 | 60 | -12 | 12 |


### Interpretation

Making, packing and travel consume 36 hours. A twelve hour wait uses the full 48 hour window. Waiting fifteen hours gives 51 elapsed hours. Review the queue before production for a three hour reduction and check the carrier booking. The arithmetic identifies the size of the gap without proving that a shorter wait is feasible.

## Record B · Carrier travel

A carrier quotes a journey of eighteen hours and another quotes 21. Compare their results using the same production release. What would make the quicker quotation fail?

| Travel | Window | Wait | Make | Pack | Travel | Elapsed | Margin | Late h |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4 | 48 | 6 | 20 | 4 | 4 | 34 | 14 | 0 |
| 5 | 48 | 6 | 20 | 4 | 5 | 35 | 13 | 0 |
| 6 | 48 | 6 | 20 | 4 | 6 | 36 | 12 | 0 |
| 7 | 48 | 6 | 20 | 4 | 7 | 37 | 11 | 0 |
| 8 | 48 | 6 | 20 | 4 | 8 | 38 | 10 | 0 |
| 9 | 48 | 6 | 20 | 4 | 9 | 39 | 9 | 0 |
| 10 | 48 | 6 | 20 | 4 | 10 | 40 | 8 | 0 |
| 11 | 48 | 6 | 20 | 4 | 11 | 41 | 7 | 0 |
| 12 | 48 | 6 | 20 | 4 | 12 | 42 | 6 | 0 |
| 13 | 48 | 6 | 20 | 4 | 13 | 43 | 5 | 0 |
| 14 | 48 | 6 | 20 | 4 | 14 | 44 | 4 | 0 |
| 15 | 48 | 6 | 20 | 4 | 15 | 45 | 3 | 0 |
| 16 | 48 | 6 | 20 | 4 | 16 | 46 | 2 | 0 |
| 17 | 48 | 6 | 20 | 4 | 17 | 47 | 1 | 0 |
| 18 | 48 | 6 | 20 | 4 | 18 | 48 | 0 | 0 |
| 19 | 48 | 6 | 20 | 4 | 19 | 49 | -1 | 1 |
| 20 | 48 | 6 | 20 | 4 | 20 | 50 | -2 | 2 |
| 21 | 48 | 6 | 20 | 4 | 21 | 51 | -3 | 3 |
| 22 | 48 | 6 | 20 | 4 | 22 | 52 | -4 | 4 |
| 23 | 48 | 6 | 20 | 4 | 23 | 53 | -5 | 5 |
| 24 | 48 | 6 | 20 | 4 | 24 | 54 | -6 | 6 |
| 25 | 48 | 6 | 20 | 4 | 25 | 55 | -7 | 7 |
| 26 | 48 | 6 | 20 | 4 | 26 | 56 | -8 | 8 |
| 27 | 48 | 6 | 20 | 4 | 27 | 57 | -9 | 9 |
| 28 | 48 | 6 | 20 | 4 | 28 | 58 | -10 | 10 |


### Interpretation

With six hours waiting and 24 hours making and packing, eighteen hours of travel bring the order to 48 exactly. A 21 hour journey is three hours late. The quicker option has no allowance for a missed collection or extra receiving delay. Confirm that the quote includes the time to actual customer receipt.

## Exercise · Shorter promise

The customer shortens the available window to forty hours. Find the largest permissible initial wait with all other intervals fixed. Could a four hour reduction in travel alone protect the original six hour wait?

| Window | Window | Wait | Make | Pack | Travel | Elapsed | Margin | Late h |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 60 | 60 | 6 | 20 | 4 | 12 | 42 | 18 | 0 |
| 59 | 59 | 6 | 20 | 4 | 12 | 42 | 17 | 0 |
| 58 | 58 | 6 | 20 | 4 | 12 | 42 | 16 | 0 |
| 57 | 57 | 6 | 20 | 4 | 12 | 42 | 15 | 0 |
| 56 | 56 | 6 | 20 | 4 | 12 | 42 | 14 | 0 |
| 55 | 55 | 6 | 20 | 4 | 12 | 42 | 13 | 0 |
| 54 | 54 | 6 | 20 | 4 | 12 | 42 | 12 | 0 |
| 53 | 53 | 6 | 20 | 4 | 12 | 42 | 11 | 0 |
| 52 | 52 | 6 | 20 | 4 | 12 | 42 | 10 | 0 |
| 51 | 51 | 6 | 20 | 4 | 12 | 42 | 9 | 0 |
| 50 | 50 | 6 | 20 | 4 | 12 | 42 | 8 | 0 |
| 49 | 49 | 6 | 20 | 4 | 12 | 42 | 7 | 0 |
| 48 | 48 | 6 | 20 | 4 | 12 | 42 | 6 | 0 |
| 47 | 47 | 6 | 20 | 4 | 12 | 42 | 5 | 0 |
| 46 | 46 | 6 | 20 | 4 | 12 | 42 | 4 | 0 |
| 45 | 45 | 6 | 20 | 4 | 12 | 42 | 3 | 0 |
| 44 | 44 | 6 | 20 | 4 | 12 | 42 | 2 | 0 |
| 43 | 43 | 6 | 20 | 4 | 12 | 42 | 1 | 0 |
| 42 | 42 | 6 | 20 | 4 | 12 | 42 | 0 | 0 |
| 41 | 41 | 6 | 20 | 4 | 12 | 42 | -1 | 1 |
| 40 | 40 | 6 | 20 | 4 | 12 | 42 | -2 | 2 |
| 39 | 39 | 6 | 20 | 4 | 12 | 42 | -3 | 3 |
| 38 | 38 | 6 | 20 | 4 | 12 | 42 | -4 | 4 |
| 37 | 37 | 6 | 20 | 4 | 12 | 42 | -5 | 5 |
| 36 | 36 | 6 | 20 | 4 | 12 | 42 | -6 | 6 |


### Worked answer

The fixed stages use 36 hours, leaving four for the queue. At the original six hour wait the order needs 42 hours. Reducing travel by four would bring the total to 38, leaving two hours spare. Check that earlier arrival is permitted under the customer’s full receiving window before promising it.
