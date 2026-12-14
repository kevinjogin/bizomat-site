---
book: kanban-and-material-replenishment
chapterSlug: choose-a-container-quantity
order: 3
title: "Choose a container quantity"
description: "Compare standard pack sizes against handling frequency, space and the extra stock created by rounding."
draft: false
---

The supplier can offer a smaller container. A colleague expects the smaller size to release space automatically. Amir writes the protected requirement of 180 clips on a label and asks the team to fill that quantity using only complete containers of 28. Six supply 168. The seventh takes the total to 196.

The current container of thirty supplies exactly 180 with six cards. A smaller quantity per container has increased the quantity authorised in the loop. It has also introduced another container to identify, return and account for.

## Compare the same service requirement

Hold demand, replenishment time and allowance constant while comparing pack options. Divide the protected quantity by the proposed full container quantity and round any partial result upwards. Multiply that integer by the container quantity to obtain the total authorised pieces.

Subtract the protected need to find the excess caused by rounding. The 28 piece option adds sixteen pieces. This amount is already inside the loop total. Recording it as a separate buffer to be added again would raise the requirement unnecessarily.

## Count the work created by each option

At 120 pieces per hour, a container of thirty is opened four times an hour on average. A container of twenty is opened six times. Over eight operating hours that difference represents sixteen additional openings. Check whether each opening produces a separate transaction or whether the collection route handles several signals together.

A fractional opening rate is meaningful across a long observation. For a short shift, record the stock already in the open container and the actual opening sequence. An opening at the very end of the shift may create work for the following team.

## Translate the limit into a real location

The worksheets express a space allowance in pieces to isolate the arithmetic. The actual store may have a fixed number of approved positions. A plan that fits two hundred pieces may require ten positions where only eight exist. Confirm usable positions, the approved container type and how empty containers return through the system.

The nominal loop quantity includes containers away from the bench. Decide which location must accommodate full stock during a delivery overlap and which quantity normally remains in transit. Amir compares the peak observed occupancy with the agreed layout before asking for a change.

In the final exercise the protected need changes while the container stays at thirty. Look for the point where two more pieces of need commit an entire extra container. That threshold is a useful place to test the accuracy of the lead time records.

Review the preceding method in [Size a Kanban loop](/reados/publications/kanban-and-material-replenishment/size-a-kanban-loop/).

```figure
type: layers
title: From pack multiple to loop capacity
caption: Compare standard pack sizes against handling frequency, space and the extra stock created by rounding.
- Record | Pack multiple
- Calculate | Card rounding
- Check | Loop capacity
```

