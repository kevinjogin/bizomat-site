---
book: inspecting-a-bolt-circle
chapterSlug: budget-the-measurement
order: 7
title: "Budget the measurement before deciding"
description: "Calculate how plug and span uncertainties propagate into apparent diameter and determine which measurements support a decision."
draft: false
---

Two inspectors differ by 0.010 mm on an adjacent span. The difference on the inferred pitch diameter will be larger. Before deciding how much confidence to place in either result, separate the uncertainty of observing the span from the sensitivity of the calculation that uses it.

This is an illustration. The teaching budget starts with independent standard uncertainties of 0.010 mm for an outside span and 0.004 mm for the common plug diameter. Treat the nominal angular division as exact for the calculation. This last assumption restricts the interpretation to an apparent diameter on a regular pattern. Uncertain spacing or local hole displacement introduces a different modelling problem.

```figure
type: svg
title: Uncertainty for three available spans
alt: Horizontal lines show expanded uncertainties of about 0.056, 0.030 and 0.022 millimetres.
caption: Common input assumptions isolate the influence of chord length. Coverage factor two.
viewbox: 0 0 420 260
body:
<text class="txs" x="22.0" y="32.0">Expanded uncertainty in mm</text>
<path class="lf" d="M120.00 62.00L120.00 218.00"/>
<text class="txs" x="20.0" y="84.0">One step</text>
<path class="la" d="M120.00 80.00L328.27 80.00"/>
<circle class="bxa" cx="328.27" cy="80.00" r="3"/>
<text class="txs" x="338.3" y="84.0">0.056</text>
<text class="txs" x="20.0" y="134.0">Two steps</text>
<path class="la" d="M120.00 130.00L232.70 130.00"/>
<circle class="bxa" cx="232.70" cy="130.00" r="3"/>
<text class="txs" x="242.7" y="134.0">0.030</text>
<text class="txs" x="20.0" y="184.0">Diameter</text>
<path class="la" d="M120.00 180.00L199.70 180.00"/>
<circle class="bxa" cx="199.70" cy="180.00" r="3"/>
<text class="txs" x="209.7" y="184.0">0.022</text>
```

## Carry the sensitivities through the equation

For an identified pair write s for the sine of half the included angle. The inferred diameter is (M minus d) divided by s. Increasing the span M by one unit raises the calculated diameter by one divided by s units. Increasing plug diameter d by one unit lowers it by the same amount. The opposite signs matter if inputs share a calibration error. For independent inputs their contributions add as variances after multiplication by the appropriate sensitivities.

The combined standard uncertainty for this simplified model is the square root of the sum of the two input variances, divided by s. The numerator is about 0.01077 mm. On a diametral pair s is one. On the adjacent pair it is about 0.38268, so the combined standard uncertainty grows to about 0.02815 mm. A two-step chord gives an intermediate result. Choosing the span changes the uncertainty even though the assumed instrument performance stays the same.

An expanded uncertainty is obtained by multiplying the combined standard uncertainty by a stated coverage factor. The teaching record uses two solely to demonstrate the calculation. It does not assign a guaranteed probability to every interval produced in this way. The choice of factor, input distributions, effective degrees of freedom and any correlation need appropriate treatment in an actual uncertainty evaluation.

## Decide what a repeat observation can improve

If five independent observations are made under unchanged conditions, the standard uncertainty of their mean due to repeatability can be estimated from their sample standard deviation divided by the square root of five. Repeating a reading without disturbing the setup may give a deceptively small scatter. Reseating the plate, exchanging operators or changing plugs answers a broader question and may reveal a larger component. Identify which variation your repeats actually sampled.

An unchanged calibration offset common to every reading does not shrink when the reading is repeated. Neither does a wrong value typed into a spreadsheet. If span and plug diameter are measured using the same scale, their errors can be correlated. With opposite sensitivity signs positive covariance can reduce their difference uncertainty. Do not assume a cancellation without a supported covariance estimate.

Temperature, contact force, probe alignment and plug clearance can be material to the real method. The teaching budget deliberately excludes them so the effect of the sine factor can be seen. An excluded component should be restored when observations show it matters. Distinguish an uncertainty budget for a documented measurement method from an optimistic list of whichever numbers happened to appear on two certificates.

## Connect the result to the decision

