---
book: production-kitting-and-material-readiness
chapterSlug: allocate-shared-components
order: 6
title: "Allocate shared components"
description: "Compare priority allocations across two orders and reconcile the common stock after both picks."
draft: false
---

Two planners open the stock screen at the same time. Each sees 841 clips. One wants 600 and the other wants 400. Both requests look possible in isolation. If both print a full pick, the second trolley to arrive will have a problem.

## Give the common supply one owner

Begin with a single location and revision balance. Hold one loose clip aside in this example. It remains in the physical count and is tagged for a sample. The remaining 840 pieces can be issued as 420 pairs. The sample is a new condition for this exercise and should be removed from the calculation when it is released.

The first job requires 300 handles and the second requires 200. Both use two clips per handle. The planner with authority over the shared schedule confirms which job takes priority and records that decision before stores begins moving stock.

## Allocate against a running balance

Allocate the smaller of the first requirement and usable whole pairs expressed in pieces. After allocating 600, subtract the allocation from 840. The second job can take 240. Its remaining requirement is 160 clips. Check the physical reconciliation by adding the sample to both allocations. The result must recover all 841 pieces.

Reverse the priority on paper. The smaller job can take 400 and the larger job takes 440. Total available production remains 420 handles if all other components are available. The customer waiting for the balance changes. A decision about priority belongs with the schedule owner who can see both commitments.

## Keep the second job visible

Put the unfilled balance on the original order with a date for the next review. When replenishment arrives, check the open balance before issuing the original quantity again. If the first job returns stock, record the return against its allocation before crediting the second job.

A split pack can leave a part at the wrong bench. Ask the person checking the handover to locate the final loose piece. A correct ERP balance cannot guarantee that a particular pair is together at the required workstation.

The first record changes the common supply while protecting the sample. The second changes the priority demand. The third changes the later demand. In each record all requests use an even number of pieces. For a much larger first request, calculate its own shortfall by subtracting its actual pick from its need. The last column reports only the second job.

Review the preceding method in [Test production readiness](/reados/publications/production-kitting-and-material-readiness/test-production-readiness/).

```figure
type: layers
title: From shared balance to second allocation
caption: Compare priority allocations across two orders and reconcile the common stock after both picks.
- Record | Shared balance
- Calculate | First allocation
- Check | Second allocation
```

