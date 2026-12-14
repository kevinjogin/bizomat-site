---
book: excess-and-obsolete-inventory-management
chapterSlug: report-monthly-decisions
order: 8
title: "Report monthly decisions"
description: "Reconcile opening exposure to closing stock and show cash, reuse and unresolved decisions separately."
draft: false
---

The review starts with AUD 45,000 on the action list and ends with AUD 44,000. A one line summary of the difference would miss AUD 9,000 of resolved work and AUD 8,000 of newly flagged stock. The movement between the two balances tells management where to act.

## Build a bridge from last month

Start with the signed closing list from the previous review. Carry its item, site and revision references into the current file. Add newly identified lines worth AUD 8,000. Verified production use removes AUD 4,000, completed sales remove AUD 3,000 and other documented exits remove AUD 2,000. The closing list should contain AUD 44,000.

Use the same inventory value basis for all five movements. A sale removing AUD 3,000 of stock might bring a different amount of cash. Show the actual proceeds and charges alongside the bridge in separate fields. A purchase avoided through reuse belongs in another field again.

## Reconcile the remaining lines

Select a line that appeared last month and trace it to a current balance or a dated exit. Select a new line and identify the condition that brought it into review. Check for the same lot under another warehouse code. A transfer within the company can otherwise create a false clearance at one end and a false addition at the other.

Keep changes to the population explicit. The original review may have begun with old receipts and later expanded to include items affected by engineering changes. Show that expansion separately before comparing the totals. A revised unit valuation also needs its own explanation if it changes the bridge.

## Ask for a decision

A short monthly note can read as follows. Opening exposure was AUD 45,000. New cases added AUD 8,000 and verified exits removed AUD 9,000. Closing exposure is AUD 44,000. Service needs to confirm retained quantities on the oldest revision before the next supplier return window closes.

Attach a list with one owner and one next date per unresolved decision. At the next meeting, review promises separately from completed exits. A planned sale stays open until the agreed evidence exists. Use the same boundary each month so decisions can be compared.

In the following exercises all amounts are dollars at a common inventory valuation. Positive change increases exposure. Negative change reduces it. The worksheets vary the opening, new flags and verified reuse independently. Before accepting any result, add exits back to closing and compare that answer with opening plus additions.

Review the preceding method in [Compare recovery options](/reados/publications/excess-and-obsolete-inventory-management/compare-recovery-options/).

```figure
type: layers
title: From opening value to closing exposure
caption: Reconcile opening exposure to closing stock and show cash, reuse and unresolved decisions separately.
- Record | Opening value
- Calculate | Movement bridge
- Check | Closing exposure
```

