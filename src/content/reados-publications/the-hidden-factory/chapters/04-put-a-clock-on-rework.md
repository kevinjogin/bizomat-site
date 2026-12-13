---
book: the-hidden-factory
chapterSlug: put-a-clock-on-rework
order: 4
title: "Put a clock on rework"
description: "Convert repeat visits to occupied station hours and balance the result against available capacity."
draft: false
---

The finance team sees 120 visits and asks what that meant for the week. Ash brings a sheet with a receipt time and a release time for every kit. One kit spent an entire night waiting on a trolley. Another occupied the bench for eight minutes and went straight back to production. Which one used more capacity?

For the station calculation, the missing information is when the bench became unavailable to other work and when it became available again. A kit can wait for hours away from the bench. It can also tie up the bench while the operator attends to something else.

## Select one resource

The illustration uses a single shared station. It can accept one normal cycle or one correction at a time. The week supplies forty hours after planned exclusions. There is no second bench hidden in that allowance. If two people attend one correction for eight minutes, the station still supplies eight minutes while the labour record shows sixteen person minutes.

Take a sample of visits and compare occupancy with the arrival and release stamps. Find out whether a recorded finish means work complete, inspection complete or the bench clear for the next kit. Choose the event that returns the resource to use and record any later waiting elsewhere.

## Turn the register into hours

The hundred first visits and twenty further visits take eight station minutes each in this exercise. Multiplying 120 by eight gives 960 minutes. Divide by sixty to obtain sixteen hours. Dividing sixteen by the forty available hours gives a return load of forty percent.

Counting just the hundred affected kits would yield eight hundred minutes. The omitted 160 minutes amount to two hours and forty minutes. They are easy to miss because the later visit creates no new kit identifier. Keep the repeat count beside the first visit count when reporting the hours.

## Test the average

Suppose the first hundred visits average six minutes and the twenty later visits average eighteen. The first group uses six hundred minutes and the second uses 360. The same total of 960 results. The simple average of six and eighteen would give twelve minutes and overstate the week by eight hours.

Weight the average by visits or sum the measured durations directly. Keep a separate note of long visits that block a particular dispatch window. A correct weekly total can coexist with a shortage on Wednesday afternoon and spare time on Friday.

## Interpret a negative balance

Subtract the required sixteen hours from the available forty. Twenty four hours remain for other work. At two minutes per normal cycle, the return load itself is equivalent to 480 cycles. A claim about actual displaced orders will need a separate demand record.

If the available window drops below sixteen hours, the worksheet shows a negative balance. Read its magnitude as work still needing a place. Verify the opening queue, any authorised overtime and the work carried into the following period. A station that was available for twelve hours cannot have supplied sixteen within that same window. Correct the period or show the unplaced work before calling the result an observed utilisation figure.

Convert first returns and additional visits to occupied hours and equivalent normal cycles. See the [BIZOMAT guide](/tools/rework-capacity-loss/) for the inputs and use the [calculator](/tools/?tool=rework-capacity-loss) to check the applicable step.

Review the preceding method in [Reconcile the return ledger](/reados/publications/the-hidden-factory/reconcile-the-return-ledger/).

```figure
type: layers
title: From visit count to time balance
caption: Convert repeat visits to occupied station hours and balance the result against available capacity.
- Record | Visit count
- Calculate | Occupied time
- Check | Time balance
```

