---
book: the-hidden-factory
chapterSlug: count-the-units-once
order: 1
title: "Count the units once"
description: "Reconcile starts, first-pass completions, recoveries and unresolved units without counting a return twice."
draft: false
---

At the end of the run, Nina can point to 980 accepted panel kits and twenty scrap records. The team started a thousand kits. Every one has a destination and the delivery board looks healthy. Across the aisle, a bench set aside for occasional corrections has been busy for two full shifts.

The bench is the hidden factory in this story. It takes work already counted in the production plan and handles it again. The effort can be necessary and valuable. The difficulty is seeing how much of it exists when the only number on the board is the quantity eventually accepted.

```figure
type: svg
title: Account for all starts
caption: Each item occupies one branch at this point in the record.
alt: 900 clean, 80 recovered, 20 scrapped.
viewbox: 0 0 500 240
body:
<text class="txs" x="25" y="124">1000 starts</text>
<path class="la" d="M120 120H270 M184 120V47H270 M184 120V193H270"/>
<text class="txs" x="282" y="51">900 clean</text>
<text class="txs" x="282" y="124">80 recovered</text>
<text class="txs" x="282" y="197">20 scrapped</text>
```

## Give a kit a history

Follow kit 317. It reaches the first check with an incorrect label. The authorised team corrects it and the next check accepts it. In the dispatch record it looks exactly like kit 318, which passed at the first opportunity. In a study of the original process those two histories must remain distinguishable.

Use a stable kit identifier and record the first decision separately from the current disposition. A corrected label can carry a new print number while the underlying kit retains its identity. If a replacement kit is built from fresh materials, give it a new identifier and link it to the demand it replaces.

## Draw the boundary of the run

Nina selects the thousand identifiers started on one order and follows them to their outcomes. Nine hundred passed without correction. One hundred went to the return bench. Of those, eighty eventually passed and twenty were scrapped. The first pass proportion is 900 divided by a thousand. Final acceptance is 980 divided by the same thousand.

The difference is eight percentage points. It represents eighty kits that needed extra attention before acceptance. Calling that difference the failure rate would miss the twenty kits that never recovered. The original failure rate is ten percent.

## Keep unfinished decisions visible

Imagine the supervisor asks for a report earlier, when sixty of the hundred have recovered, fifteen have been scrapped and the other 25 are waiting. The tally is 960 accepted, fifteen lost and 25 open. Each started unit belongs to exactly one current state. The accepted proportion so far is 96 percent.

Treating every open kit as scrap would make the counts add up while misrepresenting the decision. Excluding open kits from the denominator would answer a different question about completed cases. Show the observation date and the remaining count alongside any provisional percentage.

## Run a check in the opposite direction

Choose an accepted kit from dispatch and locate its first decision. Then choose a failed kit from inspection and find its latest disposition. The first search detects recoveries whose original history was overwritten. The second can reveal units waiting in a location that never appears on the dispatch list.

Nina finds two entries for kit 317 on the correction sheet. One records receipt and the other records release. Those entries belong to a single visit. Before counting visits she marks the beginning and end of a visit on the form. The distinction will matter when the team tries to explain the two shifts of work.

```figure
type: layers
title: From distinct starts to final state
caption: Reconcile starts, first-pass completions, recoveries and unresolved units without counting a return twice.
- Record | Distinct starts
- Calculate | First outcome
- Check | Final state
```

