---
book: inspecting-shaft-keyways-and-keyseats
chapterSlug: translate-the-side-depth
order: 3
title: "Translate the side depth"
description: "Convert side depth into centre depth and predict two accessible measurements across the shaft."
draft: false
---

A machinist wants two targets on the traveller. The first is a span across the empty floor. The second is a span over an eight millimetre trial key seated on that floor. Both can be predicted before the part reaches the inspection bench.

## Build a chain from the opposite tangent

Take the missing height of 0.921216 from the reconstructed circle. Add the specified side depth of four. This places the floor 4.921216 below the crown. Subtract that total from forty to obtain S equal to 35.078784. Count upwards from the same bottom tangent by the height of the seated key. The top measurement T becomes 43.078784.

Subtract the diameter from T to find the projection above the crown. Here it is 3.078784. A quick check subtracts the entire centre depth from key height. Both paths lead to the same projection. Subtracting only the side depth would predict four and would consume nearly another millimetre in a later clearance calculation.

## Make the chain reversible

Start instead with an observed empty span. Remove S from D. The remainder is the actual centre depth under the section model. Subtract Y to recover the corresponding side depth. Keep all intermediate digits on the calculation sheet. In the printed record a final rounding to 35.079 changes the reconstructed side depth slightly. The amount of rounding should be visible to the next reader.

If the only available observation is over a key, subtract its independently measured height to estimate S. That estimate requires full seating and suitable parallel faces. It cannot then be used as independent evidence that the key was seated. Mark inferred entries differently from direct observations.

## Make an input slip for the calculator

Record diameter forty, width twelve, side depth four and key height eight in that order. Verify that the calculator returns both expected spans. Entering the centre depth in the side field adds the missing height twice. The resulting floor span is lower than expected by about 0.9212. A discrepancy of exactly one chord correction is a strong reason to inspect the input labels.

The following comparison cuts each vary the side depth around four. Read across a single line first. Then compare the same side depth between sheets to see which terms in the chain move together.

Predict the floor and key top measurements from shaft diameter, width, side depth and key height. See the [BIZOMAT guide](/tools/keyseat-depth/) for the inputs and use the [calculator](/tools/?tool=keyseat-depth) to check the applicable step.

Review the preceding method in [Rebuild the missing crown](/reados/publications/inspecting-shaft-keyways-and-keyseats/rebuild-the-missing-crown/).

```figure
type: layers
title: From side depth to across the floor
caption: Convert side depth into centre depth and predict two accessible measurements across the shaft.
- Locate | Side depth
- Establish | Centre depth
- Check | Across the floor
```

