---
book: measuring-large-radii-without-a-cmm
chapterSlug: choose-the-contact-span
order: 5
title: "Choose the contact span"
description: "Locate both tangent points before accepting a longer span for better sensitivity."
draft: false
---

The instructor offers a longer plate and suggests moving the rolls apart. The first calculation looks promising. At a wider spacing the same height error has a smaller influence. Then an inspector marks where each roll touches and finds one mark in the edge relief.

## Locate the tangent instead of the axis

In the hollow setup draw a ray from the centre of curvature through the right roll centre. Continue it until it meets the surface. The ray is normal to both circles at contact. The roll centre lies at distance A along the ray. The contact lies at distance R. Their horizontal coordinates measured from the symmetry line have the same ratio.

Multiply b by R and divide by A to obtain the projected contact coordinate x. With b equal to fifty, R equal to 257.5 and A equal to 252.5, contact lies about 50.9901 from the middle. The other contact is equally far away on the opposite side. A clean band extending exactly fifty each way is too narrow.

On the convex face the same ratio applies with A greater than R. The contact lies inboard of the roll centre. Transferring a contact mark from one face to the other solely because the centres share a spacing would reverse the direction of the allowance.

## Work from the available surface

Suppose the usable half width is 65. Multiply 65 by A divided by R to obtain the largest theoretical half spacing. Double that and add D for the corresponding outside measurement. Equality puts the contact exactly on the boundary. The worksheet requires a positive margin. In a real check the specified exclusion, contact extent and uncertainty in locating the boundary also matter.

Map both ends independently. A relief on only one side still limits a symmetric setup. If the midpoint is moved to escape that relief, establish which section is now being tested. The original centre mark cannot simply be carried over to the moved assembly.

## Compare settings on a common basis

For each candidate compute the height expected on one unchanged template. Increase just that height by 0.010 and reduce the observation again. The last column records how far the inferred radius falls. A smaller penalty is attractive only after the tangent test has passed. The classroom template has 65 of sound land on each side. The shorter lands below belong to separate comparison pieces.

Review the preceding method in [Reverse the curvature](/reados/publications/measuring-large-radii-without-a-cmm/reverse-the-curvature/).

```figure
type: layers
title: From usable land to remaining margin
caption: Locate both tangent points before accepting a longer span for better sensitivity.
- Locate | Usable land
- Establish | Actual contact
- Check | Remaining margin
```

```figure
type: svg
title: Extended land
caption: Edge margin mm against outside l in the extended land worksheet. Lines connect simulated observations.
alt: The plotted values range from -8.93564 to 36.95545. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Edge margin mm</text>
<text class="txs" x="3" y="70">42.4624</text>
<text class="txs" x="3" y="178">-14.4426</text>
<text class="txs" x="82" y="193">65.000</text>
<text class="txs" x="388" y="193">155.000</text>
<text class="txs" x="172" y="220">Outside L</text>
<path class="la" d="M90.00 77.45 L99.72 79.87 L109.44 82.29 L119.17 84.71 L128.89 87.13 L138.61 89.55 L148.33 91.97 L167.78 96.81 L187.22 101.65 L206.67 106.48 L226.11 111.32 L245.56 116.16 L265.00 121.00 L284.44 125.84 L303.89 130.68 L323.33 135.52 L342.78 140.35 L362.22 145.19 L381.67 150.03 L391.39 152.45 L401.11 154.87 L410.83 157.29 L420.56 159.71 L430.28 162.13 L440.00 164.55"/>
<circle class="bxa" cx="90.00" cy="77.45" r="3"/>
<circle class="bxa" cx="99.72" cy="79.87" r="3"/>
<circle class="bxa" cx="109.44" cy="82.29" r="3"/>
<circle class="bxa" cx="119.17" cy="84.71" r="3"/>
<circle class="bxa" cx="128.89" cy="87.13" r="3"/>
<circle class="bxa" cx="138.61" cy="89.55" r="3"/>
<circle class="bxa" cx="148.33" cy="91.97" r="3"/>
<circle class="bxa" cx="167.78" cy="96.81" r="3"/>
<circle class="bxa" cx="187.22" cy="101.65" r="3"/>
<circle class="bxa" cx="206.67" cy="106.48" r="3"/>
<circle class="bxa" cx="226.11" cy="111.32" r="3"/>
<circle class="bxa" cx="245.56" cy="116.16" r="3"/>
<circle class="bxa" cx="265.00" cy="121.00" r="3"/>
<circle class="bxa" cx="284.44" cy="125.84" r="3"/>
<circle class="bxa" cx="303.89" cy="130.68" r="3"/>
<circle class="bxa" cx="323.33" cy="135.52" r="3"/>
<circle class="bxa" cx="342.78" cy="140.35" r="3"/>
<circle class="bxa" cx="362.22" cy="145.19" r="3"/>
<circle class="bxa" cx="381.67" cy="150.03" r="3"/>
<circle class="bxa" cx="391.39" cy="152.45" r="3"/>
<circle class="bxa" cx="401.11" cy="154.87" r="3"/>
<circle class="bxa" cx="410.83" cy="157.29" r="3"/>
<circle class="bxa" cx="420.56" cy="159.71" r="3"/>
<circle class="bxa" cx="430.28" cy="162.13" r="3"/>
<circle class="bxa" cx="440.00" cy="164.55" r="3"/>
```

