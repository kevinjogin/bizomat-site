---
book: inventory-accuracy-and-cycle-counting
chapterSlug: measure-record-accuracy
order: 6
title: "Measure record accuracy"
description: "Compare exact matches with tolerance passes and explain what the measured sample can support."
draft: false
---

Two supervisors have counted the same two hundred records. One reports 94 percent accuracy. The other reports 97 percent. The disagreement starts with six records that differ by a small amount but satisfy the agreed tolerance. Both supervisors can reproduce their results from the same page.

Rosa asks them to retain the exact figure and the accepted figure together. The difference between them describes how much the tolerance policy affects the reported outcome. It also tells the team which records might benefit from a closer look at routine measuring practice.

```figure
type: svg
title: One sample, two rules
caption: Illustrative record counts. Each bar uses the same scale.
alt: Records counted 200, Exact 188, Accepted 194.
viewbox: 0 0 500 225
body:
<text class="txs" x="10" y="35">Records counted</text>
<path class="la" d="M180 31h235.00"/>
<text class="txs" x="430" y="35">200</text>
<text class="txs" x="10" y="85">Exact</text>
<path class="la" d="M180 81h220.90"/>
<text class="txs" x="430" y="85">188</text>
<text class="txs" x="10" y="135">Accepted</text>
<path class="la" d="M180 131h227.95"/>
<text class="txs" x="430" y="135">194</text>
```

## Allocate each first count once

Start with the original first observation for every eligible record. In the sample 188 agree exactly. Six more differ but pass the local tolerance. The remaining six are outside tolerance. The three groups sum to two hundred. Count the middle group once only.

Exact accuracy is 188 divided by two hundred. Accepted accuracy is 194 divided by two hundred. If someone supplies a single total of accepted records, subtract exact matches before using the additional field in the calculator. Entering all 194 as additional would double count the exact group.

## Choose the rule before opening the results

A business may use an absolute unit limit for small fittings and a different measurement rule for material recorded by length. Check the item’s approved rule and unit before classifying it. A percentage of recorded quantity is undefined when the recorded balance is zero. Give those cases a documented treatment.

The second worksheet uses arbitrary policy steps to show how classifications can change. Every second step accepts one more of the original twelve differences. It is a sensitivity test. The steps are neither pieces nor percentages and do not prescribe a warehouse policy.

## State what the sample represents

The counting plan visits high priority records more often. If the sample deliberately concentrates on known trouble spots, its rate describes that sample. Estimating the whole store requires a design that represents the population or a justified weighting method. Show results separately by class before deciding whether a combined figure is useful.

A successful recount can close an exception without rewriting the original result. Preserve a second measure for final reconciled records. Rosa uses the first count to monitor process quality and the open exception list to manage follow up. A team that corrects every difference promptly can still have a recurring source of error worth addressing.

Compare exact and accepted accuracy using a single first count per record. See the [BIZOMAT guide](/tools/inventory-accuracy/) for the inputs and use the [calculator](/tools/?tool=inventory-accuracy) to check the applicable step.

Review the preceding method in [Investigate before adjusting](/reados/publications/inventory-accuracy-and-cycle-counting/investigate-before-adjusting/).

```figure
type: layers
title: From first counts to outside tolerance
caption: Compare exact matches with tolerance passes and explain what the measured sample can support.
- Record | First counts
- Calculate | Tolerated differences
- Check | Outside tolerance
```

