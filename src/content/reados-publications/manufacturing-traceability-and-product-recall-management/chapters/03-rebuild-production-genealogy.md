---
book: manufacturing-traceability-and-product-recall-management
chapterSlug: rebuild-production-genealogy
order: 3
title: "Rebuild production genealogy"
description: "Connect a component issue to finished handles through rejects, loose returns and paired consumption."
draft: false
---

A repair supervisor can identify every handle produced on a shift but cannot name the clip lot inside each handle. The production quantity is one part of the evidence. The missing link is the record of what entered the line while those serials were being assembled.

## Map the transformation

Create one record for each issue into the assembly operation. Include the input lot, container, station, work order and time. Link that operation to the output serial register. If the line changes bins partway through a run, record the last known serial before the change and the first known serial after it.

A partly filled hopper can mix two lots across the boundary. Retain both possible links in the uncertain interval until the responsible reviewer has evidence to narrow it. A neat division at the shift change would be easy to calculate and hard to defend.

## Test the quantities

The line receives 24,500 clips after the earlier stores reconciliation. In this separate stage the line returns another 300 unused pieces at the end of the job and documents 200 rejected clips. These are new events after the handover. The line has 24,000 pieces available for the completed handles.

Two clips go into each handle. Divide by two and retain whole sets. The result supports 12,000 handles. If an odd clip remains, show it separately and investigate its location. The set gap below is supported assemblies less the output recorded on the job card. A negative value means the recorded output requires more material than these entries explain.

## Trace one handle backwards

Pick a serial from the middle of the uncertain period. Ask a colleague to follow the assembly event back to a container and then to the supplier receipt. Repeat in the opposite direction from a different input bin. A backwards search can succeed for one handle while a forward search misses an entire second line.

Mina keeps the quantity comparison and the identity comparison on separate sheets. A perfect match on pieces can coexist with a missing genealogy link. The next investigation uses the actual run registers to find where that happened.

Review the preceding method in [Follow a material receipt](/reados/publications/manufacturing-traceability-and-product-recall-management/follow-a-material-receipt/).

```figure
type: layers
title: From issued clips to supported assemblies
caption: Connect a component issue to finished handles through rejects, loose returns and paired consumption.
- Record | Issued clips
- Calculate | Installed pieces
- Check | Supported assemblies
```

