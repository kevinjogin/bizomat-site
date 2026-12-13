---
book: measuring-large-radii-without-a-cmm
chapterSlug: read-a-profile-signature
order: 7
title: "Read a profile signature"
description: "Compare measured heights with predictions at several spans and investigate a local departure."
draft: false
---

A third inspector offers to take ten readings without disturbing the setup. That would help describe short term scatter. It would leave the same two contact regions carrying every observation. To learn about the shape of the template the group decides to change spacing.

## Predict what a circle should do

Keep the candidate surface radius at 257.5. With ten millimetre rolls the centre radius is 252.5. For each outside span find b, subtract b squared from A squared and take the positive square root. The difference between A and that root is the predicted rise. Add ten for the predicted plate height.

For a particularly shallow rise the subtraction can discard useful digits. Multiply the difference by the matching sum and divide by that sum. The numerator collapses to b squared. Divide that square by A plus the root to get the same small rise without subtracting two nearly equal values.

Subtract predicted height from observed height in that order. A positive residual means the surface was observed higher than predicted. On this hollow template that corresponds to a smaller apparent radius. Looking first at the residual in height units makes a constant instrument offset easier to recognise.

## Break the connection between time and position

If a student works steadily from narrow to wide, a slow drift in the comparator appears as a trend along the profile. Include a return to 110 between groups of settings. Repeat some settings in reverse order. Write the sequence number alongside the span so that a later sort does not destroy this information.

Exchange the left and right rolls while preserving their marked contact sections. Then repeat after a controlled change of section. A difference that follows a particular roll suggests a different investigation from one that remains tied to a particular region of the template. Several contacts contribute to each result. A high residual alone cannot identify the defective side.

## Respect the available land

The simulated sweeps extend to 155 to show the effect of spacing on an unrestricted comparison arc. The actual training template with its shorter land cannot supply the entire series. For the real decision keep only settings supported by a contact check and inspect inaccessible regions separately. Do not fit a new circle through every observation and then use the same observations as independent proof of that circle.

Review the preceding method in [Follow a height error](/reados/publications/measuring-large-radii-without-a-cmm/follow-a-height-error/).

```figure
type: layers
title: From predicted height to independent check
caption: Compare measured heights with predictions at several spans and investigate a local departure.
- Locate | Predicted height
- Establish | Signed residual
- Check | Independent check
```

```figure
type: svg
title: Middle contact band
caption: Height residual mm against outside l in the middle contact band worksheet. Lines connect simulated observations.
alt: The plotted values range from 0.00000 to 0.02500. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Height residual mm</text>
<text class="txs" x="3" y="70">0.0280</text>
<text class="txs" x="3" y="178">-0.0030</text>
<text class="txs" x="82" y="193">65.000</text>
<text class="txs" x="388" y="193">155.000</text>
<text class="txs" x="172" y="220">Outside L</text>
<path class="la" d="M90.00 164.55 L99.72 164.55 L109.44 164.55 L119.17 164.55 L128.89 164.55 L138.61 164.55 L148.33 164.55 L167.78 164.55 L187.22 164.55 L206.67 164.55 L226.11 77.45 L245.56 77.45 L265.00 77.45 L284.44 77.45 L303.89 77.45 L323.33 164.55 L342.78 164.55 L362.22 164.55 L381.67 164.55 L391.39 164.55 L401.11 164.55 L410.83 164.55 L420.56 164.55 L430.28 164.55 L440.00 164.55"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="99.72" cy="164.55" r="3"/>
<circle class="bxa" cx="109.44" cy="164.55" r="3"/>
<circle class="bxa" cx="119.17" cy="164.55" r="3"/>
<circle class="bxa" cx="128.89" cy="164.55" r="3"/>
<circle class="bxa" cx="138.61" cy="164.55" r="3"/>
<circle class="bxa" cx="148.33" cy="164.55" r="3"/>
<circle class="bxa" cx="167.78" cy="164.55" r="3"/>
<circle class="bxa" cx="187.22" cy="164.55" r="3"/>
<circle class="bxa" cx="206.67" cy="164.55" r="3"/>
<circle class="bxa" cx="226.11" cy="77.45" r="3"/>
<circle class="bxa" cx="245.56" cy="77.45" r="3"/>
<circle class="bxa" cx="265.00" cy="77.45" r="3"/>
<circle class="bxa" cx="284.44" cy="77.45" r="3"/>
<circle class="bxa" cx="303.89" cy="77.45" r="3"/>
<circle class="bxa" cx="323.33" cy="164.55" r="3"/>
<circle class="bxa" cx="342.78" cy="164.55" r="3"/>
<circle class="bxa" cx="362.22" cy="164.55" r="3"/>
<circle class="bxa" cx="381.67" cy="164.55" r="3"/>
<circle class="bxa" cx="391.39" cy="164.55" r="3"/>
<circle class="bxa" cx="401.11" cy="164.55" r="3"/>
<circle class="bxa" cx="410.83" cy="164.55" r="3"/>
<circle class="bxa" cx="420.56" cy="164.55" r="3"/>
<circle class="bxa" cx="430.28" cy="164.55" r="3"/>
<circle class="bxa" cx="440.00" cy="164.55" r="3"/>
```

