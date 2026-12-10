---
book: checking-a-machined-taper
chapterSlug: budget-the-measurement
order: 7
title: "Budget the measurement"
description: "Trace independent and shared diameter uncertainties into slope and decide whether the evidence clears a stated interval."
draft: false
---

An inspector reports a diameter drop of 4.020 mm against a nominal 4.000 mm and limits of plus or minus 0.030 mm. Another inspector asks about the uncertainty. They are asking separate questions: where the central estimate lies and whether the interval around it remains inside the permitted range.

This is an illustration. For M80 take the independent standard uncertainties of the two endpoint diameters as 0.006 mm each. The uncertainty of their difference is about 0.00849 mm by root sum of squares. With coverage factor two the expanded uncertainty is about 0.017 mm. The upper end of the interval on 4.020 reaches about 4.037 mm. The teaching rule requiring full containment sends this check for review.

## Follow the measurand through the calculation

Write d for the positive diameter drop and L for axial separation. Diametral slope is d divided by L. Its sensitivity to d is one over L and its sensitivity to L is minus d over L squared. Multiply each by the relevant input standard uncertainty before combining independent contributions. Adding raw millimetres directly to a value in degrees does not evaluate an angle uncertainty.

Common errors require care. If both end diameters contain exactly the same additive zero offset, their difference cancels that offset. It still affects the absolute size at A. Conversely errors with opposite signs can enlarge the difference. Shared instrumentation alone does not prove a particular correlation. Identify the underlying error sources and the conditions under which each acts.

## Match the budget to the decision

Halving the measurement span while keeping both diameter uncertainties constant doubles their contribution to the estimated slope uncertainty. The shorter span can still be the right choice for locating a narrow band. A precise long-span estimate and a local form observation answer different questions. An improved number on a different interval does not dispose of an earlier suspect location.

Repeated readings without disturbing the setup measure only some contributors to variation. Re-establishing the axial datum can expose others. Record what was reset, what stayed fixed and which observations were averaged. Distinguish a standard uncertainty from a tolerance half-width or an expanded uncertainty before putting numbers into the same model.

