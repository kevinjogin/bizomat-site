---
book: inspecting-a-dovetail-slide
chapterSlug: measure-the-slide
order: 4
title: "Measure the external slide"
description: "Recover the narrow male root width from an outside reading and investigate conflicting results from two rod sizes."
draft: false
---

On the external slide the first span is 38.196 mm, well above the thirty millimetres written on the drawing. The inspector has measured over two 3 mm rods. Most of the apparent excess is expected. Removing metal on the strength of that raw comparison would spoil a perfectly plausible part.

This is an illustration. The nominal Linden male root is 30.000 mm wide. With sixty-degree flanks, three millimetre rods and the specified contact model, its outside span is 38.196152 mm. Five millimetre rods give 43.660254 mm. Subtract the allowance for each set. Both measurements recover the same root width in the ideal section.

## Keep the instrument reading intact

Write the observed span in a dedicated field and identify its section and set. Derive the width in a second field. This makes it possible to recalculate the result if a certificate value changes or if a later profile observation challenges the assumed angle. Replacing the span with a corrected width in the only available column destroys the distinction between observation and interpretation.

The inverse coefficient on measured span is one. A ten micrometre increase in outside span at fixed angle and rod diameter raises inferred root width by ten micrometres. Increasing the assumed rod diameter with span held fixed has the opposite effect because a larger allowance is subtracted. Mark the sign of both changes before assessing an unexpected result. A numerical difference may follow the set rather than the steel.

## Two estimates at one station

If two verified rod sizes give the same reconstructed width at all stations, one common angle and width model fits those readings. If they agree at the ends but disagree in the middle, check the local flank and contact first. A single fixed width offset affects the two outside spans equally. An angular change changes their difference. A local false contact can imitate an angular change on just one set.

Suppose someone tries to improve agreement by choosing a different width for every rod set. That gives a fit to the numbers but no common physical root for the section. A better diagnostic step is to retain the fixed drawing angle, report both apparent widths and identify the independent observation needed to test the competing models. A third rod size, optical flank observation or a re-established seating face may provide that evidence.

Along the length, rods of finite contact length may bridge a narrow feature. The station curves in the workbook are ideal local-section simulations. For real work record rod length, orientation and effective footprint under the approved procedure. A point drawn on a chart need not mean the actual instrument observed only that point. This distinction matters most when a narrow band appears just where the assembly starts to bind.

Review the preceding method in [Select rods that reach the flanks](/reados/publications/inspecting-a-dovetail-slide/select-the-rods/).

```figure
type: layers
title: Reduce an outside span
caption: Recover the narrow male root width from an outside reading and investigate conflicting results from two rod sizes.
- Observe | Measure over the far sides of the rods
- Calculate | Use actual diameter and the flank angle
- Recover | Subtract the pair allowance to obtain root width
```

```figure
type: svg
title: A local wide section
caption: Root width mm against position mm in the a local wide section worksheet. Lines connect simulated observations.
alt: The plotted values range from 30.00000 to 30.05000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Root width mm</text>
<text class="txs" x="12" y="73">30.0560</text>
<text class="txs" x="12" y="178">29.9940</text>
<text class="txs" x="82" y="193">0.00</text>
<text class="txs" x="419" y="193">70.00</text>
<text class="txs" x="172" y="220">Position mm</text>
<path class="la" d="M90.00 164.55 L115.00 164.55 L140.00 164.55 L165.00 164.55 L190.00 164.55 L215.00 135.51 L240.00 106.49 L265.00 77.45 L290.00 106.49 L315.00 135.51 L340.00 164.55 L365.00 164.55 L390.00 164.55 L415.00 164.55 L440.00 164.55"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="115.00" cy="164.55" r="3"/>
<circle class="bxa" cx="140.00" cy="164.55" r="3"/>
<circle class="bxa" cx="165.00" cy="164.55" r="3"/>
<circle class="bxa" cx="190.00" cy="164.55" r="3"/>
<circle class="bxa" cx="215.00" cy="135.51" r="3"/>
<circle class="bxa" cx="240.00" cy="106.49" r="3"/>
<circle class="bxa" cx="265.00" cy="77.45" r="3"/>
<circle class="bxa" cx="290.00" cy="106.49" r="3"/>
<circle class="bxa" cx="315.00" cy="135.51" r="3"/>
<circle class="bxa" cx="340.00" cy="164.55" r="3"/>
<circle class="bxa" cx="365.00" cy="164.55" r="3"/>
<circle class="bxa" cx="390.00" cy="164.55" r="3"/>
<circle class="bxa" cx="415.00" cy="164.55" r="3"/>
<circle class="bxa" cx="440.00" cy="164.55" r="3"/>
```

