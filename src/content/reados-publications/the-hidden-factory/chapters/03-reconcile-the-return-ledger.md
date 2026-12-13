---
book: the-hidden-factory
chapterSlug: reconcile-the-return-ledger
order: 3
title: "Reconcile the return ledger"
description: "Separate the number of affected units from the number of visits and close a two-attempt return ledger."
draft: false
---

Two people count the same stack of bench tickets. Nina finds a hundred kit numbers. Ash finds 120 pieces of work. They agree to put a coloured dot on every ticket that shares its kit number with an earlier ticket. Twenty dots appear. The next question is whether a dot means another visit or a second copy of an old record.

A second visit has its own arrival, a fresh decision and a link to the earlier disposition. Ash follows one pair of tickets back to the bench register. The first decision sends the kit back for another authorised correction. The next records acceptance. Both visits consumed time.

```figure
type: svg
title: Close the first visit
caption: Each item occupies one branch at this point in the record.
alt: 70 recovered, 20 return again, 10 scrapped.
viewbox: 0 0 500 240
body:
<text class="txs" x="25" y="124">100 visits</text>
<path class="la" d="M120 120H270 M184 120V47H270 M184 120V193H270"/>
<text class="txs" x="282" y="51">70 recovered</text>
<text class="txs" x="282" y="124">20 return again</text>
<text class="txs" x="282" y="197">10 scrapped</text>
```

## Settle the first visit first

Place each of the hundred original failures on a separate line. In the first decision column enter seventy recoveries, ten scrap decisions and twenty referrals to another visit. Count across those outcomes before opening the next column. A referral has completed a visit while leaving the kit unresolved.

At this point the bench has recorded one hundred visits and closed eighty cases. Someone who counts all completed tickets as closed cases will overstate progress by twenty. Someone who counts only final outcomes as work will lose the effort on the twenty referred kits.

## Match the second visit to its parent

The second column should contain entries only for the twenty referred kits. Ten recover and ten are scrapped. Add the two recovery counts to obtain eighty distinct recovered kits. Add the scrap counts for twenty distinct losses. With no cases still pending, those hundred final decisions reconcile to the original hundred failures.

Now count the visits by column. One hundred plus twenty gives 120. Dividing by the hundred affected kits gives 1.2 visits per affected kit. Dividing by the thousand original starts gives 0.12 visits per start. Both figures are useful, provided the denominator travels with the number.

## Choose the rate that answers the question

Seventy percent of first visits succeeded. Half of the second visits succeeded. Eighty percent of affected kits eventually recovered. The second group was selected precisely because the first attempt did not resolve the issue and a further attempt was authorised. It may contain harder cases or a different mix of defects.

Using the eventual eighty percent to price a single first attempt is a common error. Use the history for the same eligible population and the same decision point. If the proposed policy changes which kits qualify, identify the affected records before estimating the new rate.

## Audit an apparent repeat

Look for identical arrival times and identical visit numbers. Compare the source ticket with any automatic import. A correction to the data entry should preserve a revision trail without creating a fresh visit. A genuine return needs a link to the prior decision even if both entries were made on the same day.

Ash adds a final check to the register. Every referral must point to a later visit or remain on the open list with an owner. Every later visit must point back to an authorised referral. The two searches catch different omissions, particularly when a shift finishes between the decision and the return.

Review the preceding method in [Follow a clean route](/reados/publications/the-hidden-factory/follow-a-clean-route/).

```figure
type: layers
title: From first visits to final disposition
caption: Separate the number of affected units from the number of visits and close a two-attempt return ledger.
- Record | First visits
- Calculate | Repeat queue
- Check | Final disposition
```

