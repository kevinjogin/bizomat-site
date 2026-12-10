---
book: indexing-without-losing-a-division
chapterSlug: inspect-the-marks
order: 7
title: "Inspect the finished marks"
description: "Recover mark centres across angular zero and compare the absolute station positions and adjacent gaps with a keyed reference."
draft: false
---

A wide engraved line has two edges. One observer follows its leading edge and another uses the apparent centre. Their answers can differ on a perfect indexing setup. The inspection instruction must identify the feature being measured and the reference used to establish zero.

This is an illustration. A test mark crosses the zero ray of the D24. Its two edge readings are 359.980 and 0.020 degrees. A direct arithmetic average gives 180 degrees. To form a local pair, write the second reading as 360.020. The centre is 360.000, equivalent to zero, and the observed angular width is 0.040 degrees.

## Retain the edge record

For a narrow mark well away from the wrap, the same construction is ordinary arithmetic. At station one, edges 14.985 and 15.035 give centre 15.010. The station departure is positive 0.010 degrees if the independent keyed reference has already been established. The mark width is 0.050 degrees. Width and displacement are different characteristics even though both use angular units.

A second observation with a separately established work reference helps detect a common offset. Re-reading the same edge coordinates from a saved screenshot checks transcription and interpretation. It cannot reveal that the fixture zero was set to the first engraved line instead of the keyed ray. Store the original observations and record how the physical reference was recovered.

```figure
type: svg
title: Tick centre across angular zero
caption: Unwrap the second edge before averaging. The midpoint belongs close to zero.
alt: Two edges just before and after zero appear on a locally unwrapped angular scale.
viewbox: 0 0 530 240
body:
<path class="lf" d="M65.00 142.00L462.00 142.00"/>
<path class="la" d="M159.00 110.00L159.00 167.00"/>
<path class="lf dsh" d="M264.00 77.00L264.00 172.00"/>
<path class="la" d="M369.00 110.00L369.00 167.00"/>
<text class="txs" x="107" y="193">359.980°</text>
<text class="txs" x="224" y="61">360.000°</text>
<text class="txs" x="334" y="193">360.020°</text>
```

```figure
type: layers
title: Recover a mark centre
caption: Recover mark centres across angular zero and compare the absolute station positions and adjacent gaps with a keyed reference.
- Unwrap | Put both edges on the same local angular scale
- Average | Locate the centre between the edges
- Reference | Compare with the independently keyed target
```

## Preserve the direction across zero

When two edges straddle zero, choose the local unwrapping consistent with the expected narrow line and the specified viewing direction. Subtract the first edge from the unwrapped second edge to obtain width. An apparent width close to a full revolution signals an unwrapping or ordering problem. Check the captured edge identities before using its midpoint.

A second reader can then reconstruct both the width and centre from the raw record. Keeping only the midpoint discards evidence of unusually broad or asymmetric marks. An apparently shifted centre on a very broad mark may warrant an edge-quality review even when the crank ledger contains no corresponding discrepancy.


## Trial A · Recover mark centres from edges

A second observer measured both edges of each D24 mark from the keyed reference. The classroom record has a common angular offset of +0 thousandths of a degree and additional local shifts at S8 and S9. Cover the final two columns. Unwrap edges, find centres, compare them with their keyed targets and then difference adjacent departures. The gap in row zero runs from S23 to S0 across the wrap.

| Station | First edge degrees | Second edge degrees | Centre departure degrees | Incoming gap departure degrees |
| --- | --- | --- | --- | --- |
| 0 | 359.980 | 0.020 | 0.000 | 0.000 |
| 1 | 14.979 | 15.021 | 0.000 | 0.000 |
| 2 | 29.978 | 30.022 | 0.000 | 0.000 |
| 3 | 44.977 | 45.023 | 0.000 | 0.000 |
| 4 | 59.976 | 60.024 | 0.000 | 0.000 |
| 5 | 74.980 | 75.020 | 0.000 | 0.000 |
| 6 | 89.979 | 90.021 | 0.000 | 0.000 |
| 7 | 104.978 | 105.022 | 0.000 | 0.000 |
| 8 | 119.989 | 120.035 | 0.012 | 0.012 |
| 9 | 134.970 | 135.018 | -0.006 | -0.018 |
| 10 | 149.980 | 150.020 | 0.000 | 0.006 |
| 11 | 164.979 | 165.021 | 0.000 | 0.000 |
| 12 | 179.978 | 180.022 | 0.000 | 0.000 |
| 13 | 194.977 | 195.023 | 0.000 | 0.000 |
| 14 | 209.976 | 210.024 | 0.000 | 0.000 |
| 15 | 224.980 | 225.020 | 0.000 | 0.000 |
| 16 | 239.979 | 240.021 | 0.000 | 0.000 |
| 17 | 254.978 | 255.022 | 0.000 | 0.000 |
| 18 | 269.977 | 270.023 | 0.000 | 0.000 |
| 19 | 284.976 | 285.024 | 0.000 | 0.000 |
| 20 | 299.980 | 300.020 | 0.000 | 0.000 |
| 21 | 314.979 | 315.021 | 0.000 | 0.000 |
| 22 | 329.978 | 330.022 | 0.000 | 0.000 |
| 23 | 344.977 | 345.023 | 0.000 | 0.000 |


