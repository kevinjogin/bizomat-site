---
book: measuring-threads-over-wires
chapterSlug: account-for-lead
order: 7
title: "Recognise when lead matters"
description: "Calculate lead from pitch and start count and compare a simplified lead-aware model with the axial approximation."
draft: false
---

Two training screws placed side by side show the same spacing between adjacent crests. One has one start and the other has two. If the wire calculation uses pitch alone, both receive the same nominal offset. Following a single helix for a full revolution reveals a difference that the side view concealed. The double-start helix advances twice as far.

This is an illustration. Unwrap one revolution at the pitch cylinder into a rectangle. Its width is the circumference at pitch diameter and its axial rise is the lead. The angle of that line to the circumferential direction has tangent equal to lead divided by that circumference. For the school screw use the pitch diameter rather than the major diameter in this construction. A multi-start example needs the number of starts multiplied by pitch in the numerator.

## Compare like with like

The linked lead-aware calculator is a simplified model. With a symmetric angle specified in the axial plane it calculates the corresponding normal half-angle, the wire diameter required by its construction and the expected span. Its simple-formula comparison uses that very same calculated wire diameter. Comparing its result against an earlier 0.850 mm set span without adjusting the wire would mix two separate effects.

For a reproducible numerical check, let B denote lead angle and A the axial half-angle. The normal half-angle has tangent equal to tan A times cos B. The model wire equals half the pitch times cos B divided by the cosine of that normal half-angle. The lead-aware predicted span equals pitch diameter plus the model wire times one plus the sine of the normal half-angle. Apply the earlier axial expression to that model wire for the comparison column.

## Decide how much the approximation matters

A numerical difference matters in relation to the decision and remaining margin. A result far from a classroom limit may retain its disposition across two plausible models. An observation very close to a limit may change category. The comparison does not grant permission to use the less demanding model. Obtain the method appropriate to the product, thread form, actual wire diameter, measurement conditions and required uncertainty.

A high lead angle is one warning sign that a simple axial model may be inadequate. Even a low angle does not eliminate wire deformation, measuring-force effects, imperfect flank form or uncertainty in measured pitch. The purpose of this chapter is to expose a modelling assumption, not to replace a complete precision calibration procedure. In particular do not take a difference calculated at the best model wire and add it universally to readings acquired with other wire sizes.

One useful limit check is to imagine the lead angle tending to zero. The normal and axial angles approach one another. The calculated wire tends towards the earlier best-size construction. The two predicted spans approach each other. This independent limiting argument tests the direction of a correction without assuming that every finite-helix example has the same numerical error.

Compare the simplified lead-aware result with the axial model at the same calculated wire diameter. See the [BIZOMAT guide](/tools/three-wire-lead-angle/) for the inputs and use the [calculator](/tools/?tool=three-wire-lead-angle) to check the applicable step.

Review the preceding method in [Reconcile the inspectors](/reados/publications/measuring-threads-over-wires/reconcile-the-inspectors/).

```figure
type: layers
title: Unwrap a helix
caption: Calculate lead from pitch and start count and compare a simplified lead-aware model with the axial approximation.
- Around | One pitch-cylinder circumference
- Along | One lead per revolution
- Inclination | Arctangent of lead divided by circumference
```

```figure
type: svg
title: Testing a smaller diameter
caption: Model difference µm against pitch diameter mm in the testing a smaller diameter worksheet. Lines connect simulated observations.
alt: The plotted values range from 2.96800 to 5.99800. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Model difference µm</text>
<text class="txs" x="12" y="73">6.3616</text>
<text class="txs" x="12" y="178">2.6044</text>
<text class="txs" x="82" y="193">9.90</text>
<text class="txs" x="419" y="193">14.10</text>
<text class="txs" x="172" y="220">Pitch diameter mm</text>
<path class="la" d="M90.00 77.45 L115.00 87.37 L140.00 96.48 L165.00 104.82 L190.00 112.52 L215.00 119.59 L240.00 126.17 L265.00 132.24 L290.00 137.87 L315.00 143.13 L340.00 148.02 L365.00 152.56 L390.00 156.82 L415.00 160.81 L440.00 164.55"/>
<circle class="bxa" cx="90.00" cy="77.45" r="3"/>
<circle class="bxa" cx="115.00" cy="87.37" r="3"/>
<circle class="bxa" cx="140.00" cy="96.48" r="3"/>
<circle class="bxa" cx="165.00" cy="104.82" r="3"/>
<circle class="bxa" cx="190.00" cy="112.52" r="3"/>
<circle class="bxa" cx="215.00" cy="119.59" r="3"/>
<circle class="bxa" cx="240.00" cy="126.17" r="3"/>
<circle class="bxa" cx="265.00" cy="132.24" r="3"/>
<circle class="bxa" cx="290.00" cy="137.87" r="3"/>
<circle class="bxa" cx="315.00" cy="143.13" r="3"/>
<circle class="bxa" cx="340.00" cy="148.02" r="3"/>
<circle class="bxa" cx="365.00" cy="152.56" r="3"/>
<circle class="bxa" cx="390.00" cy="156.82" r="3"/>
<circle class="bxa" cx="415.00" cy="160.81" r="3"/>
<circle class="bxa" cx="440.00" cy="164.55" r="3"/>
```

