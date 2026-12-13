---
book: inspecting-precision-bores
chapterSlug: give-each-reading-an-address
order: 1
title: "Give each reading an address"
description: "Map depth and direction on a sleeve so another inspector can repeat the same observation."
draft: false
---

Six numbers come back with a sleeve that feels tight in a trial assembly. The smallest is 49.998 mm. Someone has highlighted the average of 50.0095 mm and written “inside”. What was inside, and where did the smallest reading come from?

This is an illustration. The sleeve, observations and limits are fictional. The drawing exercise asks for individual local diameters between 50.000 and 50.020 mm inclusive. Averages have no authority to replace an individual size in this exercise.

```figure
type: svg
title: Three stations on the sleeve
caption: The two end stations sit inside the usable land. Depth increases from left to right.
alt: Section of a sleeve with a central station halfway between the other two.
viewbox: 0 0 500 240
body:
<path class="la" d="M50 52H450V86H50Z M50 151H450V185H50Z"/>
<path class="lf dsh" d="M90 45V193 M250 45V193 M410 45V193"/>
<text class="txs" x="76" y="32">Entry</text>
<text class="txs" x="230" y="32">Middle</text>
<text class="txs" x="394" y="32">Exit</text>
<text class="txs" x="72" y="216">0 mm</text>
<text class="txs" x="228" y="216">30 mm</text>
<text class="txs" x="389" y="216">60 mm</text>
<text class="txs" x="175" y="125">Open bore</text>
```

## Give the inspector a way back

Imagine laying the sleeve on a sheet of paper with the entrance to the left. Mark the first accessible cylindrical section beyond the edge relief. Use that plane as depth zero. The final usable station is sixty millimetres away. Translate these positions to the drawing datum if its origin differs from this inspection origin. Never quietly count a chamfer as part of the cylindrical land.

Looking into the entrance, mark a horizontal diameter A and a vertical diameter B. Carry the witness onto an adjacent surface where it remains visible. A line drawn across a circle has two ends. Rotating a diameter through 180 degrees brings it back to the same line. A single radial observation would reach the opposite side instead.

## Recover the original card

The entrance readings were 50.012 and 50.018. At depth thirty they were 50.006 and 49.998. At sixty they were 50.009 and 50.014. All six values are in millimetres and appear in A then B order. Subtract fifty from each and convert the remainder to micrometres. The six offsets add to 57. Dividing by six produces 9.5 above the reference. That is how the reassuring average arose.

Circle the minus two on line B before doing anything else. It identifies one observation that needs repeating. The original card cannot establish the extent of that restriction or even whether the comparator was correctly referenced. Carry both questions forward.

## Use the maps below

The first sheet fills in a simulated profile between the six original observations. Those extra points are teaching data. They cannot be inferred from the first card alone. Physical and scale depths are millimetres. The other entries are micrometres above fifty millimetres. The quarter turn sheet keeps the machine labels fixed while the sleeve turns.

For a related example of physical station selection see [Locate the measuring planes](/reados/publications/checking-a-machined-taper/locate-the-planes/).

```figure
type: layers
title: From datum end to direction line
caption: Map depth and direction on a sleeve so another inspector can repeat the same observation.
- Locate | Datum end
- Establish | Depth from datum
- Check | Direction line
```

