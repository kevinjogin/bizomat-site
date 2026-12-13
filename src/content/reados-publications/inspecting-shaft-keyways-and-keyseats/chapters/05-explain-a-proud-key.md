---
book: inspecting-shaft-keyways-and-keyseats
chapterSlug: explain-a-proud-key
order: 5
title: "Explain a proud key"
description: "Pair empty and occupied readings with actual key height to isolate apparent lift."
draft: false
---

At station 45 the team records an occupied span of 43.138784 in the simulated data. The empty seat measured 35.078784. The marked trial key measures eight at the corresponding section. The extra sixty micrometres now have a precise location in the dimension chain.

```figure
type: svg
title: The occupied section
caption: Schematic section through the shaft. The dashed crown continues through the cut. The horizontal floor sets the bottom of the key.
alt: A flat floor lies below the chord between the side walls of a centred shaft groove.
viewbox: 0 0 500 240
body:
<path class="la" d="M220 34.606 A100 100 0 1 0 280 34.606 V79.212 H220 V34.606"/>
<path class="lf dsh" d="M220 34.606 A100 100 0 0 1 280 34.606 M220 34.606H280 M250 30V230"/>
<path class="lf" d="M280 79.212H379"/>
<text class="txs" x="383" y="83">Floor</text>
<path class="lf" d="M220 34.606H116"/>
<text class="txs" x="60" y="39">Chord</text>
<text class="txs" x="10" y="177">Opposite</text>
<text class="txs" x="10" y="193">surface</text>
<path class="lf" d="M88 190L131 230H250"/>
<path class="la" d="M220 79.212V10H280V79.212"/>
<text class="txs" x="300" y="19">Key top</text>
```

## Compute two different differences

Projection is the top reading T less the shaft diameter D. It describes the space the key occupies above the original crown. Apparent lift is T less the empty span S less the measured key height. It describes what the occupied measurement adds beyond the measured stack. The first quantity is 3.138784. The second is 0.060.

The word apparent matters. A contact on a rounded edge, a tilted key, a mismatched longitudinal location or a change of support between observations can all enter that difference. A positive value alone cannot identify trapped material or prove a physical gap directly beneath the contact.

## Ask what else could produce that top

Raise the floor by 0.060 with a fully seated key. The top rises by the same amount and the apparent lift stays zero. Restore the floor and substitute a key thicker by 0.060 at that section. The occupied reading again matches the disputed value. Only the independently observed floor and local thickness distinguish those two explanations from the third case.

An attractive top measurement can also conceal a combination of bad parts. A deeper seat and a thicker key can cancel perfectly in T. A replacement key would then expose the deeper seat. Retaining component observations is essential when parts must be interchangeable.

## Repeat a paired observation

Mark the end of the key facing the datum shoulder. Map a shaft station to the corresponding distance on the key, allowing for its starting position. Observe both faces under the intended measurement direction and preserve the seating conditions used for the comparison. Repeat after removing and replacing the trial key according to the inspection plan.

In this case the central excess repeats with the original trial key. A comparison key gives the predicted top. This is useful evidence for a difference between the two trials. It still leaves the original contact mechanism unresolved. The next step is to determine whether the excess occupies a region or a single sampled point.

Review the preceding method in [Measure the empty seat](/reados/publications/inspecting-shaft-keyways-and-keyseats/measure-the-empty-seat/).

```figure
type: layers
title: From empty seat to occupied seat
caption: Pair empty and occupied readings with actual key height to isolate apparent lift.
- Locate | Empty seat
- Establish | Key thickness
- Check | Occupied seat
```

