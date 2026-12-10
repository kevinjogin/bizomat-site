---
book: indexing-without-losing-a-division
chapterSlug: choose-the-circle
order: 3
title: "Choose an exact plate circle"
description: "Reduce the required fraction, test candidate hole circles and count forward spaces from a defined starting hole."
draft: false
---

The stores drawer contains a fifteen-hole circle and an eighteen-hole circle. A student chooses eighteen because it is closer to twenty-four. The choice happens to work, but the reason would fail for a twenty-hole circle that is closer still. Suitability comes from the required fractional crank motion.

This is an illustration. For the D24 the integer part of the movement is one complete crank turn. The remaining two thirds of a turn require a whole number of spaces. Multiply the circle count by two thirds. Fifteen gives ten spaces and eighteen gives twelve. Twenty gives thirteen and one third, which is not a physical detent. More holes do not automatically give an exact division.

## Name the first space

Number the positions on the eighteen-hole circle from zero to seventeen. Begin at zero. The first forward space is the interval from zero to one. After twelve spaces the destination is hole twelve. Counting the occupied starting hole aloud as “one” reaches hole eleven instead. That leaves one eighteenth of a crank turn unmade, equivalent to half a degree on the work.

For the next move start at twelve. Crossing the engraved number zero does not end a fractional move. Twelve more spaces end at six. The third move returns the pin to zero. The work has advanced forty-five degrees by then. This distinction is the reason to record the whole crank turn as well as the hole numbers. The same pair of hole numbers can describe movements that differ by an entire crank revolution.

```figure
type: svg
title: The crank plate and its fractional movement
caption: Numbering starts at zero. The plate circle and the work circle are different objects.
alt: Equally spaced points around a circular reference.
viewbox: 0 0 530 240
body:
<circle class="lf" cx="150.00" cy="123.00" r="76.00"/>
<circle class="bxa" cx="150.00" cy="123.00" r="3.00"/>
<circle class="bxa" cx="226.00" cy="123.00" r="4.00"/>
<circle class="bx" cx="221.42" cy="97.01" r="4.00"/>
<circle class="bx" cx="208.22" cy="74.15" r="4.00"/>
<circle class="bx" cx="188.00" cy="57.18" r="4.00"/>
<circle class="bx" cx="163.20" cy="48.15" r="4.00"/>
<circle class="bx" cx="136.80" cy="48.15" r="4.00"/>
<circle class="bx" cx="112.00" cy="57.18" r="4.00"/>
<circle class="bx" cx="91.78" cy="74.15" r="4.00"/>
<circle class="bx" cx="78.58" cy="97.01" r="4.00"/>
<circle class="bx" cx="74.00" cy="123.00" r="4.00"/>
<circle class="bx" cx="78.58" cy="148.99" r="4.00"/>
<circle class="bx" cx="91.78" cy="171.85" r="4.00"/>
<circle class="bxa" cx="112.00" cy="188.82" r="4.00"/>
<circle class="bx" cx="136.80" cy="197.85" r="4.00"/>
<circle class="bx" cx="163.20" cy="197.85" r="4.00"/>
<circle class="bx" cx="188.00" cy="188.82" r="4.00"/>
<circle class="bx" cx="208.22" cy="171.85" r="4.00"/>
<circle class="bx" cx="221.42" cy="148.99" r="4.00"/>
<text class="txs" x="235" y="127">0</text>
<text class="txs" x="285" y="74">Crank plate</text>
<text class="txs" x="285" y="105">18 equal spaces</text>
<text class="txs" x="285" y="145">12 spaces = 2/3 turn</text>
```

Select an exact hole circle and convert the required crank movement to whole turns and forward spaces. The [worked guide](/tools/simple-indexing/) explains the inputs. Use the [calculator](/tools/?tool=simple-indexing) and compare its output with the trial records.

```figure
type: layers
title: Select a circle
caption: Reduce the required fraction, test candidate hole circles and count forward spaces from a defined starting hole.
- Reduce | Two thirds is the fractional command
- Test | Circle count times two thirds must be integral
- Move | Add the whole turn to the forward spaces
```

## Prove that the selected circle can express the movement

Write the fractional crank movement as a reduced fraction. If its denominator is three, divide a candidate hole count into three equal groups of spaces. An eighteen-hole ring splits into three groups of six. Two thirds is two groups or twelve spaces. A twenty-hole ring cannot split into three whole groups. The problem is not the fineness of the graduations. It is the divisibility of the selected count by the reduced denominator.

