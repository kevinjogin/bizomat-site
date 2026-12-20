---
book: earned-schedule-by-the-numbers
chapterSlug: time-based-indicators
order: 3
title: "Time-based indicators"
description: "Calculate schedule variance in periods and the schedule performance index in time, compare them with the cost-based versions and see how they behave to the end."
draft: false
---

With earned schedule known, the schedule indicators can be written in time, exactly mirroring their cost-based cousins but with ES in place of EV and the actual time (AT) in place of PV.

This is an illustration, continuing the fictional water treatment project.

## The indicators

```figure
type: formula
title: Schedule indicators in time
formula: SV(t) = ES − AT
formula: SPI(t) = ES ÷ AT
caption: AT is the actual time elapsed to the status date, in the same periods as ES. A negative SV(t) and an SPI(t) below 1 mean the project is behind.
- SV(t) | schedule variance in time
- SPI(t) | schedule performance index in time
- AT | actual time elapsed
```

At month 6: SV(t) = 4.5 − 6 = −1.5 months, and SPI(t) = 4.5 ÷ 6 = 0.75.

The project is a month and a half behind, and it has been progressing at three-quarters of the planned rate. "One and a half months late" is something a sponsor can act on in a way that "−A$240,000 of schedule variance" is not.

## Comparing with the cost-based SPI

| Status date | Earned value | SPI from dollars | SPI(t) | SV(t) |
| --- | --- | --- | --- | --- |
| Month 6 | A$480,000 | 0.667 | 0.750 | −1.5 months |
| Month 10 | A$960,000 | 0.800 | 0.769 | −2.3 months |
| Month 12, finished | A$1,200,000 | 1.000 | 0.833 | −2.0 months |

The cost-based SPI improves steadily to 1.00 at completion, even though the project finishes two months late. SPI(t) stays below 1 and ends at 10 ÷ 12 = 0.833, which is exactly the ratio of planned to actual duration. That is the property that makes earned schedule useful late in a project.

```figure
type: compare
title: Two schedule indices at completion of a late project
cols: Cost-based SPI | SPI(t)
caption: This is an illustration. Only SPI(t) still reports that the project took 20 % longer than planned.
- Planned duration | 10 months | 10 months
- Actual duration | 12 months | 12 months
- * Index at completion | 1.000 | 0.833
```

The KEVOS® [earned schedule forecast](/tools/earned-schedule-forecast/) calculator shows SPI(t) beside the cost-based SPI so the two can be compared at each report; the [earned value check](/tools/earned-value-check/) calculator gives the cost-based set in full.

## Early in the project

Early on, the two indices are usually close, because the planned value curve is roughly straight over short spans. They diverge as the curve flattens near the end. A rule many controllers use is to trust the cost-based SPI in the first half of a project and SPI(t) throughout.

## Common mistakes

- Mixing periods: ES in months and AT in weeks.
- Reporting SPI(t) without SV(t); the variance in time is the figure most people understand.
- Treating SPI(t) as a measure of the critical path, which it is not (Chapter 5).

## Bringing it together

Hannah reports the project as 1.5 months behind with an SPI(t) of 0.75. Chapter 4 turns that into a forecast finish date.

---

*Source: KEVOS notes on earned schedule. This chapter is general information.*
