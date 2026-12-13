---
book: reducing-machine-changeover-time
chapterSlug: follow-the-first-good-part
order: 5
title: "Follow the first good part"
description: "Trace failed trials, successful production and the remaining approval delay to one release time."
draft: false
---

The first rehearsal ends with a small crowd around a carton. The machine was ready after 29 minutes and everyone wants to know whether the new forty two minute release promise has been met. The carton on the table is the third one made. Its label has the right order number. The approval field is still empty.

Mara writes down the completion time while the reviewer finishes the required assessment. A few minutes later she returns to the same line to enter the decision. Keeping those entries separate gives Joel something he can act on if the next change misses its slot.

## Trace the accepted unit backwards

Start with the release record and identify the unit it covers. Match that identifier to the production record. In the illustration the successful cycle began at minute 33 and ended at minute 36. The two earlier cycles ran for two minutes each. Together they explain the interval from readiness at 29 to the successful start at 33.

Approval arrives at minute 41. The five minutes between completion and approval include all remaining review and waiting. If the reviewer began a check during production, only the portion after completion belongs in this final interval. Adding the full review duration would count some elapsed time twice.

## Handle trials of unequal length

The calculator represents unsuccessful work with a count and a duration per attempt. When durations vary, sum the measured durations first. For attempts lasting one, two and six minutes the total is nine. Three attempts at a mean of three reproduce that total. The last attempt alone would give a misleading estimate of eighteen.

Record any separate pause between attempts. A four minute wait for a decision belongs somewhere on the clock even though no carton was being made. For an elapsed estimate, group it with the unsuccessful interval and document that choice, or calculate the pause separately and add it once. Retain the underlying timestamps for later diagnosis.

## Protect the meaning of first good

Suppose two cartons are physically complete before either decision arrives. The reviewer clears the second one and declines the first. The earlier completion cannot serve as the endpoint for first acceptable output. Use the second carton and preserve the disposition of the first.

Where production continues pending approval, several cycles may overlap the review. The simple sequential worksheet then needs a timeline alongside it. Measure from readiness to the accepted completion directly and from that completion to release. Extra cartons produced during the latter interval may require separate tracking under the site procedure.

## Work backwards from the promised time

Joel has thirteen minutes after readiness. The accepted cycle takes three and the remaining approval interval usually takes five in the example. Five minutes are left for unsuccessful work. With two minutes per unsuccessful cycle, two fit and one minute remains. The third failure would use more time than the plan allows.

That calculation supports an early message to the next order. It gives nobody authority to change the acceptance criteria or to stop recording failures. If no acceptable part is available when observation ends, mark the event open and give the elapsed time so far. A later handover must complete the same record before it enters a comparison of finished changes.

Separate the first acceptable unit from approval using observed trial and waiting times. See the [BIZOMAT guide](/tools/first-good-part-time/) for the inputs and use the [calculator](/tools/?tool=first-good-part-time) to check the applicable step.

Review the preceding method in [Plan two independent paths](/reados/publications/reducing-machine-changeover-time/plan-two-independent-paths/).

```figure
type: layers
title: From ready time to release wait
caption: Trace failed trials, successful production and the remaining approval delay to one release time.
- Record | Ready time
- Calculate | Physical completion
- Check | Release wait
```

