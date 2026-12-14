---
book: production-kitting-and-material-readiness
chapterSlug: count-complete-kits
order: 2
title: "Count complete kits"
description: "Use the limiting component to separate complete sets from loose parts and find the next constraint."
draft: false
---

A supervisor looking at a large tray of clips can easily believe there are enough parts for the whole morning. Give the supervisor a more useful statement. If the line took one complete set at a time, how many times could it come back before a required position was empty?

```figure
type: svg
title: The kitting gap
caption: Illustrative piece counts. Each bar uses the same scale.
alt: Ordered 500, Complete 420, Waiting 80.
viewbox: 0 0 500 225
body:
<text class="txs" x="10" y="35">Ordered</text>
<path class="la" d="M180 31h235.00"/>
<text class="txs" x="430" y="35">500</text>
<text class="txs" x="10" y="85">Complete</text>
<path class="la" d="M180 81h197.40"/>
<text class="txs" x="430" y="85">420</text>
<text class="txs" x="10" y="135">Waiting</text>
<path class="la" d="M180 131h37.60"/>
<text class="txs" x="430" y="135">80</text>
```

## Turn each balance into an assembly count

Return to the original order with no earlier pick. Stores has verified 520 bodies, 841 clips and 510 pins. Each assembly takes one body, two clips and one pin. Divide each balance by the quantity on the bill and keep only whole results. The three capacities are 520, 420 and 510.

Choose the smallest capacity and limit it to the order quantity. There is enough material for 420 handles. A loose clip is still useful stock. It simply has no partner for the next handle. If a team instead rounds 420.5 upwards it will print a label promising a set that cannot be assembled.

## Reconcile the tray after picking

Imagine moving 420 complete sets into numbered boxes. The remaining shelf should contain 100 bodies, one clip and 90 pins. Multiply each quantity inside one box by the number of boxes and add the shelf remainder. Each result must agree with the original count.

The job has 80 incomplete sets. They require 160 clips in total, but the shelf already holds one. The missing purchase quantity before receipts is therefore 159. This distinction explains why the number of unfilled sets multiplied by two differs from the net shortage.

## Decide what to put on the label

Write the order number, revision, count of complete sets, contents per set and the person who checked them. Keep loose items separate from complete sets and identify any pallet split across two locations. A label saying 500 planned can stay on the order header while a dispatch label identifies only the 420 that exist.

If a partial run is allowed, the scheduler still needs to confirm whether the second setup and separate inspection are practical. A high kit count does not settle that decision. Check for additional components outside this three item example before applying the count to a real order.

Read the three records independently. Cover the last columns with a sheet of paper and predict the first point where another delivery stops increasing the completed quantity. This turning point is often more useful to a buyer than a list of every short item.

Check the complete sets supported by three component balances. See the [BIZOMAT guide](/tools/production-kit-availability/) for the inputs and use the [calculator](/tools/?tool=production-kit-availability) to check the applicable step.

Review the preceding method in [Translate the production order](/reados/publications/production-kitting-and-material-readiness/translate-the-production-order/).

```figure
type: layers
title: From usable parts to incomplete kits
caption: Use the limiting component to separate complete sets from loose parts and find the next constraint.
- Record | Usable parts
- Calculate | Whole sets
- Check | Incomplete kits
```

```figure
type: svg
title: A tray of pairs
caption: Incomplete kits against clips in the a tray of pairs worksheet. Lines connect simulated observations.
alt: The plotted values range from 0.00000 to 100.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Incomplete kits</text>
<text class="txs" x="3" y="70">112.00</text>
<text class="txs" x="3" y="178">-12.00</text>
<text class="txs" x="82" y="193">800.0</text>
<text class="txs" x="388" y="193">1040.0</text>
<text class="txs" x="172" y="220">Clips</text>
<path class="la" d="M90.00 77.45 L104.58 81.81 L119.17 86.16 L133.75 90.52 L148.33 94.87 L162.92 99.23 L177.50 103.58 L192.08 107.94 L206.67 112.29 L221.25 116.65 L235.83 121.00 L250.42 125.35 L265.00 129.71 L279.58 134.06 L294.17 138.42 L308.75 142.77 L323.33 147.13 L337.92 151.48 L352.50 155.84 L367.08 160.19 L381.67 164.55 L396.25 164.55 L410.83 164.55 L425.42 164.55 L440.00 164.55"/>
<circle class="bxa" cx="90.00" cy="77.45" r="3"/>
<circle class="bxa" cx="104.58" cy="81.81" r="3"/>
<circle class="bxa" cx="119.17" cy="86.16" r="3"/>
<circle class="bxa" cx="133.75" cy="90.52" r="3"/>
<circle class="bxa" cx="148.33" cy="94.87" r="3"/>
<circle class="bxa" cx="162.92" cy="99.23" r="3"/>
<circle class="bxa" cx="177.50" cy="103.58" r="3"/>
<circle class="bxa" cx="192.08" cy="107.94" r="3"/>
<circle class="bxa" cx="206.67" cy="112.29" r="3"/>
<circle class="bxa" cx="221.25" cy="116.65" r="3"/>
<circle class="bxa" cx="235.83" cy="121.00" r="3"/>
<circle class="bxa" cx="250.42" cy="125.35" r="3"/>
<circle class="bxa" cx="265.00" cy="129.71" r="3"/>
<circle class="bxa" cx="279.58" cy="134.06" r="3"/>
<circle class="bxa" cx="294.17" cy="138.42" r="3"/>
<circle class="bxa" cx="308.75" cy="142.77" r="3"/>
<circle class="bxa" cx="323.33" cy="147.13" r="3"/>
<circle class="bxa" cx="337.92" cy="151.48" r="3"/>
<circle class="bxa" cx="352.50" cy="155.84" r="3"/>
<circle class="bxa" cx="367.08" cy="160.19" r="3"/>
<circle class="bxa" cx="381.67" cy="164.55" r="3"/>
<circle class="bxa" cx="396.25" cy="164.55" r="3"/>
<circle class="bxa" cx="410.83" cy="164.55" r="3"/>
<circle class="bxa" cx="425.42" cy="164.55" r="3"/>
<circle class="bxa" cx="440.00" cy="164.55" r="3"/>
```