### Interpretation

S8 is one station with the greatest absolute departure, +0.012 degrees. The incoming gap ending at S9 has a departure of -0.018 degrees. With the assigned allowance of 0.005 degrees for each derived comparison and limits of 0.050 for station and 0.035 for gap, the checks give clear and clear respectively. Common phase cancels when neighbouring centres are differenced. That cancellation makes a gap test useful for local pitch and unsuitable as sole evidence of orientation to the key.

## Trial B · Recover mark centres from edges

A second observer measured both edges of each D24 mark from the keyed reference. The classroom record has a common angular offset of +11 thousandths of a degree and additional local shifts at S8 and S9. Cover the final two columns. Unwrap edges, find centres, compare them with their keyed targets and then difference adjacent departures. The gap in row zero runs from S23 to S0 across the wrap.

| Station | First edge degrees | Second edge degrees | Centre departure degrees | Incoming gap departure degrees |
| --- | --- | --- | --- | --- |
| 0 | 359.991 | 0.031 | 0.011 | 0.000 |
| 1 | 14.990 | 15.032 | 0.011 | 0.000 |
| 2 | 29.989 | 30.033 | 0.011 | 0.000 |
| 3 | 44.988 | 45.034 | 0.011 | 0.000 |
| 4 | 59.987 | 60.035 | 0.011 | 0.000 |
| 5 | 74.991 | 75.031 | 0.011 | 0.000 |
| 6 | 89.990 | 90.032 | 0.011 | 0.000 |
| 7 | 104.989 | 105.033 | 0.011 | 0.000 |
| 8 | 119.993 | 120.039 | 0.016 | 0.005 |
| 9 | 135.011 | 135.059 | 0.035 | 0.019 |
| 10 | 149.991 | 150.031 | 0.011 | -0.024 |
| 11 | 164.990 | 165.032 | 0.011 | 0.000 |
| 12 | 179.989 | 180.033 | 0.011 | 0.000 |
| 13 | 194.988 | 195.034 | 0.011 | 0.000 |
| 14 | 209.987 | 210.035 | 0.011 | 0.000 |
| 15 | 224.991 | 225.031 | 0.011 | 0.000 |
| 16 | 239.990 | 240.032 | 0.011 | 0.000 |
| 17 | 254.989 | 255.033 | 0.011 | 0.000 |
| 18 | 269.988 | 270.034 | 0.011 | 0.000 |
| 19 | 284.987 | 285.035 | 0.011 | 0.000 |
| 20 | 299.991 | 300.031 | 0.011 | 0.000 |
| 21 | 314.990 | 315.032 | 0.011 | 0.000 |
| 22 | 329.989 | 330.033 | 0.011 | 0.000 |
| 23 | 344.988 | 345.034 | 0.011 | 0.000 |


### Interpretation

S9 is one station with the greatest absolute departure, +0.035 degrees. The incoming gap ending at S10 has a departure of -0.024 degrees. With the assigned allowance of 0.005 degrees for each derived comparison and limits of 0.050 for station and 0.035 for gap, the checks give clear and clear respectively. Common phase cancels when neighbouring centres are differenced. That cancellation makes a gap test useful for local pitch and unsuitable as sole evidence of orientation to the key.

## Trial C · Recover mark centres from edges

A second observer measured both edges of each D24 mark from the keyed reference. The classroom record has a common angular offset of -8 thousandths of a degree and additional local shifts at S8 and S9. Cover the final two columns. Unwrap edges, find centres, compare them with their keyed targets and then difference adjacent departures. The gap in row zero runs from S23 to S0 across the wrap.