An unreduced fraction can obscure a valid choice. A drawing calculation might show eight twelfths of a crank turn. Requiring a circle divisible by twelve would reject the fifteen-hole circle unnecessarily. Reduce eight twelfths to two thirds first. Fifteen then gives ten spaces exactly. The reduction also makes it easier to compare two cards that look different but command identical movement.

Write the whole part on a separate line. If the required command is an integer, the fractional movement is zero regardless of which circle is available. The pin returns to the same hole each time, but the integer movement must still be counted. Conversely, a fractional part close to one can require nearly a whole turn in addition to the stated whole part. A destination pin just behind the starting position does not by itself specify a small backward move.

## Use a paper circle to expose the counting convention

Number a paper ring in the same direction used on the exercise drawing. Place a pencil on hole zero and use a second pencil to mark each interval crossed. The first interval ends at one, the twelfth at twelve. Now begin at seventeen and count the same twelve forward spaces. The first ends at zero and the twelfth at eleven. Physical movement is unchanged when it crosses the printed zero. A procedure based on subtracting the two visible labels without modular conversion will fail at that crossing.

A sector setting or a drawn bracket can preserve the selected arc, but its labels still require a convention. Two endpoint holes separated by twelve intervals include thirteen positions if counted inclusively. Write the desired number of spaces on the sketch and demonstrate the sequence with a short three-space example. A reader can verify three intervals faster than twelve while testing exactly the same counting rule.

## Compare two exact choices

For the D24, ten spaces on fifteen and twelve spaces on eighteen express identical fractional movement. A one-space mistake has different angular consequences on the two circles. One space on fifteen is nine fifteenths of a work degree. One on eighteen is nine eighteenths. This difference describes the signature of a counting error. It does not establish that either plate is more accurate or easier to operate in the actual fixture.

The choice can therefore be made on practical grounds once exactness is established. Consider the availability and verified identity of the plate and whether the instruction can be followed without ambiguity. A traveller written for an eighteen-hole circle cannot silently change to fifteen at lunch. The movement must be translated, documented and independently checked against the work reference.

If no exact candidate from the available list exists, record that finding explicitly. Rounding to the nearest whole space is a different method with a signed angular consequence. It requires a comparison against the actual requirement. It can be satisfactory for a particular isolated trial and unacceptable for a repeating scale. The later approximation chapter develops that comparison with a fixed trial angle.

To check a selected instruction, calculate its work angle in reverse. Add the integer turns to the selected spaces divided by the circle count. Multiply by nine work degrees per crank turn. Compare the result with three hundred and sixty divided by the required number of divisions. Retain the signed difference if it is nonzero. This closing calculation makes a mistaken whole-turn count visible even where the fractional destination has been worked out perfectly.


## Trial A · Compare available circles

The class must make 24 equal divisions using the forty to one head. Available trial circles are listed below. Reduce the required fraction before inspecting the plate. Find every exact circle and use one of those circles to write a shop instruction giving whole crank turns and forward spaces. The nearest-space column illustrates errors on other circles. A tie uses the even integer here only to make this comparison reproducible.

| Holes | Theoretical spaces | Nearest spaces | Work error degrees | Classification |
| --- | --- | --- | --- | --- |
| 15 | 10 | 10 | 0.00000 | Exact setting |
| 16 | 32/3 | 11 | 0.18750 | Approximate setting only |
| 18 | 12 | 12 | 0.00000 | Exact setting |
| 20 | 40/3 | 13 | -0.15000 | Approximate setting only |
| 21 | 14 | 14 | 0.00000 | Exact setting |
| 24 | 16 | 16 | 0.00000 | Exact setting |
| 27 | 18 | 18 | 0.00000 | Exact setting |
| 30 | 20 | 20 | 0.00000 | Exact setting |
| 36 | 24 | 24 | 0.00000 | Exact setting |


### Interpretation

The required motion is 5/3 turns, with whole part 1 and fractional part 2/3. Exact circles are 15, 18, 21, 24, 27, 30, 36. An exact circle must contain a multiple of 3 holes because the numerator and denominator are already relatively prime. Count intervals after the starting hole. A space count without the whole crank movement would give the right pin destination and the wrong position on the work whenever the integer part is nonzero.

## Trial B · Compare available circles

