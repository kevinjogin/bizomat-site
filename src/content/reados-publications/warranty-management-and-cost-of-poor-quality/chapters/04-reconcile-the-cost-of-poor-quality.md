---
book: warranty-management-and-cost-of-poor-quality
chapterSlug: reconcile-the-cost-of-poor-quality
order: 4
title: "Reconcile the cost of poor quality"
description: "Combine internal and external failure costs while removing duplicate charges on matched transactions."
draft: false
---

The monthly cost report includes a freight invoice in the returns register. The same invoice appears inside a warranty service statement. Both owners can show a real document. The question is how much the business spent once the two views are joined.

```figure
type: svg
title: Failure costs
caption: Illustrative values in AUD. Each bar uses the same scale.
alt: Combined 16500, Internal 6000, External 10500.
viewbox: 0 0 500 225
body:
<text class="txs" x="10" y="35">Combined</text>
<path class="la" d="M180 31h235.00"/>
<text class="txs" x="430" y="35">16500</text>
<text class="txs" x="10" y="85">Internal</text>
<path class="la" d="M180 81h85.45"/>
<text class="txs" x="430" y="85">6000</text>
<text class="txs" x="10" y="135">External</text>
<path class="la" d="M180 131h149.55"/>
<text class="txs" x="430" y="135">10500</text>
```

## Build the internal subtotal

Start with the costs of failures identified before delivery. In the exercise the net scrap loss is AUD 4,200 after salvage. Extra labour and materials for internal rework add AUD 1,800. These records are distinct and give an internal failure subtotal of AUD 6,000.

Check whether a scrapped unit had already been reworked. If the scrap valuation includes that additional labour, remove the duplicate charge from one source before entering the figures. The calculator assumes internal amounts have already been reconciled.

## Match the external transactions

Return processing costs AUD 1,500 and the warranty statement totals AUD 9,500. An invoice line worth AUD 500 appears in both. Match the supplier, invoice number, line reference and service event. Deduct the shared amount once from AUD 11,000 to obtain AUD 10,500.

Add internal and external subtotals to reach AUD 16,500. External failures account for about 63.64 percent of this recorded amount. The calculation excludes routine inspection and prevention work. It also leaves later supplier settlements separate so the original cost of the failure remains visible.

## Test the invoice match

Two invoices for AUD 500 from the same courier could describe two different trips. An amount match can identify a candidate for review, but the linked transaction establishes whether the cost is duplicated. A single invoice can also contain several lines with only one repeated in another system.

Keep a reconciliation schedule with a source reference on each side and the amount removed. A reviewer should be able to add the shared AUD 500 back to the adjusted total and recover the sum of the four original buckets.

The cost records here belong to one expense period. Cases that generated those expenses can relate to earlier shipment groups. Before dividing a monthly expense by a shipment count, confirm the populations align. Otherwise present the monthly cost beside the cohort rate and explain the different observation windows.

Remove charges included in both return and warranty totals. See the [BIZOMAT guide](/tools/poor-quality-cost/) for the inputs and use the [calculator](/tools/?tool=poor-quality-cost) to check the applicable step.

Review the preceding method in [Measure failure frequency](/reados/publications/warranty-management-and-cost-of-poor-quality/measure-failure-frequency/).

```figure
type: layers
title: From cost records to net overlap correction
caption: Combine internal and external failure costs while removing duplicate charges on matched transactions.
- Record | Cost records
- Calculate | Failure subtotals
- Check | Net overlap correction
```

