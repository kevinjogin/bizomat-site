---
book: critical-chain-scheduling-by-the-numbers
chapterSlug: managing-with-buffer-zones
order: 4
title: "Managing with buffer zones"
description: "Report buffer use against chain progress: green, yellow and red zones by thirds, the burn ratio, the fever chart idea and the recovery actions each zone calls for."
draft: false
---

On aggressive durations, about half the tasks will overrun, so a single overrun is not news. What matters is whether, together, they are eating the project buffer faster than the chain is being completed. Buffer management turns that into a short report at each regular status meeting, about once a week.

This is an illustration, continuing the fictional packaging line in Toowoomba.

## What "buffer used" means

At each status report, every task owner on the chain gives a remaining-duration estimate for their task: how many working days until it is done, as of now. From those, Rachel forecasts when the chain will finish. **Buffer used** is the number of days by which that forecast is later than the aggressive chain of 42 days. **Chain complete** is the share of the chain's aggressive duration that is done.

Two ratios follow:

- **% buffer used** = 100 × buffer used ÷ project buffer;
- **burn ratio** = % buffer used ÷ % chain complete.

A burn ratio of 1 means the buffer is being used at the same pace as the chain progresses, so it would run out just as the chain finishes. Below 1 is comfortable; above 1, the buffer runs out first if the trend continues.

## The zones

The simplest rule divides the buffer into thirds:

- **Green**, up to a third used: no action.
- **Yellow**, between a third and two thirds: plan a recovery action and be ready to use it.
- **Red**, over two thirds: carry out the recovery action now.

Many teams let the zone limits rise as the chain progresses, since a third of the buffer used is alarming at 10 % complete and normal at 60 %. A plot of % buffer used against % chain complete, with the zones drawn on it, is called a **fever chart**. The calculator uses the plain thirds and adds the burn ratio, which gives a similar early signal to the sloping zones.

## Rachel's reports

| Report | Chain complete | Buffer used (days) | % buffer used | Burn ratio | Zone |
| --- | --- | --- | --- | --- | --- |
| 1 | 10 % | 0.8 | 6.2 % | 0.62 | green |
| 2 | 20 % | 1.6 | 12.4 % | 0.62 | green |
| 3 | 30 % | 3.4 | 26.3 % | 0.88 | green |
| 4 | 40 % | 6.0 | 46.4 % | 1.16 | yellow |
| 5 | 55 % | 6.9 | 53.4 % | 0.97 | yellow |
| 6 | 70 % | 7.6 | 58.8 % | 0.84 | yellow |
| 7 | 85 % | 8.4 | 65.0 % | 0.76 | yellow |
| 8 | 100 % | 9.0 | 69.6 % | 0.70 | chain done |

At report 4, during the wiring (D), the switchboard supplier is late with a motor control panel. The [critical chain buffers](/tools/critical-chain-buffers/) calculator, with 40 % of the chain complete and 6 days of a 12.92-day buffer used, reports 46.4 % of the buffer used, the yellow zone and a burn ratio of 1.16, with the warning that at this rate the buffer runs out before the end. With 2 days used it would have been 15.5 % and green; with 10 days, 77.4 % and red.

```figure
type: gauge
title: Project buffer at report 4
min: 0
max: 100
value: 46.4
unit: % used
label: report 4
caption: This is an illustration. 6 days of the 12.92-day root square buffer are used with 40 % of the chain complete, a burn ratio of 1.16.
- 0 | 33.3 | Green: no action
- 33.3 | 66.7 | Yellow: plan recovery
- 66.7 | 100 | Red: act now
```

## Recovery actions

Yellow means plan, not panic. Rachel's team lists actions before it needs them:

- The electrical contractor can wire the panel's field cabling before the panel arrives, so the panel only needs terminating.
- The integrator can load and test the control software on a test bench at its office, shortening commissioning (E).
- The fitters can work a Saturday.

Rachel takes the first two at once, because they cost little, and holds the Saturday in reserve. By report 5 the burn ratio is back below 1, and it keeps falling.

## The finish

The chain is complete at report 8 with 9.0 days of buffer used, so the line runs on day 42 + 9 = 51, with 3.92 days of buffer unused and 9 days before the deadline. The buffer was 69.6 % used at the end, which is exactly what a buffer is for: it absorbed the panel delay and the ordinary overruns without a single date changing for the customer.

## Keeping the report short

Each report fits on one page: the fever chart point, the burn ratio, the task that is consuming buffer, and the recovery action in hand. Task owners report remaining days, not % complete, because remaining days are what the forecast needs and are harder to round in their own favour. For readers who also run earned value, *Earned Schedule by the Numbers* gives a separate time-based view of progress.

## Common mistakes

- Reporting individual task overruns as failures.
- Waiting for red before planning recovery.
- Acting on a single yellow point that is already falling, or ignoring a green point with a rising burn ratio early in the project.

## Exercise

At 20 % of the chain complete, 4 days of the 12.92-day buffer have been used. Which zone is it, and should Rachel worry?

*Answer:* 4 ÷ 12.92 = 31.0 % used: green, as the calculator confirms. But the burn ratio is 31.0 ÷ 20 = 1.55, so the buffer is going much faster than the chain. Rachel should plan a recovery action now, even though the zone is still green.

## Bringing it together

Rachel managed the project by one number, the buffer, read against progress. The line ran 9 days early. Chapter 5 asks what it takes for an organisation to work this way.

---

*Source: KEVOS notes on critical chain scheduling. This chapter is general information.*
