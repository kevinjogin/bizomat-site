---
book: pareto-analysis-by-the-numbers
chapterSlug: drilling-down-and-stratifying
order: 4
title: "Drilling down and stratifying"
description: "Break the largest category into a second Pareto table, stratify by welder, shift or machine, and hand the result to cause analysis."
draft: false
---

A first Pareto table says which category to study. It rarely says what to do. The next step is to break that category down further, by where, when or how the defects occurred, until the pattern points to a cause.

This is an illustration, continuing the fictional fabrication shop.

## A second-level Pareto table

Priya takes the 48 porosity defects and sorts them by the station where the weld was made:

| Station | Porosity defects | Share | Cumulative |
| --- | --- | --- | --- |
| Bay 3 (near the roller door) | 27 | 56.3 % | 56.3 % |
| Bay 1 | 9 | 18.8 % | 75.0 % |
| Bay 2 | 7 | 14.6 % | 89.6 % |
| Bay 4 | 5 | 10.4 % | 100 % |

More than half the porosity comes from one bay. Bay 3 is next to the roller door, which stays open in the afternoon for deliveries. A draught across the weld can blow away the shielding gas and let air reach the molten metal, which is a well-known cause of porosity in gas-shielded welding.

## Stratifying by time

She sorts Bay 3's 27 defects by shift: 22 occurred on the afternoon shift, when the door is open, and 5 in the morning. The pattern now points strongly to draughts. It does not prove the cause, but it tells the supervisor what to test: screen the bay, check gas flow rates and compare the next fortnight's results.

```figure
type: tree
title: Drilling down into porosity
caption: This is an illustration. Each level narrows the search until it reaches something that can be tested.
- All defects | 136 in the month
  - Porosity | 48
    - * Bay 3 | 27
      - * Afternoon shift | 22, roller door open
      - Morning shift | 5
    - Other bays | 21
  - Other categories | 88
```

## Useful ways to stratify

| Stratify by | What it can reveal |
| --- | --- |
| Station, machine or bay | equipment or environment problems |
| Shift or time of day | conditions that change during the day, fatigue, supervision |
| Operator or welder | training needs (handle with care and in confidence) |
| Material batch or supplier | incoming quality problems |
| Product or job | design or drawing problems |
| Weld position or process | technique and procedure problems |

Stratify by one factor at a time and keep the counts in the same categories as the first table. Stratifying by welder needs particular care: the aim is to find where training or equipment would help, not to blame individuals, and small counts per person can mislead.

## When the data are flat

Sometimes the first Pareto table shows no dominant category. That is a finding in itself. It may mean:

- the categories are too fine, so similar defects are split across several bars;
- a common cause, such as a poorly maintained machine or an unclear procedure, produces defects of several types;
- the process is generally capable and the remaining defects are random.

Regroup the categories, stratify by machine or shift, or move to a control chart to see whether the process is stable.

## Pareto and the other quality tools

Pareto analysis sits between data collection and cause analysis. A check sheet produces the counts; the Pareto table chooses the category; stratification narrows the search; a cause-and-effect diagram or a five-whys session lists possible causes; a small trial tests the most likely one; and a control chart or a second Pareto table confirms the result.

## Common mistakes

- Stopping at the first table and assigning the whole category to a team without narrowing it.
- Stratifying by many factors at once until every cell holds one or two defects.
- Mistaking a pattern for proof; a trial is still needed.

## Bringing it together

Porosity at Bay 3 on the afternoon shift is a specific, testable target. The supervisor fits a welding screen and a self-closing curtain at the roller door. Chapter 5 shows how Priya checks whether it worked.

---

*Source: KEVOS notes on Pareto analysis. This chapter is general information.*
