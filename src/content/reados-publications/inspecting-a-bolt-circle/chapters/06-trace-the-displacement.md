---
book: inspecting-a-bolt-circle
chapterSlug: trace-the-displacement
order: 6
title: "Trace the displacement around the ring"
description: "Project coordinate differences onto radial and tangential axes to recognise translation, clocking, scale and local hole displacement."
draft: false
---

The spans are right but the plate still looks wrong on the demonstration stand. At this point another decimal place on the micrometer adds little. The information that distinguishes a shifted ring from a rotated ring is tied to the pilot and the orientation ray.

This is an illustration. For each Wattle Creek hole subtract the nominal coordinates from the observed coordinates in the fixed part frame. A positive X difference means the point lies farther along the part's positive X direction. It does not always mean the hole lies farther outward. At the left-hand station an outward movement makes X more negative.

```figure
type: svg
title: A displaced ring can retain every chord
alt: Each of eight nominal hole centres is connected to a displaced point equally far to the right and below.
caption: Displacement is exaggerated. Every pair translates together while its separation stays fixed.
viewbox: 0 0 420 260
body:
<circle class="lf dsh" cx="144.00" cy="138.00" r="91"/>
<circle class="bxa" cx="144.00" cy="138.00" r="3"/>
<circle class="bxa" cx="235.00" cy="138.00" r="4"/>
<circle class="bxa" cx="208.35" cy="73.65" r="4"/>
<circle class="bxa" cx="144.00" cy="47.00" r="4"/>
<circle class="bxa" cx="79.65" cy="73.65" r="4"/>
<circle class="bxa" cx="53.00" cy="138.00" r="4"/>
<circle class="bxa" cx="79.65" cy="202.35" r="4"/>
<circle class="bxa" cx="144.00" cy="229.00" r="4"/>
<circle class="bxa" cx="208.35" cy="202.35" r="4"/>
<path class="la" d="M235.00 138.00L249.00 148.00"/>
<path class="la" d="M208.35 73.65L222.35 83.65"/>
<path class="la" d="M144.00 47.00L158.00 57.00"/>
<path class="la" d="M79.65 73.65L93.65 83.65"/>
<path class="la" d="M53.00 138.00L67.00 148.00"/>
<path class="la" d="M79.65 202.35L93.65 212.35"/>
<path class="la" d="M144.00 229.00L158.00 239.00"/>
<path class="la" d="M208.35 202.35L222.35 212.35"/>
<circle class="bx" cx="249.00" cy="148.00" r="3"/>
<circle class="bx" cx="222.35" cy="83.65" r="3"/>
<circle class="bx" cx="158.00" cy="57.00" r="3"/>
<circle class="bx" cx="93.65" cy="83.65" r="3"/>
<circle class="bx" cx="67.00" cy="148.00" r="3"/>
<circle class="bx" cx="93.65" cy="212.35" r="3"/>
<circle class="bx" cx="158.00" cy="239.00" r="3"/>
<circle class="bx" cx="222.35" cy="212.35" r="3"/>
<text class="txs" x="270.0" y="105.0">Filled dots</text>
<text class="txs" x="270.0" y="126.0">Original centres</text>
<text class="txs" x="270.0" y="163.0">Open circles</text>
<text class="txs" x="270.0" y="184.0">After translation</text>
```

## Start with the vector field

Draw a short arrow from each nominal centre towards its observed centre. Exaggerate all arrows by the same factor and write that factor on the sketch. A common translation makes arrows parallel and equal. Uniform radius growth produces arrows pointing away from the nominal centre. A small uniform rotation produces arrows predominantly tangential to the circle. A single displaced station appears as one conspicuous arrow among nearly stationary neighbours.

For any ideal station at angle a, the outward unit vector is (cos a, sin a). The positive tangential unit vector is (minus sin a, cos a). Project the coordinate differences onto these two directions by taking their dot products. A useful feature of the operation is that a simple physical movement can have a consistent signed radial or tangential component even while its X and Y components change signs round the ring.

A finite rotation has a small inward component relative to the original radial axis. That component is the radius times cosine of the rotation minus the radius. The tangential component is the radius times sine of the rotation. Treating rotation as exactly tangential can suit a quick sketch for a small angle. It is unnecessary in a spreadsheet because the full trigonometric model is equally simple to calculate.

## Recover a translation without losing it

The mean of all ideal coordinates on a complete regular ring is its centre. The mean of all observed coordinates therefore provides a useful estimate of a common translation when the station map is complete and all stations have equal weight. Save that vector before subtracting it for a shape study. If you centre the observed data first and throw away the shift, you can obtain a clean-looking plot that conceals the original defect.

