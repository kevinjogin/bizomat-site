---
book: reducing-machine-changeover-time
chapterSlug: choose-the-finish-event
order: 1
title: "Choose the finish event"
description: "Reconcile a machine readiness clock with the longer interval to approved production."
draft: false
---

At ten on Tuesday morning, Mara closes a job for small cartons. An hour later she signs the packing cell over for trials on the large carton job. When she gets to the afternoon meeting, the board shows a changeover of 72 minutes against her name. She pulls out the log. The entry is in her own handwriting and quite clearly says eleven.

Joel, who plans the next order, brings a different document. It records the time the first large carton was cleared for production. The two signatures describe different decisions. Before the team tries to make either interval shorter, Mara asks for both documents to stay on the table.

```figure
type: svg
title: Two finish lines for the same event
caption: Both clocks begin at the last accepted unit. The second clock continues through approval.
alt: Readiness is at 60 minutes and release is at 72 minutes.
viewbox: 0 0 500 240
body:
<text class="txs" x="45" y="45">Machine ready</text>
<path class="la" d="M45 75H375V60"/>
<text class="txs" x="338" y="45">60 min</text>
<text class="txs" x="45" y="127">Production released</text>
<path class="la" d="M45 158H441V143"/>
<text class="txs" x="406" y="127">72 min</text>
<text class="txs" x="41" y="196">0</text>
<text class="txs" x="280" y="196">12 minutes after readiness</text>
```

## Give zero a physical meaning

Choose a particular unit of the outgoing job. Use the time that unit completed the operation and verify afterwards that it passed. Write down its identifier. If the final carton was rejected, the last good carton might have left several minutes earlier. Record that intervening loss separately inside the observed gap so the next reader can reproduce the clock.

An order close transaction can happen much later. Imagine that Mara finishes the paperwork at ten past ten. Choosing that transaction as the start would recover ten minutes on paper without changing a single event in the cell. Keep the time of entry available for audit and use the event time for the calculation.

## Find the missing twelve minutes

At eleven the cell is ready. Two trials take two minutes each and neither passes. The following carton takes three minutes to complete. Its identity links the completion record at seven past eleven to a release recorded five minutes later. Looking backwards from the signature tells the team which cycle to count as successful.

There are now three useful intervals. Maintenance can compare the sixty minutes to readiness across similar transitions. A process engineer can study the seven minutes from readiness to completion of the accepted unit. Joel needs the whole 72 minutes when he promises the cell to the next order. Each person can see where their interval sits inside the others.

## Agree what a blank means

Suppose the approval appears in the system, but the label on the first carton has no completion time. Release is still known. The split between making the carton and waiting for the signature is unknown. Leave both components unresolved and keep their combined duration. Putting zero against waiting would silently assign the entire interval to production.

Before the next observation, ask two people to record the same change independently. Compare their clocks with a common time source and agree how to handle a shift crossing midnight. Keep seconds until the differences have been calculated. A pair of times rounded independently to the nearest minute can conceal a short trial.

## Make a promise someone can test

Write the proposed measure in ordinary language. For this cell the planner needs elapsed minutes from completion of the last accepted small carton to authorisation of the first accepted large carton. Include the product direction. A return from large to small may require a different review. Give the record to someone who missed the meeting and ask them to select the two timestamps. If they choose another pair, improve the wording before comparing crews.

```figure
type: layers
title: From last accepted unit to approved release
caption: Reconcile a machine readiness clock with the longer interval to approved production.
- Record | Last accepted unit
- Calculate | Machine ready
- Check | Approved release
```