## Use the circumference as a scale check

The circumference of an 18.5 mm pitch cylinder is about 58.12 mm. The single-start school lead of 1.5 mm is a small rise against that run, giving a lead angle close to one and a half degrees. Doubling the start count doubles the tangent, not exactly the angle. Recalculate with the arctangent rather than doubling an already rounded number.

For a much smaller comparison diameter the same lead occupies a greater fraction of one circumference, so the inclination grows. This trend is visible in the trial records. If a spreadsheet predicts a smaller angle as diameter shrinks while lead stays fixed, the circumference and lead have probably been interchanged. Check the input units before interpreting the calculated difference between models.


## Record A · A single-start screw

The drawing specifies a thread with 1 start at an axial pitch of 1.500 mm. Treat the sixty-degree angle as defined in the axial plane. These independent comparison screws span several pitch diameters around 18.500 mm. At each diameter calculate lead angle and the wire required by the simplified lead-aware model. Compare both predictions using that same wire. Report the difference in micrometres and retain its sign.

| Pitch diameter mm | Lead mm | Lead angle degrees | Model wire mm | Lead-aware span mm | Axial span mm | Difference µm |
| --- | --- | --- | --- | --- | --- | --- |
| 16.40 | 1.50 | 1.66762 | 0.865567 | 17.698213 | 17.697663 | 0.550 |
| 16.70 | 1.50 | 1.63768 | 0.865583 | 17.998242 | 17.997712 | 0.531 |
| 17.00 | 1.50 | 1.60880 | 0.865599 | 18.298270 | 18.297758 | 0.512 |
| 17.30 | 1.50 | 1.58091 | 0.865613 | 18.598297 | 18.597802 | 0.494 |
| 17.60 | 1.50 | 1.55398 | 0.865627 | 18.898322 | 18.897844 | 0.478 |
| 17.90 | 1.50 | 1.52795 | 0.865641 | 19.198345 | 19.197883 | 0.462 |
| 18.20 | 1.50 | 1.50277 | 0.865653 | 19.498368 | 19.497921 | 0.447 |
| 18.50 | 1.50 | 1.47841 | 0.865665 | 19.798390 | 19.797957 | 0.432 |
| 18.80 | 1.50 | 1.45483 | 0.865676 | 20.098410 | 20.097991 | 0.419 |
| 19.10 | 1.50 | 1.43199 | 0.865687 | 20.398430 | 20.398024 | 0.406 |
| 19.40 | 1.50 | 1.40986 | 0.865698 | 20.698448 | 20.698055 | 0.393 |
| 19.70 | 1.50 | 1.38839 | 0.865708 | 20.998466 | 20.998085 | 0.381 |
| 20.00 | 1.50 | 1.36758 | 0.865717 | 21.298483 | 21.298113 | 0.370 |
| 20.30 | 1.50 | 1.34737 | 0.865726 | 21.598499 | 21.598140 | 0.359 |
| 20.60 | 1.50 | 1.32776 | 0.865735 | 21.898515 | 21.898166 | 0.349 |


### Interpretation

At the centre of the set, the lead is 1.500 mm and the helix inclination at the pitch cylinder is 1.47841 degrees. The models differ by 0.432 micrometres. The result compares the predicted span under two assumptions at the calculated wire. It is not a universal correction to readings made with the drawer sets. For production, identify the applicable method, measured wire size, angle definition and any required corrections before using a simplified result in a release decision.

