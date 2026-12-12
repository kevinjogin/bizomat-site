---
book: inspecting-a-dovetail-slide
chapterSlug: select-the-rods
order: 3
title: "Select rods that reach the flanks"
description: "Compare contact height with the usable straight flank and identify interference from edge breaks or root relief."
draft: false
---

The largest rods in the drawer give a convenient, easily read outside span. On the replacement slide they also ride at the end of the working flank. A repeatable reading on the edge is still the wrong observation. The first decision about a rod pair concerns its contacts. Convenience comes after that.

This is an illustration. The Linden slide has a nominal flank height of six millimetres. At sixty degrees the model contact height for an 8 mm rod is exactly six millimetres. In the training procedure equality at the edge is unresolved. A 5 mm rod contacts at 3.750 mm and a 3 mm rod at 2.250 mm. Both may fit the nominal height, but either could still meet a relief, local defect or restricted straight land.

## Identify the usable band

Draw a line representing the straight flank and shade the lower and upper portions excluded from contact. The actual straight land may begin well above the nominal seating face and finish below the nominal tip because of a root relief and a top break. Write the limiting heights from the same seating reference used in the tangent calculation. A distance measured along the sloping flank is not a vertical height until it is projected.

For an open usable interval the predicted contact must be above its lower end and below its upper end. Compute both margins. A sign error that takes an absolute value can turn an interference into apparent clearance. Retain the signed values even when the procedure calls the rod unsuitable. Those signs help decide whether a smaller or larger rod would move the contact in the desired direction.

## Choose two sizes for different information

Two suitable rod sizes touch at different heights. Their span difference can reveal whether one ideal straight angle describes the observations. Two nearly identical rod diameters provide little leverage because the fitted multiplier divides span difference by diameter difference. A small reading uncertainty can then dominate the result. A wide diameter separation improves leverage only if both sets retain valid contacts on the intended faces.

A sensible selection therefore balances three things. Confirm that each rod seats on a verified straight region, that the measuring instrument reaches the intended outer or inner surfaces and that the diameter separation supports the diagnostic comparison. Record a rejected candidate and its reason when this helps the next shift avoid the same mistaken setup. Real rod condition and actual diameters matter even if a nominal geometry sketch is perfect.

An angle uncertainty also moves the tangent height. Where the predicted point sits close to a boundary, the edge location and contact width may be more important than the last displayed digit. The numerical screen below tests an ideal point against known limits. Describe its assumptions when selecting a physical setup. Passing this screen alone never shows that both rods on a particular workpiece achieved the intended contact.

Review the preceding method in [Sketch the rod contacts](/reados/publications/inspecting-a-dovetail-slide/sketch-the-contacts/).

```figure
type: layers
title: Contact on the straight land
caption: Compare contact height with the usable straight flank and identify interference from edge breaks or root relief.
- Lower exclusion | Clear the relief near the working corner
- Usable band | Seat the rod on uninterrupted straight flank
- Upper exclusion | Keep contact below the edge break
```

