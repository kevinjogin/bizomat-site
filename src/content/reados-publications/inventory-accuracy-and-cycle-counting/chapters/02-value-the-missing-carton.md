---
book: inventory-accuracy-and-cycle-counting
chapterSlug: value-the-missing-carton
order: 2
title: "Value the missing carton"
description: "Calculate signed quantity and value differences while preserving evidence of offsetting location errors."
draft: false
---

A supervisor recognises the missing carton value immediately. Each fitting carries an illustrative standard cost of A$2.50, so the difference appears to be A$60. Then a colleague counts the reserve rack and finds 124 pieces where the system expects one hundred. The supervisor crosses out the A$60 and writes zero.

Rosa keeps both figures. One describes the value difference across the two locations together. The other describes the discrepancy facing a person trying to pick from the shelf. A customer order requiring 490 pieces cannot be picked entirely from 476 simply because a second rack holds a surplus.

## Agree on the direction

Use counted quantity less recorded quantity throughout a stock variance report. A negative result indicates fewer pieces than recorded. A positive result indicates more. Keep the sign when multiplying by the standard unit cost. In the example all amounts use Australian dollars excluding GST and the same cost date.

A count of 476 against five hundred gives negative 24 pieces and negative A$60. For a relative comparison divide the signed difference by five hundred. The result is negative 4.8 percent. When recorded stock is zero, report the pieces and value and leave the percentage undefined. A shelf thought to be empty can still need investigation.

## Preserve both views of value

Reserve contributes positive A$60. Sum the two signed values to obtain zero. Sum their magnitudes to obtain A$120 of absolute record differences. The second figure counts both sides of a possible transfer. Calling it a loss of A$120 would misstate what the count established.

Retain each location in the working papers. For items with different costs, value the individual records before adding amounts. A surplus of one expensive component can cancel many low cost shortages in a signed total without making any of the missing components available.

## Decide which exception to review

The workshop examines absolute differences above two pieces for this fitting. It also escalates any discrepancy affecting a confirmed customer allocation. Those rules serve different purposes. A missing single piece can matter if it is the only one available to finish an order.

The worksheets isolate a quantity threshold. A row marked No means only that its absolute difference is within that particular limit. The result does not approve an adjustment. Rosa attaches the count evidence and the cost basis to the open investigation for the authorised reviewer.

Calculate a signed stock difference and its value at the selected unit cost. See the [BIZOMAT guide](/tools/stock-variance/) for the inputs and use the [calculator](/tools/?tool=stock-variance) to check the applicable step.

Review the preceding method in [Reconstruct the shelf balance](/reados/publications/inventory-accuracy-and-cycle-counting/reconstruct-the-shelf-balance/).

```figure
type: layers
title: From recorded units to signed value
caption: Calculate signed quantity and value differences while preserving evidence of offsetting location errors.
- Record | Recorded units
- Calculate | Verified units
- Check | Signed value
```

