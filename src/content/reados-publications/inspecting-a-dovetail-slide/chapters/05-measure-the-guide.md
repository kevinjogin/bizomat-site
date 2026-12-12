---
book: inspecting-a-dovetail-slide
chapterSlug: measure-the-guide
order: 5
title: "Measure the internal guide"
description: "Recover the wide female floor dimension from an inside reading and transfer it to the assembly reference plane."
draft: false
---

A note carried over from the outside inspection says subtract the rod allowance. Used on an internal guide, that instruction moves the result in exactly the wrong direction. The inner measuring contacts see the near sides of the rods. To reconstruct the wider female floor dimension, add the allowance to the measured inside gap.

This is an illustration. The nominal guide floor width is about 37.296878 mm. For 3 mm rods in the sixty-degree model its inside span is about 29.100726 mm. Recover the floor width first. To compare it with the male root, transfer it to the assembly shoulder plane 6.250 mm from the floor. Twice this distance times cotangent sixty degrees is about 7.216878 mm. The available width at the shoulder is therefore 30.080 mm.

## Name the two subtractions separately

The internal reduction adds an allowance because the instrument reads inside the rod pair. The assembly transfer subtracts width because the opening narrows away from the female floor. These signs have different physical causes. Collapsing them into a single undocumented correction makes it easy to apply the rule for the wrong depth or angle. Keep the floor width and the transferred width visible as intermediate results.

If the guide floor changes depth along the length, a constant floor width need not give a constant shoulder width. At the nominal angle an additional 0.010 mm of separation reduces available shoulder width by about 0.01155 mm. Measuring only the inside span overlooks that dependency. Re-establish the floor position against the chosen assembly reference as well as measuring the rods.

## Detect when a positive inside span is misleading

A positive computed reading only establishes that the algebraic span is positive. The instrument may still be unable to reach the prescribed contacts, or the rods may lie on a corner break. For the internal guide the contact height is measured from the female floor along its own local vertical direction towards the mouth. The assembly coordinate used for male height points the other way. Draw both arrows rather than attaching the same sign to unrelated depth readings.

A guide can show a generous opening at its entrance and reduce the available width further along. A check made only where the internal instrument can easily enter proves little about a restricted central section. If an observation is inaccessible, leave the station on the sheet and explain the limitation. Substituting the previous width for a missing one invents evidence that can move the calculated minimum away from its actual position.

The workbook first compares the female result with an ideal thirty millimetre male root. That isolates what is known about the guide. It is a planning calculation, not yet a decision on the actual replacement. In the next chapter the male measurements join the record and both components are compared at the same longitudinal position and transverse height.

Review the preceding method in [Measure the external slide](/reados/publications/inspecting-a-dovetail-slide/measure-the-slide/).

```figure
type: layers
title: Reduce an inside span
caption: Recover the wide female floor dimension from an inside reading and transfer it to the assembly reference plane.
- Observe | Measure between the near sides of the rods
- Recover | Add the allowance to obtain floor width
- Transfer | Subtract the narrowing towards the mouth
```

```figure
type: svg
title: A floor depth that changes
caption: Shoulder width mm against position mm in the a floor depth that changes worksheet. Lines connect simulated observations.
alt: The plotted values range from 30.01534 to 30.14466. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Shoulder width mm</text>
<text class="txs" x="12" y="73">30.1602</text>
<text class="txs" x="12" y="178">29.9998</text>
<text class="txs" x="82" y="193">0.00</text>
<text class="txs" x="419" y="193">70.00</text>
<text class="txs" x="172" y="220">Position mm</text>
<path class="la" d="M90.00 77.45 L115.00 83.67 L140.00 89.89 L165.00 96.11 L190.00 102.34 L215.00 108.55 L240.00 114.78 L265.00 121.00 L290.00 127.22 L315.00 133.45 L340.00 139.66 L365.00 145.89 L390.00 152.11 L415.00 158.33 L440.00 164.55"/>
<circle class="bxa" cx="90.00" cy="77.45" r="3"/>
<circle class="bxa" cx="115.00" cy="83.67" r="3"/>
<circle class="bxa" cx="140.00" cy="89.89" r="3"/>
<circle class="bxa" cx="165.00" cy="96.11" r="3"/>
<circle class="bxa" cx="190.00" cy="102.34" r="3"/>
<circle class="bxa" cx="215.00" cy="108.55" r="3"/>
<circle class="bxa" cx="240.00" cy="114.78" r="3"/>
<circle class="bxa" cx="265.00" cy="121.00" r="3"/>
<circle class="bxa" cx="290.00" cy="127.22" r="3"/>
<circle class="bxa" cx="315.00" cy="133.45" r="3"/>
<circle class="bxa" cx="340.00" cy="139.66" r="3"/>
<circle class="bxa" cx="365.00" cy="145.89" r="3"/>
<circle class="bxa" cx="390.00" cy="152.11" r="3"/>
<circle class="bxa" cx="415.00" cy="158.33" r="3"/>
<circle class="bxa" cx="440.00" cy="164.55" r="3"/>
```

