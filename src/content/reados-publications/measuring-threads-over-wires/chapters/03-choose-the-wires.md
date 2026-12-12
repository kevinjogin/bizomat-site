---
book: measuring-threads-over-wires
chapterSlug: choose-the-wires
order: 3
title: "Choose the measuring wires"
description: "Compare available wire sets with the best-size calculation and check which recorded diameter belongs in the model."
draft: false
---

A drawer holds a beautifully marked 0.900 mm set. Is it the right set simply because the screw has the expected sixty-degree form? The selection starts with pitch as well as angle. For the school screw the ideal diameter that contacts near the pitch line is approximately 0.866025 mm. A set close to this dimension is useful only if its actual diameter, condition and seating are known.

This is an illustration. In the axial model, write half the included angle as alpha. Best wire diameter equals pitch divided by twice the cosine of alpha. For a sixty-degree form this is pitch divided by the square root of three. Halving the pitch halves the best wire size. The formula is an ideal construction and gives a target for selection. It does not make an available 0.850 mm wire turn into 0.866025 mm.

```figure
type: svg
title: Wire contact in an ideal axial groove
caption: The two radii to flank contact are perpendicular to the flanks. The outer measuring face touches the top of the circle.
alt: A wire seated in a symmetrical V touches both flanks beneath a horizontal measuring face.
viewbox: 0 0 500 240
body:
<path class="la" d="M110 49L200 205L290 49"/>
<circle class="lf" cx="200" cy="101" r="52"/>
<path class="lf dsh" d="M70 49H330M200 30V215"/>
<path class="lf" d="M154.967 127L200 101L245.033 127"/>
<circle class="bxa" cx="154.967" cy="127" r="3"/>
<circle class="bxa" cx="245.033" cy="127" r="3"/>
<circle class="bxa" cx="200" cy="49" r="3"/>
<text class="txs" x="335" y="53">Anvil face</text>
<text class="txs" x="310" y="131">Flank contacts</text>
<path class="lf dsh" d="M245 127H304"/>
<text class="txs" x="318" y="199">Axial section</text>
```

## What the three contacts do

Two equal wires on one side and one wire on the opposite side establish an external measuring span for the approved three-wire arrangement. A wire that is too small can sit low enough that the intended geometry or anvil clearance is lost. One that is too large can contact near a crest or an unsuitable part of the form. The actual acceptable range depends on the thread geometry and method. A calculator’s screening message cannot see a flat worn on a wire, a damaged crest, contamination or interference with an adjacent feature.

A matched set has more information than a rounded label. Record the set identifier, certified diameter and relevant conditions. An arbitrary average of three unrelated nominally equal wires does not establish equivalence to a calibrated matched set. A damaged member changes the physical contact and challenges the entire reduction. Return a questionable set for the appropriate inspection rather than adjusting the spreadsheet until the result looks familiar.

## Predict sensitivity before accepting a substitute

For the sixty-degree axial model the wire coefficient is three. A shift of one micrometre in the wire diameter used in the calculation shifts the predicted span by three micrometres at fixed pitch diameter. Inverting a fixed reading reverses that sign. This distinction matters when asking whether to change the actual wires or correct a recorded input. The first changes the physical span. The second changes the inferred diameter associated with the same observation.

Consider the difference between the two slips from chapter one. Increasing actual wire diameter from 0.850 to 0.900 mm increases predicted span by 0.150 mm on an ideal unchanged thread. That numerical match is a hypothesis worth testing. It is not proof that the two inspectors used those sets. Look for the identifiers and ensure the measurements were made at corresponding stations before reconciling the records.

Choosing among available sets also involves resolution of the final decision. Close to a limit the effect of uncertainty in wire diameter can be more significant than a small difference in nominal proximity to the best size. Keep the estimate of that influence separate from the part tolerance. The final release chapter uses an explicitly assigned decision allowance, so the reader can see which conclusion comes from the model and which follows from the rule.

Calculate the best wire for a symmetric thread and predict a reading with the wire actually selected. See the [BIZOMAT guide](/tools/three-wire/) for the inputs and use the [calculator](/tools/?tool=three-wire) to check the applicable step.

Review the preceding method in [Identify pitch and flank angle](/reados/publications/measuring-threads-over-wires/identify-pitch-and-flank/).

```figure
type: layers
title: Check a candidate wire
caption: Compare available wire sets with the best-size calculation and check which recorded diameter belongs in the model.
- Geometry | Calculate best size from pitch and half-angle
- Identity | Recover the actual matched diameter
- Contact | Check flank seating and anvil access
```