Suppose the demonstration owner sets a provisional diameter interval from 99.900 to 100.100 mm and uses a conservative rule requiring the full expanded interval to lie inside the limits before declaring that diameter check clear. A result of 100.070 mm with expanded uncertainty 0.056 mm overlaps the high limit. This rule sends the check for review. The same central value with expanded uncertainty 0.022 mm fits within the interval. Both statements concern the specified diameter check only.

A central value outside a drawing limit with an interval crossing that limit also requires a defined decision rule. The word “uncertain” does not automatically authorise release, and measurement scatter does not change the drawing. A responsible person can improve the evidence by using a better method or obtaining a review under the agreed rule. Write down which limit was approached and the size of the overlap; the reviewer can then judge what improvement in uncertainty would change the decision.

## Compare measurement plans before committing bench time

Each scenario uses an inferred central value of 100.070 mm solely to compare the uncertainty consequences. For this teaching rule a positive high-side margin leaves the full expanded interval below the upper limit of 100.100 mm. A negative margin means the upper end crosses the limit. The lower limit is not controlling in these examples. Compute with unrounded intermediates.
| Count | Steps | Span standard u | Plug standard u | Sensitivity magnitude | Combined u | Expanded U | High-side margin |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 8 | 1 | 0.010 | 0.004 | 2.613 | 0.028 | 0.056 | -0.026 |
| 8 | 2 | 0.010 | 0.004 | 1.414 | 0.015 | 0.030 | 0.000 |
| 8 | 3 | 0.010 | 0.004 | 1.082 | 0.012 | 0.023 | 0.007 |
| 8 | 4 | 0.010 | 0.004 | 1.000 | 0.011 | 0.022 | 0.008 |
| 12 | 1 | 0.010 | 0.004 | 3.864 | 0.042 | 0.083 | -0.053 |
| 12 | 2 | 0.010 | 0.004 | 2.000 | 0.022 | 0.043 | -0.013 |
| 12 | 6 | 0.010 | 0.004 | 1.000 | 0.011 | 0.022 | 0.008 |
| 8 | 1 | 0.005 | 0.004 | 2.613 | 0.017 | 0.033 | -0.003 |
| 8 | 4 | 0.005 | 0.004 | 1.000 | 0.006 | 0.013 | 0.017 |

Observe how the three-step plan on the eight-hole part compares with the diameter plan. The extra geometric gain in moving to the longest possible chord is relatively small at that end of the range. A three-step pair may therefore be a useful practical candidate when the frame cannot access the exact diameter. This evaluation assumes that its actual accessible setup has the same input uncertainty as the comparison diameter setup.

The last two rows improve the span measurement while retaining the same plug uncertainty. Halving the span standard uncertainty does not halve the combined uncertainty because the plug still contributes. If the plug uncertainty becomes dominant, investing in a finer-reading span instrument may have little practical effect. Evaluate the candidate improvement in the model before commissioning a new procedure.

Changing the number of stations also changes the multiplier even with exactly the same plug and instrument. A repeatability study of the outside reading might transfer to a related setup after suitable checks. The uncertainty of the inferred quantity still has to be recalculated for its own geometry. Record which quantity the quoted uncertainty belongs to whenever a budget is reused.

```figure
type: layers
title: Components in the simplified budget
caption: Values are teaching assumptions expressed as standard uncertainties.
- Outside span | 0.010 mm
- Common plug diameter | 0.004 mm
- Angle factor | Held fixed in this example
```

```figure
type: layers
title: What the comparison decides
caption: Keep the reported uncertainty with the quantity it describes.
- Input | Outside span and common plug diameter
- Output | Apparent pitch diameter for this pair
- Decision | Compare its expanded interval to both specified limits
```

## Work a repeatability study from the observations

A second teaching study repeatedly measures one outside span. Five readings are 78.700, 78.710, 78.720, 78.710 and 78.710 mm. Their mean is 78.710 mm. Relative to that mean the deviations are minus 0.010, zero, plus 0.010, zero and zero. Square the deviations and add them to get 0.000200 square millimetres. Divide by four, the sample degrees of freedom for five observations, then take the square root. The sample standard deviation is approximately 0.00707 mm.

For independent observations of a stable underlying quantity the repeatability contribution to uncertainty of the mean would be about 0.00316 mm. This is a contribution for an average of five under the stated study conditions. Using it as the repeatability of a future single observation would understate the observed variation. Using it as the whole uncertainty of the measuring method would omit calibration, alignment and other effects. Decide precisely which result is being reported before choosing the divisor.

