---
book: warranty-management-and-cost-of-poor-quality
chapterSlug: measure-failure-frequency
order: 3
title: "Measure failure frequency"
description: "Calculate claim events per hundred and confirmed failed units per million on a common shipment cohort."
draft: false
---

The monthly meeting asks whether seven in every thousand handles failed. Jo has 350 accepted cases and 50,000 shipments. Dividing those two numbers gives seven cases per thousand shipped. To answer the question about handles, she needs the distinct serial count.

## Define the shipment group

Select a shipment period and a fixed period of observation after shipment. In the exercise every handle has completed its first ninety days. Include cases linked to those shipments and arising during that same window. Allow the same time for late reporting on every group being compared.

A service report created in June might contain products shipped in several years. Dividing every June case by June shipments would mix products of different ages and could produce a large apparent change when sales rise or fall.

## Calculate two rates

Divide 350 accepted events by 50,000 and multiply by one hundred. The result is 0.7 claims per hundred shipped. A repeat repair can add another event to this measure. The thirty events beyond the first for each serial account for approximately 8.57 percent of the case workload.

Now divide 320 distinct failed handles by 50,000. The result is 0.64 percent or 6,400 confirmed failed units per million shipped. This is a scaled rate for comparison. It does not mean the factory actually received 6,400 failed products or predict the number that will fail over a full lifetime.

## Choose the measure for the decision

For service staffing, examine the number of cases and the work required per case. For the breadth of the product issue, examine unique units and their distribution by production lot. A change in one measure without a change in the other can direct attention to repeated repairs.

The last column in the worksheets counts shipped units without a confirmed failure in this file. Some owners may never have reported a problem. Keep that limitation with the report. Compare the claim list to returns and field service records before assuming complete reporting.

Read the three sheets as tests of the shipment denominator, repeat events and product identification respectively. Check that no row gives more distinct failed units than accepted cases or shipped products. A valid file should pass both tests before any percentage reaches the management pack.

Compare case frequency and distinct failed units on the same shipments. See the [BIZOMAT guide](/tools/warranty-claim-rate/) for the inputs and use the [calculator](/tools/?tool=warranty-claim-rate) to check the applicable step.

Review the preceding method in [Classify customer complaints](/reados/publications/warranty-management-and-cost-of-poor-quality/classify-customer-complaints/).

```figure
type: layers
title: From shipments to unit failure rate
caption: Calculate claim events per hundred and confirmed failed units per million on a common shipment cohort.
- Record | Shipments
- Calculate | Claim frequency
- Check | Unit failure rate
```

```figure
type: svg
title: A smaller shipment group
caption: Unit ppm against shipped in the a smaller shipment group worksheet. Lines connect simulated observations.
alt: The plotted values range from 5714.28570 to 7272.72730. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Unit ppm</text>
<text class="txs" x="3" y="70">7459.74</text>
<text class="txs" x="3" y="178">5527.27</text>
<text class="txs" x="82" y="193">44000.0</text>
<text class="txs" x="388" y="193">56000.0</text>
<text class="txs" x="172" y="220">Shipped</text>
<path class="la" d="M90.00 77.45 L104.58 82.02 L119.17 86.48 L133.75 90.85 L148.33 95.12 L162.92 99.30 L177.50 103.40 L192.08 107.40 L206.67 111.32 L221.25 115.16 L235.83 118.93 L250.42 122.61 L265.00 126.23 L279.58 129.77 L294.17 133.24 L308.75 136.64 L323.33 139.98 L337.92 143.26 L352.50 146.47 L367.08 149.63 L381.67 152.72 L396.25 155.76 L410.83 158.74 L425.42 161.67 L440.00 164.55"/>
<circle class="bxa" cx="90.00" cy="77.45" r="3"/>
<circle class="bxa" cx="104.58" cy="82.02" r="3"/>
<circle class="bxa" cx="119.17" cy="86.48" r="3"/>
<circle class="bxa" cx="133.75" cy="90.85" r="3"/>
<circle class="bxa" cx="148.33" cy="95.12" r="3"/>
<circle class="bxa" cx="162.92" cy="99.30" r="3"/>
<circle class="bxa" cx="177.50" cy="103.40" r="3"/>
<circle class="bxa" cx="192.08" cy="107.40" r="3"/>
<circle class="bxa" cx="206.67" cy="111.32" r="3"/>
<circle class="bxa" cx="221.25" cy="115.16" r="3"/>
<circle class="bxa" cx="235.83" cy="118.93" r="3"/>
<circle class="bxa" cx="250.42" cy="122.61" r="3"/>
<circle class="bxa" cx="265.00" cy="126.23" r="3"/>
<circle class="bxa" cx="279.58" cy="129.77" r="3"/>
<circle class="bxa" cx="294.17" cy="133.24" r="3"/>
<circle class="bxa" cx="308.75" cy="136.64" r="3"/>
<circle class="bxa" cx="323.33" cy="139.98" r="3"/>
<circle class="bxa" cx="337.92" cy="143.26" r="3"/>
<circle class="bxa" cx="352.50" cy="146.47" r="3"/>
<circle class="bxa" cx="367.08" cy="149.63" r="3"/>
<circle class="bxa" cx="381.67" cy="152.72" r="3"/>
<circle class="bxa" cx="396.25" cy="155.76" r="3"/>
<circle class="bxa" cx="410.83" cy="158.74" r="3"/>
<circle class="bxa" cx="425.42" cy="161.67" r="3"/>
<circle class="bxa" cx="440.00" cy="164.55" r="3"/>
```

