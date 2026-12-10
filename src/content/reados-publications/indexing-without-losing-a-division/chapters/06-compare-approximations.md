---
book: indexing-without-losing-a-division
chapterSlug: compare-approximations
order: 6
title: "Compare approximate settings"
description: "Compare candidate crank settings at the workpiece and quantify the cost of reusing an approximate angle over repeated moves."
draft: false
---

A trial plate needs one isolated mark seven degrees and twenty minutes from a reference. Someone suggests reusing the setting to make a long row of marks. Before accepting that proposal, calculate what one approximate move does and what repeated approximations do. A small signed error can accumulate even on an ideal head.

This is an illustration. Seven degrees and twenty minutes is seven and one third degrees. Dividing by nine work degrees per crank turn gives twenty-two twenty-sevenths of a crank turn. A twenty-seven-hole circle, if available and verified, gives an exact nominal movement of twenty-two spaces. On an eighteen-hole circle the theoretical movement is fourteen and two thirds spaces. The nearest detent is fifteen.

## Keep the comparison on the work side

Fifteen spaces on eighteen give seven and a half work degrees. Subtracting the target leaves one sixth of a degree per move. After nine repeated moves the excess is one and a half degrees. On a radius of sixty millimetres that cumulative angle corresponds to about 1.571 mm of arc, using radians in the product of radius and angle. Arc distance and straight-line chord distance are distinct.

An approximate choice needs an actual acceptance criterion. The class might permit a quarter of a degree for a single temporary pointer. That local rule cannot authorise a repeating scale with a tighter absolute location requirement. Document the intended number of moves, the available circles and the signed result before deciding whether the approximation belongs on the method sheet.

```figure
type: svg
title: A fixed error can accumulate
caption: An isolated offset and repeated increments have different consequences. Schematic scale.
alt: A rising straight trace crosses a horizontal error limit.
viewbox: 0 0 530 240
body:
<path class="lf" d="M69.00 190.00L467.00 190.00"/>
<path class="lf" d="M69.00 190.00L69.00 39.00"/>
<path class="lf dsh" d="M69.00 95.00L467.00 95.00"/>
<path class="la" d="M69.00 190.00L449.00 63.00"/>
<text class="txs" x="320" y="86">Error limit</text>
<text class="txs" x="214" y="218">Repeated steps</text>
```

Compare the desired angular increment with available plate settings and calculate the resulting work angle. The [worked guide](/tools/angular-indexing/) explains the inputs. Use the [calculator](/tools/?tool=angular-indexing) and compare its output with the trial records.

```figure
type: layers
title: Assess the restricted circle
caption: Compare candidate crank settings at the workpiece and quantify the cost of reusing an approximate angle over repeated moves.
- Target | Keep degrees and minutes distinct
- Detent | Convert actual spaces back to work degrees
- Repetition | Multiply the signed error by the number of moves
```

## Compare fractions before comparing decimals

Seven degrees and twenty minutes contains twenty sixtieths of a degree. Entering 7.20 degrees instead gives seven degrees and twelve minutes. That eight-minute difference appears before any dividing plate is considered. Write the target both as a fraction of a degree and in the original drawing notation. Reconstruct the minutes by multiplying the fractional degree by sixty as an independent check.

Use the head conversion next. A desired work angle divided by nine work degrees per crank revolution gives crank turns. Multiply the fractional part by the available circle count to obtain the theoretical number of spaces. When that number lies between two detents, calculate the work angle produced by each neighbour. The two choices have opposite signed errors unless one is exact. Keep the sign because repeated increments can accumulate or compensate in different ways.

On the eighteen-hole circle for the first trial, fourteen spaces correspond to seven degrees and fifteen spaces to seven and a half. Against a target of seven and one third, the former is short by a third of a degree and the latter long by a sixth. Choosing the smaller magnitude makes sense for one isolated nominal target under a symmetric limit. If the design imposes a one-sided functional limit, a nearest setting by absolute difference may not be admissible.

## Compare an isolated angle with a pattern

A single setting may locate a temporary pointer relative to an independently recovered zero. Repeating the same setting from the previous station creates a pattern whose errors depend on the full sequence. In the first operation the one-step error controls. In the second operation the cumulative station departure can govern long before an individual gap becomes unacceptable.

