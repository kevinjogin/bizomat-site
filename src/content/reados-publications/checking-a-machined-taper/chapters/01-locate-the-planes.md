---
book: checking-a-machined-taper
chapterSlug: locate-the-planes
order: 1
title: "Locate the measuring planes"
description: "Establish the two physical sections and a signed axial coordinate before interpreting a pair of diameter readings."
draft: false
---

The bench card says 32 and 28. An inspector can read those numbers accurately and still have no usable taper result. The missing observations are the locations of the two measuring planes. Moving a micrometer along a cone changes the diameter it sees. The first job is to give each reading an address.

This is an illustration. At Reed Bank Training Works the external training mandrel M80 has a 32 mm diameter at reference plane A and a 28 mm diameter at plane B, 80 mm along the axis. Positive station distance runs from A towards B. A removable collar identifies the drawing origin. The conical material extends a little beyond each measuring plane so the teaching method can reach a full section without contacting a chamfer. Real drawings need their own transfer method.

## Recover the physical coordinate

Draw the mandrel in axial section. Mark an arrow along the axis and draw the two planes across it. Put both arrowheads of the 32 mm dimension on opposite sides of the axis. As you move to B the upper surface drops by two millimetres while the complete diameter drops by four. Mark the ends of the metal blank separately. Overall length and distance between measuring planes are independent dimensions.

If a collar prevents the inspector reaching A, a reading two millimetres towards B should be 31.900 mm on the perfect part. Calling this a measurement at A creates a fictitious undersize of 0.100 mm. One defensible record gives the observed section and its location. A second field can give an inferred diameter at A if the straight-line model and its limits are identified. Neither action creates a direct observation at the inaccessible plane.

Document the viewing direction, part identity and feature used to transfer the origin. A name such as “left end” can change when the mandrel is turned around. A nominated plane remains identifiable. Preserve stage coordinates as well as the converted part coordinates. A reversible mounting may make stage X decrease as part distance increases.

## Separate three questions before measuring

An equally oversized diameter at every section changes the reference size without changing the slope. A wrong small-end diameter with the large end correct changes the slope. A broad middle bulge can vanish at both endpoints and preserve both end diameters. One check cannot distinguish all three. A suitable inspection plan names the absolute reference, the widely separated slope observations and at least one means of finding intermediate departures.

Keep other drawing requirements visible. A set of diameters does not by itself establish runout relative to a journal, complete roundness, or contact in a particular sleeve. Choosing the correct axis and origin is just as important as recording the measuring instrument.

```figure
type: svg
title: Two reference planes
caption: Station distance is axial. The vertical change is exaggerated for readability.
alt: The training cone decreases from diameter 32 mm at A to 28 mm at B.
viewbox: 0 0 530 240
body:
<path class="lf dsh" d="M44.00 125.00L468.00 125.00"/>
<path class="la" d="M80.00 49.00L427.00 85.00"/>
<path class="la" d="M80.00 201.00L427.00 165.00"/>
<path class="lf" d="M80.00 45.00L80.00 208.00"/>
<path class="lf" d="M427.00 80.00L427.00 177.00"/>
<text class="txs" x="48" y="29">A   32 mm</text>
<text class="txs" x="390" y="64">B   28 mm</text>
<text class="txs" x="173" y="231">Axial separation 80 mm</text>
```

```figure
type: layers
title: Coordinate transfer
caption: Establish the two physical sections and a signed axial coordinate before interpreting a pair of diameter readings.
- Origin | Identify the working collar face
- Direction | Point from plane A towards plane B
- Distance | Apply the setup sign to the stage difference
```

## An origin that can survive a change of shift

An apprentice lays a rule against the big end and writes down the position of a black felt-tip line. On the second shift the ink has rubbed off. The collar is still present. Can the second shift recover the first measurement? Only if the first record relates the ink line to an identifiable physical plane. The important attribute of a reference is reproducibility. Visibility on the first afternoon is a much weaker condition.

For this exercise the drawing identifies the working face of the removable collar. The collar has thickness. Taking the opposite face as zero shifts every reported station. A two millimetre axial shift creates one tenth of a millimetre apparent diameter difference on M80. The whole series may then look like a uniform size fault. Observe the collar on the drawing and on the mounted part and identify the specific contact face in words. A photograph from the side can help a second inspector see which face the first inspector meant.

