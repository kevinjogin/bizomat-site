---
book: manufacturing-traceability-and-product-recall-management
chapterSlug: trace-a-supplier-batch
order: 4
title: "Trace a supplier batch"
description: "Combine run registers while removing known intersections and retaining uncertainty about mixed stock."
draft: false
---

The supplier asks which products could contain clips from lot C17. Mina receives two spreadsheets. One contains 5,200 handles from run A. The other lists 4,800 from run B. A further 2,200 handles passed through a line with a mixed bin.

```figure
type: svg
title: Scope of review
caption: Illustrative piece counts. Each bar uses the same scale.
alt: Review 12000, Linked 9800, Uncertain 2200.
viewbox: 0 0 500 225
body:
<text class="txs" x="10" y="35">Review</text>
<path class="la" d="M180 31h235.00"/>
<text class="txs" x="430" y="35">12000</text>
<text class="txs" x="10" y="85">Linked</text>
<path class="la" d="M180 81h191.92"/>
<text class="txs" x="430" y="85">9800</text>
<text class="txs" x="10" y="135">Uncertain</text>
<path class="la" d="M180 131h43.08"/>
<text class="txs" x="430" y="135">2200</text>
```

## Find the intersection

Sort each file by its full product identity and remove duplicate rows within that file for counting purposes. Preserve the original events. Join the two distinct lists on the complete key. Two hundred handles originally built on A were reworked on B and appear in both lists.

Add 5,200 and 4,800 to obtain 10,000 run entries. Deduct the two hundred shared identities once. The linked population is 9,800. A quick alternative check is to keep every A identity and append only the 4,600 B identities absent from A.

## Preserve uncertain links

The mixed line has 2,200 additional serials after checking against both lists. None can yet be excluded in this simulation. The working review population therefore reaches 12,000. This is the number of products to investigate. The evidence does not establish that every product is defective.

The linked percentage uses the whole review population. The shared percentage in these records uses the sum of run entries before deduplication. It describes the size of the correction applied to the combined files. Keep the two denominators in sight when explaining the results.

## Record what would change the population

For each uncertain interval record the earliest and latest serial, the relevant station and the evidence that might resolve it. A time stamped bin change could narrow an interval. Another issue to an unlisted workstation could widen it. Save a version of the serial list at each decision point with the reason for the change.

Give the responsible team the original lists, the intersection report, the additional serial list and the open stores discrepancy. A quantity exercise does not determine the real boundaries of a recall. Actual decisions require the authorised team to assess all relevant evidence and obligations.

Combine overlapping serial lists and additional mixed stock for review. See the [BIZOMAT guide](/tools/batch-traceability/) for the inputs and use the [calculator](/tools/?tool=batch-traceability) to check the applicable step.

Review the preceding method in [Rebuild production genealogy](/reados/publications/manufacturing-traceability-and-product-recall-management/rebuild-production-genealogy/).

```figure
type: layers
title: From run extracts to review scope
caption: Combine run registers while removing known intersections and retaining uncertainty about mixed stock.
- Record | Run extracts
- Calculate | Distinct links
- Check | Review scope
```

