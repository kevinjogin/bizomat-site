---
book: inspecting-a-bolt-circle
chapterSlug: release-the-record
order: 8
title: "Release the record with its limits"
description: "Apply a stated inspection decision rule to every labelled station and write a disposition that another shift can independently reproduce."
draft: false
---

The last page of the inspection pack has room for a signature and three lines of text. The calculations occupy six pages. A release decision has to say which plate those pages describe, what the observations establish and which rule the signer applied. Most of that work takes place before anyone picks up a pen.

This is an illustration. Wattle Creek's training release concerns a stationary display plate. For this chapter the owner specifies a fixed pilot and ray frame, eight labelled stations and a maximum centre displacement of 0.150 mm at each station. Each station's teaching uncertainty allowance is a conservative 0.020 mm bound on displacement magnitude. Accept the positional check only if every observed magnitude plus that allowance is within the limit. Treat a magnitude whose entire interval lies beyond the limit as a demonstrated exceedance. Send an overlap or missing required observation for review. These simple rules are part of this exercise.

```figure
type: svg
title: Review or exceedance on P08
alt: H5 displacement interval crosses the limit while H7 lies wholly beyond it.
caption: Dots show observed magnitudes. The bars extend by the teaching allowance of 0.020 mm on either side.
viewbox: 0 0 420 260
body:
<text class="txs" x="18.0" y="35.0">Displacement interval in mm</text>
<path class="lf dsh" d="M220.00 52.00L220.00 194.00"/>
<text class="txs" x="193.0" y="215.0">Limit 0.150</text>
<text class="txs" x="28.0" y="94.0">H5</text>
<path class="la" d="M156.40 90.00L242.40 90.00"/>
<path class="la" d="M156.40 84.00L156.40 96.00"/>
<path class="la" d="M242.40 84.00L242.40 96.00"/>
<circle class="bxa" cx="199.40" cy="90.00" r="4"/>
<text class="txs" x="28.0" y="154.0">H7</text>
<path class="la" d="M239.40 150.00L325.40 150.00"/>
<path class="la" d="M239.40 144.00L239.40 156.00"/>
<path class="la" d="M325.40 144.00L325.40 156.00"/>
<circle class="bxa" cx="282.40" cy="150.00" r="4"/>
```

## Assemble the evidence in a reproducible order

Identification comes first. Record the serial or teaching coupon code, drawing and revision, viewed face, physical references, measurement method, date and person responsible for the data. Preserve the original file or sheet. An unexplained copy of eight coordinate pairs cannot establish that the correct part was measured. If a reading was superseded, keep it identifiable alongside the reason and the replacement observation.

Next preserve transformed coordinates and station names. Show the nominal point, observed point and displacement for every station. The displacement magnitude is the square root of the sum of squares of the two coordinate differences. A tolerance on this magnitude is different from a rectangular pair of limits on X and Y. In the training example X and Y errors of 0.110 mm each combine to about 0.156 mm. Both components are below 0.150 mm while the radial magnitude already exceeds it.

Then record the decision rule, allowance and result for each station. Whole-plate release requires the drawing's other checks as well. Perhaps the hole diameters, seating face or pilot fit belong to another operation with a separate inspection record. Identify that record and its status explicitly. The worked exercises below concern the positional check only. Their evidence cannot approve features that nobody measured.

## Make exceptions easy to review

A sample with one missing coordinate pair contains seven observed stations and one unknown. Leave the eighth result blank with a reason. Entering zeros for the missing errors changes an absence of evidence into a perfect observation. If the measuring instrument exports zero-filled rows, introduce an explicit observed flag when importing, and compare the count and identifiers against the drawing before releasing the report.

A local exceedance merits a different response from an ambiguous alignment. Where the same station remains outside after an independent setup with the correct references, isolate the identified part for the responsible reviewer. Where all stations appear rotated and the ray record is missing, first recover or repeat the reference establishment. Changing the component on the strength of an undocumented coordinate frame can turn a good part into a defective one.

Transferring the disposition into an enterprise system introduces another risk. A single field named “passed” may conceal whether it refers to a calculator check, one feature or the whole item. Use a clear scope in the short text. “Pilot-referenced eight-station position check accepted on plate P08 under revision B” can be audited. “Bolt circle OK” leaves almost every important question open.

