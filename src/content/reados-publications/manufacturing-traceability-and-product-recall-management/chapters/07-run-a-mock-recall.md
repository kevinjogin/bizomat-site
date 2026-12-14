---
book: manufacturing-traceability-and-product-recall-management
chapterSlug: run-a-mock-recall
order: 7
title: "Run a mock recall"
description: "Compare tracing coverage with elapsed time and identify the stage consuming the exercise margin."
draft: false
---

At nine in the morning a facilitator hands the team a sealed exercise brief. It requests the latest verified destination for 12,000 serials. The agreed exercise target is at least 99 percent within ninety minutes. Every message is labelled as an exercise and uses the simulation contact list.

## Agree when the clock stops

The clock starts when the request is issued. It stops at a recorded checkpoint after independent review of the file. In the baseline run, extracting records takes 25 minutes, matching them takes fifty and review takes thirty. These stages are sequential and include waiting.

The team finishes at 10.45 in the morning after 105 minutes. The deadline was 10.30. Subtract elapsed time from the allowed ninety minutes to obtain a negative margin of fifteen. Keep the sign so a late exercise cannot look like one with time to spare.

## Check evidence quality

Reviewers accept 11,880 complete records. Divide by 12,000 for 99 percent coverage. The other 120 lack a verified chain. The team reached the required coverage at the recorded checkpoint but missed the time goal. Without a separately verified earlier snapshot, the final file cannot prove what was available at ninety minutes.

A destination match in this drill is a record result. It provides no confirmation of a physical hold. A team can have 99 percent trace coverage while reporting only 95 percent controlled in the separate reconciliation.

## Plan the next trial

Capture the minute each handover occurred. Ask the analyst which exceptions took longest to resolve. A common source of delay is joining old and new item codes manually. Prepare a controlled reference table and repeat the exercise with another representative lot.

Use the same evidence rule and the same start event. If the second lot is smaller, record the size difference before attributing every minute saved to the change. Include an unexpected split shipment so the test exercises the revised process.

The worksheets hold coverage constant to isolate timing. To explore the other boundary, enter 11,879 verified records and ninety minutes in the calculator. One missing verification below the threshold prevents a pass even when time is exactly on target.

Check the evidence target and elapsed time at the same checkpoint. See the [BIZOMAT guide](/tools/mock-recall-performance/) for the inputs and use the [calculator](/tools/?tool=mock-recall-performance) to check the applicable step.

Review the preceding method in [Reconcile contained stock](/reados/publications/manufacturing-traceability-and-product-recall-management/reconcile-contained-stock/).

```figure
type: layers
title: From requested records to time margin
caption: Compare tracing coverage with elapsed time and identify the stage consuming the exercise margin.
- Record | Requested records
- Calculate | Verified coverage
- Check | Time margin
```