## Record A · A tray of pairs

Find the first delivery level that covers the full order. How many more handles could be promised against the next delivery level if the order remains unchanged?

| Trial | Clips | Bodies | Pins | Target | Pair size | Clip sets | Complete | Waiting |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 800 | 520 | 510 | 500 | 2 | 400 | 400 | 100 |
| 2 | 810 | 520 | 510 | 500 | 2 | 405 | 405 | 95 |
| 3 | 820 | 520 | 510 | 500 | 2 | 410 | 410 | 90 |
| 4 | 830 | 520 | 510 | 500 | 2 | 415 | 415 | 85 |
| 5 | 840 | 520 | 510 | 500 | 2 | 420 | 420 | 80 |
| 6 | 850 | 520 | 510 | 500 | 2 | 425 | 425 | 75 |
| 7 | 860 | 520 | 510 | 500 | 2 | 430 | 430 | 70 |
| 8 | 870 | 520 | 510 | 500 | 2 | 435 | 435 | 65 |
| 9 | 880 | 520 | 510 | 500 | 2 | 440 | 440 | 60 |
| 10 | 890 | 520 | 510 | 500 | 2 | 445 | 445 | 55 |
| 11 | 900 | 520 | 510 | 500 | 2 | 450 | 450 | 50 |
| 12 | 910 | 520 | 510 | 500 | 2 | 455 | 455 | 45 |
| 13 | 920 | 520 | 510 | 500 | 2 | 460 | 460 | 40 |
| 14 | 930 | 520 | 510 | 500 | 2 | 465 | 465 | 35 |
| 15 | 940 | 520 | 510 | 500 | 2 | 470 | 470 | 30 |
| 16 | 950 | 520 | 510 | 500 | 2 | 475 | 475 | 25 |
| 17 | 960 | 520 | 510 | 500 | 2 | 480 | 480 | 20 |
| 18 | 970 | 520 | 510 | 500 | 2 | 485 | 485 | 15 |
| 19 | 980 | 520 | 510 | 500 | 2 | 490 | 490 | 10 |
| 20 | 990 | 520 | 510 | 500 | 2 | 495 | 495 | 5 |
| 21 | 1000 | 520 | 510 | 500 | 2 | 500 | 500 | 0 |
| 22 | 1010 | 520 | 510 | 500 | 2 | 505 | 500 | 0 |
| 23 | 1020 | 520 | 510 | 500 | 2 | 510 | 500 | 0 |
| 24 | 1030 | 520 | 510 | 500 | 2 | 515 | 500 | 0 |
| 25 | 1040 | 520 | 510 | 500 | 2 | 520 | 500 | 0 |


### Interpretation

Trial 21 supplies 1,000 clips and supports 500 handles. Trial 22 supports another five pairs but produces no additional customer requirement. Leave the extra ten clips unassigned. Confirm the quantity on the order before treating spare capacity as permission to build ahead.

## Record B · The bottleneck moves

With 841 clips in the tray, which body count first makes a further delivery of bodies ineffective? Explain how you would recognise a tie.