What if the readings above arose from measuring five different plugs in the same pair of holes? Their scatter then includes differences between plugs and perhaps differences in seating as well as instrument reading variation. The calculation of the numerical sample deviation is unchanged. Its interpretation changes considerably. Describe the experimental unit, the part of the setup that was disturbed and the object that remained fixed. An unlabelled list of five numbers cannot document a repeatability study on its own.

Now suppose all five readings were rounded to the nearest 0.010 mm by the instrument. Distinguish the spread present in the displayed data from a separate estimate of resolution error. Counting one effect twice can be as misleading as omitting it. Study how the instrument is read and how the contributing components were estimated before combining them. A highly detailed uncertainty table is only credible when the entries represent distinguishable effects.

## Compare two legitimate requests for a better measurement

The design reviewer wants to know whether the pitch circle as a whole is too large. The inspector wants to know whether one particular pair of holes is too far apart. A longer independent chord and a set of coordinate observations may help the first question. For the second, the most direct improvement might be a better observation of exactly the original pair. Changing pairs changes the quantity observed. If the pattern is irregular, a very precise diameter inferred from a different pair may fail to answer the original question.

Imagine two adjacent-span estimates share their plug diameter input. In the difference of those estimates, the common plug term cancels algebraically if the sine factors are identical. It would be wrong to treat the two plug uncertainties as independent contributions to that difference. In contrast, when independently reporting either absolute diameter, the uncertainty of the plug input remains relevant. Set up the equation for the final quantity before forwarding uncertainty values from intermediate calculations.

The inspection sheet should expose how much better the method must become to clarify the decision. A central value 0.030 mm below the upper limit needs expanded uncertainty no greater than 0.030 mm under the inclusive training rule, with the lower end also inside its limit. An improvement from 0.056 to 0.045 mm is meaningful but insufficient to clear that particular result. Setting a target from the actual margin helps avoid an expensive change that leaves the disposition unresolved.

## Keep rounding out of the decision

A displayed value rounded to two decimal places can sit exactly on a printed limit even though its unrounded interval extends beyond that limit. Store the original inputs and calculate the interval at adequate precision. Apply the agreed decision rule to those values, then round the displayed result in a manner consistent with the reporting procedure. The point is reproducibility. A reviewer should be able to see why a row printed near a limit received its particular disposition.

As a small trial, compare upper endpoints of 100.096 mm and 100.104 mm with a limit of 100.100 mm. To two decimal places both can appear as 100.10 mm. Under the inclusive case rule the first clears the upper limit while the second overlaps it if its lower end is within the interval. Printing additional digits near the decision or explicitly recording the signed margin makes this distinction visible.

When a central result and its expanded uncertainty are rounded separately for presentation, summing those displayed values again can yield a slightly different endpoint from the stored calculation. Preserve the unrounded calculation or a suitably precise endpoint in the underlying record. The display should communicate the result without silently becoming a new decision algorithm.

## Exercise and worked answer

A trainee proposes checking an eight-hole plate on an alternate pair with independent standard uncertainties of 0.008 mm for the outside span and 0.006 mm for the plug diameter. The inferred diameter is 100.075 mm and the teaching limits are 99.900 to 100.100 mm. Calculate the combined and expanded uncertainty with a coverage factor of two, apply the inclusive training rule and determine whether a direct diametral measurement with the same input uncertainties would resolve the check if its central value agreed.

The root sum of input variances is the square root of 0.008 squared plus 0.006 squared. It equals 0.010 mm. The alternate pair on eight stations has a sine divisor of approximately 0.707107. The combined standard uncertainty in inferred diameter is approximately 0.01414 mm and the expanded uncertainty is approximately 0.02828 mm. The interval extends from about 100.04672 to 100.10328 mm. Its upper endpoint crosses the limit by about 0.00328 mm, so this check goes to review.

For a diametral pair the divisor is one. If the method genuinely achieves the same stated input uncertainties there, the expanded uncertainty becomes 0.020 mm. At the same central value the interval extends from 100.055 to 100.095 mm and clears the teaching diameter rule. The original result does not acquire this improvement merely because a better method is available. Measure the diametral pair, confirm the model and check whether its central value actually agrees.