```figure
type: svg
title: Half recover on return
caption: Total visits against second visits in the half recover on return worksheet. Lines connect simulated observations.
alt: The plotted values range from 100.00000 to 148.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Total visits</text>
<text class="txs" x="3" y="70">153.76</text>
<text class="txs" x="3" y="178">94.24</text>
<text class="txs" x="82" y="193">0.0</text>
<text class="txs" x="388" y="193">48.0</text>
<text class="txs" x="172" y="220">Second visits</text>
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

## Record A · Half recover on return

Use twenty second visits. Reconstruct the first and second decisions and account for every unit and every visit.

| Second visits | First visits | First good | Second good | Scrap | Total visits | Recovered | Good % |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 100 | 90 | 0 | 10 | 100 | 90 | 90 |
| 2 | 100 | 88 | 1 | 11 | 102 | 89 | 89 |
| 4 | 100 | 86 | 2 | 12 | 104 | 88 | 88 |
| 6 | 100 | 84 | 3 | 13 | 106 | 87 | 87 |
| 8 | 100 | 82 | 4 | 14 | 108 | 86 | 86 |
| 10 | 100 | 80 | 5 | 15 | 110 | 85 | 85 |
| 12 | 100 | 78 | 6 | 16 | 112 | 84 | 84 |
| 14 | 100 | 76 | 7 | 17 | 114 | 83 | 83 |
| 16 | 100 | 74 | 8 | 18 | 116 | 82 | 82 |
| 18 | 100 | 72 | 9 | 19 | 118 | 81 | 81 |
| 20 | 100 | 70 | 10 | 20 | 120 | 80 | 80 |
| 22 | 100 | 68 | 11 | 21 | 122 | 79 | 79 |
| 24 | 100 | 66 | 12 | 22 | 124 | 78 | 78 |
| 26 | 100 | 64 | 13 | 23 | 126 | 77 | 77 |
| 28 | 100 | 62 | 14 | 24 | 128 | 76 | 76 |
| 30 | 100 | 60 | 15 | 25 | 130 | 75 | 75 |
| 32 | 100 | 58 | 16 | 26 | 132 | 74 | 74 |
| 34 | 100 | 56 | 17 | 27 | 134 | 73 | 73 |
| 36 | 100 | 54 | 18 | 28 | 136 | 72 | 72 |
| 38 | 100 | 52 | 19 | 29 | 138 | 71 | 71 |
| 40 | 100 | 50 | 20 | 30 | 140 | 70 | 70 |
| 42 | 100 | 48 | 21 | 31 | 142 | 69 | 69 |
| 44 | 100 | 46 | 22 | 32 | 144 | 68 | 68 |
| 46 | 100 | 44 | 23 | 33 | 146 | 67 | 67 |
| 48 | 100 | 42 | 24 | 34 | 148 | 66 | 66 |


### Interpretation

The first pass recovers seventy, scraps ten and sends twenty back. The next pass recovers ten and scraps ten. Eighty recoveries and twenty losses close the one hundred affected units. The bench records 120 visits. Only the first count belongs beside the original starts in a final yield calculation.

## Record B · All recover on return

When every second visit succeeds, why does the final recovered count stay constant while repeat work grows?

| Second visits | First visits | First good | Second good | Scrap | Total visits | Recovered | Good % |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 100 | 90 | 0 | 10 | 100 | 90 | 90 |
| 2 | 100 | 88 | 2 | 10 | 102 | 90 | 90 |
| 4 | 100 | 86 | 4 | 10 | 104 | 90 | 90 |
| 6 | 100 | 84 | 6 | 10 | 106 | 90 | 90 |
| 8 | 100 | 82 | 8 | 10 | 108 | 90 | 90 |
| 10 | 100 | 80 | 10 | 10 | 110 | 90 | 90 |
| 12 | 100 | 78 | 12 | 10 | 112 | 90 | 90 |
| 14 | 100 | 76 | 14 | 10 | 114 | 90 | 90 |
| 16 | 100 | 74 | 16 | 10 | 116 | 90 | 90 |
| 18 | 100 | 72 | 18 | 10 | 118 | 90 | 90 |
| 20 | 100 | 70 | 20 | 10 | 120 | 90 | 90 |
| 22 | 100 | 68 | 22 | 10 | 122 | 90 | 90 |
| 24 | 100 | 66 | 24 | 10 | 124 | 90 | 90 |
| 26 | 100 | 64 | 26 | 10 | 126 | 90 | 90 |
| 28 | 100 | 62 | 28 | 10 | 128 | 90 | 90 |
| 30 | 100 | 60 | 30 | 10 | 130 | 90 | 90 |
| 32 | 100 | 58 | 32 | 10 | 132 | 90 | 90 |
| 34 | 100 | 56 | 34 | 10 | 134 | 90 | 90 |
| 36 | 100 | 54 | 36 | 10 | 136 | 90 | 90 |
| 38 | 100 | 52 | 38 | 10 | 138 | 90 | 90 |
| 40 | 100 | 50 | 40 | 10 | 140 | 90 | 90 |
| 42 | 100 | 48 | 42 | 10 | 142 | 90 | 90 |
| 44 | 100 | 46 | 44 | 10 | 144 | 90 | 90 |
| 46 | 100 | 44 | 46 | 10 | 146 | 90 | 90 |
| 48 | 100 | 42 | 48 | 10 | 148 | 90 | 90 |


### Interpretation

The first visit always scraps ten. Each extra second visit in the model replaces one first visit recovery and eventually succeeds. Total recovery remains ninety. Comparing the endpoints shows that the same outgoing quantity can require anywhere from one hundred to 148 visits in this series.

## Exercise · None recover on return

The final record deliberately gives second visits no successful outcomes. At twenty second visits compare its final count with the original case. What additional evidence is needed before deciding to remove a route?

| Second visits | First visits | First good | Second good | Scrap | Total visits | Recovered | Good % |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 100 | 90 | 0 | 10 | 100 | 90 | 90 |
| 2 | 100 | 88 | 0 | 12 | 102 | 88 | 88 |
| 4 | 100 | 86 | 0 | 14 | 104 | 86 | 86 |
| 6 | 100 | 84 | 0 | 16 | 106 | 84 | 84 |
| 8 | 100 | 82 | 0 | 18 | 108 | 82 | 82 |
| 10 | 100 | 80 | 0 | 20 | 110 | 80 | 80 |
| 12 | 100 | 78 | 0 | 22 | 112 | 78 | 78 |
| 14 | 100 | 76 | 0 | 24 | 114 | 76 | 76 |
| 16 | 100 | 74 | 0 | 26 | 116 | 74 | 74 |
| 18 | 100 | 72 | 0 | 28 | 118 | 72 | 72 |
| 20 | 100 | 70 | 0 | 30 | 120 | 70 | 70 |
| 22 | 100 | 68 | 0 | 32 | 122 | 68 | 68 |
| 24 | 100 | 66 | 0 | 34 | 124 | 66 | 66 |
| 26 | 100 | 64 | 0 | 36 | 126 | 64 | 64 |
| 28 | 100 | 62 | 0 | 38 | 128 | 62 | 62 |
| 30 | 100 | 60 | 0 | 40 | 130 | 60 | 60 |
| 32 | 100 | 58 | 0 | 42 | 132 | 58 | 58 |
| 34 | 100 | 56 | 0 | 44 | 134 | 56 | 56 |
| 36 | 100 | 54 | 0 | 46 | 136 | 54 | 54 |
| 38 | 100 | 52 | 0 | 48 | 138 | 52 | 52 |
| 40 | 100 | 50 | 0 | 50 | 140 | 50 | 50 |
| 42 | 100 | 48 | 0 | 52 | 142 | 48 | 48 |
| 44 | 100 | 46 | 0 | 54 | 144 | 46 | 46 |
| 46 | 100 | 44 | 0 | 56 | 146 | 44 | 44 |
| 48 | 100 | 42 | 0 | 58 | 148 | 42 | 42 |


### Worked answer

Seventy recover on the first visit and thirty are lost altogether. The bench still handles 120 visits. The original case recovered ten more for the same number of visits. Before changing a real route, verify comparable defect types, approval requirements, eligibility and downstream results. This deliberately adverse trial cannot establish that second attempts generally have no value.
