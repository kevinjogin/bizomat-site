---
book: managing-the-maintenance-backlog
chapterSlug: report-the-month-to-management
order: 8
title: "Report the month to management"
description: "Reconcile ready and blocked work across a month and identify the decision that will change the next period."
draft: false
---

At month end a delivery of parts releases forty hours of work. The workshop has completed more hours than it accepted in new requests, yet the scheduler reports a busy ready list. Priya brings the two lists to the management meeting and asks someone to follow a single job from one to the other.

A job moved off hold has changed its location in the register. Its remaining labour still belongs to the workshop. That simple observation lets the manager distinguish a change in readiness from a change in the total obligation.

## Reconcile the two lists

The month opens with 240 ready hours and sixty blocked. New approvals contribute two hundred ready hours and twenty blocked. Forty hours transfer from blocked to ready. The workshop completes 260 hours of estimated scope from the ready list.

Ready work ends at 220 hours. Blocked work ends at forty. Combined outstanding work is 260 hours. Check independently by starting with three hundred, adding 220 approvals and deducting 260 completions. The transfer disappears from the combined calculation because it enters one list and leaves the other.

## Put a decision beside the numbers

At eighty usable hours per week the ready balance provides 2.75 weeks of cover. The blocked list contains forty hours. Instead of giving all forty a speculative start date, identify the orders whose missing conditions can be resolved by management. Name the person who can decide and the last date that would preserve the next access window.

A short report might say that outstanding work fell by forty hours, half the reduction came from the ready list and half from blocked work. It should also mention that forty hours changed lists. Without that detail a reader might infer that twenty blocked hours were completed directly.

## Preserve the next opening balance

Save the closing job identifiers and remaining estimates. Compare the following opening list with that snapshot before processing new transactions. If a late entry changes a prior figure, identify the affected period and show a visible reconciliation. Equal totals alone cannot detect a missing job replaced by an unrelated addition.

Priya closes the meeting with one unresolved question about the oldest blocked order. The purchasing lead agrees to confirm its release date before the next weekly freeze. The next report will show whether that decision happened and where the job went. This gives the monthly review a purpose beyond explaining the previous month.

Review the preceding method in [Reduce overdue work](/reados/publications/managing-the-maintenance-backlog/reduce-overdue-work/).

```figure
type: layers
title: From opening ledger to closing position
caption: Reconcile ready and blocked work across a month and identify the decision that will change the next period.
- Record | Opening ledger
- Calculate | Transfers
- Check | Closing position
```

