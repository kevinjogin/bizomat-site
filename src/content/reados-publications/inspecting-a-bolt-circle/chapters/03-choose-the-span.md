---
book: inspecting-a-bolt-circle
chapterSlug: choose-the-span
order: 3
title: "Choose the span before taking the reading"
description: "Identify the plug pair and contact direction, distinguish gap from outside span and predict the measurement on the teaching plate."
draft: false
---

A micrometer set across the outside of two equal round plugs touches the far sides of both. The drawing describes the distance between hole centres. Between those two statements lies a small but consequential piece of geometry.

This is an illustration. The Wattle Creek inspector uses a pair of nominal 8 mm plugs. For the ideal calculations their diameters are exactly 8.000 mm and their axes coincide with the axes of the holes. Real plug clearance, tilt, contact surface condition and calibration require separate attention. Name the span “outside over H1 and H2”. A note saying “between holes” leaves open whether the reading was across the far sides, across the gap or between reconstructed centres.

```figure
type: svg
title: Three lengths on one line of centres
alt: Two plugs show the outside span between far tangents, the centre chord and the gap between near tangents.
caption: The difference between the outside span and centre chord is the sum of two plug radii. Schematic proportions.
viewbox: 0 0 420 260
body:
<circle class="bx" cx="92.00" cy="135.00" r="18"/>
<circle class="bx" cx="272.00" cy="135.00" r="18"/>
<path class="la" d="M92.00 135.00L272.00 135.00"/>
<path class="la" d="M74.00 97.00L290.00 97.00"/>
<path class="lf" d="M74.00 88.00L74.00 144.00"/>
<path class="lf" d="M290.00 88.00L290.00 144.00"/>
<path class="la" d="M110.00 169.00L254.00 169.00"/>
<text class="txs" x="127.0" y="82.0">Outside span</text>
<text class="txs" x="124.0" y="128.0">Centre chord</text>
<text class="txs" x="142.0" y="190.0">Clear gap</text>
```

## Draw the line of measurement

Connect the centres on paper. On that line each plug extends by one radius beyond its centre towards the outside contact. Two equal radii add to one plug diameter. An outside span therefore equals the centre chord plus the plug diameter. If the two plugs differ, the addition is half the sum of their diameters. A calculation requiring equal plugs should use a matched pair or a separate documented model appropriate to the measurement.

On the same sketch the clear gap between the near sides equals the centre chord less the plug diameter. The outside reading and the gap differ by two diameters. This provides a quick way to detect a label swap when both are available on an ideal sample. On actual parts a blade contacting the inside surfaces and flat anvils on the outside may respond differently to accessibility, contact height and alignment. Do not infer an unmeasured gap was checked just because its nominal size can be calculated.

Draw two radii from the pattern centre to the chosen holes. Split their included angle in half with a perpendicular to the chord. On either half of the isosceles triangle the half chord equals the radius multiplied by the sine of the half angle. Doubling both sides gives the full chord as pitch diameter times sine of the half angle. For one step on an eight-hole ring that half angle is 22.5 degrees. For two steps it is 45 degrees.

## Fit the measuring arrangement to the question

A short span fits a small instrument and often has convenient access. Its angular leverage amplifies certain errors when recovering diameter. A long span can reduce that amplification while introducing a different problem, such as limited frame clearance, an inaccessible plug or a compromised line of contact. Identify the range and reach of the actual instrument before selecting the span. Nominal jaw opening alone does not describe whether the anvils can contact both plugs at the intended height.

If one plug is free to lean, a reading near its top may differ from a reading closer to the seating face. If the plug is loose in the hole, sideways force can displace its centre. A change after reversing or exchanging the plugs is evidence about the method. It is not an automatic correction to apply to every reading. Retain which plug occupied which station so a repeated difference can be traced to either the plug or the hole.

An outside span is the length along the line connecting the centres plus the two radii. A pair of parallel faces held at a prescribed orientation can measure only the projected centre separation in the normal direction plus those radii. For the adjacent pair on this plate that direction is oblique to the two coordinate axes. A stage reading along X alone therefore cannot substitute for the outside span. A diagram with the chord direction marked prevents confusion between a projection and a length.

