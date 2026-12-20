---
book: gauge-repeatability-and-reproducibility-by-the-numbers
chapterSlug: reading-the-result
order: 4
title: "Reading the result"
description: "Judge a gauge with the 10 % and 30 % guidance and five distinct categories, choose between share of tolerance and of total variation, and diagnose the main source."
draft: false
---

A gauge study produces several numbers that can point in different directions. Reading it means knowing which number answers which question.

This is an illustration, continuing the fictional Bendigo study.

## The usual guidance

The guidance most customers use, from the Automotive Industry Action Group's *Measurement Systems Analysis* reference manual, is:

- **Up to 10 %** gauge R&R: generally acceptable.
- **10 % to 30 %**: may be acceptable, depending on how important the measurement is, the cost of a better gauge and the cost of repairs.
- **Above 30 %**: needs improvement.
- **Distinct categories**: at least 5 for the gauge to be useful for process control.

The percentages can be read against total variation or against the tolerance. Choosing between them is the most important decision in this chapter.

```figure
type: gauge
title: Lena's gauge R&R as a share of total variation
min: 0
max: 50
value: 21.8
unit: %
label: first study
caption: This is an illustration. The same study takes 10.6 % of the tolerance, just over the 10 % line.
- 0 | 10 | Generally acceptable
- 10 | 30 | May be acceptable
- 30 | 50 | Needs improvement
```

## Two denominators, two questions

**Share of total variation** asks: compared with how much these parts really differ, how much noise does the gauge add? It matters when the gauge feeds a control chart or a capability study, because those try to see the process, and gauge noise blurs it. Its weakness is that it depends on the parts chosen for the study.

**Share of tolerance** asks: compared with the band the parts must fall in, how wide is the gauge's spread? It matters for accept and reject decisions at inspection. It does not depend on the parts at all.

The [gauge R&R study](/tools/gauge-rr-study/) calculator shows the difference plainly. Keep Lena's ranges and averages, and change only the range of the part averages:

| Range of part averages | %GRR of total variation | ndc | %GRR of tolerance | Verdict |
| --- | --- | --- | --- | --- |
| 0.005 mm | 91.3 % | 0 | 10.6 % | GAUGE NOT ACCEPTABLE |
| 0.050 mm (Lena's study) | 21.8 % | 6 | 10.6 % | MARGINAL GAUGE |
| 0.200 mm | 5.6 % | 25 | 10.6 % | ACCEPTABLE GAUGE |

The gauge is the same in every row; only the parts changed. Ten consecutive pins might span 0.005 mm and condemn the micrometer; pins hand-picked across the tolerance might span 0.200 mm and pass it. Hence Chapter 2's insistence on parts that span the normal process spread, and the share of tolerance is the steadier number for an inspection gauge.

Lena's micrometer serves both uses. For inspection, 10.6 % of the tolerance is close to the 10 % line and leaves a small band near each limit where decisions are uncertain; *Accept or Reject by the Numbers* shows how guard bands handle that band. For the grinder's control chart, 21.8 % of total variation and six distinct categories are workable but not comfortable.

## What the percentages hide

A share of 21.8 % sounds large. In variance terms it is 0.218² = 4.8 % of the observed variance, and the gauge widens the spread of the readings by about 2.5 %. The standard deviation shares are a deliberately conservative convention; quote them, but explain this to anyone who hears "a fifth of the variation is gauge error".

## Repeatability or reproducibility?

The two components point to different fixes.

- **EV larger than AV** points at the gauge and the way parts are held: the instrument, the fixture, the contact force, where on the part it measures, the part's own form, temperature.
- **AV larger than EV** points at the people: different techniques, different readings of the method sheet, different training, one operator reading a digital display differently.

Lena's study has EV = 0.002659 mm and AV = 0.002303 mm: repeatability is the larger source, but not by much, and both deserve attention. C also reads 0.0045 mm higher than B on average, on the same ten pins, which is worth a conversation about technique.

## When the average and range method is not enough

The average and range method assumes that operators differ by a constant amount on every part. Sometimes they do not: one operator might read high on large pins and low on small ones, perhaps because of how they hold the micrometer on different sizes. This is an **operator-by-part interaction**, and the average and range method cannot detect it. Its effect hides in the other components.

The analysis of variance (ANOVA) method uses all 90 readings, not just their ranges and averages, and estimates the interaction separately. Burdick, Borror and Montgomery's *Design and Analysis of Gauge R&R Studies* treats the method in depth. Use ANOVA when a plot of each operator's part averages shows crossing lines, when a customer requires it, or when the result is close to a decision line.

## Common mistakes

- Quoting the share of total variation for an inspection gauge whose study parts did not span the process.
- Quoting the share of tolerance for a gauge used for process control.
- Treating the 10 % and 30 % lines as laws rather than guidance that depends on the use and cost.
- Ignoring crossing operator lines on a plot of part averages.

## Exercise

A second product, a pin with a tolerance of only 0.05 mm, is checked on the same micrometer with the same study results. What happens to each percentage?

*Answer:* The share of total variation is unchanged at 21.8 %, because it does not involve the tolerance, and ndc stays at 6. The share of tolerance becomes 100 × 6 × 0.003518 ÷ 0.05 = 42.2 %, above 30 %. The calculator agrees. The micrometer may serve the grinder's control chart, but it is not fit to inspect that pin against its tolerance.

## Bringing it together

Lena's verdict is a marginal gauge: acceptable for now, with repeatability the larger source and a visible operator difference. Chapter 5 improves it and proves the improvement.

---

*Source: KEVOS notes on measurement system analysis. This chapter is general information.*