## Test the choice against a smaller usable band

Draw a line across the margin column at a value of one. Imagine the inspector has now excluded one additional millimetre at each edge of the previously usable land. Rows above that margin still have room after the change. Rows at or below it need another setting under the positive margin rule. Keep the original limit and the additional exclusion in separate boxes. An edge allowance already included in a quoted usable width can otherwise be counted twice. The worked interpretations below use the original limits without this extra exclusion.

## Record A · Short polished land

Choose the longest listed span with a positive edge margin. Would 110 meet that test?

| Outside L | Roll D | Height | Contact x | Limit | Margin | Drop in R |
| --- | --- | --- | --- | --- | --- | --- |
| 65 | 10 | 11.501992 | 28.044554 | 50 | 21.955446 | 1.660015 |
| 67.500000 | 10 | 11.642097 | 29.319307 | 50 | 20.680693 | 1.518391 |
| 70 | 10 | 11.788512 | 30.594059 | 50 | 19.405941 | 1.393966 |
| 72.500000 | 10 | 11.941249 | 31.868812 | 50 | 18.131188 | 1.284068 |
| 75 | 10 | 12.100319 | 33.143564 | 50 | 16.856436 | 1.186525 |
| 77.500000 | 10 | 12.265735 | 34.418317 | 50 | 15.581683 | 1.099554 |
| 80 | 10 | 12.437508 | 35.693069 | 50 | 14.306931 | 1.021682 |
| 85 | 10 | 12.800180 | 38.242574 | 50 | 11.757426 | 0.888537 |
| 90 | 10 | 13.188448 | 40.792079 | 50 | 9.207921 | 0.779461 |
| 95 | 10 | 13.602431 | 43.341584 | 50 | 6.658416 | 0.688989 |
| 100 | 10 | 14.042257 | 45.891089 | 50 | 4.108911 | 0.613122 |
| 105 | 10 | 14.508065 | 48.440594 | 50 | 1.559406 | 0.548879 |
| 110 | 10 | 15.000000 | 50.990099 | 50 | -0.990099 | 0.494002 |
| 115 | 10 | 15.518219 | 53.539604 | 50 | -3.539604 | 0.446756 |
| 120 | 10 | 16.062888 | 56.089109 | 50 | -6.089109 | 0.405791 |
| 125 | 10 | 16.634183 | 58.638614 | 50 | -8.638614 | 0.370039 |
| 130 | 10 | 17.232289 | 61.188119 | 50 | -11.188119 | 0.338654 |
| 135 | 10 | 17.857404 | 63.737624 | 50 | -13.737624 | 0.310951 |
| 140 | 10 | 18.509734 | 66.287129 | 50 | -16.287129 | 0.286377 |
| 142.500000 | 10 | 18.846173 | 67.561881 | 50 | -17.561881 | 0.275118 |
| 145 | 10 | 19.189499 | 68.836634 | 50 | -18.836634 | 0.264477 |
| 147.500000 | 10 | 19.539741 | 70.111386 | 50 | -20.111386 | 0.254410 |
| 150 | 10 | 19.896929 | 71.386139 | 50 | -21.386139 | 0.244877 |
| 152.500000 | 10 | 20.261094 | 72.660891 | 50 | -22.660891 | 0.235840 |
| 155 | 10 | 20.632268 | 73.935644 | 50 | -23.935644 | 0.227266 |


### Interpretation

Use 105. The 110 setting places contact almost a millimetre beyond the land even though the roll centre projects exactly onto its limit.

## Record B · Extended land

Which extension offers the smallest height penalty within the stated land?

