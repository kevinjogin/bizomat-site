---
book: delivering-on-time-and-in-full
chapterSlug: build-the-executive-delivery-report
order: 8
title: "Build the executive delivery report"
description: "Combine order counts across periods and quantify the gap to a target without averaging percentages."
draft: false
---

The executive report has room for one delivery percentage. Ben has two periods of different sizes, a list of customers still waiting and a six week recovery request. He starts with the decision management can make. The team wants enough dispatch capacity to place twenty additional units each week.

A delivery percentage alone cannot justify that request. The reader needs to see the customer measure, the current backlog and the proposed change in weekly output. Each uses a different denominator and a different time boundary.

## Combine counts before calculating the rate

The earlier period passed 180 orders out of two hundred. The current month passed 89 out of a hundred. Add the passing counts and the due counts separately. The combined result is 269 from three hundred, about 89.67 percent. Averaging ninety and 89 would give 89.5 and give the smaller month too much weight.

Check that the periods use the same customer rule and contain no duplicate orders. If the agreement changed, show separate results or reconstruct both on a common basis where the evidence permits. A rolling window also requires removing the oldest period when a new one enters.

## Translate the gap into a clear statement

At 95 percent the combined three hundred orders require 285 passes. The observed gap is sixteen. Those sixteen are a comparison with a target. They cannot be converted directly into a number of overdue units because some orders arrived late in full and others had multiple missing lines.

The current month has five timing only failures, three quantity only failures and three shared failures. Place that short breakdown beneath the monthly figure. It tells the reader why two teams may both be working on the same customer problem without inflating the number of affected orders.

## End with the operating decision

The separate outstanding ledger closes at 240 units. Current output exceeds weekly incoming demand by twenty. Clearing in six weeks requires a margin of forty. State the extra twenty units requested each week, who will obtain the additional capacity and when the first receipt will be checked.

Lila schedules the next review after week one. The expected closing queue is two hundred. If it differs, the team will compare new demand, accepted deliveries and any authorised adjustments before changing the forecast. The customer service history stays intact while management can see whether the new commitment is working.

Review the preceding method in [Calculate the recovery commitment](/reados/publications/delivering-on-time-and-in-full/calculate-the-recovery-commitment/).

```figure
type: layers
title: From prior orders to combined result
caption: Combine order counts across periods and quantify the gap to a target without averaging percentages.
- Record | Prior orders
- Calculate | Current orders
- Check | Combined result
```

