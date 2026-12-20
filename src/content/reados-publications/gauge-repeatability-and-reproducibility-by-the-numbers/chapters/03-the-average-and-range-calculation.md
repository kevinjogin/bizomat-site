---
book: gauge-repeatability-and-reproducibility-by-the-numbers
chapterSlug: the-average-and-range-calculation
order: 3
title: "The average and range calculation, step by step"
description: "Turn average ranges and averages into EV, AV, GRR, PV and TV with the K constants, then work out the percentage shares, distinct categories and share of tolerance."
draft: false
---

The average and range method estimates each standard deviation from a range, which is easy to work out by hand. The price is a set of constants that convert ranges into standard deviations.

This is an illustration, using the fictional Bendigo study from Chapter 2.

## Where the constants come from

For normally distributed readings, the average range of small groups is proportional to the standard deviation. The factor is called d2, and it depends on how many readings are in each group. When the number of ranges being averaged is small, a slightly adjusted factor, d2*, is used. Duncan's *Quality Control and Industrial Statistics* explains these factors. The K constants in a gauge study are simply 1/d2*, chosen for the shape of each part of the study:

- **K1** converts the average range of the repeat readings. It depends on the number of trials: 0.8862 for two trials and 0.5908 for three.
- **K2** converts the range of the operator averages, a single range of two or three values: 0.7071 for two operators and 0.5231 for three.
- **K3** converts the range of the part averages, a single range of n values: 0.3146 for ten parts. Other part counts have their own values, which the calculator applies.

## The formulas

```figure
type: formula
title: The average and range method
formula: EV = R̄ × K1
formula: AV = √((X̄diff × K2)² − EV² ÷ (n × r))
formula: GRR = √(EV² + AV²);  PV = Rp × K3;  TV = √(GRR² + PV²)
caption: Every result is a standard deviation in the unit of measurement, here millimetres. If the term under the square root for AV is negative, AV is taken as zero.
- R̄ | average of the operators' average ranges
- X̄diff | largest operator average minus the smallest
- n, r | number of parts and number of trials
- Rp | range of the part averages
- K1, K2, K3 | constants for trials, operators and parts
```

The subtraction inside AV needs a word of explanation. Each operator average contains a little repeatability noise, because it is the mean of n × r readings. The term EV² ÷ (n × r) removes that noise, so that AV reflects only the real difference between operators.

## Lena's calculation

From Chapter 2: average ranges 0.0040, 0.0050 and 0.0045 mm; operator averages 10.0020, 9.9990 and 10.0035 mm; Rp = 0.050 mm; n = 10, r = 3; tolerance 0.20 mm.

1. **Average range.** R̄ = (0.0040 + 0.0050 + 0.0045) ÷ 3 = 0.0045 mm.
2. **Repeatability.** EV = 0.0045 × 0.5908 = 0.002659 mm.
3. **Operator difference.** X̄diff = 10.0035 − 9.9990 = 0.0045 mm.
4. **Reproducibility.** X̄diff × K2 = 0.0045 × 0.5231 = 0.002354; squared, 0.000005541. EV² ÷ 30 = 0.000007068 ÷ 30 = 0.000000236. AV = √(0.000005541 − 0.000000236) = 0.002303 mm.
5. **Gauge R&R.** GRR = √(0.002659² + 0.002303²) = 0.003518 mm.
6. **Part variation.** PV = 0.050 × 0.3146 = 0.01573 mm.
7. **Total variation.** TV = √(0.003518² + 0.01573²) = 0.016119 mm.

## Shares, categories and tolerance

Each component is then expressed as a percentage of the total variation, by dividing standard deviations:

- %EV = 100 × 0.002659 ÷ 0.016119 = 16.5 %
- %AV = 100 × 0.002303 ÷ 0.016119 = 14.3 %
- %GRR = 100 × 0.003518 ÷ 0.016119 = 21.8 %
- %PV = 100 × 0.01573 ÷ 0.016119 = 97.6 %

These shares do not add to 100 %, because standard deviations do not add. Their squares do: 16.5² + 14.3² ≈ 21.8², and 21.8² + 97.6² ≈ 100².

The **number of distinct categories**, ndc, estimates how many groups of parts the gauge can reliably tell apart within the process spread:

ndc = 1.41 × PV ÷ GRR = 1.41 × 0.01573 ÷ 0.003518 = 6.30, rounded down to 6.

The factor 1.41 is √2. Always round down: a gauge cannot separate part of a category.

The **share of tolerance** compares the gauge's spread, taken as six standard deviations, with the tolerance:

%Tol = 100 × 6 × GRR ÷ tolerance = 100 × 6 × 0.003518 ÷ 0.20 = 10.6 %.

Some older forms use 5.15 standard deviations instead of six, so check which multiplier a customer's form expects before comparing results.

```figure
type: bars
title: Lena's study as shares of total variation
unit: %
caption: This is an illustration. Shares of standard deviation do not add to 100 %, because variances add, not standard deviations.
- Repeatability (EV) | 16.5
- Reproducibility (AV) | 14.3
- * Gauge R&R (GRR) | 21.8
- Part variation (PV) | 97.6
```

## Checking with the calculator

The KEVOS® [gauge R&R study](/tools/gauge-rr-study/) calculator, given the same inputs, returns EV 0.002659 mm, AV 0.002303 mm, GRR 0.003518 mm, PV 0.01573 mm and TV 0.016119 mm; shares of 16.5 %, 14.3 %, 21.8 % and 97.6 %; 6 distinct categories; 10.6 % of the tolerance; and the verdict MARGINAL GAUGE. It names repeatability as the larger source.

## Common mistakes

- Using K1 for three trials when the study had two, or the reverse.
- Forgetting the EV² ÷ (n × r) correction, which overstates AV.
- Adding %EV and %AV and expecting %GRR.
- Rounding ndc to the nearest whole number instead of down.

## Exercise

Repeat the calculation for a smaller study: operators A and B only, two trials, five parts, with the same average ranges for A and B (0.0040 and 0.0050 mm), the same operator averages and Rp = 0.050 mm. Use the calculator for the part variation, since the five-part constant is not one of those listed above.

*Answer:* R̄ = 0.0045 mm and EV = 0.0045 × 0.8862 = 0.003988 mm. X̄diff = 10.0020 − 9.9990 = 0.0030 mm; (0.0030 × 0.7071)² = 0.000004500; EV² ÷ 10 = 0.000001590; AV = √0.000002910 = 0.001706 mm. GRR = √(0.003988² + 0.001706²) = 0.004337 mm. The calculator, with two operators, two trials and five parts, gives the same GRR of 0.004337 mm, a part variation of 0.02015 mm, a total variation of 0.020612 mm and a %GRR of 21.0 %.

## Bringing it together

Lena's micrometer has a gauge R&R of 0.003518 mm: 21.8 % of total variation, 10.6 % of the tolerance and six distinct categories. Chapter 4 decides what those numbers mean.

---

*Source: KEVOS notes on measurement system analysis. This chapter is general information.*
