---
book: inventory-accuracy-and-cycle-counting
chapterSlug: investigate-before-adjusting
order: 5
title: "Investigate before adjusting"
description: "Use transfer evidence to explain a paired discrepancy and isolate the quantity that still needs a decision."
draft: false
---

Two records now sit side by side. P14 is short by 24 and reserve R08 is over by 24. The fitting number and stock status agree. The afternoon team remembers moving a carton to make space. A transfer is plausible. Rosa wants to know whether the move occurred before both observations.

She asks a second person to count each location without seeing the expected balance. The second observer records intact cartons, loose pieces and any movement during the check. A recount that simply copies the first total would provide little independent evidence.

## Follow one carton

A transfer document should identify the item, source, destination, quantity, unit and relevant time. Compare the dispatch from P14 with receipt at R08. Look for a movement still in transit or a posting waiting in an interface queue. A printed request shows intent. Confirmation at the destination helps establish what happened.

For a verified move of 24, reduce the expected shelf balance from five hundred to 476. Increase reserve from one hundred to 124. The reconstructed balances agree with the first observations. Combined stock remains six hundred. The worksheets call these reconstructed values Shelf ERP and Reserve ERP. They are working figures until an authorised posting is confirmed.

## Try to disprove the explanation

A matching quantity alone is not enough. Suppose the carton moved after the first count but before the second. The two snapshots may have observed it twice, or neither may have included it. Reconstruct each location to the same instant and include any genuine in transit balance once.

Check the item revision and ownership too. Two cartons with the same visible description might contain stock held for different customers. A transfer between these records may be inappropriate even though it would make the arithmetic balance.

## Close the investigation once

Where an original transaction is waiting for approval, refer it to the responsible person. A manual adjustment followed by the original transfer would create a new discrepancy in the opposite direction. Keep the transaction reference with the count rather than sending two unrelated requests to correct the locations.

After the authorised action, compare both balances again and check the combined quantity. Record what prevented the original posting and who will test the remedy. The gross gap in the exercises sums absolute differences in pieces for this one fitting. A zero gross gap is a reconciliation result. It cannot identify the cause without the supporting records.

Review the preceding method in [Build the counting calendar](/reados/publications/inventory-accuracy-and-cycle-counting/build-the-counting-calendar/).

```figure
type: layers
title: From two locations to residual difference
caption: Use transfer evidence to explain a paired discrepancy and isolate the quantity that still needs a decision.
- Record | Two locations
- Calculate | Confirmed moves
- Check | Residual difference
```

