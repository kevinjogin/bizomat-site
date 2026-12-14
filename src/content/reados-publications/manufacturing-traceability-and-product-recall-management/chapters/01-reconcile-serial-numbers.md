---
book: manufacturing-traceability-and-product-recall-management
chapterSlug: reconcile-serial-numbers
order: 1
title: "Reconcile serial numbers"
description: "Separate repeated scans from missing serials and test the completeness of a production register."
draft: false
---

Mina prints the scan register for a production order covering 12,000 window handles. There are 12,100 rows. Someone at the meeting suggests that the extra hundred prove every handle has been scanned. Mina asks for the list of numbers that should have appeared.

This is an illustration. All the records in this book are fictional. Treat each worksheet row as an alternative version of the same checkpoint. Trial 13 contains the central example. Never add the rows together.

## Build the expected list

Start with the production order and its assigned serial list. Preserve prefixes and leading zeroes. A number printed as 0042 on one line and 42 on another needs a documented translation before the records can be joined. Check the product and plant identifier as well as the serial if numbering starts again at a different plant.

Separate label printing from physical assignment. A printer can create a replacement label for the same unit or waste a sheet before anyone fits a label. Keep cancelled labels on a separate register with the reason they were withdrawn.

## Reconcile the extract

The exercise file contains 100 extra scans of serials already inside the order and 20 rows belonging to another order. The groups are separate. Remove the outside rows and count each remaining identity once. The result is 11,980 unique handles. Subtract this from the expected 12,000 to obtain twenty missing identities.

The retry percentage uses extra scans divided by all scans. Coverage uses unique expected identities divided by expected production. Applying the same denominator to both would answer a different question.

## Leave a useful exception

Give the shift leader the missing serial, the last event found, the expected workstation and a link to the source extract. Ask for evidence of label assignment or a corrected production record. Record who checked it and when. Keep the original file intact so another reviewer can reproduce the comparison.

A missing scan does not prove the handle is physically missing. It tells the team exactly where the evidence stops. That distinction matters when a second shift is asked to search for twenty physical items that may already be in a known carton.

```figure
type: layers
title: From scan records to missing identities
caption: Separate repeated scans from missing serials and test the completeness of a production register.
- Record | Scan records
- Calculate | Unique serials
- Check | Missing identities
```