## Record A · A smaller shipment group

Compare trials 1 and 13. What happens to failed units per million if the same confirmed failures arise from different shipment volumes?

| Trial | Shipped | Claims | Failed | Repeat | Claims per 100 | Failed % | Unit ppm | Repeat % | No confirmed failure |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 44000 | 350 | 320 | 30 | 0.7955 | 0.7273 | 7272.7273 | 8.5714 | 43680 |
| 2 | 44500 | 350 | 320 | 30 | 0.7865 | 0.7191 | 7191.0112 | 8.5714 | 44180 |
| 3 | 45000 | 350 | 320 | 30 | 0.7778 | 0.7111 | 7111.1111 | 8.5714 | 44680 |
| 4 | 45500 | 350 | 320 | 30 | 0.7692 | 0.7033 | 7032.967 | 8.5714 | 45180 |
| 5 | 46000 | 350 | 320 | 30 | 0.7609 | 0.6957 | 6956.5217 | 8.5714 | 45680 |
| 6 | 46500 | 350 | 320 | 30 | 0.7527 | 0.6882 | 6881.7204 | 8.5714 | 46180 |
| 7 | 47000 | 350 | 320 | 30 | 0.7447 | 0.6809 | 6808.5106 | 8.5714 | 46680 |
| 8 | 47500 | 350 | 320 | 30 | 0.7368 | 0.6737 | 6736.8421 | 8.5714 | 47180 |
| 9 | 48000 | 350 | 320 | 30 | 0.7292 | 0.6667 | 6666.6667 | 8.5714 | 47680 |
| 10 | 48500 | 350 | 320 | 30 | 0.7216 | 0.6598 | 6597.9381 | 8.5714 | 48180 |
| 11 | 49000 | 350 | 320 | 30 | 0.7143 | 0.6531 | 6530.6122 | 8.5714 | 48680 |
| 12 | 49500 | 350 | 320 | 30 | 0.7071 | 0.6465 | 6464.6465 | 8.5714 | 49180 |
| 13 | 50000 | 350 | 320 | 30 | 0.7 | 0.64 | 6400.0 | 8.5714 | 49680 |
| 14 | 50500 | 350 | 320 | 30 | 0.6931 | 0.6337 | 6336.6337 | 8.5714 | 50180 |
| 15 | 51000 | 350 | 320 | 30 | 0.6863 | 0.6275 | 6274.5098 | 8.5714 | 50680 |
| 16 | 51500 | 350 | 320 | 30 | 0.6796 | 0.6214 | 6213.5922 | 8.5714 | 51180 |
| 17 | 52000 | 350 | 320 | 30 | 0.6731 | 0.6154 | 6153.8462 | 8.5714 | 51680 |
| 18 | 52500 | 350 | 320 | 30 | 0.6667 | 0.6095 | 6095.2381 | 8.5714 | 52180 |
| 19 | 53000 | 350 | 320 | 30 | 0.6604 | 0.6038 | 6037.7358 | 8.5714 | 52680 |
| 20 | 53500 | 350 | 320 | 30 | 0.6542 | 0.5981 | 5981.3084 | 8.5714 | 53180 |
| 21 | 54000 | 350 | 320 | 30 | 0.6481 | 0.5926 | 5925.9259 | 8.5714 | 53680 |
| 22 | 54500 | 350 | 320 | 30 | 0.6422 | 0.5872 | 5871.5596 | 8.5714 | 54180 |
| 23 | 55000 | 350 | 320 | 30 | 0.6364 | 0.5818 | 5818.1818 | 8.5714 | 54680 |
| 24 | 55500 | 350 | 320 | 30 | 0.6306 | 0.5766 | 5765.7658 | 8.5714 | 55180 |
| 25 | 56000 | 350 | 320 | 30 | 0.625 | 0.5714 | 5714.2857 | 8.5714 | 55680 |