A relocated part exposes another trap. Imagine a series of diameter observations saved against machine coordinates. During lunch the part is removed and returned against a different stop. Old machine coordinates no longer identify the same material sections. Keep a setup identifier with the origin observation. To use the first series together with the second, recover a separate coordinate transformation for each. Do this before plotting results, because a smooth combined line is surprisingly easy to obtain from two incompatible setups.

## What a reversal can separate

Consider an observation at station twenty. In the first mounting the drawing origin reads one hundred on the stage and the observation reads one hundred and twenty. Reverse the mounting so that the origin reads one hundred and fifty and movement towards B now reduces the stage coordinate. The same station should then read one hundred and thirty. The difference changes sign in stage coordinates. The part distance remains positive twenty in both records.

Suppose a disagreement follows the stage coordinate after the reversal. That is a reason to investigate the stage and the transfer, including which face was touched and whether the direction was handled correctly. Suppose instead a departure follows the same material section. That supports checking the part locally. Neither observation alone proves the cause. A reference artefact can help separate a reproducible instrument effect from a real local feature. Record what was actually repeated, particularly whether the collar was removed and refitted.

There is a practical consequence for correction work. An isolated diameter reading below target is a reason to recover its station before taking material off elsewhere. A comparison at the correct plane may change the diagnosis completely. On a taper there is always another nearby plane with a different diameter. Sliding the instrument until the number agrees with the drawing answers a different question from measuring at the prescribed plane.

## Read the incomplete record

One card has three entries. It says large diameter 32.000, small diameter 28.000 and length 80.000. It omits the drawing revision, reference surfaces and location of the contacts. Another card gives two modestly different measured diameters along with the coordinates of the contacts and a sketch of the collar face. Which allows a meaningful comparison? The first may describe a perfect part, but it may also be a copy of the drawing. The second can be tested against a model and independently repeated. Precision on the page cannot replace evidence of where a reading came from.

When adapting the comparison sheet below, retain raw stage readings in one column and derived part distances in another. Enter the direction once per setup and check it using two separated stations. The difference between those distances should have the same sign as movement from A towards B. This quick check catches a sign mistakenly applied twice, an error that can make a reversed mounting look almost plausible near the origin.


## Trial A · Transfer the coordinate

The collar plane has stage coordinate 124 mm. Moving from A towards B makes stage readings increase. The first accessible section lies at signed part distance +0.000 mm. Cover the last three columns. Transfer every reading into the part frame and test whether a single diameter offset explains this record. The first accessible section is physically on the extended cone, even when its coordinate lies outside the nominal span.

| Stage mm | Observed diameter mm | Part distance mm | Expected diameter mm | Difference mm |
| --- | --- | --- | --- | --- |
| 124.000 | 32.000 | 0.000 | 32.000 | 0.000 |
| 134.000 | 31.500 | 10.000 | 31.500 | 0.000 |
| 144.000 | 31.000 | 20.000 | 31.000 | 0.000 |
| 154.000 | 30.500 | 30.000 | 30.500 | 0.000 |
| 164.000 | 30.000 | 40.000 | 30.000 | 0.000 |
| 174.000 | 29.500 | 50.000 | 29.500 | 0.000 |
| 184.000 | 29.000 | 60.000 | 29.000 | 0.000 |
| 194.000 | 28.500 | 70.000 | 28.500 | 0.000 |
| 204.000 | 28.000 | 80.000 | 28.000 | 0.000 |


### Interpretation

Difference the stage reading against 124 before applying the direction sign. At the fifth observation the recovered distance is 40.000 mm and the measured diameter is 30.000 mm. The differences are constant at +0.000 mm. A common diameter difference alone cannot distinguish a size offset from an error in transferring the collar plane. Repeat the origin observation independently before assigning a cause.

## Trial B · Transfer the coordinate

The collar plane has stage coordinate 25 mm. Moving from A towards B makes stage readings decrease. The first accessible section lies at signed part distance +0.400 mm. Cover the last three columns. Transfer every reading into the part frame and test whether a single diameter offset explains this record. The first accessible section is physically on the extended cone, even when its coordinate lies outside the nominal span.

