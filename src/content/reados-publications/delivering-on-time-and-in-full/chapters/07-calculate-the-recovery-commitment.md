---
book: delivering-on-time-and-in-full
chapterSlug: calculate-the-recovery-commitment
order: 7
title: "Calculate the recovery commitment"
description: "Size a whole unit weekly increase that meets new demand while clearing overdue orders by a fixed deadline."
draft: false
---

The team has 240 overdue units and can supply two hundred a week. A hurried estimate suggests the queue will be gone early in the second week. Lila asks what happens to the 180 new units promised every week. Once those are allowed for, only twenty units remain for the old queue.

The customer wants recovery inside six weeks. Ben needs a weekly commitment that the production and dispatch teams can both support. He starts with the whole six week balance and checks each weekly closing position afterwards.

```figure
type: svg
title: The extra commitment
caption: Illustrative units each week. Each bar uses the same scale.
alt: Required output 220, New orders 180, Old orders 40.
viewbox: 0 0 500 225
body:
<text class="txs" x="10" y="35">Required output</text>
<path class="la" d="M180 31h235.00"/>
<text class="txs" x="430" y="35">220</text>
<text class="txs" x="10" y="85">New orders</text>
<path class="la" d="M180 81h192.27"/>
<text class="txs" x="430" y="85">180</text>
<text class="txs" x="10" y="135">Old orders</text>
<path class="la" d="M180 131h42.73"/>
<text class="txs" x="430" y="135">40</text>
```

## Calculate the minimum output

Six weeks bring 1,080 new units. Add 240 overdue for 1,320 required deliveries. Divide by six to obtain 220 units a week. Existing output supplies twelve hundred across the window. The shortfall is 120 units in total or twenty additional units each week.

At the proposed rate the queue should close each week at two hundred, 160, 120, eighty, forty and zero. At the existing rate the first close is 220 and the sixth is 120. Comparing the two sequences makes it easy to spot a missed commitment before the final week.

## Check whether the increase is constant

For a seven week deadline the opening 240 require a little over 34 extra units above new demand each week. A constant whole unit plan needs 35. In the final week the team can reduce output when all orders are filled. A flexible plan could distribute the same 240 unevenly across weeks if receiving arrangements permit.

If supply equals incoming demand, the existing queue stands still. If supply falls below demand, new arrears accumulate. The extra capacity calculation must cover that growing shortage as well as the opening quantity. When no units are overdue initially, an output shortfall can still create a problem by the deadline.

## Test what the customer can actually receive

Production proposes an extra twenty units on Friday night. The transport team has no collection until Monday. Under a receipt commitment those units cannot help the current Friday balance. Ask for the latest production finish that supports an accepted receipt in the agreed window.

Check the product mix as well. A spare slot for one type of fitting may be useless to a customer waiting for another. Split incompatible demand into separate plans and then reconcile shared resources. Lila agrees to quote the revised completion date only after both production and dispatch have confirmed the same weekly schedule.

Find the extra weekly units needed by the recovery deadline. See the [BIZOMAT guide](/tools/backlog-recovery/) for the inputs and use the [calculator](/tools/?tool=backlog-recovery) to check the applicable step.

Review the preceding method in [Follow outstanding orders](/reados/publications/delivering-on-time-and-in-full/follow-outstanding-orders/).

```figure
type: layers
title: From opening arrears to required output
caption: Size a whole unit weekly increase that meets new demand while clearing overdue orders by a fixed deadline.
- Record | Opening arrears
- Calculate | Weekly balance
- Check | Required output
```

```figure
type: svg
title: Weeks allowed
caption: Required units against weeks in the weeks allowed worksheet. Lines connect simulated observations.
alt: The plotted values range from 190.00000 to 420.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Required units</text>
<text class="txs" x="3" y="70">447.60</text>
<text class="txs" x="3" y="178">162.40</text>
<text class="txs" x="82" y="193">1.0</text>
<text class="txs" x="388" y="193">25.0</text>
<text class="txs" x="172" y="220">Weeks</text>
<path class="la" d="M90.00 77.45 L104.58 122.89 L119.17 138.04 L133.75 145.61 L148.33 150.16 L162.92 153.19 L177.50 155.08 L192.08 156.97 L206.67 158.11 L221.25 159.25 L235.83 160.00 L250.42 160.76 L265.00 161.14 L279.58 161.52 L294.17 162.28 L308.75 162.65 L323.33 162.65 L337.92 163.03 L352.50 163.41 L367.08 163.79 L381.67 163.79 L396.25 164.17 L410.83 164.17 L425.42 164.55 L440.00 164.55"/>
<circle class="bxa" cx="90.00" cy="77.45" r="3"/>
<circle class="bxa" cx="104.58" cy="122.89" r="3"/>
<circle class="bxa" cx="119.17" cy="138.04" r="3"/>
<circle class="bxa" cx="133.75" cy="145.61" r="3"/>
<circle class="bxa" cx="148.33" cy="150.16" r="3"/>
<circle class="bxa" cx="162.92" cy="153.19" r="3"/>
<circle class="bxa" cx="177.50" cy="155.08" r="3"/>
<circle class="bxa" cx="192.08" cy="156.97" r="3"/>
<circle class="bxa" cx="206.67" cy="158.11" r="3"/>
<circle class="bxa" cx="221.25" cy="159.25" r="3"/>
<circle class="bxa" cx="235.83" cy="160.00" r="3"/>
<circle class="bxa" cx="250.42" cy="160.76" r="3"/>
<circle class="bxa" cx="265.00" cy="161.14" r="3"/>
<circle class="bxa" cx="279.58" cy="161.52" r="3"/>
<circle class="bxa" cx="294.17" cy="162.28" r="3"/>
<circle class="bxa" cx="308.75" cy="162.65" r="3"/>
<circle class="bxa" cx="323.33" cy="162.65" r="3"/>
<circle class="bxa" cx="337.92" cy="163.03" r="3"/>
<circle class="bxa" cx="352.50" cy="163.41" r="3"/>
<circle class="bxa" cx="367.08" cy="163.79" r="3"/>
<circle class="bxa" cx="381.67" cy="163.79" r="3"/>
<circle class="bxa" cx="396.25" cy="164.17" r="3"/>
<circle class="bxa" cx="410.83" cy="164.17" r="3"/>
<circle class="bxa" cx="425.42" cy="164.55" r="3"/>
<circle class="bxa" cx="440.00" cy="164.55" r="3"/>
```

