---
book: the-hidden-factory
chapterSlug: close-the-month-without-hiding-the-queue
order: 8
title: "Close the month without hiding the queue"
description: "Carry opening cases, new returns and unresolved work into a monthly report with consistent populations."
draft: false
---

The month ends with twelve open cases. It began with twelve. The weekly improvement meeting is about to move on when Ash asks whether they are the same twelve kits. Two are old cases waiting on a decision. Ten arrived during the month. The size of the queue has stayed still while most of its contents have changed.

Nina needs two views of this record. The bench supervisor needs every case that entered or left during the month. The production team needs the outcomes of kits from a particular run. The same register can supply both views if it retains the original start and the dates of later decisions.

## Balance the bench

Take twelve cases carried in and add a hundred new cases. Ten of the older cases close. Among new cases, seventy recover and twenty are scrapped. The total number closed is a hundred. Subtract those closures from 112 cases available to leave twelve open.

Check the age split separately. Twelve older cases less ten closed gives two still waiting. A hundred new cases less ninety closed gives ten waiting. The two balances add to the closing queue. A second visit to an open case can increase the workload without changing either balance.

## Keep the run intact

Suppose the new hundred cases all arose from a thousand kits started this month, with nine hundred passing cleanly. Seventy new recoveries bring observed acceptance to 970. Twenty are scrapped and ten await a decision. The provisional accepted proportion is 97 percent. The eventual result can range from 97 to 98 percent if each remaining kit can only recover or be scrapped.

Adding the ten older closures as recoveries would produce a confident looking 98 percent immediately. The older kits belong to earlier starts and their actual dispositions have yet to be specified here. Trace each closure back to its original run before updating that run’s outcome.

## Set a clear reporting cut off

Choose the end of the last reporting shift and record the time zone. Keep an event time and an entry time for late decisions. If a release on Friday is entered on Monday, follow the agreed reporting rule and retain the adjustment in the next reconciliation. Never silently move the opening count to make a difference disappear.

Take a snapshot of the open identifiers. For each one retain the arrival date, latest decision, responsible person and next review. Compare that list with the next opening list. Matching totals can hide one missing case and one duplicate, so compare the identifiers as well.

## Write the line that prompts action

Nina reports a hundred arrivals and a hundred closures, with twelve outstanding including two carried from earlier work. She gives the two older cases an owner and a review date. On the next line she reports clean output and provisional acceptance for the current run. Visit hours appear separately against the station allowance.

At the next meeting Ash can answer three questions without rebuilding the month. Which kits still need a decision, how much time did repeat work take and how many kits passed without a return? Each answer can be traced to the register and each leads to a different action.

Review the preceding method in [Choose the first improvement trial](/reados/publications/the-hidden-factory/choose-the-first-improvement-trial/).

```figure
type: layers
title: From opening balance to closing queue
caption: Carry opening cases, new returns and unresolved work into a monthly report with consistent populations.
- Record | Opening balance
- Calculate | Closed cases
- Check | Closing queue
```

