---
book: excess-and-obsolete-inventory-management
chapterSlug: read-the-ageing-report
order: 1
title: "Read the ageing report"
description: "Rebuild the value over a chosen age threshold and trace the lots that moved across it."
draft: false
---

A manager sees AUD 45,000 highlighted in an ageing report and asks what the business can recover this month. The storekeeper starts by asking a smaller question. Which receipts make up the highlighted amount and what remains from each one?

This is an illustration. All amounts are fictional Australian dollars excluding GST. The exercises support operations planning. They do not set an accounting policy or determine the value to enter in financial statements.

```figure
type: svg
title: Inventory in AUD thousands
caption: Illustrative values in thousands of AUD. Each bar uses the same scale.
alt: All stock 250, Up to 90 days 205, Over 90 days 45.
viewbox: 0 0 500 225
body:
<text class="txs" x="10" y="35">All stock</text>
<path class="la" d="M180 31h235.00"/>
<text class="txs" x="430" y="35">250</text>
<text class="txs" x="10" y="85">Up to 90 days</text>
<path class="la" d="M180 81h192.70"/>
<text class="txs" x="430" y="85">205</text>
<text class="txs" x="10" y="135">Over 90 days</text>
<path class="la" d="M180 131h42.30"/>
<text class="txs" x="430" y="135">45</text>
```

## Rebuild four lots

At the close of the review day, four lots remain. The youngest arrived 15 days earlier and is worth AUD 125,000. The other receipts are 60 days old at AUD 80,000, 120 days old at AUD 30,000 and 210 days old at AUD 15,000. Use remaining quantities valued on a consistent basis. An original invoice for a partly used lot would overstate what is left.

Add all four values to reach AUD 250,000. The review rule selects lots older than 90 days. Add the last two to get AUD 45,000. Divide by the total to get 18 percent. This exceeds the local review limit of 15 percent by three percentage points. A lot exactly 90 days old still belongs in the younger group.

## Check the dates that survived a move

An internal transfer yesterday can make old material appear new if the receiving site uses the transfer date. Trace one unit back through the transfer to the original receipt. If the date was lost during a migration, put the affected balance on an exception list and explain the limitation.

Keep the original receipt age and the date of last consumption in separate fields. A bin can contain an old remainder even when a new batch of the same part moves every week. Selecting an old lot starts an enquiry into that particular stock.

## Read the percentage alongside the amount

The following records use thousands of dollars to keep the figures short. The oldest and next oldest columns refer to the two lots above the cutoff. The youngest and recent columns refer to the other two. The age assignments remain fixed throughout these trials.

Read the first and last row of each sheet before examining the intermediate values. Predict which direction the percentage will move and whether any physical stock would have to leave for that movement to happen. Take the list of specific lots forward even if a large receipt lowers the ratio before the meeting.

Compare four receipt lots against the review age and value threshold. See the [BIZOMAT guide](/tools/inventory-ageing/) for the inputs and use the [calculator](/tools/?tool=inventory-ageing) to check the applicable step.

```figure
type: layers
title: From receipt dates to review trigger
caption: Rebuild the value over a chosen age threshold and trace the lots that moved across it.
- Record | Receipt dates
- Calculate | Older value
- Check | Review trigger
```