## Record B · Two starts on the same pitch

The drawing specifies a thread with 2 starts at an axial pitch of 1.500 mm. Treat the sixty-degree angle as defined in the axial plane. These independent comparison screws span several pitch diameters around 18.500 mm. At each diameter calculate lead angle and the wire required by the simplified lead-aware model. Compare both predictions using that same wire. Report the difference in micrometres and retain its sign.

| Pitch diameter mm | Lead mm | Lead angle degrees | Model wire mm | Lead-aware span mm | Axial span mm | Difference µm |
| --- | --- | --- | --- | --- | --- | --- |
| 16.40 | 3.00 | 3.33242 | 0.864196 | 17.695745 | 17.693549 | 2.196 |
| 16.70 | 3.00 | 3.27269 | 0.864261 | 17.995862 | 17.993744 | 2.118 |
| 17.00 | 3.00 | 3.21506 | 0.864322 | 18.295973 | 18.293929 | 2.044 |
| 17.30 | 3.00 | 3.15942 | 0.864381 | 18.596078 | 18.594104 | 1.974 |
| 17.60 | 3.00 | 3.10567 | 0.864436 | 18.896178 | 18.894270 | 1.908 |
| 17.90 | 3.00 | 3.05372 | 0.864489 | 19.196273 | 19.194428 | 1.844 |
| 18.20 | 3.00 | 3.00348 | 0.864539 | 19.496363 | 19.494579 | 1.784 |
| 18.50 | 3.00 | 2.95486 | 0.864587 | 19.796449 | 19.794722 | 1.727 |
| 18.80 | 3.00 | 2.90779 | 0.864632 | 20.096530 | 20.094858 | 1.672 |
| 19.10 | 3.00 | 2.86219 | 0.864675 | 20.396608 | 20.394988 | 1.620 |
| 19.40 | 3.00 | 2.81801 | 0.864717 | 20.696683 | 20.695112 | 1.571 |
| 19.70 | 3.00 | 2.77516 | 0.864756 | 20.996754 | 20.995231 | 1.523 |
| 20.00 | 3.00 | 2.73360 | 0.864794 | 21.296822 | 21.295344 | 1.478 |
| 20.30 | 3.00 | 2.69326 | 0.864830 | 21.596887 | 21.595452 | 1.435 |
| 20.60 | 3.00 | 2.65409 | 0.864865 | 21.896949 | 21.895555 | 1.393 |


### Interpretation

At the centre of the set, the lead is 3.000 mm and the helix inclination at the pitch cylinder is 2.95486 degrees. The models differ by 1.727 micrometres. The result compares the predicted span under two assumptions at the calculated wire. It is not a universal correction to readings made with the drawer sets. For production, identify the applicable method, measured wire size, angle definition and any required corrections before using a simplified result in a release decision.

## Record C · Testing a smaller diameter

The drawing specifies a thread with 2 starts at an axial pitch of 1.500 mm. Treat the sixty-degree angle as defined in the axial plane. These independent comparison screws span several pitch diameters around 12.000 mm. At each diameter calculate lead angle and the wire required by the simplified lead-aware model. Compare both predictions using that same wire. Report the difference in micrometres and retain its sign.

