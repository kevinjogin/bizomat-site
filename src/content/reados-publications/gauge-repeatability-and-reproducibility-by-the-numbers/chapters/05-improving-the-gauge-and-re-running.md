---
book: gauge-repeatability-and-reproducibility-by-the-numbers
chapterSlug: improving-the-gauge-and-re-running
order: 5
title: "Improving the gauge and running the study again"
description: "Fix the larger source first with fixtures, method and training, confirm the change with a second study, and keep the gauge stable between studies."
draft: false
---

A marginal result is a diagnosis: it says which source of error is larger, so the shop can act on it and measure again.

This is an illustration, completing the fictional Bendigo case.

## Fix the larger source first

Chapter 4 found repeatability slightly larger than reproducibility. Repeatability comes from the gauge and how the part is held, so Lena starts there, watching each operator measure, and finds three things:

- The pin is held in the fingers and the micrometer is closed on it in the air, so the measuring faces do not always meet it square or on a diameter.
- Some readings are taken near the chamfer, where the pin is slightly smaller.
- Operators close the thimble by feel rather than with the ratchet, so the contact force varies.

The fixes are a micrometer stand with a V-block that presents the pin square to the anvil, a mark on the V-block for the measuring position at mid-length, and a rule that the ratchet is always used, three clicks. The stand cost about A$450 and took a morning to set up.

## Run the same study again

The second study uses the same ten numbered pins, the same three operators, three trials, a new random order and the same blind handling. Using the same pins keeps the part variation the same, so any change in the result comes from the measurement system.

With the stand in place, the average ranges fall to 0.0025, 0.0030 and 0.0028 mm. The operator averages, though, have not moved: 10.0020, 9.9990 and 10.0035 mm. The [gauge R&R study](/tools/gauge-rr-study/) calculator gives:

- EV falls from 0.002659 to 0.001635 mm;
- AV stays at 0.002335 mm, now the larger source;
- GRR is 0.002850 mm, 17.8 % of total variation and 8.6 % of the tolerance;
- ndc is 7; the verdict is still MARGINAL GAUGE.

This is a common pattern. Removing one source of error exposes the next. The repeatability work succeeded; the operator difference is now what holds the gauge back.

## Then the people

Lena sits with B and C, whose averages were furthest apart, and finds that C was reading a diameter just after rotating the pin, without letting it settle in the V-block, and B was rounding the last digit down. Lena rewrites the method sheet with photographs, trains all three operators together on it, and runs the study a third time.

The average ranges are now 0.0020, 0.0022 and 0.0021 mm, and the operator averages 10.0020, 10.0012 and 10.0027 mm. The calculator gives:

- EV 0.001241 mm and AV 0.000751 mm;
- GRR 0.001450 mm: 9.2 % of total variation and 4.4 % of the tolerance;
- ndc 15; the verdict is ACCEPTABLE GAUGE.

```figure
type: bars
title: Gauge R&R as a share of total variation, study by study
unit: %
max: 30
caption: This is an illustration. The same ten pins were used in all three studies, so part variation is unchanged and the fall comes from the measurement system.
- First study | 21.8 | micrometer in the hand
- After the V-block stand | 17.8 | reproducibility now larger
- * After method and training | 9.2 | acceptable
```

Lena records each study with its date, the gauge's identity, the operators, the parts and the changes made, and files the third as the gauge's current approval, signed by the quality manager.

## Attribute gauges, briefly

Not every gauge gives a number. A go and no-go plug, a visual standard or a camera that passes or fails a part is an attribute gauge. The average and range method does not apply to it. Instead, an attribute study has several appraisers judge a set of parts, some good, some bad and some close to the limits, several times each, and measures how often they agree with themselves, with each other and with a reference decision. The parts near the limits matter most, because that is where attribute gauges fail. The AIAG manual describes such studies; this book does not cover them.

## Keeping the gauge stable

A gauge study is a snapshot. Between studies, faces wear, stands loosen and habits drift. The shop sets three routine checks:

- **Daily setting check.** At the start of each shift the operator measures a reference pin of known size and records the reading. A reading outside an agreed band stops the gauge until it is checked.
- **Control chart of the checks.** The daily readings are plotted, so a slow drift shows before any single reading fails. *Control Charts by the Numbers* covers the chart.
- **Repeat the study** every year, and whenever the gauge is repaired, the method changes, new operators start or a new product with a tighter tolerance arrives.

A Type 1 study on a master, as in *Accept or Reject by the Numbers*, remains the quick first check after any repair, before the full study.

## Common mistakes

- Changing several things at once and not knowing which helped.
- Re-running the study on different parts, so that a change in part variation looks like an improvement.
- Training only the operator with the most different average.
- Approving a gauge and never checking it again.

## Exercise

After the third study, what share of the observed variance is measurement variance, and by how much does the gauge widen the spread of readings?

*Answer:* GRR ÷ TV = 0.001450 ÷ 0.015797 = 0.0918, and 0.0918² ≈ 0.0084, so about 0.84 % of the observed variance comes from measurement. Total variation is 0.015797 mm against part variation of 0.01573 mm, so the gauge widens the spread by about 0.4 %.

## Bringing it together

The full gauge study took Lena from a marginal micrometer in the hand, through a stand that fixed repeatability, to a written method that fixed reproducibility, with each step confirmed by measurement. The micrometer now uses 4.4 % of the tolerance and separates the pins into 15 categories, enough for both inspection and the grinder's control chart.

---

*Source: KEVOS notes on measurement system analysis. This chapter is general information.*
