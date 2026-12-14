---
book: manufacturing-traceability-and-product-recall-management
chapterSlug: locate-the-affected-shipments
order: 5
title: "Locate the affected shipments"
description: "Follow deliveries through a distributor and distinguish a final destination from a transit record."
draft: false
---

A shipment register contains a delivery to a distributor and a second entry for a customer who bought from that distributor. Counting both movements as final locations would place one handle at two addresses. Mina starts with the factory gate and follows each branch until she finds the latest verified destination.

## Split the outbound flow

Of the 12,000 handles in the exercise, 2,400 remain at the factory. That leaves 9,600 dispatched. Direct customers account for 3,600 confirmed deliveries. The other 6,000 went to a distributor. The dispatch quantity in this exercise counts each unit once on its first exit from the factory.

The distributor identifies 1,800 still on its shelf and 3,900 delivered onwards with confirmed destinations. These two groups explain 5,700 of the 6,000. The remaining 300 need further evidence. A carrier booking alone does not prove the receiving party got the goods.

## Test a pallet split

Imagine a pallet of 100. The dealer receives all 100 and sends sixty to a branch. The branch sends forty to a customer. The current locations are forty at the dealer, twenty at the branch and forty with the customer. Adding the three movement documents would produce 200.

Keep the original pallet identifier and a link to each split. Ask the branch for a list of the forty serials it forwarded. Check that each was in the sixty originally received. A total that adds correctly can still contain the wrong products.

## Write an enquiry someone can answer

Give the distributor the exact consignment references and the serial ranges still open. Request the last verified event, receiving location and supporting reference for each. Log the response time and link any correction to the original entry.

In the records below, indirect percentage means the share of dispatched units sent through the dealer. Located percentage uses verified final destinations divided by dispatched units. A confirmed destination tells the team where to direct an enquiry. Evidence of current physical control is a separate question and may arrive much later.

Review the preceding method in [Trace a supplier batch](/reados/publications/manufacturing-traceability-and-product-recall-management/trace-a-supplier-batch/).

```figure
type: layers
title: From shipment lines to unverified destinations
caption: Follow deliveries through a distributor and distinguish a final destination from a transit record.
- Record | Shipment lines
- Calculate | Downstream movements
- Check | Unverified destinations
```