```figure
type: svg
title: Counted quantity
caption: Signed value AUD against count in the counted quantity worksheet. Lines connect simulated observations.
alt: The plotted values range from -120.00000 to 60.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Signed value AUD</text>
<text class="txs" x="3" y="70">81.60</text>
<text class="txs" x="3" y="178">-141.60</text>
<text class="txs" x="82" y="193">452.0</text>
<text class="txs" x="388" y="193">524.0</text>
<text class="txs" x="172" y="220">Count</text>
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

## Record A · Counted quantity

Identify the row for the observed count of 476. Then compare it with the row for 524. What would a report containing only the combined signed value show?

| Count | ERP | Physical | Unit AUD | Limit | Delta | Value AUD | Absolute AUD | Review |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 452 | 500 | 452 | 2.5 | 2 | -48 | -120 | 120 | Yes |
| 455 | 500 | 455 | 2.5 | 2 | -45 | -112.5 | 112.5 | Yes |
| 458 | 500 | 458 | 2.5 | 2 | -42 | -105 | 105 | Yes |
| 461 | 500 | 461 | 2.5 | 2 | -39 | -97.5 | 97.5 | Yes |
| 464 | 500 | 464 | 2.5 | 2 | -36 | -90 | 90 | Yes |
| 467 | 500 | 467 | 2.5 | 2 | -33 | -82.5 | 82.5 | Yes |
| 470 | 500 | 470 | 2.5 | 2 | -30 | -75 | 75 | Yes |
| 473 | 500 | 473 | 2.5 | 2 | -27 | -67.5 | 67.5 | Yes |
| 476 | 500 | 476 | 2.5 | 2 | -24 | -60 | 60 | Yes |
| 479 | 500 | 479 | 2.5 | 2 | -21 | -52.5 | 52.5 | Yes |
| 482 | 500 | 482 | 2.5 | 2 | -18 | -45 | 45 | Yes |
| 485 | 500 | 485 | 2.5 | 2 | -15 | -37.5 | 37.5 | Yes |
| 488 | 500 | 488 | 2.5 | 2 | -12 | -30 | 30 | Yes |
| 491 | 500 | 491 | 2.5 | 2 | -9 | -22.5 | 22.5 | Yes |
| 494 | 500 | 494 | 2.5 | 2 | -6 | -15 | 15 | Yes |
| 497 | 500 | 497 | 2.5 | 2 | -3 | -7.5 | 7.5 | Yes |
| 500 | 500 | 500 | 2.5 | 2 | 0 | 0 | 0 | No |
| 503 | 500 | 503 | 2.5 | 2 | 3 | 7.5 | 7.5 | Yes |
| 506 | 500 | 506 | 2.5 | 2 | 6 | 15 | 15 | Yes |
| 509 | 500 | 509 | 2.5 | 2 | 9 | 22.5 | 22.5 | Yes |
| 512 | 500 | 512 | 2.5 | 2 | 12 | 30 | 30 | Yes |
| 515 | 500 | 515 | 2.5 | 2 | 15 | 37.5 | 37.5 | Yes |
| 518 | 500 | 518 | 2.5 | 2 | 18 | 45 | 45 | Yes |
| 521 | 500 | 521 | 2.5 | 2 | 21 | 52.5 | 52.5 | Yes |
| 524 | 500 | 524 | 2.5 | 2 | 24 | 60 | 60 | Yes |


### Interpretation

The two differences are negative and positive 24 pieces. At A$2.50 each the signed values are negative and positive A$60. Their sum is zero. The sum of absolute values is A$120. These are alternative counts in this sheet. To illustrate offsetting differences treat them as two separate records with identical book quantities and costs.

## Record B · Unit cost changes

The accepted unit valuation changes from A$2.50 to A$3.75. Recalculate the shortage value. Which parts of the investigation should change and which should stay the same?

| AUD each | ERP | Physical | Unit AUD | Limit | Delta | Value AUD | Absolute AUD | Review |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 500 | 476 | 0 | 2 | -24 | 0 | 0 | Yes |
| 0.25 | 500 | 476 | 0.25 | 2 | -24 | -6 | 6 | Yes |
| 0.5 | 500 | 476 | 0.5 | 2 | -24 | -12 | 12 | Yes |
| 0.75 | 500 | 476 | 0.75 | 2 | -24 | -18 | 18 | Yes |
| 1 | 500 | 476 | 1 | 2 | -24 | -24 | 24 | Yes |
| 1.25 | 500 | 476 | 1.25 | 2 | -24 | -30 | 30 | Yes |
| 1.5 | 500 | 476 | 1.5 | 2 | -24 | -36 | 36 | Yes |
| 1.75 | 500 | 476 | 1.75 | 2 | -24 | -42 | 42 | Yes |
| 2 | 500 | 476 | 2 | 2 | -24 | -48 | 48 | Yes |
| 2.25 | 500 | 476 | 2.25 | 2 | -24 | -54 | 54 | Yes |
| 2.5 | 500 | 476 | 2.5 | 2 | -24 | -60 | 60 | Yes |
| 2.75 | 500 | 476 | 2.75 | 2 | -24 | -66 | 66 | Yes |
| 3 | 500 | 476 | 3 | 2 | -24 | -72 | 72 | Yes |
| 3.25 | 500 | 476 | 3.25 | 2 | -24 | -78 | 78 | Yes |
| 3.5 | 500 | 476 | 3.5 | 2 | -24 | -84 | 84 | Yes |
| 3.75 | 500 | 476 | 3.75 | 2 | -24 | -90 | 90 | Yes |
| 4 | 500 | 476 | 4 | 2 | -24 | -96 | 96 | Yes |
| 4.25 | 500 | 476 | 4.25 | 2 | -24 | -102 | 102 | Yes |
| 4.5 | 500 | 476 | 4.5 | 2 | -24 | -108 | 108 | Yes |
| 4.75 | 500 | 476 | 4.75 | 2 | -24 | -114 | 114 | Yes |
| 5 | 500 | 476 | 5 | 2 | -24 | -120 | 120 | Yes |
| 5.25 | 500 | 476 | 5.25 | 2 | -24 | -126 | 126 | Yes |
| 5.5 | 500 | 476 | 5.5 | 2 | -24 | -132 | 132 | Yes |
| 5.75 | 500 | 476 | 5.75 | 2 | -24 | -138 | 138 | Yes |
| 6 | 500 | 476 | 6 | 2 | -24 | -144 | 144 | Yes |


### Interpretation

The absolute value rises from A$60 to A$90 because the same 24 missing pieces are being valued at a higher amount. The signed quantity stays negative 24 and the two piece review rule still requires investigation. Check the applicable cost date before comparing the periods. A price change alone provides no evidence of another missing item.

## Exercise · Review limits

Find the first limit at which the row ceases to require review under the illustrated quantity rule. Would you recommend changing the limit to close this particular investigation?

| Limit | ERP | Physical | Unit AUD | Limit | Delta | Value AUD | Absolute AUD | Review |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 500 | 476 | 2.5 | 0 | -24 | -60 | 60 | Yes |
| 1 | 500 | 476 | 2.5 | 1 | -24 | -60 | 60 | Yes |
| 2 | 500 | 476 | 2.5 | 2 | -24 | -60 | 60 | Yes |
| 3 | 500 | 476 | 2.5 | 3 | -24 | -60 | 60 | Yes |
| 4 | 500 | 476 | 2.5 | 4 | -24 | -60 | 60 | Yes |
| 5 | 500 | 476 | 2.5 | 5 | -24 | -60 | 60 | Yes |
| 6 | 500 | 476 | 2.5 | 6 | -24 | -60 | 60 | Yes |
| 7 | 500 | 476 | 2.5 | 7 | -24 | -60 | 60 | Yes |
| 8 | 500 | 476 | 2.5 | 8 | -24 | -60 | 60 | Yes |
| 9 | 500 | 476 | 2.5 | 9 | -24 | -60 | 60 | Yes |
| 10 | 500 | 476 | 2.5 | 10 | -24 | -60 | 60 | Yes |
| 11 | 500 | 476 | 2.5 | 11 | -24 | -60 | 60 | Yes |
| 12 | 500 | 476 | 2.5 | 12 | -24 | -60 | 60 | Yes |
| 13 | 500 | 476 | 2.5 | 13 | -24 | -60 | 60 | Yes |
| 14 | 500 | 476 | 2.5 | 14 | -24 | -60 | 60 | Yes |
| 15 | 500 | 476 | 2.5 | 15 | -24 | -60 | 60 | Yes |
| 16 | 500 | 476 | 2.5 | 16 | -24 | -60 | 60 | Yes |
| 17 | 500 | 476 | 2.5 | 17 | -24 | -60 | 60 | Yes |
| 18 | 500 | 476 | 2.5 | 18 | -24 | -60 | 60 | Yes |
| 19 | 500 | 476 | 2.5 | 19 | -24 | -60 | 60 | Yes |
| 20 | 500 | 476 | 2.5 | 20 | -24 | -60 | 60 | Yes |
| 21 | 500 | 476 | 2.5 | 21 | -24 | -60 | 60 | Yes |
| 22 | 500 | 476 | 2.5 | 22 | -24 | -60 | 60 | Yes |
| 23 | 500 | 476 | 2.5 | 23 | -24 | -60 | 60 | Yes |
| 24 | 500 | 476 | 2.5 | 24 | -24 | -60 | 60 | No |


### Worked answer

The first accepted limit is 24 because equality is permitted. A limit of 23 still triggers review. No quantity or value changes when the threshold moves. Keep the rule that applied when the sample was drawn. Any future proposal to change tolerance needs a separate assessment of risk, units, customer consequences and the records affected.