| Trial | Clips | Bodies | Pins | Target | Pair size | Clip sets | Complete | Waiting |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 841 | 400 | 510 | 500 | 2 | 420 | 400 | 100 |
| 2 | 841 | 402 | 510 | 500 | 2 | 420 | 402 | 98 |
| 3 | 841 | 404 | 510 | 500 | 2 | 420 | 404 | 96 |
| 4 | 841 | 406 | 510 | 500 | 2 | 420 | 406 | 94 |
| 5 | 841 | 408 | 510 | 500 | 2 | 420 | 408 | 92 |
| 6 | 841 | 410 | 510 | 500 | 2 | 420 | 410 | 90 |
| 7 | 841 | 412 | 510 | 500 | 2 | 420 | 412 | 88 |
| 8 | 841 | 414 | 510 | 500 | 2 | 420 | 414 | 86 |
| 9 | 841 | 416 | 510 | 500 | 2 | 420 | 416 | 84 |
| 10 | 841 | 418 | 510 | 500 | 2 | 420 | 418 | 82 |
| 11 | 841 | 420 | 510 | 500 | 2 | 420 | 420 | 80 |
| 12 | 841 | 422 | 510 | 500 | 2 | 420 | 420 | 80 |
| 13 | 841 | 424 | 510 | 500 | 2 | 420 | 420 | 80 |
| 14 | 841 | 426 | 510 | 500 | 2 | 420 | 420 | 80 |
| 15 | 841 | 428 | 510 | 500 | 2 | 420 | 420 | 80 |
| 16 | 841 | 430 | 510 | 500 | 2 | 420 | 420 | 80 |
| 17 | 841 | 432 | 510 | 500 | 2 | 420 | 420 | 80 |
| 18 | 841 | 434 | 510 | 500 | 2 | 420 | 420 | 80 |
| 19 | 841 | 436 | 510 | 500 | 2 | 420 | 420 | 80 |
| 20 | 841 | 438 | 510 | 500 | 2 | 420 | 420 | 80 |
| 21 | 841 | 440 | 510 | 500 | 2 | 420 | 420 | 80 |
| 22 | 841 | 442 | 510 | 500 | 2 | 420 | 420 | 80 |
| 23 | 841 | 444 | 510 | 500 | 2 | 420 | 420 | 80 |
| 24 | 841 | 446 | 510 | 500 | 2 | 420 | 420 | 80 |
| 25 | 841 | 448 | 510 | 500 | 2 | 420 | 420 | 80 |


### Interpretation

Trial 11 has 420 bodies and 420 pairs of clips. Both constrain the next unit. At trial 12 there are two more bodies but still only 420 complete sets. A planner who expedites bodies alone sees no improvement until the clip supply also increases.

## Exercise · A new pin count

The team finds 408 usable pins. Estimate the number of incomplete sets and identify how many additional pins would remove this constraint for the current clips.

| Trial | Clips | Bodies | Pins | Target | Pair size | Clip sets | Complete | Waiting |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 841 | 520 | 380 | 500 | 2 | 420 | 380 | 120 |
| 2 | 841 | 520 | 384 | 500 | 2 | 420 | 384 | 116 |
| 3 | 841 | 520 | 388 | 500 | 2 | 420 | 388 | 112 |
| 4 | 841 | 520 | 392 | 500 | 2 | 420 | 392 | 108 |
| 5 | 841 | 520 | 396 | 500 | 2 | 420 | 396 | 104 |
| 6 | 841 | 520 | 400 | 500 | 2 | 420 | 400 | 100 |
| 7 | 841 | 520 | 404 | 500 | 2 | 420 | 404 | 96 |
| 8 | 841 | 520 | 408 | 500 | 2 | 420 | 408 | 92 |
| 9 | 841 | 520 | 412 | 500 | 2 | 420 | 412 | 88 |
| 10 | 841 | 520 | 416 | 500 | 2 | 420 | 416 | 84 |
| 11 | 841 | 520 | 420 | 500 | 2 | 420 | 420 | 80 |
| 12 | 841 | 520 | 424 | 500 | 2 | 420 | 420 | 80 |
| 13 | 841 | 520 | 428 | 500 | 2 | 420 | 420 | 80 |
| 14 | 841 | 520 | 432 | 500 | 2 | 420 | 420 | 80 |
| 15 | 841 | 520 | 436 | 500 | 2 | 420 | 420 | 80 |
| 16 | 841 | 520 | 440 | 500 | 2 | 420 | 420 | 80 |
| 17 | 841 | 520 | 444 | 500 | 2 | 420 | 420 | 80 |
| 18 | 841 | 520 | 448 | 500 | 2 | 420 | 420 | 80 |
| 19 | 841 | 520 | 452 | 500 | 2 | 420 | 420 | 80 |
| 20 | 841 | 520 | 456 | 500 | 2 | 420 | 420 | 80 |
| 21 | 841 | 520 | 460 | 500 | 2 | 420 | 420 | 80 |
| 22 | 841 | 520 | 464 | 500 | 2 | 420 | 420 | 80 |
| 23 | 841 | 520 | 468 | 500 | 2 | 420 | 420 | 80 |
| 24 | 841 | 520 | 472 | 500 | 2 | 420 | 420 | 80 |
| 25 | 841 | 520 | 476 | 500 | 2 | 420 | 420 | 80 |


### Worked answer

Trial 8 supports 408 kits, leaving 92 incomplete. Twelve more pins take the balance to 420 in trial 11. The next pin will wait for another clip. Confirm that all twelve belong to the required revision before changing the count on the kit label.
