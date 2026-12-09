---
book: inspecting-a-bolt-circle
chapterSlug: recover-the-diameter
order: 5
title: "Recover a diameter from a plug reading"
description: "Infer an apparent pitch diameter from adjacent or alternate plug readings, and test the inference with an independent pair."
draft: false
---

The shift report gives an outside reading of 46.268 mm across adjacent plugs. The drawing asks for a pitch diameter. This is an inverse problem. The instrument did not touch the diameter itself, so the answer depends on a model of how the two holes belong to the pattern.

This is an illustration. The original eight-hole Wattle Creek ring is nominally 100 mm across its centres. The equal plugs are 8.000 mm in the teaching model. Subtract the plug diameter to recover the chord, then divide by the sine of half the included angle. For one 45 degree step the divisor is about 0.382683. The result is very close to 100 mm. Reporting a diameter to the last displayed micrometre would give that rounded input more significance than the observation supports.

```figure
type: svg
title: Which pair supplied the input
alt: Two chords start at H1. The adjacent chord ends at H2, and the alternate chord ends at H3.
caption: Changing the selected pair changes the divisor used to recover pitch diameter.
viewbox: 0 0 420 260
body:
<circle class="lf dsh" cx="144.00" cy="138.00" r="91"/>
<circle class="bxa" cx="144.00" cy="138.00" r="3"/>
<circle class="bxa" cx="235.00" cy="138.00" r="4"/>
<circle class="bxa" cx="208.35" cy="73.65" r="4"/>
<circle class="bxa" cx="144.00" cy="47.00" r="4"/>
<circle class="bxa" cx="79.65" cy="73.65" r="4"/>
<circle class="bxa" cx="53.00" cy="138.00" r="4"/>
<circle class="bxa" cx="79.65" cy="202.35" r="4"/>
<circle class="bxa" cx="144.00" cy="229.00" r="4"/>
<circle class="bxa" cx="208.35" cy="202.35" r="4"/>
<path class="la" d="M235.00 138.00L208.35 73.65"/>
<path class="lf" d="M235.00 138.00L144.00 47.00"/>
<path class="lf dsh" d="M144.00 138.00L235.00 138.00"/>
<path class="lf dsh" d="M144.00 138.00L144.00 47.00"/>
<text class="txs" x="242.0" y="140.0">H1</text>
<text class="txs" x="219.0" y="70.0">H2</text>
<text class="txs" x="138.0" y="35.0">H3</text>
<text class="txs" x="275.0" y="105.0">H1 to H2</text>
<text class="txs" x="275.0" y="128.0">One step</text>
<text class="txs" x="275.0" y="170.0">H1 to H3</text>
<text class="txs" x="275.0" y="193.0">Two steps</text>
```

## Run the calculation in both directions

The [BIZOMAT Bolt Circle Measurement over Pins calculator](/tools/?tool=bolt-circle-pins) accepts the number of holes, common plug diameter, measured outside span and a choice of adjacent or alternate plugs. Its alternate mode covers even counts greater than four. It returns an inferred pitch diameter and the predicted outside span over the most widely separated pair. It assumes equal spacing. It cannot locate the centre relative to the pilot or decide whether any individual hole meets a drawing requirement.

The [tool guide](/tools/bolt-circle-pins/) describes the required measurement and its available modes. Read its output backwards as a check. Select the inferred diameter, calculate the chord for the actual pairing and add back the plug diameter. You should recover the starting reading to rounding precision. That proves the arithmetic was inverted consistently. It cannot prove the input used the right pair because a mistaken pair can also round-trip consistently. Independently inspect the station marks.

Try transcribing the adjacent reading as alternate. The numerator remains the same but the divisor increases to the sine of 45 degrees. The inferred circle shrinks dramatically. The software has correctly answered a different question. Writing both plug identifiers at the time of measurement is cheaper than trying to resolve the ambiguity after the part has left the bench.

## Choose a second observation that could disagree

For a regular circle all independently inferred diameters should agree within the method's uncertainty. Check an alternate pair after an adjacent one, or a direct diametral pair on the eight-hole sample. Sharing H1 between both checks has a practical advantage when access is limited. It also means a single local fault at H1 could affect both results. Choose a disjoint pair as well when the decision depends on identifying local damage.

