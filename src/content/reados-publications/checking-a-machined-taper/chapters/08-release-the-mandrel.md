---
book: checking-a-machined-taper
chapterSlug: release-the-mandrel
order: 8
title: "Release the mandrel"
description: "Apply separate checks to reference diameter, diameter drop and the intermediate sections, and record the controlling observation."
draft: false
---

The final line on a release card says “check taper”. A reader has no way to tell whether the signature concerns an included angle, one measured diameter, contact with a sleeve or the entire machined surface. A useful release identifies exactly which features were checked.

This is an illustration. Reed Bank requires a named A diameter, the drop over the 80 mm span and departures at three intermediate planes from the line joining the measured endpoint diameters. These are discrete instructional checks. They do not establish an entire continuous form tolerance or approve a production machine interface.

## Preserve separate evidence for separate claims

Give the serial number, drawing revision, direction from A, measuring method and date. Keep original section readings before fitting any line or applying rounding. Report the three intermediate positions by their actual coordinates. If a measurement is absent, keep the row and the reason. A zero residual has a specific numerical meaning and cannot substitute for a missing observation.

For the size check compare A with 32.000 mm. For the drop subtract B from A and compare with 4.000 mm. For an interior residual interpolate between measured endpoints at the appropriate fraction of the span. Passing one condition does not imply passing either of the others. An ideal straight but uniformly oversized cone is the quickest counterexample.

## Write the next action into the disposition

If measured size alone is questionable, independently establish the reference plane and size. If one middle section is high, repeat its location and obtain neighbouring sections. If the reported problem is seating on a specific master, identify the master and test conditions before translating it into a claim about slope. Specify which uncertainty or missing reading prevents a decision.

A change of fixture or datum discovered during a repeat may invalidate more than one row. If all stations were measured from the wrong face of a collar, reconstruct the coordinates or repeat the affected work. Preserve the first record and the reason for revision. Mixing seven observations from an invalid frame with one good repeat can create a plausible-looking result that no physical setup ever produced.

Short reports can still be precise. Name the controlling station, the measured difference, its bound, the limit and the outstanding decision owner. A concession for use on one teaching assembly should carry its own scope and identity. It has a different meaning from evidence that the original drawing requirement was satisfied.

```figure
type: svg
title: Read the entire interval
caption: Teaching comparison with an upper boundary. Check a lower boundary independently where applicable.
alt: One interval clears the upper boundary, one crosses it and one lies beyond it.
viewbox: 0 0 530 240
body:
<path class="lf dsh" d="M330.00 36.00L330.00 194.00"/>
<text class="txs" x="286" y="221">Upper limit</text>
<text class="txs" x="26" y="70">Clear</text>
<path class="la" d="M112.00 66.00L224.00 66.00"/>
<circle class="bxa" cx="168.00" cy="66.00" r="4.00"/>
<text class="txs" x="26" y="115">Review</text>
<path class="la" d="M251.00 111.00L357.00 111.00"/>
<circle class="bxa" cx="304.00" cy="111.00" r="4.00"/>
<text class="txs" x="26" y="163">Beyond</text>
<path class="la" d="M353.00 159.00L450.00 159.00"/>
<circle class="bxa" cx="401.50" cy="159.00" r="4.00"/>
```

```figure
type: layers
title: Three decisions on the mandrel
caption: Apply separate checks to reference diameter, diameter drop and the intermediate sections, and record the controlling observation.
- Reference size | Compare A with 32 mm
- Drop | Compare A minus B with 4 mm
- Interior shape | Compare each observed diameter with the endpoint chord
```

## A release meeting with three numbers on the board

The inspection lead writes the three questions separately. Is the diameter at A within its stated interval? Is the change in diameter across the span acceptable? Are all observed interior sections close enough to the line through the actual ends? Each question names a different characteristic. A single statement saying taper good leaves the reader guessing which characteristics were assessed.

