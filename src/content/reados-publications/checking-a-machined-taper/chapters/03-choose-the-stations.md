---
book: checking-a-machined-taper
chapterSlug: choose-the-stations
order: 3
title: "Choose a station grid"
description: "Separate station placement errors from true size departures and choose follow-up sections that can detect a narrow band."
draft: false
---

Five equally spaced observations describe the broad shape of a teaching cone. They need not find a narrow raised band between two stations. A list of measuring positions is a model of the defect an inspector expects to see.

This is an illustration. M80 is initially inspected at 0, 20, 40, 60 and 80 mm from A. Their ideal diameters are 32, 31, 30, 29 and 28 mm. A second pass can add intermediate stations. Record the actual axial coordinate whenever it differs from the intended coordinate. A reading taken beside a station mark may have a different effective location from the mark itself.

## Decide what the spacing will detect

Widely separated sections give leverage for estimating the average slope. Closely separated sections help locate a short change in shape. If a visible band lies at 35 mm, the first grid can miss it completely. Add a measurement on the band and two on adjacent undisturbed areas. Compare the result with a remote section. Repeat after independently locating the same physical plane.

A 0.400 mm location error on M80 changes the nominal diameter by 0.020 mm. When the result is compared with a diameter calculated at the wrong plane this can appear to be a machining defect. For an uncertain plane, record a corresponding range of expected diameters or obtain a better location. More decimal places in the diameter reading cannot compensate for a missing axial observation.

## Consider the measurement footprint

Finite flat anvils applied across an axial width on a cone can contact preferentially towards its large end. The indicated centre of an instrument is not automatically the plane of effective diameter contact. Edges, contact force, instrument orientation and form affect that method. The teaching data represent section diameters obtained by a suitable validated method. Establish how a real instrument obtains those sections before using the numbers for release.

A second pass can be designed to separate variables. Repeat the same axial stations at another identified angular orientation. Then independently relocate the same sections. Changing orientation and reversing the axial approach at the same time makes their effects harder to separate. Keep run order and method identity alongside the readings.

An inaccessible section must keep its identifier. A file with only sequential row numbers can silently shift every remaining value up one station when an entry is skipped. A missing A diameter is a request to obtain evidence. A numerical zero recorded in its place is an entirely different claim.

```figure
type: svg
title: Stations within the drawing span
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
<path class="lf dsh" d="M166.75 58.00L166.75 192.00"/>
<path class="lf dsh" d="M253.50 67.00L253.50 183.00"/>
<path class="lf dsh" d="M340.25 76.00L340.25 174.00"/>
<text class="txs" x="195" y="103">30 mm section</text>
```

```figure
type: layers
title: What each pass contributes
caption: Separate station placement errors from true size departures and choose follow-up sections that can detect a narrow band.
- Base grid | Compare the five planned planes
- Targeted pass | Check the suspected band and its boundaries
- Repeat | Recover the same plane in a new setup
```

## Design the second pass before collecting the first

A useful station plan has a reason for each location. For the M80 teaching mandrel the end planes recover size and rate, the middle plane tests one common bowed shape and the quarter planes distinguish a broad central rise from a rise confined to the middle. This is a defensible starting grid for the classroom question. It is not a mathematical guarantee against a defect of arbitrary width between stations.

Make a clear overlay of the first five planes. Draw a narrow pencil band midway between two planes. Slide the overlay along the sketch until one plane passes through the band. The total number of observations has not changed. What changed was their relationship to the suspected feature. If an upstream operation leaves a witness at a known shoulder or tool change position, its mechanical location may be a better place for a follow-up reading than the midpoint of the largest blank space in a chart.

Now imagine the location of the feature is unknown but its minimum width is specified for the exercise. On a line with equally spaced point observations, a feature narrower than one spacing can fit entirely between points. At exactly one spacing a feature with zero departure at both boundaries can also evade detection if its boundaries coincide with adjacent points. A carefully stated coverage claim needs the detection threshold as well as the spacing. A station inside the very edge of a triangular band might see an effect too small to distinguish from measurement variation.

## Compare two ways to spend three additional readings

The first inspector repeats the middle measurement three times without moving the instrument. The second measures once either side of the middle and then re-establishes the middle plane for a new measurement. These two experiments have different purposes. The first gives information about short-term repeatability at one setup. The second tests the neighbourhood and includes a new location transfer. Neither experiment is automatically superior. Choose according to the uncertainty in the explanation.

Suppose three consecutive middle readings agree to one micrometre but the location of that plane is uncertain by half a millimetre. On the nominal M80 slope that position uncertainty corresponds to twenty-five micrometres on diameter. The agreement between the readings does not resolve the offset caused by an uncertain coordinate. Spending time on a better reference or a direct observation of the stage position changes the evidence more than collecting a fourth diameter at the same unknown plane.

If the suspected departure is confined to one angular orientation, rotating the mandrel and re-identifying its angular reference asks another question again. Two-point diameters at a fixed station are not a complete description of roundness. A section can look nominal in one orientation and differ in another. Keep the plane label and angular identification as separate fields. Avoid averaging different orientations before establishing what the drawing actually asks the inspection to assess.

## Write a coverage statement that another person can test

A concise conclusion might say that five planes were observed, the greatest positive departure occurred at the central plane, and two new planes bracketed that high reading. Give their coordinates. If the central repeat after refixturing changed substantially, show both results with their setup identifiers. A phrase such as surface checked throughout suggests continuous evidence. Reserve it for a method that really supports the intended coverage.

A missing measurement deserves particular attention when planning a follow-up. If an end fixture blocks one interior station, record the obstruction and the actual alternative position. Comparing a reading at thirty-eight millimetres with a nominal diameter at forty millimetres creates a tenth of a millimetre apparent difference even on an ideal M80. Preserve the displaced observation by computing its correct expected diameter. Decide separately whether the specified forty millimetre observation is still needed.