## Record A · Weeks allowed

Locate the six week plan and the first window that requires no additional capacity. What happens to the weekly requirement if the recovery deadline moves to seven weeks?

| Weeks | Start | Demand | Capacity | Weeks | Net | Required | Extra | Close |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 240 | 180 | 200 | 1 | 20 | 420 | 220 | 220 |
| 2 | 240 | 180 | 200 | 2 | 20 | 300 | 100 | 200 |
| 3 | 240 | 180 | 200 | 3 | 20 | 260 | 60 | 180 |
| 4 | 240 | 180 | 200 | 4 | 20 | 240 | 40 | 160 |
| 5 | 240 | 180 | 200 | 5 | 20 | 228 | 28 | 140 |
| 6 | 240 | 180 | 200 | 6 | 20 | 220 | 20 | 120 |
| 7 | 240 | 180 | 200 | 7 | 20 | 215 | 15 | 100 |
| 8 | 240 | 180 | 200 | 8 | 20 | 210 | 10 | 80 |
| 9 | 240 | 180 | 200 | 9 | 20 | 207 | 7 | 60 |
| 10 | 240 | 180 | 200 | 10 | 20 | 204 | 4 | 40 |
| 11 | 240 | 180 | 200 | 11 | 20 | 202 | 2 | 20 |
| 12 | 240 | 180 | 200 | 12 | 20 | 200 | 0 | 0 |
| 13 | 240 | 180 | 200 | 13 | 20 | 199 | 0 | 0 |
| 14 | 240 | 180 | 200 | 14 | 20 | 198 | 0 | 0 |
| 15 | 240 | 180 | 200 | 15 | 20 | 196 | 0 | 0 |
| 16 | 240 | 180 | 200 | 16 | 20 | 195 | 0 | 0 |
| 17 | 240 | 180 | 200 | 17 | 20 | 195 | 0 | 0 |
| 18 | 240 | 180 | 200 | 18 | 20 | 194 | 0 | 0 |
| 19 | 240 | 180 | 200 | 19 | 20 | 193 | 0 | 0 |
| 20 | 240 | 180 | 200 | 20 | 20 | 192 | 0 | 0 |
| 21 | 240 | 180 | 200 | 21 | 20 | 192 | 0 | 0 |
| 22 | 240 | 180 | 200 | 22 | 20 | 191 | 0 | 0 |
| 23 | 240 | 180 | 200 | 23 | 20 | 191 | 0 | 0 |
| 24 | 240 | 180 | 200 | 24 | 20 | 190 | 0 | 0 |
| 25 | 240 | 180 | 200 | 25 | 20 | 190 | 0 | 0 |


### Interpretation

Six weeks require forty extra units above weekly demand, giving 220 total and twenty beyond existing capacity. Twelve weeks permit the existing two hundred to clear the queue. Seven weeks require 35 above demand after rounding upwards. Total output of 215 leaves five places spare over seven weeks if no further work arrives beyond the assumed demand.

## Record B · Incoming orders

At what incoming demand does the existing line first stop reducing overdue units? What happens when demand rises a further eight units per week?