```figure
type: svg
title: Current passes
caption: Combined OTIF (%) against pass now in the current passes worksheet. Lines connect simulated observations.
alt: The plotted values range from 85.33330 to 93.33330. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Combined OTIF (%)</text>
<text class="txs" x="3" y="70">94.29</text>
<text class="txs" x="3" y="178">84.37</text>
<text class="txs" x="82" y="193">76.0</text>
<text class="txs" x="388" y="193">100.0</text>
<text class="txs" x="172" y="220">Pass now</text>
<path class="la" d="M90.00 164.55 L104.58 160.92 L119.17 157.29 L133.75 153.66 L148.33 150.03 L162.92 146.40 L177.50 142.77 L192.08 139.14 L206.67 135.52 L221.25 131.89 L235.83 128.26 L250.42 124.63 L265.00 121.00 L279.58 117.37 L294.17 113.74 L308.75 110.11 L323.33 106.48 L337.92 102.85 L352.50 99.23 L367.08 95.60 L381.67 91.97 L396.25 88.34 L410.83 84.71 L425.42 81.08 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="104.58" cy="160.92" r="3"/>
<circle class="bxa" cx="119.17" cy="157.29" r="3"/>
<circle class="bxa" cx="133.75" cy="153.66" r="3"/>
<circle class="bxa" cx="148.33" cy="150.03" r="3"/>
<circle class="bxa" cx="162.92" cy="146.40" r="3"/>
<circle class="bxa" cx="177.50" cy="142.77" r="3"/>
<circle class="bxa" cx="192.08" cy="139.14" r="3"/>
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

## Record A · Current passes

The current month passes 89 orders. Work out the combined result and the gap to 95 percent. Would perfect current performance alone have reached the combined target?

| Pass now | Prior | Prior pass | Current | Now pass | All due | All pass | OTIF % | Gap to 95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 76 | 200 | 180 | 100 | 76 | 300 | 256 | 85.3333 | 29 |
| 77 | 200 | 180 | 100 | 77 | 300 | 257 | 85.6667 | 28 |
| 78 | 200 | 180 | 100 | 78 | 300 | 258 | 86 | 27 |
| 79 | 200 | 180 | 100 | 79 | 300 | 259 | 86.3333 | 26 |
| 80 | 200 | 180 | 100 | 80 | 300 | 260 | 86.6667 | 25 |
| 81 | 200 | 180 | 100 | 81 | 300 | 261 | 87 | 24 |
| 82 | 200 | 180 | 100 | 82 | 300 | 262 | 87.3333 | 23 |
| 83 | 200 | 180 | 100 | 83 | 300 | 263 | 87.6667 | 22 |
| 84 | 200 | 180 | 100 | 84 | 300 | 264 | 88 | 21 |
| 85 | 200 | 180 | 100 | 85 | 300 | 265 | 88.3333 | 20 |
| 86 | 200 | 180 | 100 | 86 | 300 | 266 | 88.6667 | 19 |
| 87 | 200 | 180 | 100 | 87 | 300 | 267 | 89 | 18 |
| 88 | 200 | 180 | 100 | 88 | 300 | 268 | 89.3333 | 17 |
| 89 | 200 | 180 | 100 | 89 | 300 | 269 | 89.6667 | 16 |
| 90 | 200 | 180 | 100 | 90 | 300 | 270 | 90 | 15 |
| 91 | 200 | 180 | 100 | 91 | 300 | 271 | 90.3333 | 14 |
| 92 | 200 | 180 | 100 | 92 | 300 | 272 | 90.6667 | 13 |
| 93 | 200 | 180 | 100 | 93 | 300 | 273 | 91 | 12 |
| 94 | 200 | 180 | 100 | 94 | 300 | 274 | 91.3333 | 11 |
| 95 | 200 | 180 | 100 | 95 | 300 | 275 | 91.6667 | 10 |
| 96 | 200 | 180 | 100 | 96 | 300 | 276 | 92 | 9 |
| 97 | 200 | 180 | 100 | 97 | 300 | 277 | 92.3333 | 8 |
| 98 | 200 | 180 | 100 | 98 | 300 | 278 | 92.6667 | 7 |
| 99 | 200 | 180 | 100 | 99 | 300 | 279 | 93 | 6 |
| 100 | 200 | 180 | 100 | 100 | 300 | 280 | 93.3333 | 5 |


### Interpretation

The earlier two hundred contributed 180 passes. Adding 89 gives 269 of three hundred, or about 89.67 percent. The target requires 285 passes. The gap is sixteen. Even a perfect current hundred would yield 280 passes, still five short. The historical gap cannot be repaired by rewriting the current report.

## Record B · Strong earlier period

Keep the current 89 passes. Find the earliest prior passing count that reaches the combined target. What prior percentage does that represent?

| Pass prior | Prior | Prior pass | Current | Now pass | All due | All pass | OTIF % | Gap to 95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 176 | 200 | 176 | 100 | 89 | 300 | 265 | 88.3333 | 20 |
| 177 | 200 | 177 | 100 | 89 | 300 | 266 | 88.6667 | 19 |
| 178 | 200 | 178 | 100 | 89 | 300 | 267 | 89 | 18 |
| 179 | 200 | 179 | 100 | 89 | 300 | 268 | 89.3333 | 17 |
| 180 | 200 | 180 | 100 | 89 | 300 | 269 | 89.6667 | 16 |
| 181 | 200 | 181 | 100 | 89 | 300 | 270 | 90 | 15 |
| 182 | 200 | 182 | 100 | 89 | 300 | 271 | 90.3333 | 14 |
| 183 | 200 | 183 | 100 | 89 | 300 | 272 | 90.6667 | 13 |
| 184 | 200 | 184 | 100 | 89 | 300 | 273 | 91 | 12 |
| 185 | 200 | 185 | 100 | 89 | 300 | 274 | 91.3333 | 11 |
| 186 | 200 | 186 | 100 | 89 | 300 | 275 | 91.6667 | 10 |
| 187 | 200 | 187 | 100 | 89 | 300 | 276 | 92 | 9 |
| 188 | 200 | 188 | 100 | 89 | 300 | 277 | 92.3333 | 8 |
| 189 | 200 | 189 | 100 | 89 | 300 | 278 | 92.6667 | 7 |
| 190 | 200 | 190 | 100 | 89 | 300 | 279 | 93 | 6 |
| 191 | 200 | 191 | 100 | 89 | 300 | 280 | 93.3333 | 5 |
| 192 | 200 | 192 | 100 | 89 | 300 | 281 | 93.6667 | 4 |
| 193 | 200 | 193 | 100 | 89 | 300 | 282 | 94 | 3 |
| 194 | 200 | 194 | 100 | 89 | 300 | 283 | 94.3333 | 2 |
| 195 | 200 | 195 | 100 | 89 | 300 | 284 | 94.6667 | 1 |
| 196 | 200 | 196 | 100 | 89 | 300 | 285 | 95 | 0 |
| 197 | 200 | 197 | 100 | 89 | 300 | 286 | 95.3333 | 0 |
| 198 | 200 | 198 | 100 | 89 | 300 | 287 | 95.6667 | 0 |
| 199 | 200 | 199 | 100 | 89 | 300 | 288 | 96 | 0 |
| 200 | 200 | 200 | 100 | 89 | 300 | 289 | 96.3333 | 0 |


### Interpretation

The combined population requires 285 passing orders. Subtract the current 89 to obtain 196 earlier passes from two hundred, or 98 percent. At 195 the combined result is 284 from three hundred. A rounded headline may appear close to target, so check the required integer count before assigning a result.

## Exercise · More perfect orders

Add twenty perfect orders to the original combined record. Explain why the passing count goes up by twenty but the gap to target falls by only one. How many additional perfect orders would close the original gap if all previous orders stayed in scope?

| Extra | Prior | Prior pass | Current | Now pass | All due | All pass | OTIF % | Gap to 95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 200 | 180 | 100 | 89 | 300 | 269 | 89.6667 | 16 |
| 1 | 200 | 180 | 101 | 90 | 301 | 270 | 89.701 | 16 |
| 2 | 200 | 180 | 102 | 91 | 302 | 271 | 89.7351 | 16 |
| 3 | 200 | 180 | 103 | 92 | 303 | 272 | 89.769 | 16 |
| 4 | 200 | 180 | 104 | 93 | 304 | 273 | 89.8026 | 16 |
| 5 | 200 | 180 | 105 | 94 | 305 | 274 | 89.8361 | 16 |
| 6 | 200 | 180 | 106 | 95 | 306 | 275 | 89.8693 | 16 |
| 7 | 200 | 180 | 107 | 96 | 307 | 276 | 89.9023 | 16 |
| 8 | 200 | 180 | 108 | 97 | 308 | 277 | 89.9351 | 16 |
| 9 | 200 | 180 | 109 | 98 | 309 | 278 | 89.9676 | 16 |
| 10 | 200 | 180 | 110 | 99 | 310 | 279 | 90 | 16 |
| 11 | 200 | 180 | 111 | 100 | 311 | 280 | 90.0322 | 16 |
| 12 | 200 | 180 | 112 | 101 | 312 | 281 | 90.0641 | 16 |
| 13 | 200 | 180 | 113 | 102 | 313 | 282 | 90.0958 | 16 |
| 14 | 200 | 180 | 114 | 103 | 314 | 283 | 90.1274 | 16 |
| 15 | 200 | 180 | 115 | 104 | 315 | 284 | 90.1587 | 16 |
| 16 | 200 | 180 | 116 | 105 | 316 | 285 | 90.1899 | 16 |
| 17 | 200 | 180 | 117 | 106 | 317 | 286 | 90.2208 | 16 |
| 18 | 200 | 180 | 118 | 107 | 318 | 287 | 90.2516 | 16 |
| 19 | 200 | 180 | 119 | 108 | 319 | 288 | 90.2821 | 16 |
| 20 | 200 | 180 | 120 | 109 | 320 | 289 | 90.3125 | 15 |
| 21 | 200 | 180 | 121 | 110 | 321 | 290 | 90.3427 | 15 |
| 22 | 200 | 180 | 122 | 111 | 322 | 291 | 90.3727 | 15 |
| 23 | 200 | 180 | 123 | 112 | 323 | 292 | 90.4025 | 15 |
| 24 | 200 | 180 | 124 | 113 | 324 | 293 | 90.4321 | 15 |


### Worked answer

The new count is 289 of 320 and the target count is 304, leaving fifteen. Each twenty perfect orders increase the target by nineteen. Closing sixteen original missing passes therefore takes 320 perfect additions. That gives 589 of 620, exactly 95 percent. This is a sensitivity calculation, not a proposal to change the reporting period.