```figure
type: svg
title: Selecting a set for the first pitch
caption: From best wire mm against wire diameter mm in the selecting a set for the first pitch worksheet. Lines connect simulated observations.
alt: The plotted values range from -0.11603 to 0.14647. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">From best wire mm</text>
<text class="txs" x="12" y="73">0.1780</text>
<text class="txs" x="12" y="178">-0.1475</text>
<text class="txs" x="82" y="193">0.75</text>
<text class="txs" x="419" y="193">1.01</text>
<text class="txs" x="172" y="220">Wire diameter mm</text>
<path class="la" d="M90.00 164.55 L114.93 158.34 L140.00 152.11 L164.93 145.90 L190.00 139.66 L215.07 133.43 L240.00 127.22 L265.07 120.98 L290.00 114.78 L315.07 108.54 L340.00 102.34 L364.93 96.13 L390.00 89.89 L414.93 83.69 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="114.93" cy="158.34" r="3"/>
<circle class="bxa" cx="140.00" cy="152.11" r="3"/>
<circle class="bxa" cx="164.93" cy="145.90" r="3"/>
<circle class="bxa" cx="190.00" cy="139.66" r="3"/>
<circle class="bxa" cx="215.07" cy="133.43" r="3"/>
<circle class="bxa" cx="240.00" cy="127.22" r="3"/>
<circle class="bxa" cx="265.07" cy="120.98" r="3"/>
<circle class="bxa" cx="290.00" cy="114.78" r="3"/>
<circle class="bxa" cx="315.07" cy="108.54" r="3"/>
<circle class="bxa" cx="340.00" cy="102.34" r="3"/>
<circle class="bxa" cx="364.93" cy="96.13" r="3"/>
<circle class="bxa" cx="390.00" cy="89.89" r="3"/>
<circle class="bxa" cx="414.93" cy="83.69" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Distinguish a useful substitute from a nominal match

At the ideal best size on the sixty-degree school thread the linear wire term is three times 0.866025 mm. Replacing that wire with a 0.850 mm set reduces the predicted raw span by about 0.048076 mm. It does not make the actual thread smaller. A worksheet that silently keeps the old predicted span after selecting the new set will seem to find a large size error even on an unchanged master.

Try the opposite test after selecting the available set. Predict the raw reading for the lower and upper drawing limits and ask whether both lie inside the available instrument range. This instrument-range question is separate from flank contact and separate again from the uncertainty of the final decision. Recording all three avoids treating a conveniently available wire case as adequate evidence for an entire inspection.


## Record A · Selecting a set for the first pitch

The sheet lists available matched sets for a 1.500 mm pitch with a sixty-degree symmetric form. The training nominal pitch diameter is 18.500 mm. Compare the measured wire diameter of each set with the calculated geometric best size. The drawer list is deliberately discrete. For this exercise the preliminary contact screen follows the calculator’s lower ratio of 0.505. A positive screen still requires a physical assessment of crest, root and contact conditions.

| Wire diameter mm | Wire to pitch | From best size mm | Wire offset mm | Predicted span mm | Contact screen |
| --- | --- | --- | --- | --- | --- |
| 0.7500 | 0.50000 | -0.11603 | 0.95096 | 19.45096 | Below screening range |
| 0.7687 | 0.51247 | -0.09733 | 1.00706 | 19.50706 | Verify flank contact |
| 0.7875 | 0.52500 | -0.07853 | 1.06346 | 19.56346 | Verify flank contact |
| 0.8062 | 0.53747 | -0.05983 | 1.11956 | 19.61956 | Verify flank contact |
| 0.8250 | 0.55000 | -0.04103 | 1.17596 | 19.67596 | Verify flank contact |
| 0.8438 | 0.56253 | -0.02223 | 1.23236 | 19.73236 | Verify flank contact |
| 0.8625 | 0.57500 | -0.00353 | 1.28846 | 19.78846 | Verify flank contact |
| 0.8813 | 0.58753 | 0.01527 | 1.34486 | 19.84486 | Verify flank contact |
| 0.9000 | 0.60000 | 0.03397 | 1.40096 | 19.90096 | Verify flank contact |
| 0.9188 | 0.61253 | 0.05277 | 1.45736 | 19.95736 | Verify flank contact |
| 0.9375 | 0.62500 | 0.07147 | 1.51346 | 20.01346 | Verify flank contact |
| 0.9562 | 0.63747 | 0.09017 | 1.56956 | 20.06956 | Verify flank contact |
| 0.9750 | 0.65000 | 0.10897 | 1.62596 | 20.12596 | Verify flank contact |
| 0.9937 | 0.66247 | 0.12767 | 1.68206 | 20.18206 | Verify flank contact |
| 1.0125 | 0.67500 | 0.14647 | 1.73846 | 20.23846 | Verify flank contact |


### Interpretation

The ideal best diameter is 0.866025 mm. Among these sets 0.8625 mm has the smallest absolute difference. Its predicted span is 19.78846 mm under the axial model. Use the actual matched diameter when reducing the measurement. Substituting the best size merely because the set is close would change the inferred pitch diameter by three times the wire difference for this sixty-degree form. A drawing, contact check or calibration restriction may rule out an otherwise attractive set.

## Record B · Checking a finer training thread

The sheet lists available matched sets for a 1.250 mm pitch with a sixty-degree symmetric form. The training nominal pitch diameter is 18.500 mm. Compare the measured wire diameter of each set with the calculated geometric best size. The drawer list is deliberately discrete. For this exercise the preliminary contact screen follows the calculator’s lower ratio of 0.505. A positive screen still requires a physical assessment of crest, root and contact conditions.

| Wire diameter mm | Wire to pitch | From best size mm | Wire offset mm | Predicted span mm | Contact screen |
| --- | --- | --- | --- | --- | --- |
| 0.6250 | 0.50000 | -0.09669 | 0.79247 | 19.29247 | Below screening range |
| 0.6406 | 0.51248 | -0.08109 | 0.83927 | 19.33927 | Verify flank contact |
| 0.6562 | 0.52496 | -0.06549 | 0.88607 | 19.38607 | Verify flank contact |
| 0.6719 | 0.53752 | -0.04979 | 0.93317 | 19.43317 | Verify flank contact |
| 0.6875 | 0.55000 | -0.03419 | 0.97997 | 19.47997 | Verify flank contact |
| 0.7031 | 0.56248 | -0.01859 | 1.02677 | 19.52677 | Verify flank contact |
| 0.7188 | 0.57504 | -0.00289 | 1.07387 | 19.57387 | Verify flank contact |
| 0.7344 | 0.58752 | 0.01271 | 1.12067 | 19.62067 | Verify flank contact |
| 0.7500 | 0.60000 | 0.02831 | 1.16747 | 19.66747 | Verify flank contact |
| 0.7656 | 0.61248 | 0.04391 | 1.21427 | 19.71427 | Verify flank contact |
| 0.7812 | 0.62496 | 0.05951 | 1.26107 | 19.76107 | Verify flank contact |
| 0.7969 | 0.63752 | 0.07521 | 1.30817 | 19.80817 | Verify flank contact |
| 0.8125 | 0.65000 | 0.09081 | 1.35497 | 19.85497 | Verify flank contact |
| 0.8281 | 0.66248 | 0.10641 | 1.40177 | 19.90177 | Verify flank contact |
| 0.8438 | 0.67504 | 0.12211 | 1.44887 | 19.94887 | Verify flank contact |


### Interpretation

The ideal best diameter is 0.721688 mm. Among these sets 0.7188 mm has the smallest absolute difference. Its predicted span is 19.57387 mm under the axial model. Use the actual matched diameter when reducing the measurement. Substituting the best size merely because the set is close would change the inferred pitch diameter by three times the wire difference for this sixty-degree form. A drawing, contact check or calibration restriction may rule out an otherwise attractive set.

## Record C · Checking a coarser training thread

The sheet lists available matched sets for a 2.000 mm pitch with a sixty-degree symmetric form. The training nominal pitch diameter is 18.500 mm. Compare the measured wire diameter of each set with the calculated geometric best size. The drawer list is deliberately discrete. For this exercise the preliminary contact screen follows the calculator’s lower ratio of 0.505. A positive screen still requires a physical assessment of crest, root and contact conditions.

| Wire diameter mm | Wire to pitch | From best size mm | Wire offset mm | Predicted span mm | Contact screen |
| --- | --- | --- | --- | --- | --- |
| 1.0000 | 0.50000 | -0.15470 | 1.26795 | 19.76795 | Below screening range |
| 1.0250 | 0.51250 | -0.12970 | 1.34295 | 19.84295 | Verify flank contact |
| 1.0500 | 0.52500 | -0.10470 | 1.41795 | 19.91795 | Verify flank contact |
| 1.0750 | 0.53750 | -0.07970 | 1.49295 | 19.99295 | Verify flank contact |
| 1.1000 | 0.55000 | -0.05470 | 1.56795 | 20.06795 | Verify flank contact |
| 1.1250 | 0.56250 | -0.02970 | 1.64295 | 20.14295 | Verify flank contact |
| 1.1500 | 0.57500 | -0.00470 | 1.71795 | 20.21795 | Verify flank contact |
| 1.1750 | 0.58750 | 0.02030 | 1.79295 | 20.29295 | Verify flank contact |
| 1.2000 | 0.60000 | 0.04530 | 1.86795 | 20.36795 | Verify flank contact |
| 1.2250 | 0.61250 | 0.07030 | 1.94295 | 20.44295 | Verify flank contact |
| 1.2500 | 0.62500 | 0.09530 | 2.01795 | 20.51795 | Verify flank contact |
| 1.2750 | 0.63750 | 0.12030 | 2.09295 | 20.59295 | Verify flank contact |
| 1.3000 | 0.65000 | 0.14530 | 2.16795 | 20.66795 | Verify flank contact |
| 1.3250 | 0.66250 | 0.17030 | 2.24295 | 20.74295 | Verify flank contact |
| 1.3500 | 0.67500 | 0.19530 | 2.31795 | 20.81795 | Verify flank contact |


### Interpretation

The ideal best diameter is 1.154701 mm. Among these sets 1.1500 mm has the smallest absolute difference. Its predicted span is 20.21795 mm under the axial model. Use the actual matched diameter when reducing the measurement. Substituting the best size merely because the set is close would change the inferred pitch diameter by three times the wire difference for this sixty-degree form. A drawing, contact check or calibration restriction may rule out an otherwise attractive set.

## Exercise · Choosing from a restricted drawer

The last drawer contains only the listed sets. The original 1.500 mm pitch and sixty-degree form still apply. Select the closest available diameter to the calculated best size and predict its span at 18.500 mm pitch diameter. Compare the next closest alternative. Explain why a wire chosen by physical availability must retain its actual diameter in the reduction.

| Wire diameter mm | Wire to pitch | From best size mm | Wire offset mm | Predicted span mm | Contact screen |
| --- | --- | --- | --- | --- | --- |
| 0.7600 | 0.50667 | -0.10603 | 0.98096 | 19.48096 | Verify flank contact |
| 0.7700 | 0.51333 | -0.09603 | 1.01096 | 19.51096 | Verify flank contact |
| 0.7800 | 0.52000 | -0.08603 | 1.04096 | 19.54096 | Verify flank contact |
| 0.7900 | 0.52667 | -0.07603 | 1.07096 | 19.57096 | Verify flank contact |
| 0.8000 | 0.53333 | -0.06603 | 1.10096 | 19.60096 | Verify flank contact |
| 0.8100 | 0.54000 | -0.05603 | 1.13096 | 19.63096 | Verify flank contact |
| 0.8200 | 0.54667 | -0.04603 | 1.16096 | 19.66096 | Verify flank contact |
| 0.8300 | 0.55333 | -0.03603 | 1.19096 | 19.69096 | Verify flank contact |
| 0.8400 | 0.56000 | -0.02603 | 1.22096 | 19.72096 | Verify flank contact |
| 0.8500 | 0.56667 | -0.01603 | 1.25096 | 19.75096 | Verify flank contact |
| 0.8900 | 0.59333 | 0.02397 | 1.37096 | 19.87096 | Verify flank contact |
| 0.9000 | 0.60000 | 0.03397 | 1.40096 | 19.90096 | Verify flank contact |
| 0.9100 | 0.60667 | 0.04397 | 1.43096 | 19.93096 | Verify flank contact |
| 0.9200 | 0.61333 | 0.05397 | 1.46096 | 19.96096 | Verify flank contact |
| 0.9300 | 0.62000 | 0.06397 | 1.49096 | 19.99096 | Verify flank contact |


### Worked answer

The ideal best diameter is 0.866025 mm. Among these sets 0.8500 mm has the smallest absolute difference. Its predicted span is 19.75096 mm under the axial model. Use the actual matched diameter when reducing the measurement. Substituting the best size merely because the set is close would change the inferred pitch diameter by three times the wire difference for this sixty-degree form. A drawing, contact check or calibration restriction may rule out an otherwise attractive set. The runner-up is 0.8900 mm. Its predicted span is 19.87096 mm, a change of 0.12000 mm from the selected set.