```figure
type: svg
title: First count quality
caption: Exact accuracy (%) against exact in the first count quality worksheet. Lines connect simulated observations.
alt: The plotted values range from 85.00000 to 97.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Exact accuracy (%)</text>
<text class="txs" x="3" y="70">98.44</text>
<text class="txs" x="3" y="178">83.56</text>
<text class="txs" x="82" y="193">170.0</text>
<text class="txs" x="388" y="193">194.0</text>
<text class="txs" x="172" y="220">Exact</text>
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

## Record A · First count quality

With six additional passes, find the minimum exact matches required to meet a 95 percent accepted target. How does the answer change if management sets the same target on exact matches alone?

| Exact | Sample | Exact | Tolerated | Pass | Miss | Exact % | Accept % | Gap to 95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 170 | 200 | 170 | 6 | 176 | 24 | 85 | 88 | 14 |
| 171 | 200 | 171 | 6 | 177 | 23 | 85.5 | 88.5 | 13 |
| 172 | 200 | 172 | 6 | 178 | 22 | 86 | 89 | 12 |
| 173 | 200 | 173 | 6 | 179 | 21 | 86.5 | 89.5 | 11 |
| 174 | 200 | 174 | 6 | 180 | 20 | 87 | 90 | 10 |
| 175 | 200 | 175 | 6 | 181 | 19 | 87.5 | 90.5 | 9 |
| 176 | 200 | 176 | 6 | 182 | 18 | 88 | 91 | 8 |
| 177 | 200 | 177 | 6 | 183 | 17 | 88.5 | 91.5 | 7 |
| 178 | 200 | 178 | 6 | 184 | 16 | 89 | 92 | 6 |
| 179 | 200 | 179 | 6 | 185 | 15 | 89.5 | 92.5 | 5 |
| 180 | 200 | 180 | 6 | 186 | 14 | 90 | 93 | 4 |
| 181 | 200 | 181 | 6 | 187 | 13 | 90.5 | 93.5 | 3 |
| 182 | 200 | 182 | 6 | 188 | 12 | 91 | 94 | 2 |
| 183 | 200 | 183 | 6 | 189 | 11 | 91.5 | 94.5 | 1 |
| 184 | 200 | 184 | 6 | 190 | 10 | 92 | 95 | 0 |
| 185 | 200 | 185 | 6 | 191 | 9 | 92.5 | 95.5 | 0 |
| 186 | 200 | 186 | 6 | 192 | 8 | 93 | 96 | 0 |
| 187 | 200 | 187 | 6 | 193 | 7 | 93.5 | 96.5 | 0 |
| 188 | 200 | 188 | 6 | 194 | 6 | 94 | 97 | 0 |
| 189 | 200 | 189 | 6 | 195 | 5 | 94.5 | 97.5 | 0 |
| 190 | 200 | 190 | 6 | 196 | 4 | 95 | 98 | 0 |
| 191 | 200 | 191 | 6 | 197 | 3 | 95.5 | 98.5 | 0 |
| 192 | 200 | 192 | 6 | 198 | 2 | 96 | 99 | 0 |
| 193 | 200 | 193 | 6 | 199 | 1 | 96.5 | 99.5 | 0 |
| 194 | 200 | 194 | 6 | 200 | 0 | 97 | 100 | 0 |


### Interpretation

The sample needs 190 passing records. Six tolerated differences reduce the required exact count to 184, which is 92 percent exact. Under an exact only rule the team needs 190 exact matches regardless of tolerance. Use the target definition that was agreed before counting. The two rules answer different questions.

## Record B · Tolerance changes

Compare step zero with step twelve. What improvement would appear on the accepted rate and how many physical discrepancies have actually been prevented?

| Limit step | Sample | Exact | Tolerated | Pass | Miss | Exact % | Accept % | Gap to 95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 200 | 188 | 0 | 188 | 12 | 94 | 94 | 2 |
| 1 | 200 | 188 | 0 | 188 | 12 | 94 | 94 | 2 |
| 2 | 200 | 188 | 1 | 189 | 11 | 94 | 94.5 | 1 |
| 3 | 200 | 188 | 1 | 189 | 11 | 94 | 94.5 | 1 |
| 4 | 200 | 188 | 2 | 190 | 10 | 94 | 95 | 0 |
| 5 | 200 | 188 | 2 | 190 | 10 | 94 | 95 | 0 |
| 6 | 200 | 188 | 3 | 191 | 9 | 94 | 95.5 | 0 |
| 7 | 200 | 188 | 3 | 191 | 9 | 94 | 95.5 | 0 |
| 8 | 200 | 188 | 4 | 192 | 8 | 94 | 96 | 0 |
| 9 | 200 | 188 | 4 | 192 | 8 | 94 | 96 | 0 |
| 10 | 200 | 188 | 5 | 193 | 7 | 94 | 96.5 | 0 |
| 11 | 200 | 188 | 5 | 193 | 7 | 94 | 96.5 | 0 |
| 12 | 200 | 188 | 6 | 194 | 6 | 94 | 97 | 0 |
| 13 | 200 | 188 | 6 | 194 | 6 | 94 | 97 | 0 |
| 14 | 200 | 188 | 7 | 195 | 5 | 94 | 97.5 | 0 |
| 15 | 200 | 188 | 7 | 195 | 5 | 94 | 97.5 | 0 |
| 16 | 200 | 188 | 8 | 196 | 4 | 94 | 98 | 0 |
| 17 | 200 | 188 | 8 | 196 | 4 | 94 | 98 | 0 |
| 18 | 200 | 188 | 9 | 197 | 3 | 94 | 98.5 | 0 |
| 19 | 200 | 188 | 9 | 197 | 3 | 94 | 98.5 | 0 |
| 20 | 200 | 188 | 10 | 198 | 2 | 94 | 99 | 0 |
| 21 | 200 | 188 | 10 | 198 | 2 | 94 | 99 | 0 |
| 22 | 200 | 188 | 11 | 199 | 1 | 94 | 99.5 | 0 |
| 23 | 200 | 188 | 11 | 199 | 1 | 94 | 99.5 | 0 |
| 24 | 200 | 188 | 12 | 200 | 0 | 94 | 100 | 0 |


### Interpretation

The exact count stays at 188 out of two hundred, or 94 percent. Step twelve accepts six other records, raising the reported rate to 97 percent. The gain is three percentage points. All twelve nonmatching records are still present. These steps represent alternative classifications of the same evidence and prevent no discrepancies.

## Exercise · More exact counts

Start with the original two hundred records. All further records match exactly. Will 24 extra observations lift exact accuracy to 95 percent? Calculate the number actually required if the original observations stay in scope.

| Added | Sample | Exact | Tolerated | Pass | Miss | Exact % | Accept % | Gap to 95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 200 | 188 | 6 | 194 | 6 | 94 | 97 | 0 |
| 1 | 201 | 189 | 6 | 195 | 6 | 94.0299 | 97.0149 | 0 |
| 2 | 202 | 190 | 6 | 196 | 6 | 94.0594 | 97.0297 | 0 |
| 3 | 203 | 191 | 6 | 197 | 6 | 94.0887 | 97.0443 | 0 |
| 4 | 204 | 192 | 6 | 198 | 6 | 94.1176 | 97.0588 | 0 |
| 5 | 205 | 193 | 6 | 199 | 6 | 94.1463 | 97.0732 | 0 |
| 6 | 206 | 194 | 6 | 200 | 6 | 94.1748 | 97.0874 | 0 |
| 7 | 207 | 195 | 6 | 201 | 6 | 94.2029 | 97.1014 | 0 |
| 8 | 208 | 196 | 6 | 202 | 6 | 94.2308 | 97.1154 | 0 |
| 9 | 209 | 197 | 6 | 203 | 6 | 94.2584 | 97.1292 | 0 |
| 10 | 210 | 198 | 6 | 204 | 6 | 94.2857 | 97.1429 | 0 |
| 11 | 211 | 199 | 6 | 205 | 6 | 94.3128 | 97.1564 | 0 |
| 12 | 212 | 200 | 6 | 206 | 6 | 94.3396 | 97.1698 | 0 |
| 13 | 213 | 201 | 6 | 207 | 6 | 94.3662 | 97.1831 | 0 |
| 14 | 214 | 202 | 6 | 208 | 6 | 94.3925 | 97.1963 | 0 |
| 15 | 215 | 203 | 6 | 209 | 6 | 94.4186 | 97.2093 | 0 |
| 16 | 216 | 204 | 6 | 210 | 6 | 94.4444 | 97.2222 | 0 |
| 17 | 217 | 205 | 6 | 211 | 6 | 94.47 | 97.235 | 0 |
| 18 | 218 | 206 | 6 | 212 | 6 | 94.4954 | 97.2477 | 0 |
| 19 | 219 | 207 | 6 | 213 | 6 | 94.5205 | 97.2603 | 0 |
| 20 | 220 | 208 | 6 | 214 | 6 | 94.5455 | 97.2727 | 0 |
| 21 | 221 | 209 | 6 | 215 | 6 | 94.5701 | 97.2851 | 0 |
| 22 | 222 | 210 | 6 | 216 | 6 | 94.5946 | 97.2973 | 0 |
| 23 | 223 | 211 | 6 | 217 | 6 | 94.6188 | 97.3094 | 0 |
| 24 | 224 | 212 | 6 | 218 | 6 | 94.6429 | 97.3214 | 0 |


### Worked answer

At 24 additions the result is 212 from 224, about 94.64 percent. Twelve misses must represent no more than five percent of the whole sample. That needs 240 observations or forty additional exact matches. Do not extend a sample selectively to reach a target. The calculation illustrates sensitivity to sample composition.