```figure
type: svg
title: Original witness
caption: Line A above 50 mm in µm against physical depth in the original witness worksheet. Lines connect simulated observations.
alt: The plotted values range from 6.00000 to 12.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Line A above 50 mm in µm</text>
<text class="txs" x="3" y="70">12.7200</text>
<text class="txs" x="3" y="178">5.2800</text>
<text class="txs" x="82" y="193">0.000</text>
<text class="txs" x="388" y="193">60.000</text>
<text class="txs" x="172" y="220">Physical depth</text>
<path class="la" d="M90.00 77.45 L104.58 84.71 L119.17 91.97 L133.75 99.23 L148.33 106.48 L162.92 113.74 L177.50 121.00 L192.08 128.26 L206.67 135.52 L221.25 142.77 L235.83 150.03 L250.42 157.29 L265.00 164.55 L279.58 160.92 L294.17 157.29 L308.75 153.66 L323.33 150.03 L337.92 146.40 L352.50 142.77 L367.08 139.15 L381.67 135.52 L396.25 131.89 L410.83 128.26 L425.42 124.63 L440.00 121.00"/>
<circle class="bxa" cx="90.00" cy="77.45" r="3"/>
<circle class="bxa" cx="104.58" cy="84.71" r="3"/>
<circle class="bxa" cx="119.17" cy="91.97" r="3"/>
<circle class="bxa" cx="133.75" cy="99.23" r="3"/>
<circle class="bxa" cx="148.33" cy="106.48" r="3"/>
<circle class="bxa" cx="162.92" cy="113.74" r="3"/>
<circle class="bxa" cx="177.50" cy="121.00" r="3"/>
<circle class="bxa" cx="192.08" cy="128.26" r="3"/>
<circle class="bxa" cx="206.67" cy="135.52" r="3"/>
<circle class="bxa" cx="221.25" cy="142.77" r="3"/>
<circle class="bxa" cx="235.83" cy="150.03" r="3"/>
<circle class="bxa" cx="250.42" cy="157.29" r="3"/>
<circle class="bxa" cx="265.00" cy="164.55" r="3"/>
<circle class="bxa" cx="279.58" cy="160.92" r="3"/>
<circle class="bxa" cx="294.17" cy="157.29" r="3"/>
<circle class="bxa" cx="308.75" cy="153.66" r="3"/>
<circle class="bxa" cx="323.33" cy="150.03" r="3"/>
<circle class="bxa" cx="337.92" cy="146.40" r="3"/>
<circle class="bxa" cx="352.50" cy="142.77" r="3"/>
<circle class="bxa" cx="367.08" cy="139.15" r="3"/>
<circle class="bxa" cx="381.67" cy="135.52" r="3"/>
<circle class="bxa" cx="396.25" cy="131.89" r="3"/>
<circle class="bxa" cx="410.83" cy="128.26" r="3"/>
<circle class="bxa" cx="425.42" cy="124.63" r="3"/>
<circle class="bxa" cx="440.00" cy="121.00" r="3"/>
```

## Record A · Original witness

Which station controls the low side of the sleeve and which direction supplies it?

| Physical depth | Scale depth | Line A | Line B | Low µm | High µm | Spread |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 12 | 18 | 12 | 18 | 6 |
| 2.5 | 2.5 | 11.5 | 16.333333 | 11.5 | 16.333333 | 4.833333 |
| 5 | 5 | 11 | 14.666667 | 11 | 14.666667 | 3.666667 |
| 7.5 | 7.5 | 10.5 | 13 | 10.5 | 13 | 2.5 |
| 10 | 10 | 10 | 11.333333 | 10 | 11.333333 | 1.333333 |
| 12.5 | 12.5 | 9.5 | 9.666667 | 9.5 | 9.666667 | 0.166667 |
| 15 | 15 | 9 | 8 | 8 | 9 | 1 |
| 17.5 | 17.5 | 8.5 | 6.333333 | 6.333333 | 8.5 | 2.166667 |
| 20 | 20 | 8 | 4.666667 | 4.666667 | 8 | 3.333333 |
| 22.5 | 22.5 | 7.5 | 3 | 3 | 7.5 | 4.5 |
| 25 | 25 | 7 | 1.333333 | 1.333333 | 7 | 5.666667 |
| 27.5 | 27.5 | 6.5 | -0.333333 | -0.333333 | 6.5 | 6.833333 |
| 30 | 30 | 6 | -2 | -2 | 6 | 8 |
| 32.5 | 32.5 | 6.25 | -0.666667 | -0.666667 | 6.25 | 6.916667 |
| 35 | 35 | 6.5 | 0.666667 | 0.666667 | 6.5 | 5.833333 |
| 37.5 | 37.5 | 6.75 | 2 | 2 | 6.75 | 4.75 |
| 40 | 40 | 7 | 3.333333 | 3.333333 | 7 | 3.666667 |
| 42.5 | 42.5 | 7.25 | 4.666667 | 4.666667 | 7.25 | 2.583333 |
| 45 | 45 | 7.5 | 6 | 6 | 7.5 | 1.5 |
| 47.5 | 47.5 | 7.75 | 7.333333 | 7.333333 | 7.75 | 0.416667 |
| 50 | 50 | 8 | 8.666667 | 8 | 8.666667 | 0.666667 |
| 52.5 | 52.5 | 8.25 | 10 | 8.25 | 10 | 1.75 |
| 55 | 55 | 8.5 | 11.333333 | 8.5 | 11.333333 | 2.833333 |
| 57.5 | 57.5 | 8.75 | 12.666667 | 8.75 | 12.666667 | 3.916667 |
| 60 | 60 | 9 | 14 | 9 | 14 | 5 |


