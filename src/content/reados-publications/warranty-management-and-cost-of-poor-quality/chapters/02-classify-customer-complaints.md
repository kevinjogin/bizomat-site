---
book: warranty-management-and-cost-of-poor-quality
chapterSlug: classify-customer-complaints
order: 2
title: "Classify customer complaints"
description: "Use a single primary symptom per case and preserve unresolved diagnoses for later investigation."
draft: false
---

One customer says the handle is hard to turn. Another says it is hard to fit. A third sends a photo of a marked surface and adds that the handle sometimes catches. The service team needs a way to summarise the case list without losing the customer’s actual words.

## Separate observations from explanations

Keep the original complaint in a text field. Add a primary symptom and allow further tags. For this exercise the categories are finish, fit and motion. Finish describes appearance. Fit refers to an issue encountered during installation. Motion refers to use after fitting. Leave ambiguous cases pending until there is enough information to classify them.

A motion complaint could arise from several causes. Recording a supplier defect as the initial symptom would prejudge the investigation. Reserve a separate field for the verified cause and link it to the inspection or investigation that established it.

## Balance the case list

The team assigns 140 cases to finish, 100 to fit and eighty to motion. That totals 320 classified cases. Thirty of the 350 accepted cases still need a primary code. The 320 here happens to equal the distinct product count in the previous chapter. The two groups answer different questions and need not contain the same products.

Use all accepted cases as the denominator. Finish accounts for forty percent, fit about 28.57 percent and motion about 22.86 percent. The remainder is pending. If a report excludes pending files, label the smaller denominator and show the pending count nearby.

## Test agreement between reviewers

Give two people the same ten anonymised cases. Ask each to assign the primary symptom independently and mark files where the evidence is insufficient. Compare differences before discussing who handled the case. A recurring disagreement between fit and motion suggests that the intake form should ask when the symptom first appeared.

When a code changes, keep the original value, revised value and reason. Apply the revised rule consistently to any comparison period. A sharp rise in one category may reflect a revised definition rather than a new factory problem.

In the following records each additional assigned case comes from the pending queue. The accepted population remains fixed. Use the three percentages to decide which group deserves the first evidence review and explain what the unclassified cases could change.

Review the preceding method in [Build a warranty register](/reados/publications/warranty-management-and-cost-of-poor-quality/build-a-warranty-register/).

```figure
type: layers
title: From case files to pending classification
caption: Use a single primary symptom per case and preserve unresolved diagnoses for later investigation.
- Record | Case files
- Calculate | Symptom counts
- Check | Pending classification
```