## Test the female sign without relying on memory

Sketch the same slot twice and enlarge both rods in the second sketch. Their near surfaces move closer together even though the virtual floor corners have stayed fixed. The inside span therefore decreases with increasing rod diameter. A calculation predicting the opposite effect probably borrowed the sign from the male diagram.

Now compare the two operations in reverse. Start with a transferred shoulder width, add the narrowing allowance to recover floor width and subtract the rod allowance to predict the original inside span. This round trip checks whether the field definitions are consistent. It does not prove the floor depth used in both directions was measured from the correct assembly face. For that question obtain an independent observation of the registration.


## Record A · Inside readings at one depth

The inside reading is taken between the near sides of two equal 3 mm rods in the female corners. Recover floor width by adding the nominal sixty-degree allowance. Transfer it to the shoulder plane using the measured floor height for that section. The last numerical column compares this provisional transferred width with an ideal male root of 30.000 mm. No male observation is supplied on this sheet.

| Position mm | Floor height mm | Inside span mm | Apparent floor width mm | At shoulder mm | Minus ideal root mm | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 6.2500 | 29.100726 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 5 | 6.2500 | 29.100726 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 10 | 6.2500 | 29.100726 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 15 | 6.2500 | 29.100726 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 20 | 6.2500 | 29.100726 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 25 | 6.2500 | 29.100726 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 30 | 6.2500 | 29.100726 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 35 | 6.2500 | 29.100726 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 40 | 6.2500 | 29.100726 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 45 | 6.2500 | 29.100726 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 50 | 6.2500 | 29.100726 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 55 | 6.2500 | 29.100726 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 60 | 6.2500 | 29.100726 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 65 | 6.2500 | 29.100726 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 70 | 6.2500 | 29.100726 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |


### Interpretation

The middle section gives an apparent floor width of 37.29688 mm and an available shoulder width of 30.08000 mm. The guide has a constant section in this synthetic traverse. A constant positive difference against an ideal slide does not prove the actual replacement part will pass. Inspect its sections as well.

## Record B · A floor depth that changes

The inside reading is taken between the near sides of two equal 4 mm rods in the female corners. Recover floor width by adding the nominal sixty-degree allowance. Transfer it to the shoulder plane using the measured floor height for that section. The last numerical column compares this provisional transferred width with an ideal male root of 30.000 mm. No male observation is supplied on this sheet.

| Position mm | Floor height mm | Inside span mm | Apparent floor width mm | At shoulder mm | Minus ideal root mm | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 6.1940 | 26.368675 | 37.29688 | 30.14466 | 0.14466 | Check at common plane |
| 5 | 6.2020 | 26.368675 | 37.29688 | 30.13543 | 0.13543 | Check at common plane |
| 10 | 6.2100 | 26.368675 | 37.29688 | 30.12619 | 0.12619 | Check at common plane |
| 15 | 6.2180 | 26.368675 | 37.29688 | 30.11695 | 0.11695 | Check at common plane |
| 20 | 6.2260 | 26.368675 | 37.29688 | 30.10771 | 0.10771 | Check at common plane |
| 25 | 6.2340 | 26.368675 | 37.29688 | 30.09848 | 0.09848 | Check at common plane |
| 30 | 6.2420 | 26.368675 | 37.29688 | 30.08924 | 0.08924 | Check at common plane |
| 35 | 6.2500 | 26.368675 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 40 | 6.2580 | 26.368675 | 37.29688 | 30.07076 | 0.07076 | Check at common plane |
| 45 | 6.2660 | 26.368675 | 37.29688 | 30.06152 | 0.06152 | Check at common plane |
| 50 | 6.2740 | 26.368675 | 37.29688 | 30.05229 | 0.05229 | Check at common plane |
| 55 | 6.2820 | 26.368675 | 37.29688 | 30.04305 | 0.04305 | Check at common plane |
| 60 | 6.2900 | 26.368675 | 37.29688 | 30.03381 | 0.03381 | Check at common plane |
| 65 | 6.2980 | 26.368675 | 37.29688 | 30.02457 | 0.02457 | Check at common plane |
| 70 | 6.3060 | 26.368675 | 37.29688 | 30.01534 | 0.01534 | Check at common plane |


