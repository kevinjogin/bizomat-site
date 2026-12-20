---
book: earned-schedule-by-the-numbers
chapterSlug: forecasting-the-finish
order: 4
title: "Forecasting the finish"
description: "Forecast the duration with IEAC(t), compare optimistic and pessimistic forecasts, and use TSPI(t) to judge whether finishing on time is still realistic."
draft: false
---

The reason to measure schedule performance is to forecast. Earned schedule gives a forecast duration in the same way that CPI gives a forecast cost.

This is an illustration, continuing the fictional water treatment project.

## Forecast duration

```figure
type: formula
title: Independent estimate at completion in time
formula: IEAC(t) = PD ÷ SPI(t)
formula: IEAC(t), remaining work at plan = AT + (PD − ES)
caption: PD is the planned duration. The first forecast assumes the schedule efficiency so far continues; the second assumes the remaining work goes at the planned rate from now.
- IEAC(t) | forecast duration
- PD | planned duration
```

For Hannah's project, PD = 10 months:

- At the current efficiency: IEAC(t) = 10 ÷ 0.75 = 13.3 months, about 3.3 months late.
- If the remaining work goes exactly to plan: IEAC(t) = 6 + (10 − 4.5) = 11.5 months, 1.5 months late.

The truth usually lies between them, and the first is more often closer: projects that have been slow tend to stay slow unless something changes. The KEVOS® [earned schedule forecast](/tools/earned-schedule-forecast/) calculator reports the first, 13.33 periods, as its forecast.

## Is recovery realistic?

```figure
type: formula
title: To-complete schedule performance index
formula: TSPI(t) = (PD − ES) ÷ (PD − AT)
caption: The schedule efficiency the remaining work must achieve to finish by the planned date. Above 1, the rest of the project must go faster than planned.
- TSPI(t) | to-complete schedule performance index
```

TSPI(t) = (10 − 4.5) ÷ (10 − 6) = 5.5 ÷ 4 = 1.375.

To finish in month 10, the remaining 5.5 months of planned work must be done in 4 months, 37.5 % faster than planned, by a team that has so far worked at 75 % of the planned rate. Lipke and others have observed that a TSPI(t) above about 1.1 is rarely achieved without a real change, such as more resources, a different method or reduced scope. The calculator flags it.

```figure
type: compare
title: Where the project stands at month 6
cols: Value | What it means
caption: This is an illustration. Both the schedule and the cost forecasts point the same way.
- SPI(t) | 0.75 | working at three-quarters of the planned rate
- Forecast duration | 13.3 months | about 3.3 months late at the current pace
- * TSPI(t) | 1.375 | on time needs the rest to go 37.5 % faster
- CPI and cost forecast | 0.906; A$1.325 million | about A$125,000 over budget
```

## Cost and schedule together

The cost performance index is 480,000 ÷ 530,000 = 0.906, so the cost forecast is BAC ÷ CPI = 1,200,000 ÷ 0.906 = A$1.325 million. A late project often costs more too, because time-related costs, such as supervision, site facilities and hired equipment, run for longer. A forecast that assumes the cost efficiency continues but the time does not stretch will understate the final cost.

## Hannah's report

Hannah reports to the steering committee: the project is 1.5 months behind, forecast to finish in month 13 to 14 at the current pace, and finishing in month 10 would need a 37.5 % improvement in productivity. She asks the committee to choose between accepting a revised date, adding a second commissioning crew, or deferring the non-essential reporting module.

## Common mistakes

- Forecasting from the cost-based SPI late in the project.
- Presenting only the optimistic forecast.
- Committing to the original date when TSPI(t) shows it is out of reach.

## Bringing it together

Earned schedule gives a forecast date and a test of whether the plan can recover. Chapter 5 covers the checks that keep these numbers honest.

---

*Source: KEVOS notes on earned schedule. This chapter is general information.*