```figure
type: svg
title: A larger line issue
caption: Sets against issued in the a larger line issue worksheet. Lines connect simulated observations.
alt: The plotted values range from 11970.00000 to 12030.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Sets</text>
<text class="txs" x="3" y="70">12037.20</text>
<text class="txs" x="3" y="178">11962.80</text>
<text class="txs" x="82" y="193">24440.0</text>
<text class="txs" x="388" y="193">24560.0</text>
<text class="txs" x="172" y="220">Issued</text>
<path class="la" d="M90.00 164.55 L104.58 161.65 L119.17 157.29 L133.75 154.39 L148.33 150.03 L162.92 147.13 L177.50 142.77 L192.08 139.87 L206.67 135.52 L221.25 132.61 L235.83 128.26 L250.42 125.35 L265.00 121.00 L279.58 118.10 L294.17 113.74 L308.75 110.84 L323.33 106.48 L337.92 103.58 L352.50 99.23 L367.08 96.32 L381.67 91.97 L396.25 89.06 L410.83 84.71 L425.42 81.81 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="104.58" cy="161.65" r="3"/>
<circle class="bxa" cx="119.17" cy="157.29" r="3"/>
<circle class="bxa" cx="133.75" cy="154.39" r="3"/>
<circle class="bxa" cx="148.33" cy="150.03" r="3"/>
<circle class="bxa" cx="162.92" cy="147.13" r="3"/>
<circle class="bxa" cx="177.50" cy="142.77" r="3"/>
<circle class="bxa" cx="192.08" cy="139.87" r="3"/>
<circle class="bxa" cx="206.67" cy="135.52" r="3"/>
<circle class="bxa" cx="221.25" cy="132.61" r="3"/>
<circle class="bxa" cx="235.83" cy="128.26" r="3"/>
<circle class="bxa" cx="250.42" cy="125.35" r="3"/>
<circle class="bxa" cx="265.00" cy="121.00" r="3"/>
<circle class="bxa" cx="279.58" cy="118.10" r="3"/>
<circle class="bxa" cx="294.17" cy="113.74" r="3"/>
<circle class="bxa" cx="308.75" cy="110.84" r="3"/>
<circle class="bxa" cx="323.33" cy="106.48" r="3"/>
<circle class="bxa" cx="337.92" cy="103.58" r="3"/>
<circle class="bxa" cx="352.50" cy="99.23" r="3"/>
<circle class="bxa" cx="367.08" cy="96.32" r="3"/>
<circle class="bxa" cx="381.67" cy="91.97" r="3"/>
<circle class="bxa" cx="396.25" cy="89.06" r="3"/>
<circle class="bxa" cx="410.83" cy="84.71" r="3"/>
<circle class="bxa" cx="425.42" cy="81.81" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Record A · A larger line issue

Compare trials 1 and 13. If fewer clips arrived than the job card states, how many assemblies could the material support?

| Trial | Issued | Returned | Rejected | Per unit | Recorded | Installed | Sets | Loose | Set gap |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 24440 | 300 | 200 | 2 | 12000 | 23940 | 11970 | 0 | -30 |
| 2 | 24445 | 300 | 200 | 2 | 12000 | 23945 | 11972 | 1 | -28 |
| 3 | 24450 | 300 | 200 | 2 | 12000 | 23950 | 11975 | 0 | -25 |
| 4 | 24455 | 300 | 200 | 2 | 12000 | 23955 | 11977 | 1 | -23 |
| 5 | 24460 | 300 | 200 | 2 | 12000 | 23960 | 11980 | 0 | -20 |
| 6 | 24465 | 300 | 200 | 2 | 12000 | 23965 | 11982 | 1 | -18 |
| 7 | 24470 | 300 | 200 | 2 | 12000 | 23970 | 11985 | 0 | -15 |
| 8 | 24475 | 300 | 200 | 2 | 12000 | 23975 | 11987 | 1 | -13 |
| 9 | 24480 | 300 | 200 | 2 | 12000 | 23980 | 11990 | 0 | -10 |
| 10 | 24485 | 300 | 200 | 2 | 12000 | 23985 | 11992 | 1 | -8 |
| 11 | 24490 | 300 | 200 | 2 | 12000 | 23990 | 11995 | 0 | -5 |
| 12 | 24495 | 300 | 200 | 2 | 12000 | 23995 | 11997 | 1 | -3 |
| 13 | 24500 | 300 | 200 | 2 | 12000 | 24000 | 12000 | 0 | 0 |
| 14 | 24505 | 300 | 200 | 2 | 12000 | 24005 | 12002 | 1 | 2 |
| 15 | 24510 | 300 | 200 | 2 | 12000 | 24010 | 12005 | 0 | 5 |
| 16 | 24515 | 300 | 200 | 2 | 12000 | 24015 | 12007 | 1 | 7 |
| 17 | 24520 | 300 | 200 | 2 | 12000 | 24020 | 12010 | 0 | 10 |
| 18 | 24525 | 300 | 200 | 2 | 12000 | 24025 | 12012 | 1 | 12 |
| 19 | 24530 | 300 | 200 | 2 | 12000 | 24030 | 12015 | 0 | 15 |
| 20 | 24535 | 300 | 200 | 2 | 12000 | 24035 | 12017 | 1 | 17 |
| 21 | 24540 | 300 | 200 | 2 | 12000 | 24040 | 12020 | 0 | 20 |
| 22 | 24545 | 300 | 200 | 2 | 12000 | 24045 | 12022 | 1 | 22 |
| 23 | 24550 | 300 | 200 | 2 | 12000 | 24050 | 12025 | 0 | 25 |
| 24 | 24555 | 300 | 200 | 2 | 12000 | 24055 | 12027 | 1 | 27 |
| 25 | 24560 | 300 | 200 | 2 | 12000 | 24060 | 12030 | 0 | 30 |


### Interpretation

The two results for sets are 11,970 and 12,000. Subtract both loose returns and rejects before dividing by two. The smaller issue leaves thirty assemblies unsupported by this particular record. Look for another issue reference or a carried balance before questioning the finished quantity.

## Record B · More clips sent back

Start at the centre row and test trial 25. The storekeeper amends the return count. How many complete pairs are left for production?

| Trial | Issued | Returned | Rejected | Per unit | Recorded | Installed | Sets | Loose | Set gap |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 24500 | 240 | 200 | 2 | 12000 | 24060 | 12030 | 0 | 30 |
| 2 | 24500 | 245 | 200 | 2 | 12000 | 24055 | 12027 | 1 | 27 |
| 3 | 24500 | 250 | 200 | 2 | 12000 | 24050 | 12025 | 0 | 25 |
| 4 | 24500 | 255 | 200 | 2 | 12000 | 24045 | 12022 | 1 | 22 |
| 5 | 24500 | 260 | 200 | 2 | 12000 | 24040 | 12020 | 0 | 20 |
| 6 | 24500 | 265 | 200 | 2 | 12000 | 24035 | 12017 | 1 | 17 |
| 7 | 24500 | 270 | 200 | 2 | 12000 | 24030 | 12015 | 0 | 15 |
| 8 | 24500 | 275 | 200 | 2 | 12000 | 24025 | 12012 | 1 | 12 |
| 9 | 24500 | 280 | 200 | 2 | 12000 | 24020 | 12010 | 0 | 10 |
| 10 | 24500 | 285 | 200 | 2 | 12000 | 24015 | 12007 | 1 | 7 |
| 11 | 24500 | 290 | 200 | 2 | 12000 | 24010 | 12005 | 0 | 5 |
| 12 | 24500 | 295 | 200 | 2 | 12000 | 24005 | 12002 | 1 | 2 |
| 13 | 24500 | 300 | 200 | 2 | 12000 | 24000 | 12000 | 0 | 0 |
| 14 | 24500 | 305 | 200 | 2 | 12000 | 23995 | 11997 | 1 | -3 |
| 15 | 24500 | 310 | 200 | 2 | 12000 | 23990 | 11995 | 0 | -5 |
| 16 | 24500 | 315 | 200 | 2 | 12000 | 23985 | 11992 | 1 | -8 |
| 17 | 24500 | 320 | 200 | 2 | 12000 | 23980 | 11990 | 0 | -10 |
| 18 | 24500 | 325 | 200 | 2 | 12000 | 23975 | 11987 | 1 | -13 |
| 19 | 24500 | 330 | 200 | 2 | 12000 | 23970 | 11985 | 0 | -15 |
| 20 | 24500 | 335 | 200 | 2 | 12000 | 23965 | 11982 | 1 | -18 |
| 21 | 24500 | 340 | 200 | 2 | 12000 | 23960 | 11980 | 0 | -20 |
| 22 | 24500 | 345 | 200 | 2 | 12000 | 23955 | 11977 | 1 | -23 |
| 23 | 24500 | 350 | 200 | 2 | 12000 | 23950 | 11975 | 0 | -25 |
| 24 | 24500 | 355 | 200 | 2 | 12000 | 23945 | 11972 | 1 | -28 |
| 25 | 24500 | 360 | 200 | 2 | 12000 | 23940 | 11970 | 0 | -30 |


### Interpretation

With the input for returned set to 360, the result for sets is 11,970 compared with 12,000 in trial 13. Returning sixty extra clips removes thirty pairs. Reconcile the amended return to the stores receipt and preserve the earlier version. Otherwise two departments could each use a different issue balance at the next review.

## Exercise · A reject count changes

Cover the result columns in trials 7 and 19. What happens to supported output when the recorded number of rejected clips increases by thirty between rows?

| Trial | Issued | Returned | Rejected | Per unit | Recorded | Installed | Sets | Loose | Set gap |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 24500 | 300 | 140 | 2 | 12000 | 24060 | 12030 | 0 | 30 |
| 2 | 24500 | 300 | 145 | 2 | 12000 | 24055 | 12027 | 1 | 27 |
| 3 | 24500 | 300 | 150 | 2 | 12000 | 24050 | 12025 | 0 | 25 |
| 4 | 24500 | 300 | 155 | 2 | 12000 | 24045 | 12022 | 1 | 22 |
| 5 | 24500 | 300 | 160 | 2 | 12000 | 24040 | 12020 | 0 | 20 |
| 6 | 24500 | 300 | 165 | 2 | 12000 | 24035 | 12017 | 1 | 17 |
| 7 | 24500 | 300 | 170 | 2 | 12000 | 24030 | 12015 | 0 | 15 |
| 8 | 24500 | 300 | 175 | 2 | 12000 | 24025 | 12012 | 1 | 12 |
| 9 | 24500 | 300 | 180 | 2 | 12000 | 24020 | 12010 | 0 | 10 |
| 10 | 24500 | 300 | 185 | 2 | 12000 | 24015 | 12007 | 1 | 7 |
| 11 | 24500 | 300 | 190 | 2 | 12000 | 24010 | 12005 | 0 | 5 |
| 12 | 24500 | 300 | 195 | 2 | 12000 | 24005 | 12002 | 1 | 2 |
| 13 | 24500 | 300 | 200 | 2 | 12000 | 24000 | 12000 | 0 | 0 |
| 14 | 24500 | 300 | 205 | 2 | 12000 | 23995 | 11997 | 1 | -3 |
| 15 | 24500 | 300 | 210 | 2 | 12000 | 23990 | 11995 | 0 | -5 |
| 16 | 24500 | 300 | 215 | 2 | 12000 | 23985 | 11992 | 1 | -8 |
| 17 | 24500 | 300 | 220 | 2 | 12000 | 23980 | 11990 | 0 | -10 |
| 18 | 24500 | 300 | 225 | 2 | 12000 | 23975 | 11987 | 1 | -13 |
| 19 | 24500 | 300 | 230 | 2 | 12000 | 23970 | 11985 | 0 | -15 |
| 20 | 24500 | 300 | 235 | 2 | 12000 | 23965 | 11982 | 1 | -18 |
| 21 | 24500 | 300 | 240 | 2 | 12000 | 23960 | 11980 | 0 | -20 |
| 22 | 24500 | 300 | 245 | 2 | 12000 | 23955 | 11977 | 1 | -23 |
| 23 | 24500 | 300 | 250 | 2 | 12000 | 23950 | 11975 | 0 | -25 |
| 24 | 24500 | 300 | 255 | 2 | 12000 | 23945 | 11972 | 1 | -28 |
| 25 | 24500 | 300 | 260 | 2 | 12000 | 23940 | 11970 | 0 | -30 |


### Worked answer

Trial 7 gives 12,015 for sets. Trial 19 gives 11,985. The increase removes fifteen sets of usable material. Check whether the rejects were recorded as individual pieces or as bags. The same physical pieces must not appear in a scrap entry and a loose return.