### Interpretation

The middle section gives an apparent floor width of 37.29688 mm and an available shoulder width of 30.08000 mm. The inside span stays steady while the calculated mouth width changes as floor height varies. Subtracting the floor and root dimensions directly would miss this effect. Verify the floor position against the common assembly face.

## Record C · A narrow region in the guide

The inside reading is taken between the near sides of two equal 5 mm rods in the female corners. Recover floor width by adding the nominal sixty-degree allowance. Transfer it to the shoulder plane using the measured floor height for that section. The last numerical column compares this provisional transferred width with an ideal male root of 30.000 mm. No male observation is supplied on this sheet.

| Position mm | Floor height mm | Inside span mm | Apparent floor width mm | At shoulder mm | Minus ideal root mm | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 6.2500 | 23.636624 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 5 | 6.2500 | 23.636624 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 10 | 6.2500 | 23.636624 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 15 | 6.2500 | 23.636624 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 20 | 6.2500 | 23.636624 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 25 | 6.2500 | 23.599958 | 37.26021 | 30.04333 | 0.04333 | Check at common plane |
| 30 | 6.2500 | 23.563291 | 37.22355 | 30.00667 | 0.00667 | Check at common plane |
| 35 | 6.2500 | 23.526624 | 37.18688 | 29.97000 | -0.03000 | Check at common plane |
| 40 | 6.2500 | 23.563291 | 37.22355 | 30.00667 | 0.00667 | Check at common plane |
| 45 | 6.2500 | 23.599958 | 37.26021 | 30.04333 | 0.04333 | Check at common plane |
| 50 | 6.2500 | 23.636624 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 55 | 6.2500 | 23.636624 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 60 | 6.2500 | 23.636624 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 65 | 6.2500 | 23.636624 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 70 | 6.2500 | 23.636624 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |


### Interpretation

The middle section gives an apparent floor width of 37.18688 mm and an available shoulder width of 29.97000 mm. The guide becomes narrow in the middle. The sign of the reconstructed difference against the ideal slide changes there. Re-establish the station and repeat on nearby sections before identifying the extent of the restricted zone.

## Exercise · An internal angle departure

The inside reading is taken between the near sides of two equal 6 mm rods in the female corners. Recover floor width by adding the nominal sixty-degree allowance. Transfer it to the shoulder plane using the measured floor height for that section. The last numerical column compares this provisional transferred width with an ideal male root of 30.000 mm. No male observation is supplied on this sheet.

| Position mm | Floor height mm | Inside span mm | Apparent floor width mm | At shoulder mm | Minus ideal root mm | Reference |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 6.2500 | 20.904574 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 5 | 6.2500 | 20.904574 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 10 | 6.2500 | 20.904574 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 15 | 6.2500 | 20.904574 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 20 | 6.2500 | 20.904574 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 25 | 6.2500 | 20.820288 | 37.21259 | 29.99571 | -0.00429 | Check at common plane |
| 30 | 6.2500 | 20.820288 | 37.21259 | 29.99571 | -0.00429 | Check at common plane |
| 35 | 6.2500 | 20.820288 | 37.21259 | 29.99571 | -0.00429 | Check at common plane |
| 40 | 6.2500 | 20.820288 | 37.21259 | 29.99571 | -0.00429 | Check at common plane |
| 45 | 6.2500 | 20.820288 | 37.21259 | 29.99571 | -0.00429 | Check at common plane |
| 50 | 6.2500 | 20.904574 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 55 | 6.2500 | 20.904574 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 60 | 6.2500 | 20.904574 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 65 | 6.2500 | 20.904574 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |
| 70 | 6.2500 | 20.904574 | 37.29688 | 30.08000 | 0.08000 | Check at common plane |


### Worked answer

The middle section gives an apparent floor width of 37.21259 mm and an available shoulder width of 29.99571 mm. A single rod size cannot separate a width change from a change in flank angle. These apparent widths assume sixty degrees throughout. Try another rod pair with verified flank contact and compare the inferred floor widths.