| Demand | Start | Demand | Capacity | Weeks | Net | Required | Extra | Close |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 160 | 240 | 160 | 200 | 6 | 40 | 200 | 0 | 0 |
| 162 | 240 | 162 | 200 | 6 | 38 | 202 | 2 | 12 |
| 164 | 240 | 164 | 200 | 6 | 36 | 204 | 4 | 24 |
| 166 | 240 | 166 | 200 | 6 | 34 | 206 | 6 | 36 |
| 168 | 240 | 168 | 200 | 6 | 32 | 208 | 8 | 48 |
| 170 | 240 | 170 | 200 | 6 | 30 | 210 | 10 | 60 |
| 172 | 240 | 172 | 200 | 6 | 28 | 212 | 12 | 72 |
| 174 | 240 | 174 | 200 | 6 | 26 | 214 | 14 | 84 |
| 176 | 240 | 176 | 200 | 6 | 24 | 216 | 16 | 96 |
| 178 | 240 | 178 | 200 | 6 | 22 | 218 | 18 | 108 |
| 180 | 240 | 180 | 200 | 6 | 20 | 220 | 20 | 120 |
| 182 | 240 | 182 | 200 | 6 | 18 | 222 | 22 | 132 |
| 184 | 240 | 184 | 200 | 6 | 16 | 224 | 24 | 144 |
| 186 | 240 | 186 | 200 | 6 | 14 | 226 | 26 | 156 |
| 188 | 240 | 188 | 200 | 6 | 12 | 228 | 28 | 168 |
| 190 | 240 | 190 | 200 | 6 | 10 | 230 | 30 | 180 |
| 192 | 240 | 192 | 200 | 6 | 8 | 232 | 32 | 192 |
| 194 | 240 | 194 | 200 | 6 | 6 | 234 | 34 | 204 |
| 196 | 240 | 196 | 200 | 6 | 4 | 236 | 36 | 216 |
| 198 | 240 | 198 | 200 | 6 | 2 | 238 | 38 | 228 |
| 200 | 240 | 200 | 200 | 6 | 0 | 240 | 40 | 240 |
| 202 | 240 | 202 | 200 | 6 | -2 | 242 | 42 | 252 |
| 204 | 240 | 204 | 200 | 6 | -4 | 244 | 44 | 264 |
| 206 | 240 | 206 | 200 | 6 | -6 | 246 | 46 | 276 |
| 208 | 240 | 208 | 200 | 6 | -8 | 248 | 48 | 288 |


### Interpretation

At two hundred new units per week all output goes to new demand and 240 overdue units remain. At 208, eight additional units accumulate each week. After six weeks the queue is 288. Required weekly output is 248 to cover that demand and clear the opening quantity, a gap of 48.

## Exercise · Output available

Find the lowest available weekly output that clears the original backlog within six weeks. Compare the row immediately below it and explain why the closing shortage is larger than the weekly gap.

| Capacity | Start | Demand | Capacity | Weeks | Net | Required | Extra | Close |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 180 | 240 | 180 | 180 | 6 | 0 | 220 | 40 | 240 |
| 182 | 240 | 180 | 182 | 6 | 2 | 220 | 38 | 228 |
| 184 | 240 | 180 | 184 | 6 | 4 | 220 | 36 | 216 |
| 186 | 240 | 180 | 186 | 6 | 6 | 220 | 34 | 204 |
| 188 | 240 | 180 | 188 | 6 | 8 | 220 | 32 | 192 |
| 190 | 240 | 180 | 190 | 6 | 10 | 220 | 30 | 180 |
| 192 | 240 | 180 | 192 | 6 | 12 | 220 | 28 | 168 |
| 194 | 240 | 180 | 194 | 6 | 14 | 220 | 26 | 156 |
| 196 | 240 | 180 | 196 | 6 | 16 | 220 | 24 | 144 |
| 198 | 240 | 180 | 198 | 6 | 18 | 220 | 22 | 132 |
| 200 | 240 | 180 | 200 | 6 | 20 | 220 | 20 | 120 |
| 202 | 240 | 180 | 202 | 6 | 22 | 220 | 18 | 108 |
| 204 | 240 | 180 | 204 | 6 | 24 | 220 | 16 | 96 |
| 206 | 240 | 180 | 206 | 6 | 26 | 220 | 14 | 84 |
| 208 | 240 | 180 | 208 | 6 | 28 | 220 | 12 | 72 |
| 210 | 240 | 180 | 210 | 6 | 30 | 220 | 10 | 60 |
| 212 | 240 | 180 | 212 | 6 | 32 | 220 | 8 | 48 |
| 214 | 240 | 180 | 214 | 6 | 34 | 220 | 6 | 36 |
| 216 | 240 | 180 | 216 | 6 | 36 | 220 | 4 | 24 |
| 218 | 240 | 180 | 218 | 6 | 38 | 220 | 2 | 12 |
| 220 | 240 | 180 | 220 | 6 | 40 | 220 | 0 | 0 |
| 222 | 240 | 180 | 222 | 6 | 42 | 220 | 0 | 0 |
| 224 | 240 | 180 | 224 | 6 | 44 | 220 | 0 | 0 |
| 226 | 240 | 180 | 226 | 6 | 46 | 220 | 0 | 0 |
| 228 | 240 | 180 | 228 | 6 | 48 | 220 | 0 | 0 |


### Worked answer

At 220 the weekly margin is forty, enough to remove 240 in six weeks. At 218 the margin is 38 and only 228 are removed. The remaining twelve units reflect a two unit gap repeated six times. One extra delivery of two units during the entire period would still leave ten outstanding.