| Pitch diameter mm | Lead mm | Lead angle degrees | Model wire mm | Lead-aware span mm | Axial span mm | Difference µm |
| --- | --- | --- | --- | --- | --- | --- |
| 9.90 | 3.00 | 5.50957 | 0.861031 | 11.190052 | 11.184054 | 5.998 |
| 10.20 | 3.00 | 5.34847 | 0.861318 | 11.490568 | 11.484916 | 5.653 |
| 10.50 | 3.00 | 5.19651 | 0.861581 | 11.791042 | 11.785705 | 5.336 |
| 10.80 | 3.00 | 5.05292 | 0.861823 | 12.091477 | 12.086431 | 5.046 |
| 11.10 | 3.00 | 4.91703 | 0.862046 | 12.391877 | 12.387099 | 4.778 |
| 11.40 | 3.00 | 4.78825 | 0.862251 | 12.692247 | 12.687715 | 4.532 |
| 11.70 | 3.00 | 4.66602 | 0.862441 | 12.992588 | 12.988285 | 4.303 |
| 12.00 | 3.00 | 4.54987 | 0.862617 | 13.292905 | 13.288813 | 4.092 |
| 12.30 | 3.00 | 4.43934 | 0.862780 | 13.593199 | 13.589303 | 3.896 |
| 12.60 | 3.00 | 4.33405 | 0.862932 | 13.893472 | 13.889759 | 3.713 |
| 12.90 | 3.00 | 4.23363 | 0.863074 | 14.193727 | 14.190183 | 3.543 |
| 13.20 | 3.00 | 4.13775 | 0.863206 | 14.493964 | 14.490579 | 3.385 |
| 13.50 | 3.00 | 4.04611 | 0.863329 | 14.794186 | 14.790949 | 3.237 |
| 13.80 | 3.00 | 3.95843 | 0.863445 | 15.094394 | 15.091296 | 3.098 |
| 14.10 | 3.00 | 3.87447 | 0.863553 | 15.394588 | 15.391620 | 2.968 |


### Interpretation

At the centre of the set, the lead is 3.000 mm and the helix inclination at the pitch cylinder is 4.54987 degrees. The models differ by 4.092 micrometres. The result compares the predicted span under two assumptions at the calculated wire. It is not a universal correction to readings made with the drawer sets. For production, identify the applicable method, measured wire size, angle definition and any required corrections before using a simplified result in a release decision.

## Exercise · Comparing a coarser pitch

The drawing specifies a thread with 3 starts at an axial pitch of 2.000 mm. Treat the sixty-degree angle as defined in the axial plane. These independent comparison screws span several pitch diameters around 22.000 mm. At each diameter calculate lead angle and the wire required by the simplified lead-aware model. Compare both predictions using that same wire. Report the difference in micrometres and retain its sign.

| Pitch diameter mm | Lead mm | Lead angle degrees | Model wire mm | Lead-aware span mm | Axial span mm | Difference µm |
| --- | --- | --- | --- | --- | --- | --- |
| 19.90 | 6.00 | 5.48205 | 1.148107 | 21.620188 | 21.612270 | 7.918 |
| 20.20 | 6.00 | 5.40112 | 1.148300 | 21.920535 | 21.912849 | 7.686 |
| 20.50 | 6.00 | 5.32253 | 1.148484 | 22.220867 | 22.213403 | 7.464 |
| 20.80 | 6.00 | 5.24620 | 1.148661 | 22.521185 | 22.513933 | 7.252 |
| 21.10 | 6.00 | 5.17201 | 1.148830 | 22.821489 | 22.814441 | 7.048 |
| 21.40 | 6.00 | 5.09989 | 1.148993 | 23.121781 | 23.114927 | 6.853 |
| 21.70 | 6.00 | 5.02975 | 1.149148 | 23.422061 | 23.415394 | 6.666 |
| 22.00 | 6.00 | 4.96151 | 1.149298 | 23.722330 | 23.715843 | 6.487 |
| 22.30 | 6.00 | 4.89509 | 1.149441 | 24.022588 | 24.016273 | 6.315 |
| 22.60 | 6.00 | 4.83042 | 1.149579 | 24.322835 | 24.316686 | 6.149 |
| 22.90 | 6.00 | 4.76743 | 1.149712 | 24.623074 | 24.617084 | 5.990 |
| 23.20 | 6.00 | 4.70606 | 1.149839 | 24.923303 | 24.917466 | 5.837 |
| 23.50 | 6.00 | 4.64625 | 1.149962 | 25.223524 | 25.217834 | 5.690 |
| 23.80 | 6.00 | 4.58794 | 1.150080 | 25.523736 | 25.518188 | 5.548 |
| 24.10 | 6.00 | 4.53106 | 1.150193 | 25.823940 | 25.818529 | 5.411 |


### Worked answer

At the centre of the set, the lead is 6.000 mm and the helix inclination at the pitch cylinder is 4.96151 degrees. The models differ by 6.487 micrometres. The result compares the predicted span under two assumptions at the calculated wire. It is not a universal correction to readings made with the drawer sets. For production, identify the applicable method, measured wire size, angle definition and any required corrections before using a simplified result in a release decision.
