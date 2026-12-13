---
book: inspecting-precision-bores
chapterSlug: transfer-the-setting-ring
order: 2
title: "Transfer the setting ring"
description: "Recover local diameter from signed comparator readings with a verified direction of response."
draft: false
---

The apprentice finds a photograph of the comparator showing fourteen. The entrance diameter on the traveller ends in twelve. Both observations belong to the same setup. The useful part of the photograph is the smaller card tucked behind the instrument. It says the setting ring indicated two.

## Trace the comparison through a known size

Let the assigned ring diameter be 50.000 mm. The scale here reads diametral change in micrometres. Establish the direction of response by comparing known sizes using the same arrangement. A dial increasing clockwise tells you how the pointer moves. It does not tell you whether a larger hole will increase the indication.

In this setup the indication increases for a larger bore. Subtract the ring reading from the work reading. Fourteen less two gives twelve. Divide by a thousand and add the result to fifty. The entrance measurement is 50.012 mm. Preserve the original two readings alongside it.

At the disputed middle section the pointer reads zero on line B. Against a ring indication of positive two that means a change of minus two. The reconstructed size is 49.998 mm. Treating pointer zero as nominal would move the observation to the lower boundary and erase the original reason for concern.

## Work backwards to the dial

The exercise window runs from zero to twenty micrometres above the ring. With the existing positive reference indication the acceptable raw interval runs from two to twenty two. On a reverse acting instrument with the same reference indication, the corresponding interval runs from minus eighteen to two. Reorder the endpoints after reversing the sign.

This check is useful when a spreadsheet and an instrument disagree about a marginal size. A worksheet that uses a fixed ring value of fifty will also fail whenever a different assigned ring size is used. Test the zero difference case against the actual certificate value.

## Read the conversion sheets

Each row represents an independent comparator trial. The work and zero columns are signed indications in micrometres. The sign multiplies their difference. The final column deliberately applies that sign to the work reading alone. It shows exactly what the operator would report after losing the reference observation.

If the instrument supplies radial motion instead of a calibrated diameter change, stop here and establish the correct transfer relationship. A scale label alone cannot explain a linkage or the way a particular contact assembly responds.

Convert the two signed indications and the assigned ring diameter into a local size for comparison with both limits. See the [BIZOMAT guide](/tools/bore-diameter-measurement/) for the inputs and use the [calculator](/tools/?tool=bore-diameter-measurement) to check the applicable step.

Review the preceding method in [Give each reading an address](/reados/publications/inspecting-precision-bores/give-each-reading-an-address/).

```figure
type: layers
title: From assigned ring size to local diameter
caption: Recover local diameter from signed comparator readings with a verified direction of response.
- Locate | Assigned ring size
- Establish | Difference of readings
- Check | Local diameter
```

