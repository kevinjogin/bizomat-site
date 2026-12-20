---
book: failure-mode-and-effects-analysis-by-the-numbers
chapterSlug: scope-and-functions
order: 1
title: "Scope, team and functions"
description: "Decide between a design and a process FMEA, set a boundary the team can finish, and list the functions or process steps that the analysis will examine."
draft: false
---

Lena is the quality lead at a business that builds box trailers. A customer returned a trailer with a cracked weld where the drawbar meets the chassis. Nobody was hurt, but the owner wants to know what else could go wrong in that part of the build. Lena proposes a failure mode and effects analysis of the drawbar cell.

This is an illustration. The business, its process and every rating in this book are invented.

## Design or process

There are two common kinds of FMEA.

A **design FMEA** asks how the product could fail to do its job because of how it was designed: a drawbar section too light for the load, a coupling rated below the trailer's mass. Its causes are design decisions.

A **process FMEA** asks how the manufacturing or assembly process could produce a product that does not match the design: a weld with poor penetration, the wrong coupling fitted. Its causes are process conditions.

Lena's problem is a process problem: the design called for a full-penetration weld and the cell did not deliver it. She chooses a process FMEA, and notes that the engineering manager should review the drawbar design separately.

## Setting the boundary

An FMEA that tries to cover a whole factory never finishes. Lena draws the boundary around the drawbar cell: from receipt of cut steel sections to the completed drawbar leaving for the paint line, plus the coupling, wiring and fastening steps done in the same cell. Upstream cutting and downstream painting are outside, except where a cell step affects them.

She writes the boundary at the top of the worksheet, with the drawing numbers and revisions in force. An FMEA tied to a drawing revision stays valid until that revision changes.

## The team

The analysis needs people who know the work, not only people who know the method. Lena's team is:

- the cell's lead welder;
- an assembler from the coupling and wiring station;
- the production supervisor;
- the engineering manager, for design intent;
- a service technician who sees trailers that come back;
- Lena, as facilitator and keeper of the worksheet.

Six is enough. More voices slow the work; fewer miss failure modes. The service technician matters most: she knows how trailers actually fail in customers' hands.

## Listing the process steps and their purpose

A process FMEA starts with the process steps and what each must achieve. Lena's team writes:

| Step | What it must achieve |
| --- | --- |
| 1. Fit up drawbar to chassis rail | Correct position and gap for welding |
| 2. Weld drawbar joints | Full penetration welds to the drawing |
| 3. Fit tow coupling | Coupling of the specified rating, bolted to torque |
| 4. Fit wiring loom | Loom clipped clear of moving parts and sharp edges |
| 5. Fit mudguards | Guards secure at the specified bolt torque |
| 6. Touch-up and prime at coupling | Protective film thickness at the coupling area |

Each "what it must achieve" is the requirement a failure mode will be written against. Vague requirements produce vague failure modes. "Good weld" cannot be tested; "full penetration welds to the drawing" can.

```figure
type: steps
title: From scope to worksheet
caption: This is an illustration. The order the team follows before rating anything.
- Boundary | Drawbar cell, from cut sections to drawbar leaving for paint, drawing revisions recorded
- Team | Welder, assembler, supervisor, engineer, service technician, facilitator
- Steps and requirements | Six process steps, each with a testable requirement
- Failure modes | Ways each requirement could be missed, written in Chapter 2
```

## How this applies to a small Australian business

A small manufacturer does not need special software. A shared spreadsheet with columns for step, requirement, failure mode, effect, cause, current controls, the three ratings and actions is enough. What matters is that the people who do the work are in the room, that the worksheet names the drawing revisions, and that someone owns each action. Where a product is subject to safety regulation, such as trailers under vehicle standards, the FMEA supports but does not replace the compliance work the regulator requires.

## Common mistakes

- Choosing a boundary so large that the team loses heart before the first rating.
- Running the analysis with managers only, so that the failure modes are the ones managers imagine rather than the ones that happen.
- Writing requirements that cannot be tested.
- Mixing design and process causes in one worksheet without saying which is which.

## Bringing it together

Lena has a boundary, a team and six process steps with testable requirements. Chapter 2 turns each requirement into failure modes, effects and causes.

---

*Source: KEVOS notes on FMEA practice, drawing on IEC 60812:2018. This chapter is general information.*