### Interpretation

At depth 30 the second line gives minus two micrometres. The first line reads positive six there. A report that lists only the first direction misses the restriction.

## Record B · End reversal

Find the same section as physical depth 10 after changing ends. Which quantities must survive that change?

| Physical depth | Scale depth | Line A | Line B | Low µm | High µm | Spread |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 60 | 12 | 18 | 12 | 18 | 6 |
| 2.5 | 57.5 | 11.5 | 16.333333 | 11.5 | 16.333333 | 4.833333 |
| 5 | 55 | 11 | 14.666667 | 11 | 14.666667 | 3.666667 |
| 7.5 | 52.5 | 10.5 | 13 | 10.5 | 13 | 2.5 |
| 10 | 50 | 10 | 11.333333 | 10 | 11.333333 | 1.333333 |
| 12.5 | 47.5 | 9.5 | 9.666667 | 9.5 | 9.666667 | 0.166667 |
| 15 | 45 | 9 | 8 | 8 | 9 | 1 |
| 17.5 | 42.5 | 8.5 | 6.333333 | 6.333333 | 8.5 | 2.166667 |
| 20 | 40 | 8 | 4.666667 | 4.666667 | 8 | 3.333333 |
| 22.5 | 37.5 | 7.5 | 3 | 3 | 7.5 | 4.5 |
| 25 | 35 | 7 | 1.333333 | 1.333333 | 7 | 5.666667 |
| 27.5 | 32.5 | 6.5 | -0.333333 | -0.333333 | 6.5 | 6.833333 |
| 30 | 30 | 6 | -2 | -2 | 6 | 8 |
| 32.5 | 27.5 | 6.25 | -0.666667 | -0.666667 | 6.25 | 6.916667 |
| 35 | 25 | 6.5 | 0.666667 | 0.666667 | 6.5 | 5.833333 |
| 37.5 | 22.5 | 6.75 | 2 | 2 | 6.75 | 4.75 |
| 40 | 20 | 7 | 3.333333 | 3.333333 | 7 | 3.666667 |
| 42.5 | 17.5 | 7.25 | 4.666667 | 4.666667 | 7.25 | 2.583333 |
| 45 | 15 | 7.5 | 6 | 6 | 7.5 | 1.5 |
| 47.5 | 12.5 | 7.75 | 7.333333 | 7.333333 | 7.75 | 0.416667 |
| 50 | 10 | 8 | 8.666667 | 8 | 8.666667 | 0.666667 |
| 52.5 | 7.5 | 8.25 | 10 | 8.25 | 10 | 1.75 |
| 55 | 5 | 8.5 | 11.333333 | 8.5 | 11.333333 | 2.833333 |
| 57.5 | 2.5 | 8.75 | 12.666667 | 8.75 | 12.666667 | 3.916667 |
| 60 | 0 | 9 | 14 | 9 | 14 | 5 |


### Interpretation

Look at scale depth 50. The physical section and its two directions have stayed put. The labels on the depth scale have changed. The two offsets and their difference therefore agree with the original witness sheet.

## Record C · Quarter turn

Why can an apparently perfect spread comparison hide a registration mistake?

