---
book: earned-schedule-by-the-numbers
chapterSlug: using-earned-schedule-well
order: 5
title: "Using earned schedule well"
description: "Check earned schedule against the critical path, watch for work done out of sequence, handle rebaselining, and set up reporting that keeps the indicators meaningful."
draft: false
---

Earned schedule is a summary of the whole project, and like every summary it can hide important detail. These checks make it trustworthy.

This is an illustration, continuing the fictional water treatment project.

## Check the critical path

Earned value counts the budget of any work completed, wherever it sits in the schedule. A project can earn value quickly on easy, non-critical work while the critical path slips, and earned schedule will look better than reality. The reverse also happens.

At every report, compare SV(t) with the float on the critical path from the schedule itself. If the critical path is three weeks late and SV(t) shows two weeks, the critical path is the truth for the finish date. Earned schedule is best used as an independent check on the schedule, and as an early warning when the two disagree.

## Work done out of sequence

When work is done earlier than planned while planned work is left undone, earned value may be counted for work that will need rework once its predecessors are finished. Lipke proposed a measure of how closely the work done follows the plan, called schedule adherence, for this. A simpler practical check is to list the work packages with earned value but incomplete predecessors and ask whether any of their value is at risk.

## Rebaselining

Earned schedule is measured against the baseline planned value curve. If the baseline is changed, ES changes too. Record each approved baseline change, with its date and reason, and report against the current approved baseline, keeping the original for comparison. Never adjust the baseline to make the indicators look better.

## Reporting

```figure
type: checklist
title: An earned schedule report that people can trust
caption: The open item is the one most often skipped. Without it, a good SPI(t) can hide a late critical path.
- x SV(t) in periods and SPI(t) | the headline schedule position
- x Forecast duration, at current pace and at plan | a range, not one date
- x TSPI(t) | whether on-time completion is realistic
- x Cost indicators and forecast | CPI and estimate at completion
- ? Critical path float from the schedule | the check on everything above
```

Plot SPI(t) and SV(t) over time. A single report is a snapshot; a trend shows whether corrective actions are working. Report in the period that the project plans in, usually weeks or months, and keep it consistent.

## Exercise

At the end of month 8, Hannah's project has earned A$700,000 and spent A$780,000. Calculate ES, SPI(t), the forecast duration and TSPI(t).

*Guidance:* months 1 to 5 are at or below A$700,000 (A$560,000), so C = 5 and ES = 5 + (700,000 − 560,000) ÷ (720,000 − 560,000) = 5.875 months. SPI(t) = 5.875 ÷ 8 = 0.734, the forecast is 10 ÷ 0.734 = 13.6 months, and TSPI(t) = (10 − 5.875) ÷ (10 − 8) = 2.06: finishing in month 10 is now out of reach.

## Common mistakes

- Treating earned schedule as a replacement for the critical path schedule.
- Rebaselining without recording it.
- Reporting indicators without the actions they call for.

## Bringing it together

Earned schedule turns earned value data into dates. Used beside the critical path and reported as a trend, it gives sponsors an honest view of when a project will finish and whether the plan to recover is credible.

---

*Source: KEVOS notes on earned schedule. This chapter is general information.*