```figure
type: svg
title: A delayed upload
caption: Missing against scans in the a delayed upload worksheet. Lines connect simulated observations.
alt: The plotted values range from 8.00000 to 32.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Missing</text>
<text class="txs" x="3" y="70">34.88</text>
<text class="txs" x="3" y="178">5.12</text>
<text class="txs" x="82" y="193">12088.0</text>
<text class="txs" x="388" y="193">12112.0</text>
<text class="txs" x="172" y="220">Scans</text>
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

## Record A · A delayed upload

Compare trials 1 and 13. A handheld reader sends twelve more records. How much of the serial gap disappears if every record supplies a different missing identity?

| Trial | Scans | Repeats | Outside | Expected | Unique | Missing | Coverage % | Retry % | Excluded |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 12088 | 100 | 20 | 12000 | 11968 | 32 | 99.7333 | 0.8273 | 120 |
| 2 | 12089 | 100 | 20 | 12000 | 11969 | 31 | 99.7417 | 0.8272 | 120 |
| 3 | 12090 | 100 | 20 | 12000 | 11970 | 30 | 99.75 | 0.8271 | 120 |
| 4 | 12091 | 100 | 20 | 12000 | 11971 | 29 | 99.7583 | 0.8271 | 120 |
| 5 | 12092 | 100 | 20 | 12000 | 11972 | 28 | 99.7667 | 0.827 | 120 |
| 6 | 12093 | 100 | 20 | 12000 | 11973 | 27 | 99.775 | 0.8269 | 120 |
| 7 | 12094 | 100 | 20 | 12000 | 11974 | 26 | 99.7833 | 0.8269 | 120 |
| 8 | 12095 | 100 | 20 | 12000 | 11975 | 25 | 99.7917 | 0.8268 | 120 |
| 9 | 12096 | 100 | 20 | 12000 | 11976 | 24 | 99.8 | 0.8267 | 120 |
| 10 | 12097 | 100 | 20 | 12000 | 11977 | 23 | 99.8083 | 0.8267 | 120 |
| 11 | 12098 | 100 | 20 | 12000 | 11978 | 22 | 99.8167 | 0.8266 | 120 |
| 12 | 12099 | 100 | 20 | 12000 | 11979 | 21 | 99.825 | 0.8265 | 120 |
| 13 | 12100 | 100 | 20 | 12000 | 11980 | 20 | 99.8333 | 0.8264 | 120 |
| 14 | 12101 | 100 | 20 | 12000 | 11981 | 19 | 99.8417 | 0.8264 | 120 |
| 15 | 12102 | 100 | 20 | 12000 | 11982 | 18 | 99.85 | 0.8263 | 120 |
| 16 | 12103 | 100 | 20 | 12000 | 11983 | 17 | 99.8583 | 0.8262 | 120 |
| 17 | 12104 | 100 | 20 | 12000 | 11984 | 16 | 99.8667 | 0.8262 | 120 |
| 18 | 12105 | 100 | 20 | 12000 | 11985 | 15 | 99.875 | 0.8261 | 120 |
| 19 | 12106 | 100 | 20 | 12000 | 11986 | 14 | 99.8833 | 0.826 | 120 |
| 20 | 12107 | 100 | 20 | 12000 | 11987 | 13 | 99.8917 | 0.826 | 120 |
| 21 | 12108 | 100 | 20 | 12000 | 11988 | 12 | 99.9 | 0.8259 | 120 |
| 22 | 12109 | 100 | 20 | 12000 | 11989 | 11 | 99.9083 | 0.8258 | 120 |
| 23 | 12110 | 100 | 20 | 12000 | 11990 | 10 | 99.9167 | 0.8258 | 120 |
| 24 | 12111 | 100 | 20 | 12000 | 11991 | 9 | 99.925 | 0.8257 | 120 |
| 25 | 12112 | 100 | 20 | 12000 | 11992 | 8 | 99.9333 | 0.8256 | 120 |


### Interpretation

The two results for missing are 32 and 20. The extra rows close twelve holes because the duplicate and outside counts stay fixed. Compare the newly arrived serials with the gap list before updating the board. A later upload of the same file must leave this result unchanged.

## Record B · A second pass

Start at the centre row and test trial 25. An analyst finds twelve more repeat scans in the original file. What does this do to the missing count?

| Trial | Scans | Repeats | Outside | Expected | Unique | Missing | Coverage % | Retry % | Excluded |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 12100 | 88 | 20 | 12000 | 11992 | 8 | 99.9333 | 0.7273 | 108 |
| 2 | 12100 | 89 | 20 | 12000 | 11991 | 9 | 99.925 | 0.7355 | 109 |
| 3 | 12100 | 90 | 20 | 12000 | 11990 | 10 | 99.9167 | 0.7438 | 110 |
| 4 | 12100 | 91 | 20 | 12000 | 11989 | 11 | 99.9083 | 0.7521 | 111 |
| 5 | 12100 | 92 | 20 | 12000 | 11988 | 12 | 99.9 | 0.7603 | 112 |
| 6 | 12100 | 93 | 20 | 12000 | 11987 | 13 | 99.8917 | 0.7686 | 113 |
| 7 | 12100 | 94 | 20 | 12000 | 11986 | 14 | 99.8833 | 0.7769 | 114 |
| 8 | 12100 | 95 | 20 | 12000 | 11985 | 15 | 99.875 | 0.7851 | 115 |
| 9 | 12100 | 96 | 20 | 12000 | 11984 | 16 | 99.8667 | 0.7934 | 116 |
| 10 | 12100 | 97 | 20 | 12000 | 11983 | 17 | 99.8583 | 0.8017 | 117 |
| 11 | 12100 | 98 | 20 | 12000 | 11982 | 18 | 99.85 | 0.8099 | 118 |
| 12 | 12100 | 99 | 20 | 12000 | 11981 | 19 | 99.8417 | 0.8182 | 119 |
| 13 | 12100 | 100 | 20 | 12000 | 11980 | 20 | 99.8333 | 0.8264 | 120 |
| 14 | 12100 | 101 | 20 | 12000 | 11979 | 21 | 99.825 | 0.8347 | 121 |
| 15 | 12100 | 102 | 20 | 12000 | 11978 | 22 | 99.8167 | 0.843 | 122 |
| 16 | 12100 | 103 | 20 | 12000 | 11977 | 23 | 99.8083 | 0.8512 | 123 |
| 17 | 12100 | 104 | 20 | 12000 | 11976 | 24 | 99.8 | 0.8595 | 124 |
| 18 | 12100 | 105 | 20 | 12000 | 11975 | 25 | 99.7917 | 0.8678 | 125 |
| 19 | 12100 | 106 | 20 | 12000 | 11974 | 26 | 99.7833 | 0.876 | 126 |
| 20 | 12100 | 107 | 20 | 12000 | 11973 | 27 | 99.775 | 0.8843 | 127 |
| 21 | 12100 | 108 | 20 | 12000 | 11972 | 28 | 99.7667 | 0.8926 | 128 |
| 22 | 12100 | 109 | 20 | 12000 | 11971 | 29 | 99.7583 | 0.9008 | 129 |
| 23 | 12100 | 110 | 20 | 12000 | 11970 | 30 | 99.75 | 0.9091 | 130 |
| 24 | 12100 | 111 | 20 | 12000 | 11969 | 31 | 99.7417 | 0.9174 | 131 |
| 25 | 12100 | 112 | 20 | 12000 | 11968 | 32 | 99.7333 | 0.9256 | 132 |


### Interpretation

With the input for repeats set to 112, the result for missing is 32 compared with 20 in trial 13. Each new duplicate classification removes one apparent identity without changing the file length. Retrieve the earlier scan for each affected serial and check the event type. A packing scan can be a valid event even though it adds no new product.

## Exercise · The wrong order

Cover the result columns in trials 7 and 19. Some labels came from the next order. How does correcting the scope affect the search list?

| Trial | Scans | Repeats | Outside | Expected | Unique | Missing | Coverage % | Retry % | Excluded |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 12100 | 100 | 8 | 12000 | 11992 | 8 | 99.9333 | 0.8264 | 108 |
| 2 | 12100 | 100 | 9 | 12000 | 11991 | 9 | 99.925 | 0.8264 | 109 |
| 3 | 12100 | 100 | 10 | 12000 | 11990 | 10 | 99.9167 | 0.8264 | 110 |
| 4 | 12100 | 100 | 11 | 12000 | 11989 | 11 | 99.9083 | 0.8264 | 111 |
| 5 | 12100 | 100 | 12 | 12000 | 11988 | 12 | 99.9 | 0.8264 | 112 |
| 6 | 12100 | 100 | 13 | 12000 | 11987 | 13 | 99.8917 | 0.8264 | 113 |
| 7 | 12100 | 100 | 14 | 12000 | 11986 | 14 | 99.8833 | 0.8264 | 114 |
| 8 | 12100 | 100 | 15 | 12000 | 11985 | 15 | 99.875 | 0.8264 | 115 |
| 9 | 12100 | 100 | 16 | 12000 | 11984 | 16 | 99.8667 | 0.8264 | 116 |
| 10 | 12100 | 100 | 17 | 12000 | 11983 | 17 | 99.8583 | 0.8264 | 117 |
| 11 | 12100 | 100 | 18 | 12000 | 11982 | 18 | 99.85 | 0.8264 | 118 |
| 12 | 12100 | 100 | 19 | 12000 | 11981 | 19 | 99.8417 | 0.8264 | 119 |
| 13 | 12100 | 100 | 20 | 12000 | 11980 | 20 | 99.8333 | 0.8264 | 120 |
| 14 | 12100 | 100 | 21 | 12000 | 11979 | 21 | 99.825 | 0.8264 | 121 |
| 15 | 12100 | 100 | 22 | 12000 | 11978 | 22 | 99.8167 | 0.8264 | 122 |
| 16 | 12100 | 100 | 23 | 12000 | 11977 | 23 | 99.8083 | 0.8264 | 123 |
| 17 | 12100 | 100 | 24 | 12000 | 11976 | 24 | 99.8 | 0.8264 | 124 |
| 18 | 12100 | 100 | 25 | 12000 | 11975 | 25 | 99.7917 | 0.8264 | 125 |
| 19 | 12100 | 100 | 26 | 12000 | 11974 | 26 | 99.7833 | 0.8264 | 126 |
| 20 | 12100 | 100 | 27 | 12000 | 11973 | 27 | 99.775 | 0.8264 | 127 |
| 21 | 12100 | 100 | 28 | 12000 | 11972 | 28 | 99.7667 | 0.8264 | 128 |
| 22 | 12100 | 100 | 29 | 12000 | 11971 | 29 | 99.7583 | 0.8264 | 129 |
| 23 | 12100 | 100 | 30 | 12000 | 11970 | 30 | 99.75 | 0.8264 | 130 |
| 24 | 12100 | 100 | 31 | 12000 | 11969 | 31 | 99.7417 | 0.8264 | 131 |
| 25 | 12100 | 100 | 32 | 12000 | 11968 | 32 | 99.7333 | 0.8264 | 132 |


### Worked answer

Trial 7 gives 14 for missing. Trial 19 gives 26. The later order owns those serials. Keep their scan events with that order and remove their credit here. Give production the specific missing numbers so it can check print history and physical labels instead of repeating the entire count.