If the two results disagree, keep the original readings. Averaging first can disguise that they arose from different geometric models. A drop in one adjacent reading might mean one hole moved along a direction that shortens that special chord. A change in plug diameter, an entry error or unequal angular spacing can also masquerade as a size change. Recovering one diameter under a regular-spacing assumption is a useful diagnostic estimate, not a complete fit to eight measured points.

The multiplication factor from span error to inferred diameter error is the reciprocal of the sine divisor. An adjacent reading on a ring with many holes can therefore be a poor way to distinguish a very small change in pitch diameter. A relatively long chord may serve the diagnostic question better even if its reading takes more effort. Compare the whole measurement system, including access and uncertainty, before choosing.

## Keep the quantities in separate fields

A record with columns for observed outside span, actual plug diameter, inferred pitch diameter and predicted widest span is easier to audit than a column simply labelled “diameter”. Keep calculated fields visually distinct from measurements. If the widest span was subsequently measured as well, add another observed field and show the difference from prediction. The evidence improves because someone actually made a new observation.

Consider two plates that give identical adjacent spans. One may be a complete regular circle shifted relative to its pilot. Another may have a single correct pair on an otherwise irregular pattern. A single inference cannot separate these possibilities. That limitation should influence the wording of the finding. Report the apparent pitch diameter for the named pair under the equal-spacing assumption, then identify what coordinate or longer-span check comes next.

## Calculator verification sheet

Use the common 8.000 mm plug input for each independent trial below. The first four rows compare modes on a 100 mm circle. Two include a deliberate positive 0.020 mm span change before display rounding. The six-station rows use 96 mm, the seven-station row uses 102 mm and the final twelve-station pair uses 100 mm with a negative 0.015 mm change. Values are calculated from the displayed span. The last column compares the inference with the generating diameter.
| Count | Mode | Observed span | Inferred diameter | Predicted widest | Difference |
| --- | --- | --- | --- | --- | --- |
| 8 | adjacent | 46.268 | 99.999 | 107.999 | -0.001 |
| 8 | alternate | 78.711 | 100.000 | 108.000 | 0.000 |
| 8 | adjacent | 46.288 | 100.051 | 108.051 | 0.051 |
| 8 | alternate | 78.731 | 100.029 | 108.029 | 0.029 |
| 6 | adjacent | 56.000 | 96.000 | 104.000 | 0.000 |
| 6 | alternate | 91.138 | 95.999 | 103.999 | -0.001 |
| 7 | adjacent | 52.256 | 102.000 | 107.442 | 0.000 |
| 12 | adjacent | 33.867 | 99.942 | 107.942 | -0.058 |
| 12 | alternate | 57.985 | 99.970 | 107.970 | -0.030 |

The two positive-change trials use equal changes to the span but create unequal changes in the recovered diameter. Read the difference column in pairs and explain the difference from the sine divisor rather than attributing it to inconsistent calculator rounding. Repeat using an additional decimal place on a nominal span and observe how the round-trip changes.

The seven-station trial also illustrates that widest outside span and inferred pitch diameter are separate outputs. Their numerical order depends on the plug size and the geometric shortfall of the widest chord. Do not rely on one always being the larger number. Identify the output by its definition.

On the six-station trial the adjacent centre chord is exactly half of the pitch diameter. This convenient independent check follows from a sixty-degree central angle and an equilateral triangle of two radii and one chord. A result that fails this case deserves investigation even when more complex cases agree with a spreadsheet written by the same person. The geometric check uses a different route to the answer.

```figure
type: layers
title: Inverse calculation for consecutive plugs
caption: Subtract the plug diameter before applying the angle factor.
- Reading | 46.268 mm across the far sides
- Chord | 38.268 mm between centres
- Divisor | Sine of 22.5 degrees
```

```figure
type: layers
title: Evidence behind the predicted widest span
caption: Prediction and observation belong in separate fields.
- Assumed | Regular angular spacing
- Inferred | Pitch diameter from the named pair
- Predicted | Widest span available on that assumed ring
```

## Investigate a diameter that depends on the pair

A technician measures H1 to H3 and H5 to H7 using the alternate mode. The first span reads 78.711 mm, the second 78.781 mm. Both readings use the same equal plugs on the same eight-hole plate. Their difference of 0.070 mm maps to a difference of approximately 0.099 mm in apparent diameter. A common error in the entered plug diameter would move both inferred diameters in the same direction and cannot by itself explain their difference. Look for something that changes with the selected pair or with the measurement sequence.

