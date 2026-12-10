---
book: checking-a-machined-taper
chapterSlug: read-the-residual
order: 5
title: "Read the shape between the ends"
description: "Subtract both the drawing line and the measured endpoint chord to separate diameter offset, slope change and middle shape."
draft: false
---

The large and small ends of a mandrel agree with the drawing. At the middle the diameter is 0.040 mm high. Changing the inspection reference to the average of all readings can make the graph look better. It cannot remove the extra material.

This is an illustration. At five M80 stations the measured diameters are 32.000, 31.030, 30.040, 29.030 and 28.000 mm. Subtracting the nominal line gives zero, +0.030, +0.040, +0.030 and zero. A single angle change cannot make a straight line pass through both unchanged endpoints and the positive middle departure.

## Calculate two different residuals

The drawing residual is the observed diameter minus the nominal at the same axial plane. The chord residual is the observed diameter minus the straight-line interpolation between the two measured endpoints. The latter removes a common diameter offset and a linear change of error. Keep both results. A perfect chord plot can describe a straight cone with a completely wrong size or slope.

At a fraction u of the axial span the observed chord is (1 minus u) times measured A plus u times measured B. It passes through the endpoints by construction. If A alone is increased by a known amount, the calculated chord rises by that amount at A, half as much in the middle and zero at B. A bad endpoint can therefore make several good interior readings appear to drift. Recheck both endpoints before treating a residual plot as a physical explanation.

## Separate what moved from why it moved

A high point tied to one angular orientation of the part merits a different investigation from a peak fixed in carriage coordinates after remounting. Label the part, repeat the stations after independent relocation and compare a second suitable measuring method. Observe whether the peak follows the part, the fixture or the selection of a contact height.

A single-sided indicator reading and a diametral residual are different observables. Converting a 0.040 mm diametral increase to a 0.020 mm radial increase assumes a symmetric change about the same axis. A common lateral shift of a circular section affects one-sided height while leaving its diameter unchanged. Bring in axis-referenced evidence if the drawing asks where the surface lies relative to a pilot.

If a chart joins the measured stations with smooth curves, label the joining line as a guide. The measurements establish the observed points. A narrow defect between them might still produce the same plot. Phrase conclusions at the supported level of coverage, with the chosen reference line named in the record.

```figure
type: svg
title: Both ends agree while the middle rises
caption: Diametral residuals of zero, +0.030, +0.040, +0.030 and zero mm at five stations.
alt: Five measured points form a bowed residual profile above the endpoint chord.
viewbox: 0 0 530 240
body:
<path class="lf dsh" d="M55.00 166.00L459.00 166.00"/>
<text class="txs" x="70" y="55">Middle diameter above the endpoint chord</text>
<text class="txs" x="50" y="196">A</text>
<text class="txs" x="452" y="196">B</text>
<path class="la" d="M55.00 166.00L156.00 105.00"/>
<path class="la" d="M156.00 105.00L257.00 85.00"/>
<path class="la" d="M257.00 85.00L358.00 105.00"/>
<path class="la" d="M358.00 105.00L459.00 166.00"/>
<circle class="bxa" cx="55.00" cy="166.00" r="4.00"/>
<circle class="bxa" cx="156.00" cy="105.00" r="4.00"/>
<circle class="bxa" cx="257.00" cy="85.00" r="4.00"/>
<circle class="bxa" cx="358.00" cy="105.00" r="4.00"/>
<circle class="bxa" cx="459.00" cy="166.00" r="4.00"/>
```

```figure
type: layers
title: Subtract the chosen line
caption: Subtract both the drawing line and the measured endpoint chord to separate diameter offset, slope change and middle shape.
- Drawing | Preserves size and rate departures
- Endpoint chord | Removes the measured linear component
- Interior difference | Captures departure at the observed plane
```

## Which straight line belongs on the graph

Two inspectors plot the same series. One plots diameter less drawing size and sees a downward trend. The other plots diameter less the line through the measured ends and sees a central hump. They can both have calculated correctly. The drawing comparison preserves absolute size and rate. The endpoint comparison deliberately removes an overall linear trend so that the remaining departures are easier to see.

Write the measured diameter at the first and last plane on opposite ends of a strip of paper. Halfway along the strip the straight chord predicts their arithmetic mean. At a quarter of the length it predicts three quarters of the first value plus one quarter of the last. That construction works for irregularly spaced stations too. Use the actual fraction of axial span. Taking the row number as the fraction biases the comparison as soon as an observation is skipped or an extra section is added.