```figure
type: svg
title: A salvage correction
caption: Total against scrap in the a salvage correction worksheet. Lines connect simulated observations.
alt: The plotted values range from 15300.00000 to 17700.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Total</text>
<text class="txs" x="3" y="70">17988.00</text>
<text class="txs" x="3" y="178">15012.00</text>
<text class="txs" x="82" y="193">3000.0</text>
<text class="txs" x="388" y="193">5400.0</text>
<text class="txs" x="172" y="220">Scrap</text>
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

## Record A · A salvage correction

Compare trials 1 and 13. Calculate the effect on total losses when the net amount charged to scrap changes.

| Trial | Scrap | Rework | Returns | Warranty | Overlap | Internal | External | Total | External % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 3000 | 1800 | 1500 | 9500 | 500 | 4800 | 10500 | 15300 | 68.6275 |
| 2 | 3100 | 1800 | 1500 | 9500 | 500 | 4900 | 10500 | 15400 | 68.1818 |
| 3 | 3200 | 1800 | 1500 | 9500 | 500 | 5000 | 10500 | 15500 | 67.7419 |
| 4 | 3300 | 1800 | 1500 | 9500 | 500 | 5100 | 10500 | 15600 | 67.3077 |
| 5 | 3400 | 1800 | 1500 | 9500 | 500 | 5200 | 10500 | 15700 | 66.879 |
| 6 | 3500 | 1800 | 1500 | 9500 | 500 | 5300 | 10500 | 15800 | 66.4557 |
| 7 | 3600 | 1800 | 1500 | 9500 | 500 | 5400 | 10500 | 15900 | 66.0377 |
| 8 | 3700 | 1800 | 1500 | 9500 | 500 | 5500 | 10500 | 16000 | 65.625 |
| 9 | 3800 | 1800 | 1500 | 9500 | 500 | 5600 | 10500 | 16100 | 65.2174 |
| 10 | 3900 | 1800 | 1500 | 9500 | 500 | 5700 | 10500 | 16200 | 64.8148 |
| 11 | 4000 | 1800 | 1500 | 9500 | 500 | 5800 | 10500 | 16300 | 64.4172 |
| 12 | 4100 | 1800 | 1500 | 9500 | 500 | 5900 | 10500 | 16400 | 64.0244 |
| 13 | 4200 | 1800 | 1500 | 9500 | 500 | 6000 | 10500 | 16500 | 63.6364 |
| 14 | 4300 | 1800 | 1500 | 9500 | 500 | 6100 | 10500 | 16600 | 63.253 |
| 15 | 4400 | 1800 | 1500 | 9500 | 500 | 6200 | 10500 | 16700 | 62.8743 |
| 16 | 4500 | 1800 | 1500 | 9500 | 500 | 6300 | 10500 | 16800 | 62.5 |
| 17 | 4600 | 1800 | 1500 | 9500 | 500 | 6400 | 10500 | 16900 | 62.1302 |
| 18 | 4700 | 1800 | 1500 | 9500 | 500 | 6500 | 10500 | 17000 | 61.7647 |
| 19 | 4800 | 1800 | 1500 | 9500 | 500 | 6600 | 10500 | 17100 | 61.4035 |
| 20 | 4900 | 1800 | 1500 | 9500 | 500 | 6700 | 10500 | 17200 | 61.0465 |
| 21 | 5000 | 1800 | 1500 | 9500 | 500 | 6800 | 10500 | 17300 | 60.6936 |
| 22 | 5100 | 1800 | 1500 | 9500 | 500 | 6900 | 10500 | 17400 | 60.3448 |
| 23 | 5200 | 1800 | 1500 | 9500 | 500 | 7000 | 10500 | 17500 | 60.0 |
| 24 | 5300 | 1800 | 1500 | 9500 | 500 | 7100 | 10500 | 17600 | 59.6591 |
| 25 | 5400 | 1800 | 1500 | 9500 | 500 | 7200 | 10500 | 17700 | 59.322 |


### Interpretation

The two results for total are 15,300 and 16,500. The difference is entirely internal. Check whether the revised amount already includes proceeds from salvage. Deducting the same proceeds again elsewhere would understate the loss.

## Record B · Overtime on corrections

Start at the centre row and test trial 25. An additional rework shift appears in the labour report. What changes in the combined total and which amount stays fixed?

| Trial | Scrap | Rework | Returns | Warranty | Overlap | Internal | External | Total | External % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 4200 | 1200 | 1500 | 9500 | 500 | 5400 | 10500 | 15900 | 66.0377 |
| 2 | 4200 | 1250 | 1500 | 9500 | 500 | 5450 | 10500 | 15950 | 65.8307 |
| 3 | 4200 | 1300 | 1500 | 9500 | 500 | 5500 | 10500 | 16000 | 65.625 |
| 4 | 4200 | 1350 | 1500 | 9500 | 500 | 5550 | 10500 | 16050 | 65.4206 |
| 5 | 4200 | 1400 | 1500 | 9500 | 500 | 5600 | 10500 | 16100 | 65.2174 |
| 6 | 4200 | 1450 | 1500 | 9500 | 500 | 5650 | 10500 | 16150 | 65.0155 |
| 7 | 4200 | 1500 | 1500 | 9500 | 500 | 5700 | 10500 | 16200 | 64.8148 |
| 8 | 4200 | 1550 | 1500 | 9500 | 500 | 5750 | 10500 | 16250 | 64.6154 |
| 9 | 4200 | 1600 | 1500 | 9500 | 500 | 5800 | 10500 | 16300 | 64.4172 |
| 10 | 4200 | 1650 | 1500 | 9500 | 500 | 5850 | 10500 | 16350 | 64.2202 |
| 11 | 4200 | 1700 | 1500 | 9500 | 500 | 5900 | 10500 | 16400 | 64.0244 |
| 12 | 4200 | 1750 | 1500 | 9500 | 500 | 5950 | 10500 | 16450 | 63.8298 |
| 13 | 4200 | 1800 | 1500 | 9500 | 500 | 6000 | 10500 | 16500 | 63.6364 |
| 14 | 4200 | 1850 | 1500 | 9500 | 500 | 6050 | 10500 | 16550 | 63.4441 |
| 15 | 4200 | 1900 | 1500 | 9500 | 500 | 6100 | 10500 | 16600 | 63.253 |
| 16 | 4200 | 1950 | 1500 | 9500 | 500 | 6150 | 10500 | 16650 | 63.0631 |
| 17 | 4200 | 2000 | 1500 | 9500 | 500 | 6200 | 10500 | 16700 | 62.8743 |
| 18 | 4200 | 2050 | 1500 | 9500 | 500 | 6250 | 10500 | 16750 | 62.6866 |
| 19 | 4200 | 2100 | 1500 | 9500 | 500 | 6300 | 10500 | 16800 | 62.5 |
| 20 | 4200 | 2150 | 1500 | 9500 | 500 | 6350 | 10500 | 16850 | 62.3145 |
| 21 | 4200 | 2200 | 1500 | 9500 | 500 | 6400 | 10500 | 16900 | 62.1302 |
| 22 | 4200 | 2250 | 1500 | 9500 | 500 | 6450 | 10500 | 16950 | 61.9469 |
| 23 | 4200 | 2300 | 1500 | 9500 | 500 | 6500 | 10500 | 17000 | 61.7647 |
| 24 | 4200 | 2350 | 1500 | 9500 | 500 | 6550 | 10500 | 17050 | 61.5836 |
| 25 | 4200 | 2400 | 1500 | 9500 | 500 | 6600 | 10500 | 17100 | 61.4035 |


### Interpretation

With the input for rework set to 2,400, the result for total is 17,100 compared with 16,500 in trial 13. An extra AUD 600 increases internal cost by AUD 600. External cost remains AUD 10,500. Confirm that these labour entries are additional correction work and that the same hours are absent from the scrap valuation.

## Exercise · Freight reclassification

Cover the result columns in trials 7 and 19. Return freight increases while the matched overlap remains fixed. Compare the total cost in both records.

| Trial | Scrap | Rework | Returns | Warranty | Overlap | Internal | External | Total | External % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 4200 | 1800 | 900 | 9500 | 500 | 6000 | 9900 | 15900 | 62.2642 |
| 2 | 4200 | 1800 | 950 | 9500 | 500 | 6000 | 9950 | 15950 | 62.3824 |
| 3 | 4200 | 1800 | 1000 | 9500 | 500 | 6000 | 10000 | 16000 | 62.5 |
| 4 | 4200 | 1800 | 1050 | 9500 | 500 | 6000 | 10050 | 16050 | 62.6168 |
| 5 | 4200 | 1800 | 1100 | 9500 | 500 | 6000 | 10100 | 16100 | 62.7329 |
| 6 | 4200 | 1800 | 1150 | 9500 | 500 | 6000 | 10150 | 16150 | 62.8483 |
| 7 | 4200 | 1800 | 1200 | 9500 | 500 | 6000 | 10200 | 16200 | 62.963 |
| 8 | 4200 | 1800 | 1250 | 9500 | 500 | 6000 | 10250 | 16250 | 63.0769 |
| 9 | 4200 | 1800 | 1300 | 9500 | 500 | 6000 | 10300 | 16300 | 63.1902 |
| 10 | 4200 | 1800 | 1350 | 9500 | 500 | 6000 | 10350 | 16350 | 63.3028 |
| 11 | 4200 | 1800 | 1400 | 9500 | 500 | 6000 | 10400 | 16400 | 63.4146 |
| 12 | 4200 | 1800 | 1450 | 9500 | 500 | 6000 | 10450 | 16450 | 63.5258 |
| 13 | 4200 | 1800 | 1500 | 9500 | 500 | 6000 | 10500 | 16500 | 63.6364 |
| 14 | 4200 | 1800 | 1550 | 9500 | 500 | 6000 | 10550 | 16550 | 63.7462 |
| 15 | 4200 | 1800 | 1600 | 9500 | 500 | 6000 | 10600 | 16600 | 63.8554 |
| 16 | 4200 | 1800 | 1650 | 9500 | 500 | 6000 | 10650 | 16650 | 63.964 |
| 17 | 4200 | 1800 | 1700 | 9500 | 500 | 6000 | 10700 | 16700 | 64.0719 |
| 18 | 4200 | 1800 | 1750 | 9500 | 500 | 6000 | 10750 | 16750 | 64.1791 |
| 19 | 4200 | 1800 | 1800 | 9500 | 500 | 6000 | 10800 | 16800 | 64.2857 |
| 20 | 4200 | 1800 | 1850 | 9500 | 500 | 6000 | 10850 | 16850 | 64.3917 |
| 21 | 4200 | 1800 | 1900 | 9500 | 500 | 6000 | 10900 | 16900 | 64.497 |
| 22 | 4200 | 1800 | 1950 | 9500 | 500 | 6000 | 10950 | 16950 | 64.6018 |
| 23 | 4200 | 1800 | 2000 | 9500 | 500 | 6000 | 11000 | 17000 | 64.7059 |
| 24 | 4200 | 1800 | 2050 | 9500 | 500 | 6000 | 11050 | 17050 | 64.8094 |
| 25 | 4200 | 1800 | 2100 | 9500 | 500 | 6000 | 11100 | 17100 | 64.9123 |


### Worked answer

Trial 7 gives 16,200 for total. Trial 19 gives 16,800. The difference is AUD 600 if all incremental freight is unique. If the warranty statement also contains those invoices, update the shared amount at the same time. Verify invoice line references before signing off the revised report.