```figure
type: svg
title: Parts arrive
caption: Ready hours against released in the parts arrive worksheet. Lines connect simulated observations.
alt: The plotted values range from 180.00000 to 228.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Ready hours</text>
<text class="txs" x="3" y="70">233.76</text>
<text class="txs" x="3" y="178">174.24</text>
<text class="txs" x="82" y="193">0.0</text>
<text class="txs" x="388" y="193">48.0</text>
<text class="txs" x="172" y="220">Released</text>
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

## Record A · Parts arrive

Compare no parts delivered with forty hours released from hold. Which total changes and which total remains the same? What would the next scheduler need to know?

| Released | Start | New ready | New blocked | Released | Done | Ready | Blocked | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 300 | 200 | 20 | 0 | 260 | 180 | 80 | 260 |
| 2 | 300 | 200 | 20 | 2 | 260 | 182 | 78 | 260 |
| 4 | 300 | 200 | 20 | 4 | 260 | 184 | 76 | 260 |
| 6 | 300 | 200 | 20 | 6 | 260 | 186 | 74 | 260 |
| 8 | 300 | 200 | 20 | 8 | 260 | 188 | 72 | 260 |
| 10 | 300 | 200 | 20 | 10 | 260 | 190 | 70 | 260 |
| 12 | 300 | 200 | 20 | 12 | 260 | 192 | 68 | 260 |
| 14 | 300 | 200 | 20 | 14 | 260 | 194 | 66 | 260 |
| 16 | 300 | 200 | 20 | 16 | 260 | 196 | 64 | 260 |
| 18 | 300 | 200 | 20 | 18 | 260 | 198 | 62 | 260 |
| 20 | 300 | 200 | 20 | 20 | 260 | 200 | 60 | 260 |
| 22 | 300 | 200 | 20 | 22 | 260 | 202 | 58 | 260 |
| 24 | 300 | 200 | 20 | 24 | 260 | 204 | 56 | 260 |
| 26 | 300 | 200 | 20 | 26 | 260 | 206 | 54 | 260 |
| 28 | 300 | 200 | 20 | 28 | 260 | 208 | 52 | 260 |
| 30 | 300 | 200 | 20 | 30 | 260 | 210 | 50 | 260 |
| 32 | 300 | 200 | 20 | 32 | 260 | 212 | 48 | 260 |
| 34 | 300 | 200 | 20 | 34 | 260 | 214 | 46 | 260 |
| 36 | 300 | 200 | 20 | 36 | 260 | 216 | 44 | 260 |
| 38 | 300 | 200 | 20 | 38 | 260 | 218 | 42 | 260 |
| 40 | 300 | 200 | 20 | 40 | 260 | 220 | 40 | 260 |
| 42 | 300 | 200 | 20 | 42 | 260 | 222 | 38 | 260 |
| 44 | 300 | 200 | 20 | 44 | 260 | 224 | 36 | 260 |
| 46 | 300 | 200 | 20 | 46 | 260 | 226 | 34 | 260 |
| 48 | 300 | 200 | 20 | 48 | 260 | 228 | 32 | 260 |


### Interpretation

With no releases there are 180 ready hours and eighty blocked. With forty released there are 220 ready and forty blocked. Both totals are 260. The scheduler needs the actual trade, timing and readiness of the released jobs. A release into ready work may raise next week’s cover even though no new order was created.

## Record B · Fresh approvals

Locate the first level of new ready approvals that leaves total outstanding hours unchanged from opening. Explain why the ready balance can grow even when total hours are flat.

| New ready | Start | New ready | New blocked | Released | Done | Ready | Blocked | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 100 | 300 | 100 | 20 | 40 | 260 | 120 | 40 | 160 |
| 110 | 300 | 110 | 20 | 40 | 260 | 130 | 40 | 170 |
| 120 | 300 | 120 | 20 | 40 | 260 | 140 | 40 | 180 |
| 130 | 300 | 130 | 20 | 40 | 260 | 150 | 40 | 190 |
| 140 | 300 | 140 | 20 | 40 | 260 | 160 | 40 | 200 |
| 150 | 300 | 150 | 20 | 40 | 260 | 170 | 40 | 210 |
| 160 | 300 | 160 | 20 | 40 | 260 | 180 | 40 | 220 |
| 170 | 300 | 170 | 20 | 40 | 260 | 190 | 40 | 230 |
| 180 | 300 | 180 | 20 | 40 | 260 | 200 | 40 | 240 |
| 190 | 300 | 190 | 20 | 40 | 260 | 210 | 40 | 250 |
| 200 | 300 | 200 | 20 | 40 | 260 | 220 | 40 | 260 |
| 210 | 300 | 210 | 20 | 40 | 260 | 230 | 40 | 270 |
| 220 | 300 | 220 | 20 | 40 | 260 | 240 | 40 | 280 |
| 230 | 300 | 230 | 20 | 40 | 260 | 250 | 40 | 290 |
| 240 | 300 | 240 | 20 | 40 | 260 | 260 | 40 | 300 |
| 250 | 300 | 250 | 20 | 40 | 260 | 270 | 40 | 310 |
| 260 | 300 | 260 | 20 | 40 | 260 | 280 | 40 | 320 |
| 270 | 300 | 270 | 20 | 40 | 260 | 290 | 40 | 330 |
| 280 | 300 | 280 | 20 | 40 | 260 | 300 | 40 | 340 |
| 290 | 300 | 290 | 20 | 40 | 260 | 310 | 40 | 350 |
| 300 | 300 | 300 | 20 | 40 | 260 | 320 | 40 | 360 |
| 310 | 300 | 310 | 20 | 40 | 260 | 330 | 40 | 370 |
| 320 | 300 | 320 | 20 | 40 | 260 | 340 | 40 | 380 |
| 330 | 300 | 330 | 20 | 40 | 260 | 350 | 40 | 390 |
| 340 | 300 | 340 | 20 | 40 | 260 | 360 | 40 | 400 |


### Interpretation

New ready hours of 240 plus twenty newly blocked hours exactly replace 260 completed hours. Total outstanding stays at three hundred. Forty hours transfer from blocked to ready, leaving forty blocked and 260 ready. Ready work grows by twenty because the transferred amount exceeds the net depletion of the ready list.

## Exercise · Work completed

The workshop must finish with no more than 240 hours outstanding. Determine the minimum completed hours for the stated intake and give the closing split. Could additional transfers alone satisfy the instruction?

| Done | Start | New ready | New blocked | Released | Done | Ready | Blocked | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 180 | 300 | 200 | 20 | 40 | 180 | 300 | 40 | 340 |
| 190 | 300 | 200 | 20 | 40 | 190 | 290 | 40 | 330 |
| 200 | 300 | 200 | 20 | 40 | 200 | 280 | 40 | 320 |
| 210 | 300 | 200 | 20 | 40 | 210 | 270 | 40 | 310 |
| 220 | 300 | 200 | 20 | 40 | 220 | 260 | 40 | 300 |
| 230 | 300 | 200 | 20 | 40 | 230 | 250 | 40 | 290 |
| 240 | 300 | 200 | 20 | 40 | 240 | 240 | 40 | 280 |
| 250 | 300 | 200 | 20 | 40 | 250 | 230 | 40 | 270 |
| 260 | 300 | 200 | 20 | 40 | 260 | 220 | 40 | 260 |
| 270 | 300 | 200 | 20 | 40 | 270 | 210 | 40 | 250 |
| 280 | 300 | 200 | 20 | 40 | 280 | 200 | 40 | 240 |
| 290 | 300 | 200 | 20 | 40 | 290 | 190 | 40 | 230 |
| 300 | 300 | 200 | 20 | 40 | 300 | 180 | 40 | 220 |
| 310 | 300 | 200 | 20 | 40 | 310 | 170 | 40 | 210 |
| 320 | 300 | 200 | 20 | 40 | 320 | 160 | 40 | 200 |
| 330 | 300 | 200 | 20 | 40 | 330 | 150 | 40 | 190 |
| 340 | 300 | 200 | 20 | 40 | 340 | 140 | 40 | 180 |
| 350 | 300 | 200 | 20 | 40 | 350 | 130 | 40 | 170 |
| 360 | 300 | 200 | 20 | 40 | 360 | 120 | 40 | 160 |
| 370 | 300 | 200 | 20 | 40 | 370 | 110 | 40 | 150 |
| 380 | 300 | 200 | 20 | 40 | 380 | 100 | 40 | 140 |
| 390 | 300 | 200 | 20 | 40 | 390 | 90 | 40 | 130 |
| 400 | 300 | 200 | 20 | 40 | 400 | 80 | 40 | 120 |
| 410 | 300 | 200 | 20 | 40 | 410 | 70 | 40 | 110 |
| 420 | 300 | 200 | 20 | 40 | 420 | 60 | 40 | 100 |


### Worked answer

Three hundred opening hours and 220 approved additions require 280 completed hours to leave 240. With forty released, ready work closes at two hundred and blocked work at forty. Further transfers would change the split alone. The overall reduction requires verified completion or a separately justified adjustment to the actual outstanding obligation.