```figure
type: svg
title: A growing old lot
caption: Older share (%) against oldest in the a growing old lot worksheet. Lines connect simulated observations.
alt: The plotted values range from 13.86550 to 21.75570. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Older share (%)</text>
<text class="txs" x="3" y="70">22.70</text>
<text class="txs" x="3" y="178">12.92</text>
<text class="txs" x="82" y="193">3.0</text>
<text class="txs" x="388" y="193">27.0</text>
<text class="txs" x="172" y="220">Oldest</text>
<path class="la" d="M90.00 164.55 L104.58 160.57 L119.17 156.62 L133.75 152.71 L148.33 148.83 L162.92 144.98 L177.50 141.17 L192.08 137.38 L206.67 133.63 L221.25 129.90 L235.83 126.21 L250.42 122.54 L265.00 118.91 L279.58 115.30 L294.17 111.73 L308.75 108.18 L323.33 104.66 L337.92 101.16 L352.50 97.69 L367.08 94.25 L381.67 90.84 L396.25 87.46 L410.83 84.10 L425.42 80.76 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="104.58" cy="160.57" r="3"/>
<circle class="bxa" cx="119.17" cy="156.62" r="3"/>
<circle class="bxa" cx="133.75" cy="152.71" r="3"/>
<circle class="bxa" cx="148.33" cy="148.83" r="3"/>
<circle class="bxa" cx="162.92" cy="144.98" r="3"/>
<circle class="bxa" cx="177.50" cy="141.17" r="3"/>
<circle class="bxa" cx="192.08" cy="137.38" r="3"/>
<circle class="bxa" cx="206.67" cy="133.63" r="3"/>
<circle class="bxa" cx="221.25" cy="129.90" r="3"/>
<circle class="bxa" cx="235.83" cy="126.21" r="3"/>
<circle class="bxa" cx="250.42" cy="122.54" r="3"/>
<circle class="bxa" cx="265.00" cy="118.91" r="3"/>
<circle class="bxa" cx="279.58" cy="115.30" r="3"/>
<circle class="bxa" cx="294.17" cy="111.73" r="3"/>
<circle class="bxa" cx="308.75" cy="108.18" r="3"/>
<circle class="bxa" cx="323.33" cy="104.66" r="3"/>
<circle class="bxa" cx="337.92" cy="101.16" r="3"/>
<circle class="bxa" cx="352.50" cy="97.69" r="3"/>
<circle class="bxa" cx="367.08" cy="94.25" r="3"/>
<circle class="bxa" cx="381.67" cy="90.84" r="3"/>
<circle class="bxa" cx="396.25" cy="87.46" r="3"/>
<circle class="bxa" cx="410.83" cy="84.10" r="3"/>
<circle class="bxa" cx="425.42" cy="80.76" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Record A · A growing old lot

At what displayed oldest balance does the proportion first exceed 15 percent? Values in these three records are thousands of Australian dollars.

| Trial | Oldest | Next oldest | Youngest | Recent | Limit % | Total | Older | Older % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 3 | 30 | 125 | 80 | 15 | 238 | 33 | 13.8655 |
| 2 | 4 | 30 | 125 | 80 | 15 | 239 | 34 | 14.2259 |
| 3 | 5 | 30 | 125 | 80 | 15 | 240 | 35 | 14.5833 |
| 4 | 6 | 30 | 125 | 80 | 15 | 241 | 36 | 14.9378 |
| 5 | 7 | 30 | 125 | 80 | 15 | 242 | 37 | 15.2893 |
| 6 | 8 | 30 | 125 | 80 | 15 | 243 | 38 | 15.6379 |
| 7 | 9 | 30 | 125 | 80 | 15 | 244 | 39 | 15.9836 |
| 8 | 10 | 30 | 125 | 80 | 15 | 245 | 40 | 16.3265 |
| 9 | 11 | 30 | 125 | 80 | 15 | 246 | 41 | 16.6667 |
| 10 | 12 | 30 | 125 | 80 | 15 | 247 | 42 | 17.004 |
| 11 | 13 | 30 | 125 | 80 | 15 | 248 | 43 | 17.3387 |
| 12 | 14 | 30 | 125 | 80 | 15 | 249 | 44 | 17.6707 |
| 13 | 15 | 30 | 125 | 80 | 15 | 250 | 45 | 18.0 |
| 14 | 16 | 30 | 125 | 80 | 15 | 251 | 46 | 18.3267 |
| 15 | 17 | 30 | 125 | 80 | 15 | 252 | 47 | 18.6508 |
| 16 | 18 | 30 | 125 | 80 | 15 | 253 | 48 | 18.9723 |
| 17 | 19 | 30 | 125 | 80 | 15 | 254 | 49 | 19.2913 |
| 18 | 20 | 30 | 125 | 80 | 15 | 255 | 50 | 19.6078 |
| 19 | 21 | 30 | 125 | 80 | 15 | 256 | 51 | 19.9219 |
| 20 | 22 | 30 | 125 | 80 | 15 | 257 | 52 | 20.2335 |
| 21 | 23 | 30 | 125 | 80 | 15 | 258 | 53 | 20.5426 |
| 22 | 24 | 30 | 125 | 80 | 15 | 259 | 54 | 20.8494 |
| 23 | 25 | 30 | 125 | 80 | 15 | 260 | 55 | 21.1538 |
| 24 | 26 | 30 | 125 | 80 | 15 | 261 | 56 | 21.4559 |
| 25 | 27 | 30 | 125 | 80 | 15 | 262 | 57 | 21.7557 |


### Interpretation

At six the older lots are 36 out of 241, just below 15 percent. At seven they are 37 out of 242, about 15.29 percent. Trial 5 is the first flag. Check the original receipts before attributing the change to an absence of demand.

## Record B · A smaller delivery

Hold the oldest lot at 15 and find the first next oldest lot that pushes the review share above its limit. Which receipts belong on the list?

| Trial | Oldest | Next oldest | Youngest | Recent | Limit % | Total | Older | Older % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 15 | 10 | 125 | 80 | 15 | 230 | 25 | 10.8696 |
| 2 | 15 | 12 | 125 | 80 | 15 | 232 | 27 | 11.6379 |
| 3 | 15 | 14 | 125 | 80 | 15 | 234 | 29 | 12.3932 |
| 4 | 15 | 16 | 125 | 80 | 15 | 236 | 31 | 13.1356 |
| 5 | 15 | 18 | 125 | 80 | 15 | 238 | 33 | 13.8655 |
| 6 | 15 | 20 | 125 | 80 | 15 | 240 | 35 | 14.5833 |
| 7 | 15 | 22 | 125 | 80 | 15 | 242 | 37 | 15.2893 |
| 8 | 15 | 24 | 125 | 80 | 15 | 244 | 39 | 15.9836 |
| 9 | 15 | 26 | 125 | 80 | 15 | 246 | 41 | 16.6667 |
| 10 | 15 | 28 | 125 | 80 | 15 | 248 | 43 | 17.3387 |
| 11 | 15 | 30 | 125 | 80 | 15 | 250 | 45 | 18.0 |
| 12 | 15 | 32 | 125 | 80 | 15 | 252 | 47 | 18.6508 |
| 13 | 15 | 34 | 125 | 80 | 15 | 254 | 49 | 19.2913 |
| 14 | 15 | 36 | 125 | 80 | 15 | 256 | 51 | 19.9219 |
| 15 | 15 | 38 | 125 | 80 | 15 | 258 | 53 | 20.5426 |
| 16 | 15 | 40 | 125 | 80 | 15 | 260 | 55 | 21.1538 |
| 17 | 15 | 42 | 125 | 80 | 15 | 262 | 57 | 21.7557 |
| 18 | 15 | 44 | 125 | 80 | 15 | 264 | 59 | 22.3485 |
| 19 | 15 | 46 | 125 | 80 | 15 | 266 | 61 | 22.9323 |
| 20 | 15 | 48 | 125 | 80 | 15 | 268 | 63 | 23.5075 |
| 21 | 15 | 50 | 125 | 80 | 15 | 270 | 65 | 24.0741 |
| 22 | 15 | 52 | 125 | 80 | 15 | 272 | 67 | 24.6324 |
| 23 | 15 | 54 | 125 | 80 | 15 | 274 | 69 | 25.1825 |
| 24 | 15 | 56 | 125 | 80 | 15 | 276 | 71 | 25.7246 |
| 25 | 15 | 58 | 125 | 80 | 15 | 278 | 73 | 26.259 |


### Interpretation

Trial 6 puts 20 beside 15 and gives 35 out of 240. Trial 7 gives 37 out of 242 and crosses the limit. Include both older lots in the investigation even though the second lot caused the crossing. Their original receipt dates determine the population.

## Exercise · Fresh receipts change the ratio

Can a delivery to the youngest band make the review percentage acceptable while leaving every old item on the shelf? Find the boundary.

| Trial | Oldest | Next oldest | Youngest | Recent | Limit % | Total | Older | Older % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 15 | 30 | 80 | 80 | 15 | 205 | 45 | 21.9512 |
| 2 | 15 | 30 | 85 | 80 | 15 | 210 | 45 | 21.4286 |
| 3 | 15 | 30 | 90 | 80 | 15 | 215 | 45 | 20.9302 |
| 4 | 15 | 30 | 95 | 80 | 15 | 220 | 45 | 20.4545 |
| 5 | 15 | 30 | 100 | 80 | 15 | 225 | 45 | 20.0 |
| 6 | 15 | 30 | 105 | 80 | 15 | 230 | 45 | 19.5652 |
| 7 | 15 | 30 | 110 | 80 | 15 | 235 | 45 | 19.1489 |
| 8 | 15 | 30 | 115 | 80 | 15 | 240 | 45 | 18.75 |
| 9 | 15 | 30 | 120 | 80 | 15 | 245 | 45 | 18.3673 |
| 10 | 15 | 30 | 125 | 80 | 15 | 250 | 45 | 18.0 |
| 11 | 15 | 30 | 130 | 80 | 15 | 255 | 45 | 17.6471 |
| 12 | 15 | 30 | 135 | 80 | 15 | 260 | 45 | 17.3077 |
| 13 | 15 | 30 | 140 | 80 | 15 | 265 | 45 | 16.9811 |
| 14 | 15 | 30 | 145 | 80 | 15 | 270 | 45 | 16.6667 |
| 15 | 15 | 30 | 150 | 80 | 15 | 275 | 45 | 16.3636 |
| 16 | 15 | 30 | 155 | 80 | 15 | 280 | 45 | 16.0714 |
| 17 | 15 | 30 | 160 | 80 | 15 | 285 | 45 | 15.7895 |
| 18 | 15 | 30 | 165 | 80 | 15 | 290 | 45 | 15.5172 |
| 19 | 15 | 30 | 170 | 80 | 15 | 295 | 45 | 15.2542 |
| 20 | 15 | 30 | 175 | 80 | 15 | 300 | 45 | 15.0 |
| 21 | 15 | 30 | 180 | 80 | 15 | 305 | 45 | 14.7541 |
| 22 | 15 | 30 | 185 | 80 | 15 | 310 | 45 | 14.5161 |
| 23 | 15 | 30 | 190 | 80 | 15 | 315 | 45 | 14.2857 |
| 24 | 15 | 30 | 195 | 80 | 15 | 320 | 45 | 14.0625 |
| 25 | 15 | 30 | 200 | 80 | 15 | 325 | 45 | 13.8462 |


### Worked answer

Trial 20 shows 175 in the youngest band. The older value is still 45 and the total is now 300. The ratio equals 15 percent exactly. A rule that flags only values above the limit now clears the alert. Keep the unresolved older lots on the action list.
