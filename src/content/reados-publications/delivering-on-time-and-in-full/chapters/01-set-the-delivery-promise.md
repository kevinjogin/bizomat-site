---
book: delivering-on-time-and-in-full
chapterSlug: set-the-delivery-promise
order: 1
title: "Set the delivery promise"
description: "Select an order population from promised receipt dates and preserve the original denominator through later revisions."
draft: false
---

Ben’s team sends the last pallet through the warehouse door on Friday afternoon. The carrier signs for it before closing. On Monday the customer asks why the order missed the agreed receiving slot. Both organisations have a signed document. Only one document records the event the customer was promised.

This is an illustration. A distributor supplies window hardware to several assembly plants. Some customers collect their orders. Others require delivery to a nominated receiving desk. Lila, the account manager, starts by taking one agreement and following a single order all the way to its receiving record.

## Define a promise that can be checked

The example agreement specifies the customer location, a receiving window in local time and the quantities on each accepted line. It permits split deliveries within the agreed arrangement. The team records a timing pass when the first qualifying receipt falls inside the window. It tests complete quantities separately at the agreed review cut off. Later receipts cannot repair a missed timing test.

Another customer may require the entire order inside the window or treat early delivery as a failure. Capture that rule before classifying a receipt. Keep orders with incompatible rules separate until their individual results have been determined. A dispatch record can support investigation even when it cannot prove arrival.

## Select the population by due date

Take all accepted orders due during the reporting month. Include those still waiting at the warehouse. A report built from dispatches alone omits the orders that could not be sent. Likewise, an order due last month and received this month belongs to last month’s service review and this month’s recovery record.

Save the original promise, any agreed revision and its approval time. In this exercise the original due population stays fixed. An alternative view of revised commitments can help dispatch staff without erasing the original comparison. Give each view a clear heading.

## Handle incomplete evidence

The first worksheets explore alternatives to the monthly case. They hold four known late receipts and vary the open count, moved dates or population. Read each row as a separate snapshot. The timing percentage measures confirmed receipts inside the window among all orders due.

An unsigned docket may indicate an evidence problem. Flag the order for investigation and give it an owner. If proof arrives later, preserve the earlier snapshot and issue a visible correction under the agreed rule. A customer should be able to reproduce the figure from the same set of records.

```figure
type: layers
title: From due dates to receipt evidence
caption: Select an order population from promised receipt dates and preserve the original denominator through later revisions.
- Record | Due dates
- Calculate | Open orders
- Check | Receipt evidence
```

