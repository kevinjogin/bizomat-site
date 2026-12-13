---
book: delivering-on-time-and-in-full
chapterSlug: read-a-partial-shipment
order: 3
title: "Read a partial shipment"
description: "Compare first shipment unit fill with complete order fill and trace later deliveries without rewriting history."
draft: false
---

A customer needs ten kits, each with a left and a right fitting. A carton arrives with twelve left fittings and eight right fittings. The total on the delivery docket is twenty. The customer can assemble only eight complete pairs. Ben now has a practical reason to ask for a line level record.

The fill calculation in this chapter counts individual requested fittings. A complete pair is a different unit of demand. Choose the unit on the accepted order and preserve it through the calculation. Where the customer orders kits, confirm what constitutes a complete kit before giving credit.

## Limit the credit on each line

For the left line credit ten against ten requested. For the right line credit eight against ten. The two surplus left fittings cannot fill the missing right positions. Eighteen credited fittings out of twenty give ninety percent unit fill. The one customer order is incomplete.

For multiple shipments, identify which receipts belong to the first shipment under the agreed rule. A duplicate scan cannot create a new shipment. Retain rejected quantities separately and count only accepted credit. When there is no initial shipment by review time, the due order still contributes its requested quantity and receives zero credit so far.

## Return to the monthly order list

The distributor owes a thousand units across a hundred orders. It supplies 980 correctly on the first shipment. Six orders have shortages. Unit fill is 98 percent and complete order fill is 94 percent. In this particular month the shortages persist to the quantity review, so those same six identifiers also appear in the OTIF calculation.

That equality need not recur. A later receipt can complete an order by the customer’s agreed cut off while first shipment fill remains unchanged. Track the later receipt in a separate column and keep the first observation for assessing picking and availability.

## Choose a useful follow up

Ask which lines account for the twenty missing units. A single unavailable fitting may affect several customers. Conversely a large shortage on one project may dominate units while affecting only one order. Prepare a list by part for purchasing and a list by order for account management.

The worksheets keep each requested quantity in the same unit. Where products are sold in boxes and received as individual pieces, record the agreed conversion and check one line manually before combining quantities. A changed pack size can otherwise create a shortage that exists only in the report.

Check both units and complete orders at the first shipment. See the [BIZOMAT guide](/tools/order-fill-rate/) for the inputs and use the [calculator](/tools/?tool=order-fill-rate) to check the applicable step.

Review the preceding method in [Count each order once](/reados/publications/delivering-on-time-and-in-full/count-each-order-once/).

```figure
type: layers
title: From requested units to later recovery
caption: Compare first shipment unit fill with complete order fill and trace later deliveries without rewriting history.
- Record | Requested units
- Calculate | First credit
- Check | Later recovery
```