```figure
type: svg
title: Ring correction
caption: Diameter mm against work µm in the ring correction worksheet. Lines connect simulated observations.
alt: The plotted values range from 49.99100 to 50.01500. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Diameter mm</text>
<text class="txs" x="3" y="70">50.0179</text>
<text class="txs" x="3" y="178">49.9881</text>
<text class="txs" x="82" y="193">-10.000</text>
<text class="txs" x="388" y="193">14.000</text>
<text class="txs" x="172" y="220">Work µm</text>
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

## Record A · Positive response

Find the work indication that reproduces the entrance observation of 50.012. Explain the difference between the work indication and the change.

| Work µm | Ring mm | Zero µm | Sign | Change µm | Diameter mm | Ignoring zero mm |
| --- | --- | --- | --- | --- | --- | --- |
| -10 | 50 | 2 | 1 | -12 | 49.988 | 49.99 |
| -9 | 50 | 2 | 1 | -11 | 49.989 | 49.991 |
| -8 | 50 | 2 | 1 | -10 | 49.99 | 49.992 |
| -7 | 50 | 2 | 1 | -9 | 49.991 | 49.993 |
| -6 | 50 | 2 | 1 | -8 | 49.992 | 49.994 |
| -5 | 50 | 2 | 1 | -7 | 49.993 | 49.995 |
| -4 | 50 | 2 | 1 | -6 | 49.994 | 49.996 |
| -3 | 50 | 2 | 1 | -5 | 49.995 | 49.997 |
| -2 | 50 | 2 | 1 | -4 | 49.996 | 49.998 |
| -1 | 50 | 2 | 1 | -3 | 49.997 | 49.999 |
| 0 | 50 | 2 | 1 | -2 | 49.998 | 50 |
| 1 | 50 | 2 | 1 | -1 | 49.999 | 50.001 |
| 2 | 50 | 2 | 1 | 0 | 50 | 50.002 |
| 3 | 50 | 2 | 1 | 1 | 50.001 | 50.003 |
| 4 | 50 | 2 | 1 | 2 | 50.002 | 50.004 |
| 5 | 50 | 2 | 1 | 3 | 50.003 | 50.005 |
| 6 | 50 | 2 | 1 | 4 | 50.004 | 50.006 |
| 7 | 50 | 2 | 1 | 5 | 50.005 | 50.007 |
| 8 | 50 | 2 | 1 | 6 | 50.006 | 50.008 |
| 9 | 50 | 2 | 1 | 7 | 50.007 | 50.009 |
| 10 | 50 | 2 | 1 | 8 | 50.008 | 50.01 |
| 11 | 50 | 2 | 1 | 9 | 50.009 | 50.011 |
| 12 | 50 | 2 | 1 | 10 | 50.01 | 50.012 |
| 13 | 50 | 2 | 1 | 11 | 50.011 | 50.013 |
| 14 | 50 | 2 | 1 | 12 | 50.012 | 50.014 |


### Interpretation

Use fourteen with a ring reading of two. Only the twelve division difference belongs to the diameter. Adding all fourteen would charge the ring offset to the sleeve.

## Record B · Opposite response

Which reading now gives 50.012 with the reverse acting comparator?

| Work µm | Ring mm | Zero µm | Sign | Change µm | Diameter mm | Ignoring zero mm |
| --- | --- | --- | --- | --- | --- | --- |
| -10 | 50 | 2 | -1 | 12 | 50.012 | 50.01 |
| -9 | 50 | 2 | -1 | 11 | 50.011 | 50.009 |
| -8 | 50 | 2 | -1 | 10 | 50.01 | 50.008 |
| -7 | 50 | 2 | -1 | 9 | 50.009 | 50.007 |
| -6 | 50 | 2 | -1 | 8 | 50.008 | 50.006 |
| -5 | 50 | 2 | -1 | 7 | 50.007 | 50.005 |
| -4 | 50 | 2 | -1 | 6 | 50.006 | 50.004 |
| -3 | 50 | 2 | -1 | 5 | 50.005 | 50.003 |
| -2 | 50 | 2 | -1 | 4 | 50.004 | 50.002 |
| -1 | 50 | 2 | -1 | 3 | 50.003 | 50.001 |
| 0 | 50 | 2 | -1 | 2 | 50.002 | 50 |
| 1 | 50 | 2 | -1 | 1 | 50.001 | 49.999 |
| 2 | 50 | 2 | -1 | 0 | 50 | 49.998 |
| 3 | 50 | 2 | -1 | -1 | 49.999 | 49.997 |
| 4 | 50 | 2 | -1 | -2 | 49.998 | 49.996 |
| 5 | 50 | 2 | -1 | -3 | 49.997 | 49.995 |
| 6 | 50 | 2 | -1 | -4 | 49.996 | 49.994 |
| 7 | 50 | 2 | -1 | -5 | 49.995 | 49.993 |
| 8 | 50 | 2 | -1 | -6 | 49.994 | 49.992 |
| 9 | 50 | 2 | -1 | -7 | 49.993 | 49.991 |
| 10 | 50 | 2 | -1 | -8 | 49.992 | 49.99 |
| 11 | 50 | 2 | -1 | -9 | 49.991 | 49.989 |
| 12 | 50 | 2 | -1 | -10 | 49.99 | 49.988 |
| 13 | 50 | 2 | -1 | -11 | 49.989 | 49.987 |
| 14 | 50 | 2 | -1 | -12 | 49.988 | 49.986 |


### Interpretation

Use minus ten. Subtract two to obtain minus twelve and then reverse the sign. The recovered size agrees with the original despite the different raw indication.

## Record C · Ring correction

What does a zero difference mean on this particular setting ring?

| Work µm | Ring mm | Zero µm | Sign | Change µm | Diameter mm | Ignoring zero mm |
| --- | --- | --- | --- | --- | --- | --- |
| -10 | 50.003 | 2 | 1 | -12 | 49.991 | 49.993 |
| -9 | 50.003 | 2 | 1 | -11 | 49.992 | 49.994 |
| -8 | 50.003 | 2 | 1 | -10 | 49.993 | 49.995 |
| -7 | 50.003 | 2 | 1 | -9 | 49.994 | 49.996 |
| -6 | 50.003 | 2 | 1 | -8 | 49.995 | 49.997 |
| -5 | 50.003 | 2 | 1 | -7 | 49.996 | 49.998 |
| -4 | 50.003 | 2 | 1 | -6 | 49.997 | 49.999 |
| -3 | 50.003 | 2 | 1 | -5 | 49.998 | 50 |
| -2 | 50.003 | 2 | 1 | -4 | 49.999 | 50.001 |
| -1 | 50.003 | 2 | 1 | -3 | 50 | 50.002 |
| 0 | 50.003 | 2 | 1 | -2 | 50.001 | 50.003 |
| 1 | 50.003 | 2 | 1 | -1 | 50.002 | 50.004 |
| 2 | 50.003 | 2 | 1 | 0 | 50.003 | 50.005 |
| 3 | 50.003 | 2 | 1 | 1 | 50.004 | 50.006 |
| 4 | 50.003 | 2 | 1 | 2 | 50.005 | 50.007 |
| 5 | 50.003 | 2 | 1 | 3 | 50.006 | 50.008 |
| 6 | 50.003 | 2 | 1 | 4 | 50.007 | 50.009 |
| 7 | 50.003 | 2 | 1 | 5 | 50.008 | 50.01 |
| 8 | 50.003 | 2 | 1 | 6 | 50.009 | 50.011 |
| 9 | 50.003 | 2 | 1 | 7 | 50.01 | 50.012 |
| 10 | 50.003 | 2 | 1 | 8 | 50.011 | 50.013 |
| 11 | 50.003 | 2 | 1 | 9 | 50.012 | 50.014 |
| 12 | 50.003 | 2 | 1 | 10 | 50.013 | 50.015 |
| 13 | 50.003 | 2 | 1 | 11 | 50.014 | 50.016 |
| 14 | 50.003 | 2 | 1 | 12 | 50.015 | 50.017 |


### Interpretation

At a work indication of two the comparator shows no movement relative to its setting. The diameter is therefore 50.003. Replacing the assigned value with the nominal fifty would lose three micrometres.

## Exercise · Unremoved zero

A colleague reports 50.010 for a work indication of ten. Recover the correct result and explain the direction of the mistake.

| Work µm | Ring mm | Zero µm | Sign | Change µm | Diameter mm | Ignoring zero mm |
| --- | --- | --- | --- | --- | --- | --- |
| -10 | 50 | -4 | 1 | -6 | 49.994 | 49.99 |
| -9 | 50 | -4 | 1 | -5 | 49.995 | 49.991 |
| -8 | 50 | -4 | 1 | -4 | 49.996 | 49.992 |
| -7 | 50 | -4 | 1 | -3 | 49.997 | 49.993 |
| -6 | 50 | -4 | 1 | -2 | 49.998 | 49.994 |
| -5 | 50 | -4 | 1 | -1 | 49.999 | 49.995 |
| -4 | 50 | -4 | 1 | 0 | 50 | 49.996 |
| -3 | 50 | -4 | 1 | 1 | 50.001 | 49.997 |
| -2 | 50 | -4 | 1 | 2 | 50.002 | 49.998 |
| -1 | 50 | -4 | 1 | 3 | 50.003 | 49.999 |
| 0 | 50 | -4 | 1 | 4 | 50.004 | 50 |
| 1 | 50 | -4 | 1 | 5 | 50.005 | 50.001 |
| 2 | 50 | -4 | 1 | 6 | 50.006 | 50.002 |
| 3 | 50 | -4 | 1 | 7 | 50.007 | 50.003 |
| 4 | 50 | -4 | 1 | 8 | 50.008 | 50.004 |
| 5 | 50 | -4 | 1 | 9 | 50.009 | 50.005 |
| 6 | 50 | -4 | 1 | 10 | 50.01 | 50.006 |
| 7 | 50 | -4 | 1 | 11 | 50.011 | 50.007 |
| 8 | 50 | -4 | 1 | 12 | 50.012 | 50.008 |
| 9 | 50 | -4 | 1 | 13 | 50.013 | 50.009 |
| 10 | 50 | -4 | 1 | 14 | 50.014 | 50.01 |
| 11 | 50 | -4 | 1 | 15 | 50.015 | 50.011 |
| 12 | 50 | -4 | 1 | 16 | 50.016 | 50.012 |
| 13 | 50 | -4 | 1 | 17 | 50.017 | 50.013 |
| 14 | 50 | -4 | 1 | 18 | 50.018 | 50.014 |


### Worked answer

The ring indicated minus four, so the signed difference is fourteen. The diameter is 50.014. The shortcut underestimates the size because subtracting a negative reference increases the difference.