```figure
type: svg
title: Container size
caption: Loop pieces against size in the container size worksheet. Lines connect simulated observations.
alt: The plotted values range from 180.00000 to 232.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Loop pieces</text>
<text class="txs" x="3" y="70">238.24</text>
<text class="txs" x="3" y="178">173.76</text>
<text class="txs" x="82" y="193">10.0</text>
<text class="txs" x="388" y="193">58.0</text>
<text class="txs" x="172" y="220">Size</text>
<path class="la" d="M90.00 164.55 L104.58 164.55 L119.17 161.20 L133.75 144.45 L148.33 164.55 L162.92 164.55 L177.50 134.40 L192.08 144.45 L206.67 161.20 L221.25 137.75 L235.83 164.55 L250.42 144.45 L265.00 124.35 L279.58 164.55 L294.17 147.80 L308.75 131.05 L323.33 114.30 L337.92 97.55 L352.50 157.85 L367.08 144.45 L381.67 131.05 L396.25 117.65 L410.83 104.25 L425.42 90.85 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="104.58" cy="164.55" r="3"/>
<circle class="bxa" cx="119.17" cy="161.20" r="3"/>
<circle class="bxa" cx="133.75" cy="144.45" r="3"/>
<circle class="bxa" cx="148.33" cy="164.55" r="3"/>
<circle class="bxa" cx="162.92" cy="164.55" r="3"/>
<circle class="bxa" cx="177.50" cy="134.40" r="3"/>
<circle class="bxa" cx="192.08" cy="144.45" r="3"/>
<circle class="bxa" cx="206.67" cy="161.20" r="3"/>
<circle class="bxa" cx="221.25" cy="137.75" r="3"/>
<circle class="bxa" cx="235.83" cy="164.55" r="3"/>
<circle class="bxa" cx="250.42" cy="144.45" r="3"/>
<circle class="bxa" cx="265.00" cy="124.35" r="3"/>
<circle class="bxa" cx="279.58" cy="164.55" r="3"/>
<circle class="bxa" cx="294.17" cy="147.80" r="3"/>
<circle class="bxa" cx="308.75" cy="131.05" r="3"/>
<circle class="bxa" cx="323.33" cy="114.30" r="3"/>
<circle class="bxa" cx="337.92" cy="97.55" r="3"/>
<circle class="bxa" cx="352.50" cy="157.85" r="3"/>
<circle class="bxa" cx="367.08" cy="144.45" r="3"/>
<circle class="bxa" cx="381.67" cy="131.05" r="3"/>
<circle class="bxa" cx="396.25" cy="117.65" r="3"/>
<circle class="bxa" cx="410.83" cy="104.25" r="3"/>
<circle class="bxa" cx="425.42" cy="90.85" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Record A · Container size

Compare containers of 28 and thirty pieces. Which choice gives the lower authorised total and how often would the team open containers on average at the illustrated rate?

| Size | Need | Size | Space | Cards | Opens per h | Rounding | Loop pieces | Space left |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 10 | 180 | 10 | 200 | 18 | 12 | 0 | 180 | 20 |
| 12 | 180 | 12 | 200 | 15 | 10 | 0 | 180 | 20 |
| 14 | 180 | 14 | 200 | 13 | 8.5714 | 2 | 182 | 18 |
| 16 | 180 | 16 | 200 | 12 | 7.5 | 12 | 192 | 8 |
| 18 | 180 | 18 | 200 | 10 | 6.6667 | 0 | 180 | 20 |
| 20 | 180 | 20 | 200 | 9 | 6 | 0 | 180 | 20 |
| 22 | 180 | 22 | 200 | 9 | 5.4545 | 18 | 198 | 2 |
| 24 | 180 | 24 | 200 | 8 | 5 | 12 | 192 | 8 |
| 26 | 180 | 26 | 200 | 7 | 4.6154 | 2 | 182 | 18 |
| 28 | 180 | 28 | 200 | 7 | 4.2857 | 16 | 196 | 4 |
| 30 | 180 | 30 | 200 | 6 | 4 | 0 | 180 | 20 |
| 32 | 180 | 32 | 200 | 6 | 3.75 | 12 | 192 | 8 |
| 34 | 180 | 34 | 200 | 6 | 3.5294 | 24 | 204 | -4 |
| 36 | 180 | 36 | 200 | 5 | 3.3333 | 0 | 180 | 20 |
| 38 | 180 | 38 | 200 | 5 | 3.1579 | 10 | 190 | 10 |
| 40 | 180 | 40 | 200 | 5 | 3 | 20 | 200 | 0 |
| 42 | 180 | 42 | 200 | 5 | 2.8571 | 30 | 210 | -10 |
| 44 | 180 | 44 | 200 | 5 | 2.7273 | 40 | 220 | -20 |
| 46 | 180 | 46 | 200 | 4 | 2.6087 | 4 | 184 | 16 |
| 48 | 180 | 48 | 200 | 4 | 2.5 | 12 | 192 | 8 |
| 50 | 180 | 50 | 200 | 4 | 2.4 | 20 | 200 | 0 |
| 52 | 180 | 52 | 200 | 4 | 2.3077 | 28 | 208 | -8 |
| 54 | 180 | 54 | 200 | 4 | 2.2222 | 36 | 216 | -16 |
| 56 | 180 | 56 | 200 | 4 | 2.1429 | 44 | 224 | -24 |
| 58 | 180 | 58 | 200 | 4 | 2.069 | 52 | 232 | -32 |


### Interpretation

Seven containers of 28 authorise 196 pieces and require about 4.29 openings each hour. Six containers of thirty authorise 180 pieces and average four openings. The larger container reduces both totals here because it divides the required quantity exactly. Check actual pack availability and the approved location before choosing it.

## Record B · Space constraint

Find the first space allowance that accommodates six containers of thirty. At a space allowance of 170, what protected lead time would fit if only five full containers can be kept?

| Space | Need | Size | Space | Cards | Opens per h | Rounding | Loop pieces | Space left |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 160 | 180 | 30 | 160 | 6 | 4 | 0 | 180 | -20 |
| 165 | 180 | 30 | 165 | 6 | 4 | 0 | 180 | -15 |
| 170 | 180 | 30 | 170 | 6 | 4 | 0 | 180 | -10 |
| 175 | 180 | 30 | 175 | 6 | 4 | 0 | 180 | -5 |
| 180 | 180 | 30 | 180 | 6 | 4 | 0 | 180 | 0 |
| 185 | 180 | 30 | 185 | 6 | 4 | 0 | 180 | 5 |
| 190 | 180 | 30 | 190 | 6 | 4 | 0 | 180 | 10 |
| 195 | 180 | 30 | 195 | 6 | 4 | 0 | 180 | 15 |
| 200 | 180 | 30 | 200 | 6 | 4 | 0 | 180 | 20 |
| 205 | 180 | 30 | 205 | 6 | 4 | 0 | 180 | 25 |
| 210 | 180 | 30 | 210 | 6 | 4 | 0 | 180 | 30 |
| 215 | 180 | 30 | 215 | 6 | 4 | 0 | 180 | 35 |
| 220 | 180 | 30 | 220 | 6 | 4 | 0 | 180 | 40 |
| 225 | 180 | 30 | 225 | 6 | 4 | 0 | 180 | 45 |
| 230 | 180 | 30 | 230 | 6 | 4 | 0 | 180 | 50 |
| 235 | 180 | 30 | 235 | 6 | 4 | 0 | 180 | 55 |
| 240 | 180 | 30 | 240 | 6 | 4 | 0 | 180 | 60 |
| 245 | 180 | 30 | 245 | 6 | 4 | 0 | 180 | 65 |
| 250 | 180 | 30 | 250 | 6 | 4 | 0 | 180 | 70 |
| 255 | 180 | 30 | 255 | 6 | 4 | 0 | 180 | 75 |
| 260 | 180 | 30 | 260 | 6 | 4 | 0 | 180 | 80 |
| 265 | 180 | 30 | 265 | 6 | 4 | 0 | 180 | 85 |
| 270 | 180 | 30 | 270 | 6 | 4 | 0 | 180 | 90 |
| 275 | 180 | 30 | 275 | 6 | 4 | 0 | 180 | 95 |
| 280 | 180 | 30 | 280 | 6 | 4 | 0 | 180 | 100 |


### Interpretation

The first sufficient allowance is 180 pieces. At 170 only five whole containers fit and they provide 150 pieces. With two pieces consumed per minute and a twenty percent allowance, the corresponding lead limit is 62.5 minutes. Ten spare piece positions cannot accommodate another full container under this rule.

## Exercise · Protected quantity

Find the first listed protected quantity that exceeds a space limit of two hundred after rounding to thirty piece containers. Could an alternative standard quantity of twenty pieces cover that row?

| Need | Need | Size | Space | Cards | Opens per h | Rounding | Loop pieces | Space left |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 156 | 156 | 30 | 200 | 6 | 4 | 24 | 180 | 20 |
| 158 | 158 | 30 | 200 | 6 | 4 | 22 | 180 | 20 |
| 160 | 160 | 30 | 200 | 6 | 4 | 20 | 180 | 20 |
| 162 | 162 | 30 | 200 | 6 | 4 | 18 | 180 | 20 |
| 164 | 164 | 30 | 200 | 6 | 4 | 16 | 180 | 20 |
| 166 | 166 | 30 | 200 | 6 | 4 | 14 | 180 | 20 |
| 168 | 168 | 30 | 200 | 6 | 4 | 12 | 180 | 20 |
| 170 | 170 | 30 | 200 | 6 | 4 | 10 | 180 | 20 |
| 172 | 172 | 30 | 200 | 6 | 4 | 8 | 180 | 20 |
| 174 | 174 | 30 | 200 | 6 | 4 | 6 | 180 | 20 |
| 176 | 176 | 30 | 200 | 6 | 4 | 4 | 180 | 20 |
| 178 | 178 | 30 | 200 | 6 | 4 | 2 | 180 | 20 |
| 180 | 180 | 30 | 200 | 6 | 4 | 0 | 180 | 20 |
| 182 | 182 | 30 | 200 | 7 | 4 | 28 | 210 | -10 |
| 184 | 184 | 30 | 200 | 7 | 4 | 26 | 210 | -10 |
| 186 | 186 | 30 | 200 | 7 | 4 | 24 | 210 | -10 |
| 188 | 188 | 30 | 200 | 7 | 4 | 22 | 210 | -10 |
| 190 | 190 | 30 | 200 | 7 | 4 | 20 | 210 | -10 |
| 192 | 192 | 30 | 200 | 7 | 4 | 18 | 210 | -10 |
| 194 | 194 | 30 | 200 | 7 | 4 | 16 | 210 | -10 |
| 196 | 196 | 30 | 200 | 7 | 4 | 14 | 210 | -10 |
| 198 | 198 | 30 | 200 | 7 | 4 | 12 | 210 | -10 |
| 200 | 200 | 30 | 200 | 7 | 4 | 10 | 210 | -10 |
| 202 | 202 | 30 | 200 | 7 | 4 | 8 | 210 | -10 |
| 204 | 204 | 30 | 200 | 7 | 4 | 6 | 210 | -10 |


### Worked answer

At 180 the loop still fits six containers. At 182 it requires seven of thirty, authorising 210 and exceeding space by ten. Ten containers of twenty would authorise two hundred and fit the piece limit. Confirm there is room for ten physical containers and that the increased opening frequency can be handled.