```figure
type: svg
title: New arrivals
caption: Closing cases against new cases in the new arrivals worksheet. Lines connect simulated observations.
alt: The plotted values range from 2.00000 to 26.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Closing cases</text>
<text class="txs" x="3" y="70">28.88</text>
<text class="txs" x="3" y="178">-0.88</text>
<text class="txs" x="82" y="193">90.0</text>
<text class="txs" x="388" y="193">114.0</text>
<text class="txs" x="172" y="220">New cases</text>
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

## Record A · Opening queue

All new cases close during the month. Why can a queue remain at the end, and which row describes twelve cases still waiting?

| Opening | Old in | New in | Old out | New good | New scrap | Closing cases | Open new |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 100 | 0 | 80 | 20 | 0 | 0 |
| 1 | 1 | 100 | 0 | 80 | 20 | 1 | 0 |
| 2 | 2 | 100 | 0 | 80 | 20 | 2 | 0 |
| 3 | 3 | 100 | 0 | 80 | 20 | 3 | 0 |
| 4 | 4 | 100 | 0 | 80 | 20 | 4 | 0 |
| 5 | 5 | 100 | 0 | 80 | 20 | 5 | 0 |
| 6 | 6 | 100 | 0 | 80 | 20 | 6 | 0 |
| 7 | 7 | 100 | 0 | 80 | 20 | 7 | 0 |
| 8 | 8 | 100 | 0 | 80 | 20 | 8 | 0 |
| 9 | 9 | 100 | 0 | 80 | 20 | 9 | 0 |
| 10 | 10 | 100 | 0 | 80 | 20 | 10 | 0 |
| 11 | 11 | 100 | 0 | 80 | 20 | 11 | 0 |
| 12 | 12 | 100 | 0 | 80 | 20 | 12 | 0 |
| 13 | 13 | 100 | 0 | 80 | 20 | 13 | 0 |
| 14 | 14 | 100 | 0 | 80 | 20 | 14 | 0 |
| 15 | 15 | 100 | 0 | 80 | 20 | 15 | 0 |
| 16 | 16 | 100 | 0 | 80 | 20 | 16 | 0 |
| 17 | 17 | 100 | 0 | 80 | 20 | 17 | 0 |
| 18 | 18 | 100 | 0 | 80 | 20 | 18 | 0 |
| 19 | 19 | 100 | 0 | 80 | 20 | 19 | 0 |
| 20 | 20 | 100 | 0 | 80 | 20 | 20 | 0 |
| 21 | 21 | 100 | 0 | 80 | 20 | 21 | 0 |
| 22 | 22 | 100 | 0 | 80 | 20 | 22 | 0 |
| 23 | 23 | 100 | 0 | 80 | 20 | 23 | 0 |
| 24 | 24 | 100 | 0 | 80 | 20 | 24 | 0 |


### Interpretation

The old cases never close in this particular sheet. With twelve carried in, the one hundred new arrivals and one hundred new closures cancel. Twelve remain at month end. A zero balance for the new cohort does not mean that the bench has no unfinished work.

## Record B · New arrivals

Find the row for one hundred new arrivals. How many closing cases belong to each period and how many total cases closed?

| New cases | Old in | New in | Old out | New good | New scrap | Closing cases | Open new |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 90 | 12 | 90 | 10 | 70 | 20 | 2 | 0 |
| 91 | 12 | 91 | 10 | 70 | 20 | 3 | 1 |
| 92 | 12 | 92 | 10 | 70 | 20 | 4 | 2 |
| 93 | 12 | 93 | 10 | 70 | 20 | 5 | 3 |
| 94 | 12 | 94 | 10 | 70 | 20 | 6 | 4 |
| 95 | 12 | 95 | 10 | 70 | 20 | 7 | 5 |
| 96 | 12 | 96 | 10 | 70 | 20 | 8 | 6 |
| 97 | 12 | 97 | 10 | 70 | 20 | 9 | 7 |
| 98 | 12 | 98 | 10 | 70 | 20 | 10 | 8 |
| 99 | 12 | 99 | 10 | 70 | 20 | 11 | 9 |
| 100 | 12 | 100 | 10 | 70 | 20 | 12 | 10 |
| 101 | 12 | 101 | 10 | 70 | 20 | 13 | 11 |
| 102 | 12 | 102 | 10 | 70 | 20 | 14 | 12 |
| 103 | 12 | 103 | 10 | 70 | 20 | 15 | 13 |
| 104 | 12 | 104 | 10 | 70 | 20 | 16 | 14 |
| 105 | 12 | 105 | 10 | 70 | 20 | 17 | 15 |
| 106 | 12 | 106 | 10 | 70 | 20 | 18 | 16 |
| 107 | 12 | 107 | 10 | 70 | 20 | 19 | 17 |
| 108 | 12 | 108 | 10 | 70 | 20 | 20 | 18 |
| 109 | 12 | 109 | 10 | 70 | 20 | 21 | 19 |
| 110 | 12 | 110 | 10 | 70 | 20 | 22 | 20 |
| 111 | 12 | 111 | 10 | 70 | 20 | 23 | 21 |
| 112 | 12 | 112 | 10 | 70 | 20 | 24 | 22 |
| 113 | 12 | 113 | 10 | 70 | 20 | 25 | 23 |
| 114 | 12 | 114 | 10 | 70 | 20 | 26 | 24 |


### Interpretation

Twelve old cases arrive with the opening balance and ten close. Seventy new cases recover and twenty are scrapped. Ten new cases and two old cases remain. Total closures are one hundred, matching new arrivals. The unchanged queue length conceals a change in its membership.

## Exercise · Close older cases

An opening backlog of 24 cases must fall to six. The new cohort is fully resolved in the same month. How many older cases must close, how many total closures must be reported and what final yield can be attributed to the new cohort of a thousand starts?

| Old closed | Old in | New in | Old out | New good | New scrap | Closing cases | Open new |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 24 | 100 | 0 | 80 | 20 | 24 | 0 |
| 1 | 24 | 100 | 1 | 80 | 20 | 23 | 0 |
| 2 | 24 | 100 | 2 | 80 | 20 | 22 | 0 |
| 3 | 24 | 100 | 3 | 80 | 20 | 21 | 0 |
| 4 | 24 | 100 | 4 | 80 | 20 | 20 | 0 |
| 5 | 24 | 100 | 5 | 80 | 20 | 19 | 0 |
| 6 | 24 | 100 | 6 | 80 | 20 | 18 | 0 |
| 7 | 24 | 100 | 7 | 80 | 20 | 17 | 0 |
| 8 | 24 | 100 | 8 | 80 | 20 | 16 | 0 |
| 9 | 24 | 100 | 9 | 80 | 20 | 15 | 0 |
| 10 | 24 | 100 | 10 | 80 | 20 | 14 | 0 |
| 11 | 24 | 100 | 11 | 80 | 20 | 13 | 0 |
| 12 | 24 | 100 | 12 | 80 | 20 | 12 | 0 |
| 13 | 24 | 100 | 13 | 80 | 20 | 11 | 0 |
| 14 | 24 | 100 | 14 | 80 | 20 | 10 | 0 |
| 15 | 24 | 100 | 15 | 80 | 20 | 9 | 0 |
| 16 | 24 | 100 | 16 | 80 | 20 | 8 | 0 |
| 17 | 24 | 100 | 17 | 80 | 20 | 7 | 0 |
| 18 | 24 | 100 | 18 | 80 | 20 | 6 | 0 |
| 19 | 24 | 100 | 19 | 80 | 20 | 5 | 0 |
| 20 | 24 | 100 | 20 | 80 | 20 | 4 | 0 |
| 21 | 24 | 100 | 21 | 80 | 20 | 3 | 0 |
| 22 | 24 | 100 | 22 | 80 | 20 | 2 | 0 |
| 23 | 24 | 100 | 23 | 80 | 20 | 1 | 0 |
| 24 | 24 | 100 | 24 | 80 | 20 | 0 | 0 |


### Worked answer

Close eighteen older cases in addition to the hundred new ones. Report 118 closures and six carried forward. Only the eighty recoveries from the new returns belong beside its 900 clean units. That gives 980 accepted from a thousand or 98 percent. The older closures require their own original cohort and outcome records.
