---
book: gauge-repeatability-and-reproducibility-by-the-numbers
chapterSlug: what-a-gauge-study-measures
order: 1
title: "What a gauge study measures"
description: "Repeatability, reproducibility and part variation: how measurement error adds to the spread of readings, why it matters, and the resolution a gauge needs."
draft: false
---

A reading on a gauge is the size of the part plus an error that changes from one reading to the next. If the error is small against the differences between parts and against the tolerance, it does not matter. If it is not, the shop accepts bad parts, rejects good ones and chases process changes that are really gauge noise.

This is an illustration, following the fictional machining shop in Bendigo.

## Three sources of variation

A gauge study separates the spread of a set of readings into three parts.

- **Repeatability** is the variation when one person measures the same part several times with the same gauge, in the same way, in a short time. It is also called equipment variation (EV), because it reflects the instrument, the fixture, the way the part sits and the part's own form, such as ovality or taper, more than the person.
- **Reproducibility** is the variation between the averages of different people measuring the same parts. It is also called appraiser variation (AV). It reflects technique: how hard the micrometer is closed, where along the part it is placed, how the reading is taken.
- **Part variation** (PV) is the real difference between the parts. It is what the measurement is for.

Repeatability and reproducibility together make the gauge R&R (GRR), the measurement system's own spread. Gauge R&R and part variation together make the total variation (TV) seen in the readings.

```figure
type: tree
title: How the spread of a set of readings is divided
caption: The study estimates each branch as a standard deviation. Gauge R&R and part variation together make the total variation.
- Total variation (TV) | the spread of all the readings in the study
  - Part variation (PV) | real differences between the parts
  - * Gauge R&R (GRR) | the measurement system's own spread
    - Repeatability (EV) | one person, one part, repeated readings
    - Reproducibility (AV) | differences between the operators' averages
```

## Why the pieces add as squares

Independent sources of variation add by their variances, the squares of their standard deviations, not by the standard deviations themselves. So

TV² = PV² + GRR², and GRR² = EV² + AV²

where each symbol is a standard deviation in millimetres. This has a practical consequence. Lena's study in Chapter 3 finds a part variation of 0.01573 mm and a gauge R&R of 0.003518 mm. The total is √(0.01573² + 0.003518²) = 0.016119 mm. The gauge widens the spread of the readings by only 2.5 % over the spread of the parts, yet its standard deviation is 21.8 % of the total. Both statements are true; they measure different things, and Chapter 4 explains which one to use.

## Why gauge error matters

Gauge error does damage in two places.

At **inspection**, a part close to a limit can read inside when it is outside, or outside when it is inside. The wider the gauge's spread compared with the tolerance, the wider the band near each limit where decisions are unreliable. This is the subject of *Accept or Reject by the Numbers*, which prices those wrong decisions.

In **process control**, a control chart is meant to show when the process moves. If gauge noise is large compared with the part-to-part spread, the chart's limits widen and real shifts hide inside them, or operators adjust the machine in response to noise and make the process worse.

A Type 1 study on a single master checks the instrument alone. It cannot see the operators or how production parts sit in the gauge. The crossed gauge study in this book can.

## Resolution first

Before any study, check that the gauge can read finely enough. A common rule of thumb is that the smallest division should split the tolerance, or the process spread, into at least ten parts.

The Bendigo shop grinds a pin of 10.00 mm diameter with a tolerance of 0.20 mm. Its control charts show a process standard deviation of about 0.016 mm, so the process spread, taken as six standard deviations, is about 0.096 mm.

- Against the tolerance: 0.20 ÷ 10 = 0.02 mm or finer.
- Against the process spread: 0.096 ÷ 10 = 0.0096 mm or finer.

The digital bench micrometer reads to 0.001 mm, so it passes both. A vernier caliper reading to 0.02 mm would just pass the tolerance check and fail the process check: it could sort parts but not control the grinder. A gauge that fails the resolution check is not worth studying until it is replaced.

## The case

The shop's three operators, A, B and C, check the pin on the same micrometer across two shifts. A customer audit asked for a gauge study, and Lena, the quality engineer, has been asked to run one. The micrometer has two uses: every pin is checked against the tolerance at final inspection, and five pins an hour go on a control chart for the grinder. The study has to serve both.

## Common mistakes

- Adding standard deviations instead of variances, which makes the gauge look worse than it is in some reports and better in others.
- Running a study on a gauge whose resolution is too coarse, so the ranges are mostly zero or one division.
- Judging a gauge without saying whether it is used for inspection, for process control or for both.

## Exercise

A gauge has a repeatability of 0.003 mm and a reproducibility of 0.004 mm, both as standard deviations. What is its gauge R&R? If the part variation is 0.020 mm, what is the total variation?

*Answer:* GRR = √(0.003² + 0.004²) = √0.000025 = 0.005 mm. TV = √(0.020² + 0.005²) = √0.000425 = 0.0206 mm.

## Bringing it together

A gauge study divides the spread of readings into the parts, the gauge and the people. The micrometer reads finely enough to be worth studying. Chapter 2 plans the study.

---

*Source: KEVOS notes on measurement system analysis. This chapter is general information.*