```figure
type: svg
title: A surface complaint
caption: Pending against finish in the a surface complaint worksheet. Lines connect simulated observations.
alt: The plotted values range from 6.00000 to 54.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Pending</text>
<text class="txs" x="3" y="70">59.76</text>
<text class="txs" x="3" y="178">0.24</text>
<text class="txs" x="82" y="193">116.0</text>
<text class="txs" x="388" y="193">164.0</text>
<text class="txs" x="172" y="220">Finish</text>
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

## Record A · A surface complaint

Compare trials 1 and 13. A reviewer resolves additional pending cases into the finish group. What is left to classify?

| Trial | Finish | Fit | Motion | Cases | Classified | Pending | Finish % | Fit % | Motion % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 116 | 100 | 80 | 350 | 296 | 54 | 33.1429 | 28.5714 | 22.8571 |
| 2 | 118 | 100 | 80 | 350 | 298 | 52 | 33.7143 | 28.5714 | 22.8571 |
| 3 | 120 | 100 | 80 | 350 | 300 | 50 | 34.2857 | 28.5714 | 22.8571 |
| 4 | 122 | 100 | 80 | 350 | 302 | 48 | 34.8571 | 28.5714 | 22.8571 |
| 5 | 124 | 100 | 80 | 350 | 304 | 46 | 35.4286 | 28.5714 | 22.8571 |
| 6 | 126 | 100 | 80 | 350 | 306 | 44 | 36.0 | 28.5714 | 22.8571 |
| 7 | 128 | 100 | 80 | 350 | 308 | 42 | 36.5714 | 28.5714 | 22.8571 |
| 8 | 130 | 100 | 80 | 350 | 310 | 40 | 37.1429 | 28.5714 | 22.8571 |
| 9 | 132 | 100 | 80 | 350 | 312 | 38 | 37.7143 | 28.5714 | 22.8571 |
| 10 | 134 | 100 | 80 | 350 | 314 | 36 | 38.2857 | 28.5714 | 22.8571 |
| 11 | 136 | 100 | 80 | 350 | 316 | 34 | 38.8571 | 28.5714 | 22.8571 |
| 12 | 138 | 100 | 80 | 350 | 318 | 32 | 39.4286 | 28.5714 | 22.8571 |
| 13 | 140 | 100 | 80 | 350 | 320 | 30 | 40.0 | 28.5714 | 22.8571 |
| 14 | 142 | 100 | 80 | 350 | 322 | 28 | 40.5714 | 28.5714 | 22.8571 |
| 15 | 144 | 100 | 80 | 350 | 324 | 26 | 41.1429 | 28.5714 | 22.8571 |
| 16 | 146 | 100 | 80 | 350 | 326 | 24 | 41.7143 | 28.5714 | 22.8571 |
| 17 | 148 | 100 | 80 | 350 | 328 | 22 | 42.2857 | 28.5714 | 22.8571 |
| 18 | 150 | 100 | 80 | 350 | 330 | 20 | 42.8571 | 28.5714 | 22.8571 |
| 19 | 152 | 100 | 80 | 350 | 332 | 18 | 43.4286 | 28.5714 | 22.8571 |
| 20 | 154 | 100 | 80 | 350 | 334 | 16 | 44.0 | 28.5714 | 22.8571 |
| 21 | 156 | 100 | 80 | 350 | 336 | 14 | 44.5714 | 28.5714 | 22.8571 |
| 22 | 158 | 100 | 80 | 350 | 338 | 12 | 45.1429 | 28.5714 | 22.8571 |
| 23 | 160 | 100 | 80 | 350 | 340 | 10 | 45.7143 | 28.5714 | 22.8571 |
| 24 | 162 | 100 | 80 | 350 | 342 | 8 | 46.2857 | 28.5714 | 22.8571 |
| 25 | 164 | 100 | 80 | 350 | 344 | 6 | 46.8571 | 28.5714 | 22.8571 |


### Interpretation

The two results for pending are 54 and 30. The new assignments reduce pending files by the same quantity. Check that their case identifiers were previously unclassified. Moving a case from another known group should change two group counts and leave pending unchanged.

## Record B · A fit issue

Start at the centre row and test trial 25. What happens to the pending queue if more cases have an agreed fit symptom?

| Trial | Finish | Fit | Motion | Cases | Classified | Pending | Finish % | Fit % | Motion % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 140 | 76 | 80 | 350 | 296 | 54 | 40.0 | 21.7143 | 22.8571 |
| 2 | 140 | 78 | 80 | 350 | 298 | 52 | 40.0 | 22.2857 | 22.8571 |
| 3 | 140 | 80 | 80 | 350 | 300 | 50 | 40.0 | 22.8571 | 22.8571 |
| 4 | 140 | 82 | 80 | 350 | 302 | 48 | 40.0 | 23.4286 | 22.8571 |
| 5 | 140 | 84 | 80 | 350 | 304 | 46 | 40.0 | 24.0 | 22.8571 |
| 6 | 140 | 86 | 80 | 350 | 306 | 44 | 40.0 | 24.5714 | 22.8571 |
| 7 | 140 | 88 | 80 | 350 | 308 | 42 | 40.0 | 25.1429 | 22.8571 |
| 8 | 140 | 90 | 80 | 350 | 310 | 40 | 40.0 | 25.7143 | 22.8571 |
| 9 | 140 | 92 | 80 | 350 | 312 | 38 | 40.0 | 26.2857 | 22.8571 |
| 10 | 140 | 94 | 80 | 350 | 314 | 36 | 40.0 | 26.8571 | 22.8571 |
| 11 | 140 | 96 | 80 | 350 | 316 | 34 | 40.0 | 27.4286 | 22.8571 |
| 12 | 140 | 98 | 80 | 350 | 318 | 32 | 40.0 | 28.0 | 22.8571 |
| 13 | 140 | 100 | 80 | 350 | 320 | 30 | 40.0 | 28.5714 | 22.8571 |
| 14 | 140 | 102 | 80 | 350 | 322 | 28 | 40.0 | 29.1429 | 22.8571 |
| 15 | 140 | 104 | 80 | 350 | 324 | 26 | 40.0 | 29.7143 | 22.8571 |
| 16 | 140 | 106 | 80 | 350 | 326 | 24 | 40.0 | 30.2857 | 22.8571 |
| 17 | 140 | 108 | 80 | 350 | 328 | 22 | 40.0 | 30.8571 | 22.8571 |
| 18 | 140 | 110 | 80 | 350 | 330 | 20 | 40.0 | 31.4286 | 22.8571 |
| 19 | 140 | 112 | 80 | 350 | 332 | 18 | 40.0 | 32.0 | 22.8571 |
| 20 | 140 | 114 | 80 | 350 | 334 | 16 | 40.0 | 32.5714 | 22.8571 |
| 21 | 140 | 116 | 80 | 350 | 336 | 14 | 40.0 | 33.1429 | 22.8571 |
| 22 | 140 | 118 | 80 | 350 | 338 | 12 | 40.0 | 33.7143 | 22.8571 |
| 23 | 140 | 120 | 80 | 350 | 340 | 10 | 40.0 | 34.2857 | 22.8571 |
| 24 | 140 | 122 | 80 | 350 | 342 | 8 | 40.0 | 34.8571 | 22.8571 |
| 25 | 140 | 124 | 80 | 350 | 344 | 6 | 40.0 | 35.4286 | 22.8571 |


### Interpretation

With the input for fit set to 124, the result for pending is 6 compared with 30 in trial 13. Twenty four extra cases move out of the unclassified queue. Ask the team to distinguish difficulty fitting a handle from difficulty moving it after installation. The distinction affects which evidence to request next.

## Exercise · A mixed symptom

Cover the result columns in trials 7 and 19. Two reviewers disagree about the motion category. Quantify the effect of the revised coding and explain how to retain a second symptom.

| Trial | Finish | Fit | Motion | Cases | Classified | Pending | Finish % | Fit % | Motion % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 140 | 100 | 56 | 350 | 296 | 54 | 40.0 | 28.5714 | 16.0 |
| 2 | 140 | 100 | 58 | 350 | 298 | 52 | 40.0 | 28.5714 | 16.5714 |
| 3 | 140 | 100 | 60 | 350 | 300 | 50 | 40.0 | 28.5714 | 17.1429 |
| 4 | 140 | 100 | 62 | 350 | 302 | 48 | 40.0 | 28.5714 | 17.7143 |
| 5 | 140 | 100 | 64 | 350 | 304 | 46 | 40.0 | 28.5714 | 18.2857 |
| 6 | 140 | 100 | 66 | 350 | 306 | 44 | 40.0 | 28.5714 | 18.8571 |
| 7 | 140 | 100 | 68 | 350 | 308 | 42 | 40.0 | 28.5714 | 19.4286 |
| 8 | 140 | 100 | 70 | 350 | 310 | 40 | 40.0 | 28.5714 | 20.0 |
| 9 | 140 | 100 | 72 | 350 | 312 | 38 | 40.0 | 28.5714 | 20.5714 |
| 10 | 140 | 100 | 74 | 350 | 314 | 36 | 40.0 | 28.5714 | 21.1429 |
| 11 | 140 | 100 | 76 | 350 | 316 | 34 | 40.0 | 28.5714 | 21.7143 |
| 12 | 140 | 100 | 78 | 350 | 318 | 32 | 40.0 | 28.5714 | 22.2857 |
| 13 | 140 | 100 | 80 | 350 | 320 | 30 | 40.0 | 28.5714 | 22.8571 |
| 14 | 140 | 100 | 82 | 350 | 322 | 28 | 40.0 | 28.5714 | 23.4286 |
| 15 | 140 | 100 | 84 | 350 | 324 | 26 | 40.0 | 28.5714 | 24.0 |
| 16 | 140 | 100 | 86 | 350 | 326 | 24 | 40.0 | 28.5714 | 24.5714 |
| 17 | 140 | 100 | 88 | 350 | 328 | 22 | 40.0 | 28.5714 | 25.1429 |
| 18 | 140 | 100 | 90 | 350 | 330 | 20 | 40.0 | 28.5714 | 25.7143 |
| 19 | 140 | 100 | 92 | 350 | 332 | 18 | 40.0 | 28.5714 | 26.2857 |
| 20 | 140 | 100 | 94 | 350 | 334 | 16 | 40.0 | 28.5714 | 26.8571 |
| 21 | 140 | 100 | 96 | 350 | 336 | 14 | 40.0 | 28.5714 | 27.4286 |
| 22 | 140 | 100 | 98 | 350 | 338 | 12 | 40.0 | 28.5714 | 28.0 |
| 23 | 140 | 100 | 100 | 350 | 340 | 10 | 40.0 | 28.5714 | 28.5714 |
| 24 | 140 | 100 | 102 | 350 | 342 | 8 | 40.0 | 28.5714 | 29.1429 |
| 25 | 140 | 100 | 104 | 350 | 344 | 6 | 40.0 | 28.5714 | 29.7143 |


### Worked answer

Trial 7 gives 42 for pending. Trial 19 gives 18. The shift between rows is twelve files. Keep one primary entry per case and add the secondary observation as a searchable tag. Counting the same case in both groups would distort the pending balance.