| Outside L | Roll D | Height | Contact x | Limit | Margin | Drop in R |
| --- | --- | --- | --- | --- | --- | --- |
| 65 | 10 | 11.501992 | 28.044554 | 65 | 36.955446 | 1.660015 |
| 67.500000 | 10 | 11.642097 | 29.319307 | 65 | 35.680693 | 1.518391 |
| 70 | 10 | 11.788512 | 30.594059 | 65 | 34.405941 | 1.393966 |
| 72.500000 | 10 | 11.941249 | 31.868812 | 65 | 33.131188 | 1.284068 |
| 75 | 10 | 12.100319 | 33.143564 | 65 | 31.856436 | 1.186525 |
| 77.500000 | 10 | 12.265735 | 34.418317 | 65 | 30.581683 | 1.099554 |
| 80 | 10 | 12.437508 | 35.693069 | 65 | 29.306931 | 1.021682 |
| 85 | 10 | 12.800180 | 38.242574 | 65 | 26.757426 | 0.888537 |
| 90 | 10 | 13.188448 | 40.792079 | 65 | 24.207921 | 0.779461 |
| 95 | 10 | 13.602431 | 43.341584 | 65 | 21.658416 | 0.688989 |
| 100 | 10 | 14.042257 | 45.891089 | 65 | 19.108911 | 0.613122 |
| 105 | 10 | 14.508065 | 48.440594 | 65 | 16.559406 | 0.548879 |
| 110 | 10 | 15.000000 | 50.990099 | 65 | 14.009901 | 0.494002 |
| 115 | 10 | 15.518219 | 53.539604 | 65 | 11.460396 | 0.446756 |
| 120 | 10 | 16.062888 | 56.089109 | 65 | 8.910891 | 0.405791 |
| 125 | 10 | 16.634183 | 58.638614 | 65 | 6.361386 | 0.370039 |
| 130 | 10 | 17.232289 | 61.188119 | 65 | 3.811881 | 0.338654 |
| 135 | 10 | 17.857404 | 63.737624 | 65 | 1.262376 | 0.310951 |
| 140 | 10 | 18.509734 | 66.287129 | 65 | -1.287129 | 0.286377 |
| 142.500000 | 10 | 18.846173 | 67.561881 | 65 | -2.561881 | 0.275118 |
| 145 | 10 | 19.189499 | 68.836634 | 65 | -3.836634 | 0.264477 |
| 147.500000 | 10 | 19.539741 | 70.111386 | 65 | -5.111386 | 0.254410 |
| 150 | 10 | 19.896929 | 71.386139 | 65 | -6.386139 | 0.244877 |
| 152.500000 | 10 | 20.261094 | 72.660891 | 65 | -7.660891 | 0.235840 |
| 155 | 10 | 20.632268 | 73.935644 | 65 | -8.935644 | 0.227266 |


### Interpretation

The last positive margin occurs at 135. Compare its final column with 110. Extending further improves the mathematical response while losing the intended contact.

## Record C · Smaller rolls

With eight millimetre rolls, does the 120 setting reach sound material on both sides?

| Outside L | Roll D | Height | Contact x | Limit | Margin | Drop in R |
| --- | --- | --- | --- | --- | --- | --- |
| 65 | 8 | 9.607166 | 28.949704 | 56 | 27.050296 | 1.557588 |
| 67.500000 | 8 | 9.751738 | 30.219428 | 56 | 25.780572 | 1.428948 |
| 70 | 8 | 9.902603 | 31.489152 | 56 | 24.510848 | 1.315445 |
| 72.500000 | 8 | 10.059774 | 32.758876 | 56 | 23.241124 | 1.214796 |
| 75 | 8 | 10.223260 | 34.028600 | 56 | 21.971400 | 1.125134 |
| 77.500000 | 8 | 10.393076 | 35.298323 | 56 | 20.701677 | 1.044919 |
| 80 | 8 | 10.569233 | 36.568047 | 56 | 19.431953 | 0.972870 |
| 85 | 8 | 10.940626 | 39.107495 | 56 | 16.892505 | 0.849157 |
| 90 | 8 | 11.337553 | 41.646943 | 56 | 14.353057 | 0.747285 |
| 95 | 8 | 11.760135 | 44.186391 | 56 | 11.813609 | 0.662403 |
| 100 | 8 | 12.208504 | 46.725838 | 56 | 9.274162 | 0.590936 |
| 105 | 8 | 12.682798 | 49.265286 | 56 | 6.734714 | 0.530200 |
| 110 | 8 | 13.183166 | 51.804734 | 56 | 4.195266 | 0.478151 |
| 115 | 8 | 13.709766 | 54.344181 | 56 | 1.655819 | 0.433209 |
| 120 | 8 | 14.262766 | 56.883629 | 56 | -0.883629 | 0.394136 |
| 125 | 8 | 14.842343 | 59.423077 | 56 | -3.423077 | 0.359954 |
| 130 | 8 | 15.448684 | 61.962525 | 56 | -5.962525 | 0.329879 |
| 135 | 8 | 16.081989 | 64.501972 | 56 | -8.501972 | 0.303279 |
| 140 | 8 | 16.742467 | 67.041420 | 56 | -11.041420 | 0.279638 |
| 142.500000 | 8 | 17.082964 | 68.311144 | 56 | -12.311144 | 0.268792 |
| 145 | 8 | 17.430338 | 69.580868 | 56 | -13.580868 | 0.258534 |
| 147.500000 | 8 | 17.784618 | 70.850592 | 56 | -14.850592 | 0.248821 |
| 150 | 8 | 18.145834 | 72.120316 | 56 | -16.120316 | 0.239615 |
| 152.500000 | 8 | 18.514018 | 73.390039 | 56 | -17.390039 | 0.230882 |
| 155 | 8 | 18.889201 | 74.659763 | 56 | -18.659763 | 0.222590 |