## Write a useful second-shift handover

Include one sentence on the largest observed displacement and its station. Follow it with the rule, the allowance and the resulting margin or overlap. If work remains, identify the necessary observation and the decision it will support. A colleague should be able to proceed without guessing whether to remeasure the pins, re-establish the pilot, verify the clocking mark or seek a disposition from the drawing owner.

Separate proposed cause from confirmed cause. For instance a uniform angular shift is consistent with an offset orientation setting, but the inspection data by themselves do not identify which setup introduced the shift. The handover might request a comparison of the fixture index mark against the controlled setup record. Reporting the fixture as faulty before that comparison narrows the investigation prematurely.

Finally, read the short conclusion next to the original drawing. Check that it names the same face, reference features and station order. Check that calculations used the approved revision and that no station was excluded for looking inconvenient. The record should remain understandable even if the spreadsheet software is replaced. A labelled PDF snapshot, the raw data and a documented calculation method support different parts of that future audit.

## Disposition ledger for plate P08

In this simulated exercise the approved frame has already been established and independently checked. The nominal coordinates come from the original station list. The following differences are measured minus nominal in millimetres. The last column applies the teaching decision rule with its 0.020 mm allowance and 0.150 mm limit. Calculate from full precision before rounding the displayed endpoints.
| Station | X difference | Y difference | Magnitude | Lower end | Upper end | Decision |
| --- | --- | --- | --- | --- | --- | --- |
| H1 | 0.025 | 0.015 | 0.029 | 0.009 | 0.049 | clear |
| H2 | 0.065 | -0.018 | 0.067 | 0.047 | 0.087 | clear |
| H3 | 0.088 | 0.061 | 0.107 | 0.087 | 0.127 | clear |
| H4 | -0.099 | 0.084 | 0.130 | 0.110 | 0.150 | clear |
| H5 | -0.111 | -0.086 | 0.140 | 0.120 | 0.160 | review |
| H6 | 0.025 | 0.037 | 0.045 | 0.025 | 0.065 | clear |
| H7 | 0.145 | 0.105 | 0.179 | 0.159 | 0.199 | exceeds |
| H8 | 0.013 | -0.022 | 0.026 | 0.006 | 0.046 | clear |

H5 has an observed magnitude below the limit while its upper end crosses it. The record therefore calls for review of that station. H7 has a lower end beyond the limit. A stronger measurement at H5 would help resolve H5, yet it could not by itself clear the plate because H7 remains outside. This is why the handover should identify both the worst station and every unresolved station.

Imagine that a later operator remeasures only H7 and obtains a lower value after finding debris under the seating face. The changed setup may invalidate the earlier frame for all eight stations. Do not merge a new H7 coordinate into an old seven-row record without assessing the consequence of the changed seating. A complete new setup with a fresh set of observations is easier to interpret. Preserve the earlier record as evidence of the seating problem.

If the independent repeat confirms the original pattern, the drawing owner may choose a disposition under the organisation's process. Keep any authorised concession distinct from a finding that the dimensions met their original specification. A decision allowing use for a particular training rig has a scope, identifier and approving owner of its own.

```figure
type: layers
title: Three outcomes under the case rule
caption: The interval applies to the measured displacement magnitude.
- Clear | Upper endpoint within 0.150 mm
- Review | Interval straddles the limit or evidence is incomplete
- Exceeds | Lower endpoint beyond 0.150 mm
```

```figure
type: layers
title: Separate the two open stations
caption: A change to one row cannot resolve a different outstanding condition.
- H5 | Review its interval overlap
- H7 | Escalate the demonstrated exceedance
- Plate P08 | Hold the positional release pending disposition
```

## Construct a disposition that survives an audit

Start with the narrowest accurate claim. In the P08 ledger the H7 interval is entirely beyond the teaching position limit. The appropriate entry identifies a confirmed exceedance for that station under the stated method and an open review at H5. A claim that the entire batch is faulty goes beyond an individual plate record. A claim that the entire plate has been scrapped goes beyond an inspection finding. The responsible disposition authority makes that separate decision with the required context.

