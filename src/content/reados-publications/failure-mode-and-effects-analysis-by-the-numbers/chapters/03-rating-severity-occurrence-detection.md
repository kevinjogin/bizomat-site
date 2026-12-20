---
book: failure-mode-and-effects-analysis-by-the-numbers
chapterSlug: rating-severity-occurrence-detection
order: 3
title: "Rating severity, occurrence and detection"
description: "Write rating scales that fit the business, apply them consistently from evidence, and avoid the habits that make ratings drift towards the middle."
draft: false
---

Ratings turn the team's understanding into numbers that can be sorted. Each failure mode and cause gets three ratings from 1 to 10: how bad the effect is, how likely the cause is, and how unlikely the current controls are to catch it. Lena's team spends more time agreeing the scales than applying them, and that is the right way round.

This is an illustration, continuing the fictional trailer drawbar FMEA. The scales below were written for this case; they are not the scales of any standard or handbook.

## Three questions, three scales

**Severity** rates the effect, assuming it happens. It does not change with the likelihood of the cause or the quality of inspection. Only a design change, or a change in how the product is used, lowers severity.

**Occurrence** rates how often the cause is expected to produce the failure mode with current prevention controls in place.

**Detection** rates how likely the current detection controls are to miss the failure mode or its cause before the product reaches the customer. A high number means poor detection. The scale runs backwards from what people expect, which is a common source of error.

## The team's scales

Lena's team writes short scales in words that fit their product.

| Rating | Severity of the effect |
| --- | --- |
| 9–10 | Loss of control of the towed vehicle or injury; non-compliance with a safety regulation |
| 7–8 | Trailer unusable or a roadworthiness defect |
| 5–6 | Reduced life or appearance defect leading to a warranty claim |
| 3–4 | Annoyance noticed by most customers |
| 1–2 | Not noticed by the customer |

| Rating | Occurrence of the cause |
| --- | --- |
| 9–10 | Happens most weeks |
| 7–8 | Happens most months |
| 5–6 | A few times a year |
| 3–4 | About once a year |
| 1–2 | Not seen in the last five years with similar controls |

| Rating | Detection by current controls |
| --- | --- |
| 9–10 | No check would find it before the customer |
| 7–8 | Found only by chance or occasional sampling |
| 5–6 | Found by a visual check that depends on attention |
| 3–4 | Found by a gauge, test or recorded check on every unit |
| 1–2 | Prevented or detected automatically, error-proofed |

## Applying them from evidence

The team rates each of the five modes, using the worst-case effect, the highest-occurrence cause and the current controls for that cause.

| No. | Failure mode | Severity | Occurrence | Detection |
| --- | --- | --- | --- | --- |
| 1 | Incomplete weld penetration | 8 | 4 | 6 |
| 2 | Lower-rated coupling fitted | 9 | 2 | 3 |
| 3 | Protective film too thin at coupling | 5 | 7 | 7 |
| 4 | Loom clip missing, loom sags | 7 | 3 | 2 |
| 5 | Mudguard bolts under torque | 3 | 8 | 5 |

Some of the reasoning:

- Mode 1 is rated 8 rather than 9 or 10 after a long discussion. Separation of the drawbar would be a 10, but the engineering manager shows that the drawbar's safety chains and design margin make separation from a single partial weld unlikely; the credible worst effect is a cracked joint that makes the trailer unusable. The team records this reasoning, because it is the kind of judgement a reviewer will question.
- Mode 2 is a 9: a coupling that fails at load is loss of control. Occurrence is 2 because the business has never fitted a wrong coupling, but the rack next to the station holds a similar one. Detection is 3 because the build sheet is checked against the coupling's stamped rating on every trailer.
- Mode 3 happens most months (7), and nobody measures film thickness at the coupling (7).
- Mode 4 is a 7 because failed lights are a roadworthiness defect. Its detection is 2 because the loom runs through a moulded guide whose cover will not close unless every clip is in place, so a missing clip is almost always found at fitting.

## Keeping ratings honest

**Rate from evidence.** Occurrence should come from defect, warranty or audit data where it exists. Lena's warranty records show three coupling-area corrosion claims in the last year from 140 trailers, which supports a 7.

**Beware the middle.** Teams drift towards 5 to avoid arguments. If most ratings are between 4 and 6, the scales are not being used.

**Do not lower severity with detection.** "We would catch it, so it is not serious" mixes two ratings. Severity describes the effect if it happens.

**Rate the cause, not the best day.** Occurrence reflects the controls as practised. Lena's weld sample test was done nine weeks in twelve; the team rates detection on that record, not on the procedure.

## Common mistakes

- Using a scale copied from another industry without adapting the words to the product.
- Reversing the detection scale, giving good detection a high number.
- Averaging the ratings of team members instead of discussing the difference.
- Changing scales halfway through, so early and late rows cannot be compared.

## Bringing it together

Five modes now carry three ratings each, with the reasoning recorded. Chapter 4 combines them, and shows why the obvious combination, the risk priority number, needs care.

---

*Source: KEVOS notes on FMEA practice. The rating scales in this chapter are original illustrations. This chapter is general information.*