An endpoint residual against its own endpoint chord is zero by construction. Printing zeros for A and B in the residual column may reassure a hurried reader, but those zeros do not constitute separate evidence of accurate endpoints. If the A reading is high by twenty micrometres, the chord is high by that amount at A and by ten micrometres at the midpoint. Even a perfectly steady middle measurement will then appear low relative to the misplaced line.

## Identify a useful follow-up observation

One positive centre residual can be produced by extra material at the centre or by endpoint readings that put the comparison line too low. Repeat the endpoints as well as the middle if their reliability is in question. Repeat each at its identified plane. Measuring until the micrometer gives the expected value can conceal the very slope that the inspection was meant to assess.

A broad series of positive residuals across several interior sections is consistent with a convex diameter profile relative to the chord. It does not by itself identify the machining mechanism that produced the profile. A changed measuring orientation, a systematic location error or contact with an irregular region can create a competing explanation. Use a discriminating observation. For instance, a repeat following the same material orientation after remounting tests a different hypothesis from a reading made with the same setup at a neighbouring station.

Suppose the drawing residuals are nearly constant but the chord residuals fluctuate around zero. The near-constant component is relevant to a gauge diameter or size limit. Removing that component from a plot is legitimate for a shape comparison only when the report also preserves the separate size assessment. An attractive residual plot with an automatically centred vertical scale can make a uniformly oversized part appear excellent.

## A paper test for a spreadsheet

Make a synthetic series with a constant positive offset and a perfectly linear additional decline. Every drawing residual is then predictable, while every chord residual should vanish apart from rounding. Next increase just the middle reading by a known amount. Only its chord residual should change if the two endpoint observations remain untouched. Finally increase the first endpoint while keeping all other observed diameters fixed. The derived chord must move at every interior position in proportion to its distance from the other end. These three tests check different dependencies without requiring a separately measured part.

The records below use a triangular departure so its central value and sign can be followed directly. That teaching model describes the numbers in the table. Connecting measured points on a real plot does not establish the surface between them. The release statement should specify the observed planes, the definition of the comparison line and the greatest recorded departure. A separate sentence can state the follow-up position that would best distinguish a narrow local feature from a broad one.


## Trial A · Separate chord and drawing departures

This specimen has an observed A diameter of 32.000 mm and an observed B diameter of 28.000 mm. Recover the straight comparison chord through these actual ends. Compare each interior observation with that chord and with the nominal drawing. In this trial the school sets three independent limits, ±0.030 mm for A size, ±0.035 mm for drop departure and ±0.025 mm for chord departure. Each reported comparison carries a separate assigned allowance of 0.005 mm.

| Station mm | Measured diameter mm | Drawing mm | Endpoint chord mm | Chord departure mm |
| --- | --- | --- | --- | --- |
| 0 | 32.000000 | 32.000 | 32.000000 | 0.000000 |
| 10 | 31.510000 | 31.500 | 31.500000 | 0.010000 |
| 20 | 31.020000 | 31.000 | 31.000000 | 0.020000 |
| 30 | 30.530000 | 30.500 | 30.500000 | 0.030000 |
| 40 | 30.040000 | 30.000 | 30.000000 | 0.040000 |
| 50 | 29.530000 | 29.500 | 29.500000 | 0.030000 |
| 60 | 29.020000 | 29.000 | 29.000000 | 0.020000 |
| 70 | 28.510000 | 28.500 | 28.500000 | 0.010000 |
| 80 | 28.000000 | 28.000 | 28.000000 | 0.000000 |


### Interpretation

The diameter drop departure is +0.000 mm and the midpoint chord departure is +0.040 mm. The A departure is +0.000 mm. Comparing the full assigned intervals with the three limits gives clear, clear, outside, in that order. An interval that straddles the boundary calls for review. An interval wholly outside is evidence of a departure on the stated rule. The straight line between measured ends absorbs both endpoint errors, which explains why the middle comparison can disagree with a drawing residual.

## Trial B · Separate chord and drawing departures

This specimen has an observed A diameter of 32.022 mm and an observed B diameter of 28.022 mm. Recover the straight comparison chord through these actual ends. Compare each interior observation with that chord and with the nominal drawing. In this trial the school sets three independent limits, ±0.030 mm for A size, ±0.035 mm for drop departure and ±0.025 mm for chord departure. Each reported comparison carries a separate assigned allowance of 0.005 mm.