Now draft the short note the next shift will actually read. Include the measured maximum magnitude and identify the reference setup. State where the unrounded coordinate file is held. Explain which observations should be repeated and why. For this teaching example a useful first sentence is “P08 remains on hold after the pilot-referenced position check, with H7 beyond the limit and H5 overlapping it.” Add the numeric H7 magnitude, allowance and limit on the next line. This puts the decision and the evidence together without requiring the recipient to reverse engineer the spreadsheet.

A correctly signed report can still be wrong if a prior revision has been attached to the wrong item. Use an identifier shared by the physical plate, the measurement file and the signed disposition. A filename containing today's date alone is inadequate when multiple plates passed over the bench that day. When a corrected file is issued, keep a clear revision relationship and record exactly which rows or frame changed. Avoid reusing an old approval signature on an updated calculation.

Before closing a corrective action, ask whether the new observation addresses the original failure mode. Replacing two plugs and then obtaining excellent adjacent spans does not verify that H7 now lies inside its positional limit relative to the pilot. A new table of coordinates with the pilot centre fitted to the pattern offers no evidence that the common location satisfies the drawing. Recheck the specific quantity under the approved frame and decision rule.

## Read three possible follow-up records

In the first follow-up the inspector finds an import sign reversal for all Y coordinates. The correct action is to preserve the raw observations, document the import error, correct the transformation and regenerate every dependent row. A favourable change at H7 is insufficient if the transformation affected all stations. Validate the repaired calculation on a known example and record the corrected revision before the responsible person reviews the new result.

In the second follow-up the team repeats the complete measurement from an independent setup and confirms H7 while resolving H5 inside its limit. Close the uncertainty review at H5 with a reference to the new data. Keep the H7 exception open. The history now distinguishes one early ambiguous station from a separate persistent exceedance. An aggregate dashboard count changing from two exceptions to one does not mean the remaining exception has become less important.

In the third follow-up an authorised engineering disposition permits the particular plate to be used on a named demonstration stand with a matching altered mating part. Record the changed assembly restriction, approval owner, part identities and any required checks. That permission has different meaning from confirmation that P08 met the original position requirement. Someone choosing a replacement plate months later needs to know that the pairing was controlled, otherwise the same problem may recur during maintenance.

## Check the record can be reconstructed

Hand the finished ledger to someone who has never seen the part. Ask that person to identify the physical station with the largest observed displacement, locate the nominal drawing target and recompute the result from the recorded X and Y values. Then ask a second question about scope. Could they tell whether the hole diameter had also been measured? A confident answer to the arithmetic question combined with uncertainty about the scope indicates that the numerical record is strong but the release statement needs revision.

Practical handover also includes time order. Mark whether the independent reference check occurred before or after the suspect measurement and whether the part was disturbed between them. A successful check yesterday can establish that the equipment once performed correctly. It cannot establish without further evidence that today's temporary setup was seated in the same way. A short observation of what was actually checked at the time is more valuable to a reviewer than a broad assurance that the bench generally works.

## Exercise and worked answer

A second plate has all eight stations measured. Seven displacements have upper endpoints at or below 0.110 mm. The last station shows X difference +0.090 mm and Y difference +0.100 mm. For this exercise the allowance stays at 0.020 mm and the maximum allowable magnitude is 0.150 mm. Calculate the result and write one sentence for the handover. Then suppose an improved complete measurement finds the same central displacement with a justified allowance of 0.010 mm. State exactly what can now be released.

The central magnitude is the square root of 0.090 squared plus 0.100 squared, about 0.13454 mm. With the original allowance its upper end is about 0.15454 mm. Its lower end remains below the limit. Under the training rule the eighth station goes to review and the positional check remains open. A suitable handover reads “Retain the plate for review of the eighth station because its upper displacement bound reaches 0.155 mm against the 0.150 mm limit.”

With the improved allowance the upper endpoint becomes about 0.14454 mm. Provided the other seven stations also clear the applicable rule in the valid complete record, the eight-station pilot-referenced position check can be accepted. The drawing's independent requirements for such features as hole diameter or pilot fit still need their own evidence before whole-part release. This final distinction is the purpose of the record. A useful decision says what someone can now do and preserves the observations that justify it.
