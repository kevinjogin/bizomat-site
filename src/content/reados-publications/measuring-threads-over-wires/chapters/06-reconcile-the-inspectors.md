---
book: measuring-threads-over-wires
chapterSlug: reconcile-the-inspectors
order: 6
title: "Reconcile the inspectors"
description: "Pair observations from two wire sets and use their predicted span difference to diagnose a disagreement."
draft: false
---

Two inspectors are asked to settle the argument by averaging their raw slips. The average, 19.826 mm, belongs to neither measuring arrangement. It could describe a hypothetical intermediate set of wires, but no such measurement occurred. First convert both records into the same physical quantity or predict the expected difference between the raw readings.

This is an illustration. At identical station, orientation, thread form and pitch on the training screw, B minus A should equal three times the actual wire diameter difference. The pitch term cancels because it is common. The unknown thread diameter cancels for the same reason. Subtract the predicted 0.150 mm from the observed span difference. This paired residual is a powerful check precisely because it eliminates the quantity the two people are trying to measure.

## Read residuals as evidence

A residual close to zero at every station means that the sets and readings are mutually consistent under the assumed geometry. It cannot exclude a common offset on both instruments or a common wrong pitch. A roughly constant nonzero residual suggests a difference affecting one entire series. A changing residual may instead reveal a mismatch of stations or contact conditions. A single large residual deserves a check of the original entry before anyone changes the machine.

When plotting the residual, put material position on the horizontal axis. Plotting it against observation order gives a misleading pattern if one inspector worked from the opposite end. Preserve both fields and compare by physical identity. A missing observation must remain missing. Sliding all subsequent rows up by one place to complete a table can create a smooth artificial discrepancy that looks remarkably like a real trend.

## Exchange one factor at a time

Imagine two inspectors each using their own instrument and their own wires. A discrepancy between their reports confounds the people, instruments and sets. Repeating the comparison after exchanging just the wire sets helps distinguish an effect that follows the set from one that stays with an instrument or setup. Repeating under independent observation of the station tests another possibility. The order and conditions must be recorded for any exchange to have diagnostic value.

If the difference follows a wire case, look at identity and calibration as well as physical condition. If it stays with one instrument, examine its check against a suitable reference and the measurement conditions. If it appears only on one part orientation, investigate whether the intended contacts were recoverable there. The paired test suggests where evidence is missing. It cannot certify any single cause from a pattern alone.

A final reconciliation should retain both raw slips, both set identities and both reduced results. Add one sentence naming the remaining signed discrepancy and the independent observation used to assess it. A copied average erases the ability to reconstruct which input changed. A clear paired record lets the next shift reproduce the result even when the two raw numbers initially seem incompatible.

Review the preceding method in [Recover the pitch diameter](/reados/publications/measuring-threads-over-wires/recover-pitch-diameter/).

```figure
type: layers
title: Compare two slips
caption: Pair observations from two wire sets and use their predicted span difference to diagnose a disagreement.
- Predicted | Three times the wire change for this thread
- Observed | Subtract spans at the same physical section
- Residual | Investigate any unexplained difference
```

