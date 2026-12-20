---
book: earned-schedule-by-the-numbers
chapterSlug: when-dollars-measure-time
order: 1
title: "When dollars measure time"
description: "Review planned value, earned value and actual cost, and see why cost-based schedule variance and SPI return to perfect at the end of every late project."
draft: false
---

Earned value management compares three numbers at each status date:

- **Planned value (PV):** the budget for the work that was scheduled to be done by now.
- **Earned value (EV):** the budget for the work that has actually been done.
- **Actual cost (AC):** what that work cost.

From these come the familiar indicators. Cost variance is EV − AC and the cost performance index CPI = EV ÷ AC. Schedule variance is SV = EV − PV and the schedule performance index SPI = EV ÷ PV.

## The case

This is an illustration. Hannah's project has a budget at completion (BAC) of A$1.2 million over ten months. Its baseline cumulative planned value is:

| Month | Planned value | Share of budget |
| --- | --- | --- |
| 1 | A$50,000 | 4.2 % |
| 2 | A$130,000 | 10.8 % |
| 3 | A$250,000 | 20.8 % |
| 4 | A$400,000 | 33.3 % |
| 5 | A$560,000 | 46.7 % |
| 6 | A$720,000 | 60.0 % |
| 7 | A$870,000 | 72.5 % |
| 8 | A$1,000,000 | 83.3 % |
| 9 | A$1,110,000 | 92.5 % |
| 10 | A$1,200,000 | 100 % |

At the end of month 6, progress measurement gives EV = A$480,000 and the ledger AC = A$530,000.

## The cost-based schedule measures

SV = 480,000 − 720,000 = −A$240,000 and SPI = 480,000 ÷ 720,000 = 0.667. The project has done two-thirds of the work it planned. But "−A$240,000" is an odd way to describe lateness. How many months late is that? The dollar figure does not say.

## The end-of-project problem

There is a deeper problem. When the project finally finishes, all the planned work has been earned, so EV = BAC and also PV = BAC. Then SV = 0 and SPI = 1.00, whether the project finished on time or months late. As a late project approaches completion, its SPI climbs back towards 1 and its SV towards zero, and the indicators stop warning just when the finish date matters most.

```figure
type: compare
title: Cost-based SPI as Hannah's project runs late
cols: SPI from dollars | What has really happened
caption: This is an illustration. If the project keeps its current pace, the cost-based SPI rises towards 1 while the lateness grows.
- Month 6 | 0.667 | about 1.5 months behind
- Month 10 | 0.800 | about 2.3 months behind
- Month 12, finished | 1.000 | 2 months late
```

## Common mistakes

- Reporting schedule variance in dollars to people who need a date.
- Reading an improving SPI late in the project as recovery.
- Using SPI to forecast a finish date late in a project, when it has lost its meaning.

## Bringing it together

The data are sound; the schedule measures need to be expressed in time. Chapter 2 calculates earned schedule.

---

*Source: KEVOS notes on earned schedule. This chapter is general information.*
