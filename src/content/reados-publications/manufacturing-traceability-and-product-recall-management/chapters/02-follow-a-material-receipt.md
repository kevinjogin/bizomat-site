---
book: manufacturing-traceability-and-product-recall-management
chapterSlug: follow-a-material-receipt
order: 2
title: "Follow a material receipt"
description: "Balance a supplier delivery across storage, line issues and documented removals without losing the original lot."
draft: false
---

A delivery note shows 26 cartons of clips. The factory buys them in thousands and issues them in pieces. The next question is whether the quantity that reached the bench agrees with the quantity that disappeared from the store.

## Preserve the supplier identity

Write the supplier lot, supplier item, local item, receipt reference, quantity per carton and receiving location together. Photograph or retain the original label under the site record procedure when material moves into smaller bins. Link each new bin identifier to the receipt before the carton leaves the area.

If a carton contains two supplier lots, split the receipt into two traceable lines. The total may be correct while the identity of the smaller lot is lost. Keep the actual count against each line and flag any unreadable label for review.

## Work from both ends

The receipt is 26,000 pieces. Stores issues 24,800 to the line and receives 300 back. A separate stock record documents 100 damaged pieces removed in stores. The net issue is 24,500. Subtract that and the stores loss from the receipt and the shelf should contain 1,400.

The count finds 1,300. Rebuild the same calculation in reverse. Add 1,300 on the shelf, 100 removed and 24,500 net to the line. The result is 25,900. The open difference is a hundred clips. The located percentage includes the documented removal because its disposition is known.

## Search the boundary

Check the time of the return against the time of the count. A return entered at the production terminal may still be in a transfer tote. Look for a second receipt, a split carton or an unposted movement. Keep any stock awaiting inspection visible as a location even when it cannot be used.

Mina leaves the hundred on a separate material exception list. She can still examine the line records while stores investigates. She cannot use a balanced production count to explain a shortage in the storeroom. The next chapter deliberately starts from the verified line handover so the two investigations have a shared reference.

Review the preceding method in [Reconcile serial numbers](/reados/publications/manufacturing-traceability-and-product-recall-management/reconcile-serial-numbers/).

```figure
type: layers
title: From received clips to unlocated stock
caption: Balance a supplier delivery across storage, line issues and documented removals without losing the original lot.
- Record | Received clips
- Calculate | Net material issued
- Check | Unlocated stock
```

