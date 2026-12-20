---
book: failure-mode-and-effects-analysis-by-the-numbers
chapterSlug: actions-and-re-rating
order: 5
title: "Actions, re-rating and keeping the FMEA alive"
description: "Choose actions that remove causes rather than add inspection, prove them before re-rating, and keep the analysis current as the product and process change."
draft: false
---

An FMEA earns its keep only when its actions change the product or the process. Lena's worksheet now has four modes needing action. This chapter covers choosing actions, proving them, re-rating honestly and keeping the worksheet in use. It ends with practice problems.

This is an illustration, completing the fictional trailer drawbar FMEA.

## Prefer prevention to detection

There are three ways to lower risk, in order of strength:

1. **Change the design** so the failure mode cannot happen or its effect is less severe. This is the only way to lower severity.
2. **Change the process** so the cause is less likely: error-proofing, better fixtures, controlled settings. This lowers occurrence.
3. **Add or improve detection** so the failure is caught before it leaves. This lowers detection but leaves the cause in place, and every caught defect still costs rework.

Inspection is tempting because it is quick to add. It is also the weakest control: people miss things, and a defect found at the end still cost the work that went into it.

## Lena's actions

| No. | Action | Owner | Expected change |
| --- | --- | --- | --- |
| 2 | Store couplings in bins labelled by rating, remove the look-alike from the station, and scan the coupling label against the build sheet | Production supervisor | O 2 to 1, D 3 to 2 |
| 3 | Prime the coupling area before the coupling is fitted, and record a film thickness reading on every trailer | Paint lead | O 7 to 4, D 7 to 3 |
| 1 | Store weld settings for the joint in the welder's memory, post the procedure at the machine and enforce the weekly sample test | Lead welder | O 4 to 2, D 6 to 5 |
| 5 | Use a torque-controlled driver set to the specified torque | Assembly lead | O 8 to 2, D 5 to 3 |

Each action has one owner and a date. An action owned by "the team" is owned by nobody.

## Proving before re-rating

Ratings change when the action is in place and shown to work, not when it is planned. Lena asks for evidence for each:

- couplings: a photograph of the new bins and a week of scan records with no mismatches;
- film: thirty consecutive readings at the coupling above the specified minimum;
- weld: four weekly sample tests passed in a row, and the stored settings locked by password;
- mudguards: the torque driver's calibration certificate and a month without a loose-guard report.

Then the team re-rates:

| No. | Before (S, O, D, RPN) | After (S, O, D, RPN) |
| --- | --- | --- |
| 2 | 9, 2, 3, 54 | 9, 1, 2, 18 |
| 3 | 5, 7, 7, 245 | 5, 4, 3, 60 |
| 1 | 8, 4, 6, 192 | 8, 2, 5, 80 |
| 5 | 3, 8, 5, 120 | 3, 2, 3, 18 |

Severity did not change for any mode, because no action changed the design. Mode 2 still has severity 9, so it stays on the review list with a recorded reason: the cause is error-proofed and every coupling is checked. The engineering manager adds a design question for the next drawbar revision: could a coupling of the wrong rating be made physically impossible to fit?

## Keeping it alive

An FMEA written once and filed is out of date the first time the process changes. Lena links the worksheet to three triggers:

- **any change** to the drawings, materials, suppliers, equipment or method in the cell;
- **any field failure, warranty claim or internal defect** in the cell's scope, which is checked against the worksheet: was this mode listed, and were its ratings right?
- **a yearly review**, even if nothing seems to have changed.

When the customer returned a cracked weld, the original problem, the team now finds it in row 1 with its cause, its control and the evidence that the control is working.

## How this applies to a small Australian business

A small manufacturer can run a useful FMEA in two or three sessions of two hours, with a spreadsheet and the right people. Start with the process or product that has caused the most trouble, keep the scope tight and finish it. A finished FMEA of one cell is worth more than an unfinished one of the whole factory.

## Practice problems

**Problem 1.** Three modes are rated: mode A 6, 5, 4; mode B 10, 1, 2; mode C 4, 6, 6. With an action threshold of RPN 100 and severity review at 9, give each RPN and the action order.

**Problem 2.** For mode C, the team adds a visual inspection and lowers detection from 6 to 3. What is the new RPN? Has the risk fallen?

**Problem 3.** Which kind of action can lower a severity rating?

## Answers

**Problem 1.** RPNs are A 120, B 20 and C 144. B leads because its severity is 10. Then C at 144 and A at 120, both above 100. Order: B, C, A, all needing action or review. The calculator, with these ratings entered as modes 1 to 3, gives the same order.

**Problem 2.** The new RPN is 4 × 6 × 3 = 72, below the threshold. The risk created by the process has not changed: criticality is still 4 × 6 = 24 and the defects still happen. Detection rated 3 also assumes a check on every unit that reliably finds the defect, which a visual inspection rarely achieves; the team should prove it before accepting the rating, and look for a way to lower occurrence instead.

**Problem 3.** Only a change to the design, or to how the product is used, can lower severity. Process changes and inspection lower occurrence and detection.

## Bringing it together

The FMEA has done its job when its actions are in place and proved. Lena's highest RPN has fallen from 245 to 80, the most severe mode is error-proofed, and the worksheet will be checked every time the cell changes. The KEVOS® [FMEA risk priority](/tools/fmea-risk-priority/) calculator re-runs the ordering whenever ratings change.

---

*Source: KEVOS notes on FMEA practice, drawing on IEC 60812:2018. This chapter is general information.*
