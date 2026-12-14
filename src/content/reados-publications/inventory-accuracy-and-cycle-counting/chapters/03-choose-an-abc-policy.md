---
book: inventory-accuracy-and-cycle-counting
chapterSlug: choose-an-abc-policy
order: 3
title: "Choose an ABC policy"
description: "Rank annual usage value and check how a boundary decision changes the records selected for frequent review."
draft: false
---

The warehouse manages six hundred active item and location records. Counting every one each month would require 7,200 first counts a year. The current team can support fewer than two thousand. Rosa needs a defensible way to decide which records receive more attention.

An ABC policy divides records into groups with different review frequencies. In this example annual usage value supplies a starting order. The final policy also considers repeated errors, supply difficulty and the effect of a missing piece on production. The letters have meaning only when someone has written down the counting commitment behind them.

## Compare a common year

Take the quantity consumed over a specified year and multiply by a consistent unit cost. Exclude transfers between the company’s own locations when measuring business consumption. Otherwise a carton moving through receiving, reserve and picking could appear to have been consumed several times.

The fitting has annual usage of 2,400 pieces. At A$2.50 each the annual usage value is A$6,000. Another item contributes A$4,000. In this small comparison the fitting accounts for sixty percent of A$10,000. The worksheets use only these two lines so you can see exactly when their order changes.

## Set a boundary someone else can reproduce

For the full register, sort from highest annual usage value to lowest. Add each successive value to the running total and divide by the overall value. Decide how to treat the item that crosses a class boundary. Including it in the higher frequency group can change the number of visits materially when a few items dominate the list.

Use a stable secondary key for ties. Keep a separate exception list for low value items that can stop production. A small clip may cost cents and have a long replacement delay. Ask the production planner what would happen if the balance were wrong on the next order.

## Translate items into locations

A single fitting appears on a pick face and a reserve rack. If the policy is assigned by item, map that policy to both count records. Avoid duplicating the annual consumption in the ranking when the same item is held twice.

Rosa ends with sixty records in A, 180 in B and 360 in C after mapping and review. These are assumed outcomes for the larger store. They cannot be inferred from the two item comparison alone. Before adopting those populations, she tests how many visits the promised frequencies will consume.

Review the preceding method in [Value the missing carton](/reados/publications/inventory-accuracy-and-cycle-counting/value-the-missing-carton/).

```figure
type: layers
title: From annual use to review class
caption: Rank annual usage value and check how a boundary decision changes the records selected for frequent review.
- Record | Annual use
- Calculate | Value share
- Check | Review class
```

