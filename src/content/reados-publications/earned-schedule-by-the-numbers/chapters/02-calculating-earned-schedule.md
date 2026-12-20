---
book: earned-schedule-by-the-numbers
chapterSlug: calculating-earned-schedule
order: 2
title: "Calculating earned schedule"
description: "Find the point on the planned value curve where today's earned value was planned, by counting whole periods and interpolating within the next one."
draft: false
---

Earned schedule (ES) is the time at which the work done so far was planned to be done. It is read off the planned value curve: find where the curve reaches today's earned value, and read the time.

This is an illustration, continuing the fictional water treatment project.

## The method

```figure
type: formula
title: Earned schedule
formula: ES = C + (EV − PV_C) ÷ (PV_C+1 − PV_C)
caption: C is the number of whole periods whose cumulative planned value is not more than the earned value. PV_C is the planned value at the end of period C (zero if C is 0) and PV_C+1 at the end of the next period.
- ES | earned schedule, in periods
- C | whole periods earned
- EV | earned value at the status date
```

For Hannah's project at the end of month 6, EV = A$480,000.

1. Count the months whose planned value is at or below A$480,000: months 1 to 4 (A$400,000 at month 4). So C = 4.
2. The next month's planned value is A$560,000.
3. Interpolate: ES = 4 + (480,000 − 400,000) ÷ (560,000 − 400,000) = 4 + 80,000 ÷ 160,000 = 4.5 months.

The work done after six months was planned to be done by the middle of month 5. The KEVOS® [earned schedule forecast](/tools/earned-schedule-forecast/) calculator gives the same 4.5 periods and marks where earned schedule falls on the curve.

```figure
type: line
title: Planned value curve and where today's earned value sits on it
x: Month
y: Cumulative planned value, A$'000
caption: This is an illustration. A$480,000 was planned to be earned at 4.5 months; the status date is month 6.
- 0 | 0
- 2 | 130
- 4 | 400
- 4.5 | 480
- 6 | 720
- 8 | 1000
- 10 | 1200
```

## Why interpolation is acceptable

Planned value is known only at the end of each reporting period. Between period ends, the method assumes it grows in a straight line. For monthly reporting on a project of a year or more, the error is small. For a short project, report weekly so that the curve has enough points.

## Edge cases

- **Early in the project.** If EV is less than the first period's planned value, C = 0 and ES = EV ÷ PV₁. With EV = A$30,000 at the end of month 1, ES = 30,000 ÷ 50,000 = 0.6 months.
- **At completion.** When EV equals the budget at completion, ES equals the planned duration, here 10 months, however long the project actually took.
- **Flat sections of the curve.** If planned value does not change for a period, such as a holiday shutdown, earned schedule jumps across it once EV passes that level. A flat section is part of the plan, not an error.

## Common mistakes

- Reading ES from the actual cost curve instead of the planned value curve.
- Using a baseline that has been changed without recording the change, so ES is measured against a moving curve.
- Rounding C up instead of down.

## Bringing it together

Hannah's project has earned 4.5 months of schedule in 6 months. Chapter 3 turns that into time-based indicators.

---

*Source: KEVOS notes on earned schedule. This chapter is general information.*