```figure
type: svg
title: Transfer confirmed
caption: Shelf difference against moved in the transfer confirmed worksheet. Lines connect simulated observations.
alt: The plotted values range from -24.00000 to 0.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Shelf difference</text>
<text class="txs" x="3" y="70">2.88</text>
<text class="txs" x="3" y="178">-26.88</text>
<text class="txs" x="82" y="193">0.0</text>
<text class="txs" x="388" y="193">24.0</text>
<text class="txs" x="172" y="220">Moved</text>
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

## Record A · Transfer confirmed

A docket confirms only eighteen of the suspected 24 pieces moved from shelf to reserve. Rebuild both expected balances and the remaining absolute difference. What should remain open?

| Moved | Moved | Shelf ERP | Reserve ERP | Shelf count | Reserve count | Shelf gap | Reserve gap | Gross gap |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 500 | 100 | 476 | 124 | -24 | 24 | 48 |
| 1 | 1 | 499 | 101 | 476 | 124 | -23 | 23 | 46 |
| 2 | 2 | 498 | 102 | 476 | 124 | -22 | 22 | 44 |
| 3 | 3 | 497 | 103 | 476 | 124 | -21 | 21 | 42 |
| 4 | 4 | 496 | 104 | 476 | 124 | -20 | 20 | 40 |
| 5 | 5 | 495 | 105 | 476 | 124 | -19 | 19 | 38 |
| 6 | 6 | 494 | 106 | 476 | 124 | -18 | 18 | 36 |
| 7 | 7 | 493 | 107 | 476 | 124 | -17 | 17 | 34 |
| 8 | 8 | 492 | 108 | 476 | 124 | -16 | 16 | 32 |
| 9 | 9 | 491 | 109 | 476 | 124 | -15 | 15 | 30 |
| 10 | 10 | 490 | 110 | 476 | 124 | -14 | 14 | 28 |
| 11 | 11 | 489 | 111 | 476 | 124 | -13 | 13 | 26 |
| 12 | 12 | 488 | 112 | 476 | 124 | -12 | 12 | 24 |
| 13 | 13 | 487 | 113 | 476 | 124 | -11 | 11 | 22 |
| 14 | 14 | 486 | 114 | 476 | 124 | -10 | 10 | 20 |
| 15 | 15 | 485 | 115 | 476 | 124 | -9 | 9 | 18 |
| 16 | 16 | 484 | 116 | 476 | 124 | -8 | 8 | 16 |
| 17 | 17 | 483 | 117 | 476 | 124 | -7 | 7 | 14 |
| 18 | 18 | 482 | 118 | 476 | 124 | -6 | 6 | 12 |
| 19 | 19 | 481 | 119 | 476 | 124 | -5 | 5 | 10 |
| 20 | 20 | 480 | 120 | 476 | 124 | -4 | 4 | 8 |
| 21 | 21 | 479 | 121 | 476 | 124 | -3 | 3 | 6 |
| 22 | 22 | 478 | 122 | 476 | 124 | -2 | 2 | 4 |
| 23 | 23 | 477 | 123 | 476 | 124 | -1 | 1 | 2 |
| 24 | 24 | 476 | 124 | 476 | 124 | 0 | 0 | 0 |


### Interpretation

The shelf expectation falls to 482 and reserve rises to 118. Counts of 476 and 124 leave negative six on the shelf and positive six in reserve. Twelve pieces of absolute discrepancy remain across the records. Keep both locations linked for investigation. The eighteen confirmed pieces do not establish what happened to the other six.

## Record B · Reserve count

The entire transfer is supported but a second person counts only 120 in reserve. Which location now needs investigation? Give the combined physical quantity and compare it to the ERP total.

| Reserve | Moved | Shelf ERP | Reserve ERP | Shelf count | Reserve count | Shelf gap | Reserve gap | Gross gap |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 100 | 24 | 476 | 124 | 476 | 100 | 0 | -24 | 24 |
| 101 | 24 | 476 | 124 | 476 | 101 | 0 | -23 | 23 |
| 102 | 24 | 476 | 124 | 476 | 102 | 0 | -22 | 22 |
| 103 | 24 | 476 | 124 | 476 | 103 | 0 | -21 | 21 |
| 104 | 24 | 476 | 124 | 476 | 104 | 0 | -20 | 20 |
| 105 | 24 | 476 | 124 | 476 | 105 | 0 | -19 | 19 |
| 106 | 24 | 476 | 124 | 476 | 106 | 0 | -18 | 18 |
| 107 | 24 | 476 | 124 | 476 | 107 | 0 | -17 | 17 |
| 108 | 24 | 476 | 124 | 476 | 108 | 0 | -16 | 16 |
| 109 | 24 | 476 | 124 | 476 | 109 | 0 | -15 | 15 |
| 110 | 24 | 476 | 124 | 476 | 110 | 0 | -14 | 14 |
| 111 | 24 | 476 | 124 | 476 | 111 | 0 | -13 | 13 |
| 112 | 24 | 476 | 124 | 476 | 112 | 0 | -12 | 12 |
| 113 | 24 | 476 | 124 | 476 | 113 | 0 | -11 | 11 |
| 114 | 24 | 476 | 124 | 476 | 114 | 0 | -10 | 10 |
| 115 | 24 | 476 | 124 | 476 | 115 | 0 | -9 | 9 |
| 116 | 24 | 476 | 124 | 476 | 116 | 0 | -8 | 8 |
| 117 | 24 | 476 | 124 | 476 | 117 | 0 | -7 | 7 |
| 118 | 24 | 476 | 124 | 476 | 118 | 0 | -6 | 6 |
| 119 | 24 | 476 | 124 | 476 | 119 | 0 | -5 | 5 |
| 120 | 24 | 476 | 124 | 476 | 120 | 0 | -4 | 4 |
| 121 | 24 | 476 | 124 | 476 | 121 | 0 | -3 | 3 |
| 122 | 24 | 476 | 124 | 476 | 122 | 0 | -2 | 2 |
| 123 | 24 | 476 | 124 | 476 | 123 | 0 | -1 | 1 |
| 124 | 24 | 476 | 124 | 476 | 124 | 0 | 0 | 0 |


### Interpretation

After the verified transfer the shelf is expected to hold 476 and reserve 124. The shelf agrees. Reserve is four short. Combined stock is 596 against six hundred expected. Check reserve issues and the recount time. Another transfer between these same two locations cannot explain a shortage in their combined quantity.

## Exercise · Shelf recount

A shelf recount gives 480 with reserve still at 124. Find the remaining difference after the supported move. Which transaction could explain it without changing the quantity originally transferred?

| Shelf | Moved | Shelf ERP | Reserve ERP | Shelf count | Reserve count | Shelf gap | Reserve gap | Gross gap |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 464 | 24 | 476 | 124 | 464 | 124 | -12 | 0 | 12 |
| 465 | 24 | 476 | 124 | 465 | 124 | -11 | 0 | 11 |
| 466 | 24 | 476 | 124 | 466 | 124 | -10 | 0 | 10 |
| 467 | 24 | 476 | 124 | 467 | 124 | -9 | 0 | 9 |
| 468 | 24 | 476 | 124 | 468 | 124 | -8 | 0 | 8 |
| 469 | 24 | 476 | 124 | 469 | 124 | -7 | 0 | 7 |
| 470 | 24 | 476 | 124 | 470 | 124 | -6 | 0 | 6 |
| 471 | 24 | 476 | 124 | 471 | 124 | -5 | 0 | 5 |
| 472 | 24 | 476 | 124 | 472 | 124 | -4 | 0 | 4 |
| 473 | 24 | 476 | 124 | 473 | 124 | -3 | 0 | 3 |
| 474 | 24 | 476 | 124 | 474 | 124 | -2 | 0 | 2 |
| 475 | 24 | 476 | 124 | 475 | 124 | -1 | 0 | 1 |
| 476 | 24 | 476 | 124 | 476 | 124 | 0 | 0 | 0 |
| 477 | 24 | 476 | 124 | 477 | 124 | 1 | 0 | 1 |
| 478 | 24 | 476 | 124 | 478 | 124 | 2 | 0 | 2 |
| 479 | 24 | 476 | 124 | 479 | 124 | 3 | 0 | 3 |
| 480 | 24 | 476 | 124 | 480 | 124 | 4 | 0 | 4 |
| 481 | 24 | 476 | 124 | 481 | 124 | 5 | 0 | 5 |
| 482 | 24 | 476 | 124 | 482 | 124 | 6 | 0 | 6 |
| 483 | 24 | 476 | 124 | 483 | 124 | 7 | 0 | 7 |
| 484 | 24 | 476 | 124 | 484 | 124 | 8 | 0 | 8 |
| 485 | 24 | 476 | 124 | 485 | 124 | 9 | 0 | 9 |
| 486 | 24 | 476 | 124 | 486 | 124 | 10 | 0 | 10 |
| 487 | 24 | 476 | 124 | 487 | 124 | 11 | 0 | 11 |
| 488 | 24 | 476 | 124 | 488 | 124 | 12 | 0 | 12 |


### Worked answer

The shelf now has four more than the reconstructed 476. Reserve agrees. A verified return of four pieces to the shelf after the transfer could explain the excess if it belongs to the count period and is absent from the book balance. Check return documentation and the time of the recount before choosing that explanation.