It is possible on paper to alternate different detent counts so that the long-run total approaches a desired angle. That observation does not prove the resulting pattern has identical gaps. A sequence of two long moves and one short move can return to the intended third station while leaving the first two intermediate marks displaced. The previous chapter shows exactly how a satisfactory aggregate can hide unacceptable local positions. Specify both characteristics before proposing a mixed sequence.

In the special case of the twenty-seven-hole circle the target of twenty-two twenty-sevenths of a crank turn is exact. Repetition introduces no arithmetic accumulation on the ideal model. A real plate, head and work mounting can still contribute positional error. Zero theoretical discrepancy is a property of the representation. Inspecting the marks remains a separate test of execution and equipment.

## Convert angular discrepancy to the quantity the reader sees

At a fixed radius the same angular departure corresponds to a larger arc length on a larger dial. An inspection note that quotes only millimetres at the edge should identify that radius and state whether the distance is an arc, a chord or a tangential projection. Those quantities are close for small angles but are derived differently. The classroom tables use arc length because the radius and angular displacement determine it exactly in the circular model.

For an accumulated departure of one and a half degrees, divide by one hundred and eighty and multiply by pi to express the angle in radians. Multiplying by a radius of sixty millimetres gives about 1.571 mm. Multiplying sixty directly by one and a half would give ninety with no valid interpretation as the required arc distance. A useful magnitude check is to compare the result with the full circumference. One and a half degrees is one two-hundred-and-fortieth of a complete turn, so the arc must be that fraction of the circumference.

Before accepting any trial, state how many positions are required, which one controls and whether the allowed discrepancy applies to each gap or to the position relative to the start. If the scope changes from a single mark to twelve marks, recalculate the relevant comparison. An approval that states its scope makes that change visible at the point when someone wants to reuse the setting.

The linked angular indexing calculator searches a selected set of standard plate circles. It may return a different circle from the single one fitted in a trial below. Record the circle it actually selected. An exact solution elsewhere in the set answers the planning question, while the restricted-circle calculation answers the question about this particular setup.


## Trial A · Assess a trial increment

The target between two temporary reference marks is 22/3 work degrees. Only the 18-hole circle is fitted in this trial. Select the nearest whole number of spaces, then calculate the signed discrepancy after several repetitions and its arc equivalent at a sixty millimetre radius. A tie between adjacent detents is resolved downwards for this trial. Apply a trial limit of 0.250 degrees to the final absolute position.

| Moves | Target degrees | Achieved degrees | Accumulated error degrees | Arc excess mm |
| --- | --- | --- | --- | --- |
| 1 | 7.333 | 7.500 | 0.167 | 0.175 |
| 2 | 14.667 | 15.000 | 0.333 | 0.349 |
| 3 | 22.000 | 22.500 | 0.500 | 0.524 |
| 4 | 29.333 | 30.000 | 0.667 | 0.698 |
| 5 | 36.667 | 37.500 | 0.833 | 0.873 |
| 6 | 44.000 | 45.000 | 1.000 | 1.047 |
| 8 | 58.667 | 60.000 | 1.333 | 1.396 |
| 9 | 66.000 | 67.500 | 1.500 | 1.571 |
| 12 | 88.000 | 90.000 | 2.000 | 2.094 |


### Interpretation

The trial command uses 15 spaces and produces 15/2 work degrees. Each use adds +0.166667 degrees to accumulated departure. After twelve moves the limit comparison is outside. The arc calculation uses the signed angle in radians. If an independent fixture re-establishes the datum before each isolated mark the repeated-move accumulation model no longer describes that operation. State how the work is actually referenced before assigning this result to an inspection.

## Trial B · Assess a trial increment

The target between two temporary reference marks is 22/3 work degrees. Only the 27-hole circle is fitted in this trial. Select the nearest whole number of spaces, then calculate the signed discrepancy after several repetitions and its arc equivalent at a sixty millimetre radius. A tie between adjacent detents is resolved downwards for this trial. Apply a trial limit of 0.250 degrees to the final absolute position.