## Keep an independent baseline

The reference sweep below is generated from a known circle. A workshop profile often arrives without such a reference. If a radius is estimated from the first setting, label that setting as the source of the prediction. A zero residual there follows from the calculation. Mark the remaining observations as challenges and retain their original heights. Repeating this exercise with a different starting setting can expose how heavily the prediction depends on one observation. The following sheets retain the original radius throughout so that the residual patterns can be compared directly.

## Record A · Reference sweep

Why does the apparent radius stay constant when the height more than doubles?

| Outside L | Half span | Expected H | Observed H | Residual | Apparent R | Error |
| --- | --- | --- | --- | --- | --- | --- |
| 65 | 27.500000 | 11.501992 | 11.501992 | 0 | 257.500000 | 0.000000 |
| 67.500000 | 28.750000 | 11.642097 | 11.642097 | 0 | 257.500000 | 0.000000 |
| 70 | 30.000000 | 11.788512 | 11.788512 | 0 | 257.500000 | 0.000000 |
| 72.500000 | 31.250000 | 11.941249 | 11.941249 | 0 | 257.500000 | 0.000000 |
| 75 | 32.500000 | 12.100319 | 12.100319 | 0 | 257.500000 | 0.000000 |
| 77.500000 | 33.750000 | 12.265735 | 12.265735 | 0 | 257.500000 | 0.000000 |
| 80 | 35.000000 | 12.437508 | 12.437508 | 0 | 257.500000 | 0.000000 |
| 85 | 37.500000 | 12.800180 | 12.800180 | 0 | 257.500000 | 0.000000 |
| 90 | 40.000000 | 13.188448 | 13.188448 | 0 | 257.500000 | 0.000000 |
| 95 | 42.500000 | 13.602431 | 13.602431 | 0 | 257.500000 | 0.000000 |
| 100 | 45.000000 | 14.042257 | 14.042257 | 0 | 257.500000 | 0.000000 |
| 105 | 47.500000 | 14.508065 | 14.508065 | 0 | 257.500000 | 0.000000 |
| 110 | 50.000000 | 15.000000 | 15.000000 | 0 | 257.500000 | 0.000000 |
| 115 | 52.500000 | 15.518219 | 15.518219 | 0 | 257.500000 | 0.000000 |
| 120 | 55.000000 | 16.062888 | 16.062888 | 0 | 257.500000 | 0.000000 |
| 125 | 57.500000 | 16.634183 | 16.634183 | 0 | 257.500000 | 0.000000 |
| 130 | 60.000000 | 17.232289 | 17.232289 | 0 | 257.500000 | 0.000000 |
| 135 | 62.500000 | 17.857404 | 17.857404 | 0 | 257.500000 | 0.000000 |
| 140 | 65.000000 | 18.509734 | 18.509734 | 0 | 257.500000 | 0.000000 |
| 142.500000 | 66.250000 | 18.846173 | 18.846173 | 0 | 257.500000 | 0.000000 |
| 145 | 67.500000 | 19.189499 | 19.189499 | 0 | 257.500000 | 0.000000 |
| 147.500000 | 68.750000 | 19.539741 | 19.539741 | 0 | 257.500000 | 0.000000 |
| 150 | 70.000000 | 19.896929 | 19.896929 | 0 | 257.500000 | 0.000000 |
| 152.500000 | 71.250000 | 20.261094 | 20.261094 | 0 | 257.500000 | 0.000000 |
| 155 | 72.500000 | 20.632268 | 20.632268 | 0 | 257.500000 | 0.000000 |


### Interpretation

Each height belongs to a different span on the same constructed circle. Compare each observation with its own prediction before looking for a trend in the differences.

## Record B · Zero displaced

Which column identifies the shared offset most directly?

