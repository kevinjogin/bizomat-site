---
book: the-hidden-factory
chapterSlug: follow-a-clean-route
order: 2
title: "Follow a clean route"
description: "Multiply conditional first-pass yields and locate the first loss without mixing repaired units into later denominators."
draft: false
---

A supplier of planning software asks Nina for three percentages. The route has a preparation check, an assembly check and a final check. Each supervisor has a local pass figure. The easiest response would be to copy the three figures into a spreadsheet and multiply them. Nina first asks which kits each supervisor counted.

At assembly, corrected kits return to the head of the queue. At final inspection, a kit may arrive with an earlier failure already cleared. Both supervisors need to know their complete workload. Nina needs to follow only the units that have never failed an earlier check.

## Build a clean population

Begin with the identifiers of all starts. At the first stage retain only those that pass first time. Carry that shorter list to the next stage. For the second percentage, divide the number still clean after assembly by the number arriving clean from preparation. Repeat the procedure for the last check.

A unit leaving the clean list can still be repaired and shipped. Its first loss stays at the stage where it first failed. If it later fails elsewhere, record that later event for the team dealing with it. Counting the same unit as two first losses would prevent the route from balancing.

## Follow a planning example

Use a separate planning exercise with a thousand expected starts. Assume the conditional pass proportions are 96 percent, 95 percent and 98 percent. The first check leaves 960 clean kits. The middle check keeps 95 percent of those 960, leaving 912. The last retains 98 percent of 912, giving an expected 893.76.

Divide by the original thousand to obtain a rolled throughput yield of 89.376 percent for this route. Multiplying the three proportions gives the same answer because the clean output of each stage supplies the denominator of the next. The observed nine hundred clean kits in the preceding chapter belong to an actual fictional tally. These assumed rates describe a separate forecast.

## Use losses to check the arithmetic

Subtract consecutive clean counts. The losses are forty at preparation, 48 at assembly and an expected 18.24 at final inspection. Add them to the expected clean finishes to recover the original thousand. Leave rounding to the final display. A fraction of a kit is meaningful as an average over repeated runs, while a physical stocktake requires whole identifiers.

A tempting shortcut adds four, five and two percent and reports eleven percent lost. The last two percentages apply to successively smaller groups. Giving each of them a thousand entrants would charge later stations for kits already missing from the clean route.

## Deal with a route that splits

Suppose one product family skips assembly. Calculate its clean yield along its own required route. Multiply each family’s result by its starts, add the expected clean outputs and divide by the combined starts. Averaging the two percentages directly would give a small family as much influence as a large one.

If no clean kits reach a stage, the conditional percentage there cannot be measured from that run. Show the missing denominator explicitly. The route may already have zero clean completions, yet the ability of the final team to pass a clean kit remains unobserved.

Multiply three conditional first-pass yields and follow expected clean units through each stage. See the [BIZOMAT guide](/tools/rolled-throughput-yield/) for the inputs and use the [calculator](/tools/?tool=rolled-throughput-yield) to check the applicable step.

Review the preceding method in [Count the units once](/reados/publications/the-hidden-factory/count-the-units-once/).

```figure
type: layers
title: From clean entrants to clean exits
caption: Multiply conditional first-pass yields and locate the first loss without mixing repaired units into later denominators.
- Record | Clean entrants
- Calculate | First loss
- Check | Clean exits
```