```figure
type: svg
title: Two jobs on one shelf
caption: Unfilled pieces against stock in the two jobs on one shelf worksheet. Lines connect simulated observations.
alt: The plotted values range from 2.00000 to 242.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Unfilled pieces</text>
<text class="txs" x="3" y="70">270.80</text>
<text class="txs" x="3" y="178">-26.80</text>
<text class="txs" x="82" y="193">760.0</text>
<text class="txs" x="388" y="193">1000.0</text>
<text class="txs" x="172" y="220">Stock</text>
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

## Record A · Two jobs on one shelf

With a protected loose piece, which trial first supplies both requests in full? Check whether exactly 1,000 pieces would work.

| Trial | Stock | First need | Second need | Reserve | Per set | First pick | Second pick | Second gap |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 760 | 600 | 400 | 1 | 2 | 600 | 158 | 242 |
| 2 | 770 | 600 | 400 | 1 | 2 | 600 | 168 | 232 |
| 3 | 780 | 600 | 400 | 1 | 2 | 600 | 178 | 222 |
| 4 | 790 | 600 | 400 | 1 | 2 | 600 | 188 | 212 |
| 5 | 800 | 600 | 400 | 1 | 2 | 600 | 198 | 202 |
| 6 | 810 | 600 | 400 | 1 | 2 | 600 | 208 | 192 |
| 7 | 820 | 600 | 400 | 1 | 2 | 600 | 218 | 182 |
| 8 | 830 | 600 | 400 | 1 | 2 | 600 | 228 | 172 |
| 9 | 840 | 600 | 400 | 1 | 2 | 600 | 238 | 162 |
| 10 | 850 | 600 | 400 | 1 | 2 | 600 | 248 | 152 |
| 11 | 860 | 600 | 400 | 1 | 2 | 600 | 258 | 142 |
| 12 | 870 | 600 | 400 | 1 | 2 | 600 | 268 | 132 |
| 13 | 880 | 600 | 400 | 1 | 2 | 600 | 278 | 122 |
| 14 | 890 | 600 | 400 | 1 | 2 | 600 | 288 | 112 |
| 15 | 900 | 600 | 400 | 1 | 2 | 600 | 298 | 102 |
| 16 | 910 | 600 | 400 | 1 | 2 | 600 | 308 | 92 |
| 17 | 920 | 600 | 400 | 1 | 2 | 600 | 318 | 82 |
| 18 | 930 | 600 | 400 | 1 | 2 | 600 | 328 | 72 |
| 19 | 940 | 600 | 400 | 1 | 2 | 600 | 338 | 62 |
| 20 | 950 | 600 | 400 | 1 | 2 | 600 | 348 | 52 |
| 21 | 960 | 600 | 400 | 1 | 2 | 600 | 358 | 42 |
| 22 | 970 | 600 | 400 | 1 | 2 | 600 | 368 | 32 |
| 23 | 980 | 600 | 400 | 1 | 2 | 600 | 378 | 22 |
| 24 | 990 | 600 | 400 | 1 | 2 | 600 | 388 | 12 |
| 25 | 1000 | 600 | 400 | 1 | 2 | 600 | 398 | 2 |


### Interpretation

Trial 25 reaches 1,000, still leaving only 999 available after protection. Whole pairs use 998 and leave two pieces of demand unfilled. No displayed row meets both requests. A stock count of 1,001 would cover both and leave the protected piece untouched.

## Record B · A different sequence

Find the largest displayed first request that leaves the second order fully supplied. What happens one step later?

| Trial | Stock | First need | Second need | Reserve | Per set | First pick | Second pick | Second gap |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 841 | 400 | 400 | 1 | 2 | 400 | 400 | 0 |
| 2 | 841 | 420 | 400 | 1 | 2 | 420 | 400 | 0 |
| 3 | 841 | 440 | 400 | 1 | 2 | 440 | 400 | 0 |
| 4 | 841 | 460 | 400 | 1 | 2 | 460 | 380 | 20 |
| 5 | 841 | 480 | 400 | 1 | 2 | 480 | 360 | 40 |
| 6 | 841 | 500 | 400 | 1 | 2 | 500 | 340 | 60 |
| 7 | 841 | 520 | 400 | 1 | 2 | 520 | 320 | 80 |
| 8 | 841 | 540 | 400 | 1 | 2 | 540 | 300 | 100 |
| 9 | 841 | 560 | 400 | 1 | 2 | 560 | 280 | 120 |
| 10 | 841 | 580 | 400 | 1 | 2 | 580 | 260 | 140 |
| 11 | 841 | 600 | 400 | 1 | 2 | 600 | 240 | 160 |
| 12 | 841 | 620 | 400 | 1 | 2 | 620 | 220 | 180 |
| 13 | 841 | 640 | 400 | 1 | 2 | 640 | 200 | 200 |
| 14 | 841 | 660 | 400 | 1 | 2 | 660 | 180 | 220 |
| 15 | 841 | 680 | 400 | 1 | 2 | 680 | 160 | 240 |
| 16 | 841 | 700 | 400 | 1 | 2 | 700 | 140 | 260 |
| 17 | 841 | 720 | 400 | 1 | 2 | 720 | 120 | 280 |
| 18 | 841 | 740 | 400 | 1 | 2 | 740 | 100 | 300 |
| 19 | 841 | 760 | 400 | 1 | 2 | 760 | 80 | 320 |
| 20 | 841 | 780 | 400 | 1 | 2 | 780 | 60 | 340 |
| 21 | 841 | 800 | 400 | 1 | 2 | 800 | 40 | 360 |
| 22 | 841 | 820 | 400 | 1 | 2 | 820 | 20 | 380 |
| 23 | 841 | 840 | 400 | 1 | 2 | 840 | 0 | 400 |
| 24 | 841 | 860 | 400 | 1 | 2 | 840 | 0 | 400 |
| 25 | 841 | 880 | 400 | 1 | 2 | 840 | 0 | 400 |


### Interpretation

Trial 3 takes 440 and leaves exactly 400 for the second job. Trial 4 takes 460 and leaves 380. The resulting shortage belongs on the second order only if this priority has been authorised. Put both customer references on the allocation record.

## Exercise · A partial second batch

A line requests 300 clips after the first job has been picked. How many complete second job assemblies are possible and how many are waiting?

| Trial | Stock | First need | Second need | Reserve | Per set | First pick | Second pick | Second gap |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 841 | 600 | 200 | 1 | 2 | 600 | 200 | 0 |
| 2 | 841 | 600 | 210 | 1 | 2 | 600 | 210 | 0 |
| 3 | 841 | 600 | 220 | 1 | 2 | 600 | 220 | 0 |
| 4 | 841 | 600 | 230 | 1 | 2 | 600 | 230 | 0 |
| 5 | 841 | 600 | 240 | 1 | 2 | 600 | 240 | 0 |
| 6 | 841 | 600 | 250 | 1 | 2 | 600 | 240 | 10 |
| 7 | 841 | 600 | 260 | 1 | 2 | 600 | 240 | 20 |
| 8 | 841 | 600 | 270 | 1 | 2 | 600 | 240 | 30 |
| 9 | 841 | 600 | 280 | 1 | 2 | 600 | 240 | 40 |
| 10 | 841 | 600 | 290 | 1 | 2 | 600 | 240 | 50 |
| 11 | 841 | 600 | 300 | 1 | 2 | 600 | 240 | 60 |
| 12 | 841 | 600 | 310 | 1 | 2 | 600 | 240 | 70 |
| 13 | 841 | 600 | 320 | 1 | 2 | 600 | 240 | 80 |
| 14 | 841 | 600 | 330 | 1 | 2 | 600 | 240 | 90 |
| 15 | 841 | 600 | 340 | 1 | 2 | 600 | 240 | 100 |
| 16 | 841 | 600 | 350 | 1 | 2 | 600 | 240 | 110 |
| 17 | 841 | 600 | 360 | 1 | 2 | 600 | 240 | 120 |
| 18 | 841 | 600 | 370 | 1 | 2 | 600 | 240 | 130 |
| 19 | 841 | 600 | 380 | 1 | 2 | 600 | 240 | 140 |
| 20 | 841 | 600 | 390 | 1 | 2 | 600 | 240 | 150 |
| 21 | 841 | 600 | 400 | 1 | 2 | 600 | 240 | 160 |
| 22 | 841 | 600 | 410 | 1 | 2 | 600 | 240 | 170 |
| 23 | 841 | 600 | 420 | 1 | 2 | 600 | 240 | 180 |
| 24 | 841 | 600 | 430 | 1 | 2 | 600 | 240 | 190 |
| 25 | 841 | 600 | 440 | 1 | 2 | 600 | 240 | 200 |


### Worked answer

Trial 11 allocates 240 clips to the second job. Pairing produces 120 assemblies against 150 requested. The 60 missing clips correspond to 30 assemblies. Label that quantity as a backorder so it cannot be mistaken for material already at the line.