| Moves | Target degrees | Achieved degrees | Accumulated error degrees | Arc excess mm |
| --- | --- | --- | --- | --- |
| 1 | 7.333 | 7.333 | 0.000 | 0.000 |
| 2 | 14.667 | 14.667 | 0.000 | 0.000 |
| 3 | 22.000 | 22.000 | 0.000 | 0.000 |
| 4 | 29.333 | 29.333 | 0.000 | 0.000 |
| 5 | 36.667 | 36.667 | 0.000 | 0.000 |
| 6 | 44.000 | 44.000 | 0.000 | 0.000 |
| 8 | 58.667 | 58.667 | 0.000 | 0.000 |
| 9 | 66.000 | 66.000 | 0.000 | 0.000 |
| 12 | 88.000 | 88.000 | 0.000 | 0.000 |


### Interpretation

The trial command uses 22 spaces and produces 22/3 work degrees. Each use adds +0.000000 degrees to accumulated departure. After twelve moves the limit comparison is clear. The arc calculation uses the signed angle in radians. If an independent fixture re-establishes the datum before each isolated mark the repeated-move accumulation model no longer describes that operation. State how the work is actually referenced before assigning this result to an inspection.

## Trial C · Assess a trial increment

The target between two temporary reference marks is 25/4 work degrees. Only the 18-hole circle is fitted in this trial. Select the nearest whole number of spaces, then calculate the signed discrepancy after several repetitions and its arc equivalent at a sixty millimetre radius. A tie between adjacent detents is resolved downwards for this trial. Apply a trial limit of 0.250 degrees to the final absolute position.

| Moves | Target degrees | Achieved degrees | Accumulated error degrees | Arc excess mm |
| --- | --- | --- | --- | --- |
| 1 | 6.250 | 6.000 | -0.250 | -0.262 |
| 2 | 12.500 | 12.000 | -0.500 | -0.524 |
| 3 | 18.750 | 18.000 | -0.750 | -0.785 |
| 4 | 25.000 | 24.000 | -1.000 | -1.047 |
| 5 | 31.250 | 30.000 | -1.250 | -1.309 |
| 6 | 37.500 | 36.000 | -1.500 | -1.571 |
| 8 | 50.000 | 48.000 | -2.000 | -2.094 |
| 9 | 56.250 | 54.000 | -2.250 | -2.356 |
| 12 | 75.000 | 72.000 | -3.000 | -3.142 |


### Interpretation

The trial command uses 12 spaces and produces 6 work degrees. Each use adds -0.250000 degrees to accumulated departure. After twelve moves the limit comparison is outside. The arc calculation uses the signed angle in radians. If an independent fixture re-establishes the datum before each isolated mark the repeated-move accumulation model no longer describes that operation. State how the work is actually referenced before assigning this result to an inspection.

## Exercise · Assess a trial increment

The target between two temporary reference marks is 17/2 work degrees. Only the 15-hole circle is fitted in this trial. Select the nearest whole number of spaces, then calculate the signed discrepancy after several repetitions and its arc equivalent at a sixty millimetre radius. A tie between adjacent detents is resolved downwards for this trial. Apply a trial limit of 0.250 degrees to the final absolute position.

| Moves | Target degrees | Achieved degrees | Accumulated error degrees | Arc excess mm |
| --- | --- | --- | --- | --- |
| 1 | 8.500 | 8.400 | -0.100 | -0.105 |
| 2 | 17.000 | 16.800 | -0.200 | -0.209 |
| 3 | 25.500 | 25.200 | -0.300 | -0.314 |
| 4 | 34.000 | 33.600 | -0.400 | -0.419 |
| 5 | 42.500 | 42.000 | -0.500 | -0.524 |
| 6 | 51.000 | 50.400 | -0.600 | -0.628 |
| 8 | 68.000 | 67.200 | -0.800 | -0.838 |
| 9 | 76.500 | 75.600 | -0.900 | -0.942 |
| 12 | 102.000 | 100.800 | -1.200 | -1.257 |


### Worked answer

The trial command uses 14 spaces and produces 42/5 work degrees. Each use adds -0.100000 degrees to accumulated departure. After twelve moves the limit comparison is outside. The arc calculation uses the signed angle in radians. If an independent fixture re-establishes the datum before each isolated mark the repeated-move accumulation model no longer describes that operation. State how the work is actually referenced before assigning this result to an inspection.