## Make one physical reading reproducible

List the two identifiers, plug sizes and instrument along with the contact arrangement. Identify the seating condition and orientation of the plate. Record the sequence of repeat observations. Simply writing the mean loses evidence of a reading that changed after reseating. The first reading may be the one that explains a recurring setup problem.

Before calculating anything, estimate whether the result is plausible. Consecutive centres on this plate are much closer together than opposite centres. The adjacent outside span should be somewhat less than half of the widest outside span. A reading near 79 mm belongs near a two-step span, while one near 46 mm belongs near a one-step span. If a number is inconsistent with its label, investigate the pairing before attributing a large size error to the component.

The handbook's treatment of measurement over pins and rolls supports this geometric construction. The plate dimensions and trial values here are invented. They let you vary one physical assumption at a time and see exactly where the inference changes.

## Walk one reference plug around the plate

Leave the first plug at H1. Place the other at each named station in turn. The signed coordinate differences below describe the displacement from the first centre to the second. The last three columns are lengths and carry no directional sign. Calculate at least one row using the coordinate differences and independently calculate it using the central angle.
| Pair | Minor steps | Change in X | Change in Y | Centre chord | Clear gap | Outside span |
| --- | --- | --- | --- | --- | --- | --- |
| H1 to H2 | 1 | -14.645 | 35.355 | 38.268 | 30.268 | 46.268 |
| H1 to H3 | 2 | -50.000 | 50.000 | 70.711 | 62.711 | 78.711 |
| H1 to H4 | 3 | -85.355 | 35.355 | 92.388 | 84.388 | 100.388 |
| H1 to H5 | 4 | -100.000 | 0.000 | 100.000 | 92.000 | 108.000 |
| H1 to H6 | 3 | -85.355 | -35.355 | 92.388 | 84.388 | 100.388 |
| H1 to H7 | 2 | -50.000 | -50.000 | 70.711 | 62.711 | 78.711 |
| H1 to H8 | 1 | -14.645 | -35.355 | 38.268 | 30.268 | 46.268 |

The table contains three equal-length pairs of rows. H2 and H8 are mirror positions about the ray through H1. Their vertical differences have opposite signs yet both give the same chord. H4 and H6 show the same symmetry on a longer span. H5 appears once because reflecting the horizontal diameter maps that station back onto itself.

A trainee records 85.355 mm as the outside span from H1 to H4 after reading the horizontal change alone and retaining its magnitude. The first correction is conceptual. The horizontal change is a component of the centre displacement. The inspector also needs its vertical component to recover the chord length and then the plug diameter to recover the outside span. Adding the plug diameter to the horizontal component without addressing the vertical change still gives an incorrect result.

Use the two construction methods as independent checks on the nominal card. In the real inspection an observed disagreement between a predicted chord from measured coordinates and a directly observed plug span is more informative. The two methods contact different physical features and can have different sensitivities to plug fit and reference errors. Keep their provenance alongside the numbers.

```figure
type: layers
title: From centres to contact faces
caption: Equal round plugs add two half diameters along the common line of centres.
- Near sides | Chord less 8 mm
- Centre line | Chord from the pitch circle
- Far sides | Chord plus 8 mm
```

```figure
type: layers
title: Span choices on the eight-station plate
caption: Longer chords can be easier to interpret if the measuring frame reaches.
- One step | Outside span 46.268 mm
- Two steps | Outside span 78.711 mm
- Four steps | Outside span 108.000 mm
```

## Compare a coordinate reconstruction with an outside reading

The bench team reports H1 at X 50.020 and Y 0.010, and H3 at X 0.020 and Y 50.010. The coordinate differences are minus fifty and positive fifty. Their squared sum is five thousand square millimetres. Its square root gives 70.711 mm for the chord and the predicted outside span over equal 8 mm plugs is 78.711 mm. Compare that prediction with a direct observed span of 78.710 mm on the same pair. Within the displayed precision the methods agree closely.