## Inspect a constant shift before subtracting it

If every outside reading is high by 0.020 mm on both rod sets, a common reference-width departure fits the evidence. A common positive instrument zero error would also raise both readings by 0.020 mm. The agreement of the two reconstructed widths cannot separate these alternatives. A check against an independent length reference under matching conditions adds information that a third printout of the same calculations cannot supply.

A change in actual rod diameter has a different sensitivity. At nominal angle a 0.010 mm diameter difference changes the outside span by about 0.02732 mm at fixed slide width. If the observed step follows a change of rod set, compare the identified actual diameters before interpreting the difference as an axial width step in the metal.


## Record A · An outside traverse

Two matched pairs of rods, 3 mm and 5 mm, were used at the same fifteen sections of the slide. Both rod contacts are assumed to lie on uninterrupted straight flank in the teaching model. Subtract each pair’s nominal sixty-degree allowance from its observed outside span. Inspect the difference between reconstructed root widths. A larger outside span on the larger rods is expected even if there is no change whatever in the metal.

| Position mm | Span over 3 mm rods | Span over 5 mm rods | Root from small rods mm | Root from large rods mm | Difference mm | Reading interpretation |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 5 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 10 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 15 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 20 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 25 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 30 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 35 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 40 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 45 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 50 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 55 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 60 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 65 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 70 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |


### Interpretation

At 35 mm the small rods give 30.00000 mm and the large rods give 30.00000 mm for the reconstructed root width. Both estimates agree with the drawing along the traverse. The result supports the stated symmetric model at the sampled sections. A common error in reference-face contact could still affect both reductions.

## Record B · A uniform width offset

The replacement stock has a new batch identifier. At each plane compare the apparent root obtained from 3 mm rods with that from 5 mm rods. Estimate a single width adjustment that would bring the apparent roots back to drawing nominal on paper. What alternative instrument explanation would fit the same data?

| Position mm | Span over 3 mm rods | Span over 5 mm rods | Root from small rods mm | Root from large rods mm | Difference mm | Reading interpretation |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 38.216152 | 43.680254 | 30.02000 | 30.02000 | 0.00000 | Sizes agree in model |
| 5 | 38.216152 | 43.680254 | 30.02000 | 30.02000 | 0.00000 | Sizes agree in model |
| 10 | 38.216152 | 43.680254 | 30.02000 | 30.02000 | 0.00000 | Sizes agree in model |
| 15 | 38.216152 | 43.680254 | 30.02000 | 30.02000 | 0.00000 | Sizes agree in model |
| 20 | 38.216152 | 43.680254 | 30.02000 | 30.02000 | 0.00000 | Sizes agree in model |
| 25 | 38.216152 | 43.680254 | 30.02000 | 30.02000 | 0.00000 | Sizes agree in model |
| 30 | 38.216152 | 43.680254 | 30.02000 | 30.02000 | 0.00000 | Sizes agree in model |
| 35 | 38.216152 | 43.680254 | 30.02000 | 30.02000 | 0.00000 | Sizes agree in model |
| 40 | 38.216152 | 43.680254 | 30.02000 | 30.02000 | 0.00000 | Sizes agree in model |
| 45 | 38.216152 | 43.680254 | 30.02000 | 30.02000 | 0.00000 | Sizes agree in model |
| 50 | 38.216152 | 43.680254 | 30.02000 | 30.02000 | 0.00000 | Sizes agree in model |
| 55 | 38.216152 | 43.680254 | 30.02000 | 30.02000 | 0.00000 | Sizes agree in model |
| 60 | 38.216152 | 43.680254 | 30.02000 | 30.02000 | 0.00000 | Sizes agree in model |
| 65 | 38.216152 | 43.680254 | 30.02000 | 30.02000 | 0.00000 | Sizes agree in model |
| 70 | 38.216152 | 43.680254 | 30.02000 | 30.02000 | 0.00000 | Sizes agree in model |