| Station | First edge degrees | Second edge degrees | Centre departure degrees | Incoming gap departure degrees |
| --- | --- | --- | --- | --- |
| 0 | 359.972 | 0.012 | -0.008 | 0.000 |
| 1 | 14.971 | 15.013 | -0.008 | 0.000 |
| 2 | 29.970 | 30.014 | -0.008 | 0.000 |
| 3 | 44.969 | 45.015 | -0.008 | 0.000 |
| 4 | 59.968 | 60.016 | -0.008 | 0.000 |
| 5 | 74.972 | 75.012 | -0.008 | 0.000 |
| 6 | 89.971 | 90.013 | -0.008 | 0.000 |
| 7 | 104.970 | 105.014 | -0.008 | 0.000 |
| 8 | 119.956 | 120.002 | -0.021 | -0.013 |
| 9 | 134.963 | 135.011 | -0.013 | 0.008 |
| 10 | 149.972 | 150.012 | -0.008 | 0.005 |
| 11 | 164.971 | 165.013 | -0.008 | 0.000 |
| 12 | 179.970 | 180.014 | -0.008 | 0.000 |
| 13 | 194.969 | 195.015 | -0.008 | 0.000 |
| 14 | 209.968 | 210.016 | -0.008 | 0.000 |
| 15 | 224.972 | 225.012 | -0.008 | 0.000 |
| 16 | 239.971 | 240.013 | -0.008 | 0.000 |
| 17 | 254.970 | 255.014 | -0.008 | 0.000 |
| 18 | 269.969 | 270.015 | -0.008 | 0.000 |
| 19 | 284.968 | 285.016 | -0.008 | 0.000 |
| 20 | 299.972 | 300.012 | -0.008 | 0.000 |
| 21 | 314.971 | 315.013 | -0.008 | 0.000 |
| 22 | 329.970 | 330.014 | -0.008 | 0.000 |
| 23 | 344.969 | 345.015 | -0.008 | 0.000 |


### Interpretation

S8 is one station with the greatest absolute departure, -0.021 degrees. The incoming gap ending at S8 has a departure of -0.013 degrees. With the assigned allowance of 0.005 degrees for each derived comparison and limits of 0.050 for station and 0.035 for gap, the checks give clear and clear respectively. Common phase cancels when neighbouring centres are differenced. That cancellation makes a gap test useful for local pitch and unsuitable as sole evidence of orientation to the key.

## Exercise · Recover mark centres from edges

A second observer measured both edges of each D24 mark from the keyed reference. The classroom record has a common angular offset of +5 thousandths of a degree and additional local shifts at S8 and S9. Cover the final two columns. Unwrap edges, find centres, compare them with their keyed targets and then difference adjacent departures. The gap in row zero runs from S23 to S0 across the wrap.

| Station | First edge degrees | Second edge degrees | Centre departure degrees | Incoming gap departure degrees |
| --- | --- | --- | --- | --- |
| 0 | 359.985 | 0.025 | 0.005 | 0.000 |
| 1 | 14.984 | 15.026 | 0.005 | 0.000 |
| 2 | 29.983 | 30.027 | 0.005 | 0.000 |
| 3 | 44.982 | 45.028 | 0.005 | 0.000 |
| 4 | 59.981 | 60.029 | 0.005 | 0.000 |
| 5 | 74.985 | 75.025 | 0.005 | 0.000 |
| 6 | 89.984 | 90.026 | 0.005 | 0.000 |
| 7 | 104.983 | 105.027 | 0.005 | 0.000 |
| 8 | 119.965 | 120.011 | -0.012 | -0.017 |
| 9 | 134.993 | 135.041 | 0.017 | 0.029 |
| 10 | 149.985 | 150.025 | 0.005 | -0.012 |
| 11 | 164.984 | 165.026 | 0.005 | 0.000 |
| 12 | 179.983 | 180.027 | 0.005 | 0.000 |
| 13 | 194.982 | 195.028 | 0.005 | 0.000 |
| 14 | 209.981 | 210.029 | 0.005 | 0.000 |
| 15 | 224.985 | 225.025 | 0.005 | 0.000 |
| 16 | 239.984 | 240.026 | 0.005 | 0.000 |
| 17 | 254.983 | 255.027 | 0.005 | 0.000 |
| 18 | 269.982 | 270.028 | 0.005 | 0.000 |
| 19 | 284.981 | 285.029 | 0.005 | 0.000 |
| 20 | 299.985 | 300.025 | 0.005 | 0.000 |
| 21 | 314.984 | 315.026 | 0.005 | 0.000 |
| 22 | 329.983 | 330.027 | 0.005 | 0.000 |
| 23 | 344.982 | 345.028 | 0.005 | 0.000 |


### Worked answer

S9 is one station with the greatest absolute departure, +0.017 degrees. The incoming gap ending at S9 has a departure of +0.029 degrees. With the assigned allowance of 0.005 degrees for each derived comparison and limits of 0.050 for station and 0.035 for gap, the checks give clear and clear respectively. Common phase cancels when neighbouring centres are differenced. That cancellation makes a gap test useful for local pitch and unsuitable as sole evidence of orientation to the key.