```figure
type: svg
title: Keep cases open
caption: Accepted kits against open in the keep cases open worksheet. Lines connect simulated observations.
alt: The plotted values range from 900.00000 to 996.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Accepted kits</text>
<text class="txs" x="3" y="70">1007.52</text>
<text class="txs" x="3" y="178">888.48</text>
<text class="txs" x="82" y="193">0.0</text>
<text class="txs" x="388" y="193">96.0</text>
<text class="txs" x="172" y="220">Open</text>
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

## Record A · Recover more

Locate the row matching the original thousand kits. What changes when four more units are recovered and what stays fixed?

| Recovered | Starts | Clean | Recovered | Open | Accepted | Scrap | Accepted % |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 1000 | 900 | 0 | 0 | 900 | 100 | 90 |
| 4 | 1000 | 900 | 4 | 0 | 904 | 96 | 90.4 |
| 8 | 1000 | 900 | 8 | 0 | 908 | 92 | 90.8 |
| 12 | 1000 | 900 | 12 | 0 | 912 | 88 | 91.2 |
| 16 | 1000 | 900 | 16 | 0 | 916 | 84 | 91.6 |
| 20 | 1000 | 900 | 20 | 0 | 920 | 80 | 92 |
| 24 | 1000 | 900 | 24 | 0 | 924 | 76 | 92.4 |
| 28 | 1000 | 900 | 28 | 0 | 928 | 72 | 92.8 |
| 32 | 1000 | 900 | 32 | 0 | 932 | 68 | 93.2 |
| 36 | 1000 | 900 | 36 | 0 | 936 | 64 | 93.6 |
| 40 | 1000 | 900 | 40 | 0 | 940 | 60 | 94 |
| 44 | 1000 | 900 | 44 | 0 | 944 | 56 | 94.4 |
| 48 | 1000 | 900 | 48 | 0 | 948 | 52 | 94.8 |
| 52 | 1000 | 900 | 52 | 0 | 952 | 48 | 95.2 |
| 56 | 1000 | 900 | 56 | 0 | 956 | 44 | 95.6 |
| 60 | 1000 | 900 | 60 | 0 | 960 | 40 | 96 |
| 64 | 1000 | 900 | 64 | 0 | 964 | 36 | 96.4 |
| 68 | 1000 | 900 | 68 | 0 | 968 | 32 | 96.8 |
| 72 | 1000 | 900 | 72 | 0 | 972 | 28 | 97.2 |
| 76 | 1000 | 900 | 76 | 0 | 976 | 24 | 97.6 |
| 80 | 1000 | 900 | 80 | 0 | 980 | 20 | 98 |
| 84 | 1000 | 900 | 84 | 0 | 984 | 16 | 98.4 |
| 88 | 1000 | 900 | 88 | 0 | 988 | 12 | 98.8 |
| 92 | 1000 | 900 | 92 | 0 | 992 | 8 | 99.2 |
| 96 | 1000 | 900 | 96 | 0 | 996 | 4 | 99.6 |


### Interpretation

Eighty recovered units take the accepted total to 980 and leave twenty scrapped. Four additional recoveries lift final acceptance to 98.4 percent and reduce scrap to sixteen. The number that went through cleanly remains 900. Better recovery has changed the outcome of a failure, while the number of first failures has stayed at one hundred.

## Record B · Keep cases open

Compare the rows with zero and forty open cases. What would be wrong with calling the fall in accepted output an increase in scrap?

| Open | Starts | Clean | Recovered | Open | Accepted | Scrap | Accepted % |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 1000 | 900 | 96 | 0 | 996 | 4 | 99.6 |
| 4 | 1000 | 900 | 92 | 4 | 992 | 4 | 99.2 |
| 8 | 1000 | 900 | 88 | 8 | 988 | 4 | 98.8 |
| 12 | 1000 | 900 | 84 | 12 | 984 | 4 | 98.4 |
| 16 | 1000 | 900 | 80 | 16 | 980 | 4 | 98 |
| 20 | 1000 | 900 | 76 | 20 | 976 | 4 | 97.6 |
| 24 | 1000 | 900 | 72 | 24 | 972 | 4 | 97.2 |
| 28 | 1000 | 900 | 68 | 28 | 968 | 4 | 96.8 |
| 32 | 1000 | 900 | 64 | 32 | 964 | 4 | 96.4 |
| 36 | 1000 | 900 | 60 | 36 | 960 | 4 | 96 |
| 40 | 1000 | 900 | 56 | 40 | 956 | 4 | 95.6 |
| 44 | 1000 | 900 | 52 | 44 | 952 | 4 | 95.2 |
| 48 | 1000 | 900 | 48 | 48 | 948 | 4 | 94.8 |
| 52 | 1000 | 900 | 44 | 52 | 944 | 4 | 94.4 |
| 56 | 1000 | 900 | 40 | 56 | 940 | 4 | 94 |
| 60 | 1000 | 900 | 36 | 60 | 936 | 4 | 93.6 |
| 64 | 1000 | 900 | 32 | 64 | 932 | 4 | 93.2 |
| 68 | 1000 | 900 | 28 | 68 | 928 | 4 | 92.8 |
| 72 | 1000 | 900 | 24 | 72 | 924 | 4 | 92.4 |
| 76 | 1000 | 900 | 20 | 76 | 920 | 4 | 92 |
| 80 | 1000 | 900 | 16 | 80 | 916 | 4 | 91.6 |
| 84 | 1000 | 900 | 12 | 84 | 912 | 4 | 91.2 |
| 88 | 1000 | 900 | 8 | 88 | 908 | 4 | 90.8 |
| 92 | 1000 | 900 | 4 | 92 | 904 | 4 | 90.4 |
| 96 | 1000 | 900 | 0 | 96 | 900 | 4 | 90 |


### Interpretation

The accepted count falls from 996 to 956. The open count rises by forty while scrap remains four. A report with only accepted and rejected columns would conceal the forty unresolved cases. Keep the date of the snapshot and reconcile those cases to their later outcomes.

## Exercise · Improve first pass

In the third scenario no recovery is permitted. Find the clean count needed to match the original final acceptance of 98 percent. How many fewer first failures would that represent?

| Clean starts | Starts | Clean | Recovered | Open | Accepted | Scrap | Accepted % |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 880 | 1000 | 880 | 0 | 0 | 880 | 120 | 88 |
| 885 | 1000 | 885 | 0 | 0 | 885 | 115 | 88.5 |
| 890 | 1000 | 890 | 0 | 0 | 890 | 110 | 89 |
| 895 | 1000 | 895 | 0 | 0 | 895 | 105 | 89.5 |
| 900 | 1000 | 900 | 0 | 0 | 900 | 100 | 90 |
| 905 | 1000 | 905 | 0 | 0 | 905 | 95 | 90.5 |
| 910 | 1000 | 910 | 0 | 0 | 910 | 90 | 91 |
| 915 | 1000 | 915 | 0 | 0 | 915 | 85 | 91.5 |
| 920 | 1000 | 920 | 0 | 0 | 920 | 80 | 92 |
| 925 | 1000 | 925 | 0 | 0 | 925 | 75 | 92.5 |
| 930 | 1000 | 930 | 0 | 0 | 930 | 70 | 93 |
| 935 | 1000 | 935 | 0 | 0 | 935 | 65 | 93.5 |
| 940 | 1000 | 940 | 0 | 0 | 940 | 60 | 94 |
| 945 | 1000 | 945 | 0 | 0 | 945 | 55 | 94.5 |
| 950 | 1000 | 950 | 0 | 0 | 950 | 50 | 95 |
| 955 | 1000 | 955 | 0 | 0 | 955 | 45 | 95.5 |
| 960 | 1000 | 960 | 0 | 0 | 960 | 40 | 96 |
| 965 | 1000 | 965 | 0 | 0 | 965 | 35 | 96.5 |
| 970 | 1000 | 970 | 0 | 0 | 970 | 30 | 97 |
| 975 | 1000 | 975 | 0 | 0 | 975 | 25 | 97.5 |
| 980 | 1000 | 980 | 0 | 0 | 980 | 20 | 98 |
| 985 | 1000 | 985 | 0 | 0 | 985 | 15 | 98.5 |
| 990 | 1000 | 990 | 0 | 0 | 990 | 10 | 99 |
| 995 | 1000 | 995 | 0 | 0 | 995 | 5 | 99.5 |
| 1000 | 1000 | 1000 | 0 | 0 | 1000 | 0 | 100 |


### Worked answer

The clean count must reach 980. Only twenty units would need attention against the original one hundred. That is eighty fewer first failures. The identical accepted total describes a different process with a different load on the recovery station. The sheet gives a target for investigation rather than a prediction of what an improvement will achieve.