Start with the outside of each measurement interval. For a symmetric limit and a signed departure the greatest possible absolute departure within the assigned interval is the absolute observed value plus the assigned allowance. If that reaches the limit exactly, this teaching rule accepts equality. An interval wholly beyond the acceptable range supports an outside decision. Between those cases lies review. Review is a definite disposition with an outstanding action, not a numerical value to be averaged with the other results.

For example, the midpoint of the mandrel measuring 31.982 at A and 27.970 at B has an endpoint chord diameter of 29.976 mm. A measured midpoint of 29.999 mm looks almost exactly equal to the drawing diameter. It nevertheless lies 0.023 mm above the measured chord. With a 0.005 mm allowance against a 0.025 mm limit, the upper end is 0.028 mm. The comparison requires review. This is a particularly instructive example because a nominal-looking middle diameter can hide the controlling observation.

## Decide what a repeat could change

Repeating every measurement by habit can waste time and make the record harder to interpret. If the interior residual controls, its calculated value depends on both endpoint diameters, the interior diameter and the interpolation fraction. Inspect these dependencies before choosing a repeat. An independent location check may show that the middle diameter was taken slightly away from its specified plane. An endpoint repeat may move the chord even when the middle observation reproduces.

Give the repeat its own setup identifier. Preserve the original record and identify which new information changed the decision. If the two observations disagree beyond the assigned repeat behaviour, investigate the method. Selecting the reading that allows release is not an uncertainty assessment. Averaging may be justified by a defined measurement procedure for equivalent repeated observations, but readings from different planes or inconsistent setups do not become equivalent when averaged.

A finished report can be short. One sentence identifies the mandrel, drawing and reference plane. A compact table states the observed departure, allowance, limit and decision for each characteristic. A final sentence identifies the controlling station and follow-up owner. The raw sheet and sketch remain available for a reviewer who needs to reconstruct the calculation.

## Describe the scope of a decision

Passing the checks specified for this teaching mandrel supports release against those particular checks. It does not establish a full form tolerance between every observed plane. It does not prove that an unidentified mating component will seat at the predicted projection. If the actual requirement concerns a complete tool interface, the drawing and responsible engineering authority must specify the additional evidence.

When a new observation changes the result from review to clear, name the affected characteristic in the revised disposition. When the result remains outside, distinguish the observation from a cause such as wear or misalignment. A report that identifies a repeatable central departure without guessing its origin is easier to act on than a report that blames a process before competing explanations have been tested.


## Trial A · Review a release record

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

## Trial B · Review a release record

This specimen has an observed A diameter of 32.018 mm and an observed B diameter of 28.018 mm. Recover the straight comparison chord through these actual ends. Compare each interior observation with that chord and with the nominal drawing. In this trial the school sets three independent limits, ±0.030 mm for A size, ±0.035 mm for drop departure and ±0.025 mm for chord departure. Each reported comparison carries a separate assigned allowance of 0.005 mm.

| Station mm | Measured diameter mm | Drawing mm | Endpoint chord mm | Chord departure mm |
| --- | --- | --- | --- | --- |
| 0 | 32.018000 | 32.000 | 32.018000 | 0.000000 |
| 10 | 31.518000 | 31.500 | 31.518000 | 0.000000 |
| 20 | 31.018000 | 31.000 | 31.018000 | 0.000000 |
| 30 | 30.518000 | 30.500 | 30.518000 | 0.000000 |
| 40 | 30.018000 | 30.000 | 30.018000 | 0.000000 |
| 50 | 29.518000 | 29.500 | 29.518000 | 0.000000 |
| 60 | 29.018000 | 29.000 | 29.018000 | 0.000000 |
| 70 | 28.518000 | 28.500 | 28.518000 | 0.000000 |
| 80 | 28.018000 | 28.000 | 28.018000 | 0.000000 |


### Interpretation