| Stage mm | Observed diameter mm | Part distance mm | Expected diameter mm | Difference mm |
| --- | --- | --- | --- | --- |
| 24.600 | 31.992 | 0.400 | 31.980 | 0.012 |
| 14.600 | 31.492 | 10.400 | 31.480 | 0.012 |
| 4.600 | 30.992 | 20.400 | 30.980 | 0.012 |
| -5.400 | 30.492 | 30.400 | 30.480 | 0.012 |
| -15.400 | 29.992 | 40.400 | 29.980 | 0.012 |
| -25.400 | 29.492 | 50.400 | 29.480 | 0.012 |
| -35.400 | 28.992 | 60.400 | 28.980 | 0.012 |
| -45.400 | 28.492 | 70.400 | 28.480 | 0.012 |
| -55.400 | 27.992 | 80.400 | 27.980 | 0.012 |


### Interpretation

Difference the stage reading against 25 before applying the direction sign. At the fifth observation the recovered distance is 40.400 mm and the measured diameter is 29.992 mm. The differences are constant at +0.012 mm. A common diameter difference alone cannot distinguish a size offset from an error in transferring the collar plane. Repeat the origin observation independently before assigning a cause.

## Trial C · Transfer the coordinate

The collar plane has stage coordinate 206 mm. Moving from A towards B makes stage readings decrease. The first accessible section lies at signed part distance -0.600 mm. Cover the last three columns. Transfer every reading into the part frame and test whether a single diameter offset explains this record. The first accessible section is physically on the extended cone, even when its coordinate lies outside the nominal span.

| Stage mm | Observed diameter mm | Part distance mm | Expected diameter mm | Difference mm |
| --- | --- | --- | --- | --- |
| 206.600 | 32.022 | -0.600 | 32.030 | -0.008 |
| 196.600 | 31.522 | 9.400 | 31.530 | -0.008 |
| 186.600 | 31.022 | 19.400 | 31.030 | -0.008 |
| 176.600 | 30.522 | 29.400 | 30.530 | -0.008 |
| 166.600 | 30.022 | 39.400 | 30.030 | -0.008 |
| 156.600 | 29.522 | 49.400 | 29.530 | -0.008 |
| 146.600 | 29.022 | 59.400 | 29.030 | -0.008 |
| 136.600 | 28.522 | 69.400 | 28.530 | -0.008 |
| 126.600 | 28.022 | 79.400 | 28.030 | -0.008 |


### Interpretation

Difference the stage reading against 206 before applying the direction sign. At the fifth observation the recovered distance is 39.400 mm and the measured diameter is 30.022 mm. The differences are constant at -0.008 mm. A common diameter difference alone cannot distinguish a size offset from an error in transferring the collar plane. Repeat the origin observation independently before assigning a cause.

## Exercise · Transfer the coordinate

The collar plane has stage coordinate 79 mm. Moving from A towards B makes stage readings increase. The first accessible section lies at signed part distance +2.000 mm. Cover the last three columns. Transfer every reading into the part frame and test whether a single diameter offset explains this record. The first accessible section is physically on the extended cone, even when its coordinate lies outside the nominal span.

| Stage mm | Observed diameter mm | Part distance mm | Expected diameter mm | Difference mm |
| --- | --- | --- | --- | --- |
| 81.000 | 31.920 | 2.000 | 31.900 | 0.020 |
| 91.000 | 31.420 | 12.000 | 31.400 | 0.020 |
| 101.000 | 30.920 | 22.000 | 30.900 | 0.020 |
| 111.000 | 30.420 | 32.000 | 30.400 | 0.020 |
| 121.000 | 29.920 | 42.000 | 29.900 | 0.020 |
| 131.000 | 29.420 | 52.000 | 29.400 | 0.020 |
| 141.000 | 28.920 | 62.000 | 28.900 | 0.020 |
| 151.000 | 28.420 | 72.000 | 28.400 | 0.020 |
| 161.000 | 27.920 | 82.000 | 27.900 | 0.020 |


### Worked answer

Difference the stage reading against 79 before applying the direction sign. At the fifth observation the recovered distance is 42.000 mm and the measured diameter is 29.920 mm. The differences are constant at +0.020 mm. A common diameter difference alone cannot distinguish a size offset from an error in transferring the collar plane. Repeat the origin observation independently before assigning a cause.