The four records below deliberately alternate features that land on the base grid and features that land between its planes. Cover the supplementary rows on the first reading. Write the strongest conclusion supported by the base grid alone, then revise it after uncovering the added positions. The difference between those statements is the information purchased by the second pass. It should name a location and an observed result rather than express a general increase in confidence.

Before filing the sheet, mark each row as planned, supplementary or repeated. Where the examiner selected a point because an earlier observation was unusual, retain that fact. A deliberately targeted observation is valuable diagnostic evidence. It does not have the same sampling interpretation as a position selected in advance without seeing the results.


## Trial A · Test the coverage of a grid

A teaching master has a triangular band centred at 30 mm. The departure from the straight drawing line tapers to zero 6 mm either side of the centre. The signed peak is +0.035 mm on diameter. Read just the original five observations at twenty millimetre intervals. Then uncover the added sections. Explain what the first inspection would have reported about this particular band.

| Section mm | Nominal diameter mm | Observed diameter mm | Drawing departure mm |
| --- | --- | --- | --- |
| 0 | 32.000 | 32.000 | 0.000 |
| 20 | 31.000 | 31.000 | 0.000 |
| 24 | 30.800 | 30.800 | 0.000 |
| 30 | 30.500 | 30.535 | 0.035 |
| 36 | 30.200 | 30.200 | 0.000 |
| 40 | 30.000 | 30.000 | 0.000 |
| 60 | 29.000 | 29.000 | 0.000 |
| 80 | 28.000 | 28.000 | 0.000 |


### Interpretation

The original grid does not intersect the peak on this specimen. Measuring at 30 mm recovers a departure of +0.035 mm. The extra sections at 24 and 36 mm are nominal. This brackets the teaching feature, but the zeros do not establish a general rule about other parts. A sharp contact and a broad contact can average the same narrow feature differently. Record the contact arrangement before comparing inspectors.

## Trial B · Test the coverage of a grid

A teaching master has a triangular band centred at 40 mm. The departure from the straight drawing line tapers to zero 8 mm either side of the centre. The signed peak is +0.027 mm on diameter. Read just the original five observations at twenty millimetre intervals. Then uncover the added sections. Explain what the first inspection would have reported about this particular band.

| Section mm | Nominal diameter mm | Observed diameter mm | Drawing departure mm |
| --- | --- | --- | --- |
| 0 | 32.000 | 32.000 | 0.000 |
| 20 | 31.000 | 31.000 | 0.000 |
| 32 | 30.400 | 30.400 | 0.000 |
| 40 | 30.000 | 30.027 | 0.027 |
| 48 | 29.600 | 29.600 | 0.000 |
| 60 | 29.000 | 29.000 | 0.000 |
| 80 | 28.000 | 28.000 | 0.000 |


### Interpretation

The original grid does intersect the peak on this specimen. Measuring at 40 mm recovers a departure of +0.027 mm. The extra sections at 32 and 48 mm are nominal. This brackets the teaching feature, but the zeros do not establish a general rule about other parts. A sharp contact and a broad contact can average the same narrow feature differently. Record the contact arrangement before comparing inspectors.

## Trial C · Test the coverage of a grid

A teaching master has a triangular band centred at 50 mm. The departure from the straight drawing line tapers to zero 3 mm either side of the centre. The signed peak is -0.050 mm on diameter. Read just the original five observations at twenty millimetre intervals. Then uncover the added sections. Explain what the first inspection would have reported about this particular band.

| Section mm | Nominal diameter mm | Observed diameter mm | Drawing departure mm |
| --- | --- | --- | --- |
| 0 | 32.000 | 32.000 | 0.000 |
| 20 | 31.000 | 31.000 | 0.000 |
| 40 | 30.000 | 30.000 | 0.000 |
| 47 | 29.650 | 29.650 | 0.000 |
| 50 | 29.500 | 29.450 | -0.050 |
| 53 | 29.350 | 29.350 | 0.000 |
| 60 | 29.000 | 29.000 | 0.000 |
| 80 | 28.000 | 28.000 | 0.000 |


### Interpretation

The original grid does not intersect the peak on this specimen. Measuring at 50 mm recovers a departure of -0.050 mm. The extra sections at 47 and 53 mm are nominal. This brackets the teaching feature, but the zeros do not establish a general rule about other parts. A sharp contact and a broad contact can average the same narrow feature differently. Record the contact arrangement before comparing inspectors.

## Exercise · Test the coverage of a grid

A teaching master has a triangular band centred at 60 mm. The departure from the straight drawing line tapers to zero 10 mm either side of the centre. The signed peak is +0.045 mm on diameter. Read just the original five observations at twenty millimetre intervals. Then uncover the added sections. Explain what the first inspection would have reported about this particular band.

| Section mm | Nominal diameter mm | Observed diameter mm | Drawing departure mm |
| --- | --- | --- | --- |
| 0 | 32.000 | 32.000 | 0.000 |
| 20 | 31.000 | 31.000 | 0.000 |
| 40 | 30.000 | 30.000 | 0.000 |
| 50 | 29.500 | 29.500 | 0.000 |
| 60 | 29.000 | 29.045 | 0.045 |
| 70 | 28.500 | 28.500 | 0.000 |
| 80 | 28.000 | 28.000 | 0.000 |


### Worked answer

The original grid does intersect the peak on this specimen. Measuring at 60 mm recovers a departure of +0.045 mm. The extra sections at 50 and 70 mm are nominal. This brackets the teaching feature, but the zeros do not establish a general rule about other parts. A sharp contact and a broad contact can average the same narrow feature differently. Record the contact arrangement before comparing inspectors.