| Outside L | Half span | Expected H | Observed H | Residual | Apparent R | Error |
| --- | --- | --- | --- | --- | --- | --- |
| 65 | 27.500000 | 11.501992 | 11.513992 | 0.012000 | 255.510621 | -1.989379 |
| 67.500000 | 28.750000 | 11.642097 | 11.654097 | 0.012000 | 255.680141 | -1.819859 |
| 70 | 30.000000 | 11.788512 | 11.800512 | 0.012000 | 255.829106 | -1.670894 |
| 72.500000 | 31.250000 | 11.941249 | 11.953249 | 0.012000 | 255.960702 | -1.539298 |
| 75 | 32.500000 | 12.100319 | 12.112319 | 0.012000 | 256.077524 | -1.422476 |
| 77.500000 | 33.750000 | 12.265735 | 12.277735 | 0.012000 | 256.181699 | -1.318301 |
| 80 | 35.000000 | 12.437508 | 12.449508 | 0.012000 | 256.274987 | -1.225013 |
| 85 | 37.500000 | 12.800180 | 12.812180 | 0.012000 | 256.434519 | -1.065481 |
| 90 | 40.000000 | 13.188448 | 13.200448 | 0.012000 | 256.565235 | -0.934765 |
| 95 | 42.500000 | 13.602431 | 13.614431 | 0.012000 | 256.673674 | -0.826326 |
| 100 | 45.000000 | 14.042257 | 14.054257 | 0.012000 | 256.764620 | -0.735380 |
| 105 | 47.500000 | 14.508065 | 14.520065 | 0.012000 | 256.841640 | -0.658360 |
| 110 | 50.000000 | 15.000000 | 15.012000 | 0.012000 | 256.907437 | -0.592563 |
| 115 | 52.500000 | 15.518219 | 15.530219 | 0.012000 | 256.964088 | -0.535912 |
| 120 | 55.000000 | 16.062888 | 16.074888 | 0.012000 | 257.013214 | -0.486786 |
| 125 | 57.500000 | 16.634183 | 16.646183 | 0.012000 | 257.056088 | -0.443912 |
| 130 | 60.000000 | 17.232289 | 17.244289 | 0.012000 | 257.093730 | -0.406270 |
| 135 | 62.500000 | 17.857404 | 17.869404 | 0.012000 | 257.126955 | -0.373045 |
| 140 | 65.000000 | 18.509734 | 18.521734 | 0.012000 | 257.156430 | -0.343570 |
| 142.500000 | 66.250000 | 18.846173 | 18.858173 | 0.012000 | 257.169935 | -0.330065 |
| 145 | 67.500000 | 19.189499 | 19.201499 | 0.012000 | 257.182698 | -0.317302 |
| 147.500000 | 68.750000 | 19.539741 | 19.551741 | 0.012000 | 257.194773 | -0.305227 |
| 150 | 70.000000 | 19.896929 | 19.908929 | 0.012000 | 257.206208 | -0.293792 |
| 152.500000 | 71.250000 | 20.261094 | 20.273094 | 0.012000 | 257.217048 | -0.282952 |
| 155 | 72.500000 | 20.632268 | 20.644268 | 0.012000 | 257.227333 | -0.272667 |


### Interpretation

Residual stays at positive 0.012. The varying radius errors could falsely suggest changing curvature. Return to the reference before assigning a shape to the template.

## Record C · Middle contact band

List the affected settings and choose two more observations near their boundaries.

| Outside L | Half span | Expected H | Observed H | Residual | Apparent R | Error |
| --- | --- | --- | --- | --- | --- | --- |
| 65 | 27.500000 | 11.501992 | 11.501992 | 0 | 257.500000 | 0.000000 |
| 67.500000 | 28.750000 | 11.642097 | 11.642097 | 0 | 257.500000 | 0.000000 |
| 70 | 30.000000 | 11.788512 | 11.788512 | 0 | 257.500000 | 0.000000 |
| 72.500000 | 31.250000 | 11.941249 | 11.941249 | 0 | 257.500000 | 0.000000 |
| 75 | 32.500000 | 12.100319 | 12.100319 | 0 | 257.500000 | 0.000000 |
| 77.500000 | 33.750000 | 12.265735 | 12.265735 | 0 | 257.500000 | 0.000000 |
| 80 | 35.000000 | 12.437508 | 12.437508 | 0 | 257.500000 | 0.000000 |
| 85 | 37.500000 | 12.800180 | 12.800180 | 0 | 257.500000 | 0.000000 |
| 90 | 40.000000 | 13.188448 | 13.188448 | 0 | 257.500000 | 0.000000 |
| 95 | 42.500000 | 13.602431 | 13.602431 | 0 | 257.500000 | 0.000000 |
| 100 | 45.000000 | 14.042257 | 14.067257 | 0.025000 | 255.972894 | -1.527106 |
| 105 | 47.500000 | 14.508065 | 14.533065 | 0.025000 | 256.132385 | -1.367615 |
| 110 | 50.000000 | 15.000000 | 15.025000 | 0.025000 | 256.268719 | -1.231281 |
| 115 | 52.500000 | 15.518219 | 15.543219 | 0.025000 | 256.386165 | -1.113835 |
| 120 | 55.000000 | 16.062888 | 16.087888 | 0.025000 | 256.488054 | -1.011946 |
| 125 | 57.500000 | 16.634183 | 16.634183 | 0 | 257.500000 | 0.000000 |
| 130 | 60.000000 | 17.232289 | 17.232289 | 0 | 257.500000 | 0.000000 |
| 135 | 62.500000 | 17.857404 | 17.857404 | 0 | 257.500000 | 0.000000 |
| 140 | 65.000000 | 18.509734 | 18.509734 | 0 | 257.500000 | 0.000000 |
| 142.500000 | 66.250000 | 18.846173 | 18.846173 | 0 | 257.500000 | 0.000000 |
| 145 | 67.500000 | 19.189499 | 19.189499 | 0 | 257.500000 | 0.000000 |
| 147.500000 | 68.750000 | 19.539741 | 19.539741 | 0 | 257.500000 | 0.000000 |
| 150 | 70.000000 | 19.896929 | 19.896929 | 0 | 257.500000 | 0.000000 |
| 152.500000 | 71.250000 | 20.261094 | 20.261094 | 0 | 257.500000 | 0.000000 |
| 155 | 72.500000 | 20.632268 | 20.632268 | 0 | 257.500000 | 0.000000 |