Now read those coordinates relative to the pilot. Both holes are translated by 0.020 mm in X and 0.010 mm in Y from their nominal positions. The good plug reading is therefore compatible with a real common translation. The exercise separates agreement between methods for measuring the chord from agreement of individual centres with the drawing. The bench record can truthfully say both that the span agrees and that the raw centre positions show a small common shift.

Suppose the second height of contact produces 78.760 mm. Ask which part of the observation changed. A pin tilted away from its neighbour, dirt under one side of the plate or different contact on a tapered section could alter the reading. One result alone does not identify which. Repeating at both heights with the plugs exchanged can separate a difference that follows one plug from one that stays at a station. If the difference follows neither consistently, review handling and the line of measurement before increasing the number of decimal places reported.

## Compare plug fit with instrument resolution

A nominal plug size shared by two steel pins does not establish that their effective diameters match. For an illustrative pair with actual diameters of 7.996 and 8.004 mm the mean remains 8.000 mm. The outside geometric addition along their centre line is still 8.000 mm. Their unequal fits in actual holes may nevertheless allow different centre shifts under contact. A favourable arithmetic average cannot qualify their use in a particular bore.

Consider a deliberately simplified clearance model. If a circular pin of diameter 8.000 mm sits parallel in a perfect circular hole of diameter 8.020 mm, its axis can be displaced from the hole centre by up to 0.010 mm. For two such ideal pins, extreme opposite movements along the chord could alter the centre separation by up to 0.020 mm. This is a geometric bound for free eccentricity in that ideal model. It is neither a measured bias nor an independent standard uncertainty for the bench setup. Its value is to show why selecting a finer instrument alone might fail to resolve an inconsistent result.

An operator can also misread the line of contact by holding flat measuring faces at a fixed angle to the intended chord. Ideal equal circular cross sections project their centre separation onto the measurement direction. At a small angular misalignment the projection becomes shorter than the chord while the two plug radii still contribute one full plug diameter. Other physical contact effects can produce different biases. A sensible comparison re-establishes the contact orientation independently and checks whether the observed change is consistent with the suspected direction of error.

## Distinguish pair reversal from plug exchange

Reversing a label from H1 to H3 into H3 to H1 leaves the physical length unchanged. Swapping the two plugs between those stations is a real alteration to the setup. Reversing the instrument is another alteration. A useful trial records these as three separate actions. Changing all three simultaneously may produce a different number, but it leaves little evidence about what caused the change.

Suppose the reading remains stable when the identifiers are reversed in the calculation but changes noticeably whenever one particular plug occupies H3. Inspect the interaction between that plug and that bore. A difference that follows a plug through every station suggests a different cause from a difference that occurs only in one combination. Try a documented reference pair on the stationary plate, and make a note of which contacts and seating surfaces were disturbed in doing so.

If physical access permits contact only on one side of a raised boss, sketch that limitation. The next operator may otherwise assume the observed span followed the ideal line of centres. An accessible reading with a carefully described limitation can guide a better setup; an unexplained number is difficult to interpret after the fixture is dismantled.

## Exercise and worked answer

On a practice plate the resolved coordinate differences for two holes are plus 24.000 and minus 32.000 mm. Both holes receive equal 6.000 mm plugs. Calculate the predicted centre distance, gap and outside span. A log contains an additional number of 30.000 mm identified as “outside along X”. Explain how this can agree with the coordinates while differing from the intended span, then propose one repeat observation.

The distance between the two centres is the square root of 24 squared plus 32 squared, giving exactly 40.000 mm in this constructed trial. The nominal gap is 34.000 mm. The full outside span along the line of centres is 46.000 mm. The X projection is 24.000 mm. Measuring between parallel faces whose normal lies along X therefore gives an ideal projected outside size of 24.000 plus 6.000, or 30.000 mm. The difference arises from direction and contact geometry. It does not call for changing the drawing.

Repeat with the contact normal aligned with the line between the plug centres, using an arrangement suitable for that purpose. Record the contact arrangement beside the reading. If the observed full span remains substantially different, verify the actual plug diameters and how their centres sit within the holes. A second X projection taken under the same conditions would only repeat the earlier measurement and leave the original question unanswered.