```figure
type: svg
title: Finding the extract
caption: Margin against extract min in the finding the extract worksheet. Lines connect simulated observations.
alt: The plotted values range from -27.00000 to -3.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Margin</text>
<text class="txs" x="3" y="70">-0.12</text>
<text class="txs" x="3" y="178">-29.88</text>
<text class="txs" x="82" y="193">13.0</text>
<text class="txs" x="388" y="193">37.0</text>
<text class="txs" x="172" y="220">Extract min</text>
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

## Record A · Finding the extract

Compare trials 1 and 13. A saved report reduces extraction time. Does that saving alone restore the time target?

| Trial | Extract min | Match min | Review min | Limit min | Verified | Requested | Elapsed | Margin | Coverage % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 13 | 50 | 30 | 90 | 11880 | 12000 | 93 | -3 | 99.0 |
| 2 | 14 | 50 | 30 | 90 | 11880 | 12000 | 94 | -4 | 99.0 |
| 3 | 15 | 50 | 30 | 90 | 11880 | 12000 | 95 | -5 | 99.0 |
| 4 | 16 | 50 | 30 | 90 | 11880 | 12000 | 96 | -6 | 99.0 |
| 5 | 17 | 50 | 30 | 90 | 11880 | 12000 | 97 | -7 | 99.0 |
| 6 | 18 | 50 | 30 | 90 | 11880 | 12000 | 98 | -8 | 99.0 |
| 7 | 19 | 50 | 30 | 90 | 11880 | 12000 | 99 | -9 | 99.0 |
| 8 | 20 | 50 | 30 | 90 | 11880 | 12000 | 100 | -10 | 99.0 |
| 9 | 21 | 50 | 30 | 90 | 11880 | 12000 | 101 | -11 | 99.0 |
| 10 | 22 | 50 | 30 | 90 | 11880 | 12000 | 102 | -12 | 99.0 |
| 11 | 23 | 50 | 30 | 90 | 11880 | 12000 | 103 | -13 | 99.0 |
| 12 | 24 | 50 | 30 | 90 | 11880 | 12000 | 104 | -14 | 99.0 |
| 13 | 25 | 50 | 30 | 90 | 11880 | 12000 | 105 | -15 | 99.0 |
| 14 | 26 | 50 | 30 | 90 | 11880 | 12000 | 106 | -16 | 99.0 |
| 15 | 27 | 50 | 30 | 90 | 11880 | 12000 | 107 | -17 | 99.0 |
| 16 | 28 | 50 | 30 | 90 | 11880 | 12000 | 108 | -18 | 99.0 |
| 17 | 29 | 50 | 30 | 90 | 11880 | 12000 | 109 | -19 | 99.0 |
| 18 | 30 | 50 | 30 | 90 | 11880 | 12000 | 110 | -20 | 99.0 |
| 19 | 31 | 50 | 30 | 90 | 11880 | 12000 | 111 | -21 | 99.0 |
| 20 | 32 | 50 | 30 | 90 | 11880 | 12000 | 112 | -22 | 99.0 |
| 21 | 33 | 50 | 30 | 90 | 11880 | 12000 | 113 | -23 | 99.0 |
| 22 | 34 | 50 | 30 | 90 | 11880 | 12000 | 114 | -24 | 99.0 |
| 23 | 35 | 50 | 30 | 90 | 11880 | 12000 | 115 | -25 | 99.0 |
| 24 | 36 | 50 | 30 | 90 | 11880 | 12000 | 116 | -26 | 99.0 |
| 25 | 37 | 50 | 30 | 90 | 11880 | 12000 | 117 | -27 | 99.0 |


### Interpretation

The two results for margin are -3 and -15. Even the faster extraction leaves three minutes to recover. The team still needs time for matching and review. Keep the original request timestamp when comparing results or the apparent improvement could be an artefact of a later start.

## Record B · A manual match

Start at the centre row and test trial 25. The analyst loses time joining two incompatible exports. Quantify the additional delay and identify a useful improvement trial.

| Trial | Extract min | Match min | Review min | Limit min | Verified | Requested | Elapsed | Margin | Coverage % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 25 | 26 | 30 | 90 | 11880 | 12000 | 81 | 9 | 99.0 |
| 2 | 25 | 28 | 30 | 90 | 11880 | 12000 | 83 | 7 | 99.0 |
| 3 | 25 | 30 | 30 | 90 | 11880 | 12000 | 85 | 5 | 99.0 |
| 4 | 25 | 32 | 30 | 90 | 11880 | 12000 | 87 | 3 | 99.0 |
| 5 | 25 | 34 | 30 | 90 | 11880 | 12000 | 89 | 1 | 99.0 |
| 6 | 25 | 36 | 30 | 90 | 11880 | 12000 | 91 | -1 | 99.0 |
| 7 | 25 | 38 | 30 | 90 | 11880 | 12000 | 93 | -3 | 99.0 |
| 8 | 25 | 40 | 30 | 90 | 11880 | 12000 | 95 | -5 | 99.0 |
| 9 | 25 | 42 | 30 | 90 | 11880 | 12000 | 97 | -7 | 99.0 |
| 10 | 25 | 44 | 30 | 90 | 11880 | 12000 | 99 | -9 | 99.0 |
| 11 | 25 | 46 | 30 | 90 | 11880 | 12000 | 101 | -11 | 99.0 |
| 12 | 25 | 48 | 30 | 90 | 11880 | 12000 | 103 | -13 | 99.0 |
| 13 | 25 | 50 | 30 | 90 | 11880 | 12000 | 105 | -15 | 99.0 |
| 14 | 25 | 52 | 30 | 90 | 11880 | 12000 | 107 | -17 | 99.0 |
| 15 | 25 | 54 | 30 | 90 | 11880 | 12000 | 109 | -19 | 99.0 |
| 16 | 25 | 56 | 30 | 90 | 11880 | 12000 | 111 | -21 | 99.0 |
| 17 | 25 | 58 | 30 | 90 | 11880 | 12000 | 113 | -23 | 99.0 |
| 18 | 25 | 60 | 30 | 90 | 11880 | 12000 | 115 | -25 | 99.0 |
| 19 | 25 | 62 | 30 | 90 | 11880 | 12000 | 117 | -27 | 99.0 |
| 20 | 25 | 64 | 30 | 90 | 11880 | 12000 | 119 | -29 | 99.0 |
| 21 | 25 | 66 | 30 | 90 | 11880 | 12000 | 121 | -31 | 99.0 |
| 22 | 25 | 68 | 30 | 90 | 11880 | 12000 | 123 | -33 | 99.0 |
| 23 | 25 | 70 | 30 | 90 | 11880 | 12000 | 125 | -35 | 99.0 |
| 24 | 25 | 72 | 30 | 90 | 11880 | 12000 | 127 | -37 | 99.0 |
| 25 | 25 | 74 | 30 | 90 | 11880 | 12000 | 129 | -39 | 99.0 |


### Interpretation

With the input for match min set to 74, the result for margin is -39 compared with -15 in trial 13. The extra twenty four minutes pass straight through to the deadline because the tasks are sequential. Test a shared identifier on the same records and compare unmatched serials as well as elapsed minutes.

## Exercise · Review time

Cover the result columns in trials 7 and 19. How far outside the planned window are the two runs if independent review lasts a different number of minutes?

| Trial | Extract min | Match min | Review min | Limit min | Verified | Requested | Elapsed | Margin | Coverage % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 25 | 50 | 18 | 90 | 11880 | 12000 | 93 | -3 | 99.0 |
| 2 | 25 | 50 | 19 | 90 | 11880 | 12000 | 94 | -4 | 99.0 |
| 3 | 25 | 50 | 20 | 90 | 11880 | 12000 | 95 | -5 | 99.0 |
| 4 | 25 | 50 | 21 | 90 | 11880 | 12000 | 96 | -6 | 99.0 |
| 5 | 25 | 50 | 22 | 90 | 11880 | 12000 | 97 | -7 | 99.0 |
| 6 | 25 | 50 | 23 | 90 | 11880 | 12000 | 98 | -8 | 99.0 |
| 7 | 25 | 50 | 24 | 90 | 11880 | 12000 | 99 | -9 | 99.0 |
| 8 | 25 | 50 | 25 | 90 | 11880 | 12000 | 100 | -10 | 99.0 |
| 9 | 25 | 50 | 26 | 90 | 11880 | 12000 | 101 | -11 | 99.0 |
| 10 | 25 | 50 | 27 | 90 | 11880 | 12000 | 102 | -12 | 99.0 |
| 11 | 25 | 50 | 28 | 90 | 11880 | 12000 | 103 | -13 | 99.0 |
| 12 | 25 | 50 | 29 | 90 | 11880 | 12000 | 104 | -14 | 99.0 |
| 13 | 25 | 50 | 30 | 90 | 11880 | 12000 | 105 | -15 | 99.0 |
| 14 | 25 | 50 | 31 | 90 | 11880 | 12000 | 106 | -16 | 99.0 |
| 15 | 25 | 50 | 32 | 90 | 11880 | 12000 | 107 | -17 | 99.0 |
| 16 | 25 | 50 | 33 | 90 | 11880 | 12000 | 108 | -18 | 99.0 |
| 17 | 25 | 50 | 34 | 90 | 11880 | 12000 | 109 | -19 | 99.0 |
| 18 | 25 | 50 | 35 | 90 | 11880 | 12000 | 110 | -20 | 99.0 |
| 19 | 25 | 50 | 36 | 90 | 11880 | 12000 | 111 | -21 | 99.0 |
| 20 | 25 | 50 | 37 | 90 | 11880 | 12000 | 112 | -22 | 99.0 |
| 21 | 25 | 50 | 38 | 90 | 11880 | 12000 | 113 | -23 | 99.0 |
| 22 | 25 | 50 | 39 | 90 | 11880 | 12000 | 114 | -24 | 99.0 |
| 23 | 25 | 50 | 40 | 90 | 11880 | 12000 | 115 | -25 | 99.0 |
| 24 | 25 | 50 | 41 | 90 | 11880 | 12000 | 116 | -26 | 99.0 |
| 25 | 25 | 50 | 42 | 90 | 11880 | 12000 | 117 | -27 | 99.0 |


### Worked answer

Trial 7 gives -9 for margin. Trial 19 gives -21. Both miss the exercise deadline. Preserve the review evidence and examine where reviewers waited for documents. Preparing the evidence while matching is in progress could reduce waiting, but any overlap needs a new timeline before claiming a saving.