### Interpretation

Its half spacing already equals 56. The tangent lies further out, so the last acceptable listed setting on this test is 115. Record the new roll identity with it.

## Exercise · Relief at one end

One relief begins at 57 from the middle and the opposite side extends further. Choose a listed setting and state what would disqualify it.

| Outside L | Roll D | Height | Contact x | Limit | Margin | Drop in R |
| --- | --- | --- | --- | --- | --- | --- |
| 65 | 12 | 13.400020 | 27.132207 | 57 | 29.867793 | 1.773698 |
| 67.500000 | 12 | 13.535628 | 28.412028 | 57 | 28.587972 | 1.617203 |
| 70 | 12 | 13.677563 | 29.691849 | 57 | 27.308151 | 1.480344 |
| 72.500000 | 12 | 13.825837 | 30.971670 | 57 | 26.028330 | 1.359974 |
| 75 | 12 | 13.980462 | 32.251491 | 57 | 24.748509 | 1.253551 |
| 77.500000 | 12 | 14.141448 | 33.531312 | 57 | 23.468688 | 1.159003 |
| 80 | 12 | 14.308808 | 34.811133 | 57 | 22.188867 | 1.074630 |
| 85 | 12 | 14.662704 | 37.370775 | 57 | 19.629225 | 0.931013 |
| 90 | 12 | 15.042257 | 39.930417 | 57 | 17.069583 | 0.813997 |
| 95 | 12 | 15.447586 | 42.490060 | 57 | 14.509940 | 0.717401 |
| 100 | 12 | 15.878818 | 45.049702 | 57 | 11.950298 | 0.636739 |
| 105 | 12 | 16.336087 | 47.609344 | 57 | 9.390656 | 0.568693 |
| 110 | 12 | 16.819539 | 50.168986 | 57 | 6.831014 | 0.510764 |
| 115 | 12 | 17.329327 | 52.728628 | 57 | 4.271372 | 0.461042 |
| 120 | 12 | 17.865617 | 55.288270 | 57 | 1.711730 | 0.418049 |
| 125 | 12 | 18.428582 | 57.847913 | 57 | -0.847913 | 0.380622 |
| 130 | 12 | 19.018406 | 60.407555 | 57 | -3.407555 | 0.347841 |
| 135 | 12 | 19.635283 | 62.967197 | 57 | -5.967197 | 0.318968 |
| 140 | 12 | 20.279421 | 65.526839 | 57 | -8.526839 | 0.293405 |
| 142.500000 | 12 | 20.611780 | 66.806660 | 57 | -9.806660 | 0.281709 |
| 145 | 12 | 20.951036 | 68.086481 | 57 | -11.086481 | 0.270665 |
| 147.500000 | 12 | 21.297218 | 69.366302 | 57 | -12.366302 | 0.260226 |
| 150 | 12 | 21.650357 | 70.646123 | 57 | -13.646123 | 0.250348 |
| 152.500000 | 12 | 22.010482 | 71.925944 | 57 | -14.925944 | 0.240991 |
| 155 | 12 | 22.377624 | 73.205765 | 57 | -16.205765 | 0.232120 |


### Worked answer

Use the shorter side. At 120 the half spacing is 54 and the projected contact remains inside 57. At 125 the projection exceeds the limit. Any additional exclusion reaching the chosen point defeats that selection.