| Physical depth | Scale depth | Line A | Line B | Low µm | High µm | Spread |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 18 | 12 | 12 | 18 | 6 |
| 2.5 | 2.5 | 16.333333 | 11.5 | 11.5 | 16.333333 | 4.833333 |
| 5 | 5 | 14.666667 | 11 | 11 | 14.666667 | 3.666667 |
| 7.5 | 7.5 | 13 | 10.5 | 10.5 | 13 | 2.5 |
| 10 | 10 | 11.333333 | 10 | 10 | 11.333333 | 1.333333 |
| 12.5 | 12.5 | 9.666667 | 9.5 | 9.5 | 9.666667 | 0.166667 |
| 15 | 15 | 8 | 9 | 8 | 9 | 1 |
| 17.5 | 17.5 | 6.333333 | 8.5 | 6.333333 | 8.5 | 2.166667 |
| 20 | 20 | 4.666667 | 8 | 4.666667 | 8 | 3.333333 |
| 22.5 | 22.5 | 3 | 7.5 | 3 | 7.5 | 4.5 |
| 25 | 25 | 1.333333 | 7 | 1.333333 | 7 | 5.666667 |
| 27.5 | 27.5 | -0.333333 | 6.5 | -0.333333 | 6.5 | 6.833333 |
| 30 | 30 | -2 | 6 | -2 | 6 | 8 |
| 32.5 | 32.5 | -0.666667 | 6.25 | -0.666667 | 6.25 | 6.916667 |
| 35 | 35 | 0.666667 | 6.5 | 0.666667 | 6.5 | 5.833333 |
| 37.5 | 37.5 | 2 | 6.75 | 2 | 6.75 | 4.75 |
| 40 | 40 | 3.333333 | 7 | 3.333333 | 7 | 3.666667 |
| 42.5 | 42.5 | 4.666667 | 7.25 | 4.666667 | 7.25 | 2.583333 |
| 45 | 45 | 6 | 7.5 | 6 | 7.5 | 1.5 |
| 47.5 | 47.5 | 7.333333 | 7.75 | 7.333333 | 7.75 | 0.416667 |
| 50 | 50 | 8.666667 | 8 | 8 | 8.666667 | 0.666667 |
| 52.5 | 52.5 | 10 | 8.25 | 8.25 | 10 | 1.75 |
| 55 | 55 | 11.333333 | 8.5 | 8.5 | 11.333333 | 2.833333 |
| 57.5 | 57.5 | 12.666667 | 8.75 | 8.75 | 12.666667 | 3.916667 |
| 60 | 60 | 14 | 9 | 9 | 14 | 5 |


### Interpretation

A quarter turn exchanges the two machine lines. Subtracting the smaller from the larger loses their order. At depth zero the readings change places between twelve and eighteen while the spread remains six.

## Exercise · Changed support

At physical depth 30 determine whether the support change can be represented by one common correction to both readings.

| Physical depth | Scale depth | Line A | Line B | Low µm | High µm | Spread |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 10 | 20 | 10 | 20 | 10 |
| 2.5 | 2.5 | 9.5 | 18.333333 | 9.5 | 18.333333 | 8.833333 |
| 5 | 5 | 9 | 16.666667 | 9 | 16.666667 | 7.666667 |
| 7.5 | 7.5 | 8.5 | 15 | 8.5 | 15 | 6.5 |
| 10 | 10 | 8 | 13.333333 | 8 | 13.333333 | 5.333333 |
| 12.5 | 12.5 | 7.5 | 11.666667 | 7.5 | 11.666667 | 4.166667 |
| 15 | 15 | 7 | 10 | 7 | 10 | 3 |
| 17.5 | 17.5 | 6.5 | 8.333333 | 6.5 | 8.333333 | 1.833333 |
| 20 | 20 | 6 | 6.666667 | 6 | 6.666667 | 0.666667 |
| 22.5 | 22.5 | 5.5 | 5 | 5 | 5.5 | 0.5 |
| 25 | 25 | 5 | 3.333333 | 3.333333 | 5 | 1.666667 |
| 27.5 | 27.5 | 4.5 | 1.666667 | 1.666667 | 4.5 | 2.833333 |
| 30 | 30 | 4 | 0 | 0 | 4 | 4 |
| 32.5 | 32.5 | 4.25 | 1.333333 | 1.333333 | 4.25 | 2.916667 |
| 35 | 35 | 4.5 | 2.666667 | 2.666667 | 4.5 | 1.833333 |
| 37.5 | 37.5 | 4.75 | 4 | 4 | 4.75 | 0.75 |
| 40 | 40 | 5 | 5.333333 | 5 | 5.333333 | 0.333333 |
| 42.5 | 42.5 | 5.25 | 6.666667 | 5.25 | 6.666667 | 1.416667 |
| 45 | 45 | 5.5 | 8 | 5.5 | 8 | 2.5 |
| 47.5 | 47.5 | 5.75 | 9.333333 | 5.75 | 9.333333 | 3.583333 |
| 50 | 50 | 6 | 10.666667 | 6 | 10.666667 | 4.666667 |
| 52.5 | 52.5 | 6.25 | 12 | 6.25 | 12 | 5.75 |
| 55 | 55 | 6.5 | 13.333333 | 6.5 | 13.333333 | 6.833333 |
| 57.5 | 57.5 | 6.75 | 14.666667 | 6.75 | 14.666667 | 7.916667 |
| 60 | 60 | 7 | 16 | 7 | 16 | 9 |


### Worked answer

The first line drops from six to four and the second rises from minus two to zero. A single additive correction would move both the same way. Preserve the two arrangements as separate observations.