```figure
type: svg
title: A missing manifest
caption: Open against dispatched in the a missing manifest worksheet. Lines connect simulated observations.
alt: The plotted values range from 60.00000 to 540.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Open</text>
<text class="txs" x="3" y="70">597.60</text>
<text class="txs" x="3" y="178">2.40</text>
<text class="txs" x="82" y="193">9360.0</text>
<text class="txs" x="388" y="193">9840.0</text>
<text class="txs" x="172" y="220">Dispatched</text>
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

## Record A · A missing manifest

Compare trials 1 and 13. Another outbound manifest increases dispatch while all confirmed destinations remain fixed. How many additional location enquiries are needed at unit level?

| Trial | Dispatched | Direct | Dealer stock | Onward | Dealer intake | Located | Open | Located % | Indirect % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 9360 | 3600 | 1800 | 3900 | 5760 | 9300 | 60 | 99.359 | 61.5385 |
| 2 | 9380 | 3600 | 1800 | 3900 | 5780 | 9300 | 80 | 99.1471 | 61.6205 |
| 3 | 9400 | 3600 | 1800 | 3900 | 5800 | 9300 | 100 | 98.9362 | 61.7021 |
| 4 | 9420 | 3600 | 1800 | 3900 | 5820 | 9300 | 120 | 98.7261 | 61.7834 |
| 5 | 9440 | 3600 | 1800 | 3900 | 5840 | 9300 | 140 | 98.5169 | 61.8644 |
| 6 | 9460 | 3600 | 1800 | 3900 | 5860 | 9300 | 160 | 98.3087 | 61.945 |
| 7 | 9480 | 3600 | 1800 | 3900 | 5880 | 9300 | 180 | 98.1013 | 62.0253 |
| 8 | 9500 | 3600 | 1800 | 3900 | 5900 | 9300 | 200 | 97.8947 | 62.1053 |
| 9 | 9520 | 3600 | 1800 | 3900 | 5920 | 9300 | 220 | 97.6891 | 62.1849 |
| 10 | 9540 | 3600 | 1800 | 3900 | 5940 | 9300 | 240 | 97.4843 | 62.2642 |
| 11 | 9560 | 3600 | 1800 | 3900 | 5960 | 9300 | 260 | 97.2803 | 62.3431 |
| 12 | 9580 | 3600 | 1800 | 3900 | 5980 | 9300 | 280 | 97.0772 | 62.4217 |
| 13 | 9600 | 3600 | 1800 | 3900 | 6000 | 9300 | 300 | 96.875 | 62.5 |
| 14 | 9620 | 3600 | 1800 | 3900 | 6020 | 9300 | 320 | 96.6736 | 62.578 |
| 15 | 9640 | 3600 | 1800 | 3900 | 6040 | 9300 | 340 | 96.473 | 62.6556 |
| 16 | 9660 | 3600 | 1800 | 3900 | 6060 | 9300 | 360 | 96.2733 | 62.7329 |
| 17 | 9680 | 3600 | 1800 | 3900 | 6080 | 9300 | 380 | 96.0744 | 62.8099 |
| 18 | 9700 | 3600 | 1800 | 3900 | 6100 | 9300 | 400 | 95.8763 | 62.8866 |
| 19 | 9720 | 3600 | 1800 | 3900 | 6120 | 9300 | 420 | 95.679 | 62.963 |
| 20 | 9740 | 3600 | 1800 | 3900 | 6140 | 9300 | 440 | 95.4825 | 63.039 |
| 21 | 9760 | 3600 | 1800 | 3900 | 6160 | 9300 | 460 | 95.2869 | 63.1148 |
| 22 | 9780 | 3600 | 1800 | 3900 | 6180 | 9300 | 480 | 95.092 | 63.1902 |
| 23 | 9800 | 3600 | 1800 | 3900 | 6200 | 9300 | 500 | 94.898 | 63.2653 |
| 24 | 9820 | 3600 | 1800 | 3900 | 6220 | 9300 | 520 | 94.7047 | 63.3401 |
| 25 | 9840 | 3600 | 1800 | 3900 | 6240 | 9300 | 540 | 94.5122 | 63.4146 |


### Interpretation

The two results for open are 60 and 300. The change goes entirely into open units. Several units can share one consignment, so group the follow up by dispatch reference. Record serial level replies before reducing the open quantity.

## Record B · Proof of direct receipt

Start at the centre row and test trial 25. The team confirms additional direct deliveries. What remains unexplained after separating distributor intake?

| Trial | Dispatched | Direct | Dealer stock | Onward | Dealer intake | Located | Open | Located % | Indirect % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 9600 | 3360 | 1800 | 3900 | 6240 | 9060 | 540 | 94.375 | 65.0 |
| 2 | 9600 | 3380 | 1800 | 3900 | 6220 | 9080 | 520 | 94.5833 | 64.7917 |
| 3 | 9600 | 3400 | 1800 | 3900 | 6200 | 9100 | 500 | 94.7917 | 64.5833 |
| 4 | 9600 | 3420 | 1800 | 3900 | 6180 | 9120 | 480 | 95.0 | 64.375 |
| 5 | 9600 | 3440 | 1800 | 3900 | 6160 | 9140 | 460 | 95.2083 | 64.1667 |
| 6 | 9600 | 3460 | 1800 | 3900 | 6140 | 9160 | 440 | 95.4167 | 63.9583 |
| 7 | 9600 | 3480 | 1800 | 3900 | 6120 | 9180 | 420 | 95.625 | 63.75 |
| 8 | 9600 | 3500 | 1800 | 3900 | 6100 | 9200 | 400 | 95.8333 | 63.5417 |
| 9 | 9600 | 3520 | 1800 | 3900 | 6080 | 9220 | 380 | 96.0417 | 63.3333 |
| 10 | 9600 | 3540 | 1800 | 3900 | 6060 | 9240 | 360 | 96.25 | 63.125 |
| 11 | 9600 | 3560 | 1800 | 3900 | 6040 | 9260 | 340 | 96.4583 | 62.9167 |
| 12 | 9600 | 3580 | 1800 | 3900 | 6020 | 9280 | 320 | 96.6667 | 62.7083 |
| 13 | 9600 | 3600 | 1800 | 3900 | 6000 | 9300 | 300 | 96.875 | 62.5 |
| 14 | 9600 | 3620 | 1800 | 3900 | 5980 | 9320 | 280 | 97.0833 | 62.2917 |
| 15 | 9600 | 3640 | 1800 | 3900 | 5960 | 9340 | 260 | 97.2917 | 62.0833 |
| 16 | 9600 | 3660 | 1800 | 3900 | 5940 | 9360 | 240 | 97.5 | 61.875 |
| 17 | 9600 | 3680 | 1800 | 3900 | 5920 | 9380 | 220 | 97.7083 | 61.6667 |
| 18 | 9600 | 3700 | 1800 | 3900 | 5900 | 9400 | 200 | 97.9167 | 61.4583 |
| 19 | 9600 | 3720 | 1800 | 3900 | 5880 | 9420 | 180 | 98.125 | 61.25 |
| 20 | 9600 | 3740 | 1800 | 3900 | 5860 | 9440 | 160 | 98.3333 | 61.0417 |
| 21 | 9600 | 3760 | 1800 | 3900 | 5840 | 9460 | 140 | 98.5417 | 60.8333 |
| 22 | 9600 | 3780 | 1800 | 3900 | 5820 | 9480 | 120 | 98.75 | 60.625 |
| 23 | 9600 | 3800 | 1800 | 3900 | 5800 | 9500 | 100 | 98.9583 | 60.4167 |
| 24 | 9600 | 3820 | 1800 | 3900 | 5780 | 9520 | 80 | 99.1667 | 60.2083 |
| 25 | 9600 | 3840 | 1800 | 3900 | 5760 | 9540 | 60 | 99.375 | 60.0 |


### Interpretation

With the input for direct set to 3,840, the result for open is 60 compared with 300 in trial 13. Subtract direct deliveries first. The remaining intake is available to reconcile against the dealer shelf and verified onward deliveries. Confirm the direct shipment was never included in the distributor register before removing it from the enquiry.

## Exercise · A dealer recount

Cover the result columns in trials 7 and 19. The dealer confirms extra units in its own store. Calculate the unverified destination balance and identify the record to inspect next.

| Trial | Dispatched | Direct | Dealer stock | Onward | Dealer intake | Located | Open | Located % | Indirect % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 9600 | 3600 | 1560 | 3900 | 6000 | 9060 | 540 | 94.375 | 62.5 |
| 2 | 9600 | 3600 | 1580 | 3900 | 6000 | 9080 | 520 | 94.5833 | 62.5 |
| 3 | 9600 | 3600 | 1600 | 3900 | 6000 | 9100 | 500 | 94.7917 | 62.5 |
| 4 | 9600 | 3600 | 1620 | 3900 | 6000 | 9120 | 480 | 95.0 | 62.5 |
| 5 | 9600 | 3600 | 1640 | 3900 | 6000 | 9140 | 460 | 95.2083 | 62.5 |
| 6 | 9600 | 3600 | 1660 | 3900 | 6000 | 9160 | 440 | 95.4167 | 62.5 |
| 7 | 9600 | 3600 | 1680 | 3900 | 6000 | 9180 | 420 | 95.625 | 62.5 |
| 8 | 9600 | 3600 | 1700 | 3900 | 6000 | 9200 | 400 | 95.8333 | 62.5 |
| 9 | 9600 | 3600 | 1720 | 3900 | 6000 | 9220 | 380 | 96.0417 | 62.5 |
| 10 | 9600 | 3600 | 1740 | 3900 | 6000 | 9240 | 360 | 96.25 | 62.5 |
| 11 | 9600 | 3600 | 1760 | 3900 | 6000 | 9260 | 340 | 96.4583 | 62.5 |
| 12 | 9600 | 3600 | 1780 | 3900 | 6000 | 9280 | 320 | 96.6667 | 62.5 |
| 13 | 9600 | 3600 | 1800 | 3900 | 6000 | 9300 | 300 | 96.875 | 62.5 |
| 14 | 9600 | 3600 | 1820 | 3900 | 6000 | 9320 | 280 | 97.0833 | 62.5 |
| 15 | 9600 | 3600 | 1840 | 3900 | 6000 | 9340 | 260 | 97.2917 | 62.5 |
| 16 | 9600 | 3600 | 1860 | 3900 | 6000 | 9360 | 240 | 97.5 | 62.5 |
| 17 | 9600 | 3600 | 1880 | 3900 | 6000 | 9380 | 220 | 97.7083 | 62.5 |
| 18 | 9600 | 3600 | 1900 | 3900 | 6000 | 9400 | 200 | 97.9167 | 62.5 |
| 19 | 9600 | 3600 | 1920 | 3900 | 6000 | 9420 | 180 | 98.125 | 62.5 |
| 20 | 9600 | 3600 | 1940 | 3900 | 6000 | 9440 | 160 | 98.3333 | 62.5 |
| 21 | 9600 | 3600 | 1960 | 3900 | 6000 | 9460 | 140 | 98.5417 | 62.5 |
| 22 | 9600 | 3600 | 1980 | 3900 | 6000 | 9480 | 120 | 98.75 | 62.5 |
| 23 | 9600 | 3600 | 2000 | 3900 | 6000 | 9500 | 100 | 98.9583 | 62.5 |
| 24 | 9600 | 3600 | 2020 | 3900 | 6000 | 9520 | 80 | 99.1667 | 62.5 |
| 25 | 9600 | 3600 | 2040 | 3900 | 6000 | 9540 | 60 | 99.375 | 62.5 |


### Worked answer

Trial 7 gives 420 for open. Trial 19 gives 180. A larger verified shelf leaves fewer units to locate. Compare the dealer list with its dispatch book to make sure a pallet waiting for collection has not also been treated as received downstream.
