---
book: inspecting-a-dovetail-slide
chapterSlug: sketch-the-contacts
order: 2
title: "Sketch the rod contacts"
description: "Construct the tangent circle at a flank and reference face and distinguish rod centre, contact point and reading."
draft: false
---

The apprentice draws two circles touching the sloping sides but floating just above the seating face. The result looks like a dovetail measurement, yet the circles can slide along the flanks and produce many possible spans. The second tangency, between each rod and its reference face, fixes the geometry.

This is an illustration. In a transverse section a gauge rod appears as a circle. Mark the virtual sharp intersection between a working flank and the seating face. The rod centre lies on the bisector of that working wedge. A perpendicular from the centre to either contact is one radius. With wedge angle alpha, the horizontal distance along the seating face from the corner to the centre projection is the radius times cotangent of half alpha.

```figure
type: svg
title: The seated rod in a sixty-degree corner
caption: The centre is one radius above the base. The flank contact is one and a half radii above it.
alt: A circular rod touches a horizontal face below and an inclined flank on the left. Two radii meet the contact points.
viewbox: 0 0 500 240
body:
<path class="la" d="M432 191H96L190 28"/>
<circle class="lf" cx="189.531" cy="137" r="54"/>
<path class="lf dsh" d="M189.531 191V137L142.765 110"/>
<circle class="bxa" cx="142.765" cy="110" r="3"/>
<circle class="bxa" cx="189.531" cy="191" r="3"/>
<circle class="bxa" cx="189.531" cy="137" r="3"/>
<path class="lf dsh" d="M142.765 110H280M189.531 137H280"/>
<text class="txs" x="288" y="114">Flank contact</text>
<text class="txs" x="288" y="142">Centre</text>
<text class="txs" x="148" y="216">Base contact</text>
```

## From a single corner to a pair of rods

An outside measurement includes the outer side of each rod. At each end the projection includes both the centre offset and one radius. Across the symmetric pair the total allowance equals the rod diameter multiplied by one plus the cotangent of half the flank angle. The external span exceeds the theoretical narrow male width by this allowance. The internal reading between the near surfaces of the female rods is smaller than the theoretical wide floor width by the same allowance under the same angle convention.

On a sixty-degree working wedge the multiplier is about 2.732051. Three millimetre rods therefore contribute about 8.196152 mm to the pair correction. Verify that this is a pair correction before adding anything twice. Substituting radius for diameter halves it. Doubling the result again treats the correction as if it belonged to just one side.

## Mark the actual point of tangency

The rod centre sits one radius above its reference face. The tangent point on the flank sits elsewhere. In this construction its height above the seating face equals half the diameter times one plus the cosine of the flank angle. For a sixty-degree flank that height is three quarters of the diameter. A 3 mm rod thus touches the flank 2.250 mm above the seating face even though its centre is only 1.500 mm above it.

This distinction changes the equipment choice. A rod centre below the top edge does not establish that the flank contact is below the edge. Neither height alone establishes freedom from relief at the base. Check the actual straight portion at the observed station as well as the available anvil access. Rods need to be of known diameter, seated as assumed and appropriately aligned with the measured surfaces.

For the paper diagrams, use a circle large enough to see the two perpendicular radii and identify the point seen by the micrometer separately. Enlarge the drawing if needed but retain the dimensions. Measuring the angle from a visually exaggerated sketch or a screenshot is inferior to calculating it from the defined geometry. The chart later in the chapter uses the computed heights so different rod sizes can be compared on the same scale.

Calculate the span over or between rods and check the contact height against the flank depth. See the [BIZOMAT guide](/tools/dovetail-measurement/) for the inputs and use the [calculator](/tools/?tool=dovetail-measurement) to check the applicable step.

Review the preceding method in [Define the reference face](/reados/publications/inspecting-a-dovetail-slide/define-the-reference-face/).

```figure
type: layers
title: One circle and two normals
caption: Construct the tangent circle at a flank and reference face and distinguish rod centre, contact point and reading.
- Base contact | Centre lies one radius above the face
- Flank contact | Radius meets flank at right angles
- Micrometer contact | Instrument sees the side of the rod
```