### Interpretation

The two results for unit ppm are 7,272.7273 and 6,400. The smaller shipment group has the higher rate. Keep the observation age fixed and confirm every failure belongs to the units included in that row. A convenient sales total from a different period gives a misleading denominator.

## Record B · Repeat calls become cases

Start at the centre row and test trial 25. Additional accepted failures occur on previously counted units. Calculate the change in events per hundred shipments.

| Trial | Shipped | Claims | Failed | Repeat | Claims per 100 | Failed % | Unit ppm | Repeat % | No confirmed failure |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 50000 | 326 | 320 | 6 | 0.652 | 0.64 | 6400.0 | 1.8405 | 49680 |
| 2 | 50000 | 328 | 320 | 8 | 0.656 | 0.64 | 6400.0 | 2.439 | 49680 |
| 3 | 50000 | 330 | 320 | 10 | 0.66 | 0.64 | 6400.0 | 3.0303 | 49680 |
| 4 | 50000 | 332 | 320 | 12 | 0.664 | 0.64 | 6400.0 | 3.6145 | 49680 |
| 5 | 50000 | 334 | 320 | 14 | 0.668 | 0.64 | 6400.0 | 4.1916 | 49680 |
| 6 | 50000 | 336 | 320 | 16 | 0.672 | 0.64 | 6400.0 | 4.7619 | 49680 |
| 7 | 50000 | 338 | 320 | 18 | 0.676 | 0.64 | 6400.0 | 5.3254 | 49680 |
| 8 | 50000 | 340 | 320 | 20 | 0.68 | 0.64 | 6400.0 | 5.8824 | 49680 |
| 9 | 50000 | 342 | 320 | 22 | 0.684 | 0.64 | 6400.0 | 6.4327 | 49680 |
| 10 | 50000 | 344 | 320 | 24 | 0.688 | 0.64 | 6400.0 | 6.9767 | 49680 |
| 11 | 50000 | 346 | 320 | 26 | 0.692 | 0.64 | 6400.0 | 7.5145 | 49680 |
| 12 | 50000 | 348 | 320 | 28 | 0.696 | 0.64 | 6400.0 | 8.046 | 49680 |
| 13 | 50000 | 350 | 320 | 30 | 0.7 | 0.64 | 6400.0 | 8.5714 | 49680 |
| 14 | 50000 | 352 | 320 | 32 | 0.704 | 0.64 | 6400.0 | 9.0909 | 49680 |
| 15 | 50000 | 354 | 320 | 34 | 0.708 | 0.64 | 6400.0 | 9.6045 | 49680 |
| 16 | 50000 | 356 | 320 | 36 | 0.712 | 0.64 | 6400.0 | 10.1124 | 49680 |
| 17 | 50000 | 358 | 320 | 38 | 0.716 | 0.64 | 6400.0 | 10.6145 | 49680 |
| 18 | 50000 | 360 | 320 | 40 | 0.72 | 0.64 | 6400.0 | 11.1111 | 49680 |
| 19 | 50000 | 362 | 320 | 42 | 0.724 | 0.64 | 6400.0 | 11.6022 | 49680 |
| 20 | 50000 | 364 | 320 | 44 | 0.728 | 0.64 | 6400.0 | 12.0879 | 49680 |
| 21 | 50000 | 366 | 320 | 46 | 0.732 | 0.64 | 6400.0 | 12.5683 | 49680 |
| 22 | 50000 | 368 | 320 | 48 | 0.736 | 0.64 | 6400.0 | 13.0435 | 49680 |
| 23 | 50000 | 370 | 320 | 50 | 0.74 | 0.64 | 6400.0 | 13.5135 | 49680 |
| 24 | 50000 | 372 | 320 | 52 | 0.744 | 0.64 | 6400.0 | 13.9785 | 49680 |
| 25 | 50000 | 374 | 320 | 54 | 0.748 | 0.64 | 6400.0 | 14.4385 | 49680 |