```figure
type: svg
title: Approval queue
caption: Release minute against wait min in the approval queue worksheet. Lines connect simulated observations.
alt: The plotted values range from 67.00000 to 91.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Release minute</text>
<text class="txs" x="3" y="70">93.88</text>
<text class="txs" x="3" y="178">64.12</text>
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

## Record A · Approval queue

Read the sheet from the point of view of the person signing off the first unit. Which observation reproduces the reported gap of 72 minutes, and how late could approval run if the planning allowance were 75 minutes?

| Wait min | Ready | Retry | Cycle | Complete | Approval | Release | After ready |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 60 | 4 | 3 | 67 | 0 | 67 | 7 |
| 1 | 60 | 4 | 3 | 67 | 1 | 68 | 8 |
| 2 | 60 | 4 | 3 | 67 | 2 | 69 | 9 |
| 3 | 60 | 4 | 3 | 67 | 3 | 70 | 10 |
| 4 | 60 | 4 | 3 | 67 | 4 | 71 | 11 |
| 5 | 60 | 4 | 3 | 67 | 5 | 72 | 12 |
| 6 | 60 | 4 | 3 | 67 | 6 | 73 | 13 |
| 7 | 60 | 4 | 3 | 67 | 7 | 74 | 14 |
| 8 | 60 | 4 | 3 | 67 | 8 | 75 | 15 |
| 9 | 60 | 4 | 3 | 67 | 9 | 76 | 16 |
| 10 | 60 | 4 | 3 | 67 | 10 | 77 | 17 |
| 11 | 60 | 4 | 3 | 67 | 11 | 78 | 18 |
| 12 | 60 | 4 | 3 | 67 | 12 | 79 | 19 |
| 13 | 60 | 4 | 3 | 67 | 13 | 80 | 20 |
| 14 | 60 | 4 | 3 | 67 | 14 | 81 | 21 |
| 15 | 60 | 4 | 3 | 67 | 15 | 82 | 22 |
| 16 | 60 | 4 | 3 | 67 | 16 | 83 | 23 |
| 17 | 60 | 4 | 3 | 67 | 17 | 84 | 24 |
| 18 | 60 | 4 | 3 | 67 | 18 | 85 | 25 |
| 19 | 60 | 4 | 3 | 67 | 19 | 86 | 26 |
| 20 | 60 | 4 | 3 | 67 | 20 | 87 | 27 |
| 21 | 60 | 4 | 3 | 67 | 21 | 88 | 28 |
| 22 | 60 | 4 | 3 | 67 | 22 | 89 | 29 |
| 23 | 60 | 4 | 3 | 67 | 23 | 90 | 30 |
| 24 | 60 | 4 | 3 | 67 | 24 | 91 | 31 |


### Interpretation

Physical completion stays at minute 67. Five minutes of waiting brings release to 72. The allowance has room for eight minutes after completion. The first row beyond that boundary is a nine minute wait. None of those rows changes the operator’s sixty minute readiness figure.

## Record B · Trial duration

An observer found a trial sheet with twelve minutes entered under unsuccessful attempts. Assume the remaining stages on this sheet are correct. What should the planner enter and what should the observer check?

| Trials min | Ready | Retry | Cycle | Complete | Approval | Release | After ready |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 60 | 0 | 3 | 63 | 5 | 68 | 8 |
| 1 | 60 | 1 | 3 | 64 | 5 | 69 | 9 |
| 2 | 60 | 2 | 3 | 65 | 5 | 70 | 10 |
| 3 | 60 | 3 | 3 | 66 | 5 | 71 | 11 |
| 4 | 60 | 4 | 3 | 67 | 5 | 72 | 12 |
| 5 | 60 | 5 | 3 | 68 | 5 | 73 | 13 |
| 6 | 60 | 6 | 3 | 69 | 5 | 74 | 14 |
| 7 | 60 | 7 | 3 | 70 | 5 | 75 | 15 |
| 8 | 60 | 8 | 3 | 71 | 5 | 76 | 16 |
| 9 | 60 | 9 | 3 | 72 | 5 | 77 | 17 |
| 10 | 60 | 10 | 3 | 73 | 5 | 78 | 18 |
| 11 | 60 | 11 | 3 | 74 | 5 | 79 | 19 |
| 12 | 60 | 12 | 3 | 75 | 5 | 80 | 20 |
| 13 | 60 | 13 | 3 | 76 | 5 | 81 | 21 |
| 14 | 60 | 14 | 3 | 77 | 5 | 82 | 22 |
| 15 | 60 | 15 | 3 | 78 | 5 | 83 | 23 |
| 16 | 60 | 16 | 3 | 79 | 5 | 84 | 24 |
| 17 | 60 | 17 | 3 | 80 | 5 | 85 | 25 |
| 18 | 60 | 18 | 3 | 81 | 5 | 86 | 26 |
| 19 | 60 | 19 | 3 | 82 | 5 | 87 | 27 |
| 20 | 60 | 20 | 3 | 83 | 5 | 88 | 28 |
| 21 | 60 | 21 | 3 | 84 | 5 | 89 | 29 |
| 22 | 60 | 22 | 3 | 85 | 5 | 90 | 30 |
| 23 | 60 | 23 | 3 | 86 | 5 | 91 | 31 |
| 24 | 60 | 24 | 3 | 87 | 5 | 92 | 32 |


### Interpretation

The machine was ready at sixty. Add twelve for unsuccessful work and three for the accepted cycle to reach 75, then add five for release at eighty. Confirm that the twelve excludes the accepted cycle. Including that cycle in both boxes would push the answer three minutes too far.

## Exercise · Ready earlier

A project promises release inside 55 minutes while leaving everything after readiness unchanged. Find the smallest whole minute reduction in the readiness time that meets the promise. Explain why the adjacent row fails.

| Ready saving | Ready | Retry | Cycle | Complete | Approval | Release | After ready |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 60 | 4 | 3 | 67 | 5 | 72 | 12 |
| 1 | 59 | 4 | 3 | 66 | 5 | 71 | 12 |
| 2 | 58 | 4 | 3 | 65 | 5 | 70 | 12 |
| 3 | 57 | 4 | 3 | 64 | 5 | 69 | 12 |
| 4 | 56 | 4 | 3 | 63 | 5 | 68 | 12 |
| 5 | 55 | 4 | 3 | 62 | 5 | 67 | 12 |
| 6 | 54 | 4 | 3 | 61 | 5 | 66 | 12 |
| 7 | 53 | 4 | 3 | 60 | 5 | 65 | 12 |
| 8 | 52 | 4 | 3 | 59 | 5 | 64 | 12 |
| 9 | 51 | 4 | 3 | 58 | 5 | 63 | 12 |
| 10 | 50 | 4 | 3 | 57 | 5 | 62 | 12 |
| 11 | 49 | 4 | 3 | 56 | 5 | 61 | 12 |
| 12 | 48 | 4 | 3 | 55 | 5 | 60 | 12 |
| 13 | 47 | 4 | 3 | 54 | 5 | 59 | 12 |
| 14 | 46 | 4 | 3 | 53 | 5 | 58 | 12 |
| 15 | 45 | 4 | 3 | 52 | 5 | 57 | 12 |
| 16 | 44 | 4 | 3 | 51 | 5 | 56 | 12 |
| 17 | 43 | 4 | 3 | 50 | 5 | 55 | 12 |
| 18 | 42 | 4 | 3 | 49 | 5 | 54 | 12 |
| 19 | 41 | 4 | 3 | 48 | 5 | 53 | 12 |
| 20 | 40 | 4 | 3 | 47 | 5 | 52 | 12 |
| 21 | 39 | 4 | 3 | 46 | 5 | 51 | 12 |
| 22 | 38 | 4 | 3 | 45 | 5 | 50 | 12 |
| 23 | 37 | 4 | 3 | 44 | 5 | 49 | 12 |
| 24 | 36 | 4 | 3 | 43 | 5 | 48 | 12 |


### Worked answer

The downstream stages consume twelve minutes, leaving 43 for setup. Reducing sixty by seventeen reaches 43 and therefore releases at 55. A saving of sixteen leaves readiness at 44 and release at 56. This is a requirement on the proposed method. The calculation alone provides no evidence that the team can achieve it.
