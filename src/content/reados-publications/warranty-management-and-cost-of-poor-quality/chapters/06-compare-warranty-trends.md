---
book: warranty-management-and-cost-of-poor-quality
chapterSlug: compare-warranty-trends
order: 6
title: "Compare warranty trends"
description: "Compare shipment groups at equal ages and separate changes in volume from changes in observed failure rates."
draft: false
---

A later shipment group produces 125 confirmed failed units against 320 in the original group. A manager sees a reduction of 195 and asks whether the process change deserves the credit. Jo checks the shipment volumes before drawing a conclusion.

## Give both groups the same time

The older group contained 50,000 handles. The newer group contains 25,000. Both have completed the same ninety day observation window with the same allowance for claim entry. Use distinct failed units from each group. Confirm the newer file includes the same service channels and the same symptom definitions.

The original rate was 320 divided by 50,000 or 0.64 percent. The new rate is 125 divided by 25,000 or 0.5 percent. The absolute change is a reduction of 0.14 percentage points. A statement of percentage change should distinguish that difference from the proportional reduction.

## Translate the difference into units

Apply the older rate to the new shipment volume. Multiplying 25,000 by 0.0064 gives 160 expected failures at the old observed rate. The actual number is 125. Subtract expected from actual to get negative 35. This is thirty five fewer observed failures than the comparison suggests.

The expectation is a calculation and may include a fraction. Keep the fraction through the subtraction. A fractional expected count can be meaningful even when the actual register contains only whole units.

## Investigate competing explanations

Split each group by product version and customer type. A later order might contain more standard handles and fewer specialised versions. If the specialised version usually attracts more claims, the overall rate can fall even when neither version improved.

Check whether a service backlog delayed entry of the most recent cases. Rerun the comparison after the agreed reporting delay and retain both extracts. A corrected baseline can also move the difference without changing a single new product.

The following sheets change new volume, new confirmed faults and historical faults separately. Faults here means distinct failed products. The final column converts the new rate to a per million basis. Use the direction of the difference to choose a follow up question. These descriptive comparisons alone cannot attribute causation to a specific change.

Review the preceding method in [Track supplier recovery](/reados/publications/warranty-management-and-cost-of-poor-quality/track-supplier-recovery/).

```figure
type: layers
title: From matched cohorts to difference in units
caption: Compare shipment groups at equal ages and separate changes in volume from changes in observed failure rates.
- Record | Matched cohorts
- Calculate | Expected failures
- Check | Difference in units
```

