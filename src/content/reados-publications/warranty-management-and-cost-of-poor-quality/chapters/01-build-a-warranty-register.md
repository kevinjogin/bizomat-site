---
book: warranty-management-and-cost-of-poor-quality
chapterSlug: build-a-warranty-register
order: 1
title: "Build a warranty register"
description: "Distinguish incoming contacts from valid cases and reconcile repeat events against distinct failed products."
draft: false
---

The service supervisor counts 410 messages. The warranty analyst reports 350 accepted cases. A production engineer finds 320 distinct handles. Before anyone changes a number, Jo asks each person to name the thing being counted.

This is an illustration. The worksheets use fictional records from a window hardware business. Read one row at a time. Trial 13 holds the central example and the other trials change a single assumption. Amounts are in Australian dollars excluding GST.

## Give every contact a home

Keep the original message identifier, the time received, the product serial and a case reference. A copied message can belong to an existing case. A request for fitting instructions may need an answer without becoming a confirmed failure. Preserve both kinds of correspondence so another reviewer can see why each was classified.

In this example forty contacts are copies and twenty are ordinary enquiries. These groups do not intersect. Subtract both from 410 to obtain 350 accepted cases. The cases percentage below divides accepted cases by original contacts. It describes the service intake and says nothing about how frequently the product failed in the field.

## Recognise a genuine repeat

A customer reports a stiff handle, receives a repair and later reports another confirmed failure on the same serial. The second event deserves its own case with a link to the first. If the customer simply asks when the repairer will arrive, add that correspondence to the existing case.

Thirty of the accepted events are additional cases on previously counted handles. Deduct those thirty from 350 to obtain 320 distinct units. The repeat share divides the thirty extra events by all accepted cases. One handle can contribute several extra events.

## Reproduce the register

Ask another analyst to group the accepted cases by product identity. Count one unit per group and total the records beyond the first in every group. The two results should add to 350. An empty serial field needs investigation. Treating every empty field as one product could create a false history of repeat faults.

The example assumes one confirmed unit per accepted event. Split a multi unit complaint into linked product records before applying this method. Keep the original customer reference so the service desk can still reply to the complete enquiry.

```figure
type: layers
title: From service contacts to failed units
caption: Distinguish incoming contacts from valid cases and reconcile repeat events against distinct failed products.
- Record | Service contacts
- Calculate | Accepted cases
- Check | Failed units
```