```figure
type: svg
title: A station-dependent disagreement
caption: Residual mm against position mm in the a station-dependent disagreement worksheet. Lines connect simulated observations.
alt: The plotted values range from -0.01400 to 0.01400. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Residual mm</text>
<text class="txs" x="12" y="73">0.0174</text>
<text class="txs" x="12" y="178">-0.0174</text>
<text class="txs" x="82" y="193">0.00</text>
<text class="txs" x="419" y="193">28.00</text>
<text class="txs" x="172" y="220">Position mm</text>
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

## A blind check on the pairing

Give a colleague two copies of one clean traverse and conceal the set headings. On the second copy increase every span by exactly 0.150 mm. Subtract by material station and recover the constant signature. Now interchange two adjacent entries on the second copy without changing either value. Two opposite residuals generally appear if the local thread size changes between the stations. Their sum may still vanish. Summing the sheet therefore checks a different claim from verifying every pair.

If either reordered pair happens to have identical values, the exchange may be invisible numerically. Keep the station and orientation identifiers independently of the measurements. Arithmetic cannot recover an identity that was never recorded when multiple rows happen to carry the same value.


## Record A · A predicted disagreement

Pair two observations at each material section. Inspector A used 0.850 mm wires and inspector B used 0.900 mm wires. Both used the same specified pitch and included angle. Predict B minus A before looking at the measured differences. Subtract that predicted change from each observed change. The remaining discrepancy is the quantity to investigate. A raw disagreement of fifteen hundredths of a millimetre can be completely consistent with agreement about the screw.

| Position mm | Span A mm | Span B mm | B minus A mm | Paired residual mm | Reduced A mm | Reduced B mm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 19.743962 | 19.893962 | 0.15000 | 0.00000 | 18.49300 | 18.49300 |
| 2 | 19.744962 | 19.894962 | 0.15000 | 0.00000 | 18.49400 | 18.49400 |
| 4 | 19.745962 | 19.895962 | 0.15000 | 0.00000 | 18.49500 | 18.49500 |
| 6 | 19.746962 | 19.896962 | 0.15000 | 0.00000 | 18.49600 | 18.49600 |
| 8 | 19.747962 | 19.897962 | 0.15000 | 0.00000 | 18.49700 | 18.49700 |
| 10 | 19.748962 | 19.898962 | 0.15000 | 0.00000 | 18.49800 | 18.49800 |
| 12 | 19.749962 | 19.899962 | 0.15000 | 0.00000 | 18.49900 | 18.49900 |
| 14 | 19.750962 | 19.900962 | 0.15000 | 0.00000 | 18.50000 | 18.50000 |
| 16 | 19.751962 | 19.901962 | 0.15000 | 0.00000 | 18.50100 | 18.50100 |
| 18 | 19.752962 | 19.902962 | 0.15000 | 0.00000 | 18.50200 | 18.50200 |
| 20 | 19.753962 | 19.903962 | 0.15000 | 0.00000 | 18.50300 | 18.50300 |
| 22 | 19.754962 | 19.904962 | 0.15000 | 0.00000 | 18.50400 | 18.50400 |
| 24 | 19.755962 | 19.905962 | 0.15000 | 0.00000 | 18.50500 | 18.50500 |
| 26 | 19.756962 | 19.906962 | 0.15000 | 0.00000 | 18.50600 | 18.50600 |
| 28 | 19.757962 | 19.907962 | 0.15000 | 0.00000 | 18.50700 | 18.50700 |


### Interpretation

All paired discrepancies vanish within the shown precision. Each inspector would report the same pitch diameter even though every span differs. This cross-check supports the arithmetic and record matching. Two agreeing interpretations could still share an incorrect pitch or flank angle.

## Record B · A common instrument offset

Keep the same two sets. This time one inspector used a second instrument. Is the additional disagreement stable across the whole traverse? Work out whether a change of nine micrometres in indicated span could explain the pairs and name a check that could distinguish an instrument effect from an incorrectly identified wire diameter.

| Position mm | Span A mm | Span B mm | B minus A mm | Paired residual mm | Reduced A mm | Reduced B mm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 19.743962 | 19.902962 | 0.15900 | 0.00900 | 18.49300 | 18.50200 |
| 2 | 19.744962 | 19.903962 | 0.15900 | 0.00900 | 18.49400 | 18.50300 |
| 4 | 19.745962 | 19.904962 | 0.15900 | 0.00900 | 18.49500 | 18.50400 |
| 6 | 19.746962 | 19.905962 | 0.15900 | 0.00900 | 18.49600 | 18.50500 |
| 8 | 19.747962 | 19.906962 | 0.15900 | 0.00900 | 18.49700 | 18.50600 |
| 10 | 19.748962 | 19.907962 | 0.15900 | 0.00900 | 18.49800 | 18.50700 |
| 12 | 19.749962 | 19.908962 | 0.15900 | 0.00900 | 18.49900 | 18.50800 |
| 14 | 19.750962 | 19.909962 | 0.15900 | 0.00900 | 18.50000 | 18.50900 |
| 16 | 19.751962 | 19.910962 | 0.15900 | 0.00900 | 18.50100 | 18.51000 |
| 18 | 19.752962 | 19.911962 | 0.15900 | 0.00900 | 18.50200 | 18.51100 |
| 20 | 19.753962 | 19.912962 | 0.15900 | 0.00900 | 18.50300 | 18.51200 |
| 22 | 19.754962 | 19.913962 | 0.15900 | 0.00900 | 18.50400 | 18.51300 |
| 24 | 19.755962 | 19.914962 | 0.15900 | 0.00900 | 18.50500 | 18.51400 |
| 26 | 19.756962 | 19.915962 | 0.15900 | 0.00900 | 18.50600 | 18.51500 |
| 28 | 19.757962 | 19.916962 | 0.15900 | 0.00900 | 18.50700 | 18.51600 |


### Interpretation

There is a uniform residual of positive nine micrometres after accounting for wire size. A scale offset is consistent with this pattern, as is a common wire identity error within one set. Repeat against an independent reference and exchange sets under controlled conditions before attributing the discrepancy to either inspector.

## Record C · A station-dependent disagreement

The two operators traversed the screw in opposite directions. The sheet has already been sorted by stated material position. Find the position where the two reduced results agree, then compare the signs of the residuals at the ends. Test the suggestion that correcting one wire certificate by a fixed amount will reconcile the whole series.

| Position mm | Span A mm | Span B mm | B minus A mm | Paired residual mm | Reduced A mm | Reduced B mm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 19.743962 | 19.879962 | 0.13600 | -0.01400 | 18.49300 | 18.47900 |
| 2 | 19.744962 | 19.882962 | 0.13800 | -0.01200 | 18.49400 | 18.48200 |
| 4 | 19.745962 | 19.885962 | 0.14000 | -0.01000 | 18.49500 | 18.48500 |
| 6 | 19.746962 | 19.888962 | 0.14200 | -0.00800 | 18.49600 | 18.48800 |
| 8 | 19.747962 | 19.891962 | 0.14400 | -0.00600 | 18.49700 | 18.49100 |
| 10 | 19.748962 | 19.894962 | 0.14600 | -0.00400 | 18.49800 | 18.49400 |
| 12 | 19.749962 | 19.897962 | 0.14800 | -0.00200 | 18.49900 | 18.49700 |
| 14 | 19.750962 | 19.900962 | 0.15000 | 0.00000 | 18.50000 | 18.50000 |
| 16 | 19.751962 | 19.903962 | 0.15200 | 0.00200 | 18.50100 | 18.50300 |
| 18 | 19.752962 | 19.906962 | 0.15400 | 0.00400 | 18.50200 | 18.50600 |
| 20 | 19.753962 | 19.909962 | 0.15600 | 0.00600 | 18.50300 | 18.50900 |
| 22 | 19.754962 | 19.912962 | 0.15800 | 0.00800 | 18.50400 | 18.51200 |
| 24 | 19.755962 | 19.915962 | 0.16000 | 0.01000 | 18.50500 | 18.51500 |
| 26 | 19.756962 | 19.918962 | 0.16200 | 0.01200 | 18.50600 | 18.51800 |
| 28 | 19.757962 | 19.921962 | 0.16400 | 0.01400 | 18.50700 | 18.52100 |


### Interpretation

The residual changes sign at the middle and varies with axial position. One constant wire diameter error cannot explain that shape. Check whether the two traverses really sampled the same marked sections, orientation and contact conditions. Plot signed residual against position before deciding which observation to repeat.

## Exercise · A one-row transcription error

The inspection lead suspects one copied digit. Find the offending pair using the expected change between sets. Identify which entries on the original slips you would retrieve before repeating a measurement. Explain whether averaging the differences over the whole traverse would preserve the evidence needed to investigate the suspected error.

| Position mm | Span A mm | Span B mm | B minus A mm | Paired residual mm | Reduced A mm | Reduced B mm |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 19.743962 | 19.893962 | 0.15000 | 0.00000 | 18.49300 | 18.49300 |
| 2 | 19.744962 | 19.894962 | 0.15000 | 0.00000 | 18.49400 | 18.49400 |
| 4 | 19.745962 | 19.895962 | 0.15000 | 0.00000 | 18.49500 | 18.49500 |
| 6 | 19.746962 | 19.896962 | 0.15000 | 0.00000 | 18.49600 | 18.49600 |
| 8 | 19.747962 | 19.897962 | 0.15000 | 0.00000 | 18.49700 | 18.49700 |
| 10 | 19.748962 | 19.898962 | 0.15000 | 0.00000 | 18.49800 | 18.49800 |
| 12 | 19.749962 | 19.899962 | 0.15000 | 0.00000 | 18.49900 | 18.49900 |
| 14 | 19.750962 | 19.900962 | 0.15000 | 0.00000 | 18.50000 | 18.50000 |
| 16 | 19.751962 | 19.931962 | 0.18000 | 0.03000 | 18.50100 | 18.53100 |
| 18 | 19.752962 | 19.902962 | 0.15000 | 0.00000 | 18.50200 | 18.50200 |
| 20 | 19.753962 | 19.903962 | 0.15000 | 0.00000 | 18.50300 | 18.50300 |
| 22 | 19.754962 | 19.904962 | 0.15000 | 0.00000 | 18.50400 | 18.50400 |
| 24 | 19.755962 | 19.905962 | 0.15000 | 0.00000 | 18.50500 | 18.50500 |
| 26 | 19.756962 | 19.906962 | 0.15000 | 0.00000 | 18.50600 | 18.50600 |
| 28 | 19.757962 | 19.907962 | 0.15000 | 0.00000 | 18.50700 | 18.50700 |


### Worked answer

Only the pair at 16 mm has a residual of positive 0.030 mm. The neighbouring pairs agree. Recover the written and electronic source values before touching the part. A transcription error fits the evidence, but the table alone cannot distinguish it from a local contact problem during one observation.
