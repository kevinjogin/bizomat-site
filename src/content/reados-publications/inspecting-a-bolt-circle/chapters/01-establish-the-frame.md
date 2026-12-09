---
book: inspecting-a-bolt-circle
chapterSlug: establish-the-frame
order: 1
title: "Establish the face, origin and ray"
description: "Use the seating face, pilot centre and engraved ray to place stationary plate measurements in a repeatable coordinate system."
draft: false
---

A plate arrives with an arrow pencilled across the rim. A second arrow is visible through a hole in the wrapping. Which one establishes zero? For the inspector the answer is neither until someone identifies the feature to which the drawing assigns that job. A pencil mark can preserve an orientation once established. It cannot establish the designer's intention.

This is an illustration. The Wattle Creek plate sits face up on its rear seating surface. Looking down on the marked front face, the engraved ray through the pilot defines positive X. Positive Y is a quarter turn anticlockwise from it. H1 is on the positive ray and the labels advance anticlockwise to H8. All measurements in the workbook use millimetres unless an angle is shown. The distinction between the engraved ray and a line merely passing through the centre matters. A line has two possible directions.

```figure
type: svg
title: Read from the engraved face
alt: Eight labelled stations start on the positive X ray. H2 lies above and to the right of the pilot.
caption: The first interval is anticlockwise when viewed from the marked face.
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
<path class="la" d="M144.00 138.00L273.00 138.00"/>
<path class="la" d="M144.00 138.00L144.00 20.00"/>
<text class="txs" x="255.0" y="157.0">+X</text>
<text class="txs" x="154.0" y="25.0">+Y</text>
<text class="txs" x="226.0" y="124.0">H1</text>
<text class="txs" x="213.0" y="69.0">H2</text>
<text class="txs" x="82.0" y="161.0">Pilot</text>
```

## Identify the three physical references

The seating surface determines how the plate lies. The pilot centre supplies the in-plane origin. The engraved ray supplies the orientation for this particular teaching plate. An indicator reading taken at a single point on the outside rim establishes none of those things by itself. A turned rim can be eccentric to the pilot. Even a perfectly concentric rim carries no angular information unless it includes an identified feature.

Imagine moving a transparent sheet printed with eight dots over the plate. You can slide the sheet left or right, slide it up or down, and turn it while keeping it flat. A pair of dividers set between two dots is insensitive to all three movements. Draw the centre and an arrow on the sheet as well. Now you can ask separately whether the centre coincides and whether the arrow agrees. That is the practical reason to record the reference as carefully as the measured value.

When the plate is viewed from the rear, the order of labels appears reversed. The inspector can still measure from that side with a documented coordinate transformation. A verbal instruction to “use the same zero” leaves the handedness unresolved. Write the viewing direction next to the sketch, label two neighbouring holes and include the ray. Marking H1 alone would leave two mirror images consistent with the record.

## Transfer a machine reading into the part frame

Suppose the stage reads X 120.000 and Y 80.000 at the pilot centre. The positive directions on the stage happen to be aligned with the engraved axes on this first plate. H1 reads 170.000 and 80.000. Subtracting the pilot coordinates gives 50.000 and 0.000. Moving the plate across the stage changes both raw readings by the same translation. Subtraction removes that common change.

Now suppose the engraved positive ray points along positive stage Y. H1 would read 120.000 and 130.000. Subtraction gives a stage displacement of zero across and fifty up. In the part frame the point is still fifty along the ray and zero across it. A spreadsheet that only subtracts a centre has implemented the first half of the transformation. It also needs the orientation. Compute the projections onto the two part axes, or take measurements after an independently verified alignment.

What could independently verify the alignment? Another hole on the pattern is a poor choice when clocking of that very pattern is the suspected fault. Aligning to H1 makes its angular residual zero by construction. For the demonstration plate use the engraved ray. Record the physical points used to establish it and the order in which they were taken. A direction determined by two nearly coincident points is unusually sensitive to small reading errors.

## Preserve the conditions of the observation