Inspect the early and late readings in their original order. If all early readings on several different pairs are small and all late readings large, time or handling may be a better explanation than a particular hole. Interleave the pairs on a repeat run. A sequence such as first pair, second pair, second pair, first pair lets you observe some order effects without confusing every change of time with a change of pair. Record the individual values. If averaging is justified later, the original order still exists for diagnosis.

Next reconstruct the two chords from measured coordinates. If the coordinate-based separation also changes between these two pairs, investigate relative hole positions. If only the plug reading changes, concentrate on the plug arrangement, height, fit and contact direction. A disagreement between methods can guide the next observation even before either method has sufficient uncertainty performance for formal release.

Regularity is a strong assumption. A pair can yield exactly the nominal apparent diameter while both holes are in the wrong places relative to neighbouring stations. Reflecting both stations across the centre preserves their chord. Sliding both by the same vector preserves it too. Altering their common radius and their angular separation in compensating directions can also preserve it. A successful inverse result is evidence about a named pair under an explicit model. It does not estimate all the independent position errors of eight points.

## Recognise inputs outside the calculator model

A three-step reading on the original eight-hole ring is a valid observation. The calculator's adjacent and alternate modes describe one and two intervals. Neither describes this three-step reading. Use the general chord equation with three intervals and document it as a separate calculation. Selecting alternate merely because it gives the nearest answer introduces an avoidable modelling error.

The same distinction applies to a reading taken across two unequal pins or across two arcs at differing axial heights. The calculator expects a common plug diameter and a span with a particular physical meaning. Resolve the arrangement before invoking the calculation. If useful, calculate a separate ideal estimate and state exactly how it differs from the actual observation. The ideal estimate can prompt a better measurement without becoming a fictitious result on the inspection sheet.

A negative centre chord after subtracting plug diameter is physically impossible for two distinct separated centres under this model. An input smaller than the plug diameter should trigger an investigation of units, spelling of the quantity and contact type. For example a clearance *between* the near plug surfaces can be a positive, perfectly legitimate reading that is too small to use as an outside span. Do not force the field to accept it by removing a sign or reversing the subtraction.

## Audit a result copied from the tool

The tool can produce a valid numerical result while the inspection sheet has an incorrect mapping. One common transfer error is to paste the predicted widest span into the field for pitch diameter. On an even ring the resulting difference is exactly one plug diameter. Look for that signature before suspecting a large machining error. A second common mistake is to paste an unrounded intermediate chord into a field intended for the outside measurement. In that case the error is amplified by the inverse sine factor and changes with station count.

Prepare a small verification slip for the eight-hole case containing the input count, common plug size, pairing mode and a measured span. Leave space for both output definitions. A second reader should be able to run the calculation from the slip and recover the values printed on the report. If the reader needs to ask which button was selected, a critical model input has gone missing from the permanent record.

The tool does not need a part serial number to perform arithmetic. The inspection record does. When two similar plates are checked consecutively it is easy to retain the previous screen's output and attach it to the next part. Record one independently recognisable pairing or raw reading against each serial number before exporting results. This simple connection between physical identity and numerical evidence matters more than the convenience of the export format.

## Exercise and worked answer

A calibration exercise provides an independent six-station coupon with a 96 mm pitch diameter and equal 8 mm plugs. A trainee records an adjacent outside span of 56.020 mm. A second inspector records an alternate outside span of 91.138 mm. Recover the apparent diameter from each pair, predict the widest outside span from each result and explain what the discrepancy establishes. Assume all readings are millimetres and the registered calculator modes are applicable.

On the adjacent pair the centre chord is 48.020 mm and the half angle is thirty degrees. Dividing by one half gives 96.040 mm. For an even six-station ring the widest pair is diametral, so its predicted outside span is 104.040 mm. On the alternate pair the centre chord is 83.138 mm and the half angle is sixty degrees. Dividing by the sine of sixty degrees gives about 96.000 mm, predicting about 104.000 mm over the widest plugs. Use the unrounded sine when calculating.

The two inferences disagree by about 0.040 mm. That is a statement about the observed pair calculations. To decide whether it is significant, inspect the uncertainty of both measurements, the physical station identifiers and any shared plug effects. A direct reading on a diametral pair has a unity sine divisor and provides a useful independent observation if the measuring frame has adequate access. Record it as measured once taken. Until then both widest values are predictions derived from different pairs.