```figure
type: svg
title: A second inbox
caption: Units against contacts in the a second inbox worksheet. Lines connect simulated observations.
alt: The plotted values range from 296.00000 to 344.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Units</text>
<text class="txs" x="3" y="70">349.76</text>
<text class="txs" x="3" y="178">290.24</text>
<text class="txs" x="82" y="193">386.0</text>
<text class="txs" x="388" y="193">434.0</text>
<text class="txs" x="172" y="220">Contacts</text>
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

## Record A · A second inbox

Compare trials 1 and 13. A service inbox supplies additional contacts. How many more distinct units enter the register if all exclusions and repeats stay unchanged?

| Trial | Contacts | Duplicates | Enquiries | Repeat cases | Cases | Units | Contacts out | Repeats % | Cases % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 386 | 40 | 20 | 30 | 326 | 296 | 60 | 9.2025 | 84.456 |
| 2 | 388 | 40 | 20 | 30 | 328 | 298 | 60 | 9.1463 | 84.5361 |
| 3 | 390 | 40 | 20 | 30 | 330 | 300 | 60 | 9.0909 | 84.6154 |
| 4 | 392 | 40 | 20 | 30 | 332 | 302 | 60 | 9.0361 | 84.6939 |
| 5 | 394 | 40 | 20 | 30 | 334 | 304 | 60 | 8.982 | 84.7716 |
| 6 | 396 | 40 | 20 | 30 | 336 | 306 | 60 | 8.9286 | 84.8485 |
| 7 | 398 | 40 | 20 | 30 | 338 | 308 | 60 | 8.8757 | 84.9246 |
| 8 | 400 | 40 | 20 | 30 | 340 | 310 | 60 | 8.8235 | 85.0 |
| 9 | 402 | 40 | 20 | 30 | 342 | 312 | 60 | 8.7719 | 85.0746 |
| 10 | 404 | 40 | 20 | 30 | 344 | 314 | 60 | 8.7209 | 85.1485 |
| 11 | 406 | 40 | 20 | 30 | 346 | 316 | 60 | 8.6705 | 85.2217 |
| 12 | 408 | 40 | 20 | 30 | 348 | 318 | 60 | 8.6207 | 85.2941 |
| 13 | 410 | 40 | 20 | 30 | 350 | 320 | 60 | 8.5714 | 85.3659 |
| 14 | 412 | 40 | 20 | 30 | 352 | 322 | 60 | 8.5227 | 85.4369 |
| 15 | 414 | 40 | 20 | 30 | 354 | 324 | 60 | 8.4746 | 85.5072 |
| 16 | 416 | 40 | 20 | 30 | 356 | 326 | 60 | 8.427 | 85.5769 |
| 17 | 418 | 40 | 20 | 30 | 358 | 328 | 60 | 8.3799 | 85.6459 |
| 18 | 420 | 40 | 20 | 30 | 360 | 330 | 60 | 8.3333 | 85.7143 |
| 19 | 422 | 40 | 20 | 30 | 362 | 332 | 60 | 8.2873 | 85.782 |
| 20 | 424 | 40 | 20 | 30 | 364 | 334 | 60 | 8.2418 | 85.8491 |
| 21 | 426 | 40 | 20 | 30 | 366 | 336 | 60 | 8.1967 | 85.9155 |
| 22 | 428 | 40 | 20 | 30 | 368 | 338 | 60 | 8.1522 | 85.9813 |
| 23 | 430 | 40 | 20 | 30 | 370 | 340 | 60 | 8.1081 | 86.0465 |
| 24 | 432 | 40 | 20 | 30 | 372 | 342 | 60 | 8.0645 | 86.1111 |
| 25 | 434 | 40 | 20 | 30 | 374 | 344 | 60 | 8.0214 | 86.1751 |


### Interpretation

The two results for units are 296 and 320. The added messages translate directly into extra failed units only under the stated assumption. Match serials and case identifiers before importing an inbox, particularly when the same customer also contacted a distributor.

## Record B · Copied correspondence

Start at the centre row and test trial 25. The service desk finds additional copies among the original messages. Recalculate the distinct product count.

| Trial | Contacts | Duplicates | Enquiries | Repeat cases | Cases | Units | Contacts out | Repeats % | Cases % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 410 | 16 | 20 | 30 | 374 | 344 | 36 | 8.0214 | 91.2195 |
| 2 | 410 | 18 | 20 | 30 | 372 | 342 | 38 | 8.0645 | 90.7317 |
| 3 | 410 | 20 | 20 | 30 | 370 | 340 | 40 | 8.1081 | 90.2439 |
| 4 | 410 | 22 | 20 | 30 | 368 | 338 | 42 | 8.1522 | 89.7561 |
| 5 | 410 | 24 | 20 | 30 | 366 | 336 | 44 | 8.1967 | 89.2683 |
| 6 | 410 | 26 | 20 | 30 | 364 | 334 | 46 | 8.2418 | 88.7805 |
| 7 | 410 | 28 | 20 | 30 | 362 | 332 | 48 | 8.2873 | 88.2927 |
| 8 | 410 | 30 | 20 | 30 | 360 | 330 | 50 | 8.3333 | 87.8049 |
| 9 | 410 | 32 | 20 | 30 | 358 | 328 | 52 | 8.3799 | 87.3171 |
| 10 | 410 | 34 | 20 | 30 | 356 | 326 | 54 | 8.427 | 86.8293 |
| 11 | 410 | 36 | 20 | 30 | 354 | 324 | 56 | 8.4746 | 86.3415 |
| 12 | 410 | 38 | 20 | 30 | 352 | 322 | 58 | 8.5227 | 85.8537 |
| 13 | 410 | 40 | 20 | 30 | 350 | 320 | 60 | 8.5714 | 85.3659 |
| 14 | 410 | 42 | 20 | 30 | 348 | 318 | 62 | 8.6207 | 84.878 |
| 15 | 410 | 44 | 20 | 30 | 346 | 316 | 64 | 8.6705 | 84.3902 |
| 16 | 410 | 46 | 20 | 30 | 344 | 314 | 66 | 8.7209 | 83.9024 |
| 17 | 410 | 48 | 20 | 30 | 342 | 312 | 68 | 8.7719 | 83.4146 |
| 18 | 410 | 50 | 20 | 30 | 340 | 310 | 70 | 8.8235 | 82.9268 |
| 19 | 410 | 52 | 20 | 30 | 338 | 308 | 72 | 8.8757 | 82.439 |
| 20 | 410 | 54 | 20 | 30 | 336 | 306 | 74 | 8.9286 | 81.9512 |
| 21 | 410 | 56 | 20 | 30 | 334 | 304 | 76 | 8.982 | 81.4634 |
| 22 | 410 | 58 | 20 | 30 | 332 | 302 | 78 | 9.0361 | 80.9756 |
| 23 | 410 | 60 | 20 | 30 | 330 | 300 | 80 | 9.0909 | 80.4878 |
| 24 | 410 | 62 | 20 | 30 | 328 | 298 | 82 | 9.1463 | 80.0 |
| 25 | 410 | 64 | 20 | 30 | 326 | 296 | 84 | 9.2025 | 79.5122 |


### Interpretation

With the input for duplicates set to 64, the result for units is 296 compared with 320 in trial 13. Each newly recognised copy removes one apparent case while genuine repeat cases remain constant. Preserve the correspondence against its master ticket so the customer history remains available.

## Exercise · A request for instructions

Cover the result columns in trials 7 and 19. A reviewer reclassifies several contacts as ordinary enquiries. How does the change affect the unit count?

| Trial | Contacts | Duplicates | Enquiries | Repeat cases | Cases | Units | Contacts out | Repeats % | Cases % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 410 | 40 | 8 | 30 | 362 | 332 | 48 | 8.2873 | 88.2927 |
| 2 | 410 | 40 | 9 | 30 | 361 | 331 | 49 | 8.3102 | 88.0488 |
| 3 | 410 | 40 | 10 | 30 | 360 | 330 | 50 | 8.3333 | 87.8049 |
| 4 | 410 | 40 | 11 | 30 | 359 | 329 | 51 | 8.3565 | 87.561 |
| 5 | 410 | 40 | 12 | 30 | 358 | 328 | 52 | 8.3799 | 87.3171 |
| 6 | 410 | 40 | 13 | 30 | 357 | 327 | 53 | 8.4034 | 87.0732 |
| 7 | 410 | 40 | 14 | 30 | 356 | 326 | 54 | 8.427 | 86.8293 |
| 8 | 410 | 40 | 15 | 30 | 355 | 325 | 55 | 8.4507 | 86.5854 |
| 9 | 410 | 40 | 16 | 30 | 354 | 324 | 56 | 8.4746 | 86.3415 |
| 10 | 410 | 40 | 17 | 30 | 353 | 323 | 57 | 8.4986 | 86.0976 |
| 11 | 410 | 40 | 18 | 30 | 352 | 322 | 58 | 8.5227 | 85.8537 |
| 12 | 410 | 40 | 19 | 30 | 351 | 321 | 59 | 8.547 | 85.6098 |
| 13 | 410 | 40 | 20 | 30 | 350 | 320 | 60 | 8.5714 | 85.3659 |
| 14 | 410 | 40 | 21 | 30 | 349 | 319 | 61 | 8.596 | 85.122 |
| 15 | 410 | 40 | 22 | 30 | 348 | 318 | 62 | 8.6207 | 84.878 |
| 16 | 410 | 40 | 23 | 30 | 347 | 317 | 63 | 8.6455 | 84.6341 |
| 17 | 410 | 40 | 24 | 30 | 346 | 316 | 64 | 8.6705 | 84.3902 |
| 18 | 410 | 40 | 25 | 30 | 345 | 315 | 65 | 8.6957 | 84.1463 |
| 19 | 410 | 40 | 26 | 30 | 344 | 314 | 66 | 8.7209 | 83.9024 |
| 20 | 410 | 40 | 27 | 30 | 343 | 313 | 67 | 8.7464 | 83.6585 |
| 21 | 410 | 40 | 28 | 30 | 342 | 312 | 68 | 8.7719 | 83.4146 |
| 22 | 410 | 40 | 29 | 30 | 341 | 311 | 69 | 8.7977 | 83.1707 |
| 23 | 410 | 40 | 30 | 30 | 340 | 310 | 70 | 8.8235 | 82.9268 |
| 24 | 410 | 40 | 31 | 30 | 339 | 309 | 71 | 8.8496 | 82.6829 |
| 25 | 410 | 40 | 32 | 30 | 338 | 308 | 72 | 8.8757 | 82.439 |


### Worked answer

Trial 7 gives 326 for units. Trial 19 gives 314. Twelve extra enquiries leave twelve fewer confirmed units. Record the reason for the change and review any contact describing a real malfunction before moving it out of the investigation queue.
