---
book: excess-and-obsolete-inventory-management
chapterSlug: calculate-excess-stock
order: 3
title: "Calculate excess stock"
description: "Separate releasable stock today from a projected surplus after protected demand and confirmed receipts."
draft: false
---

A buyer wants to cancel a purchase order for 200 parts. A second site wants to take 400 from the shelf. The same planning report appears to justify both proposals. Before approving either one, rebuild the projected closing balance and identify how much of it depends on the purchase arriving.

```figure
type: svg
title: Excess in units
caption: Illustrative piece counts. Each bar uses the same scale.
alt: Projected 400, On hand 200, Incoming 200.
viewbox: 0 0 500 225
body:
<text class="txs" x="10" y="35">Projected</text>
<path class="la" d="M180 31h235.00"/>
<text class="txs" x="430" y="35">400</text>
<text class="txs" x="10" y="85">On hand</text>
<path class="la" d="M180 81h117.50"/>
<text class="txs" x="430" y="85">200</text>
<text class="txs" x="10" y="135">Incoming</text>
<path class="la" d="M180 131h117.50"/>
<text class="txs" x="430" y="135">200</text>
```

## Establish what the forecast includes

A planning file calls for 900 units over the next quarter. Confirmed orders account for 700 of those units. The forecast includes the firm orders. Use the larger of the two figures to protect demand if orders exceed the estimate. Adding both would reserve the same 700 twice.

A local policy protects another 100 units at the end of the horizon. Total protected need is therefore 1,000. Check whether the stock field is already net of reservations. Here it contains all usable stock before these commitments. The calculation assumes one item, one revision and one location.

## Separate two decisions

There are 1,200 usable pieces today. Subtract 1,000 and the current surplus is 200. A committed delivery adds another 200 and brings the projected surplus to 400. At AUD 25 per unit the projected exposure is AUD 10,000. Only AUD 5,000 of that amount is currently above the protected requirement on the shelf.

If the buyer cancels the incoming 200 and the second site takes 400, the site finishes with 800 against a need of 1,000. Both people acted on the same apparent opportunity. Record each accepted change against one shared plan and recalculate before offering another quantity.

## Check the sequence inside the quarter

A positive closing balance can conceal a short week. Place every dated issue and receipt on a timeline. Begin with the usable count and update after each event. If a proposed transfer makes an intermediate balance unacceptable, reduce it or defer the movement. The quarterly calculation cannot determine a safe dispatch date on its own.

In a real review record the forecast version, who confirmed that it includes firm orders, the protection policy and the incoming purchase line. Ask the buyer which part of the commitment can actually be changed. Record any fee beside the proposal.

The sheets show positive surplus only. A zero can mean exactly balanced or a shortage. Recover the signed closing position by adding inbound to on hand and subtracting need. Use that calculation whenever the final column reads zero, then identify the earliest date that needs attention.

Check current and projected surplus under an inclusive forecast. See the [BIZOMAT guide](/tools/excess-stock/) for the inputs and use the [calculator](/tools/?tool=excess-stock) to check the applicable step.

Review the preceding method in [Identify slow moving stock](/reados/publications/excess-and-obsolete-inventory-management/identify-slow-moving-stock/).

```figure
type: layers
title: From demand basis to excess units
caption: Separate releasable stock today from a projected surplus after protected demand and confirmed receipts.
- Record | Demand basis
- Calculate | Stock required
- Check | Excess units
```

