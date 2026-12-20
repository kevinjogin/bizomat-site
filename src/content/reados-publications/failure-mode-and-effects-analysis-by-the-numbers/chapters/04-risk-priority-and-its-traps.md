---
book: failure-mode-and-effects-analysis-by-the-numbers
chapterSlug: risk-priority-and-its-traps
order: 4
title: "The risk priority number and its traps"
description: "Calculate risk priority numbers, see why multiplying ordinal ratings misleads, and order actions so that severity is never hidden by a low product."
draft: false
---

The team has fifteen numbers for five failure modes. The traditional next step is to multiply them. The product, the risk priority number, is quick and familiar. It is also easy to misuse, and Lena's worksheet shows how.

This is an illustration, continuing the fictional trailer drawbar FMEA.

## Calculating the numbers

```figure
type: formula
title: Risk priority number and criticality
formula: RPN = S × O × D
formula: Criticality = S × O
caption: S, O and D are the severity, occurrence and detection ratings from 1 to 10. RPN runs from 1 to 1,000. Criticality shows the risk before any detection control is counted.
- RPN | risk priority number
- S × O | criticality
```

| No. | Failure mode | S | O | D | RPN | S × O |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Incomplete weld penetration | 8 | 4 | 6 | 192 | 32 |
| 2 | Lower-rated coupling fitted | 9 | 2 | 3 | 54 | 18 |
| 3 | Protective film too thin | 5 | 7 | 7 | 245 | 35 |
| 4 | Loom clip missing | 7 | 3 | 2 | 42 | 21 |
| 5 | Mudguard bolts under torque | 3 | 8 | 5 | 120 | 24 |

Sorted by RPN alone, the order would be film thickness, weld penetration, mudguard bolts, coupling, loom. The mudguard rattle, rated an annoyance, would be dealt with before the coupling that could let a trailer detach.

## Why the product misleads

The ratings are ordinal: they put things in order but the gaps between them are not equal amounts of anything. A severity of 8 is worse than 4, but not "twice as bad" in any measurable sense. Multiplying ordinal numbers produces a figure that looks precise and is not.

Three consequences follow.

**Different risks share a number.** A mode rated 9, 2, 3 and another rated 3, 6, 3 both have an RPN of 54. One is a rare catastrophe that is usually caught; the other is a frequent annoyance. They do not deserve the same response.

**Small rating changes swing the result.** Raising mode 5's detection from 5 to 6, a judgement call, adds 24 to its RPN.

**Thresholds are arbitrary.** Many teams act on any RPN above 100. Mode 2, the coupling, sits at 54 and would get no action, while the mudguards at 120 would.

## Putting severity first

The fix is simple: never let a high severity hide behind a low RPN. Lena's team adopts two rules:

1. Any mode with severity 9 or 10 is reviewed and given an action or a documented reason for none, whatever its RPN.
2. Other modes are ordered by RPN, with ties broken by severity and then occurrence, and acted on when RPN reaches 100.

The automotive industry went further in its 2019 handbook, replacing ranking by RPN with an action priority that looks at severity first, then occurrence, then detection, through lookup tables. Where a customer requires that method, use its tables. The principle is the same: severity leads.

## Ordering Lena's modes

The KEVOS® [FMEA risk priority](/tools/fmea-risk-priority/) calculator applies Lena's two rules: an RPN threshold of 100 and a severity review level of 9. It returns the action order 2, 3, 1, 5, 4.

```figure
type: compare
title: Action order with severity first
cols: S | O | D | RPN | Action
rowhead: Failure mode
- * 2. Lower-rated coupling | 9 | 2 | 3 | 54 | Severity review
- 3. Thin film at coupling | 5 | 7 | 7 | 245 | RPN action
- 1. Incomplete penetration | 8 | 4 | 6 | 192 | RPN action
- 5. Mudguard bolts | 3 | 8 | 5 | 120 | RPN action
- 4. Loom clip | 7 | 3 | 2 | 42 | Monitor
caption: This is an illustration. Four of five modes need action under the team's rules; the coupling leads because its severity reaches 9.
```

Four of the five modes need action. The coupling leads, followed by the two highest RPNs. The loom clip, with good error-proofing, is monitored.

## Reading criticality

S × O ignores detection and asks how much risk the process creates before inspection. Mode 3 is highest at 35 and mode 1 next at 32: both are frequent enough to matter even if inspection improved. That points towards fixing causes rather than adding checks, the subject of Chapter 5.

## Common mistakes

- Ranking by RPN alone, so that serious low-probability failures wait behind frequent trivial ones.
- Comparing RPNs between FMEAs made by different teams with different scales.
- Treating an RPN threshold as permission to ignore anything below it.
- Lowering RPN by tightening detection ratings without changing anything on the floor.

## Questions to ask

- Which modes have severity 9 or 10, and does each have an action or a recorded reason?
- Would a one-point change in any rating move a mode across the action threshold?
- Do two modes with similar RPNs really carry similar risk?
- Is the RPN lower because the risk is lower, or because the numbers were revised?

## Bringing it together

The RPN is a sorting aid, not a measure of risk. With severity first, Lena's team acts on the coupling, the film thickness, the weld and the mudguards, in that order.

---

*Source: KEVOS notes on FMEA practice, drawing on IEC 60812:2018 and the AIAG and VDA FMEA Handbook (2019) for the action priority concept. This chapter is general information.*