```figure
type: svg
title: Central lift
caption: Apparent lift mm against station in the central lift worksheet. Lines connect simulated observations.
alt: The plotted values range from 0.00000 to 0.06000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Apparent lift mm</text>
<text class="txs" x="3" y="70">0.0672</text>
<text class="txs" x="3" y="178">-0.0072</text>
<text class="txs" x="82" y="193">0.000</text>
<text class="txs" x="388" y="193">90.000</text>
<text class="txs" x="172" y="220">Station</text>
<path class="la" d="M90.00 164.55 L99.72 164.55 L109.44 164.55 L119.17 164.55 L128.89 164.55 L138.61 164.55 L148.33 164.55 L167.78 164.55 L187.22 164.55 L206.67 164.55 L226.11 135.52 L245.56 106.48 L265.00 77.45 L284.44 106.48 L303.89 135.52 L323.33 164.55 L342.78 164.55 L362.22 164.55 L381.67 164.55 L391.39 164.55 L401.11 164.55 L410.83 164.55 L420.56 164.55 L430.28 164.55 L440.00 164.55"/>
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
<circle class="bxa" cx="226.11" cy="135.52" r="3"/>
<circle class="bxa" cx="245.56" cy="106.48" r="3"/>
<circle class="bxa" cx="265.00" cy="77.45" r="3"/>
<circle class="bxa" cx="284.44" cy="106.48" r="3"/>
<circle class="bxa" cx="303.89" cy="135.52" r="3"/>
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

## Compare three repeats at one point

Distinguish lifting the instrument contact, replacing the key and rebuilding the entire setup. The first repeat explores contact repeatability with the parts undisturbed. The second includes changes of seating. The third includes registration and support. Label these operations separately in the notebook. A tight cluster after merely lifting the contact gives little information about the effect of replacing the key. For each simulated record below, read the central occupied span first and predict the cause. Then uncover the empty span and thickness together. The same central top reading appears in the first three records.

## Record A · Shallow floor

At station 45, can the entire high reading be traced to the empty groove?

| Station | Local D | Floor S | Key | Top T | Lift | Projection |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 2.500000 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 5 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 7.500000 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 10 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 12.500000 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 15 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 20 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 25 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 30 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 35 | 40 | 35.098784 | 8 | 43.098784 | 0.000000 | 3.098784 |
| 40 | 40 | 35.118784 | 8 | 43.118784 | 0.000000 | 3.118784 |
| 45 | 40 | 35.138784 | 8 | 43.138784 | 0.000000 | 3.138784 |
| 50 | 40 | 35.118784 | 8 | 43.118784 | 0.000000 | 3.118784 |
| 55 | 40 | 35.098784 | 8 | 43.098784 | 0.000000 | 3.098784 |
| 60 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 65 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 70 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 75 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 77.500000 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 80 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 82.500000 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 85 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 87.500000 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 90 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |


### Interpretation

Yes. The floor has risen by 0.060 and the top follows by the same amount. The difference between them still matches the measured key.

## Record B · Thick key

A key is thicker at its centre. What happens if eight is entered everywhere?

| Station | Local D | Floor S | Key | Top T | Lift | Projection |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 2.500000 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 5 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 7.500000 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 10 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 12.500000 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 15 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 20 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 25 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 30 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 35 | 40 | 35.078784 | 8.020000 | 43.098784 | 0.000000 | 3.098784 |
| 40 | 40 | 35.078784 | 8.040000 | 43.118784 | 0.000000 | 3.118784 |
| 45 | 40 | 35.078784 | 8.060000 | 43.138784 | 0.000000 | 3.138784 |
| 50 | 40 | 35.078784 | 8.040000 | 43.118784 | 0.000000 | 3.118784 |
| 55 | 40 | 35.078784 | 8.020000 | 43.098784 | 0.000000 | 3.098784 |
| 60 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 65 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 70 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 75 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 77.500000 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 80 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 82.500000 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 85 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 87.500000 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 90 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |


### Interpretation

The centre appears to lift by 0.060. Using the actual 8.060 removes the residual. Check the key along its length before assigning a seating fault.

## Record C · Central lift

Where would you repeat the original pair of readings?

| Station | Local D | Floor S | Key | Top T | Lift | Projection |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 2.500000 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 5 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 7.500000 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 10 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 12.500000 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 15 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 20 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 25 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 30 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 35 | 40 | 35.078784 | 8 | 43.098784 | 0.020000 | 3.098784 |
| 40 | 40 | 35.078784 | 8 | 43.118784 | 0.040000 | 3.118784 |
| 45 | 40 | 35.078784 | 8 | 43.138784 | 0.060000 | 3.138784 |
| 50 | 40 | 35.078784 | 8 | 43.118784 | 0.040000 | 3.118784 |
| 55 | 40 | 35.078784 | 8 | 43.098784 | 0.020000 | 3.098784 |
| 60 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 65 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 70 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 75 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 77.500000 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 80 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 82.500000 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 85 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 87.500000 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |
| 90 | 40 | 35.078784 | 8 | 43.078784 | 0.000000 | 3.078784 |


### Interpretation

Start at 45 and include 30 and 60 as controls. At 45 the empty reading is normal and the local thickness is eight. The occupied reading exceeds their sum by 0.060.

## Exercise · Compensating errors

The occupied reading looks perfect throughout. Would you release the components on that evidence?

| Station | Local D | Floor S | Key | Top T | Lift | Projection |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 2.500000 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 5 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 7.500000 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 10 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 12.500000 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 15 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 20 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 25 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 30 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 35 | 40 | 35.058784 | 8.020000 | 43.078784 | 0.000000 | 3.078784 |
| 40 | 40 | 35.038784 | 8.040000 | 43.078784 | 0.000000 | 3.078784 |
| 45 | 40 | 35.018784 | 8.060000 | 43.078784 | 0.000000 | 3.078784 |
| 50 | 40 | 35.038784 | 8.040000 | 43.078784 | 0.000000 | 3.078784 |
| 55 | 40 | 35.058784 | 8.020000 | 43.078784 | 0.000000 | 3.078784 |
| 60 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 65 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 70 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 75 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 77.500000 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 80 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 82.500000 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 85 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 87.500000 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |
| 90 | 40 | 35.078784 | 8.000000 | 43.078784 | 0.000000 | 3.078784 |


### Worked answer

At 45 the floor is low by 0.060 and the key thicker by 0.060. Their errors cancel in the occupied reading. Check both specifications separately before considering the assembled result.