### Interpretation

The affected outside spans run from 100 through 120. Try 97.5 and 122.5. Also repeat with the rolls exchanged to check whether the effect follows the pair.

## Exercise · Single excursion

Where should the next inspection begin if only one additional setting is available?

| Outside L | Half span | Expected H | Observed H | Residual | Apparent R | Error |
| --- | --- | --- | --- | --- | --- | --- |
| 65 | 27.500000 | 11.501992 | 11.501992 | 0 | 257.500000 | 0.000000 |
| 67.500000 | 28.750000 | 11.642097 | 11.642097 | 0 | 257.500000 | 0.000000 |
| 70 | 30.000000 | 11.788512 | 11.788512 | 0 | 257.500000 | 0.000000 |
| 72.500000 | 31.250000 | 11.941249 | 11.941249 | 0 | 257.500000 | 0.000000 |
| 75 | 32.500000 | 12.100319 | 12.100319 | 0 | 257.500000 | 0.000000 |
| 77.500000 | 33.750000 | 12.265735 | 12.265735 | 0 | 257.500000 | 0.000000 |
| 80 | 35.000000 | 12.437508 | 12.437508 | 0 | 257.500000 | 0.000000 |
| 85 | 37.500000 | 12.800180 | 12.800180 | 0 | 257.500000 | 0.000000 |
| 90 | 40.000000 | 13.188448 | 13.188448 | 0 | 257.500000 | 0.000000 |
| 95 | 42.500000 | 13.602431 | 13.602431 | 0 | 257.500000 | 0.000000 |
| 100 | 45.000000 | 14.042257 | 14.042257 | 0 | 257.500000 | 0.000000 |
| 105 | 47.500000 | 14.508065 | 14.508065 | 0 | 257.500000 | 0.000000 |
| 110 | 50.000000 | 15.000000 | 15.000000 | 0 | 257.500000 | 0.000000 |
| 115 | 52.500000 | 15.518219 | 15.518219 | 0 | 257.500000 | 0.000000 |
| 120 | 55.000000 | 16.062888 | 16.062888 | 0 | 257.500000 | 0.000000 |
| 125 | 57.500000 | 16.634183 | 16.620183 | -0.014000 | 258.019958 | 0.519958 |
| 130 | 60.000000 | 17.232289 | 17.232289 | 0 | 257.500000 | 0.000000 |
| 135 | 62.500000 | 17.857404 | 17.857404 | 0 | 257.500000 | 0.000000 |
| 140 | 65.000000 | 18.509734 | 18.509734 | 0 | 257.500000 | 0.000000 |
| 142.500000 | 66.250000 | 18.846173 | 18.846173 | 0 | 257.500000 | 0.000000 |
| 145 | 67.500000 | 19.189499 | 19.189499 | 0 | 257.500000 | 0.000000 |
| 147.500000 | 68.750000 | 19.539741 | 19.539741 | 0 | 257.500000 | 0.000000 |
| 150 | 70.000000 | 19.896929 | 19.896929 | 0 | 257.500000 | 0.000000 |
| 152.500000 | 71.250000 | 20.261094 | 20.261094 | 0 | 257.500000 | 0.000000 |
| 155 | 72.500000 | 20.632268 | 20.632268 | 0 | 257.500000 | 0.000000 |


### Worked answer

Repeat 125 after rebuilding the setup. Its height is low by 0.014 while both neighbours agree. A persistent difference deserves closer investigation. A disappearing one still belongs in the original record.