```figure
type: svg
title: A steep reference flank
caption: Contact height mm against rod diameter mm in the a steep reference flank worksheet. Lines connect simulated observations.
alt: The plotted values range from 1.06700 to 6.04610. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Contact height mm</text>
<text class="txs" x="12" y="73">6.6436</text>
<text class="txs" x="12" y="178">0.4695</text>
<text class="txs" x="82" y="193">1.50</text>
<text class="txs" x="419" y="193">8.50</text>
<text class="txs" x="172" y="220">Rod diameter mm</text>
<path class="la" d="M90.00 164.55 L115.00 158.33 L140.00 152.11 L165.00 145.89 L190.00 139.66 L215.00 133.44 L240.00 127.22 L265.00 121.00 L290.00 114.78 L315.00 108.56 L340.00 102.34 L365.00 96.11 L390.00 89.89 L415.00 83.67 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="115.00" cy="158.33" r="3"/>
<circle class="bxa" cx="140.00" cy="152.11" r="3"/>
<circle class="bxa" cx="165.00" cy="145.89" r="3"/>
<circle class="bxa" cx="190.00" cy="139.66" r="3"/>
<circle class="bxa" cx="215.00" cy="133.44" r="3"/>
<circle class="bxa" cx="240.00" cy="127.22" r="3"/>
<circle class="bxa" cx="265.00" cy="121.00" r="3"/>
<circle class="bxa" cx="290.00" cy="114.78" r="3"/>
<circle class="bxa" cx="315.00" cy="108.56" r="3"/>
<circle class="bxa" cx="340.00" cy="102.34" r="3"/>
<circle class="bxa" cx="365.00" cy="96.11" r="3"/>
<circle class="bxa" cx="390.00" cy="89.89" r="3"/>
<circle class="bxa" cx="415.00" cy="83.67" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Check the construction at a right angle

For a hypothetical rectangular ninety-degree corner, a circle of radius r sitting against both faces has its centre r from each face. The tangent on the vertical flank is one radius above the floor. The general contact-height expression also gives one radius because the cosine of ninety degrees is zero. The pair correction becomes twice the rod diameter. This limiting sketch provides an independent check on the half-angle and pair factors.

Return to the sixty-degree corner. Its centre must sit farther along the base to clear the inclined flank, so the pair allowance exceeds two diameters. A calculated correction smaller than two diameters in this particular acute wedge is a reason to inspect the angle convention and the points between which the instrument reads.


## Record A · A steep reference flank

Construct a circle tangent to both faces of the working corner. The wedge angle for this sketch is 65 degrees and the vertical usable flank height before the upper edge is 6 mm. For each diameter compute the radius, horizontal centre distance from the virtual corner along the base, vertical tangent height and margin to the top. The final distance correction applies to two equal rods in opposing corners, not to one centre alone.

| Rod diameter mm | Radius mm | Centre offset mm | Contact height mm | To upper edge mm | Two-rod allowance mm | Contact |
| --- | --- | --- | --- | --- | --- | --- |
| 1.50 | 0.7500 | 1.1773 | 1.0670 | 4.9330 | 3.8545 | Below top edge |
| 2.00 | 1.0000 | 1.5697 | 1.4226 | 4.5774 | 5.1394 | Below top edge |
| 2.50 | 1.2500 | 1.9621 | 1.7783 | 4.2217 | 6.4242 | Below top edge |
| 3.00 | 1.5000 | 2.3545 | 2.1339 | 3.8661 | 7.7091 | Below top edge |
| 3.50 | 1.7500 | 2.7469 | 2.4896 | 3.5104 | 8.9939 | Below top edge |
| 4.00 | 2.0000 | 3.1394 | 2.8452 | 3.1548 | 10.2787 | Below top edge |
| 4.50 | 2.2500 | 3.5318 | 3.2009 | 2.7991 | 11.5636 | Below top edge |
| 5.00 | 2.5000 | 3.9242 | 3.5565 | 2.4435 | 12.8484 | Below top edge |
| 5.50 | 2.7500 | 4.3166 | 3.9122 | 2.0878 | 14.1333 | Below top edge |
| 6.00 | 3.0000 | 4.7091 | 4.2679 | 1.7321 | 15.4181 | Below top edge |
| 6.50 | 3.2500 | 5.1015 | 4.6235 | 1.3765 | 16.7030 | Below top edge |
| 7.00 | 3.5000 | 5.4939 | 4.9792 | 1.0208 | 17.9878 | Below top edge |
| 7.50 | 3.7500 | 5.8863 | 5.3348 | 0.6652 | 19.2726 | Below top edge |
| 8.00 | 4.0000 | 6.2787 | 5.6905 | 0.3095 | 20.5575 | Below top edge |
| 8.50 | 4.2500 | 6.6712 | 6.0461 | -0.0461 | 21.8423 | At or beyond edge |


### Interpretation

For a 4.50 mm rod the centre offset along the reference face is 3.5318 mm, while the tangent height on the flank is 3.2009 mm. They measure distinct projections of the same construction. A rod at or above the terminal edge violates the intended contact model. Clipping a negative margin to zero in a spreadsheet would hide the difference between a genuine tangent and contact at a corner. Preserve the actual clearance and state the usable flank boundary.

## Record B · The sixty-degree reference

Construct a circle tangent to both faces of the working corner. The wedge angle for this sketch is 60 degrees and the vertical usable flank height before the upper edge is 6 mm. For each diameter compute the radius, horizontal centre distance from the virtual corner along the base, vertical tangent height and margin to the top. The final distance correction applies to two equal rods in opposing corners, not to one centre alone.

| Rod diameter mm | Radius mm | Centre offset mm | Contact height mm | To upper edge mm | Two-rod allowance mm | Contact |
| --- | --- | --- | --- | --- | --- | --- |
| 1.50 | 0.7500 | 1.2990 | 1.1250 | 4.8750 | 4.0981 | Below top edge |
| 2.00 | 1.0000 | 1.7321 | 1.5000 | 4.5000 | 5.4641 | Below top edge |
| 2.50 | 1.2500 | 2.1651 | 1.8750 | 4.1250 | 6.8301 | Below top edge |
| 3.00 | 1.5000 | 2.5981 | 2.2500 | 3.7500 | 8.1962 | Below top edge |
| 3.50 | 1.7500 | 3.0311 | 2.6250 | 3.3750 | 9.5622 | Below top edge |
| 4.00 | 2.0000 | 3.4641 | 3.0000 | 3.0000 | 10.9282 | Below top edge |
| 4.50 | 2.2500 | 3.8971 | 3.3750 | 2.6250 | 12.2942 | Below top edge |
| 5.00 | 2.5000 | 4.3301 | 3.7500 | 2.2500 | 13.6603 | Below top edge |
| 5.50 | 2.7500 | 4.7631 | 4.1250 | 1.8750 | 15.0263 | Below top edge |
| 6.00 | 3.0000 | 5.1962 | 4.5000 | 1.5000 | 16.3923 | Below top edge |
| 6.50 | 3.2500 | 5.6292 | 4.8750 | 1.1250 | 17.7583 | Below top edge |
| 7.00 | 3.5000 | 6.0622 | 5.2500 | 0.7500 | 19.1244 | Below top edge |
| 7.50 | 3.7500 | 6.4952 | 5.6250 | 0.3750 | 20.4904 | Below top edge |
| 8.00 | 4.0000 | 6.9282 | 6.0000 | 0.0000 | 21.8564 | At or beyond edge |
| 8.50 | 4.2500 | 7.3612 | 6.3750 | -0.3750 | 23.2224 | At or beyond edge |


### Interpretation

For a 4.50 mm rod the centre offset along the reference face is 3.8971 mm, while the tangent height on the flank is 3.3750 mm. They measure distinct projections of the same construction. A rod at or above the terminal edge violates the intended contact model. Clipping a negative margin to zero in a spreadsheet would hide the difference between a genuine tangent and contact at a corner. Preserve the actual clearance and state the usable flank boundary.

## Record C · A shallower comparison

Construct a circle tangent to both faces of the working corner. The wedge angle for this sketch is 55 degrees and the vertical usable flank height before the upper edge is 6 mm. For each diameter compute the radius, horizontal centre distance from the virtual corner along the base, vertical tangent height and margin to the top. The final distance correction applies to two equal rods in opposing corners, not to one centre alone.

| Rod diameter mm | Radius mm | Centre offset mm | Contact height mm | To upper edge mm | Two-rod allowance mm | Contact |
| --- | --- | --- | --- | --- | --- | --- |
| 1.50 | 0.7500 | 1.4407 | 1.1802 | 4.8198 | 4.3815 | Below top edge |
| 2.00 | 1.0000 | 1.9210 | 1.5736 | 4.4264 | 5.8420 | Below top edge |
| 2.50 | 1.2500 | 2.4012 | 1.9670 | 4.0330 | 7.3025 | Below top edge |
| 3.00 | 1.5000 | 2.8815 | 2.3604 | 3.6396 | 8.7629 | Below top edge |
| 3.50 | 1.7500 | 3.3617 | 2.7538 | 3.2462 | 10.2234 | Below top edge |
| 4.00 | 2.0000 | 3.8420 | 3.1472 | 2.8528 | 11.6839 | Below top edge |
| 4.50 | 2.2500 | 4.3222 | 3.5405 | 2.4595 | 13.1444 | Below top edge |
| 5.00 | 2.5000 | 4.8025 | 3.9339 | 2.0661 | 14.6049 | Below top edge |
| 5.50 | 2.7500 | 5.2827 | 4.3273 | 1.6727 | 16.0654 | Below top edge |
| 6.00 | 3.0000 | 5.7629 | 4.7207 | 1.2793 | 17.5259 | Below top edge |
| 6.50 | 3.2500 | 6.2432 | 5.1141 | 0.8859 | 18.9864 | Below top edge |
| 7.00 | 3.5000 | 6.7234 | 5.5075 | 0.4925 | 20.4469 | Below top edge |
| 7.50 | 3.7500 | 7.2037 | 5.9009 | 0.0991 | 21.9074 | Below top edge |
| 8.00 | 4.0000 | 7.6839 | 6.2943 | -0.2943 | 23.3679 | At or beyond edge |
| 8.50 | 4.2500 | 8.1642 | 6.6877 | -0.6877 | 24.8283 | At or beyond edge |


### Interpretation

For a 4.50 mm rod the centre offset along the reference face is 4.3222 mm, while the tangent height on the flank is 3.5405 mm. They measure distinct projections of the same construction. A rod at or above the terminal edge violates the intended contact model. Clipping a negative margin to zero in a spreadsheet would hide the difference between a genuine tangent and contact at a corner. Preserve the actual clearance and state the usable flank boundary.

## Exercise · Locating the edge contact

Construct a circle tangent to both faces of the working corner. The wedge angle for this sketch is 50 degrees and the vertical usable flank height before the upper edge is 4 mm. For each diameter compute the radius, horizontal centre distance from the virtual corner along the base, vertical tangent height and margin to the top. The final distance correction applies to two equal rods in opposing corners, not to one centre alone.

| Rod diameter mm | Radius mm | Centre offset mm | Contact height mm | To upper edge mm | Two-rod allowance mm | Contact |
| --- | --- | --- | --- | --- | --- | --- |
| 1.50 | 0.7500 | 1.6084 | 1.2321 | 2.7679 | 4.7168 | Below top edge |
| 2.00 | 1.0000 | 2.1445 | 1.6428 | 2.3572 | 6.2890 | Below top edge |
| 2.50 | 1.2500 | 2.6806 | 2.0535 | 1.9465 | 7.8613 | Below top edge |
| 3.00 | 1.5000 | 3.2168 | 2.4642 | 1.5358 | 9.4335 | Below top edge |
| 3.50 | 1.7500 | 3.7529 | 2.8749 | 1.1251 | 11.0058 | Below top edge |
| 4.00 | 2.0000 | 4.2890 | 3.2856 | 0.7144 | 12.5780 | Below top edge |
| 4.50 | 2.2500 | 4.8251 | 3.6963 | 0.3037 | 14.1503 | Below top edge |
| 5.00 | 2.5000 | 5.3613 | 4.1070 | -0.1070 | 15.7225 | At or beyond edge |
| 5.50 | 2.7500 | 5.8974 | 4.5177 | -0.5177 | 17.2948 | At or beyond edge |
| 6.00 | 3.0000 | 6.4335 | 4.9284 | -0.9284 | 18.8670 | At or beyond edge |
| 6.50 | 3.2500 | 6.9696 | 5.3391 | -1.3391 | 20.4393 | At or beyond edge |
| 7.00 | 3.5000 | 7.5058 | 5.7498 | -1.7498 | 22.0115 | At or beyond edge |
| 7.50 | 3.7500 | 8.0419 | 6.1605 | -2.1605 | 23.5838 | At or beyond edge |
| 8.00 | 4.0000 | 8.5780 | 6.5712 | -2.5712 | 25.1561 | At or beyond edge |
| 8.50 | 4.2500 | 9.1142 | 6.9818 | -2.9818 | 26.7283 | At or beyond edge |


### Worked answer

For a 4.50 mm rod the centre offset along the reference face is 4.8251 mm, while the tangent height on the flank is 3.6963 mm. They measure distinct projections of the same construction. A rod at or above the terminal edge violates the intended contact model. Clipping a negative margin to zero in a spreadsheet would hide the difference between a genuine tangent and contact at a corner. Preserve the actual clearance and state the usable flank boundary.