```figure
type: svg
title: Longer visits
caption: Occupied hours against minutes in the longer visits worksheet. Lines connect simulated observations.
alt: The plotted values range from 2.00000 to 50.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Occupied hours</text>
<text class="txs" x="3" y="70">55.76</text>
<text class="txs" x="3" y="178">-3.76</text>
<text class="txs" x="82" y="193">1.0</text>
<text class="txs" x="388" y="193">25.0</text>
<text class="txs" x="172" y="220">Minutes</text>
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

## Record A · Repeat visits

The station is available for forty hours and management sets a return work ceiling of 35 percent. With one hundred first visits, how many further visits fit in the ceiling?

| Extra visits | All visits | Min each | Available h | Used h | Share % | Cycles | Left h |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 100 | 8 | 40 | 13.33333 | 33.33333 | 400 | 26.66667 |
| 5 | 105 | 8 | 40 | 14 | 35 | 420 | 26 |
| 10 | 110 | 8 | 40 | 14.66667 | 36.66667 | 440 | 25.33333 |
| 15 | 115 | 8 | 40 | 15.33333 | 38.33333 | 460 | 24.66667 |
| 20 | 120 | 8 | 40 | 16 | 40 | 480 | 24 |
| 25 | 125 | 8 | 40 | 16.66667 | 41.66667 | 500 | 23.33333 |
| 30 | 130 | 8 | 40 | 17.33333 | 43.33333 | 520 | 22.66667 |
| 35 | 135 | 8 | 40 | 18 | 45 | 540 | 22 |
| 40 | 140 | 8 | 40 | 18.66667 | 46.66667 | 560 | 21.33333 |
| 45 | 145 | 8 | 40 | 19.33333 | 48.33333 | 580 | 20.66667 |
| 50 | 150 | 8 | 40 | 20 | 50 | 600 | 20 |
| 55 | 155 | 8 | 40 | 20.66667 | 51.66667 | 620 | 19.33333 |
| 60 | 160 | 8 | 40 | 21.33333 | 53.33333 | 640 | 18.66667 |
| 65 | 165 | 8 | 40 | 22 | 55 | 660 | 18 |
| 70 | 170 | 8 | 40 | 22.66667 | 56.66667 | 680 | 17.33333 |
| 75 | 175 | 8 | 40 | 23.33333 | 58.33333 | 700 | 16.66667 |
| 80 | 180 | 8 | 40 | 24 | 60 | 720 | 16 |
| 85 | 185 | 8 | 40 | 24.66667 | 61.66667 | 740 | 15.33333 |
| 90 | 190 | 8 | 40 | 25.33333 | 63.33333 | 760 | 14.66667 |
| 95 | 195 | 8 | 40 | 26 | 65 | 780 | 14 |
| 100 | 200 | 8 | 40 | 26.66667 | 66.66667 | 800 | 13.33333 |
| 105 | 205 | 8 | 40 | 27.33333 | 68.33333 | 820 | 12.66667 |
| 110 | 210 | 8 | 40 | 28 | 70 | 840 | 12 |
| 115 | 215 | 8 | 40 | 28.66667 | 71.66667 | 860 | 11.33333 |
| 120 | 220 | 8 | 40 | 29.33333 | 73.33333 | 880 | 10.66667 |


### Interpretation

Fourteen hours supply 840 minutes. At eight minutes each that covers 105 visits, leaving five beyond the first hundred. With twenty extra visits the load is sixteen hours. Removing fifteen visits at the stated duration recovers the two hours needed to meet the ceiling.

## Record B · Longer visits

Keep 120 visits. What average duration meets the same ceiling exactly, and how many normal cycles correspond to the difference from eight minutes?

| Minutes | All visits | Min each | Available h | Used h | Share % | Cycles | Left h |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 120 | 1 | 40 | 2 | 5 | 60 | 38 |
| 2 | 120 | 2 | 40 | 4 | 10 | 120 | 36 |
| 3 | 120 | 3 | 40 | 6 | 15 | 180 | 34 |
| 4 | 120 | 4 | 40 | 8 | 20 | 240 | 32 |
| 5 | 120 | 5 | 40 | 10 | 25 | 300 | 30 |
| 6 | 120 | 6 | 40 | 12 | 30 | 360 | 28 |
| 7 | 120 | 7 | 40 | 14 | 35 | 420 | 26 |
| 8 | 120 | 8 | 40 | 16 | 40 | 480 | 24 |
| 9 | 120 | 9 | 40 | 18 | 45 | 540 | 22 |
| 10 | 120 | 10 | 40 | 20 | 50 | 600 | 20 |
| 11 | 120 | 11 | 40 | 22 | 55 | 660 | 18 |
| 12 | 120 | 12 | 40 | 24 | 60 | 720 | 16 |
| 13 | 120 | 13 | 40 | 26 | 65 | 780 | 14 |
| 14 | 120 | 14 | 40 | 28 | 70 | 840 | 12 |
| 15 | 120 | 15 | 40 | 30 | 75 | 900 | 10 |
| 16 | 120 | 16 | 40 | 32 | 80 | 960 | 8 |
| 17 | 120 | 17 | 40 | 34 | 85 | 1020 | 6 |
| 18 | 120 | 18 | 40 | 36 | 90 | 1080 | 4 |
| 19 | 120 | 19 | 40 | 38 | 95 | 1140 | 2 |
| 20 | 120 | 20 | 40 | 40 | 100 | 1200 | 0 |
| 21 | 120 | 21 | 40 | 42 | 105 | 1260 | -2 |
| 22 | 120 | 22 | 40 | 44 | 110 | 1320 | -4 |
| 23 | 120 | 23 | 40 | 46 | 115 | 1380 | -6 |
| 24 | 120 | 24 | 40 | 48 | 120 | 1440 | -8 |
| 25 | 120 | 25 | 40 | 50 | 125 | 1500 | -10 |


### Interpretation

Seven minutes per visit use 840 minutes. The one minute reduction across 120 visits frees 120 minutes, equivalent to sixty ordinary cycles. It does not imply that sixty more finished units were demanded or shipped. The check concerns one resource over one period.

## Exercise · Short working week

The available week falls to twelve hours. Find the shortfall in hours and visits. What does a share above one hundred percent actually describe?

| Hours | All visits | Min each | Available h | Used h | Share % | Cycles | Left h |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 8 | 120 | 8 | 8 | 16 | 200 | 480 | -8 |
| 9 | 120 | 8 | 9 | 16 | 177.77778 | 480 | -7 |
| 10 | 120 | 8 | 10 | 16 | 160 | 480 | -6 |
| 11 | 120 | 8 | 11 | 16 | 145.45455 | 480 | -5 |
| 12 | 120 | 8 | 12 | 16 | 133.33333 | 480 | -4 |
| 13 | 120 | 8 | 13 | 16 | 123.07692 | 480 | -3 |
| 14 | 120 | 8 | 14 | 16 | 114.28571 | 480 | -2 |
| 15 | 120 | 8 | 15 | 16 | 106.66667 | 480 | -1 |
| 16 | 120 | 8 | 16 | 16 | 100 | 480 | 0 |
| 17 | 120 | 8 | 17 | 16 | 94.11765 | 480 | 1 |
| 18 | 120 | 8 | 18 | 16 | 88.88889 | 480 | 2 |
| 19 | 120 | 8 | 19 | 16 | 84.21053 | 480 | 3 |
| 20 | 120 | 8 | 20 | 16 | 80 | 480 | 4 |
| 21 | 120 | 8 | 21 | 16 | 76.19048 | 480 | 5 |
| 22 | 120 | 8 | 22 | 16 | 72.72727 | 480 | 6 |
| 23 | 120 | 8 | 23 | 16 | 69.56522 | 480 | 7 |
| 24 | 120 | 8 | 24 | 16 | 66.66667 | 480 | 8 |
| 25 | 120 | 8 | 25 | 16 | 64 | 480 | 9 |
| 26 | 120 | 8 | 26 | 16 | 61.53846 | 480 | 10 |
| 27 | 120 | 8 | 27 | 16 | 59.25926 | 480 | 11 |
| 28 | 120 | 8 | 28 | 16 | 57.14286 | 480 | 12 |
| 29 | 120 | 8 | 29 | 16 | 55.17241 | 480 | 13 |
| 30 | 120 | 8 | 30 | 16 | 53.33333 | 480 | 14 |
| 31 | 120 | 8 | 31 | 16 | 51.6129 | 480 | 15 |
| 32 | 120 | 8 | 32 | 16 | 50 | 480 | 16 |


### Worked answer

The requested 120 visits still need sixteen hours. A twelve hour window supplies ninety complete visits, leaving thirty visits or four hours unplaced. The calculated share is about 133.33 percent. It describes required load relative to the window. It cannot be reported as time already worked within twelve hours.
