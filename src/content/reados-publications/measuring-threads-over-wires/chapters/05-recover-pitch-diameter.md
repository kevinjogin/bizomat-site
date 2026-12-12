---
book: measuring-threads-over-wires
chapterSlug: recover-pitch-diameter
order: 5
title: "Recover the pitch diameter"
description: "Invert the observed span, preserve its station and quantify the effect of using the wrong wire diameter."
draft: false
---

A technician finds a note saying “correct for the small wires”. There are two possible corrections in circulation. One converts the actual span into pitch diameter. The other translates the span that would have been measured with a different set. Applying both to the same value changes the answer twice. Write down the starting quantity and the desired ending quantity before touching the numbers.

This is an illustration. At a span of 19.750962 mm on the school screw, subtract the 0.850 mm set offset of about 1.250962 mm. The resulting pitch diameter is 18.500000 mm to the shown model precision. To predict the span on the other set, add the 0.900 mm set offset to that recovered diameter. The recovery and the later prediction are two separate operations with named inputs.

## Isolate an input error

Suppose the physical wires are 0.851 mm and the recorded value is 0.850 mm. The true measured span for the same screw is three micrometres larger than a calculation using the label would predict. When the inspector uses the smaller label in the inverse calculation, too little is subtracted and the inferred pitch diameter is too large. Preserve this sign test alongside the formula. It makes a direction error easier to detect in a worksheet built by another person.

A constant wire error shifts every result by the same amount for a fixed thread angle. It does not introduce an isolated peak at a single station. Charting inferred diameter against position can therefore help decide whether a new certificate value might explain a disagreement. The chart does not by itself identify a thread fault. A single bad observation, wire seating change or mislabelled station can produce the same local peak.

## Separate repeat from remeasurement

Reading the same micrometer indication twice tests transcription. Releasing and recovering the three-wire arrangement tests more of the measurement process. Removing the work and re-establishing its station and angular orientation adds further sources of variation. Name the kind of repeat on the sheet. Three identical entries copied from one saved display are one observation of the part.

A good cross-check uses the inferred diameter to reconstruct the original span and compares the result with the raw record. This round trip catches a changed unit, an inverted sign or an inconsistent coefficient if the two implementations are independent. If the same incorrect formula is used in opposite directions it can still close perfectly. Test against an independently calculated reference case as well as against the original entry.

There is a particular danger near a decision boundary. A display to three decimal places may hide which side of a very close limit the unrounded calculation occupies. More digits in the reconstructed result tell the reader about the arithmetic. They do not make the physical reading more precise. State the instrument resolution and use the defined decision procedure for the application. The synthetic records below retain more digits to make numerical dependencies visible.

Review the preceding method in [Predict the reading over wires](/reados/publications/measuring-threads-over-wires/predict-the-reading/).

```figure
type: layers
title: Reduce an observation
caption: Invert the observed span, preserve its station and quantify the effect of using the wrong wire diameter.
- Preserve | Keep raw span, section and wire identity
- Subtract | Remove the offset for the actual set
- Rebuild | Add it back and recover the observation
```