```figure
type: svg
title: Missing units
caption: First fill (%) against missing in the missing units worksheet. Lines connect simulated observations.
alt: The plotted values range from 97.00000 to 99.40000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">First fill (%)</text>
<text class="txs" x="3" y="70">99.69</text>
<text class="txs" x="3" y="178">96.71</text>
<text class="txs" x="82" y="193">6.0</text>
<text class="txs" x="388" y="193">30.0</text>
<text class="txs" x="172" y="220">Missing</text>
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

## Record A · Missing units

Find the case where twenty units are missing. Compare the percentage of units supplied with the percentage of orders completed. How many more units could be missing before unit fill falls below 97 percent?

| Missing | Requested | First | Orders | Complete | Later | Unit % | Order % | Left |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 6 | 1000 | 994 | 100 | 94 | 0 | 99.4 | 94 | 6 |
| 7 | 1000 | 993 | 100 | 94 | 0 | 99.3 | 94 | 7 |
| 8 | 1000 | 992 | 100 | 94 | 0 | 99.2 | 94 | 8 |
| 9 | 1000 | 991 | 100 | 94 | 0 | 99.1 | 94 | 9 |
| 10 | 1000 | 990 | 100 | 94 | 0 | 99 | 94 | 10 |
| 11 | 1000 | 989 | 100 | 94 | 0 | 98.9 | 94 | 11 |
| 12 | 1000 | 988 | 100 | 94 | 0 | 98.8 | 94 | 12 |
| 13 | 1000 | 987 | 100 | 94 | 0 | 98.7 | 94 | 13 |
| 14 | 1000 | 986 | 100 | 94 | 0 | 98.6 | 94 | 14 |
| 15 | 1000 | 985 | 100 | 94 | 0 | 98.5 | 94 | 15 |
| 16 | 1000 | 984 | 100 | 94 | 0 | 98.4 | 94 | 16 |
| 17 | 1000 | 983 | 100 | 94 | 0 | 98.3 | 94 | 17 |
| 18 | 1000 | 982 | 100 | 94 | 0 | 98.2 | 94 | 18 |
| 19 | 1000 | 981 | 100 | 94 | 0 | 98.1 | 94 | 19 |
| 20 | 1000 | 980 | 100 | 94 | 0 | 98 | 94 | 20 |
| 21 | 1000 | 979 | 100 | 94 | 0 | 97.9 | 94 | 21 |
| 22 | 1000 | 978 | 100 | 94 | 0 | 97.8 | 94 | 22 |
| 23 | 1000 | 977 | 100 | 94 | 0 | 97.7 | 94 | 23 |
| 24 | 1000 | 976 | 100 | 94 | 0 | 97.6 | 94 | 24 |
| 25 | 1000 | 975 | 100 | 94 | 0 | 97.5 | 94 | 25 |
| 26 | 1000 | 974 | 100 | 94 | 0 | 97.4 | 94 | 26 |
| 27 | 1000 | 973 | 100 | 94 | 0 | 97.3 | 94 | 27 |
| 28 | 1000 | 972 | 100 | 94 | 0 | 97.2 | 94 | 28 |
| 29 | 1000 | 971 | 100 | 94 | 0 | 97.1 | 94 | 29 |
| 30 | 1000 | 970 | 100 | 94 | 0 | 97 | 94 | 30 |


### Interpretation

The first shipment covers 980 of a thousand units, giving 98 percent. Six of a hundred orders are short, so complete order fill is 94 percent. Thirty missing units still leave 97 percent. Ten more units can therefore be missing at the boundary. The next missing unit takes the measure below target.

## Record B · More affected customers

Compare three affected customers with fifteen affected customers. Assume each places exactly one order. How can the warehouse report the same unit result in both cases?

| Affected | Requested | First | Orders | Complete | Later | Unit % | Order % | Left |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 1000 | 970 | 100 | 99 | 0 | 97 | 99 | 30 |
| 2 | 1000 | 970 | 100 | 98 | 0 | 97 | 98 | 30 |
| 3 | 1000 | 970 | 100 | 97 | 0 | 97 | 97 | 30 |
| 4 | 1000 | 970 | 100 | 96 | 0 | 97 | 96 | 30 |
| 5 | 1000 | 970 | 100 | 95 | 0 | 97 | 95 | 30 |
| 6 | 1000 | 970 | 100 | 94 | 0 | 97 | 94 | 30 |
| 7 | 1000 | 970 | 100 | 93 | 0 | 97 | 93 | 30 |
| 8 | 1000 | 970 | 100 | 92 | 0 | 97 | 92 | 30 |
| 9 | 1000 | 970 | 100 | 91 | 0 | 97 | 91 | 30 |
| 10 | 1000 | 970 | 100 | 90 | 0 | 97 | 90 | 30 |
| 11 | 1000 | 970 | 100 | 89 | 0 | 97 | 89 | 30 |
| 12 | 1000 | 970 | 100 | 88 | 0 | 97 | 88 | 30 |
| 13 | 1000 | 970 | 100 | 87 | 0 | 97 | 87 | 30 |
| 14 | 1000 | 970 | 100 | 86 | 0 | 97 | 86 | 30 |
| 15 | 1000 | 970 | 100 | 85 | 0 | 97 | 85 | 30 |
| 16 | 1000 | 970 | 100 | 84 | 0 | 97 | 84 | 30 |
| 17 | 1000 | 970 | 100 | 83 | 0 | 97 | 83 | 30 |
| 18 | 1000 | 970 | 100 | 82 | 0 | 97 | 82 | 30 |
| 19 | 1000 | 970 | 100 | 81 | 0 | 97 | 81 | 30 |
| 20 | 1000 | 970 | 100 | 80 | 0 | 97 | 80 | 30 |
| 21 | 1000 | 970 | 100 | 79 | 0 | 97 | 79 | 30 |
| 22 | 1000 | 970 | 100 | 78 | 0 | 97 | 78 | 30 |
| 23 | 1000 | 970 | 100 | 77 | 0 | 97 | 77 | 30 |
| 24 | 1000 | 970 | 100 | 76 | 0 | 97 | 76 | 30 |
| 25 | 1000 | 970 | 100 | 75 | 0 | 97 | 75 | 30 |


### Interpretation

Both cases are thirty units short and deliver 970 units first time. The three affected orders leave 97 complete. Fifteen affected orders leave 85 complete. The average shortage changes from ten units per affected order to two. The number of customers needing follow up can rise substantially without any change in aggregate unit fill.

## Exercise · Later receipts

Twenty four of the thirty missing units arrive later. What fraction of requested units has now been supplied? Can the final number of complete orders be calculated from that quantity alone?

| Later | Requested | First | Orders | Complete | Later | Unit % | Order % | Left |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 1000 | 970 | 100 | 94 | 0 | 97 | 94 | 30 |
| 1 | 1000 | 970 | 100 | 94 | 1 | 97 | 94 | 29 |
| 2 | 1000 | 970 | 100 | 94 | 2 | 97 | 94 | 28 |
| 3 | 1000 | 970 | 100 | 94 | 3 | 97 | 94 | 27 |
| 4 | 1000 | 970 | 100 | 94 | 4 | 97 | 94 | 26 |
| 5 | 1000 | 970 | 100 | 94 | 5 | 97 | 94 | 25 |
| 6 | 1000 | 970 | 100 | 94 | 6 | 97 | 94 | 24 |
| 7 | 1000 | 970 | 100 | 94 | 7 | 97 | 94 | 23 |
| 8 | 1000 | 970 | 100 | 94 | 8 | 97 | 94 | 22 |
| 9 | 1000 | 970 | 100 | 94 | 9 | 97 | 94 | 21 |
| 10 | 1000 | 970 | 100 | 94 | 10 | 97 | 94 | 20 |
| 11 | 1000 | 970 | 100 | 94 | 11 | 97 | 94 | 19 |
| 12 | 1000 | 970 | 100 | 94 | 12 | 97 | 94 | 18 |
| 13 | 1000 | 970 | 100 | 94 | 13 | 97 | 94 | 17 |
| 14 | 1000 | 970 | 100 | 94 | 14 | 97 | 94 | 16 |
| 15 | 1000 | 970 | 100 | 94 | 15 | 97 | 94 | 15 |
| 16 | 1000 | 970 | 100 | 94 | 16 | 97 | 94 | 14 |
| 17 | 1000 | 970 | 100 | 94 | 17 | 97 | 94 | 13 |
| 18 | 1000 | 970 | 100 | 94 | 18 | 97 | 94 | 12 |
| 19 | 1000 | 970 | 100 | 94 | 19 | 97 | 94 | 11 |
| 20 | 1000 | 970 | 100 | 94 | 20 | 97 | 94 | 10 |
| 21 | 1000 | 970 | 100 | 94 | 21 | 97 | 94 | 9 |
| 22 | 1000 | 970 | 100 | 94 | 22 | 97 | 94 | 8 |
| 23 | 1000 | 970 | 100 | 94 | 23 | 97 | 94 | 7 |
| 24 | 1000 | 970 | 100 | 94 | 24 | 97 | 94 | 6 |


### Worked answer

The customer has 994 units in aggregate, or 99.4 percent of demand. First shipment fill remains 97 percent. Six units are still missing. They might all belong to one order or be spread across six. The allocation to individual orders is required before quoting a final complete order percentage.
