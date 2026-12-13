---
book: inspecting-shaft-keyways-and-keyseats
chapterSlug: measure-the-empty-seat
order: 4
title: "Measure the empty seat"
description: "Use local diameter to distinguish a change of floor position from a change in shaft size."
draft: false
---

The inspector sets a floor comparator at the middle station and repeats the reading at the two ends. The numbers differ slightly. Before calling the groove tapered, the apprentice asks which shaft diameter belongs beside each floor observation.

## Match the section and direction

Mark the longitudinal position from one named shoulder. Establish the shaft diameter representative of that section under the authorised inspection method. The top of the circle may be missing exactly where the desired diameter would run. A reading across intact material at another angular position represents the same circle only if the roundness and alignment assumptions hold. A diameter from a distant land needs separate justification.

The lower contact belongs at the opposite tangent. The upper contact must reach the flat floor without touching a corner radius, wall or transition. A wide face bridging two high spots can report a floor that the centre never reaches. Check the contact footprint and repeat at a deliberately different lateral location within the usable flat.

## Separate changes of size and cut

Suppose the side cut stays at four as local diameter increases. The missing height for the same width falls slightly. The expected floor span therefore increases by slightly more than the diameter increase. Subtracting each observed span from a fixed nominal forty would create an apparent decrease in side depth.

Now imagine the opposite situation. The empty span remains exactly 35.078784 while local diameter grows. The centre depth increases and the chord height decreases. Both effects increase the inferred side cut. A constant instrument reading can conceal a change that matters to the drawing.

## Preserve the raw pair

Keep the local diameter, effective width and empty span together. Recompute the chord height for each pair before translating the cut. Label nominal dimensions explicitly if the exercise supplies them in place of observations. The final worksheet column deliberately uses a nominal diameter of forty for both parts of the reconstruction. Its disagreement with the preceding column measures the cost of that choice.

In the running case the central diameter is confirmed as forty and the width as twelve. The empty span agrees with the expected value at the available precision. That finding narrows the next investigation to what changes between the empty and occupied conditions. It leaves open any local behaviour missed by the floor contact.

Review the preceding method in [Translate the side depth](/reados/publications/inspecting-shaft-keyways-and-keyseats/translate-the-side-depth/).

```figure
type: layers
title: From local diameter to recovered cut
caption: Use local diameter to distinguish a change of floor position from a change in shaft size.
- Locate | Local diameter
- Establish | Floor reading
- Check | Recovered cut
```