```figure
type: svg
title: First stage changes
caption: Clean units against yield % in the first stage changes worksheet. Lines connect simulated observations.
alt: The plotted values range from 707.56000 to 931.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Clean units</text>
<text class="txs" x="3" y="70">957.81</text>
<text class="txs" x="3" y="178">680.75</text>
<text class="txs" x="82" y="193">76.0</text>
<text class="txs" x="388" y="193">100.0</text>
<text class="txs" x="172" y="220">Yield %</text>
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

## Record A · First stage changes

At a first stage yield of 96 percent, recover the three first losses from the successive clean counts. Check whether their sum closes to the original population.

| Yield % | Start | Clean A | Clean B | Loss at C | Clean C | All losses | Route % |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 76 | 1000 | 760 | 722 | 14.44 | 707.56 | 292.44 | 70.756 |
| 77 | 1000 | 770 | 731.5 | 14.63 | 716.87 | 283.13 | 71.687 |
| 78 | 1000 | 780 | 741 | 14.82 | 726.18 | 273.82 | 72.618 |
| 79 | 1000 | 790 | 750.5 | 15.01 | 735.49 | 264.51 | 73.549 |
| 80 | 1000 | 800 | 760 | 15.2 | 744.8 | 255.2 | 74.48 |
| 81 | 1000 | 810 | 769.5 | 15.39 | 754.11 | 245.89 | 75.411 |
| 82 | 1000 | 820 | 779 | 15.58 | 763.42 | 236.58 | 76.342 |
| 83 | 1000 | 830 | 788.5 | 15.77 | 772.73 | 227.27 | 77.273 |
| 84 | 1000 | 840 | 798 | 15.96 | 782.04 | 217.96 | 78.204 |
| 85 | 1000 | 850 | 807.5 | 16.15 | 791.35 | 208.65 | 79.135 |
| 86 | 1000 | 860 | 817 | 16.34 | 800.66 | 199.34 | 80.066 |
| 87 | 1000 | 870 | 826.5 | 16.53 | 809.97 | 190.03 | 80.997 |
| 88 | 1000 | 880 | 836 | 16.72 | 819.28 | 180.72 | 81.928 |
| 89 | 1000 | 890 | 845.5 | 16.91 | 828.59 | 171.41 | 82.859 |
| 90 | 1000 | 900 | 855 | 17.1 | 837.9 | 162.1 | 83.79 |
| 91 | 1000 | 910 | 864.5 | 17.29 | 847.21 | 152.79 | 84.721 |
| 92 | 1000 | 920 | 874 | 17.48 | 856.52 | 143.48 | 85.652 |
| 93 | 1000 | 930 | 883.5 | 17.67 | 865.83 | 134.17 | 86.583 |
| 94 | 1000 | 940 | 893 | 17.86 | 875.14 | 124.86 | 87.514 |
| 95 | 1000 | 950 | 902.5 | 18.05 | 884.45 | 115.55 | 88.445 |
| 96 | 1000 | 960 | 912 | 18.24 | 893.76 | 106.24 | 89.376 |
| 97 | 1000 | 970 | 921.5 | 18.43 | 903.07 | 96.93 | 90.307 |
| 98 | 1000 | 980 | 931 | 18.62 | 912.38 | 87.62 | 91.238 |
| 99 | 1000 | 990 | 940.5 | 18.81 | 921.69 | 78.31 | 92.169 |
| 100 | 1000 | 1000 | 950 | 19 | 931 | 69 | 93.1 |


### Interpretation

Forty units leave the clean route at the first stage. The second loses 48 of the 960 remaining. The final stage loses an expected 18.24 from 912. Their sum is 106.24. Adding 893.76 expected clean completions returns exactly one thousand starts before rounding.

## Record B · Middle stage changes

If the middle stage alone improves from 95 to 96 percent, how much of its gain survives the final stage?

| Yield % | Start | Clean A | Clean B | Loss at C | Clean C | All losses | Route % |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 76 | 1000 | 960 | 729.6 | 14.592 | 715.008 | 284.992 | 71.5008 |
| 77 | 1000 | 960 | 739.2 | 14.784 | 724.416 | 275.584 | 72.4416 |
| 78 | 1000 | 960 | 748.8 | 14.976 | 733.824 | 266.176 | 73.3824 |
| 79 | 1000 | 960 | 758.4 | 15.168 | 743.232 | 256.768 | 74.3232 |
| 80 | 1000 | 960 | 768 | 15.36 | 752.64 | 247.36 | 75.264 |
| 81 | 1000 | 960 | 777.6 | 15.552 | 762.048 | 237.952 | 76.2048 |
| 82 | 1000 | 960 | 787.2 | 15.744 | 771.456 | 228.544 | 77.1456 |
| 83 | 1000 | 960 | 796.8 | 15.936 | 780.864 | 219.136 | 78.0864 |
| 84 | 1000 | 960 | 806.4 | 16.128 | 790.272 | 209.728 | 79.0272 |
| 85 | 1000 | 960 | 816 | 16.32 | 799.68 | 200.32 | 79.968 |
| 86 | 1000 | 960 | 825.6 | 16.512 | 809.088 | 190.912 | 80.9088 |
| 87 | 1000 | 960 | 835.2 | 16.704 | 818.496 | 181.504 | 81.8496 |
| 88 | 1000 | 960 | 844.8 | 16.896 | 827.904 | 172.096 | 82.7904 |
| 89 | 1000 | 960 | 854.4 | 17.088 | 837.312 | 162.688 | 83.7312 |
| 90 | 1000 | 960 | 864 | 17.28 | 846.72 | 153.28 | 84.672 |
| 91 | 1000 | 960 | 873.6 | 17.472 | 856.128 | 143.872 | 85.6128 |
| 92 | 1000 | 960 | 883.2 | 17.664 | 865.536 | 134.464 | 86.5536 |
| 93 | 1000 | 960 | 892.8 | 17.856 | 874.944 | 125.056 | 87.4944 |
| 94 | 1000 | 960 | 902.4 | 18.048 | 884.352 | 115.648 | 88.4352 |
| 95 | 1000 | 960 | 912 | 18.24 | 893.76 | 106.24 | 89.376 |
| 96 | 1000 | 960 | 921.6 | 18.432 | 903.168 | 96.832 | 90.3168 |
| 97 | 1000 | 960 | 931.2 | 18.624 | 912.576 | 87.424 | 91.2576 |
| 98 | 1000 | 960 | 940.8 | 18.816 | 921.984 | 78.016 | 92.1984 |
| 99 | 1000 | 960 | 950.4 | 19.008 | 931.392 | 68.608 | 93.1392 |
| 100 | 1000 | 960 | 960 | 19.2 | 940.8 | 59.2 | 94.08 |


### Interpretation

The middle operation now passes an expected 921.6 clean units, up 9.6. The final operation retains 98 percent of those extra units. The expected increase at the end is 9.408, bringing the total to 903.168. Booking the full middle gain as finished output would overlook the final conditional loss.

## Exercise · Final stage changes

Hold the first two stages at their stated values. Find the lowest whole percentage at the last stage that reaches a route target of ninety percent. Could the last stage alone reach a route target of 92 percent?

| Yield % | Start | Clean A | Clean B | Loss at C | Clean C | All losses | Route % |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 76 | 1000 | 960 | 912 | 218.88 | 693.12 | 306.88 | 69.312 |
| 77 | 1000 | 960 | 912 | 209.76 | 702.24 | 297.76 | 70.224 |
| 78 | 1000 | 960 | 912 | 200.64 | 711.36 | 288.64 | 71.136 |
| 79 | 1000 | 960 | 912 | 191.52 | 720.48 | 279.52 | 72.048 |
| 80 | 1000 | 960 | 912 | 182.4 | 729.6 | 270.4 | 72.96 |
| 81 | 1000 | 960 | 912 | 173.28 | 738.72 | 261.28 | 73.872 |
| 82 | 1000 | 960 | 912 | 164.16 | 747.84 | 252.16 | 74.784 |
| 83 | 1000 | 960 | 912 | 155.04 | 756.96 | 243.04 | 75.696 |
| 84 | 1000 | 960 | 912 | 145.92 | 766.08 | 233.92 | 76.608 |
| 85 | 1000 | 960 | 912 | 136.8 | 775.2 | 224.8 | 77.52 |
| 86 | 1000 | 960 | 912 | 127.68 | 784.32 | 215.68 | 78.432 |
| 87 | 1000 | 960 | 912 | 118.56 | 793.44 | 206.56 | 79.344 |
| 88 | 1000 | 960 | 912 | 109.44 | 802.56 | 197.44 | 80.256 |
| 89 | 1000 | 960 | 912 | 100.32 | 811.68 | 188.32 | 81.168 |
| 90 | 1000 | 960 | 912 | 91.2 | 820.8 | 179.2 | 82.08 |
| 91 | 1000 | 960 | 912 | 82.08 | 829.92 | 170.08 | 82.992 |
| 92 | 1000 | 960 | 912 | 72.96 | 839.04 | 160.96 | 83.904 |
| 93 | 1000 | 960 | 912 | 63.84 | 848.16 | 151.84 | 84.816 |
| 94 | 1000 | 960 | 912 | 54.72 | 857.28 | 142.72 | 85.728 |
| 95 | 1000 | 960 | 912 | 45.6 | 866.4 | 133.6 | 86.64 |
| 96 | 1000 | 960 | 912 | 36.48 | 875.52 | 124.48 | 87.552 |
| 97 | 1000 | 960 | 912 | 27.36 | 884.64 | 115.36 | 88.464 |
| 98 | 1000 | 960 | 912 | 18.24 | 893.76 | 106.24 | 89.376 |
| 99 | 1000 | 960 | 912 | 9.12 | 902.88 | 97.12 | 90.288 |
| 100 | 1000 | 960 | 912 | 0 | 912 | 88 | 91.2 |


### Worked answer

The last stage receives 912 clean units. Passing 98 percent gives 893.76. Passing 99 percent gives 902.88 and clears ninety percent. Even a perfect final stage would produce only 912 clean units, short of the 920 needed for the second target. Earlier losses must change to meet that requirement.