The inspection sheet should allow a colleague to put a finger on exactly the feature used. “Front” is inadequate on a loose reversible disc until the front is identifiable. Describe the marked face and which side of the pilot carries the arrowhead. Include the plate identifier and drawing revision. Record how the pilot centre was obtained. If the instrument calculates that centre from several contacts, retain the underlying readings or the accessible measurement file.

A useful challenge is to hand the unlabelled sketch to a colleague and ask them to locate H2. If the choice depends on knowing where the first inspector stood, revise the sketch. If turning the paper upside down changes the answer, the physical references are missing. The strongest sketch continues to work when its author leaves the room.

Do not move the origin to the mean of the eight holes for this operation. A fitted pattern centre is useful later when explaining a fault. Choosing that centre here erases the displacement the pilot is meant to reveal. Keep the raw stage record and make transformed coordinates in new columns. A later investigator should be able to reverse the calculation and recover the stage readings within their recorded precision.

## Bench record A and bench record B

These simulated records describe the same original plate during two setups. The first stage origin reads 120.000 and 80.000 at the pilot. The second reads 215.000 and 164.000. In setup B the engraved ray points up the stage. The stage axes retain their original orientation in the room. Cover the two result columns and reconstruct the part coordinates independently from both records.
| Station | Stage A X | Stage A Y | Stage B X | Stage B Y | Part X | Part Y |
| --- | --- | --- | --- | --- | --- | --- |
| H1 | 170.000 | 80.000 | 215.000 | 214.000 | 50.000 | 0.000 |
| H2 | 155.355 | 115.355 | 179.645 | 199.355 | 35.355 | 35.355 |
| H3 | 120.000 | 130.000 | 165.000 | 164.000 | 0.000 | 50.000 |
| H4 | 84.645 | 115.355 | 179.645 | 128.645 | -35.355 | 35.355 |
| H5 | 70.000 | 80.000 | 215.000 | 114.000 | -50.000 | 0.000 |
| H6 | 84.645 | 44.645 | 250.355 | 128.645 | -35.355 | -35.355 |
| H7 | 120.000 | 30.000 | 265.000 | 164.000 | 0.000 | -50.000 |
| H8 | 155.355 | 44.645 | 250.355 | 199.355 | 35.355 | -35.355 |

On setup B subtract the pilot reading from each raw value first. Call the differences u and v. The engraved ray has stage components zero and one. Projecting onto that ray gives part X equal to v. Positive part Y points towards decreasing stage X, so part Y equals minus u. Use H3 to check both signs. It reads fifty to the left of the pilot on stage B and belongs fifty above the origin in the part frame.

One trainee obtains a new stage B pilot by averaging all eight hole positions. In these ideal records that happens to recover the same number. Give the trainee a counterexample by adding 0.200 mm to the stage X reading of every hole while keeping the actual observed pilot centre fixed. The averaging method moves the reference along with the pattern and loses the very displacement the inspector should find. On setup B this specific simulated stage shift becomes a negative part Y displacement.

```figure
type: layers
title: A physical coordinate frame
caption: Use one recognisable feature for each part of the setup.
- Seat | Marked face viewed from above
- Origin | Centre of the seating pilot
- Direction | Positive ray through the engraving
```

```figure
type: layers
title: Two setups of the same plate
caption: After transformation the nominal part coordinates agree.
- A pilot | Stage X 120 mm, Y 80 mm
- B pilot | Stage X 215 mm, Y 164 mm
- B positive X | Along increasing stage Y
```

## Resolve two conflicting orientation records

A supplier's sketch places the engraved arrow at the right and marks H2 above it. A photograph filed by receiving shows the arrow at the right and H2 below. Neither file records the face viewed. A mirrored photograph, a rear view turned over about the horizontal line, or a wrongly applied label could all generate this appearance. Measuring the H1 to H2 plug span cannot distinguish them. Start by finding an asymmetric feature visible on only one face. Relate it to a physically labelled station on the actual plate. Then reproduce the photograph with the face identity in the frame.