```figure
type: svg
title: A larger first run
caption: Scope against run a in the a larger first run worksheet. Lines connect simulated observations.
alt: The plotted values range from 11400.00000 to 12600.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Scope</text>
<text class="txs" x="3" y="70">12744.00</text>
<text class="txs" x="3" y="178">11256.00</text>
<text class="txs" x="82" y="193">4600.0</text>
<text class="txs" x="388" y="193">5800.0</text>
<text class="txs" x="172" y="220">Run A</text>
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

## Record A · A larger first run

Compare trials 1 and 13. An archived scanner file adds previously missing A serials. How much does the review population increase?

| Trial | Run A | Run B | Shared | Additional | Rows | Linked | Scope | Linked % | Shared % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 4600 | 4800 | 200 | 2200 | 9400 | 9200 | 11400 | 80.7018 | 2.1277 |
| 2 | 4650 | 4800 | 200 | 2200 | 9450 | 9250 | 11450 | 80.786 | 2.1164 |
| 3 | 4700 | 4800 | 200 | 2200 | 9500 | 9300 | 11500 | 80.8696 | 2.1053 |
| 4 | 4750 | 4800 | 200 | 2200 | 9550 | 9350 | 11550 | 80.9524 | 2.0942 |
| 5 | 4800 | 4800 | 200 | 2200 | 9600 | 9400 | 11600 | 81.0345 | 2.0833 |
| 6 | 4850 | 4800 | 200 | 2200 | 9650 | 9450 | 11650 | 81.1159 | 2.0725 |
| 7 | 4900 | 4800 | 200 | 2200 | 9700 | 9500 | 11700 | 81.1966 | 2.0619 |
| 8 | 4950 | 4800 | 200 | 2200 | 9750 | 9550 | 11750 | 81.2766 | 2.0513 |
| 9 | 5000 | 4800 | 200 | 2200 | 9800 | 9600 | 11800 | 81.3559 | 2.0408 |
| 10 | 5050 | 4800 | 200 | 2200 | 9850 | 9650 | 11850 | 81.4346 | 2.0305 |
| 11 | 5100 | 4800 | 200 | 2200 | 9900 | 9700 | 11900 | 81.5126 | 2.0202 |
| 12 | 5150 | 4800 | 200 | 2200 | 9950 | 9750 | 11950 | 81.59 | 2.0101 |
| 13 | 5200 | 4800 | 200 | 2200 | 10000 | 9800 | 12000 | 81.6667 | 2.0 |
| 14 | 5250 | 4800 | 200 | 2200 | 10050 | 9850 | 12050 | 81.7427 | 1.99 |
| 15 | 5300 | 4800 | 200 | 2200 | 10100 | 9900 | 12100 | 81.8182 | 1.9802 |
| 16 | 5350 | 4800 | 200 | 2200 | 10150 | 9950 | 12150 | 81.893 | 1.9704 |
| 17 | 5400 | 4800 | 200 | 2200 | 10200 | 10000 | 12200 | 81.9672 | 1.9608 |
| 18 | 5450 | 4800 | 200 | 2200 | 10250 | 10050 | 12250 | 82.0408 | 1.9512 |
| 19 | 5500 | 4800 | 200 | 2200 | 10300 | 10100 | 12300 | 82.1138 | 1.9417 |
| 20 | 5550 | 4800 | 200 | 2200 | 10350 | 10150 | 12350 | 82.1862 | 1.9324 |
| 21 | 5600 | 4800 | 200 | 2200 | 10400 | 10200 | 12400 | 82.2581 | 1.9231 |
| 22 | 5650 | 4800 | 200 | 2200 | 10450 | 10250 | 12450 | 82.3293 | 1.9139 |
| 23 | 5700 | 4800 | 200 | 2200 | 10500 | 10300 | 12500 | 82.4 | 1.9048 |
| 24 | 5750 | 4800 | 200 | 2200 | 10550 | 10350 | 12550 | 82.4701 | 1.8957 |
| 25 | 5800 | 4800 | 200 | 2200 | 10600 | 10400 | 12600 | 82.5397 | 1.8868 |


### Interpretation

The two results for scope are 11,400 and 12,000. Each new A serial adds one unit because the example holds the shared count fixed. In practice, rerun the intersection with B before accepting that assumption. Reworked stock may already have a second record.

## Record B · Another production shift

Start at the centre row and test trial 25. A shift supervisor identifies further B units. How many products now require a location search?

| Trial | Run A | Run B | Shared | Additional | Rows | Linked | Scope | Linked % | Shared % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 5200 | 4200 | 200 | 2200 | 9400 | 9200 | 11400 | 80.7018 | 2.1277 |
| 2 | 5200 | 4250 | 200 | 2200 | 9450 | 9250 | 11450 | 80.786 | 2.1164 |
| 3 | 5200 | 4300 | 200 | 2200 | 9500 | 9300 | 11500 | 80.8696 | 2.1053 |
| 4 | 5200 | 4350 | 200 | 2200 | 9550 | 9350 | 11550 | 80.9524 | 2.0942 |
| 5 | 5200 | 4400 | 200 | 2200 | 9600 | 9400 | 11600 | 81.0345 | 2.0833 |
| 6 | 5200 | 4450 | 200 | 2200 | 9650 | 9450 | 11650 | 81.1159 | 2.0725 |
| 7 | 5200 | 4500 | 200 | 2200 | 9700 | 9500 | 11700 | 81.1966 | 2.0619 |
| 8 | 5200 | 4550 | 200 | 2200 | 9750 | 9550 | 11750 | 81.2766 | 2.0513 |
| 9 | 5200 | 4600 | 200 | 2200 | 9800 | 9600 | 11800 | 81.3559 | 2.0408 |
| 10 | 5200 | 4650 | 200 | 2200 | 9850 | 9650 | 11850 | 81.4346 | 2.0305 |
| 11 | 5200 | 4700 | 200 | 2200 | 9900 | 9700 | 11900 | 81.5126 | 2.0202 |
| 12 | 5200 | 4750 | 200 | 2200 | 9950 | 9750 | 11950 | 81.59 | 2.0101 |
| 13 | 5200 | 4800 | 200 | 2200 | 10000 | 9800 | 12000 | 81.6667 | 2.0 |
| 14 | 5200 | 4850 | 200 | 2200 | 10050 | 9850 | 12050 | 81.7427 | 1.99 |
| 15 | 5200 | 4900 | 200 | 2200 | 10100 | 9900 | 12100 | 81.8182 | 1.9802 |
| 16 | 5200 | 4950 | 200 | 2200 | 10150 | 9950 | 12150 | 81.893 | 1.9704 |
| 17 | 5200 | 5000 | 200 | 2200 | 10200 | 10000 | 12200 | 81.9672 | 1.9608 |
| 18 | 5200 | 5050 | 200 | 2200 | 10250 | 10050 | 12250 | 82.0408 | 1.9512 |
| 19 | 5200 | 5100 | 200 | 2200 | 10300 | 10100 | 12300 | 82.1138 | 1.9417 |
| 20 | 5200 | 5150 | 200 | 2200 | 10350 | 10150 | 12350 | 82.1862 | 1.9324 |
| 21 | 5200 | 5200 | 200 | 2200 | 10400 | 10200 | 12400 | 82.2581 | 1.9231 |
| 22 | 5200 | 5250 | 200 | 2200 | 10450 | 10250 | 12450 | 82.3293 | 1.9139 |
| 23 | 5200 | 5300 | 200 | 2200 | 10500 | 10300 | 12500 | 82.4 | 1.9048 |
| 24 | 5200 | 5350 | 200 | 2200 | 10550 | 10350 | 12550 | 82.4701 | 1.8957 |
| 25 | 5200 | 5400 | 200 | 2200 | 10600 | 10400 | 12600 | 82.5397 | 1.8868 |


### Interpretation

With the input for run b set to 5,400, the result for scope is 12,600 compared with 12,000 in trial 13. The second run grows by six hundred. With the same intersection and uncertain population the scope grows by the same amount. Issue a revised scope list and retain a dated copy of the original so the increase can be explained.

## Exercise · Evidence of rework

Cover the result columns in trials 7 and 19. A repair log proves more products appear in both registers. How many unique products remain to be reviewed?

| Trial | Run A | Run B | Shared | Additional | Rows | Linked | Scope | Linked % | Shared % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 5200 | 4800 | 80 | 2200 | 10000 | 9920 | 12120 | 81.8482 | 0.8 |
| 2 | 5200 | 4800 | 90 | 2200 | 10000 | 9910 | 12110 | 81.8332 | 0.9 |
| 3 | 5200 | 4800 | 100 | 2200 | 10000 | 9900 | 12100 | 81.8182 | 1.0 |
| 4 | 5200 | 4800 | 110 | 2200 | 10000 | 9890 | 12090 | 81.8031 | 1.1 |
| 5 | 5200 | 4800 | 120 | 2200 | 10000 | 9880 | 12080 | 81.7881 | 1.2 |
| 6 | 5200 | 4800 | 130 | 2200 | 10000 | 9870 | 12070 | 81.773 | 1.3 |
| 7 | 5200 | 4800 | 140 | 2200 | 10000 | 9860 | 12060 | 81.7579 | 1.4 |
| 8 | 5200 | 4800 | 150 | 2200 | 10000 | 9850 | 12050 | 81.7427 | 1.5 |
| 9 | 5200 | 4800 | 160 | 2200 | 10000 | 9840 | 12040 | 81.7276 | 1.6 |
| 10 | 5200 | 4800 | 170 | 2200 | 10000 | 9830 | 12030 | 81.7124 | 1.7 |
| 11 | 5200 | 4800 | 180 | 2200 | 10000 | 9820 | 12020 | 81.6972 | 1.8 |
| 12 | 5200 | 4800 | 190 | 2200 | 10000 | 9810 | 12010 | 81.6819 | 1.9 |
| 13 | 5200 | 4800 | 200 | 2200 | 10000 | 9800 | 12000 | 81.6667 | 2.0 |
| 14 | 5200 | 4800 | 210 | 2200 | 10000 | 9790 | 11990 | 81.6514 | 2.1 |
| 15 | 5200 | 4800 | 220 | 2200 | 10000 | 9780 | 11980 | 81.6361 | 2.2 |
| 16 | 5200 | 4800 | 230 | 2200 | 10000 | 9770 | 11970 | 81.6207 | 2.3 |
| 17 | 5200 | 4800 | 240 | 2200 | 10000 | 9760 | 11960 | 81.6054 | 2.4 |
| 18 | 5200 | 4800 | 250 | 2200 | 10000 | 9750 | 11950 | 81.59 | 2.5 |
| 19 | 5200 | 4800 | 260 | 2200 | 10000 | 9740 | 11940 | 81.5745 | 2.6 |
| 20 | 5200 | 4800 | 270 | 2200 | 10000 | 9730 | 11930 | 81.5591 | 2.7 |
| 21 | 5200 | 4800 | 280 | 2200 | 10000 | 9720 | 11920 | 81.5436 | 2.8 |
| 22 | 5200 | 4800 | 290 | 2200 | 10000 | 9710 | 11910 | 81.5281 | 2.9 |
| 23 | 5200 | 4800 | 300 | 2200 | 10000 | 9700 | 11900 | 81.5126 | 3.0 |
| 24 | 5200 | 4800 | 310 | 2200 | 10000 | 9690 | 11890 | 81.4971 | 3.1 |
| 25 | 5200 | 4800 | 320 | 2200 | 10000 | 9680 | 11880 | 81.4815 | 3.2 |


### Worked answer

Trial 7 gives 12,060 for scope. Trial 19 gives 11,940. The additional matches reduce the union by one unit each. Preserve the original run entries and record why each pair belongs to one finished identity. Similar timestamps by themselves cannot justify a merge.
