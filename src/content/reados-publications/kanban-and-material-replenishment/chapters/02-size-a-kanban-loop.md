---
book: kanban-and-material-replenishment
chapterSlug: size-a-kanban-loop
order: 2
title: "Size a Kanban loop"
description: "Turn measured demand and replenishment time into a whole number of cards under an explicit signal rule."
draft: false
---

Amir follows a replenishment signal for one complete journey. The person at the bench opens a container and sends the signal immediately. A replacement becomes usable 75 minutes later. Travel accounts for a small part of the interval. Most of the time passes before the store receives the instruction and while the container waits for the next delivery round.

The team uses one Kanban card for each authorised container in circulation. The card identifies the part, quantity, source and destination. An electronic record can serve the same purpose provided the team can tell which request is open and which container satisfies it.

```figure
type: svg
title: Stock to cover the loop
caption: Illustrative piece counts. Each bar uses the same scale.
alt: Protected 180, Expected use 150, Allowance 30.
viewbox: 0 0 500 225
body:
<text class="txs" x="10" y="35">Protected</text>
<path class="la" d="M180 31h235.00"/>
<text class="txs" x="430" y="35">180</text>
<text class="txs" x="10" y="85">Expected use</text>
<path class="la" d="M180 81h195.83"/>
<text class="txs" x="430" y="85">150</text>
<text class="txs" x="10" y="135">Allowance</text>
<path class="la" d="M180 131h39.17"/>
<text class="txs" x="430" y="135">30</text>
```

## Identify the stock still available

The calculation here assumes the signal leaves as a full container is opened. Its contents are still available for consumption. In a different system the signal may leave only when the container is empty. The empty container then contributes nothing while the store refills it. Check the convention before transferring a card count between lines.

At two pieces a minute the bench consumes 150 pieces during 75 minutes. Amir tests an allowance of twenty percent of that expected demand. Thirty extra pieces bring the requirement to 180. This allowance is a trial assumption. It does not establish a particular probability of avoiding shortages.

## Count whole containers

Divide 180 pieces by thirty pieces per container. The result is six circulating cards. Five currently authorise 150 pieces, enough for the average observed interval with no allowance. A sixth authorises another thirty. Before changing the loop, reconcile the cards already on the bench, at the store and travelling with replenishment work.

A card in transit represents an existing commitment. Issuing a replacement because the card is absent from the bench can create two instructions for one withdrawal. Give lost cards a controlled replacement process and retire the old identifier when required.

## Challenge the observation

Repeat the clock measurement across shifts. Include the time between the withdrawal and the next signal collection. A measurement beginning when the store opens a request may omit the longest wait. Check whether the sampled lead already includes the delay the allowance is intended to cover.

The sheets change one input at a time. Extra cards are measured against the five currently authorised. A zero shortfall means the calculated requirement fits the current count. Verify the actual availability of full containers before concluding that the bench is protected.

Size the circulating cards for a signal issued when the container opens. See the [BIZOMAT guide](/tools/kanban-cards/) for the inputs and use the [calculator](/tools/?tool=kanban-cards) to check the applicable step.

Review the preceding method in [Trace a withdrawal signal](/reados/publications/kanban-and-material-replenishment/trace-a-withdrawal-signal/).

```figure
type: layers
title: From signal time to card count
caption: Turn measured demand and replenishment time into a whole number of cards under an explicit signal rule.
- Record | Signal time
- Calculate | Protected demand
- Check | Card count
```