```figure
type: svg
title: Approval queue
caption: Release minute against wait min in the approval queue worksheet. Lines connect simulated observations.
alt: The plotted values range from 36.00000 to 60.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Release minute</text>
<text class="txs" x="3" y="70">62.88</text>
<text class="txs" x="3" y="178">33.12</text>
<text class="txs" x="82" y="193">0.0</text>
<text class="txs" x="388" y="193">24.0</text>
<text class="txs" x="172" y="220">Wait min</text>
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

## Record A · Lost trials

The release ceiling is 42 minutes. How many unsuccessful attempts can fit at two minutes each? What should be recorded if a third attempt fails?

| Failures | Ready | Retry min | Cycle | Complete | Wait | Release | Target 42 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 29 | 0 | 3 | 32 | 5 | 37 | Met |
| 1 | 29 | 2 | 3 | 34 | 5 | 39 | Met |
| 2 | 29 | 4 | 3 | 36 | 5 | 41 | Met |
| 3 | 29 | 6 | 3 | 38 | 5 | 43 | Miss |
| 4 | 29 | 8 | 3 | 40 | 5 | 45 | Miss |
| 5 | 29 | 10 | 3 | 42 | 5 | 47 | Miss |
| 6 | 29 | 12 | 3 | 44 | 5 | 49 | Miss |
| 7 | 29 | 14 | 3 | 46 | 5 | 51 | Miss |
| 8 | 29 | 16 | 3 | 48 | 5 | 53 | Miss |
| 9 | 29 | 18 | 3 | 50 | 5 | 55 | Miss |
| 10 | 29 | 20 | 3 | 52 | 5 | 57 | Miss |
| 11 | 29 | 22 | 3 | 54 | 5 | 59 | Miss |
| 12 | 29 | 24 | 3 | 56 | 5 | 61 | Miss |
| 13 | 29 | 26 | 3 | 58 | 5 | 63 | Miss |
| 14 | 29 | 28 | 3 | 60 | 5 | 65 | Miss |
| 15 | 29 | 30 | 3 | 62 | 5 | 67 | Miss |
| 16 | 29 | 32 | 3 | 64 | 5 | 69 | Miss |
| 17 | 29 | 34 | 3 | 66 | 5 | 71 | Miss |
| 18 | 29 | 36 | 3 | 68 | 5 | 73 | Miss |
| 19 | 29 | 38 | 3 | 70 | 5 | 75 | Miss |
| 20 | 29 | 40 | 3 | 72 | 5 | 77 | Miss |
| 21 | 29 | 42 | 3 | 74 | 5 | 79 | Miss |
| 22 | 29 | 44 | 3 | 76 | 5 | 81 | Miss |
| 23 | 29 | 46 | 3 | 78 | 5 | 83 | Miss |
| 24 | 29 | 48 | 3 | 80 | 5 | 85 | Miss |


### Interpretation

The fixed portion is 37 minutes. Two unsuccessful attempts take four and leave one minute unused. A third brings release to 43 if the following unit succeeds. Keep the actual unsuccessful count and flag the miss. A missed time target never changes the acceptance requirement.

## Record B · Approval queue

Keep two failed attempts and look down the approval queue. Find the last acceptable wait and the first late one. Which timestamp would make a delayed approval invisible?

| Wait min | Ready | Retry min | Cycle | Complete | Wait | Release | Target 42 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 29 | 4 | 3 | 36 | 0 | 36 | Met |
| 1 | 29 | 4 | 3 | 36 | 1 | 37 | Met |
| 2 | 29 | 4 | 3 | 36 | 2 | 38 | Met |
| 3 | 29 | 4 | 3 | 36 | 3 | 39 | Met |
| 4 | 29 | 4 | 3 | 36 | 4 | 40 | Met |
| 5 | 29 | 4 | 3 | 36 | 5 | 41 | Met |
| 6 | 29 | 4 | 3 | 36 | 6 | 42 | Met |
| 7 | 29 | 4 | 3 | 36 | 7 | 43 | Miss |
| 8 | 29 | 4 | 3 | 36 | 8 | 44 | Miss |
| 9 | 29 | 4 | 3 | 36 | 9 | 45 | Miss |
| 10 | 29 | 4 | 3 | 36 | 10 | 46 | Miss |
| 11 | 29 | 4 | 3 | 36 | 11 | 47 | Miss |
| 12 | 29 | 4 | 3 | 36 | 12 | 48 | Miss |
| 13 | 29 | 4 | 3 | 36 | 13 | 49 | Miss |
| 14 | 29 | 4 | 3 | 36 | 14 | 50 | Miss |
| 15 | 29 | 4 | 3 | 36 | 15 | 51 | Miss |
| 16 | 29 | 4 | 3 | 36 | 16 | 52 | Miss |
| 17 | 29 | 4 | 3 | 36 | 17 | 53 | Miss |
| 18 | 29 | 4 | 3 | 36 | 18 | 54 | Miss |
| 19 | 29 | 4 | 3 | 36 | 19 | 55 | Miss |
| 20 | 29 | 4 | 3 | 36 | 20 | 56 | Miss |
| 21 | 29 | 4 | 3 | 36 | 21 | 57 | Miss |
| 22 | 29 | 4 | 3 | 36 | 22 | 58 | Miss |
| 23 | 29 | 4 | 3 | 36 | 23 | 59 | Miss |
| 24 | 29 | 4 | 3 | 36 | 24 | 60 | Miss |


### Interpretation

The first acceptable unit is complete at 36. Six minutes of waiting use the entire allowance. Seven move release to 43. A record ending at physical completion would show exactly the same 36 on both rows and overlook the cause of the late handover.

## Exercise · Longer accepted cycle

The accepted cycle now takes seven minutes while the rest of the illustrated stages remain unchanged. Find the release time. How much approval time could the plan tolerate if the same 42 minute deadline remained?

| Cycle min | Ready | Retry min | Cycle | Complete | Wait | Release | Target 42 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 29 | 4 | 1 | 34 | 5 | 39 | Met |
| 2 | 29 | 4 | 2 | 35 | 5 | 40 | Met |
| 3 | 29 | 4 | 3 | 36 | 5 | 41 | Met |
| 4 | 29 | 4 | 4 | 37 | 5 | 42 | Met |
| 5 | 29 | 4 | 5 | 38 | 5 | 43 | Miss |
| 6 | 29 | 4 | 6 | 39 | 5 | 44 | Miss |
| 7 | 29 | 4 | 7 | 40 | 5 | 45 | Miss |
| 8 | 29 | 4 | 8 | 41 | 5 | 46 | Miss |
| 9 | 29 | 4 | 9 | 42 | 5 | 47 | Miss |
| 10 | 29 | 4 | 10 | 43 | 5 | 48 | Miss |
| 11 | 29 | 4 | 11 | 44 | 5 | 49 | Miss |
| 12 | 29 | 4 | 12 | 45 | 5 | 50 | Miss |
| 13 | 29 | 4 | 13 | 46 | 5 | 51 | Miss |
| 14 | 29 | 4 | 14 | 47 | 5 | 52 | Miss |
| 15 | 29 | 4 | 15 | 48 | 5 | 53 | Miss |
| 16 | 29 | 4 | 16 | 49 | 5 | 54 | Miss |
| 17 | 29 | 4 | 17 | 50 | 5 | 55 | Miss |
| 18 | 29 | 4 | 18 | 51 | 5 | 56 | Miss |
| 19 | 29 | 4 | 19 | 52 | 5 | 57 | Miss |
| 20 | 29 | 4 | 20 | 53 | 5 | 58 | Miss |
| 21 | 29 | 4 | 21 | 54 | 5 | 59 | Miss |
| 22 | 29 | 4 | 22 | 55 | 5 | 60 | Miss |
| 23 | 29 | 4 | 23 | 56 | 5 | 61 | Miss |
| 24 | 29 | 4 | 24 | 57 | 5 | 62 | Miss |
| 25 | 29 | 4 | 25 | 58 | 5 | 63 | Miss |


### Worked answer

Readiness is 29 and failed trials add four. The seven minute cycle therefore finishes at forty. The listed wait of five gives release at 45. Two minutes of remaining approval time would just meet the deadline. That is a scheduling requirement to discuss with the reviewer, not permission to reduce the required checks.