The same mean is sensitive to a single displaced hole. Move only H1 by 0.8 mm to the right on an eight-hole ring and the mean moves by 0.1 mm. Subtracting that mean leaves apparent negative residuals at seven sound stations. Opposite-pair midpoints offer a second view. Three unaffected pairs retain their original midpoints while the pair containing H1 moves. This is a diagnostic pattern, not proof that H1 alone is defective without independent measurements.

The simple mean also changes when a station is missing even on a perfect ring. Omitting H1 from the ideal eight leaves seven points whose X components sum to minus fifty. Dividing by seven gives an apparent negative displacement exceeding seven millimetres despite the perfect geometry. Compare observed points to their own nominal counterparts and keep the missing identifier visible. A complete-ring shortcut requires a complete ring.

## Test competing explanations

For a suspected clocking error, re-establish the orientation from the engraved ray and repeat at least two widely separated stations. Re-establishing the ray is important because a setup angle error causes the same signature as a rotated part. For a suspected translation, remeasure the pilot centre. For suspected radius growth, check an independent span. For a suspected local fault, change the probe or plug arrangement and check the same station plus a neighbour.

Write down what would disprove the favoured explanation. If the spans change appreciably when the entire coordinate system is relabelled, you have a calculation error because distances are invariant under a rigid change of reference. If all the coordinate residuals disappear when the pilot origin is corrected from its raw record, investigate the original reference setting before altering the component.

A diagnosis describes a pattern in evidence. It does not by itself identify who set an offset, which machining operation introduced a fault or whether the drawing author intended a different reference. Use a new observation or a reliable process record before assigning a physical cause. Keeping those levels separate makes the eventual corrective action more likely to address the problem that was actually measured.

## An inspection record with combined effects

This separate teaching trial combines a common shift of +0.120 mm in X and minus 0.080 mm in Y, an increased radius of 0.050 mm and a positive rotation of 0.200 degrees. The drawing is still the original eight-station plate. Read the measured columns as observations before uncovering the displacement and projection columns. Values were evaluated before rounding.
| Station | Measured X | Measured Y | Difference X | Difference Y | Radial difference | Tangential difference |
| --- | --- | --- | --- | --- | --- | --- |
| H1 | 50.170 | 0.095 | 0.170 | 0.095 | 0.170 | 0.095 |
| H2 | 35.387 | 35.434 | 0.032 | 0.079 | 0.078 | 0.033 |
| H3 | -0.055 | 49.970 | -0.055 | -0.030 | -0.030 | 0.055 |
| H4 | -35.394 | 35.187 | -0.039 | -0.168 | -0.092 | 0.146 |
| H5 | -49.930 | -0.255 | 0.070 | -0.255 | -0.070 | 0.255 |
| H6 | -35.147 | -35.594 | 0.208 | -0.239 | 0.021 | 0.316 |
| H7 | 0.295 | -50.130 | 0.295 | -0.130 | 0.130 | 0.295 |
| H8 | 35.634 | -35.347 | 0.279 | 0.008 | 0.191 | 0.203 |

Find the midpoint of H1 and H5 using the displayed measured coordinates. Repeat for H2 and H6. In this simulated record both operations recover the common shift to display precision. Remove the shift before interpreting the shape. The corrected radius is 50.050 mm and the measured angular phase recovers the small positive rotation. A single statistic such as the maximum radial difference would blend these effects together.

Read the tangential residual at H1 before removing translation. In that position its positive tangential axis points up the page, so the negative Y shift reduces the tangential effect of the rotation. At H5 the tangential axis points down the page and the same negative Y shift increases the positive tangential residual. This is why a common Cartesian shift gives an oscillating contribution when expressed in local station axes.

A second trial could move only H2 and H6 by equal and opposite amounts. The mean and their pair midpoint would stay fixed. Their radii or angles could nevertheless depart from the drawing. A good midpoint is therefore one piece of evidence. Check each corrected station against its own nominal target before reporting that every hole is satisfactory.

```figure
type: layers
title: Signature of a common shift
caption: Subtracting the shift may help diagnosis after it has been recorded.
- Right-hand hole | Moves right and down
- Left-hand hole | Also moves right and down
- Pair midpoint | Moves by the same common vector
```

```figure
type: layers
title: Checks that challenge each explanation
caption: Choose an observation that can distinguish the proposed cause.
- Clocking | Repeat the angular reference setup
- Translation | Re-establish the pilot origin
- Radius | Check a disjoint long chord
- Local defect | Repeat the same station and its neighbours
```

## Distinguish a reflection from a genuine clocking error