```figure
type: svg
title: Lead time
caption: Required cards against lead in the lead time worksheet. Lines connect simulated observations.
alt: The plotted values range from 4.00000 to 10.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Required cards</text>
<text class="txs" x="3" y="70">10.72</text>
<text class="txs" x="3" y="178">3.28</text>
<text class="txs" x="82" y="193">45.0</text>
<text class="txs" x="388" y="193">117.0</text>
<text class="txs" x="172" y="220">Lead</text>
<path class="la" d="M90.00 164.55 L104.58 164.55 L119.17 150.03 L133.75 150.03 L148.33 150.03 L162.92 150.03 L177.50 135.52 L192.08 135.52 L206.67 135.52 L221.25 135.52 L235.83 135.52 L250.42 121.00 L265.00 121.00 L279.58 121.00 L294.17 121.00 L308.75 106.48 L323.33 106.48 L337.92 106.48 L352.50 106.48 L367.08 91.97 L381.67 91.97 L396.25 91.97 L410.83 91.97 L425.42 77.45 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="104.58" cy="164.55" r="3"/>
<circle class="bxa" cx="119.17" cy="150.03" r="3"/>
<circle class="bxa" cx="133.75" cy="150.03" r="3"/>
<circle class="bxa" cx="148.33" cy="150.03" r="3"/>
<circle class="bxa" cx="162.92" cy="150.03" r="3"/>
<circle class="bxa" cx="177.50" cy="135.52" r="3"/>
<circle class="bxa" cx="192.08" cy="135.52" r="3"/>
<circle class="bxa" cx="206.67" cy="135.52" r="3"/>
<circle class="bxa" cx="221.25" cy="135.52" r="3"/>
<circle class="bxa" cx="235.83" cy="135.52" r="3"/>
<circle class="bxa" cx="250.42" cy="121.00" r="3"/>
<circle class="bxa" cx="265.00" cy="121.00" r="3"/>
<circle class="bxa" cx="279.58" cy="121.00" r="3"/>
<circle class="bxa" cx="294.17" cy="121.00" r="3"/>
<circle class="bxa" cx="308.75" cy="106.48" r="3"/>
<circle class="bxa" cx="323.33" cy="106.48" r="3"/>
<circle class="bxa" cx="337.92" cy="106.48" r="3"/>
<circle class="bxa" cx="352.50" cy="106.48" r="3"/>
<circle class="bxa" cx="367.08" cy="91.97" r="3"/>
<circle class="bxa" cx="381.67" cy="91.97" r="3"/>
<circle class="bxa" cx="396.25" cy="91.97" r="3"/>
<circle class="bxa" cx="410.83" cy="91.97" r="3"/>
<circle class="bxa" cx="425.42" cy="77.45" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Record A · Lead time

Locate the 75 minute case and the next row. How can three additional minutes require another whole card? Find the maximum lead time supported by the five cards currently in use under the stated allowance.

| Lead | Rate | Lead | Buffer % | Use | Protected | Cards | Pieces | Extra cards |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 45 | 120 | 45 | 20 | 90 | 108 | 4 | 120 | 0 |
| 48 | 120 | 48 | 20 | 96 | 115.2 | 4 | 120 | 0 |
| 51 | 120 | 51 | 20 | 102 | 122.4 | 5 | 150 | 0 |
| 54 | 120 | 54 | 20 | 108 | 129.6 | 5 | 150 | 0 |
| 57 | 120 | 57 | 20 | 114 | 136.8 | 5 | 150 | 0 |
| 60 | 120 | 60 | 20 | 120 | 144 | 5 | 150 | 0 |
| 63 | 120 | 63 | 20 | 126 | 151.2 | 6 | 180 | 1 |
| 66 | 120 | 66 | 20 | 132 | 158.4 | 6 | 180 | 1 |
| 69 | 120 | 69 | 20 | 138 | 165.6 | 6 | 180 | 1 |
| 72 | 120 | 72 | 20 | 144 | 172.8 | 6 | 180 | 1 |
| 75 | 120 | 75 | 20 | 150 | 180 | 6 | 180 | 1 |
| 78 | 120 | 78 | 20 | 156 | 187.2 | 7 | 210 | 2 |
| 81 | 120 | 81 | 20 | 162 | 194.4 | 7 | 210 | 2 |
| 84 | 120 | 84 | 20 | 168 | 201.6 | 7 | 210 | 2 |
| 87 | 120 | 87 | 20 | 174 | 208.8 | 7 | 210 | 2 |
| 90 | 120 | 90 | 20 | 180 | 216 | 8 | 240 | 3 |
| 93 | 120 | 93 | 20 | 186 | 223.2 | 8 | 240 | 3 |
| 96 | 120 | 96 | 20 | 192 | 230.4 | 8 | 240 | 3 |
| 99 | 120 | 99 | 20 | 198 | 237.6 | 8 | 240 | 3 |
| 102 | 120 | 102 | 20 | 204 | 244.8 | 9 | 270 | 4 |
| 105 | 120 | 105 | 20 | 210 | 252 | 9 | 270 | 4 |
| 108 | 120 | 108 | 20 | 216 | 259.2 | 9 | 270 | 4 |
| 111 | 120 | 111 | 20 | 222 | 266.4 | 9 | 270 | 4 |
| 114 | 120 | 114 | 20 | 228 | 273.6 | 10 | 300 | 5 |
| 117 | 120 | 117 | 20 | 234 | 280.8 | 10 | 300 | 5 |


### Interpretation

At 75 minutes protected use is exactly 180 pieces. At 78 it is 187.2 and a seventh container is required. Five cards authorise 150 pieces. Divide 150 by the protected rate of 2.4 pieces per minute for 62.5 minutes. The longest listed duration inside that limit is sixty minutes.

## Record B · Allowance

With 75 minutes of lead time, determine the largest allowance that fits six cards. How many cards are needed at the next listed allowance and how much rounding stock does it create?

| Buffer % | Rate | Lead | Buffer % | Use | Protected | Cards | Pieces | Extra cards |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 120 | 75 | 0 | 150 | 150 | 5 | 150 | 0 |
| 2 | 120 | 75 | 2 | 150 | 153 | 6 | 180 | 1 |
| 4 | 120 | 75 | 4 | 150 | 156 | 6 | 180 | 1 |
| 6 | 120 | 75 | 6 | 150 | 159 | 6 | 180 | 1 |
| 8 | 120 | 75 | 8 | 150 | 162 | 6 | 180 | 1 |
| 10 | 120 | 75 | 10 | 150 | 165 | 6 | 180 | 1 |
| 12 | 120 | 75 | 12 | 150 | 168 | 6 | 180 | 1 |
| 14 | 120 | 75 | 14 | 150 | 171 | 6 | 180 | 1 |
| 16 | 120 | 75 | 16 | 150 | 174 | 6 | 180 | 1 |
| 18 | 120 | 75 | 18 | 150 | 177 | 6 | 180 | 1 |
| 20 | 120 | 75 | 20 | 150 | 180 | 6 | 180 | 1 |
| 22 | 120 | 75 | 22 | 150 | 183 | 7 | 210 | 2 |
| 24 | 120 | 75 | 24 | 150 | 186 | 7 | 210 | 2 |
| 26 | 120 | 75 | 26 | 150 | 189 | 7 | 210 | 2 |
| 28 | 120 | 75 | 28 | 150 | 192 | 7 | 210 | 2 |
| 30 | 120 | 75 | 30 | 150 | 195 | 7 | 210 | 2 |
| 32 | 120 | 75 | 32 | 150 | 198 | 7 | 210 | 2 |
| 34 | 120 | 75 | 34 | 150 | 201 | 7 | 210 | 2 |
| 36 | 120 | 75 | 36 | 150 | 204 | 7 | 210 | 2 |
| 38 | 120 | 75 | 38 | 150 | 207 | 7 | 210 | 2 |
| 40 | 120 | 75 | 40 | 150 | 210 | 7 | 210 | 2 |
| 42 | 120 | 75 | 42 | 150 | 213 | 8 | 240 | 3 |
| 44 | 120 | 75 | 44 | 150 | 216 | 8 | 240 | 3 |
| 46 | 120 | 75 | 46 | 150 | 219 | 8 | 240 | 3 |
| 48 | 120 | 75 | 48 | 150 | 222 | 8 | 240 | 3 |


### Interpretation

Six cards authorise 180 pieces against 150 expected, leaving thirty for an allowance of twenty percent. At 22 percent protected need becomes 183. Seven cards authorise 210, leaving 27 pieces above the protected requirement. The rounding quantity belongs to the container choice and should not be added to the percentage again.

## Exercise · Hourly rate

The line increases consumption to 145 pieces an hour. Determine the card requirement and the change from the existing five. Would shortening the loop to sixty minutes allow six cards at that rate?

| Per hour | Rate | Lead | Buffer % | Use | Protected | Cards | Pieces | Extra cards |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 60 | 60 | 75 | 20 | 75 | 90 | 3 | 90 | 0 |
| 65 | 65 | 75 | 20 | 81.25 | 97.5 | 4 | 120 | 0 |
| 70 | 70 | 75 | 20 | 87.5 | 105 | 4 | 120 | 0 |
| 75 | 75 | 75 | 20 | 93.75 | 112.5 | 4 | 120 | 0 |
| 80 | 80 | 75 | 20 | 100 | 120 | 4 | 120 | 0 |
| 85 | 85 | 75 | 20 | 106.25 | 127.5 | 5 | 150 | 0 |
| 90 | 90 | 75 | 20 | 112.5 | 135 | 5 | 150 | 0 |
| 95 | 95 | 75 | 20 | 118.75 | 142.5 | 5 | 150 | 0 |
| 100 | 100 | 75 | 20 | 125 | 150 | 5 | 150 | 0 |
| 105 | 105 | 75 | 20 | 131.25 | 157.5 | 6 | 180 | 1 |
| 110 | 110 | 75 | 20 | 137.5 | 165 | 6 | 180 | 1 |
| 115 | 115 | 75 | 20 | 143.75 | 172.5 | 6 | 180 | 1 |
| 120 | 120 | 75 | 20 | 150 | 180 | 6 | 180 | 1 |
| 125 | 125 | 75 | 20 | 156.25 | 187.5 | 7 | 210 | 2 |
| 130 | 130 | 75 | 20 | 162.5 | 195 | 7 | 210 | 2 |
| 135 | 135 | 75 | 20 | 168.75 | 202.5 | 7 | 210 | 2 |
| 140 | 140 | 75 | 20 | 175 | 210 | 7 | 210 | 2 |
| 145 | 145 | 75 | 20 | 181.25 | 217.5 | 8 | 240 | 3 |
| 150 | 150 | 75 | 20 | 187.5 | 225 | 8 | 240 | 3 |
| 155 | 155 | 75 | 20 | 193.75 | 232.5 | 8 | 240 | 3 |
| 160 | 160 | 75 | 20 | 200 | 240 | 8 | 240 | 3 |
| 165 | 165 | 75 | 20 | 206.25 | 247.5 | 9 | 270 | 4 |
| 170 | 170 | 75 | 20 | 212.5 | 255 | 9 | 270 | 4 |
| 175 | 175 | 75 | 20 | 218.75 | 262.5 | 9 | 270 | 4 |
| 180 | 180 | 75 | 20 | 225 | 270 | 9 | 270 | 4 |


### Worked answer

Over 75 minutes the line uses 181.25 pieces and protected demand is 217.5. Eight containers of thirty are needed, three above the current five. At sixty minutes the protected requirement is 174. Six containers would cover it if the shorter complete loop is demonstrated under the new demand.