The diameter drop departure is +0.000 mm and the midpoint chord departure is +0.000 mm. The A departure is +0.018 mm. Comparing the full assigned intervals with the three limits gives clear, clear, clear, in that order. An interval that straddles the boundary calls for review. An interval wholly outside is evidence of a departure on the stated rule. The straight line between measured ends absorbs both endpoint errors, which explains why the middle comparison can disagree with a drawing residual.

## Trial C · Review a release record

This specimen has an observed A diameter of 31.982 mm and an observed B diameter of 27.970 mm. Recover the straight comparison chord through these actual ends. Compare each interior observation with that chord and with the nominal drawing. In this trial the school sets three independent limits, ±0.030 mm for A size, ±0.035 mm for drop departure and ±0.025 mm for chord departure. Each reported comparison carries a separate assigned allowance of 0.005 mm.

| Station mm | Measured diameter mm | Drawing mm | Endpoint chord mm | Chord departure mm |
| --- | --- | --- | --- | --- |
| 0 | 31.982000 | 32.000 | 31.982000 | 0.000000 |
| 10 | 31.486250 | 31.500 | 31.480500 | 0.005750 |
| 20 | 30.990500 | 31.000 | 30.979000 | 0.011500 |
| 30 | 30.494750 | 30.500 | 30.477500 | 0.017250 |
| 40 | 29.999000 | 30.000 | 29.976000 | 0.023000 |
| 50 | 29.491750 | 29.500 | 29.474500 | 0.017250 |
| 60 | 28.984500 | 29.000 | 28.973000 | 0.011500 |
| 70 | 28.477250 | 28.500 | 28.471500 | 0.005750 |
| 80 | 27.970000 | 28.000 | 27.970000 | 0.000000 |


### Interpretation

The diameter drop departure is +0.012 mm and the midpoint chord departure is +0.023 mm. The A departure is -0.018 mm. Comparing the full assigned intervals with the three limits gives clear, clear, review, in that order. An interval that straddles the boundary calls for review. An interval wholly outside is evidence of a departure on the stated rule. The straight line between measured ends absorbs both endpoint errors, which explains why the middle comparison can disagree with a drawing residual.

## Exercise · Review a release record

This specimen has an observed A diameter of 32.010 mm and an observed B diameter of 27.960 mm. Recover the straight comparison chord through these actual ends. Compare each interior observation with that chord and with the nominal drawing. In this trial the school sets three independent limits, ±0.030 mm for A size, ±0.035 mm for drop departure and ±0.025 mm for chord departure. Each reported comparison carries a separate assigned allowance of 0.005 mm.

| Station mm | Measured diameter mm | Drawing mm | Endpoint chord mm | Chord departure mm |
| --- | --- | --- | --- | --- |
| 0 | 32.010000 | 32.000 | 32.010000 | 0.000000 |
| 10 | 31.501750 | 31.500 | 31.503750 | -0.002000 |
| 20 | 30.993500 | 31.000 | 30.997500 | -0.004000 |
| 30 | 30.485250 | 30.500 | 30.491250 | -0.006000 |
| 40 | 29.977000 | 30.000 | 29.985000 | -0.008000 |
| 50 | 29.472750 | 29.500 | 29.478750 | -0.006000 |
| 60 | 28.968500 | 29.000 | 28.972500 | -0.004000 |
| 70 | 28.464250 | 28.500 | 28.466250 | -0.002000 |
| 80 | 27.960000 | 28.000 | 27.960000 | 0.000000 |


### Worked answer

The diameter drop departure is +0.050 mm and the midpoint chord departure is -0.008 mm. The A departure is +0.010 mm. Comparing the full assigned intervals with the three limits gives clear, outside, clear, in that order. An interval that straddles the boundary calls for review. An interval wholly outside is evidence of a departure on the stated rule. The straight line between measured ends absorbs both endpoint errors, which explains why the middle comparison can disagree with a drawing residual.
