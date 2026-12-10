---
book: indexing-without-losing-a-division
chapterSlug: release-the-dial
order: 8
title: "Release the dial"
description: "Combine count, phase and interval evidence in an inspection ledger and give the next shift a precise disposition."
draft: false
---

The inspection card has a tick against closure, a count of twenty-four and a note saying “looks evenly spaced”. Those entries do not yet identify the largest station departure or the worst local gap. A release record should allow the next person to trace each decision back to an identified pair of observations.

This is an illustration. The school drawing sets an absolute station departure limit of 0.050 degrees and an adjacent gap departure limit of 0.035 degrees. For this exercise the approved decision procedure assigns an allowance of 0.005 degrees to each reported characteristic separately. The allowance on the gap is supplied for the derived gap; it is not automatically the allowance on either single station.

## Work both boundary checks

Suppose S8 is 0.024 degrees behind target and S9 is 0.016 degrees ahead. Each station clears its absolute limit after allowing for the assigned interval. The gap departure is positive 0.040 degrees. Its lower interval end is 0.035 and its upper end is 0.045. It does not clear the acceptance boundary. With equality at the limit included by this exercise, the interval touches the permitted region, so the gap requires review. Reporting only the largest absolute station departure would conceal the controlling result.

Include the circular gap from S23 back to the independently measured S0 by adding 360 degrees to the latter reading before subtracting. Do not replace S0 with a theoretical zero unless the inspection model explicitly justifies that substitution. The final ledger names the mark count, direction, key reference, measurement method, controlling station or pair, observed interval and disposition.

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
title: Separate release evidence
caption: Combine count, phase and interval evidence in an inspection ledger and give the next shift a precise disposition.
- Phase | Check each centre against its keyed target
- Pitch | Check each incoming gap including the wrap
- Disposition | Record which calculated interval controls
```

## Name the controlling gap in the disposition

Give both station numbers for the controlling pair, its signed gap departure and its assigned allowance. State the individual station outcome separately. A reviewer can then tell whether an outstanding action concerns local spacing, absolute orientation or the independent zero. If a repeat is required, retain the original edge readings with the setup identifier so another inspector can reconstruct the first decision before comparing the new one.


## Trial A · Audit the release evidence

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
| 8 | 119.953 | 119.999 | -0.024 | -0.024 |
| 9 | 134.992 | 135.040 | 0.016 | 0.040 |
| 10 | 149.980 | 150.020 | 0.000 | -0.016 |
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

S8 is one station with the greatest absolute departure, -0.024 degrees. The incoming gap ending at S9 has a departure of +0.040 degrees. With the assigned allowance of 0.005 degrees for each derived comparison and limits of 0.050 for station and 0.035 for gap, the checks give clear and review respectively. Common phase cancels when neighbouring centres are differenced. That cancellation makes a gap test useful for local pitch and unsuitable as sole evidence of orientation to the key.

## Trial B · Audit the release evidence

A second observer measured both edges of each D24 mark from the keyed reference. The classroom record has a common angular offset of +17 thousandths of a degree and additional local shifts at S8 and S9. Cover the final two columns. Unwrap edges, find centres, compare them with their keyed targets and then difference adjacent departures. The gap in row zero runs from S23 to S0 across the wrap.

| Station | First edge degrees | Second edge degrees | Centre departure degrees | Incoming gap departure degrees |
| --- | --- | --- | --- | --- |
| 0 | 359.997 | 0.037 | 0.017 | 0.000 |
| 1 | 14.996 | 15.038 | 0.017 | 0.000 |
| 2 | 29.995 | 30.039 | 0.017 | 0.000 |
| 3 | 44.994 | 45.040 | 0.017 | 0.000 |
| 4 | 59.993 | 60.041 | 0.017 | 0.000 |
| 5 | 74.997 | 75.037 | 0.017 | 0.000 |
| 6 | 89.996 | 90.038 | 0.017 | 0.000 |
| 7 | 104.995 | 105.039 | 0.017 | 0.000 |
| 8 | 119.984 | 120.030 | 0.007 | -0.010 |
| 9 | 135.005 | 135.053 | 0.029 | 0.022 |
| 10 | 149.997 | 150.037 | 0.017 | -0.012 |
| 11 | 164.996 | 165.038 | 0.017 | 0.000 |
| 12 | 179.995 | 180.039 | 0.017 | 0.000 |
| 13 | 194.994 | 195.040 | 0.017 | 0.000 |
| 14 | 209.993 | 210.041 | 0.017 | 0.000 |
| 15 | 224.997 | 225.037 | 0.017 | 0.000 |
| 16 | 239.996 | 240.038 | 0.017 | 0.000 |
| 17 | 254.995 | 255.039 | 0.017 | 0.000 |
| 18 | 269.994 | 270.040 | 0.017 | 0.000 |
| 19 | 284.993 | 285.041 | 0.017 | 0.000 |
| 20 | 299.997 | 300.037 | 0.017 | 0.000 |
| 21 | 314.996 | 315.038 | 0.017 | 0.000 |
| 22 | 329.995 | 330.039 | 0.017 | 0.000 |
| 23 | 344.994 | 345.040 | 0.017 | 0.000 |


### Interpretation

S9 is one station with the greatest absolute departure, +0.029 degrees. The incoming gap ending at S9 has a departure of +0.022 degrees. With the assigned allowance of 0.005 degrees for each derived comparison and limits of 0.050 for station and 0.035 for gap, the checks give clear and clear respectively. Common phase cancels when neighbouring centres are differenced. That cancellation makes a gap test useful for local pitch and unsuitable as sole evidence of orientation to the key.

## Trial C · Audit the release evidence

A second observer measured both edges of each D24 mark from the keyed reference. The classroom record has a common angular offset of -31 thousandths of a degree and additional local shifts at S8 and S9. Cover the final two columns. Unwrap edges, find centres, compare them with their keyed targets and then difference adjacent departures. The gap in row zero runs from S23 to S0 across the wrap.

| Station | First edge degrees | Second edge degrees | Centre departure degrees | Incoming gap departure degrees |
| --- | --- | --- | --- | --- |
| 0 | 359.949 | 359.989 | -0.031 | 0.000 |
| 1 | 14.948 | 14.990 | -0.031 | 0.000 |
| 2 | 29.947 | 29.991 | -0.031 | 0.000 |
| 3 | 44.946 | 44.992 | -0.031 | 0.000 |
| 4 | 59.945 | 59.993 | -0.031 | 0.000 |
| 5 | 74.949 | 74.989 | -0.031 | 0.000 |
| 6 | 89.948 | 89.990 | -0.031 | 0.000 |
| 7 | 104.947 | 104.991 | -0.031 | 0.000 |
| 8 | 119.924 | 119.970 | -0.053 | -0.022 |
| 9 | 134.948 | 134.996 | -0.028 | 0.025 |
| 10 | 149.949 | 149.989 | -0.031 | -0.003 |
| 11 | 164.948 | 164.990 | -0.031 | 0.000 |
| 12 | 179.947 | 179.991 | -0.031 | 0.000 |
| 13 | 194.946 | 194.992 | -0.031 | 0.000 |
| 14 | 209.945 | 209.993 | -0.031 | 0.000 |
| 15 | 224.949 | 224.989 | -0.031 | 0.000 |
| 16 | 239.948 | 239.990 | -0.031 | 0.000 |
| 17 | 254.947 | 254.991 | -0.031 | 0.000 |
| 18 | 269.946 | 269.992 | -0.031 | 0.000 |
| 19 | 284.945 | 284.993 | -0.031 | 0.000 |
| 20 | 299.949 | 299.989 | -0.031 | 0.000 |
| 21 | 314.948 | 314.990 | -0.031 | 0.000 |
| 22 | 329.947 | 329.991 | -0.031 | 0.000 |
| 23 | 344.946 | 344.992 | -0.031 | 0.000 |


### Interpretation

S8 is one station with the greatest absolute departure, -0.053 degrees. The incoming gap ending at S9 has a departure of +0.025 degrees. With the assigned allowance of 0.005 degrees for each derived comparison and limits of 0.050 for station and 0.035 for gap, the checks give review and clear respectively. Common phase cancels when neighbouring centres are differenced. That cancellation makes a gap test useful for local pitch and unsuitable as sole evidence of orientation to the key.

## Exercise · Audit the release evidence

A second observer measured both edges of each D24 mark from the keyed reference. The classroom record has a common angular offset of +4 thousandths of a degree and additional local shifts at S8 and S9. Cover the final two columns. Unwrap edges, find centres, compare them with their keyed targets and then difference adjacent departures. The gap in row zero runs from S23 to S0 across the wrap.

| Station | First edge degrees | Second edge degrees | Centre departure degrees | Incoming gap departure degrees |
| --- | --- | --- | --- | --- |
| 0 | 359.984 | 0.024 | 0.004 | 0.000 |
| 1 | 14.983 | 15.025 | 0.004 | 0.000 |
| 2 | 29.982 | 30.026 | 0.004 | 0.000 |
| 3 | 44.981 | 45.027 | 0.004 | 0.000 |
| 4 | 59.980 | 60.028 | 0.004 | 0.000 |
| 5 | 74.984 | 75.024 | 0.004 | 0.000 |
| 6 | 89.983 | 90.025 | 0.004 | 0.000 |
| 7 | 104.982 | 105.026 | 0.004 | 0.000 |
| 8 | 119.983 | 120.029 | 0.006 | 0.002 |
| 9 | 135.023 | 135.071 | 0.047 | 0.041 |
| 10 | 149.984 | 150.024 | 0.004 | -0.043 |
| 11 | 164.983 | 165.025 | 0.004 | 0.000 |
| 12 | 179.982 | 180.026 | 0.004 | 0.000 |
| 13 | 194.981 | 195.027 | 0.004 | 0.000 |
| 14 | 209.980 | 210.028 | 0.004 | 0.000 |
| 15 | 224.984 | 225.024 | 0.004 | 0.000 |
| 16 | 239.983 | 240.025 | 0.004 | 0.000 |
| 17 | 254.982 | 255.026 | 0.004 | 0.000 |
| 18 | 269.981 | 270.027 | 0.004 | 0.000 |
| 19 | 284.980 | 285.028 | 0.004 | 0.000 |
| 20 | 299.984 | 300.024 | 0.004 | 0.000 |
| 21 | 314.983 | 315.025 | 0.004 | 0.000 |
| 22 | 329.982 | 330.026 | 0.004 | 0.000 |
| 23 | 344.981 | 345.027 | 0.004 | 0.000 |


### Worked answer

S9 is one station with the greatest absolute departure, +0.047 degrees. The incoming gap ending at S10 has a departure of -0.043 degrees. With the assigned allowance of 0.005 degrees for each derived comparison and limits of 0.050 for station and 0.035 for gap, the checks give review and outside respectively. Common phase cancels when neighbouring centres are differenced. That cancellation makes a gap test useful for local pitch and unsuitable as sole evidence of orientation to the key.