```figure
type: svg
title: A tight opening balance
caption: Projected units against on hand in the a tight opening balance worksheet. Lines connect simulated observations.
alt: The plotted values range from 0.00000 to 600.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Projected units</text>
<text class="txs" x="3" y="70">672.00</text>
<text class="txs" x="3" y="178">-72.00</text>
<text class="txs" x="82" y="193">800.0</text>
<text class="txs" x="388" y="193">1400.0</text>
<text class="txs" x="172" y="220">On hand</text>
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

## Record A · A tight opening balance

At what point does projected surplus first appear while current surplus remains zero? Can the team send that quantity away immediately?

| Trial | On hand | Inbound | Forecast | Firm | Reserve | Need | Free now | Projected |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 800 | 200 | 900 | 700 | 100 | 1000 | 0 | 0 |
| 2 | 825 | 200 | 900 | 700 | 100 | 1000 | 0 | 25 |
| 3 | 850 | 200 | 900 | 700 | 100 | 1000 | 0 | 50 |
| 4 | 875 | 200 | 900 | 700 | 100 | 1000 | 0 | 75 |
| 5 | 900 | 200 | 900 | 700 | 100 | 1000 | 0 | 100 |
| 6 | 925 | 200 | 900 | 700 | 100 | 1000 | 0 | 125 |
| 7 | 950 | 200 | 900 | 700 | 100 | 1000 | 0 | 150 |
| 8 | 975 | 200 | 900 | 700 | 100 | 1000 | 0 | 175 |
| 9 | 1000 | 200 | 900 | 700 | 100 | 1000 | 0 | 200 |
| 10 | 1025 | 200 | 900 | 700 | 100 | 1000 | 25 | 225 |
| 11 | 1050 | 200 | 900 | 700 | 100 | 1000 | 50 | 250 |
| 12 | 1075 | 200 | 900 | 700 | 100 | 1000 | 75 | 275 |
| 13 | 1100 | 200 | 900 | 700 | 100 | 1000 | 100 | 300 |
| 14 | 1125 | 200 | 900 | 700 | 100 | 1000 | 125 | 325 |
| 15 | 1150 | 200 | 900 | 700 | 100 | 1000 | 150 | 350 |
| 16 | 1175 | 200 | 900 | 700 | 100 | 1000 | 175 | 375 |
| 17 | 1200 | 200 | 900 | 700 | 100 | 1000 | 200 | 400 |
| 18 | 1225 | 200 | 900 | 700 | 100 | 1000 | 225 | 425 |
| 19 | 1250 | 200 | 900 | 700 | 100 | 1000 | 250 | 450 |
| 20 | 1275 | 200 | 900 | 700 | 100 | 1000 | 275 | 475 |
| 21 | 1300 | 200 | 900 | 700 | 100 | 1000 | 300 | 500 |
| 22 | 1325 | 200 | 900 | 700 | 100 | 1000 | 325 | 525 |
| 23 | 1350 | 200 | 900 | 700 | 100 | 1000 | 350 | 550 |
| 24 | 1375 | 200 | 900 | 700 | 100 | 1000 | 375 | 575 |
| 25 | 1400 | 200 | 900 | 700 | 100 | 1000 | 400 | 600 |


### Interpretation

Trial 2 opens with 825. With 200 coming in, closing supply exceeds the 1,000 requirement by 25. Opening stock still falls short by 175. A transfer before receipt could make matters worse. Confirm the receipt and time the needs before promising any units.

## Record B · An order that can be reduced

Compare the case with 200 incoming to one with no further deliveries. Quantify the effect of removing that purchase line from the plan.

| Trial | On hand | Inbound | Forecast | Firm | Reserve | Need | Free now | Projected |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 1200 | 0 | 900 | 700 | 100 | 1000 | 200 | 200 |
| 2 | 1200 | 25 | 900 | 700 | 100 | 1000 | 200 | 225 |
| 3 | 1200 | 50 | 900 | 700 | 100 | 1000 | 200 | 250 |
| 4 | 1200 | 75 | 900 | 700 | 100 | 1000 | 200 | 275 |
| 5 | 1200 | 100 | 900 | 700 | 100 | 1000 | 200 | 300 |
| 6 | 1200 | 125 | 900 | 700 | 100 | 1000 | 200 | 325 |
| 7 | 1200 | 150 | 900 | 700 | 100 | 1000 | 200 | 350 |
| 8 | 1200 | 175 | 900 | 700 | 100 | 1000 | 200 | 375 |
| 9 | 1200 | 200 | 900 | 700 | 100 | 1000 | 200 | 400 |
| 10 | 1200 | 225 | 900 | 700 | 100 | 1000 | 200 | 425 |
| 11 | 1200 | 250 | 900 | 700 | 100 | 1000 | 200 | 450 |
| 12 | 1200 | 275 | 900 | 700 | 100 | 1000 | 200 | 475 |
| 13 | 1200 | 300 | 900 | 700 | 100 | 1000 | 200 | 500 |
| 14 | 1200 | 325 | 900 | 700 | 100 | 1000 | 200 | 525 |
| 15 | 1200 | 350 | 900 | 700 | 100 | 1000 | 200 | 550 |
| 16 | 1200 | 375 | 900 | 700 | 100 | 1000 | 200 | 575 |
| 17 | 1200 | 400 | 900 | 700 | 100 | 1000 | 200 | 600 |
| 18 | 1200 | 425 | 900 | 700 | 100 | 1000 | 200 | 625 |
| 19 | 1200 | 450 | 900 | 700 | 100 | 1000 | 200 | 650 |
| 20 | 1200 | 475 | 900 | 700 | 100 | 1000 | 200 | 675 |
| 21 | 1200 | 500 | 900 | 700 | 100 | 1000 | 200 | 700 |
| 22 | 1200 | 525 | 900 | 700 | 100 | 1000 | 200 | 725 |
| 23 | 1200 | 550 | 900 | 700 | 100 | 1000 | 200 | 750 |
| 24 | 1200 | 575 | 900 | 700 | 100 | 1000 | 200 | 775 |
| 25 | 1200 | 600 | 900 | 700 | 100 | 1000 | 200 | 800 |


### Interpretation

Trial 9 projects 400 surplus and trial 1 projects 200. Current surplus stays at 200. Reducing the order avoids adding 200 more and leaves the existing excess to resolve. Check for cancellation charges before recording any benefit from the proposed change.

## Exercise · Customer demand takes over

Find the forecast range where projected surplus remains flat. Explain the first reduction and calculate the value of that step at AUD 25 per unit.

| Trial | On hand | Inbound | Forecast | Firm | Reserve | Need | Free now | Projected |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 1200 | 200 | 600 | 700 | 100 | 800 | 400 | 600 |
| 2 | 1200 | 200 | 625 | 700 | 100 | 800 | 400 | 600 |
| 3 | 1200 | 200 | 650 | 700 | 100 | 800 | 400 | 600 |
| 4 | 1200 | 200 | 675 | 700 | 100 | 800 | 400 | 600 |
| 5 | 1200 | 200 | 700 | 700 | 100 | 800 | 400 | 600 |
| 6 | 1200 | 200 | 725 | 700 | 100 | 825 | 375 | 575 |
| 7 | 1200 | 200 | 750 | 700 | 100 | 850 | 350 | 550 |
| 8 | 1200 | 200 | 775 | 700 | 100 | 875 | 325 | 525 |
| 9 | 1200 | 200 | 800 | 700 | 100 | 900 | 300 | 500 |
| 10 | 1200 | 200 | 825 | 700 | 100 | 925 | 275 | 475 |
| 11 | 1200 | 200 | 850 | 700 | 100 | 950 | 250 | 450 |
| 12 | 1200 | 200 | 875 | 700 | 100 | 975 | 225 | 425 |
| 13 | 1200 | 200 | 900 | 700 | 100 | 1000 | 200 | 400 |
| 14 | 1200 | 200 | 925 | 700 | 100 | 1025 | 175 | 375 |
| 15 | 1200 | 200 | 950 | 700 | 100 | 1050 | 150 | 350 |
| 16 | 1200 | 200 | 975 | 700 | 100 | 1075 | 125 | 325 |
| 17 | 1200 | 200 | 1000 | 700 | 100 | 1100 | 100 | 300 |
| 18 | 1200 | 200 | 1025 | 700 | 100 | 1125 | 75 | 275 |
| 19 | 1200 | 200 | 1050 | 700 | 100 | 1150 | 50 | 250 |
| 20 | 1200 | 200 | 1075 | 700 | 100 | 1175 | 25 | 225 |
| 21 | 1200 | 200 | 1100 | 700 | 100 | 1200 | 0 | 200 |
| 22 | 1200 | 200 | 1125 | 700 | 100 | 1225 | 0 | 175 |
| 23 | 1200 | 200 | 1150 | 700 | 100 | 1250 | 0 | 150 |
| 24 | 1200 | 200 | 1175 | 700 | 100 | 1275 | 0 | 125 |
| 25 | 1200 | 200 | 1200 | 700 | 100 | 1300 | 0 | 100 |


### Worked answer

Trials 1 through 5 have forecasts at or below 700. Firm demand sets the floor and 600 remain after reserve. Trial 6 lifts the forecast to 725 and reduces projected excess to 575. The 25 unit change is worth AUD 625 at the stated unit cost.