```figure
type: svg
title: Another batch flagged
caption: Change AUD against new flags in the another batch flagged worksheet. Lines connect simulated observations.
alt: The plotted values range from -9000.00000 to 3000.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Change AUD</text>
<text class="txs" x="3" y="70">4440.00</text>
<text class="txs" x="3" y="178">-10440.00</text>
<text class="txs" x="82" y="193">0.0</text>
<text class="txs" x="388" y="193">12000.0</text>
<text class="txs" x="172" y="220">New flags</text>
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

## Record A · A corrected opening

The prior month ended at AUD 45,000 but a review suggests AUD 47,000. What changes if all movements stay the same?

| Trial | Opening | New flags | Reused | Sold | Other exits | Total exits | Closing | Change |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 35000 | 8000 | 4000 | 3000 | 2000 | 9000 | 34000 | -1000 |
| 2 | 36000 | 8000 | 4000 | 3000 | 2000 | 9000 | 35000 | -1000 |
| 3 | 37000 | 8000 | 4000 | 3000 | 2000 | 9000 | 36000 | -1000 |
| 4 | 38000 | 8000 | 4000 | 3000 | 2000 | 9000 | 37000 | -1000 |
| 5 | 39000 | 8000 | 4000 | 3000 | 2000 | 9000 | 38000 | -1000 |
| 6 | 40000 | 8000 | 4000 | 3000 | 2000 | 9000 | 39000 | -1000 |
| 7 | 41000 | 8000 | 4000 | 3000 | 2000 | 9000 | 40000 | -1000 |
| 8 | 42000 | 8000 | 4000 | 3000 | 2000 | 9000 | 41000 | -1000 |
| 9 | 43000 | 8000 | 4000 | 3000 | 2000 | 9000 | 42000 | -1000 |
| 10 | 44000 | 8000 | 4000 | 3000 | 2000 | 9000 | 43000 | -1000 |
| 11 | 45000 | 8000 | 4000 | 3000 | 2000 | 9000 | 44000 | -1000 |
| 12 | 46000 | 8000 | 4000 | 3000 | 2000 | 9000 | 45000 | -1000 |
| 13 | 47000 | 8000 | 4000 | 3000 | 2000 | 9000 | 46000 | -1000 |
| 14 | 48000 | 8000 | 4000 | 3000 | 2000 | 9000 | 47000 | -1000 |
| 15 | 49000 | 8000 | 4000 | 3000 | 2000 | 9000 | 48000 | -1000 |
| 16 | 50000 | 8000 | 4000 | 3000 | 2000 | 9000 | 49000 | -1000 |
| 17 | 51000 | 8000 | 4000 | 3000 | 2000 | 9000 | 50000 | -1000 |
| 18 | 52000 | 8000 | 4000 | 3000 | 2000 | 9000 | 51000 | -1000 |
| 19 | 53000 | 8000 | 4000 | 3000 | 2000 | 9000 | 52000 | -1000 |
| 20 | 54000 | 8000 | 4000 | 3000 | 2000 | 9000 | 53000 | -1000 |
| 21 | 55000 | 8000 | 4000 | 3000 | 2000 | 9000 | 54000 | -1000 |
| 22 | 56000 | 8000 | 4000 | 3000 | 2000 | 9000 | 55000 | -1000 |
| 23 | 57000 | 8000 | 4000 | 3000 | 2000 | 9000 | 56000 | -1000 |
| 24 | 58000 | 8000 | 4000 | 3000 | 2000 | 9000 | 57000 | -1000 |
| 25 | 59000 | 8000 | 4000 | 3000 | 2000 | 9000 | 58000 | -1000 |


### Interpretation

Trials 11 and 13 close at AUD 44,000 and AUD 46,000 respectively. The movement is still a reduction of AUD 1,000. Show the opening correction separately and retain the previous report so that a correction cannot be presented as a new disposal.

## Record B · Another batch flagged

At what level do new flags fully offset exits? Show the first displayed result where exposure grows despite the same exits.

| Trial | Opening | New flags | Reused | Sold | Other exits | Total exits | Closing | Change |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 45000 | 0 | 4000 | 3000 | 2000 | 9000 | 36000 | -9000 |
| 2 | 45000 | 500 | 4000 | 3000 | 2000 | 9000 | 36500 | -8500 |
| 3 | 45000 | 1000 | 4000 | 3000 | 2000 | 9000 | 37000 | -8000 |
| 4 | 45000 | 1500 | 4000 | 3000 | 2000 | 9000 | 37500 | -7500 |
| 5 | 45000 | 2000 | 4000 | 3000 | 2000 | 9000 | 38000 | -7000 |
| 6 | 45000 | 2500 | 4000 | 3000 | 2000 | 9000 | 38500 | -6500 |
| 7 | 45000 | 3000 | 4000 | 3000 | 2000 | 9000 | 39000 | -6000 |
| 8 | 45000 | 3500 | 4000 | 3000 | 2000 | 9000 | 39500 | -5500 |
| 9 | 45000 | 4000 | 4000 | 3000 | 2000 | 9000 | 40000 | -5000 |
| 10 | 45000 | 4500 | 4000 | 3000 | 2000 | 9000 | 40500 | -4500 |
| 11 | 45000 | 5000 | 4000 | 3000 | 2000 | 9000 | 41000 | -4000 |
| 12 | 45000 | 5500 | 4000 | 3000 | 2000 | 9000 | 41500 | -3500 |
| 13 | 45000 | 6000 | 4000 | 3000 | 2000 | 9000 | 42000 | -3000 |
| 14 | 45000 | 6500 | 4000 | 3000 | 2000 | 9000 | 42500 | -2500 |
| 15 | 45000 | 7000 | 4000 | 3000 | 2000 | 9000 | 43000 | -2000 |
| 16 | 45000 | 7500 | 4000 | 3000 | 2000 | 9000 | 43500 | -1500 |
| 17 | 45000 | 8000 | 4000 | 3000 | 2000 | 9000 | 44000 | -1000 |
| 18 | 45000 | 8500 | 4000 | 3000 | 2000 | 9000 | 44500 | -500 |
| 19 | 45000 | 9000 | 4000 | 3000 | 2000 | 9000 | 45000 | 0 |
| 20 | 45000 | 9500 | 4000 | 3000 | 2000 | 9000 | 45500 | 500 |
| 21 | 45000 | 10000 | 4000 | 3000 | 2000 | 9000 | 46000 | 1000 |
| 22 | 45000 | 10500 | 4000 | 3000 | 2000 | 9000 | 46500 | 1500 |
| 23 | 45000 | 11000 | 4000 | 3000 | 2000 | 9000 | 47000 | 2000 |
| 24 | 45000 | 11500 | 4000 | 3000 | 2000 | 9000 | 47500 | 2500 |
| 25 | 45000 | 12000 | 4000 | 3000 | 2000 | 9000 | 48000 | 3000 |


### Interpretation

Combined exits are AUD 9,000. Trial 19 adds AUD 9,000 and returns to the opening AUD 45,000. Trial 20 adds AUD 9,500 and closes at AUD 45,500. Describe both the work completed and the new exposure entering review.

## Exercise · A reuse target

Management wants the closing exposure at or below AUD 40,000. How much verified reuse is needed with the other exits fixed?

| Trial | Opening | New flags | Reused | Sold | Other exits | Total exits | Closing | Change |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 45000 | 8000 | 0 | 3000 | 2000 | 5000 | 48000 | 3000 |
| 2 | 45000 | 8000 | 500 | 3000 | 2000 | 5500 | 47500 | 2500 |
| 3 | 45000 | 8000 | 1000 | 3000 | 2000 | 6000 | 47000 | 2000 |
| 4 | 45000 | 8000 | 1500 | 3000 | 2000 | 6500 | 46500 | 1500 |
| 5 | 45000 | 8000 | 2000 | 3000 | 2000 | 7000 | 46000 | 1000 |
| 6 | 45000 | 8000 | 2500 | 3000 | 2000 | 7500 | 45500 | 500 |
| 7 | 45000 | 8000 | 3000 | 3000 | 2000 | 8000 | 45000 | 0 |
| 8 | 45000 | 8000 | 3500 | 3000 | 2000 | 8500 | 44500 | -500 |
| 9 | 45000 | 8000 | 4000 | 3000 | 2000 | 9000 | 44000 | -1000 |
| 10 | 45000 | 8000 | 4500 | 3000 | 2000 | 9500 | 43500 | -1500 |
| 11 | 45000 | 8000 | 5000 | 3000 | 2000 | 10000 | 43000 | -2000 |
| 12 | 45000 | 8000 | 5500 | 3000 | 2000 | 10500 | 42500 | -2500 |
| 13 | 45000 | 8000 | 6000 | 3000 | 2000 | 11000 | 42000 | -3000 |
| 14 | 45000 | 8000 | 6500 | 3000 | 2000 | 11500 | 41500 | -3500 |
| 15 | 45000 | 8000 | 7000 | 3000 | 2000 | 12000 | 41000 | -4000 |
| 16 | 45000 | 8000 | 7500 | 3000 | 2000 | 12500 | 40500 | -4500 |
| 17 | 45000 | 8000 | 8000 | 3000 | 2000 | 13000 | 40000 | -5000 |
| 18 | 45000 | 8000 | 8500 | 3000 | 2000 | 13500 | 39500 | -5500 |
| 19 | 45000 | 8000 | 9000 | 3000 | 2000 | 14000 | 39000 | -6000 |
| 20 | 45000 | 8000 | 9500 | 3000 | 2000 | 14500 | 38500 | -6500 |
| 21 | 45000 | 8000 | 10000 | 3000 | 2000 | 15000 | 38000 | -7000 |
| 22 | 45000 | 8000 | 10500 | 3000 | 2000 | 15500 | 37500 | -7500 |
| 23 | 45000 | 8000 | 11000 | 3000 | 2000 | 16000 | 37000 | -8000 |
| 24 | 45000 | 8000 | 11500 | 3000 | 2000 | 16500 | 36500 | -8500 |
| 25 | 45000 | 8000 | 12000 | 3000 | 2000 | 17000 | 36000 | -9000 |


### Worked answer

Start with AUD 45,000 and add AUD 8,000. Sales and other exits reduce this to AUD 48,000 before reuse. Trial 17 records AUD 8,000 reuse and closes at AUD 40,000. A promise to consume stock next month cannot be used as evidence of this month’s issue.