The class must make 32 equal divisions using the forty to one head. Available trial circles are listed below. Reduce the required fraction before inspecting the plate. Find every exact circle and use one of those circles to write a shop instruction giving whole crank turns and forward spaces. The nearest-space column illustrates errors on other circles. A tie uses the even integer here only to make this comparison reproducible.

| Holes | Theoretical spaces | Nearest spaces | Work error degrees | Classification |
| --- | --- | --- | --- | --- |
| 15 | 15/4 | 4 | 0.15000 | Approximate setting only |
| 16 | 4 | 4 | 0.00000 | Exact setting |
| 18 | 9/2 | 4 | -0.25000 | Approximate setting only |
| 20 | 5 | 5 | 0.00000 | Exact setting |
| 21 | 21/4 | 5 | -0.10714 | Approximate setting only |
| 24 | 6 | 6 | 0.00000 | Exact setting |
| 27 | 27/4 | 7 | 0.08333 | Approximate setting only |
| 30 | 15/2 | 8 | 0.15000 | Approximate setting only |
| 36 | 9 | 9 | 0.00000 | Exact setting |


### Interpretation

The required motion is 5/4 turns, with whole part 1 and fractional part 1/4. Exact circles are 16, 20, 24, 36. An exact circle must contain a multiple of 4 holes because the numerator and denominator are already relatively prime. Count intervals after the starting hole. A space count without the whole crank movement would give the right pin destination and the wrong position on the work whenever the integer part is nonzero.

## Trial C · Compare available circles

The class must make 30 equal divisions using the forty to one head. Available trial circles are listed below. Reduce the required fraction before inspecting the plate. Find every exact circle and use one of those circles to write a shop instruction giving whole crank turns and forward spaces. The nearest-space column illustrates errors on other circles. A tie uses the even integer here only to make this comparison reproducible.

| Holes | Theoretical spaces | Nearest spaces | Work error degrees | Classification |
| --- | --- | --- | --- | --- |
| 15 | 5 | 5 | 0.00000 | Exact setting |
| 16 | 16/3 | 5 | -0.18750 | Approximate setting only |
| 18 | 6 | 6 | 0.00000 | Exact setting |
| 20 | 20/3 | 7 | 0.15000 | Approximate setting only |
| 21 | 7 | 7 | 0.00000 | Exact setting |
| 24 | 8 | 8 | 0.00000 | Exact setting |
| 27 | 9 | 9 | 0.00000 | Exact setting |
| 30 | 10 | 10 | 0.00000 | Exact setting |
| 36 | 12 | 12 | 0.00000 | Exact setting |


### Interpretation

The required motion is 4/3 turns, with whole part 1 and fractional part 1/3. Exact circles are 15, 18, 21, 24, 27, 30, 36. An exact circle must contain a multiple of 3 holes because the numerator and denominator are already relatively prime. Count intervals after the starting hole. A space count without the whole crank movement would give the right pin destination and the wrong position on the work whenever the integer part is nonzero.

## Exercise · Compare available circles

The class must make 36 equal divisions using the forty to one head. Available trial circles are listed below. Reduce the required fraction before inspecting the plate. Find every exact circle and use one of those circles to write a shop instruction giving whole crank turns and forward spaces. The nearest-space column illustrates errors on other circles. A tie uses the even integer here only to make this comparison reproducible.

| Holes | Theoretical spaces | Nearest spaces | Work error degrees | Classification |
| --- | --- | --- | --- | --- |
| 15 | 5/3 | 2 | 0.20000 | Approximate setting only |
| 16 | 16/9 | 2 | 0.12500 | Approximate setting only |
| 18 | 2 | 2 | 0.00000 | Exact setting |
| 20 | 20/9 | 2 | -0.10000 | Approximate setting only |
| 21 | 7/3 | 2 | -0.14286 | Approximate setting only |
| 24 | 8/3 | 3 | 0.12500 | Approximate setting only |
| 27 | 3 | 3 | 0.00000 | Exact setting |
| 30 | 10/3 | 3 | -0.10000 | Approximate setting only |
| 36 | 4 | 4 | 0.00000 | Exact setting |


### Worked answer

The required motion is 10/9 turns, with whole part 1 and fractional part 1/9. Exact circles are 18, 27, 36. An exact circle must contain a multiple of 9 holes because the numerator and denominator are already relatively prime. Count intervals after the starting hole. A space count without the whole crank movement would give the right pin destination and the wrong position on the work whenever the integer part is nonzero.