```figure
type: svg
title: Annual volume
caption: Usage share (%) against usage in the annual volume worksheet. Lines connect simulated observations.
alt: The plotted values range from 42.85710 to 69.23080. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Usage share (%)</text>
<text class="txs" x="3" y="70">72.40</text>
<text class="txs" x="3" y="178">39.69</text>
<text class="txs" x="82" y="193">1200.0</text>
<text class="txs" x="388" y="193">3600.0</text>
<text class="txs" x="172" y="220">Usage</text>
<path class="la" d="M90.00 164.55 L104.58 158.04 L119.17 151.97 L133.75 146.29 L148.33 140.96 L162.92 135.96 L177.50 131.25 L192.08 126.81 L206.67 122.61 L221.25 118.65 L235.83 114.89 L250.42 111.32 L265.00 107.94 L279.58 104.71 L294.17 101.65 L308.75 98.72 L323.33 95.93 L337.92 93.26 L352.50 90.71 L367.08 88.26 L381.67 85.92 L396.25 83.67 L410.83 81.52 L425.42 79.44 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="104.58" cy="158.04" r="3"/>
<circle class="bxa" cx="119.17" cy="151.97" r="3"/>
<circle class="bxa" cx="133.75" cy="146.29" r="3"/>
<circle class="bxa" cx="148.33" cy="140.96" r="3"/>
<circle class="bxa" cx="162.92" cy="135.96" r="3"/>
<circle class="bxa" cx="177.50" cy="131.25" r="3"/>
<circle class="bxa" cx="192.08" cy="126.81" r="3"/>
<circle class="bxa" cx="206.67" cy="122.61" r="3"/>
<circle class="bxa" cx="221.25" cy="118.65" r="3"/>
<circle class="bxa" cx="235.83" cy="114.89" r="3"/>
<circle class="bxa" cx="250.42" cy="111.32" r="3"/>
<circle class="bxa" cx="265.00" cy="107.94" r="3"/>
<circle class="bxa" cx="279.58" cy="104.71" r="3"/>
<circle class="bxa" cx="294.17" cy="101.65" r="3"/>
<circle class="bxa" cx="308.75" cy="98.72" r="3"/>
<circle class="bxa" cx="323.33" cy="95.93" r="3"/>
<circle class="bxa" cx="337.92" cy="93.26" r="3"/>
<circle class="bxa" cx="352.50" cy="90.71" r="3"/>
<circle class="bxa" cx="367.08" cy="88.26" r="3"/>
<circle class="bxa" cx="381.67" cy="85.92" r="3"/>
<circle class="bxa" cx="396.25" cy="83.67" r="3"/>
<circle class="bxa" cx="410.83" cy="81.52" r="3"/>
<circle class="bxa" cx="425.42" cy="79.44" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Record A · Annual volume

At what annual usage do the two lines have equal value? Explain how you would decide which record to count first if only one could be examined today.

| Usage | Units | Unit AUD | Line AUD | Other AUD | Total AUD | Usage % | Other % | Rank |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1200 | 1200 | 2.5 | 3000 | 4000 | 7000 | 42.8571 | 57.1429 | Second |
| 1300 | 1300 | 2.5 | 3250 | 4000 | 7250 | 44.8276 | 55.1724 | Second |
| 1400 | 1400 | 2.5 | 3500 | 4000 | 7500 | 46.6667 | 53.3333 | Second |
| 1500 | 1500 | 2.5 | 3750 | 4000 | 7750 | 48.3871 | 51.6129 | Second |
| 1600 | 1600 | 2.5 | 4000 | 4000 | 8000 | 50 | 50 | Tie |
| 1700 | 1700 | 2.5 | 4250 | 4000 | 8250 | 51.5152 | 48.4848 | First |
| 1800 | 1800 | 2.5 | 4500 | 4000 | 8500 | 52.9412 | 47.0588 | First |
| 1900 | 1900 | 2.5 | 4750 | 4000 | 8750 | 54.2857 | 45.7143 | First |
| 2000 | 2000 | 2.5 | 5000 | 4000 | 9000 | 55.5556 | 44.4444 | First |
| 2100 | 2100 | 2.5 | 5250 | 4000 | 9250 | 56.7568 | 43.2432 | First |
| 2200 | 2200 | 2.5 | 5500 | 4000 | 9500 | 57.8947 | 42.1053 | First |
| 2300 | 2300 | 2.5 | 5750 | 4000 | 9750 | 58.9744 | 41.0256 | First |
| 2400 | 2400 | 2.5 | 6000 | 4000 | 10000 | 60 | 40 | First |
| 2500 | 2500 | 2.5 | 6250 | 4000 | 10250 | 60.9756 | 39.0244 | First |
| 2600 | 2600 | 2.5 | 6500 | 4000 | 10500 | 61.9048 | 38.0952 | First |
| 2700 | 2700 | 2.5 | 6750 | 4000 | 10750 | 62.7907 | 37.2093 | First |
| 2800 | 2800 | 2.5 | 7000 | 4000 | 11000 | 63.6364 | 36.3636 | First |
| 2900 | 2900 | 2.5 | 7250 | 4000 | 11250 | 64.4444 | 35.5556 | First |
| 3000 | 3000 | 2.5 | 7500 | 4000 | 11500 | 65.2174 | 34.7826 | First |
| 3100 | 3100 | 2.5 | 7750 | 4000 | 11750 | 65.9574 | 34.0426 | First |
| 3200 | 3200 | 2.5 | 8000 | 4000 | 12000 | 66.6667 | 33.3333 | First |
| 3300 | 3300 | 2.5 | 8250 | 4000 | 12250 | 67.3469 | 32.6531 | First |
| 3400 | 3400 | 2.5 | 8500 | 4000 | 12500 | 68 | 32 | First |
| 3500 | 3500 | 2.5 | 8750 | 4000 | 12750 | 68.6275 | 31.3725 | First |
| 3600 | 3600 | 2.5 | 9000 | 4000 | 13000 | 69.2308 | 30.7692 | First |


### Interpretation

With the other line fixed at A$4,000 and fittings at A$2.50, equal value occurs at 1,600 pieces. Both contribute fifty percent. Use a declared secondary criterion such as repeat discrepancies or production impact to resolve a tie. A random change in spreadsheet row order should not alter the counting obligation.

## Record B · Changing price

Find the first listed price that gives the fitting a larger annual value than the other line at 2,400 pieces. Check the price immediately below and explain the change in ranking.

| Price | Units | Unit AUD | Line AUD | Other AUD | Total AUD | Usage % | Other % | Rank |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2400 | 1 | 2400 | 4000 | 6400 | 37.5 | 62.5 | Second |
| 1.125 | 2400 | 1.125 | 2700 | 4000 | 6700 | 40.2985 | 59.7015 | Second |
| 1.25 | 2400 | 1.25 | 3000 | 4000 | 7000 | 42.8571 | 57.1429 | Second |
| 1.375 | 2400 | 1.375 | 3300 | 4000 | 7300 | 45.2055 | 54.7945 | Second |
| 1.5 | 2400 | 1.5 | 3600 | 4000 | 7600 | 47.3684 | 52.6316 | Second |
| 1.625 | 2400 | 1.625 | 3900 | 4000 | 7900 | 49.3671 | 50.6329 | Second |
| 1.75 | 2400 | 1.75 | 4200 | 4000 | 8200 | 51.2195 | 48.7805 | First |
| 1.875 | 2400 | 1.875 | 4500 | 4000 | 8500 | 52.9412 | 47.0588 | First |
| 2 | 2400 | 2 | 4800 | 4000 | 8800 | 54.5455 | 45.4545 | First |
| 2.125 | 2400 | 2.125 | 5100 | 4000 | 9100 | 56.044 | 43.956 | First |
| 2.25 | 2400 | 2.25 | 5400 | 4000 | 9400 | 57.4468 | 42.5532 | First |
| 2.375 | 2400 | 2.375 | 5700 | 4000 | 9700 | 58.7629 | 41.2371 | First |
| 2.5 | 2400 | 2.5 | 6000 | 4000 | 10000 | 60 | 40 | First |
| 2.625 | 2400 | 2.625 | 6300 | 4000 | 10300 | 61.165 | 38.835 | First |
| 2.75 | 2400 | 2.75 | 6600 | 4000 | 10600 | 62.2642 | 37.7358 | First |
| 2.875 | 2400 | 2.875 | 6900 | 4000 | 10900 | 63.3028 | 36.6972 | First |
| 3 | 2400 | 3 | 7200 | 4000 | 11200 | 64.2857 | 35.7143 | First |
| 3.125 | 2400 | 3.125 | 7500 | 4000 | 11500 | 65.2174 | 34.7826 | First |
| 3.25 | 2400 | 3.25 | 7800 | 4000 | 11800 | 66.1017 | 33.8983 | First |
| 3.375 | 2400 | 3.375 | 8100 | 4000 | 12100 | 66.9421 | 33.0579 | First |
| 3.5 | 2400 | 3.5 | 8400 | 4000 | 12400 | 67.7419 | 32.2581 | First |
| 3.625 | 2400 | 3.625 | 8700 | 4000 | 12700 | 68.5039 | 31.4961 | First |
| 3.75 | 2400 | 3.75 | 9000 | 4000 | 13000 | 69.2308 | 30.7692 | First |
| 3.875 | 2400 | 3.875 | 9300 | 4000 | 13300 | 69.9248 | 30.0752 | First |
| 4 | 2400 | 4 | 9600 | 4000 | 13600 | 70.5882 | 29.4118 | First |


### Interpretation

At A$1.625 the annual value is A$3,900 and the fitting ranks second. At A$1.75 it rises to A$4,200 and ranks first. The exact crossing is A$4,000 divided by 2,400. The price grid steps over that value. Use full precision for ranking even when the displayed amount is rounded.

## Exercise · Other lines

Use a fitting value of A$6,000 and find where the other line first overtakes it. Does this mean the original fitting has become less important to assembly?

| Others | Units | Unit AUD | Line AUD | Other AUD | Total AUD | Usage % | Other % | Rank |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2000 | 2400 | 2.5 | 6000 | 2000 | 8000 | 75 | 25 | First |
| 2200 | 2400 | 2.5 | 6000 | 2200 | 8200 | 73.1707 | 26.8293 | First |
| 2400 | 2400 | 2.5 | 6000 | 2400 | 8400 | 71.4286 | 28.5714 | First |
| 2600 | 2400 | 2.5 | 6000 | 2600 | 8600 | 69.7674 | 30.2326 | First |
| 2800 | 2400 | 2.5 | 6000 | 2800 | 8800 | 68.1818 | 31.8182 | First |
| 3000 | 2400 | 2.5 | 6000 | 3000 | 9000 | 66.6667 | 33.3333 | First |
| 3200 | 2400 | 2.5 | 6000 | 3200 | 9200 | 65.2174 | 34.7826 | First |
| 3400 | 2400 | 2.5 | 6000 | 3400 | 9400 | 63.8298 | 36.1702 | First |
| 3600 | 2400 | 2.5 | 6000 | 3600 | 9600 | 62.5 | 37.5 | First |
| 3800 | 2400 | 2.5 | 6000 | 3800 | 9800 | 61.2245 | 38.7755 | First |
| 4000 | 2400 | 2.5 | 6000 | 4000 | 10000 | 60 | 40 | First |
| 4200 | 2400 | 2.5 | 6000 | 4200 | 10200 | 58.8235 | 41.1765 | First |
| 4400 | 2400 | 2.5 | 6000 | 4400 | 10400 | 57.6923 | 42.3077 | First |
| 4600 | 2400 | 2.5 | 6000 | 4600 | 10600 | 56.6038 | 43.3962 | First |
| 4800 | 2400 | 2.5 | 6000 | 4800 | 10800 | 55.5556 | 44.4444 | First |
| 5000 | 2400 | 2.5 | 6000 | 5000 | 11000 | 54.5455 | 45.4545 | First |
| 5200 | 2400 | 2.5 | 6000 | 5200 | 11200 | 53.5714 | 46.4286 | First |
| 5400 | 2400 | 2.5 | 6000 | 5400 | 11400 | 52.6316 | 47.3684 | First |
| 5600 | 2400 | 2.5 | 6000 | 5600 | 11600 | 51.7241 | 48.2759 | First |
| 5800 | 2400 | 2.5 | 6000 | 5800 | 11800 | 50.8475 | 49.1525 | First |
| 6000 | 2400 | 2.5 | 6000 | 6000 | 12000 | 50 | 50 | Tie |
| 6200 | 2400 | 2.5 | 6000 | 6200 | 12200 | 49.1803 | 50.8197 | Second |
| 6400 | 2400 | 2.5 | 6000 | 6400 | 12400 | 48.3871 | 51.6129 | Second |
| 6600 | 2400 | 2.5 | 6000 | 6600 | 12600 | 47.619 | 52.381 | Second |
| 6800 | 2400 | 2.5 | 6000 | 6800 | 12800 | 46.875 | 53.125 | Second |


### Worked answer

At A$6,000 for the other line the records tie. At A$6,200 the other line ranks first. The fitting still has the same annual consumption and price. Its share has fallen only because the comparison changed. Keep any production criticality override visible when applying a new value ranking to the counting calendar.
