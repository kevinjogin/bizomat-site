---
book: excess-and-obsolete-inventory-management
chapterSlug: redistribute-stock-between-sites
order: 6
title: "Redistribute stock between sites"
description: "Limit a proposed transfer to verified demand and compare the cost with a local replacement order."
draft: false
---

Another workshop needs 140 pieces of a bracket that the first site has in surplus. It is tempting to put all 200 spare pieces on the truck. The receiving supervisor asks where the extra sixty would go and whether anyone has checked the purchase already on order.

## Verify the two ends

At source, confirm that the 200 are free after protected needs and that the proposed dispatch date works. At destination, verify the same revision, packaging unit and condition. Check that a local purchase can still be reduced. Where a purchase is already committed, identify the later demand the transfer would genuinely cover.

The quantity eligible for the exercise is the smaller of surplus and destination need. This gives 140 pieces. A transfer of all 200 could improve one site’s report while moving sixty unwanted pieces to another store. The group would still own them.

## Compare equivalent quantities

The local alternative costs AUD 25 per piece delivered. Avoiding 140 purchases saves AUD 3,500 of planned spending. Preparing the same quantity costs AUD 3 per piece, or AUD 420. Freight is AUD 260 for the consignment. Subtract both from the avoided purchase to give AUD 2,820.

Treat the original acquisition cost as common to both routes in this example. If another customer would pay for the stock, compare that opportunity separately. If a supplier charges to cancel the local order, include the charge before deciding. A fixed freight quote must cover the actual shipment size.

## Follow the stock beyond dispatch

Use one transfer reference on the source issue, carrier record and receiving transaction. Record the original receipt age as well as the transfer date. If only 136 arrive, the four missing pieces belong in an open transit investigation. A full source issue is insufficient evidence of a full receipt.

After receipt, check that the destination reduced its local purchase and eventually consumed the parts. An internal transfer alone does not reduce total company inventory. It can avoid another receipt into the group and enable later consumption. Report those events when they happen.

The worksheets assume no minimum pack, a single freight charge and an alternative purchase that is fully avoidable up to the quantity moved. The freight column changes by large steps in the last exercise so that a break point is visible. Read a negative net amount as an instruction to revisit the alternatives. Check timing and quality requirements even when a route appears attractive.

Review the preceding method in [Estimate carrying costs](/reados/publications/excess-and-obsolete-inventory-management/estimate-carrying-costs/).

```figure
type: layers
title: From site balances to net benefit
caption: Limit a proposed transfer to verified demand and compare the cost with a local replacement order.
- Record | Site balances
- Calculate | Transfer quantity
- Check | Net benefit
```