```figure
type: svg
title: An upper edge break
caption: Upper margin mm against rod diameter mm in the an upper edge break worksheet. Lines connect simulated observations.
alt: The plotted values range from 2.18564 to 23.22243. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Upper margin mm</text>
<text class="txs" x="12" y="73">25.7468</text>
<text class="txs" x="12" y="178">-0.3388</text>
<text class="txs" x="82" y="193">0.80</text>
<text class="txs" x="419" y="193">8.50</text>
<text class="txs" x="172" y="220">Rod diameter mm</text>
<path class="la" d="M90.00 164.55 L115.00 158.33 L140.00 152.11 L165.00 145.88 L190.00 139.66 L215.00 133.44 L240.00 127.22 L265.00 121.00 L290.00 114.78 L315.00 108.56 L340.00 102.34 L365.00 96.12 L390.00 89.89 L415.00 83.67 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="115.00" cy="158.33" r="3"/>
<circle class="bxa" cx="140.00" cy="152.11" r="3"/>
<circle class="bxa" cx="165.00" cy="145.88" r="3"/>
<circle class="bxa" cx="190.00" cy="139.66" r="3"/>
<circle class="bxa" cx="215.00" cy="133.44" r="3"/>
<circle class="bxa" cx="240.00" cy="127.22" r="3"/>
<circle class="bxa" cx="265.00" cy="121.00" r="3"/>
<circle class="bxa" cx="290.00" cy="114.78" r="3"/>
<circle class="bxa" cx="315.00" cy="108.56" r="3"/>
<circle class="bxa" cx="340.00" cy="102.34" r="3"/>
<circle class="bxa" cx="365.00" cy="96.12" r="3"/>
<circle class="bxa" cx="390.00" cy="89.89" r="3"/>
<circle class="bxa" cx="415.00" cy="83.67" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Make the selection reversible

Consider a local straight band from heights 2.000 to 4.200 mm in a sixty-degree corner. Invert the contact-height relationship by dividing both bounds by 0.75. The continuous permitted rod interval is greater than 2.6667 and less than 5.6000 mm before additional margins. Compare that interval against the discrete inventory. A rod exactly 5.6000 mm reaches the upper boundary and is withheld under the exercise rule.

The inverse check is particularly useful if a proposed rod is too large at the tip and a replacement is chosen by eye. Reducing diameter can cure a top interference while creating a lower-relief interference. Test the replacement against both bounds. Keep the certificate diameter and the measured band coordinates with the result.


## Record A · A clean straight flank

The usable straight flank is open between heights 0.000 and 6.000 mm above the rod seating face. At either exact boundary the contact is unresolved and the set is withheld. Evaluate the rod sizes in the comparison drawer against both edges of this band. Calculate the over-rod correction separately. A plausible micrometer span does not show whether either rod touches relief, a burr or the truncated end of the flank.

| Rod diameter mm | Contact height mm | Above lower edge mm | Below upper edge mm | Span correction mm | Screen |
| --- | --- | --- | --- | --- | --- |
| 0.800 | 0.60000 | 0.60000 | 5.40000 | 2.18564 | Inside straight land |
| 1.350 | 1.01250 | 1.01250 | 4.98750 | 3.68827 | Inside straight land |
| 1.900 | 1.42500 | 1.42500 | 4.57500 | 5.19090 | Inside straight land |
| 2.450 | 1.83750 | 1.83750 | 4.16250 | 6.69352 | Inside straight land |
| 3.000 | 2.25000 | 2.25000 | 3.75000 | 8.19615 | Inside straight land |
| 3.550 | 2.66250 | 2.66250 | 3.33750 | 9.69878 | Inside straight land |
| 4.100 | 3.07500 | 3.07500 | 2.92500 | 11.20141 | Inside straight land |
| 4.650 | 3.48750 | 3.48750 | 2.51250 | 12.70404 | Inside straight land |
| 5.200 | 3.90000 | 3.90000 | 2.10000 | 14.20666 | Inside straight land |
| 5.750 | 4.31250 | 4.31250 | 1.68750 | 15.70929 | Inside straight land |
| 6.300 | 4.72500 | 4.72500 | 1.27500 | 17.21192 | Inside straight land |
| 6.850 | 5.13750 | 5.13750 | 0.86250 | 18.71455 | Inside straight land |
| 7.400 | 5.55000 | 5.55000 | 0.45000 | 20.21718 | Inside straight land |
| 7.950 | 5.96250 | 5.96250 | 0.03750 | 21.71980 | Inside straight land |
| 8.500 | 6.37500 | 6.37500 | -0.37500 | 23.22243 | Contact above usable land |


### Interpretation

For this drawer the smallest retained rod is 0.800 mm and the largest is 7.950 mm. These bounds describe listed stock, not continuous maximum and minimum diameters. At a sixty-degree flank the theoretical contact height equals three quarters of the diameter. The geometric screen can therefore be checked without trigonometry. Allow additional margin for contact width, uncertainty in the edge location and actual condition when applying a production procedure.

## Record B · A lower relieved band

The usable straight flank is open between heights 0.900 and 6.000 mm above the rod seating face. At either exact boundary the contact is unresolved and the set is withheld. Evaluate the rod sizes in the comparison drawer against both edges of this band. Calculate the over-rod correction separately. A plausible micrometer span does not show whether either rod touches relief, a burr or the truncated end of the flank.

| Rod diameter mm | Contact height mm | Above lower edge mm | Below upper edge mm | Span correction mm | Screen |
| --- | --- | --- | --- | --- | --- |
| 0.800 | 0.60000 | -0.30000 | 5.40000 | 2.18564 | Contact below usable land |
| 1.350 | 1.01250 | 0.11250 | 4.98750 | 3.68827 | Inside straight land |
| 1.900 | 1.42500 | 0.52500 | 4.57500 | 5.19090 | Inside straight land |
| 2.450 | 1.83750 | 0.93750 | 4.16250 | 6.69352 | Inside straight land |
| 3.000 | 2.25000 | 1.35000 | 3.75000 | 8.19615 | Inside straight land |
| 3.550 | 2.66250 | 1.76250 | 3.33750 | 9.69878 | Inside straight land |
| 4.100 | 3.07500 | 2.17500 | 2.92500 | 11.20141 | Inside straight land |
| 4.650 | 3.48750 | 2.58750 | 2.51250 | 12.70404 | Inside straight land |
| 5.200 | 3.90000 | 3.00000 | 2.10000 | 14.20666 | Inside straight land |
| 5.750 | 4.31250 | 3.41250 | 1.68750 | 15.70929 | Inside straight land |
| 6.300 | 4.72500 | 3.82500 | 1.27500 | 17.21192 | Inside straight land |
| 6.850 | 5.13750 | 4.23750 | 0.86250 | 18.71455 | Inside straight land |
| 7.400 | 5.55000 | 4.65000 | 0.45000 | 20.21718 | Inside straight land |
| 7.950 | 5.96250 | 5.06250 | 0.03750 | 21.71980 | Inside straight land |
| 8.500 | 6.37500 | 5.47500 | -0.37500 | 23.22243 | Contact above usable land |


### Interpretation

For this drawer the smallest retained rod is 1.350 mm and the largest is 7.950 mm. These bounds describe listed stock, not continuous maximum and minimum diameters. At a sixty-degree flank the theoretical contact height equals three quarters of the diameter. The geometric screen can therefore be checked without trigonometry. Allow additional margin for contact width, uncertainty in the edge location and actual condition when applying a production procedure.

## Record C · An upper edge break

The usable straight flank is open between heights 0.000 and 4.700 mm above the rod seating face. At either exact boundary the contact is unresolved and the set is withheld. Evaluate the rod sizes in the comparison drawer against both edges of this band. Calculate the over-rod correction separately. A plausible micrometer span does not show whether either rod touches relief, a burr or the truncated end of the flank.

| Rod diameter mm | Contact height mm | Above lower edge mm | Below upper edge mm | Span correction mm | Screen |
| --- | --- | --- | --- | --- | --- |
| 0.800 | 0.60000 | 0.60000 | 4.10000 | 2.18564 | Inside straight land |
| 1.350 | 1.01250 | 1.01250 | 3.68750 | 3.68827 | Inside straight land |
| 1.900 | 1.42500 | 1.42500 | 3.27500 | 5.19090 | Inside straight land |
| 2.450 | 1.83750 | 1.83750 | 2.86250 | 6.69352 | Inside straight land |
| 3.000 | 2.25000 | 2.25000 | 2.45000 | 8.19615 | Inside straight land |
| 3.550 | 2.66250 | 2.66250 | 2.03750 | 9.69878 | Inside straight land |
| 4.100 | 3.07500 | 3.07500 | 1.62500 | 11.20141 | Inside straight land |
| 4.650 | 3.48750 | 3.48750 | 1.21250 | 12.70404 | Inside straight land |
| 5.200 | 3.90000 | 3.90000 | 0.80000 | 14.20666 | Inside straight land |
| 5.750 | 4.31250 | 4.31250 | 0.38750 | 15.70929 | Inside straight land |
| 6.300 | 4.72500 | 4.72500 | -0.02500 | 17.21192 | Contact above usable land |
| 6.850 | 5.13750 | 5.13750 | -0.43750 | 18.71455 | Contact above usable land |
| 7.400 | 5.55000 | 5.55000 | -0.85000 | 20.21718 | Contact above usable land |
| 7.950 | 5.96250 | 5.96250 | -1.26250 | 21.71980 | Contact above usable land |
| 8.500 | 6.37500 | 6.37500 | -1.67500 | 23.22243 | Contact above usable land |


### Interpretation

For this drawer the smallest retained rod is 0.800 mm and the largest is 5.750 mm. These bounds describe listed stock, not continuous maximum and minimum diameters. At a sixty-degree flank the theoretical contact height equals three quarters of the diameter. The geometric screen can therefore be checked without trigonometry. Allow additional margin for contact width, uncertainty in the edge location and actual condition when applying a production procedure.

## Exercise · A restricted straight land

The usable straight flank is open between heights 2.000 and 4.200 mm above the rod seating face. At either exact boundary the contact is unresolved and the set is withheld. Evaluate the rod sizes in the comparison drawer against both edges of this band. Calculate the over-rod correction separately. A plausible micrometer span does not show whether either rod touches relief, a burr or the truncated end of the flank.

| Rod diameter mm | Contact height mm | Above lower edge mm | Below upper edge mm | Span correction mm | Screen |
| --- | --- | --- | --- | --- | --- |
| 0.800 | 0.60000 | -1.40000 | 3.60000 | 2.18564 | Contact below usable land |
| 1.350 | 1.01250 | -0.98750 | 3.18750 | 3.68827 | Contact below usable land |
| 1.900 | 1.42500 | -0.57500 | 2.77500 | 5.19090 | Contact below usable land |
| 2.450 | 1.83750 | -0.16250 | 2.36250 | 6.69352 | Contact below usable land |
| 3.000 | 2.25000 | 0.25000 | 1.95000 | 8.19615 | Inside straight land |
| 3.550 | 2.66250 | 0.66250 | 1.53750 | 9.69878 | Inside straight land |
| 4.100 | 3.07500 | 1.07500 | 1.12500 | 11.20141 | Inside straight land |
| 4.650 | 3.48750 | 1.48750 | 0.71250 | 12.70404 | Inside straight land |
| 5.200 | 3.90000 | 1.90000 | 0.30000 | 14.20666 | Inside straight land |
| 5.750 | 4.31250 | 2.31250 | -0.11250 | 15.70929 | Contact above usable land |
| 6.300 | 4.72500 | 2.72500 | -0.52500 | 17.21192 | Contact above usable land |
| 6.850 | 5.13750 | 3.13750 | -0.93750 | 18.71455 | Contact above usable land |
| 7.400 | 5.55000 | 3.55000 | -1.35000 | 20.21718 | Contact above usable land |
| 7.950 | 5.96250 | 3.96250 | -1.76250 | 21.71980 | Contact above usable land |
| 8.500 | 6.37500 | 4.37500 | -2.17500 | 23.22243 | Contact above usable land |


### Worked answer

For this drawer the smallest retained rod is 3.000 mm and the largest is 5.200 mm. These bounds describe listed stock, not continuous maximum and minimum diameters. At a sixty-degree flank the theoretical contact height equals three quarters of the diameter. The geometric screen can therefore be checked without trigonometry. Allow additional margin for contact width, uncertainty in the edge location and actual condition when applying a production procedure.