```figure
type: svg
title: A smaller cohort
caption: Difference against new units in the a smaller cohort worksheet. Lines connect simulated observations.
alt: The plotted values range from -73.40000 to 3.40000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Difference</text>
<text class="txs" x="3" y="70">12.62</text>
<text class="txs" x="3" y="178">-82.62</text>
<text class="txs" x="82" y="193">19000.0</text>
<text class="txs" x="388" y="193">31000.0</text>
<text class="txs" x="172" y="220">New units</text>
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

## Record A · A smaller cohort

Compare trials 1 and 13. Compare actual failures with the old rate applied to each new shipment volume. Does the sign change?

| Trial | New units | New faults | Old faults | Old units | Old % | New % | Expected | Difference | New ppm |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 19000 | 125 | 320 | 50000 | 0.64 | 0.6579 | 121.6 | 3.4 | 6578.9474 |
| 2 | 19500 | 125 | 320 | 50000 | 0.64 | 0.641 | 124.8 | 0.2 | 6410.2564 |
| 3 | 20000 | 125 | 320 | 50000 | 0.64 | 0.625 | 128.0 | -3.0 | 6250.0 |
| 4 | 20500 | 125 | 320 | 50000 | 0.64 | 0.6098 | 131.2 | -6.2 | 6097.561 |
| 5 | 21000 | 125 | 320 | 50000 | 0.64 | 0.5952 | 134.4 | -9.4 | 5952.381 |
| 6 | 21500 | 125 | 320 | 50000 | 0.64 | 0.5814 | 137.6 | -12.6 | 5813.9535 |
| 7 | 22000 | 125 | 320 | 50000 | 0.64 | 0.5682 | 140.8 | -15.8 | 5681.8182 |
| 8 | 22500 | 125 | 320 | 50000 | 0.64 | 0.5556 | 144.0 | -19.0 | 5555.5556 |
| 9 | 23000 | 125 | 320 | 50000 | 0.64 | 0.5435 | 147.2 | -22.2 | 5434.7826 |
| 10 | 23500 | 125 | 320 | 50000 | 0.64 | 0.5319 | 150.4 | -25.4 | 5319.1489 |
| 11 | 24000 | 125 | 320 | 50000 | 0.64 | 0.5208 | 153.6 | -28.6 | 5208.3333 |
| 12 | 24500 | 125 | 320 | 50000 | 0.64 | 0.5102 | 156.8 | -31.8 | 5102.0408 |
| 13 | 25000 | 125 | 320 | 50000 | 0.64 | 0.5 | 160.0 | -35.0 | 5000.0 |
| 14 | 25500 | 125 | 320 | 50000 | 0.64 | 0.4902 | 163.2 | -38.2 | 4901.9608 |
| 15 | 26000 | 125 | 320 | 50000 | 0.64 | 0.4808 | 166.4 | -41.4 | 4807.6923 |
| 16 | 26500 | 125 | 320 | 50000 | 0.64 | 0.4717 | 169.6 | -44.6 | 4716.9811 |
| 17 | 27000 | 125 | 320 | 50000 | 0.64 | 0.463 | 172.8 | -47.8 | 4629.6296 |
| 18 | 27500 | 125 | 320 | 50000 | 0.64 | 0.4545 | 176.0 | -51.0 | 4545.4545 |
| 19 | 28000 | 125 | 320 | 50000 | 0.64 | 0.4464 | 179.2 | -54.2 | 4464.2857 |
| 20 | 28500 | 125 | 320 | 50000 | 0.64 | 0.4386 | 182.4 | -57.4 | 4385.9649 |
| 21 | 29000 | 125 | 320 | 50000 | 0.64 | 0.431 | 185.6 | -60.6 | 4310.3448 |
| 22 | 29500 | 125 | 320 | 50000 | 0.64 | 0.4237 | 188.8 | -63.8 | 4237.2881 |
| 23 | 30000 | 125 | 320 | 50000 | 0.64 | 0.4167 | 192.0 | -67.0 | 4166.6667 |
| 24 | 30500 | 125 | 320 | 50000 | 0.64 | 0.4098 | 195.2 | -70.2 | 4098.3607 |
| 25 | 31000 | 125 | 320 | 50000 | 0.64 | 0.4032 | 198.4 | -73.4 | 4032.2581 |


### Interpretation

The two results for difference are 3.4 and -35. At 19,000 shipments the old rate predicts 121.6 failures, slightly below 125. At 25,000 it predicts 160. A fixed failure count can change from above to below expectation when the population changes.

## Record B · Delayed reports

Start at the centre row and test trial 25. Additional confirmed failures arrive before the matched observation window closes. How far above or below the baseline is the revised result?

| Trial | New units | New faults | Old faults | Old units | Old % | New % | Expected | Difference | New ppm |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 25000 | 65 | 320 | 50000 | 0.64 | 0.26 | 160.0 | -95.0 | 2600.0 |
| 2 | 25000 | 70 | 320 | 50000 | 0.64 | 0.28 | 160.0 | -90.0 | 2800.0 |
| 3 | 25000 | 75 | 320 | 50000 | 0.64 | 0.3 | 160.0 | -85.0 | 3000.0 |
| 4 | 25000 | 80 | 320 | 50000 | 0.64 | 0.32 | 160.0 | -80.0 | 3200.0 |
| 5 | 25000 | 85 | 320 | 50000 | 0.64 | 0.34 | 160.0 | -75.0 | 3400.0 |
| 6 | 25000 | 90 | 320 | 50000 | 0.64 | 0.36 | 160.0 | -70.0 | 3600.0 |
| 7 | 25000 | 95 | 320 | 50000 | 0.64 | 0.38 | 160.0 | -65.0 | 3800.0 |
| 8 | 25000 | 100 | 320 | 50000 | 0.64 | 0.4 | 160.0 | -60.0 | 4000.0 |
| 9 | 25000 | 105 | 320 | 50000 | 0.64 | 0.42 | 160.0 | -55.0 | 4200.0 |
| 10 | 25000 | 110 | 320 | 50000 | 0.64 | 0.44 | 160.0 | -50.0 | 4400.0 |
| 11 | 25000 | 115 | 320 | 50000 | 0.64 | 0.46 | 160.0 | -45.0 | 4600.0 |
| 12 | 25000 | 120 | 320 | 50000 | 0.64 | 0.48 | 160.0 | -40.0 | 4800.0 |
| 13 | 25000 | 125 | 320 | 50000 | 0.64 | 0.5 | 160.0 | -35.0 | 5000.0 |
| 14 | 25000 | 130 | 320 | 50000 | 0.64 | 0.52 | 160.0 | -30.0 | 5200.0 |
| 15 | 25000 | 135 | 320 | 50000 | 0.64 | 0.54 | 160.0 | -25.0 | 5400.0 |
| 16 | 25000 | 140 | 320 | 50000 | 0.64 | 0.56 | 160.0 | -20.0 | 5600.0 |
| 17 | 25000 | 145 | 320 | 50000 | 0.64 | 0.58 | 160.0 | -15.0 | 5800.0 |
| 18 | 25000 | 150 | 320 | 50000 | 0.64 | 0.6 | 160.0 | -10.0 | 6000.0 |
| 19 | 25000 | 155 | 320 | 50000 | 0.64 | 0.62 | 160.0 | -5.0 | 6200.0 |
| 20 | 25000 | 160 | 320 | 50000 | 0.64 | 0.64 | 160.0 | 0.0 | 6400.0 |
| 21 | 25000 | 165 | 320 | 50000 | 0.64 | 0.66 | 160.0 | 5.0 | 6600.0 |
| 22 | 25000 | 170 | 320 | 50000 | 0.64 | 0.68 | 160.0 | 10.0 | 6800.0 |
| 23 | 25000 | 175 | 320 | 50000 | 0.64 | 0.7 | 160.0 | 15.0 | 7000.0 |
| 24 | 25000 | 180 | 320 | 50000 | 0.64 | 0.72 | 160.0 | 20.0 | 7200.0 |
| 25 | 25000 | 185 | 320 | 50000 | 0.64 | 0.74 | 160.0 | 25.0 | 7400.0 |


### Interpretation

With the input for new faults set to 185, the result for difference is 25 compared with -35 in trial 13. The extra sixty failures move the result from 35 below expectation to 25 above. Preserve the original extraction date and revise both cohorts under the same reporting delay rule.

## Exercise · A historical correction

Cover the result columns in trials 7 and 19. A revised baseline changes the expected count for the new cohort. Compare the differences and explain why this is not new performance.

| Trial | New units | New faults | Old faults | Old units | Old % | New % | Expected | Difference | New ppm |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 25000 | 125 | 200 | 50000 | 0.4 | 0.5 | 100.0 | 25.0 | 5000.0 |
| 2 | 25000 | 125 | 210 | 50000 | 0.42 | 0.5 | 105.0 | 20.0 | 5000.0 |
| 3 | 25000 | 125 | 220 | 50000 | 0.44 | 0.5 | 110.0 | 15.0 | 5000.0 |
| 4 | 25000 | 125 | 230 | 50000 | 0.46 | 0.5 | 115.0 | 10.0 | 5000.0 |
| 5 | 25000 | 125 | 240 | 50000 | 0.48 | 0.5 | 120.0 | 5.0 | 5000.0 |
| 6 | 25000 | 125 | 250 | 50000 | 0.5 | 0.5 | 125.0 | 0.0 | 5000.0 |
| 7 | 25000 | 125 | 260 | 50000 | 0.52 | 0.5 | 130.0 | -5.0 | 5000.0 |
| 8 | 25000 | 125 | 270 | 50000 | 0.54 | 0.5 | 135.0 | -10.0 | 5000.0 |
| 9 | 25000 | 125 | 280 | 50000 | 0.56 | 0.5 | 140.0 | -15.0 | 5000.0 |
| 10 | 25000 | 125 | 290 | 50000 | 0.58 | 0.5 | 145.0 | -20.0 | 5000.0 |
| 11 | 25000 | 125 | 300 | 50000 | 0.6 | 0.5 | 150.0 | -25.0 | 5000.0 |
| 12 | 25000 | 125 | 310 | 50000 | 0.62 | 0.5 | 155.0 | -30.0 | 5000.0 |
| 13 | 25000 | 125 | 320 | 50000 | 0.64 | 0.5 | 160.0 | -35.0 | 5000.0 |
| 14 | 25000 | 125 | 330 | 50000 | 0.66 | 0.5 | 165.0 | -40.0 | 5000.0 |
| 15 | 25000 | 125 | 340 | 50000 | 0.68 | 0.5 | 170.0 | -45.0 | 5000.0 |
| 16 | 25000 | 125 | 350 | 50000 | 0.7 | 0.5 | 175.0 | -50.0 | 5000.0 |
| 17 | 25000 | 125 | 360 | 50000 | 0.72 | 0.5 | 180.0 | -55.0 | 5000.0 |
| 18 | 25000 | 125 | 370 | 50000 | 0.74 | 0.5 | 185.0 | -60.0 | 5000.0 |
| 19 | 25000 | 125 | 380 | 50000 | 0.76 | 0.5 | 190.0 | -65.0 | 5000.0 |
| 20 | 25000 | 125 | 390 | 50000 | 0.78 | 0.5 | 195.0 | -70.0 | 5000.0 |
| 21 | 25000 | 125 | 400 | 50000 | 0.8 | 0.5 | 200.0 | -75.0 | 5000.0 |
| 22 | 25000 | 125 | 410 | 50000 | 0.82 | 0.5 | 205.0 | -80.0 | 5000.0 |
| 23 | 25000 | 125 | 420 | 50000 | 0.84 | 0.5 | 210.0 | -85.0 | 5000.0 |
| 24 | 25000 | 125 | 430 | 50000 | 0.86 | 0.5 | 215.0 | -90.0 | 5000.0 |
| 25 | 25000 | 125 | 440 | 50000 | 0.88 | 0.5 | 220.0 | -95.0 | 5000.0 |


### Worked answer

Trial 7 gives -5 for difference. Trial 19 gives -65. The old fault count increases by 120. At half the original shipment volume this increases expected faults by sixty. The actual 125 in the new group remain unchanged. Label the historical restatement separately.