### Interpretation

At 35 mm the small rods give 30.02000 mm and the large rods give 30.02000 mm for the reconstructed root width. Both estimates show the same positive width offset. Changing the assumed width explains the data without changing the rod multiplier. Check the drawing width and assembly datum before translating this into any repair instruction.

## Record C · A local wide section

Look for a local feature that survives the change of rod size. Locate its peak, bracket it with the closest nominal stations on either side and compare the two reductions there. Would changing the rod multiplier everywhere be a defensible way to eliminate the observed pattern?

| Position mm | Span over 3 mm rods | Span over 5 mm rods | Root from small rods mm | Root from large rods mm | Difference mm | Reading interpretation |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 5 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 10 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 15 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 20 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 25 | 38.212819 | 43.676921 | 30.01667 | 30.01667 | 0.00000 | Sizes agree in model |
| 30 | 38.229486 | 43.693587 | 30.03333 | 30.03333 | 0.00000 | Sizes agree in model |
| 35 | 38.246152 | 43.710254 | 30.05000 | 30.05000 | 0.00000 | Sizes agree in model |
| 40 | 38.229486 | 43.693587 | 30.03333 | 30.03333 | 0.00000 | Sizes agree in model |
| 45 | 38.212819 | 43.676921 | 30.01667 | 30.01667 | 0.00000 | Sizes agree in model |
| 50 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 55 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 60 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 65 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 70 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |


### Interpretation

At 35 mm the small rods give 30.05000 mm and the large rods give 30.05000 mm for the reconstructed root width. The two reductions agree while the inferred width rises locally. Take extra observations on either side of the peak and retain the axial references. A local width departure fits this record better than one constant width correction.

## Exercise · A change in flank angle

A colleague proposes that only the root width changed. Use the span difference between the two rod sizes to test this claim. Identify the stretch where the sixty-degree reduction gives conflicting widths. Specify one observation independent of the two reported spans that could help distinguish angle change from a seating fault.

| Position mm | Span over 3 mm rods | Span over 5 mm rods | Root from small rods mm | Root from large rods mm | Difference mm | Reading interpretation |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 5 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 10 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 15 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 20 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 25 | 38.238295 | 43.730492 | 30.04214 | 30.07024 | 0.02810 | Compare angle and contact |
| 30 | 38.238295 | 43.730492 | 30.04214 | 30.07024 | 0.02810 | Compare angle and contact |
| 35 | 38.238295 | 43.730492 | 30.04214 | 30.07024 | 0.02810 | Compare angle and contact |
| 40 | 38.238295 | 43.730492 | 30.04214 | 30.07024 | 0.02810 | Compare angle and contact |
| 45 | 38.238295 | 43.730492 | 30.04214 | 30.07024 | 0.02810 | Compare angle and contact |
| 50 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 55 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 60 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 65 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |
| 70 | 38.196152 | 43.660254 | 30.00000 | 30.00000 | 0.00000 | Sizes agree in model |


### Worked answer

At 35 mm the small rods give 30.04214 mm and the large rods give 30.07024 mm for the reconstructed root width. Rod-dependent root estimates occur only in the central band. Under the symmetric straight-flank model this points towards a local change in angle. A false contact on either rod could produce a similar pattern. Retain this alternative until independently tested.