```figure
type: svg
title: Baseline cut
caption: Floor span mm against side t in the baseline cut worksheet. Lines connect simulated observations.
alt: The plotted values range from 35.03378 to 35.12378. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Floor span mm</text>
<text class="txs" x="3" y="70">35.1346</text>
<text class="txs" x="3" y="178">35.0230</text>
<text class="txs" x="82" y="193">3.955</text>
<text class="txs" x="388" y="193">4.045</text>
<text class="txs" x="172" y="220">Side t</text>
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

## Look for paired transcription errors

Write the expected difference between occupied and empty spans above each worksheet before reading any values. Subtract the spans in one early row and one late row. Agreement checks the key height and the arithmetic shared between those two columns. It cannot reveal an error carried into both spans equally. Next add the floor span and the centre depth and compare with the stated shaft diameter. Finally rebuild centre depth from the independent side dimension and the chord calculation. This sequence identifies the first place the dimensional chain ceases to close.

## Record A · Baseline cut

Read off the change in floor span for a side depth increase of 0.010. Which companion value changes equally?

| Side t | Shaft D | Width | Key | Centre depth | Floor S | Top T |
| --- | --- | --- | --- | --- | --- | --- |
| 3.955000 | 40 | 12 | 8 | 4.876216 | 35.123784 | 43.123784 |
| 3.957500 | 40 | 12 | 8 | 4.878716 | 35.121284 | 43.121284 |
| 3.960000 | 40 | 12 | 8 | 4.881216 | 35.118784 | 43.118784 |
| 3.962500 | 40 | 12 | 8 | 4.883716 | 35.116284 | 43.116284 |
| 3.965000 | 40 | 12 | 8 | 4.886216 | 35.113784 | 43.113784 |
| 3.967500 | 40 | 12 | 8 | 4.888716 | 35.111284 | 43.111284 |
| 3.970000 | 40 | 12 | 8 | 4.891216 | 35.108784 | 43.108784 |
| 3.975000 | 40 | 12 | 8 | 4.896216 | 35.103784 | 43.103784 |
| 3.980000 | 40 | 12 | 8 | 4.901216 | 35.098784 | 43.098784 |
| 3.985000 | 40 | 12 | 8 | 4.906216 | 35.093784 | 43.093784 |
| 3.990000 | 40 | 12 | 8 | 4.911216 | 35.088784 | 43.088784 |
| 3.995000 | 40 | 12 | 8 | 4.916216 | 35.083784 | 43.083784 |
| 4.000000 | 40 | 12 | 8 | 4.921216 | 35.078784 | 43.078784 |
| 4.005000 | 40 | 12 | 8 | 4.926216 | 35.073784 | 43.073784 |
| 4.010000 | 40 | 12 | 8 | 4.931216 | 35.068784 | 43.068784 |
| 4.015000 | 40 | 12 | 8 | 4.936216 | 35.063784 | 43.063784 |
| 4.020000 | 40 | 12 | 8 | 4.941216 | 35.058784 | 43.058784 |
| 4.025000 | 40 | 12 | 8 | 4.946216 | 35.053784 | 43.053784 |
| 4.030000 | 40 | 12 | 8 | 4.951216 | 35.048784 | 43.048784 |
| 4.032500 | 40 | 12 | 8 | 4.953716 | 35.046284 | 43.046284 |
| 4.035000 | 40 | 12 | 8 | 4.956216 | 35.043784 | 43.043784 |
| 4.037500 | 40 | 12 | 8 | 4.958716 | 35.041284 | 43.041284 |
| 4.040000 | 40 | 12 | 8 | 4.961216 | 35.038784 | 43.038784 |
| 4.042500 | 40 | 12 | 8 | 4.963716 | 35.036284 | 43.036284 |
| 4.045000 | 40 | 12 | 8 | 4.966216 | 35.033784 | 43.033784 |


### Interpretation

The floor span falls by 0.010 and the top span falls with it. Their difference remains eight. Check that invariant before interpreting either column.

## Record B · Taller key

Which column detects the change of key alone?

| Side t | Shaft D | Width | Key | Centre depth | Floor S | Top T |
| --- | --- | --- | --- | --- | --- | --- |
| 3.955000 | 40 | 12 | 9 | 4.876216 | 35.123784 | 44.123784 |
| 3.957500 | 40 | 12 | 9 | 4.878716 | 35.121284 | 44.121284 |
| 3.960000 | 40 | 12 | 9 | 4.881216 | 35.118784 | 44.118784 |
| 3.962500 | 40 | 12 | 9 | 4.883716 | 35.116284 | 44.116284 |
| 3.965000 | 40 | 12 | 9 | 4.886216 | 35.113784 | 44.113784 |
| 3.967500 | 40 | 12 | 9 | 4.888716 | 35.111284 | 44.111284 |
| 3.970000 | 40 | 12 | 9 | 4.891216 | 35.108784 | 44.108784 |
| 3.975000 | 40 | 12 | 9 | 4.896216 | 35.103784 | 44.103784 |
| 3.980000 | 40 | 12 | 9 | 4.901216 | 35.098784 | 44.098784 |
| 3.985000 | 40 | 12 | 9 | 4.906216 | 35.093784 | 44.093784 |
| 3.990000 | 40 | 12 | 9 | 4.911216 | 35.088784 | 44.088784 |
| 3.995000 | 40 | 12 | 9 | 4.916216 | 35.083784 | 44.083784 |
| 4.000000 | 40 | 12 | 9 | 4.921216 | 35.078784 | 44.078784 |
| 4.005000 | 40 | 12 | 9 | 4.926216 | 35.073784 | 44.073784 |
| 4.010000 | 40 | 12 | 9 | 4.931216 | 35.068784 | 44.068784 |
| 4.015000 | 40 | 12 | 9 | 4.936216 | 35.063784 | 44.063784 |
| 4.020000 | 40 | 12 | 9 | 4.941216 | 35.058784 | 44.058784 |
| 4.025000 | 40 | 12 | 9 | 4.946216 | 35.053784 | 44.053784 |
| 4.030000 | 40 | 12 | 9 | 4.951216 | 35.048784 | 44.048784 |
| 4.032500 | 40 | 12 | 9 | 4.953716 | 35.046284 | 44.046284 |
| 4.035000 | 40 | 12 | 9 | 4.956216 | 35.043784 | 44.043784 |
| 4.037500 | 40 | 12 | 9 | 4.958716 | 35.041284 | 44.041284 |
| 4.040000 | 40 | 12 | 9 | 4.961216 | 35.038784 | 44.038784 |
| 4.042500 | 40 | 12 | 9 | 4.963716 | 35.036284 | 44.036284 |
| 4.045000 | 40 | 12 | 9 | 4.966216 | 35.033784 | 44.033784 |


### Interpretation

Only the occupied span changes among the two spans. At side depth four it now reads 44.078784. The empty floor retains its original value.

## Record C · Narrow seat

The slot narrows to ten. Why does the top rise even though key height stays fixed?

| Side t | Shaft D | Width | Key | Centre depth | Floor S | Top T |
| --- | --- | --- | --- | --- | --- | --- |
| 3.955000 | 40 | 10 | 8 | 4.590083 | 35.409917 | 43.409917 |
| 3.957500 | 40 | 10 | 8 | 4.592583 | 35.407417 | 43.407417 |
| 3.960000 | 40 | 10 | 8 | 4.595083 | 35.404917 | 43.404917 |
| 3.962500 | 40 | 10 | 8 | 4.597583 | 35.402417 | 43.402417 |
| 3.965000 | 40 | 10 | 8 | 4.600083 | 35.399917 | 43.399917 |
| 3.967500 | 40 | 10 | 8 | 4.602583 | 35.397417 | 43.397417 |
| 3.970000 | 40 | 10 | 8 | 4.605083 | 35.394917 | 43.394917 |
| 3.975000 | 40 | 10 | 8 | 4.610083 | 35.389917 | 43.389917 |
| 3.980000 | 40 | 10 | 8 | 4.615083 | 35.384917 | 43.384917 |
| 3.985000 | 40 | 10 | 8 | 4.620083 | 35.379917 | 43.379917 |
| 3.990000 | 40 | 10 | 8 | 4.625083 | 35.374917 | 43.374917 |
| 3.995000 | 40 | 10 | 8 | 4.630083 | 35.369917 | 43.369917 |
| 4.000000 | 40 | 10 | 8 | 4.635083 | 35.364917 | 43.364917 |
| 4.005000 | 40 | 10 | 8 | 4.640083 | 35.359917 | 43.359917 |
| 4.010000 | 40 | 10 | 8 | 4.645083 | 35.354917 | 43.354917 |
| 4.015000 | 40 | 10 | 8 | 4.650083 | 35.349917 | 43.349917 |
| 4.020000 | 40 | 10 | 8 | 4.655083 | 35.344917 | 43.344917 |
| 4.025000 | 40 | 10 | 8 | 4.660083 | 35.339917 | 43.339917 |
| 4.030000 | 40 | 10 | 8 | 4.665083 | 35.334917 | 43.334917 |
| 4.032500 | 40 | 10 | 8 | 4.667583 | 35.332417 | 43.332417 |
| 4.035000 | 40 | 10 | 8 | 4.670083 | 35.329917 | 43.329917 |
| 4.037500 | 40 | 10 | 8 | 4.672583 | 35.327417 | 43.327417 |
| 4.040000 | 40 | 10 | 8 | 4.675083 | 35.324917 | 43.324917 |
| 4.042500 | 40 | 10 | 8 | 4.677583 | 35.322417 | 43.322417 |
| 4.045000 | 40 | 10 | 8 | 4.680083 | 35.319917 | 43.319917 |


### Interpretation

The missing height falls to about 0.6351. The same side depth now places the floor closer to the crown, carrying the key upwards.

## Exercise · Alternate shaft

Calculate both spans at side depth four for the larger shaft and reconstruct the given depth from either result.

| Side t | Shaft D | Width | Key | Centre depth | Floor S | Top T |
| --- | --- | --- | --- | --- | --- | --- |
| 3.955000 | 45 | 12 | 8 | 4.769752 | 40.230248 | 48.230248 |
| 3.957500 | 45 | 12 | 8 | 4.772252 | 40.227748 | 48.227748 |
| 3.960000 | 45 | 12 | 8 | 4.774752 | 40.225248 | 48.225248 |
| 3.962500 | 45 | 12 | 8 | 4.777252 | 40.222748 | 48.222748 |
| 3.965000 | 45 | 12 | 8 | 4.779752 | 40.220248 | 48.220248 |
| 3.967500 | 45 | 12 | 8 | 4.782252 | 40.217748 | 48.217748 |
| 3.970000 | 45 | 12 | 8 | 4.784752 | 40.215248 | 48.215248 |
| 3.975000 | 45 | 12 | 8 | 4.789752 | 40.210248 | 48.210248 |
| 3.980000 | 45 | 12 | 8 | 4.794752 | 40.205248 | 48.205248 |
| 3.985000 | 45 | 12 | 8 | 4.799752 | 40.200248 | 48.200248 |
| 3.990000 | 45 | 12 | 8 | 4.804752 | 40.195248 | 48.195248 |
| 3.995000 | 45 | 12 | 8 | 4.809752 | 40.190248 | 48.190248 |
| 4.000000 | 45 | 12 | 8 | 4.814752 | 40.185248 | 48.185248 |
| 4.005000 | 45 | 12 | 8 | 4.819752 | 40.180248 | 48.180248 |
| 4.010000 | 45 | 12 | 8 | 4.824752 | 40.175248 | 48.175248 |
| 4.015000 | 45 | 12 | 8 | 4.829752 | 40.170248 | 48.170248 |
| 4.020000 | 45 | 12 | 8 | 4.834752 | 40.165248 | 48.165248 |
| 4.025000 | 45 | 12 | 8 | 4.839752 | 40.160248 | 48.160248 |
| 4.030000 | 45 | 12 | 8 | 4.844752 | 40.155248 | 48.155248 |
| 4.032500 | 45 | 12 | 8 | 4.847252 | 40.152748 | 48.152748 |
| 4.035000 | 45 | 12 | 8 | 4.849752 | 40.150248 | 48.150248 |
| 4.037500 | 45 | 12 | 8 | 4.852252 | 40.147748 | 48.147748 |
| 4.040000 | 45 | 12 | 8 | 4.854752 | 40.145248 | 48.145248 |
| 4.042500 | 45 | 12 | 8 | 4.857252 | 40.142748 | 48.142748 |
| 4.045000 | 45 | 12 | 8 | 4.859752 | 40.140248 | 48.140248 |


### Worked answer

The floor reads 40.185248 and the top 48.185248. Subtract eight from the latter to recover the floor. Subtract that floor span and the missing height of about 0.814752 from forty five to obtain four.