### Interpretation

With the input for claims set to 374, the result for claims per 100 is 0.748 compared with 0.7 in trial 13. The event rate rises by 0.048 per hundred. Failed units per million stay fixed at 6,400 because the list of distinct affected handles has not changed. Look at repair histories before assuming a wider production issue.

## Exercise · A serial correction

Cover the result columns in trials 7 and 19. The team separates products previously grouped under a shared customer reference. How does the corrected identity count affect the failed unit rate?

| Trial | Shipped | Claims | Failed | Repeat | Claims per 100 | Failed % | Unit ppm | Repeat % | No confirmed failure |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 50000 | 350 | 296 | 54 | 0.7 | 0.592 | 5920.0 | 15.4286 | 49704 |
| 2 | 50000 | 350 | 298 | 52 | 0.7 | 0.596 | 5960.0 | 14.8571 | 49702 |
| 3 | 50000 | 350 | 300 | 50 | 0.7 | 0.6 | 6000.0 | 14.2857 | 49700 |
| 4 | 50000 | 350 | 302 | 48 | 0.7 | 0.604 | 6040.0 | 13.7143 | 49698 |
| 5 | 50000 | 350 | 304 | 46 | 0.7 | 0.608 | 6080.0 | 13.1429 | 49696 |
| 6 | 50000 | 350 | 306 | 44 | 0.7 | 0.612 | 6120.0 | 12.5714 | 49694 |
| 7 | 50000 | 350 | 308 | 42 | 0.7 | 0.616 | 6160.0 | 12.0 | 49692 |
| 8 | 50000 | 350 | 310 | 40 | 0.7 | 0.62 | 6200.0 | 11.4286 | 49690 |
| 9 | 50000 | 350 | 312 | 38 | 0.7 | 0.624 | 6240.0 | 10.8571 | 49688 |
| 10 | 50000 | 350 | 314 | 36 | 0.7 | 0.628 | 6280.0 | 10.2857 | 49686 |
| 11 | 50000 | 350 | 316 | 34 | 0.7 | 0.632 | 6320.0 | 9.7143 | 49684 |
| 12 | 50000 | 350 | 318 | 32 | 0.7 | 0.636 | 6360.0 | 9.1429 | 49682 |
| 13 | 50000 | 350 | 320 | 30 | 0.7 | 0.64 | 6400.0 | 8.5714 | 49680 |
| 14 | 50000 | 350 | 322 | 28 | 0.7 | 0.644 | 6440.0 | 8.0 | 49678 |
| 15 | 50000 | 350 | 324 | 26 | 0.7 | 0.648 | 6480.0 | 7.4286 | 49676 |
| 16 | 50000 | 350 | 326 | 24 | 0.7 | 0.652 | 6520.0 | 6.8571 | 49674 |
| 17 | 50000 | 350 | 328 | 22 | 0.7 | 0.656 | 6560.0 | 6.2857 | 49672 |
| 18 | 50000 | 350 | 330 | 20 | 0.7 | 0.66 | 6600.0 | 5.7143 | 49670 |
| 19 | 50000 | 350 | 332 | 18 | 0.7 | 0.664 | 6640.0 | 5.1429 | 49668 |
| 20 | 50000 | 350 | 334 | 16 | 0.7 | 0.668 | 6680.0 | 4.5714 | 49666 |
| 21 | 50000 | 350 | 336 | 14 | 0.7 | 0.672 | 6720.0 | 4.0 | 49664 |
| 22 | 50000 | 350 | 338 | 12 | 0.7 | 0.676 | 6760.0 | 3.4286 | 49662 |
| 23 | 50000 | 350 | 340 | 10 | 0.7 | 0.68 | 6800.0 | 2.8571 | 49660 |
| 24 | 50000 | 350 | 342 | 8 | 0.7 | 0.684 | 6840.0 | 2.2857 | 49658 |
| 25 | 50000 | 350 | 344 | 6 | 0.7 | 0.688 | 6880.0 | 1.7143 | 49656 |


### Worked answer

Trial 7 gives 6,160 for unit ppm. Trial 19 gives 6,640. Twelve additional units across fifty thousand shipments add 240 per million. The case rate stays unchanged. Use individual product references to check whether an apparent repeat actually involved a different handle on the same order.