```figure
type: svg
title: A disputed delivery
caption: Gap against received in the a disputed delivery worksheet. Lines connect simulated observations.
alt: The plotted values range from 40.00000 to 160.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Gap</text>
<text class="txs" x="3" y="70">174.40</text>
<text class="txs" x="3" y="178">25.60</text>
<text class="txs" x="82" y="193">25940.0</text>
<text class="txs" x="388" y="193">26060.0</text>
<text class="txs" x="172" y="220">Received</text>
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

## Record A · A disputed delivery

Compare trials 1 and 13. The receipt quantity changes after a carton recount. What happens to the unexplained shelf balance?

| Trial | Received | Gross issue | Returns | Scrap | Shelf | Net issue | Expected shelf | Gap | Located % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 25940 | 24800 | 300 | 100 | 1300 | 24500 | 1340 | 40 | 99.8458 |
| 2 | 25945 | 24800 | 300 | 100 | 1300 | 24500 | 1345 | 45 | 99.8266 |
| 3 | 25950 | 24800 | 300 | 100 | 1300 | 24500 | 1350 | 50 | 99.8073 |
| 4 | 25955 | 24800 | 300 | 100 | 1300 | 24500 | 1355 | 55 | 99.7881 |
| 5 | 25960 | 24800 | 300 | 100 | 1300 | 24500 | 1360 | 60 | 99.7689 |
| 6 | 25965 | 24800 | 300 | 100 | 1300 | 24500 | 1365 | 65 | 99.7497 |
| 7 | 25970 | 24800 | 300 | 100 | 1300 | 24500 | 1370 | 70 | 99.7305 |
| 8 | 25975 | 24800 | 300 | 100 | 1300 | 24500 | 1375 | 75 | 99.7113 |
| 9 | 25980 | 24800 | 300 | 100 | 1300 | 24500 | 1380 | 80 | 99.6921 |
| 10 | 25985 | 24800 | 300 | 100 | 1300 | 24500 | 1385 | 85 | 99.6729 |
| 11 | 25990 | 24800 | 300 | 100 | 1300 | 24500 | 1390 | 90 | 99.6537 |
| 12 | 25995 | 24800 | 300 | 100 | 1300 | 24500 | 1395 | 95 | 99.6345 |
| 13 | 26000 | 24800 | 300 | 100 | 1300 | 24500 | 1400 | 100 | 99.6154 |
| 14 | 26005 | 24800 | 300 | 100 | 1300 | 24500 | 1405 | 105 | 99.5962 |
| 15 | 26010 | 24800 | 300 | 100 | 1300 | 24500 | 1410 | 110 | 99.5771 |
| 16 | 26015 | 24800 | 300 | 100 | 1300 | 24500 | 1415 | 115 | 99.5579 |
| 17 | 26020 | 24800 | 300 | 100 | 1300 | 24500 | 1420 | 120 | 99.5388 |
| 18 | 26025 | 24800 | 300 | 100 | 1300 | 24500 | 1425 | 125 | 99.5197 |
| 19 | 26030 | 24800 | 300 | 100 | 1300 | 24500 | 1430 | 130 | 99.5006 |
| 20 | 26035 | 24800 | 300 | 100 | 1300 | 24500 | 1435 | 135 | 99.4815 |
| 21 | 26040 | 24800 | 300 | 100 | 1300 | 24500 | 1440 | 140 | 99.4624 |
| 22 | 26045 | 24800 | 300 | 100 | 1300 | 24500 | 1445 | 145 | 99.4433 |
| 23 | 26050 | 24800 | 300 | 100 | 1300 | 24500 | 1450 | 150 | 99.4242 |
| 24 | 26055 | 24800 | 300 | 100 | 1300 | 24500 | 1455 | 155 | 99.4051 |
| 25 | 26060 | 24800 | 300 | 100 | 1300 | 24500 | 1460 | 160 | 99.386 |


### Interpretation

The two results for gap are 40 and 100. A larger receipt creates a larger expected shelf balance when all other movements stay fixed. Verify pack conversion against the signed receipt before asking the line for an explanation. The discrepancy may originate before any issue was made.

## Record B · An unposted pick

Start at the centre row and test trial 25. More stock went to the line than the first extract suggested. How much of the discrepancy does a corrected issue explain?

| Trial | Received | Gross issue | Returns | Scrap | Shelf | Net issue | Expected shelf | Gap | Located % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 26000 | 24740 | 300 | 100 | 1300 | 24440 | 1460 | 160 | 99.3846 |
| 2 | 26000 | 24745 | 300 | 100 | 1300 | 24445 | 1455 | 155 | 99.4038 |
| 3 | 26000 | 24750 | 300 | 100 | 1300 | 24450 | 1450 | 150 | 99.4231 |
| 4 | 26000 | 24755 | 300 | 100 | 1300 | 24455 | 1445 | 145 | 99.4423 |
| 5 | 26000 | 24760 | 300 | 100 | 1300 | 24460 | 1440 | 140 | 99.4615 |
| 6 | 26000 | 24765 | 300 | 100 | 1300 | 24465 | 1435 | 135 | 99.4808 |
| 7 | 26000 | 24770 | 300 | 100 | 1300 | 24470 | 1430 | 130 | 99.5 |
| 8 | 26000 | 24775 | 300 | 100 | 1300 | 24475 | 1425 | 125 | 99.5192 |
| 9 | 26000 | 24780 | 300 | 100 | 1300 | 24480 | 1420 | 120 | 99.5385 |
| 10 | 26000 | 24785 | 300 | 100 | 1300 | 24485 | 1415 | 115 | 99.5577 |
| 11 | 26000 | 24790 | 300 | 100 | 1300 | 24490 | 1410 | 110 | 99.5769 |
| 12 | 26000 | 24795 | 300 | 100 | 1300 | 24495 | 1405 | 105 | 99.5962 |
| 13 | 26000 | 24800 | 300 | 100 | 1300 | 24500 | 1400 | 100 | 99.6154 |
| 14 | 26000 | 24805 | 300 | 100 | 1300 | 24505 | 1395 | 95 | 99.6346 |
| 15 | 26000 | 24810 | 300 | 100 | 1300 | 24510 | 1390 | 90 | 99.6538 |
| 16 | 26000 | 24815 | 300 | 100 | 1300 | 24515 | 1385 | 85 | 99.6731 |
| 17 | 26000 | 24820 | 300 | 100 | 1300 | 24520 | 1380 | 80 | 99.6923 |
| 18 | 26000 | 24825 | 300 | 100 | 1300 | 24525 | 1375 | 75 | 99.7115 |
| 19 | 26000 | 24830 | 300 | 100 | 1300 | 24530 | 1370 | 70 | 99.7308 |
| 20 | 26000 | 24835 | 300 | 100 | 1300 | 24535 | 1365 | 65 | 99.75 |
| 21 | 26000 | 24840 | 300 | 100 | 1300 | 24540 | 1360 | 60 | 99.7692 |
| 22 | 26000 | 24845 | 300 | 100 | 1300 | 24545 | 1355 | 55 | 99.7885 |
| 23 | 26000 | 24850 | 300 | 100 | 1300 | 24550 | 1350 | 50 | 99.8077 |
| 24 | 26000 | 24855 | 300 | 100 | 1300 | 24555 | 1345 | 45 | 99.8269 |
| 25 | 26000 | 24860 | 300 | 100 | 1300 | 24560 | 1340 | 40 | 99.8462 |


### Interpretation

With the input for gross issue set to 24,860, the result for gap is 40 compared with 100 in trial 13. The sixty extra clips explain sixty of the missing pieces. Match the stores issue to a line receipt for the same lot. A transaction without a corresponding physical handover is weak evidence for closing the difference.

## Exercise · Loose returns

Cover the result columns in trials 7 and 19. The line finds a different count on its return ticket. Reconstruct the expected shelf and explain the direction of the change.

| Trial | Received | Gross issue | Returns | Scrap | Shelf | Net issue | Expected shelf | Gap | Located % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 26000 | 24800 | 240 | 100 | 1300 | 24560 | 1340 | 40 | 99.8462 |
| 2 | 26000 | 24800 | 245 | 100 | 1300 | 24555 | 1345 | 45 | 99.8269 |
| 3 | 26000 | 24800 | 250 | 100 | 1300 | 24550 | 1350 | 50 | 99.8077 |
| 4 | 26000 | 24800 | 255 | 100 | 1300 | 24545 | 1355 | 55 | 99.7885 |
| 5 | 26000 | 24800 | 260 | 100 | 1300 | 24540 | 1360 | 60 | 99.7692 |
| 6 | 26000 | 24800 | 265 | 100 | 1300 | 24535 | 1365 | 65 | 99.75 |
| 7 | 26000 | 24800 | 270 | 100 | 1300 | 24530 | 1370 | 70 | 99.7308 |
| 8 | 26000 | 24800 | 275 | 100 | 1300 | 24525 | 1375 | 75 | 99.7115 |
| 9 | 26000 | 24800 | 280 | 100 | 1300 | 24520 | 1380 | 80 | 99.6923 |
| 10 | 26000 | 24800 | 285 | 100 | 1300 | 24515 | 1385 | 85 | 99.6731 |
| 11 | 26000 | 24800 | 290 | 100 | 1300 | 24510 | 1390 | 90 | 99.6538 |
| 12 | 26000 | 24800 | 295 | 100 | 1300 | 24505 | 1395 | 95 | 99.6346 |
| 13 | 26000 | 24800 | 300 | 100 | 1300 | 24500 | 1400 | 100 | 99.6154 |
| 14 | 26000 | 24800 | 305 | 100 | 1300 | 24495 | 1405 | 105 | 99.5962 |
| 15 | 26000 | 24800 | 310 | 100 | 1300 | 24490 | 1410 | 110 | 99.5769 |
| 16 | 26000 | 24800 | 315 | 100 | 1300 | 24485 | 1415 | 115 | 99.5577 |
| 17 | 26000 | 24800 | 320 | 100 | 1300 | 24480 | 1420 | 120 | 99.5385 |
| 18 | 26000 | 24800 | 325 | 100 | 1300 | 24475 | 1425 | 125 | 99.5192 |
| 19 | 26000 | 24800 | 330 | 100 | 1300 | 24470 | 1430 | 130 | 99.5 |
| 20 | 26000 | 24800 | 335 | 100 | 1300 | 24465 | 1435 | 135 | 99.4808 |
| 21 | 26000 | 24800 | 340 | 100 | 1300 | 24460 | 1440 | 140 | 99.4615 |
| 22 | 26000 | 24800 | 345 | 100 | 1300 | 24455 | 1445 | 145 | 99.4423 |
| 23 | 26000 | 24800 | 350 | 100 | 1300 | 24450 | 1450 | 150 | 99.4231 |
| 24 | 26000 | 24800 | 355 | 100 | 1300 | 24445 | 1455 | 155 | 99.4038 |
| 25 | 26000 | 24800 | 360 | 100 | 1300 | 24440 | 1460 | 160 | 99.3846 |


### Worked answer

Trial 7 gives 70 for gap. Trial 19 gives 130. More pieces returned to stock increase what stores should be holding. A widening shortfall points to the return route. Check the inspection shelf and the receiving time before recording any adjustment to the original supplier lot.