The plot from a new coordinate import shows H1 in the right place. H3 and H7 appear to have changed places. H5 remains correct. One explanation is a reflection across the horizontal line through the pilot. Reflecting a coordinate in that line changes the sign of Y and preserves X. A pure rotation that leaves both H1 and H5 at their original labelled positions cannot also exchange H3 and H7. Examine the measurement frame and the identity mapping before calling the part physically distorted.

Use a signed orientation test on three labelled points. Form the displacement from H1 to H2 and from H1 to H3. The signed two-dimensional cross product of those displacements is their first X component times the second Y component less their first Y component times the second X component. In the intended anticlockwise list the sign is positive. Reflecting every point reverses the sign while a pure rotation or translation preserves it. This test is particularly valuable because every ordinary pair distance survives a reflection. Pair distances alone cannot identify the wrong viewed face.

If only one label was swapped, several local orientation tests may disagree while most distant triples retain their signs. Use the station sketch and raw observation order to locate the exchange. Reassigning labels after seeing residuals demands evidence from the original record. Sorting measured points to minimise the plotted errors can conceal a genuine manufacturing or identification fault. Where a label cannot be verified, repeat the observation with the label visible or mark its identity unresolved.

## Read one damaged-station trial without a fitting program

Move only H3 by 0.300 mm in positive Y. For the original ring this is a purely outward displacement at the top station. Check H3 to H7 first. Its centre separation grows from 100.000 to 100.300 mm. The opposite horizontal pair H1 to H5 retains its original diameter. Two diametral observations therefore disagree sharply. A single fitted diameter would compress this local event into a vague impression of oversize.

The full-ring mean moves upward by 0.0375 mm. If all observations are recentered to that mean, the other seven points appear to have a small common downward component and H3 appears to move upward by only 0.2625 mm. Neither change represents the original physical displacement relative to the pilot. This does not make fitting useless. It shows why the record should identify the frame for every residual and preserve the pilot-referenced result when that is the drawing question.

Check a neighbouring pair such as H2 to H4. Both endpoints stayed fixed and their centre chord remains nominal. Compare it with H2 to H3, where the moved endpoint affects the chord. A set of affected pairs sharing one endpoint points towards a station-specific effect. It could still arise from a problem probing that particular hole. A coordinate set acquired using a differently orientated measuring head or an independently checked plug can help separate physical geometry from a repeated measurement bias.

## Choose a diagnostic plot that preserves direction

Plotting the magnitude of each error against station number is useful for finding the largest error quickly. It discards direction. A plate with a constant translation produces eight identical magnitudes. A perfect ring with uniform radius growth can also produce eight identical magnitudes. Inspection decisions based on magnitude alone may be appropriate under a specified limit, but they cannot distinguish these two explanations.

Plot signed X differences and signed Y differences on separate aligned scales. Common translation gives constant lines in this representation. Uniform radial growth produces components that change round the ring, with positive X at the right, negative X at the left and zero X at the top and bottom. Then plot the same data in local radial and tangential coordinates. Uniform radial growth becomes a constant radial line. Deliberately switching coordinate descriptions is a useful way to challenge an explanation without changing the underlying data.

Record which residuals belong to which frame when saving a plot. It is surprisingly easy to place a chart of recentred radii beside a chart of pilot-referenced coordinate errors and assume both describe the same measurement. A legend naming the origin, axis and units lets a colleague reconstruct either chart. It also prevents a chart prepared for diagnosing shape from being used as the sole record of position against the pilot.

## Exercise and worked answer

Four diametral pair midpoints on a practice record are respectively (+0.120, minus 0.080), (+0.120, minus 0.080), (+0.120, +0.070) and (+0.120, minus 0.080) mm. The rows correspond in order to H1 and H5, H2 and H6, H3 and H7, H4 and H8. Give a simple explanation consistent with these numbers, identify an equally possible alternative and specify a measurement that distinguishes them.

Three pairs agree with a common translation of positive 0.120 mm in X and negative 0.080 mm in Y. The third pair midpoint is an additional 0.150 mm up. A further positive Y displacement of 0.300 mm at H3 alone would give this midpoint. A displacement of 0.300 mm at H7 alone would produce exactly the same midpoint. Two displacements of 0.150 mm each would do so as well. A midpoint measures the mean of two endpoint changes and contains no direct evidence of how the sum is divided between them.

Read H3 and H7 separately relative to the independently established pilot and ray. Retain both coordinate pairs. If H3 alone moved upward, its radius from a frame corrected for the common translation grows. If H7 alone moved upward, its radius in that corrected frame shrinks because H7 lies below the centre. The direct span H3 to H7 also responds in opposite directions in these two simple alternatives. The combination of individual coordinates, a named span and a repeat reference check is stronger evidence than labelling the odd midpoint an oversize circle.