```figure
type: svg
title: Preserving a local departure
caption: Pitch diameter mm against axial position mm in the preserving a local departure worksheet. Lines connect simulated observations.
alt: The plotted values range from 18.47900 to 18.52100. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Pitch diameter mm</text>
<text class="txs" x="12" y="73">18.5260</text>
<text class="txs" x="12" y="178">18.4740</text>
<text class="txs" x="82" y="193">0.00</text>
<text class="txs" x="419" y="193">28.00</text>
<text class="txs" x="172" y="220">Axial position mm</text>
<path class="la" d="M90.00 164.55 L115.00 158.33 L140.00 152.11 L165.00 145.88 L190.00 139.66 L215.00 133.44 L240.00 127.22 L265.00 121.00 L290.00 77.45 L315.00 108.56 L340.00 102.34 L365.00 96.12 L390.00 89.89 L415.00 83.67 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="115.00" cy="158.33" r="3"/>
<circle class="bxa" cx="140.00" cy="152.11" r="3"/>
<circle class="bxa" cx="165.00" cy="145.88" r="3"/>
<circle class="bxa" cx="190.00" cy="139.66" r="3"/>
<circle class="bxa" cx="215.00" cy="133.44" r="3"/>
<circle class="bxa" cx="240.00" cy="127.22" r="3"/>
<circle class="bxa" cx="265.00" cy="121.00" r="3"/>
<circle class="bxa" cx="290.00" cy="77.45" r="3"/>
<circle class="bxa" cx="315.00" cy="108.56" r="3"/>
<circle class="bxa" cx="340.00" cy="102.34" r="3"/>
<circle class="bxa" cx="365.00" cy="96.12" r="3"/>
<circle class="bxa" cx="390.00" cy="89.89" r="3"/>
<circle class="bxa" cx="415.00" cy="83.67" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## A discrepancy that survives a certificate change

Suppose the result at sixteen millimetres is eighteen micrometres above the straight trend between its neighbours. Reprocessing every row with a revised matched-wire diameter can move the whole series up or down. It will leave that eighteen micrometre departure unchanged because the same constant is removed from every reading. Take a second observation at the identified station and compare the raw spans as well as the reduced diameters.

A different outcome follows if a fresh wire set was introduced only for that row. A local identity change can create a local discontinuity that resembles a thread feature. This is why an entry for the wire set belongs with each observation or each clearly delimited group of observations rather than appearing only once on the cover of a multi-shift record.


## Record A · Reducing the first traverse

The case label gives 0.8500 mm. The matched set certificate for the simulated readings gives 0.8500 mm under the stated conditions. Calculate each pitch diameter twice, first using the certificate and then the label. Identify the sign of any systematic difference and the station with an unusual change from its neighbours. The final difference is label-based estimate minus certificate-based estimate.

| Axial position mm | Observed span mm | Label wire mm | Certified wire mm | Certificate result mm | Label result mm | Difference mm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 19.729962 | 0.8500 | 0.8500 | 18.47900 | 18.47900 | 0.00000 |
| 2 | 19.732962 | 0.8500 | 0.8500 | 18.48200 | 18.48200 | 0.00000 |
| 4 | 19.735962 | 0.8500 | 0.8500 | 18.48500 | 18.48500 | 0.00000 |
| 6 | 19.738962 | 0.8500 | 0.8500 | 18.48800 | 18.48800 | 0.00000 |
| 8 | 19.741962 | 0.8500 | 0.8500 | 18.49100 | 18.49100 | 0.00000 |
| 10 | 19.744962 | 0.8500 | 0.8500 | 18.49400 | 18.49400 | 0.00000 |
| 12 | 19.747962 | 0.8500 | 0.8500 | 18.49700 | 18.49700 | 0.00000 |
| 14 | 19.750962 | 0.8500 | 0.8500 | 18.50000 | 18.50000 | 0.00000 |
| 16 | 19.753962 | 0.8500 | 0.8500 | 18.50300 | 18.50300 | 0.00000 |
| 18 | 19.756962 | 0.8500 | 0.8500 | 18.50600 | 18.50600 | 0.00000 |
| 20 | 19.759962 | 0.8500 | 0.8500 | 18.50900 | 18.50900 | 0.00000 |
| 22 | 19.762962 | 0.8500 | 0.8500 | 18.51200 | 18.51200 | 0.00000 |
| 24 | 19.765962 | 0.8500 | 0.8500 | 18.51500 | 18.51500 | 0.00000 |
| 26 | 19.768962 | 0.8500 | 0.8500 | 18.51800 | 18.51800 | 0.00000 |
| 28 | 19.771962 | 0.8500 | 0.8500 | 18.52100 | 18.52100 | 0.00000 |


### Interpretation

Using the label adds +0.00000 mm to every reduced diameter on this traverse. At 16 mm the certificate result is 18.50300 mm. The progression remains linear in either reduction. A constant bias can move the entire series across a decision boundary without changing the shape of a plot. Preserve the certificate value and its identifier with the raw span so the reduction can be independently reproduced.

## Record B · Using the certificate value

The case label gives 0.9000 mm. The matched set certificate for the simulated readings gives 0.9008 mm under the stated conditions. Calculate each pitch diameter twice, first using the certificate and then the label. Identify the sign of any systematic difference and the station with an unusual change from its neighbours. The final difference is label-based estimate minus certificate-based estimate.

| Axial position mm | Observed span mm | Label wire mm | Certified wire mm | Certificate result mm | Label result mm | Difference mm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 19.882362 | 0.9000 | 0.9008 | 18.47900 | 18.48140 | 0.00240 |
| 2 | 19.885362 | 0.9000 | 0.9008 | 18.48200 | 18.48440 | 0.00240 |
| 4 | 19.888362 | 0.9000 | 0.9008 | 18.48500 | 18.48740 | 0.00240 |
| 6 | 19.891362 | 0.9000 | 0.9008 | 18.48800 | 18.49040 | 0.00240 |
| 8 | 19.894362 | 0.9000 | 0.9008 | 18.49100 | 18.49340 | 0.00240 |
| 10 | 19.897362 | 0.9000 | 0.9008 | 18.49400 | 18.49640 | 0.00240 |
| 12 | 19.900362 | 0.9000 | 0.9008 | 18.49700 | 18.49940 | 0.00240 |
| 14 | 19.903362 | 0.9000 | 0.9008 | 18.50000 | 18.50240 | 0.00240 |
| 16 | 19.906362 | 0.9000 | 0.9008 | 18.50300 | 18.50540 | 0.00240 |
| 18 | 19.909362 | 0.9000 | 0.9008 | 18.50600 | 18.50840 | 0.00240 |
| 20 | 19.912362 | 0.9000 | 0.9008 | 18.50900 | 18.51140 | 0.00240 |
| 22 | 19.915362 | 0.9000 | 0.9008 | 18.51200 | 18.51440 | 0.00240 |
| 24 | 19.918362 | 0.9000 | 0.9008 | 18.51500 | 18.51740 | 0.00240 |
| 26 | 19.921362 | 0.9000 | 0.9008 | 18.51800 | 18.52040 | 0.00240 |
| 28 | 19.924362 | 0.9000 | 0.9008 | 18.52100 | 18.52340 | 0.00240 |


### Interpretation

Using the label adds +0.00240 mm to every reduced diameter on this traverse. At 16 mm the certificate result is 18.50300 mm. The progression remains linear in either reduction. A constant bias can move the entire series across a decision boundary without changing the shape of a plot. Preserve the certificate value and its identifier with the raw span so the reduction can be independently reproduced.

## Record C · Testing the labelled diameter

The case label gives 0.8750 mm. The matched set certificate for the simulated readings gives 0.8738 mm under the stated conditions. Calculate each pitch diameter twice, first using the certificate and then the label. Identify the sign of any systematic difference and the station with an unusual change from its neighbours. The final difference is label-based estimate minus certificate-based estimate.

| Axial position mm | Observed span mm | Label wire mm | Certified wire mm | Certificate result mm | Label result mm | Difference mm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 19.801362 | 0.8750 | 0.8738 | 18.47900 | 18.47540 | -0.00360 |
| 2 | 19.804362 | 0.8750 | 0.8738 | 18.48200 | 18.47840 | -0.00360 |
| 4 | 19.807362 | 0.8750 | 0.8738 | 18.48500 | 18.48140 | -0.00360 |
| 6 | 19.810362 | 0.8750 | 0.8738 | 18.48800 | 18.48440 | -0.00360 |
| 8 | 19.813362 | 0.8750 | 0.8738 | 18.49100 | 18.48740 | -0.00360 |
| 10 | 19.816362 | 0.8750 | 0.8738 | 18.49400 | 18.49040 | -0.00360 |
| 12 | 19.819362 | 0.8750 | 0.8738 | 18.49700 | 18.49340 | -0.00360 |
| 14 | 19.822362 | 0.8750 | 0.8738 | 18.50000 | 18.49640 | -0.00360 |
| 16 | 19.825362 | 0.8750 | 0.8738 | 18.50300 | 18.49940 | -0.00360 |
| 18 | 19.828362 | 0.8750 | 0.8738 | 18.50600 | 18.50240 | -0.00360 |
| 20 | 19.831362 | 0.8750 | 0.8738 | 18.50900 | 18.50540 | -0.00360 |
| 22 | 19.834362 | 0.8750 | 0.8738 | 18.51200 | 18.50840 | -0.00360 |
| 24 | 19.837362 | 0.8750 | 0.8738 | 18.51500 | 18.51140 | -0.00360 |
| 26 | 19.840362 | 0.8750 | 0.8738 | 18.51800 | 18.51440 | -0.00360 |
| 28 | 19.843362 | 0.8750 | 0.8738 | 18.52100 | 18.51740 | -0.00360 |


### Interpretation

Using the label adds -0.00360 mm to every reduced diameter on this traverse. At 16 mm the certificate result is 18.50300 mm. The progression remains linear in either reduction. A constant bias can move the entire series across a decision boundary without changing the shape of a plot. Preserve the certificate value and its identifier with the raw span so the reduction can be independently reproduced.

## Exercise · Preserving a local departure

The case label gives 0.8650 mm. The matched set certificate for the simulated readings gives 0.8650 mm under the stated conditions. Calculate each pitch diameter twice, first using the certificate and then the label. Identify the sign of any systematic difference and the station with an unusual change from its neighbours. The final difference is label-based estimate minus certificate-based estimate.

| Axial position mm | Observed span mm | Label wire mm | Certified wire mm | Certificate result mm | Label result mm | Difference mm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 19.774962 | 0.8650 | 0.8650 | 18.47900 | 18.47900 | 0.00000 |
| 2 | 19.777962 | 0.8650 | 0.8650 | 18.48200 | 18.48200 | 0.00000 |
| 4 | 19.780962 | 0.8650 | 0.8650 | 18.48500 | 18.48500 | 0.00000 |
| 6 | 19.783962 | 0.8650 | 0.8650 | 18.48800 | 18.48800 | 0.00000 |
| 8 | 19.786962 | 0.8650 | 0.8650 | 18.49100 | 18.49100 | 0.00000 |
| 10 | 19.789962 | 0.8650 | 0.8650 | 18.49400 | 18.49400 | 0.00000 |
| 12 | 19.792962 | 0.8650 | 0.8650 | 18.49700 | 18.49700 | 0.00000 |
| 14 | 19.795962 | 0.8650 | 0.8650 | 18.50000 | 18.50000 | 0.00000 |
| 16 | 19.816962 | 0.8650 | 0.8650 | 18.52100 | 18.52100 | 0.00000 |
| 18 | 19.801962 | 0.8650 | 0.8650 | 18.50600 | 18.50600 | 0.00000 |
| 20 | 19.804962 | 0.8650 | 0.8650 | 18.50900 | 18.50900 | 0.00000 |
| 22 | 19.807962 | 0.8650 | 0.8650 | 18.51200 | 18.51200 | 0.00000 |
| 24 | 19.810962 | 0.8650 | 0.8650 | 18.51500 | 18.51500 | 0.00000 |
| 26 | 19.813962 | 0.8650 | 0.8650 | 18.51800 | 18.51800 | 0.00000 |
| 28 | 19.816962 | 0.8650 | 0.8650 | 18.52100 | 18.52100 | 0.00000 |


### Worked answer

Using the label adds +0.00000 mm to every reduced diameter on this traverse. At 16 mm the certificate result is 18.52100 mm. The extra eighteen micrometres at this section survives either reduction. A single constant wire correction cannot create or remove a local feature. Preserve the certificate value and its identifier with the raw span so the reduction can be independently reproduced.