```figure
type: svg
title: Constant floor span
caption: Side depth mm against local d in the constant floor span worksheet. Lines connect simulated observations.
alt: The plotted values range from 3.95391 to 4.04608. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Side depth mm</text>
<text class="txs" x="3" y="70">4.0571</text>
<text class="txs" x="3" y="178">3.9429</text>
<text class="txs" x="82" y="193">39.955</text>
<text class="txs" x="388" y="193">40.045</text>
<text class="txs" x="172" y="220">Local D</text>
<path class="la" d="M90.00 164.55 L99.72 162.13 L109.44 159.71 L119.17 157.29 L128.89 154.87 L138.61 152.45 L148.33 150.03 L167.78 145.19 L187.22 140.35 L206.67 135.51 L226.11 130.68 L245.56 125.84 L265.00 121.00 L284.44 116.16 L303.89 111.32 L323.33 106.48 L342.78 101.64 L362.22 96.81 L381.67 91.97 L391.39 89.55 L401.11 87.13 L410.83 84.71 L420.56 82.29 L430.28 79.87 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="99.72" cy="162.13" r="3"/>
<circle class="bxa" cx="109.44" cy="159.71" r="3"/>
<circle class="bxa" cx="119.17" cy="157.29" r="3"/>
<circle class="bxa" cx="128.89" cy="154.87" r="3"/>
<circle class="bxa" cx="138.61" cy="152.45" r="3"/>
<circle class="bxa" cx="148.33" cy="150.03" r="3"/>
<circle class="bxa" cx="167.78" cy="145.19" r="3"/>
<circle class="bxa" cx="187.22" cy="140.35" r="3"/>
<circle class="bxa" cx="206.67" cy="135.51" r="3"/>
<circle class="bxa" cx="226.11" cy="130.68" r="3"/>
<circle class="bxa" cx="245.56" cy="125.84" r="3"/>
<circle class="bxa" cx="265.00" cy="121.00" r="3"/>
<circle class="bxa" cx="284.44" cy="116.16" r="3"/>
<circle class="bxa" cx="303.89" cy="111.32" r="3"/>
<circle class="bxa" cx="323.33" cy="106.48" r="3"/>
<circle class="bxa" cx="342.78" cy="101.64" r="3"/>
<circle class="bxa" cx="362.22" cy="96.81" r="3"/>
<circle class="bxa" cx="381.67" cy="91.97" r="3"/>
<circle class="bxa" cx="391.39" cy="89.55" r="3"/>
<circle class="bxa" cx="401.11" cy="87.13" r="3"/>
<circle class="bxa" cx="410.83" cy="84.71" r="3"/>
<circle class="bxa" cx="420.56" cy="82.29" r="3"/>
<circle class="bxa" cx="430.28" cy="79.87" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Keep the comparison local

The four records are controlled experiments in diameter. The horizontal axis on the graph represents size, even though a similar looking trace might be obtained by moving along a tapered shaft. Assigning physical stations to these examples would require another observation. Begin with the row at exactly forty. Every experiment agrees there. Next compare the largest and smallest diameters using the same calculation in each case. This guards against another common shortcut, checking a spreadsheet only at the nominal size where an incorrect fixed reference gives the expected answer by coincidence.

## Record A · Constant side cut

Which column invents a changing cut on this specimen?

| Local D | Width | Height Y | Floor S | Centre depth | Side depth | Using D40 |
| --- | --- | --- | --- | --- | --- | --- |
| 39.955000 | 12 | 0.922304 | 35.032696 | 4.922304 | 4.000000 | 4.046088 |
| 39.957500 | 12 | 0.922243 | 35.035257 | 4.922243 | 4.000000 | 4.043527 |
| 39.960000 | 12 | 0.922183 | 35.037817 | 4.922183 | 4.000000 | 4.040967 |
| 39.962500 | 12 | 0.922122 | 35.040378 | 4.922122 | 4.000000 | 4.038406 |
| 39.965000 | 12 | 0.922062 | 35.042938 | 4.922062 | 4.000000 | 4.035846 |
| 39.967500 | 12 | 0.922001 | 35.045499 | 4.922001 | 4.000000 | 4.033285 |
| 39.970000 | 12 | 0.921941 | 35.048059 | 4.921941 | 4.000000 | 4.030725 |
| 39.975000 | 12 | 0.921820 | 35.053180 | 4.921820 | 4.000000 | 4.025604 |
| 39.980000 | 12 | 0.921699 | 35.058301 | 4.921699 | 4.000000 | 4.020483 |
| 39.985000 | 12 | 0.921578 | 35.063422 | 4.921578 | 4.000000 | 4.015362 |
| 39.990000 | 12 | 0.921457 | 35.068543 | 4.921457 | 4.000000 | 4.010241 |
| 39.995000 | 12 | 0.921337 | 35.073663 | 4.921337 | 4.000000 | 4.005121 |
| 40.000000 | 12 | 0.921216 | 35.078784 | 4.921216 | 4.000000 | 4.000000 |
| 40.005000 | 12 | 0.921095 | 35.083905 | 4.921095 | 4.000000 | 3.994879 |
| 40.010000 | 12 | 0.920975 | 35.089025 | 4.920975 | 4.000000 | 3.989759 |
| 40.015000 | 12 | 0.920854 | 35.094146 | 4.920854 | 4.000000 | 3.984638 |
| 40.020000 | 12 | 0.920733 | 35.099267 | 4.920733 | 4.000000 | 3.979517 |
| 40.025000 | 12 | 0.920613 | 35.104387 | 4.920613 | 4.000000 | 3.974397 |
| 40.030000 | 12 | 0.920492 | 35.109508 | 4.920492 | 4.000000 | 3.969276 |
| 40.032500 | 12 | 0.920432 | 35.112068 | 4.920432 | 4.000000 | 3.966716 |
| 40.035000 | 12 | 0.920372 | 35.114628 | 4.920372 | 4.000000 | 3.964156 |
| 40.037500 | 12 | 0.920312 | 35.117188 | 4.920312 | 4.000000 | 3.961596 |
| 40.040000 | 12 | 0.920251 | 35.119749 | 4.920251 | 4.000000 | 3.959035 |
| 40.042500 | 12 | 0.920191 | 35.122309 | 4.920191 | 4.000000 | 3.956475 |
| 40.045000 | 12 | 0.920131 | 35.124869 | 4.920131 | 4.000000 | 3.953915 |


### Interpretation

The final column uses the nominal forty throughout. It treats changes of opposite surface position and chord height as changes of cut. The local reconstruction gives four throughout.

## Record B · Constant floor span

What can an unchanging floor span hide?

| Local D | Width | Height Y | Floor S | Centre depth | Side depth | Using D40 |
| --- | --- | --- | --- | --- | --- | --- |
| 39.955000 | 12 | 0.922304 | 35.078784 | 4.876216 | 3.953912 | 4.000000 |
| 39.957500 | 12 | 0.922243 | 35.078784 | 4.878716 | 3.956473 | 4.000000 |
| 39.960000 | 12 | 0.922183 | 35.078784 | 4.881216 | 3.959033 | 4.000000 |
| 39.962500 | 12 | 0.922122 | 35.078784 | 4.883716 | 3.961594 | 4.000000 |
| 39.965000 | 12 | 0.922062 | 35.078784 | 4.886216 | 3.964154 | 4.000000 |
| 39.967500 | 12 | 0.922001 | 35.078784 | 4.888716 | 3.966715 | 4.000000 |
| 39.970000 | 12 | 0.921941 | 35.078784 | 4.891216 | 3.969275 | 4.000000 |
| 39.975000 | 12 | 0.921820 | 35.078784 | 4.896216 | 3.974396 | 4.000000 |
| 39.980000 | 12 | 0.921699 | 35.078784 | 4.901216 | 3.979517 | 4.000000 |
| 39.985000 | 12 | 0.921578 | 35.078784 | 4.906216 | 3.984638 | 4.000000 |
| 39.990000 | 12 | 0.921457 | 35.078784 | 4.911216 | 3.989759 | 4.000000 |
| 39.995000 | 12 | 0.921337 | 35.078784 | 4.916216 | 3.994879 | 4.000000 |
| 40.000000 | 12 | 0.921216 | 35.078784 | 4.921216 | 4.000000 | 4.000000 |
| 40.005000 | 12 | 0.921095 | 35.078784 | 4.926216 | 4.005121 | 4.000000 |
| 40.010000 | 12 | 0.920975 | 35.078784 | 4.931216 | 4.010241 | 4.000000 |
| 40.015000 | 12 | 0.920854 | 35.078784 | 4.936216 | 4.015362 | 4.000000 |
| 40.020000 | 12 | 0.920733 | 35.078784 | 4.941216 | 4.020483 | 4.000000 |
| 40.025000 | 12 | 0.920613 | 35.078784 | 4.946216 | 4.025603 | 4.000000 |
| 40.030000 | 12 | 0.920492 | 35.078784 | 4.951216 | 4.030724 | 4.000000 |
| 40.032500 | 12 | 0.920432 | 35.078784 | 4.953716 | 4.033284 | 4.000000 |
| 40.035000 | 12 | 0.920372 | 35.078784 | 4.956216 | 4.035844 | 4.000000 |
| 40.037500 | 12 | 0.920312 | 35.078784 | 4.958716 | 4.038404 | 4.000000 |
| 40.040000 | 12 | 0.920251 | 35.078784 | 4.961216 | 4.040965 | 4.000000 |
| 40.042500 | 12 | 0.920191 | 35.078784 | 4.963716 | 4.043525 | 4.000000 |
| 40.045000 | 12 | 0.920131 | 35.078784 | 4.966216 | 4.046085 | 4.000000 |


### Interpretation

With the opposite surface as origin, the floor stays put. The local chord moves as diameter varies. Side depth therefore changes even though a single floor comparator shows no movement.

## Record C · Fixed centre depth

How can a constant centre depth coexist with a changing side depth?

| Local D | Width | Height Y | Floor S | Centre depth | Side depth | Using D40 |
| --- | --- | --- | --- | --- | --- | --- |
| 39.955000 | 12 | 0.922304 | 35.033784 | 4.921216 | 3.998912 | 4.045000 |
| 39.957500 | 12 | 0.922243 | 35.036284 | 4.921216 | 3.998973 | 4.042500 |
| 39.960000 | 12 | 0.922183 | 35.038784 | 4.921216 | 3.999033 | 4.040000 |
| 39.962500 | 12 | 0.922122 | 35.041284 | 4.921216 | 3.999094 | 4.037500 |
| 39.965000 | 12 | 0.922062 | 35.043784 | 4.921216 | 3.999154 | 4.035000 |
| 39.967500 | 12 | 0.922001 | 35.046284 | 4.921216 | 3.999215 | 4.032500 |
| 39.970000 | 12 | 0.921941 | 35.048784 | 4.921216 | 3.999275 | 4.030000 |
| 39.975000 | 12 | 0.921820 | 35.053784 | 4.921216 | 3.999396 | 4.025000 |
| 39.980000 | 12 | 0.921699 | 35.058784 | 4.921216 | 3.999517 | 4.020000 |
| 39.985000 | 12 | 0.921578 | 35.063784 | 4.921216 | 3.999638 | 4.015000 |
| 39.990000 | 12 | 0.921457 | 35.068784 | 4.921216 | 3.999759 | 4.010000 |
| 39.995000 | 12 | 0.921337 | 35.073784 | 4.921216 | 3.999879 | 4.005000 |
| 40.000000 | 12 | 0.921216 | 35.078784 | 4.921216 | 4.000000 | 4.000000 |
| 40.005000 | 12 | 0.921095 | 35.083784 | 4.921216 | 4.000121 | 3.995000 |
| 40.010000 | 12 | 0.920975 | 35.088784 | 4.921216 | 4.000241 | 3.990000 |
| 40.015000 | 12 | 0.920854 | 35.093784 | 4.921216 | 4.000362 | 3.985000 |
| 40.020000 | 12 | 0.920733 | 35.098784 | 4.921216 | 4.000483 | 3.980000 |
| 40.025000 | 12 | 0.920613 | 35.103784 | 4.921216 | 4.000603 | 3.975000 |
| 40.030000 | 12 | 0.920492 | 35.108784 | 4.921216 | 4.000724 | 3.970000 |
| 40.032500 | 12 | 0.920432 | 35.111284 | 4.921216 | 4.000784 | 3.967500 |
| 40.035000 | 12 | 0.920372 | 35.113784 | 4.921216 | 4.000844 | 3.965000 |
| 40.037500 | 12 | 0.920312 | 35.116284 | 4.921216 | 4.000904 | 3.962500 |
| 40.040000 | 12 | 0.920251 | 35.118784 | 4.921216 | 4.000965 | 3.960000 |
| 40.042500 | 12 | 0.920191 | 35.121284 | 4.921216 | 4.001025 | 3.957500 |
| 40.045000 | 12 | 0.920131 | 35.123784 | 4.921216 | 4.001085 | 3.955000 |


### Interpretation

The centre depth includes the missing height. That height decreases as diameter rises, so more of the fixed total belongs to the straight side.

## Exercise · Moving cut

Does the nominal calculation get the direction right here? Compare the two endpoint readings.

| Local D | Width | Height Y | Floor S | Centre depth | Side depth | Using D40 |
| --- | --- | --- | --- | --- | --- | --- |
| 39.955000 | 12 | 0.922304 | 35.122696 | 4.832304 | 3.910000 | 3.956088 |
| 39.957500 | 12 | 0.922243 | 35.120257 | 4.837243 | 3.915000 | 3.958527 |
| 39.960000 | 12 | 0.922183 | 35.117817 | 4.842183 | 3.920000 | 3.960967 |
| 39.962500 | 12 | 0.922122 | 35.115378 | 4.847122 | 3.925000 | 3.963406 |
| 39.965000 | 12 | 0.922062 | 35.112938 | 4.852062 | 3.930000 | 3.965846 |
| 39.967500 | 12 | 0.922001 | 35.110499 | 4.857001 | 3.935000 | 3.968285 |
| 39.970000 | 12 | 0.921941 | 35.108059 | 4.861941 | 3.940000 | 3.970725 |
| 39.975000 | 12 | 0.921820 | 35.103180 | 4.871820 | 3.950000 | 3.975604 |
| 39.980000 | 12 | 0.921699 | 35.098301 | 4.881699 | 3.960000 | 3.980483 |
| 39.985000 | 12 | 0.921578 | 35.093422 | 4.891578 | 3.970000 | 3.985362 |
| 39.990000 | 12 | 0.921457 | 35.088543 | 4.901457 | 3.980000 | 3.990241 |
| 39.995000 | 12 | 0.921337 | 35.083663 | 4.911337 | 3.990000 | 3.995121 |
| 40.000000 | 12 | 0.921216 | 35.078784 | 4.921216 | 4.000000 | 4.000000 |
| 40.005000 | 12 | 0.921095 | 35.073905 | 4.931095 | 4.010000 | 4.004879 |
| 40.010000 | 12 | 0.920975 | 35.069025 | 4.940975 | 4.020000 | 4.009759 |
| 40.015000 | 12 | 0.920854 | 35.064146 | 4.950854 | 4.030000 | 4.014638 |
| 40.020000 | 12 | 0.920733 | 35.059267 | 4.960733 | 4.040000 | 4.019517 |
| 40.025000 | 12 | 0.920613 | 35.054387 | 4.970613 | 4.050000 | 4.024397 |
| 40.030000 | 12 | 0.920492 | 35.049508 | 4.980492 | 4.060000 | 4.029276 |
| 40.032500 | 12 | 0.920432 | 35.047068 | 4.985432 | 4.065000 | 4.031716 |
| 40.035000 | 12 | 0.920372 | 35.044628 | 4.990372 | 4.070000 | 4.034156 |
| 40.037500 | 12 | 0.920312 | 35.042188 | 4.995312 | 4.075000 | 4.036596 |
| 40.040000 | 12 | 0.920251 | 35.039749 | 5.000251 | 4.080000 | 4.039035 |
| 40.042500 | 12 | 0.920191 | 35.037309 | 5.005191 | 4.085000 | 4.041475 |
| 40.045000 | 12 | 0.920131 | 35.034869 | 5.010131 | 4.090000 | 4.043915 |


### Worked answer

The actual cut increases by twice the diameter change. The floor span falls as diameter rises, so the nominal calculation also indicates an increase but understates it. Comparing the endpoint differences exposes the lost contribution.