The simplified budgets here illustrate independent propagation and stated correlation. Production work requires a qualified measurement model, calibrated references, justified input uncertainties and the applicable release rule. Coverage factor two is an exercise assumption rather than a guaranteed probability for all methods.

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
title: Build an uncertainty budget
caption: Trace independent and shared diameter uncertainties into slope and decide whether the evidence clears a stated interval.
- Difference | Account for covariance between diameters
- Rate | Apply each input sensitivity
- Decision | Use the stated rule for the reported characteristic
```

## Decide what varies together

Imagine that the same micrometer reads high by an unknown but stable amount at both ends. Subtracting the small end from the large end cancels the common additive component. Checking the absolute diameter at A retains it. An inspector who uses one uncertainty estimate for every reported result will miss one of these two effects. Begin the budget by writing the actual quantity being reported.

Now imagine that the end readings were taken on different days after different adjustments. A common offset may no longer be a good model. Conversely, even readings from two instruments can share an influence through a common reference. Correlation belongs to the measurement model and the evidence about the process. It is not a reward for taking both numbers with a familiar instrument.

For two equal independent standard uncertainties, the uncertainty of their difference is the square root of twice the squared individual value. If the same two uncertainties have positive correlation, the covariance term reduces the variance of the difference. In the limiting case of perfectly shared equal additive error, that part of the difference uncertainty vanishes. Independent repeatability, reading resolution and station location can still contribute. Avoid claiming a zero overall uncertainty from cancellation of one component.

## Sensitivity tells the inspector where to spend effort

The rate is diameter drop divided by axial span. Increase the drop slightly while holding the length fixed and the rate rises. Increase the length while holding the drop fixed and the rate falls. The signed sensitivities matter when considering shared influences. For independent components combined in quadrature their magnitudes determine the individual contributions. Work with consistent length units before combining anything.

A useful classroom comparison is to halve the span while keeping the nominal slope and the absolute uncertainties of the two diameter readings constant. The diameter drop becomes smaller. The same absolute error on that drop now has twice the effect on the estimated rate. A longer span may improve rate discrimination, but it may also cross a region where the actual profile changes. Extending the calculation outside the straight portion trades a smaller noise contribution for a worse physical model.

When a budget is dominated by the diameter difference, buying a finer scale for the axial coordinate may have little effect. When an uncertain collar face determines every station, a finer micrometer may produce more digits without improving the inferred gauge-plane size. Compare the contributions with the same output unit and link each candidate improvement to a specific observation. An uncertainty budget should help select the next measurement as well as qualify the last one.

## Keep probability statements and decision rules distinct

A combined standard uncertainty expresses a dispersion associated with the reported value under the adopted model. It is not automatically a maximum possible error. A coverage interval requires additional assumptions or a stated coverage method. A release decision requires the rule agreed for the application. The supplied allowances in the later release exercises are explicit classroom inputs. They are not derived merely by calling the standard uncertainty a tolerance.

If the part tolerance changes while the measurement process stays the same, the estimated standard uncertainty does not necessarily change. The ability to make an unambiguous release decision may change substantially. Equally, if a better measurement narrows the interval while the part is untouched, the disposition can change because the evidence improved. Keep the observation, uncertainty estimate, product limit and decision as separate entries in the record.

For each comparison table below, identify the row corresponding to the M80 length before reading the worked interpretation. Compare it with a shorter span on an ideal cone of the same slope. Then state one physical limitation that the numeric budget leaves outside its model. This final question prevents an algebraically correct rate uncertainty from being mistaken for an assessment of the entire surface.


## Trial A · Propagate a comparison budget

Each of two diameter observations has standard uncertainty 0.005 mm. Their correlation coefficient is 0. The axial length has independent standard uncertainty 0.020 mm. Use a diametral rate of 0.050 mm per mm. Compare a family of spans on ideal cones of the same rate. The standard uncertainty of a difference includes the covariance term with a negative sign.

| Span mm | Drop mm | Standard uncertainty of drop mm | Length contribution to rate | Combined standard uncertainty of rate |
| --- | --- | --- | --- | --- |
| 20 | 1.000 | 0.007071 | 0.0000500 | 0.0003571 |
| 30 | 1.500 | 0.007071 | 0.0000333 | 0.0002380 |
| 40 | 2.000 | 0.007071 | 0.0000250 | 0.0001785 |
| 50 | 2.500 | 0.007071 | 0.0000200 | 0.0001428 |
| 60 | 3.000 | 0.007071 | 0.0000167 | 0.0001190 |
| 70 | 3.500 | 0.007071 | 0.0000143 | 0.0001020 |
| 80 | 4.000 | 0.007071 | 0.0000125 | 0.0000893 |
| 100 | 5.000 | 0.007071 | 0.0000100 | 0.0000714 |
| 120 | 6.000 | 0.007071 | 0.0000083 | 0.0000595 |


### Interpretation

The standard uncertainty of the diameter difference is 0.007071 mm. Divide by axial separation to get its rate contribution. The magnitude of the length contribution is the nominal rate times length uncertainty divided by span. Combine these independent contributions in quadrature. At 80 mm the combined standard uncertainty is 0.0000893 mm per mm. The same common influence would behave differently in an absolute diameter decision. A standard uncertainty alone supplies neither an acceptance rule nor a guaranteed bound.

## Trial B · Propagate a comparison budget

Each of two diameter observations has standard uncertainty 0.005 mm. Their correlation coefficient is 0.8. The axial length has independent standard uncertainty 0.020 mm. Use a diametral rate of 0.050 mm per mm. Compare a family of spans on ideal cones of the same rate. The standard uncertainty of a difference includes the covariance term with a negative sign.

| Span mm | Drop mm | Standard uncertainty of drop mm | Length contribution to rate | Combined standard uncertainty of rate |
| --- | --- | --- | --- | --- |
| 20 | 1.000 | 0.003162 | 0.0000500 | 0.0001658 |
| 30 | 1.500 | 0.003162 | 0.0000333 | 0.0001106 |
| 40 | 2.000 | 0.003162 | 0.0000250 | 0.0000829 |
| 50 | 2.500 | 0.003162 | 0.0000200 | 0.0000663 |
| 60 | 3.000 | 0.003162 | 0.0000167 | 0.0000553 |
| 70 | 3.500 | 0.003162 | 0.0000143 | 0.0000474 |
| 80 | 4.000 | 0.003162 | 0.0000125 | 0.0000415 |
| 100 | 5.000 | 0.003162 | 0.0000100 | 0.0000332 |
| 120 | 6.000 | 0.003162 | 0.0000083 | 0.0000276 |


### Interpretation

The standard uncertainty of the diameter difference is 0.003162 mm. Divide by axial separation to get its rate contribution. The magnitude of the length contribution is the nominal rate times length uncertainty divided by span. Combine these independent contributions in quadrature. At 80 mm the combined standard uncertainty is 0.0000415 mm per mm. The same common influence would behave differently in an absolute diameter decision. A standard uncertainty alone supplies neither an acceptance rule nor a guaranteed bound.

## Trial C · Propagate a comparison budget

Each of two diameter observations has standard uncertainty 0.008 mm. Their correlation coefficient is 0. The axial length has independent standard uncertainty 0.060 mm. Use a diametral rate of 0.050 mm per mm. Compare a family of spans on ideal cones of the same rate. The standard uncertainty of a difference includes the covariance term with a negative sign.

| Span mm | Drop mm | Standard uncertainty of drop mm | Length contribution to rate | Combined standard uncertainty of rate |
| --- | --- | --- | --- | --- |
| 20 | 1.000 | 0.011314 | 0.0001500 | 0.0005852 |
| 30 | 1.500 | 0.011314 | 0.0001000 | 0.0003902 |
| 40 | 2.000 | 0.011314 | 0.0000750 | 0.0002926 |
| 50 | 2.500 | 0.011314 | 0.0000600 | 0.0002341 |
| 60 | 3.000 | 0.011314 | 0.0000500 | 0.0001951 |
| 70 | 3.500 | 0.011314 | 0.0000429 | 0.0001672 |
| 80 | 4.000 | 0.011314 | 0.0000375 | 0.0001463 |
| 100 | 5.000 | 0.011314 | 0.0000300 | 0.0001170 |
| 120 | 6.000 | 0.011314 | 0.0000250 | 0.0000975 |


### Interpretation

The standard uncertainty of the diameter difference is 0.011314 mm. Divide by axial separation to get its rate contribution. The magnitude of the length contribution is the nominal rate times length uncertainty divided by span. Combine these independent contributions in quadrature. At 80 mm the combined standard uncertainty is 0.0001463 mm per mm. The same common influence would behave differently in an absolute diameter decision. A standard uncertainty alone supplies neither an acceptance rule nor a guaranteed bound.

## Exercise · Propagate a comparison budget

Each of two diameter observations has standard uncertainty 0.008 mm. Their correlation coefficient is 0.5. The axial length has independent standard uncertainty 0.060 mm. Use a diametral rate of 0.050 mm per mm. Compare a family of spans on ideal cones of the same rate. The standard uncertainty of a difference includes the covariance term with a negative sign.

| Span mm | Drop mm | Standard uncertainty of drop mm | Length contribution to rate | Combined standard uncertainty of rate |
| --- | --- | --- | --- | --- |
| 20 | 1.000 | 0.008000 | 0.0001500 | 0.0004272 |
| 30 | 1.500 | 0.008000 | 0.0001000 | 0.0002848 |
| 40 | 2.000 | 0.008000 | 0.0000750 | 0.0002136 |
| 50 | 2.500 | 0.008000 | 0.0000600 | 0.0001709 |
| 60 | 3.000 | 0.008000 | 0.0000500 | 0.0001424 |
| 70 | 3.500 | 0.008000 | 0.0000429 | 0.0001221 |
| 80 | 4.000 | 0.008000 | 0.0000375 | 0.0001068 |
| 100 | 5.000 | 0.008000 | 0.0000300 | 0.0000854 |
| 120 | 6.000 | 0.008000 | 0.0000250 | 0.0000712 |


### Worked answer

The standard uncertainty of the diameter difference is 0.008000 mm. Divide by axial separation to get its rate contribution. The magnitude of the length contribution is the nominal rate times length uncertainty divided by span. Combine these independent contributions in quadrature. At 80 mm the combined standard uncertainty is 0.0001068 mm per mm. The same common influence would behave differently in an absolute diameter decision. A standard uncertainty alone supplies neither an acceptance rule nor a guaranteed bound.