```figure
type: svg
title: Open receipts
caption: Confirmed (%) against open in the open receipts worksheet. Lines connect simulated observations.
alt: The plotted values range from 72.00000 to 96.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Confirmed (%)</text>
<text class="txs" x="3" y="70">98.88</text>
<text class="txs" x="3" y="178">69.12</text>
<text class="txs" x="82" y="193">0.0</text>
<text class="txs" x="388" y="193">24.0</text>
<text class="txs" x="172" y="220">Open</text>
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

## Record A · Open receipts

Find the line with eight open receipts. How many orders have evidence of receipt and how many have evidence of receipt inside the window? Explain what to report if the eight records are awaiting investigation.

| Open | Due | Moved | Open | Received | Late received | In window | Confirmed % | Misses |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 100 | 0 | 0 | 100 | 4 | 96 | 96 | 4 |
| 1 | 100 | 0 | 1 | 99 | 4 | 95 | 95 | 5 |
| 2 | 100 | 0 | 2 | 98 | 4 | 94 | 94 | 6 |
| 3 | 100 | 0 | 3 | 97 | 4 | 93 | 93 | 7 |
| 4 | 100 | 0 | 4 | 96 | 4 | 92 | 92 | 8 |
| 5 | 100 | 0 | 5 | 95 | 4 | 91 | 91 | 9 |
| 6 | 100 | 0 | 6 | 94 | 4 | 90 | 90 | 10 |
| 7 | 100 | 0 | 7 | 93 | 4 | 89 | 89 | 11 |
| 8 | 100 | 0 | 8 | 92 | 4 | 88 | 88 | 12 |
| 9 | 100 | 0 | 9 | 91 | 4 | 87 | 87 | 13 |
| 10 | 100 | 0 | 10 | 90 | 4 | 86 | 86 | 14 |
| 11 | 100 | 0 | 11 | 89 | 4 | 85 | 85 | 15 |
| 12 | 100 | 0 | 12 | 88 | 4 | 84 | 84 | 16 |
| 13 | 100 | 0 | 13 | 87 | 4 | 83 | 83 | 17 |
| 14 | 100 | 0 | 14 | 86 | 4 | 82 | 82 | 18 |
| 15 | 100 | 0 | 15 | 85 | 4 | 81 | 81 | 19 |
| 16 | 100 | 0 | 16 | 84 | 4 | 80 | 80 | 20 |
| 17 | 100 | 0 | 17 | 83 | 4 | 79 | 79 | 21 |
| 18 | 100 | 0 | 18 | 82 | 4 | 78 | 78 | 22 |
| 19 | 100 | 0 | 19 | 81 | 4 | 77 | 77 | 23 |
| 20 | 100 | 0 | 20 | 80 | 4 | 76 | 76 | 24 |
| 21 | 100 | 0 | 21 | 79 | 4 | 75 | 75 | 25 |
| 22 | 100 | 0 | 22 | 78 | 4 | 74 | 74 | 26 |
| 23 | 100 | 0 | 23 | 77 | 4 | 73 | 73 | 27 |
| 24 | 100 | 0 | 24 | 76 | 4 | 72 | 72 | 28 |


### Interpretation

Ninety two receipts are available. Four came outside the window, leaving 88 confirmed in time. Report eight unresolved records alongside the four documented late receipts. Under the conservative reporting rule all twelve count against confirmed service until evidence changes. Missing paperwork alone cannot establish the physical whereabouts of an order.

## Record B · Revised promises

The account manager has moved fifteen promised dates after the original list was frozen. Which figures should change in this comparison and where should the revised commitments be recorded?

| Moved | Due | Moved | Open | Received | Late received | In window | Confirmed % | Misses |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 100 | 0 | 8 | 92 | 4 | 88 | 88 | 12 |
| 1 | 100 | 1 | 8 | 92 | 4 | 88 | 88 | 12 |
| 2 | 100 | 2 | 8 | 92 | 4 | 88 | 88 | 12 |
| 3 | 100 | 3 | 8 | 92 | 4 | 88 | 88 | 12 |
| 4 | 100 | 4 | 8 | 92 | 4 | 88 | 88 | 12 |
| 5 | 100 | 5 | 8 | 92 | 4 | 88 | 88 | 12 |
| 6 | 100 | 6 | 8 | 92 | 4 | 88 | 88 | 12 |
| 7 | 100 | 7 | 8 | 92 | 4 | 88 | 88 | 12 |
| 8 | 100 | 8 | 8 | 92 | 4 | 88 | 88 | 12 |
| 9 | 100 | 9 | 8 | 92 | 4 | 88 | 88 | 12 |
| 10 | 100 | 10 | 8 | 92 | 4 | 88 | 88 | 12 |
| 11 | 100 | 11 | 8 | 92 | 4 | 88 | 88 | 12 |
| 12 | 100 | 12 | 8 | 92 | 4 | 88 | 88 | 12 |
| 13 | 100 | 13 | 8 | 92 | 4 | 88 | 88 | 12 |
| 14 | 100 | 14 | 8 | 92 | 4 | 88 | 88 | 12 |
| 15 | 100 | 15 | 8 | 92 | 4 | 88 | 88 | 12 |
| 16 | 100 | 16 | 8 | 92 | 4 | 88 | 88 | 12 |
| 17 | 100 | 17 | 8 | 92 | 4 | 88 | 88 | 12 |
| 18 | 100 | 18 | 8 | 92 | 4 | 88 | 88 | 12 |
| 19 | 100 | 19 | 8 | 92 | 4 | 88 | 88 | 12 |
| 20 | 100 | 20 | 8 | 92 | 4 | 88 | 88 | 12 |
| 21 | 100 | 21 | 8 | 92 | 4 | 88 | 88 | 12 |
| 22 | 100 | 22 | 8 | 92 | 4 | 88 | 88 | 12 |
| 23 | 100 | 23 | 8 | 92 | 4 | 88 | 88 | 12 |
| 24 | 100 | 24 | 8 | 92 | 4 | 88 | 88 | 12 |


### Interpretation

The moved column becomes fifteen. The original hundred due orders and 88 confirmed in time stay fixed because the evidence is unchanged. Retain a separate list of revised dates linked to the original commitments, including who requested the change. That list supports current dispatch without overwriting the customer history.

## Exercise · Extra due orders

A further twenty orders were due and every additional order arrived in its window. Calculate the new confirmed percentage. Has the original failure list improved?

| Due | Due | Moved | Open | Received | Late received | In window | Confirmed % | Misses |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 100 | 100 | 0 | 8 | 92 | 4 | 88 | 88 | 12 |
| 101 | 101 | 0 | 8 | 93 | 4 | 89 | 88.1188 | 12 |
| 102 | 102 | 0 | 8 | 94 | 4 | 90 | 88.2353 | 12 |
| 103 | 103 | 0 | 8 | 95 | 4 | 91 | 88.3495 | 12 |
| 104 | 104 | 0 | 8 | 96 | 4 | 92 | 88.4615 | 12 |
| 105 | 105 | 0 | 8 | 97 | 4 | 93 | 88.5714 | 12 |
| 106 | 106 | 0 | 8 | 98 | 4 | 94 | 88.6792 | 12 |
| 107 | 107 | 0 | 8 | 99 | 4 | 95 | 88.785 | 12 |
| 108 | 108 | 0 | 8 | 100 | 4 | 96 | 88.8889 | 12 |
| 109 | 109 | 0 | 8 | 101 | 4 | 97 | 88.9908 | 12 |
| 110 | 110 | 0 | 8 | 102 | 4 | 98 | 89.0909 | 12 |
| 111 | 111 | 0 | 8 | 103 | 4 | 99 | 89.1892 | 12 |
| 112 | 112 | 0 | 8 | 104 | 4 | 100 | 89.2857 | 12 |
| 113 | 113 | 0 | 8 | 105 | 4 | 101 | 89.3805 | 12 |
| 114 | 114 | 0 | 8 | 106 | 4 | 102 | 89.4737 | 12 |
| 115 | 115 | 0 | 8 | 107 | 4 | 103 | 89.5652 | 12 |
| 116 | 116 | 0 | 8 | 108 | 4 | 104 | 89.6552 | 12 |
| 117 | 117 | 0 | 8 | 109 | 4 | 105 | 89.7436 | 12 |
| 118 | 118 | 0 | 8 | 110 | 4 | 106 | 89.8305 | 12 |
| 119 | 119 | 0 | 8 | 111 | 4 | 107 | 89.916 | 12 |
| 120 | 120 | 0 | 8 | 112 | 4 | 108 | 90 | 12 |
| 121 | 121 | 0 | 8 | 113 | 4 | 109 | 90.0826 | 12 |
| 122 | 122 | 0 | 8 | 114 | 4 | 110 | 90.1639 | 12 |
| 123 | 123 | 0 | 8 | 115 | 4 | 111 | 90.2439 | 12 |
| 124 | 124 | 0 | 8 | 116 | 4 | 112 | 90.3226 | 12 |


### Worked answer

The population rises to 120. With eight open and four confirmed late there are 108 confirmed in time, giving ninety percent. The original twelve misses still require investigation. A change in the mix of orders has raised the percentage by two points without resolving any of those individual cases.
