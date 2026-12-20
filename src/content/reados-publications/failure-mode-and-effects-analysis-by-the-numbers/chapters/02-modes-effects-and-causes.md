---
book: failure-mode-and-effects-analysis-by-the-numbers
chapterSlug: modes-effects-and-causes
order: 2
title: "Failure modes, effects and causes"
description: "Write each failure mode as a way a requirement is missed, follow it forward to its effect and back to its cause, and record the controls already in place."
draft: false
---

With the steps and requirements on the wall, Lena's team starts the part of the FMEA that matters most: imagining how each requirement could be missed. The ratings in Chapter 3 depend entirely on getting these statements right.

This is an illustration, continuing the fictional trailer drawbar FMEA.

## Three different things

A failure analysis links three statements that are easy to blur together.

```figure
type: steps
title: The failure chain
caption: The mode is what goes wrong at this step; the effect is what the customer or the next step experiences; the cause is why the mode happens.
- Cause | Why it happens: wire feed set too fast for the joint thickness
- Failure mode | What goes wrong at the step: incomplete weld penetration
- Effect | What the customer experiences: weld cracks under towing loads, drawbar can separate
```

A useful test: the failure mode is described in the language of the step and its requirement; the effect in the language of the customer; the cause in the language of the process or design. If a statement could fit in two columns, it needs rewriting.

## Writing failure modes

For each requirement, ask how it could be missed: not done, done partly, done wrongly, done too much, done at the wrong time. Lena's team works through the six steps and records more than twenty modes. Five of them carry through this book:

| No. | Step | Failure mode |
| --- | --- | --- |
| 1 | Weld drawbar joints | Incomplete weld penetration at the drawbar to rail joint |
| 2 | Fit tow coupling | Coupling of a lower rating than specified is fitted |
| 3 | Touch-up and prime | Protective film too thin at the coupling area |
| 4 | Fit wiring loom | Loom clip missing, loom sags near the coupling |
| 5 | Fit mudguards | Mudguard bolts below specified torque |

## Following each mode to its effect

The effect is the worst credible consequence for the customer, the user or the next process. The service technician leads this column.

1. Incomplete penetration: the weld can crack under repeated towing loads, and in the worst case the drawbar separates from the chassis while towing.
2. Lower-rated coupling: the coupling can fail at the trailer's loaded mass, letting the trailer detach.
3. Thin film: the coupling area corrodes within the first year, with visible rust and an early warranty claim.
4. Sagging loom: the loom chafes against the drawbar until a wire fails and the trailer's lights stop working, a roadworthiness defect.
5. Low torque: the mudguards rattle and loosen; an annoyance that can end in a lost guard.

Effects one and two involve loss of control of a towed vehicle. Those will be rated at the top of the severity scale whatever their likelihood.

## Tracing causes

Each mode can have several causes, and each cause gets its own row because it needs its own control. For mode 1, the team lists wire feed speed set for thinner material, poor fit-up gap from step 1, and a welder not yet qualified on the joint. For mode 2, a coupling of similar appearance stored in the next rack and a bill of materials that does not show the rating at the station.

Asking "why?" more than once helps. Why was the wire feed set wrong? Because the welding procedure is on a sheet in the office, not at the machine. That deeper cause points to a better action than retraining alone.

## Recording current controls

For every cause, record what already prevents it or detects it.

- **Prevention controls** stop the cause from happening: a welding procedure posted at the machine, couplings stored in labelled bins by rating, a torque-limited driver.
- **Detection controls** find the mode or cause before the product leaves: a visual weld inspection, a macro-etch test of a sample weld each week, a check of the coupling label against the build sheet.

Current controls are what is actually done today, not what the procedure says should be done. Lena asks the welder to show her the weekly sample test record before it goes on the worksheet. It exists for nine of the last twelve weeks, which tells her something about how much to rely on it.

## Common mistakes

- Writing an effect as the failure mode ("trailer detaches") so the step that caused it is lost.
- Writing a cause as a failure mode ("operator error") so nothing specific can be fixed.
- Listing one cause per mode when there are several, each needing a different control.
- Recording controls from the procedure instead of from what happens on the floor.

## Questions to ask

- Could this statement belong in another column? If so, rewrite it.
- What does the customer actually experience when this goes wrong?
- Why does the cause happen, and why does that happen?
- What evidence shows the current control is actually performed?

## Bringing it together

Five failure modes now have effects, causes and current controls that the team believes. Chapter 3 rates them.

---

*Source: KEVOS notes on FMEA practice, drawing on IEC 60812:2018. This chapter is general information.*