```figure
type: svg
title: Available at source
caption: Net benefit AUD against surplus in the available at source worksheet. Lines connect simulated observations.
alt: The plotted values range from 1060.00000 to 2820.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Net benefit AUD</text>
<text class="txs" x="3" y="70">3031.20</text>
<text class="txs" x="3" y="178">848.80</text>
<text class="txs" x="82" y="193">60.0</text>
<text class="txs" x="388" y="193">300.0</text>
<text class="txs" x="172" y="220">Surplus</text>
<path class="la" d="M90.00 164.55 L104.58 153.66 L119.17 142.77 L133.75 131.89 L148.33 121.00 L162.92 110.11 L177.50 99.23 L192.08 88.34 L206.67 77.45 L221.25 77.45 L235.83 77.45 L250.42 77.45 L265.00 77.45 L279.58 77.45 L294.17 77.45 L308.75 77.45 L323.33 77.45 L337.92 77.45 L352.50 77.45 L367.08 77.45 L381.67 77.45 L396.25 77.45 L410.83 77.45 L425.42 77.45 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="104.58" cy="153.66" r="3"/>
<circle class="bxa" cx="119.17" cy="142.77" r="3"/>
<circle class="bxa" cx="133.75" cy="131.89" r="3"/>
<circle class="bxa" cx="148.33" cy="121.00" r="3"/>
<circle class="bxa" cx="162.92" cy="110.11" r="3"/>
<circle class="bxa" cx="177.50" cy="99.23" r="3"/>
<circle class="bxa" cx="192.08" cy="88.34" r="3"/>
<circle class="bxa" cx="206.67" cy="77.45" r="3"/>
<circle class="bxa" cx="221.25" cy="77.45" r="3"/>
<circle class="bxa" cx="235.83" cy="77.45" r="3"/>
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

## Record A · Available at source

When does a larger source balance cease to improve the transfer benefit? What happens to the next ten units offered?

| Trial | Surplus | Site need | Freight AUD | Local AUD | Prep AUD | Move | Avoid AUD | Net AUD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 60 | 140 | 260 | 25 | 3 | 60 | 1500 | 1060 |
| 2 | 70 | 140 | 260 | 25 | 3 | 70 | 1750 | 1280 |
| 3 | 80 | 140 | 260 | 25 | 3 | 80 | 2000 | 1500 |
| 4 | 90 | 140 | 260 | 25 | 3 | 90 | 2250 | 1720 |
| 5 | 100 | 140 | 260 | 25 | 3 | 100 | 2500 | 1940 |
| 6 | 110 | 140 | 260 | 25 | 3 | 110 | 2750 | 2160 |
| 7 | 120 | 140 | 260 | 25 | 3 | 120 | 3000 | 2380 |
| 8 | 130 | 140 | 260 | 25 | 3 | 130 | 3250 | 2600 |
| 9 | 140 | 140 | 260 | 25 | 3 | 140 | 3500 | 2820 |
| 10 | 150 | 140 | 260 | 25 | 3 | 140 | 3500 | 2820 |
| 11 | 160 | 140 | 260 | 25 | 3 | 140 | 3500 | 2820 |
| 12 | 170 | 140 | 260 | 25 | 3 | 140 | 3500 | 2820 |
| 13 | 180 | 140 | 260 | 25 | 3 | 140 | 3500 | 2820 |
| 14 | 190 | 140 | 260 | 25 | 3 | 140 | 3500 | 2820 |
| 15 | 200 | 140 | 260 | 25 | 3 | 140 | 3500 | 2820 |
| 16 | 210 | 140 | 260 | 25 | 3 | 140 | 3500 | 2820 |
| 17 | 220 | 140 | 260 | 25 | 3 | 140 | 3500 | 2820 |
| 18 | 230 | 140 | 260 | 25 | 3 | 140 | 3500 | 2820 |
| 19 | 240 | 140 | 260 | 25 | 3 | 140 | 3500 | 2820 |
| 20 | 250 | 140 | 260 | 25 | 3 | 140 | 3500 | 2820 |
| 21 | 260 | 140 | 260 | 25 | 3 | 140 | 3500 | 2820 |
| 22 | 270 | 140 | 260 | 25 | 3 | 140 | 3500 | 2820 |
| 23 | 280 | 140 | 260 | 25 | 3 | 140 | 3500 | 2820 |
| 24 | 290 | 140 | 260 | 25 | 3 | 140 | 3500 | 2820 |
| 25 | 300 | 140 | 260 | 25 | 3 | 140 | 3500 | 2820 |


### Interpretation

Trial 9 supplies the full need of 140. Avoided purchases total AUD 3,500. After AUD 420 preparation and AUD 260 freight the benefit is AUD 2,820. Trial 10 gives the same result. The next ten units remain at source for another decision.

## Record B · A bigger destination request

If the destination revises its request to 230, how many units still need local supply? Calculate the transfer benefit on the part that can move.

| Trial | Surplus | Site need | Freight AUD | Local AUD | Prep AUD | Move | Avoid AUD | Net AUD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 200 | 40 | 260 | 25 | 3 | 40 | 1000 | 620 |
| 2 | 200 | 50 | 260 | 25 | 3 | 50 | 1250 | 840 |
| 3 | 200 | 60 | 260 | 25 | 3 | 60 | 1500 | 1060 |
| 4 | 200 | 70 | 260 | 25 | 3 | 70 | 1750 | 1280 |
| 5 | 200 | 80 | 260 | 25 | 3 | 80 | 2000 | 1500 |
| 6 | 200 | 90 | 260 | 25 | 3 | 90 | 2250 | 1720 |
| 7 | 200 | 100 | 260 | 25 | 3 | 100 | 2500 | 1940 |
| 8 | 200 | 110 | 260 | 25 | 3 | 110 | 2750 | 2160 |
| 9 | 200 | 120 | 260 | 25 | 3 | 120 | 3000 | 2380 |
| 10 | 200 | 130 | 260 | 25 | 3 | 130 | 3250 | 2600 |
| 11 | 200 | 140 | 260 | 25 | 3 | 140 | 3500 | 2820 |
| 12 | 200 | 150 | 260 | 25 | 3 | 150 | 3750 | 3040 |
| 13 | 200 | 160 | 260 | 25 | 3 | 160 | 4000 | 3260 |
| 14 | 200 | 170 | 260 | 25 | 3 | 170 | 4250 | 3480 |
| 15 | 200 | 180 | 260 | 25 | 3 | 180 | 4500 | 3700 |
| 16 | 200 | 190 | 260 | 25 | 3 | 190 | 4750 | 3920 |
| 17 | 200 | 200 | 260 | 25 | 3 | 200 | 5000 | 4140 |
| 18 | 200 | 210 | 260 | 25 | 3 | 200 | 5000 | 4140 |
| 19 | 200 | 220 | 260 | 25 | 3 | 200 | 5000 | 4140 |
| 20 | 200 | 230 | 260 | 25 | 3 | 200 | 5000 | 4140 |
| 21 | 200 | 240 | 260 | 25 | 3 | 200 | 5000 | 4140 |
| 22 | 200 | 250 | 260 | 25 | 3 | 200 | 5000 | 4140 |
| 23 | 200 | 260 | 260 | 25 | 3 | 200 | 5000 | 4140 |
| 24 | 200 | 270 | 260 | 25 | 3 | 200 | 5000 | 4140 |
| 25 | 200 | 280 | 260 | 25 | 3 | 200 | 5000 | 4140 |


### Interpretation

Trial 20 takes 200 from source and leaves 30 for local purchase. The avoided purchase is AUD 5,000, preparation costs AUD 600 and freight costs AUD 260. The difference is AUD 4,140. Exclude the unavoidable local balance from both sides of this comparison.

## Exercise · A remote destination

What is the highest displayed freight quote with a positive result? Estimate the exact threshold between rows.

| Trial | Surplus | Site need | Freight AUD | Local AUD | Prep AUD | Move | Avoid AUD | Net AUD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 200 | 140 | 100 | 25 | 3 | 140 | 3500 | 2980 |
| 2 | 200 | 140 | 250 | 25 | 3 | 140 | 3500 | 2830 |
| 3 | 200 | 140 | 400 | 25 | 3 | 140 | 3500 | 2680 |
| 4 | 200 | 140 | 550 | 25 | 3 | 140 | 3500 | 2530 |
| 5 | 200 | 140 | 700 | 25 | 3 | 140 | 3500 | 2380 |
| 6 | 200 | 140 | 850 | 25 | 3 | 140 | 3500 | 2230 |
| 7 | 200 | 140 | 1000 | 25 | 3 | 140 | 3500 | 2080 |
| 8 | 200 | 140 | 1150 | 25 | 3 | 140 | 3500 | 1930 |
| 9 | 200 | 140 | 1300 | 25 | 3 | 140 | 3500 | 1780 |
| 10 | 200 | 140 | 1450 | 25 | 3 | 140 | 3500 | 1630 |
| 11 | 200 | 140 | 1600 | 25 | 3 | 140 | 3500 | 1480 |
| 12 | 200 | 140 | 1750 | 25 | 3 | 140 | 3500 | 1330 |
| 13 | 200 | 140 | 1900 | 25 | 3 | 140 | 3500 | 1180 |
| 14 | 200 | 140 | 2050 | 25 | 3 | 140 | 3500 | 1030 |
| 15 | 200 | 140 | 2200 | 25 | 3 | 140 | 3500 | 880 |
| 16 | 200 | 140 | 2350 | 25 | 3 | 140 | 3500 | 730 |
| 17 | 200 | 140 | 2500 | 25 | 3 | 140 | 3500 | 580 |
| 18 | 200 | 140 | 2650 | 25 | 3 | 140 | 3500 | 430 |
| 19 | 200 | 140 | 2800 | 25 | 3 | 140 | 3500 | 280 |
| 20 | 200 | 140 | 2950 | 25 | 3 | 140 | 3500 | 130 |
| 21 | 200 | 140 | 3100 | 25 | 3 | 140 | 3500 | -20 |
| 22 | 200 | 140 | 3250 | 25 | 3 | 140 | 3500 | -170 |
| 23 | 200 | 140 | 3400 | 25 | 3 | 140 | 3500 | -320 |
| 24 | 200 | 140 | 3550 | 25 | 3 | 140 | 3500 | -470 |
| 25 | 200 | 140 | 3700 | 25 | 3 | 140 | 3500 | -620 |


### Worked answer

The available saving before freight is 140 times AUD 22, or AUD 3,080. Trial 20 charges AUD 2,950 and leaves AUD 130. Trial 21 charges AUD 3,100 and loses AUD 20. A quote equal to AUD 3,080 would leave no net benefit.