| Station mm | Measured diameter mm | Drawing mm | Endpoint chord mm | Chord departure mm |
| --- | --- | --- | --- | --- |
| 0 | 32.022000 | 32.000 | 32.022000 | 0.000000 |
| 10 | 31.522000 | 31.500 | 31.522000 | 0.000000 |
| 20 | 31.022000 | 31.000 | 31.022000 | 0.000000 |
| 30 | 30.522000 | 30.500 | 30.522000 | 0.000000 |
| 40 | 30.022000 | 30.000 | 30.022000 | 0.000000 |
| 50 | 29.522000 | 29.500 | 29.522000 | 0.000000 |
| 60 | 29.022000 | 29.000 | 29.022000 | 0.000000 |
| 70 | 28.522000 | 28.500 | 28.522000 | 0.000000 |
| 80 | 28.022000 | 28.000 | 28.022000 | 0.000000 |


### Interpretation

The diameter drop departure is +0.000 mm and the midpoint chord departure is +0.000 mm. The A departure is +0.022 mm. Comparing the full assigned intervals with the three limits gives clear, clear, clear, in that order. An interval that straddles the boundary calls for review. An interval wholly outside is evidence of a departure on the stated rule. The straight line between measured ends absorbs both endpoint errors, which explains why the middle comparison can disagree with a drawing residual.

## Trial C · Separate chord and drawing departures

This specimen has an observed A diameter of 32.012 mm and an observed B diameter of 27.984 mm. Recover the straight comparison chord through these actual ends. Compare each interior observation with that chord and with the nominal drawing. In this trial the school sets three independent limits, ±0.030 mm for A size, ±0.035 mm for drop departure and ±0.025 mm for chord departure. Each reported comparison carries a separate assigned allowance of 0.005 mm.

| Station mm | Measured diameter mm | Drawing mm | Endpoint chord mm | Chord departure mm |
| --- | --- | --- | --- | --- |
| 0 | 32.012000 | 32.000 | 32.012000 | 0.000000 |
| 10 | 31.504000 | 31.500 | 31.508500 | -0.004500 |
| 20 | 30.996000 | 31.000 | 31.005000 | -0.009000 |
| 30 | 30.488000 | 30.500 | 30.501500 | -0.013500 |
| 40 | 29.980000 | 30.000 | 29.998000 | -0.018000 |
| 50 | 29.481000 | 29.500 | 29.494500 | -0.013500 |
| 60 | 28.982000 | 29.000 | 28.991000 | -0.009000 |
| 70 | 28.483000 | 28.500 | 28.487500 | -0.004500 |
| 80 | 27.984000 | 28.000 | 27.984000 | 0.000000 |


### Interpretation

The diameter drop departure is +0.028 mm and the midpoint chord departure is -0.018 mm. The A departure is +0.012 mm. Comparing the full assigned intervals with the three limits gives clear, clear, clear, in that order. An interval that straddles the boundary calls for review. An interval wholly outside is evidence of a departure on the stated rule. The straight line between measured ends absorbs both endpoint errors, which explains why the middle comparison can disagree with a drawing residual.

## Exercise · Separate chord and drawing departures

This specimen has an observed A diameter of 31.985 mm and an observed B diameter of 27.997 mm. Recover the straight comparison chord through these actual ends. Compare each interior observation with that chord and with the nominal drawing. In this trial the school sets three independent limits, ±0.030 mm for A size, ±0.035 mm for drop departure and ±0.025 mm for chord departure. Each reported comparison carries a separate assigned allowance of 0.005 mm.

| Station mm | Measured diameter mm | Drawing mm | Endpoint chord mm | Chord departure mm |
| --- | --- | --- | --- | --- |
| 0 | 31.985000 | 32.000 | 31.985000 | 0.000000 |
| 10 | 31.494000 | 31.500 | 31.486500 | 0.007500 |
| 20 | 31.003000 | 31.000 | 30.988000 | 0.015000 |
| 30 | 30.512000 | 30.500 | 30.489500 | 0.022500 |
| 40 | 30.021000 | 30.000 | 29.991000 | 0.030000 |
| 50 | 29.515000 | 29.500 | 29.492500 | 0.022500 |
| 60 | 29.009000 | 29.000 | 28.994000 | 0.015000 |
| 70 | 28.503000 | 28.500 | 28.495500 | 0.007500 |
| 80 | 27.997000 | 28.000 | 27.997000 | 0.000000 |


### Worked answer

The diameter drop departure is -0.012 mm and the midpoint chord departure is +0.030 mm. The A departure is -0.015 mm. Comparing the full assigned intervals with the three limits gives clear, clear, review, in that order. An interval that straddles the boundary calls for review. An interval wholly outside is evidence of a departure on the stated rule. The straight line between measured ends absorbs both endpoint errors, which explains why the middle comparison can disagree with a drawing residual.