For this exercise suppose the inspection station has only a small field of view. The inspector can capture the engraving and the pilot in one image but cannot fit H2 into the same image. Take an overlapping second image with enough common features to preserve orientation, or use an annotated overview with separate detailed readings. Two disconnected close-ups can each be sharp and still leave the relation between features ambiguous. Keep the scale, viewing direction and image identifiers with the record.

The engraved ray has width. Measuring the edge of the line near its start and the opposite edge near its finish gives a tilted estimate of direction. If the drawing uses its centreline, establish comparable centre points on two sections of the engraving. As a simple sensitivity exercise, imagine a transverse difference of 0.050 mm between two picked points separated by 10 mm. The apparent angle is arctangent of 0.050 divided by 10, approximately 0.286 degrees. At a radius of 50 mm that would produce about 0.250 mm of apparent tangential movement. With a 50 mm reference length the same transverse difference produces about one fifth of the angular effect. These are geometric examples of sensitivity, not statements about the accuracy of an actual engraving.

Consider what happens if the second picked point lies on the opposite extension of the line. The fitted line angle can be mathematically correct while its directed ray points the wrong way. Choosing that reversed direction shifts every label by four stations on the eight-hole disc. The point set remains identical. A plot drawn without labels therefore offers no warning. Retain an arrowhead or a description of the physically positive end.

## Recover when the central pilot is unavailable

A temporary insert covers the pilot during a training session. The last operator proposes using the outside rim until the insert is removed. Write the proposed operation as a different measurement with its own origin. It can establish useful relative geometry if the rim centre is obtained appropriately. It cannot establish hole position relative to the original pilot until the relationship between those two centres has been measured or otherwise authorised. A previous plate's rim-to-pilot difference is not evidence for this particular plate.

If the insert can be removed under the approved procedure, re-establish the real origin and compare both records on the same stationary part. A difference repeated in both independent setups supports the existence of an offset between references. A difference that disappears when the insert is reseated suggests the temporary arrangement needs investigation. Preserve both results under clear labels. Substituting the more convenient result for the first one erases the comparison that made the observation useful.

The same issue arises in digital records. Some coordinate exports store the stage location of the part origin; others store the translation to apply to each stage point. These vectors have opposite signs in an aligned frame. Check the meaning on one known point before processing the entire file. The pilot itself is the simplest test. When its raw coordinates pass through the selected transformation, its part coordinates must be zero within the stated representation. Then check an off-origin point to test the orientation as well.

## Check the origin using a deliberately displaced copy

Before trusting a new coordinate template, enter a synthetic pilot and a single synthetic point with a known relative position. Move both inputs by exactly ten millimetres in stage X. The resulting part coordinates should be unchanged. Now move only the input for the point. Its part coordinates should change according to the direction of stage X in the chosen setup. These two trials distinguish a calculation that removes a common translation correctly from one that simply ignores all changes in the raw X field.

Use an angular trial as well. Rotate the synthetic setup through a quarter turn and enter the corresponding stage coordinates for both the engraving and the point. The part coordinates should recover their original values. A template that passes the translation test but fails this trial has a problem with the directed axes or the projection step. Keep the trial record with the template version so the next modification can be checked against the same physical questions.

## Exercise and worked answer

A third setup gives the pilot at stage X 300.000 mm and Y 220.000 mm. The engraved positive ray points left along the stage. Positive part Y points down the stage. H2 is recorded at X 264.645 mm and Y 184.645 mm. An apprentice enters the stage differences as the part coordinates and reports H6. Explain how to resolve the disagreement. Name one additional physical check capable of finding a photograph taken from the wrong face.

Subtracting the pilot gives stage differences of minus 35.355 mm in each axis. On this setup the two part basis directions are both reversed relative to the stage directions. Projection onto the left-pointing ray gives positive 35.355 mm for part X. Projection onto downward part Y gives positive 35.355 mm for part Y. Those signs and magnitudes are consistent with H2. The raw observation and the original H2 identification agree. The apprentice used an incomplete transformation.

Finally inspect the marked face and confirm that the next physical station anticlockwise from the ray is labelled H2. A centre reading cannot perform this handedness check. The completed handover should identify the pilot coordinates, both directed axes, the marked face and the method used to preserve the station labels.
