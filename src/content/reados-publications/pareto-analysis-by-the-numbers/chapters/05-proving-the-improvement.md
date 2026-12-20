---
book: pareto-analysis-by-the-numbers
chapterSlug: proving-the-improvement
order: 5
title: "Proving the improvement"
description: "Compare before and after Pareto counts as rates per unit, test whether the change is larger than chance, and check that the problem has not simply moved to another category."
draft: false
---

Two weeks after the new guide rail went on the labeller, Priya repeats the count. The rejects are down from 341 to 238 in the six categories that were costed. Everyone is pleased. Priya is cautious: the second fortnight had a public holiday and produced fewer bottles, and some categories went up. Is the improvement real?

This is an illustration, continuing the fictional Harbourline study.

## Compare rates, not counts

Fewer bottles made means fewer chances to reject one. Comparing raw counts between periods of different output flatters or punishes the second period for reasons that have nothing to do with the fix. The fair comparison is a rate per unit produced.

| Category | Before | Rate before per 1,000 | After | Rate after per 1,000 | Change in rate |
| --- | --- | --- | --- | --- | --- |
| 1. Label misaligned (target) | 148 | 2.846 | 52 | 1.083 | −61.9 % |
| 2. Seal leak | 96 | 1.846 | 90 | 1.875 | +1.6 % |
| 3. Short fill | 41 | 0.788 | 44 | 0.917 | +16.3 % |
| 4. Carton crushed | 27 | 0.519 | 25 | 0.521 | +0.3 % |
| 5. Wrong date code | 18 | 0.346 | 15 | 0.313 | −9.7 % |
| 6. Cap missing | 11 | 0.212 | 12 | 0.250 | +18.2 % |
| Total | 341 | 6.558 | 238 | 4.958 | −24.4 % |

The first period produced 52,000 bottles and the second 48,000. The overall reject rate fell from 6.558 to 4.958 per 1,000 bottles, a fall of 24.4 %. Label misalignment fell by 61.9 %. Short fills and missing caps rose, but from small numbers.

## Is it more than chance?

Reject counts vary from fortnight to fortnight even when nothing changes. The question is whether a fall of this size could easily happen by chance. A standard way to answer it for counts of events uses a neat property of random events occurring at a steady rate: if the rate did not change, then out of all the events in both periods together, each one is as likely to fall in the second period as that period's share of the output.

```figure
type: formula
title: Testing two counts of events
formula: p = units after ÷ (units before + units after)
formula: z = (count after − C × p) ÷ √(C × p × (1 − p))
caption: C is the total count in both periods. If the rate is unchanged, the count after is binomial with probability p, and z is its normal approximation. A change is called real when z lies beyond about ±1.96 for 95 % confidence.
- C | count before + count after
- z | how many standard deviations the count after lies from what an unchanged rate would give
```

For the total: C = 341 + 238 = 579 and p = 48,000 ÷ 100,000 = 0.48. An unchanged rate would give 579 × 0.48 = 277.9 rejects after, with a standard deviation of √(579 × 0.48 × 0.52) = 12.02. The actual 238 is 39.9 below that: z = −3.32. The two-sided p-value is about 0.0009, so a fall this large would happen by chance less than once in a thousand comparisons. The improvement is confirmed at 95 % confidence, and at 99 % too.

## The target and everything else

The overall test answers "did the line get better?" Two more questions matter.

**Did the targeted category fall?** For label misalignment, C = 200, the expected count after is 96, the standard deviation 7.07 and the actual 52: z = −6.23. The fix did what it was meant to.

**Did the problem move?** Fixing one category sometimes pushes defects into another: a tighter labeller might crush more cartons, or operators busy with a new adjustment might miss caps. Adding all the other categories together, the rejects went from 193 to 186, a rate change of +4.4 %, with z = +0.42. That is well within chance. The rises in short fills and missing caps are noise at these numbers, though Priya will keep an eye on them.

The KEVOS® [Pareto before and after](/tools/pareto-before-after/) calculator runs all three tests and lists every category's rate and z.

```figure
type: decision
title: Reading the before and after result
caption: This is an illustration. Harbourline's result is the first row.
- * Total falls beyond chance, others do not rise | The improvement is real and did not move the problem | Standardise the fix
- Total falls, others rise beyond chance | The fix moved part of the problem elsewhere | Investigate the rising categories
- No change beyond chance | Not yet proven either way | Keep counting or look again at the fix
- Total rises beyond chance | Something got worse | Check the change and other process changes
```

## When the result is not clear

Suppose the after count for seal leaks had been 160 instead of 90. The total after would have been 308 against the 311.5 an unchanged rate would give: z = −0.28, no confirmed change, while the other categories together would have risen sharply (z = +3.82). The fix would have looked like a failure overall, yet the target fell. That pattern says the change moved the problem rather than solved it, or that something else changed at the same time. Either way, the team would investigate before declaring success.

"No confirmed change" does not prove a fix failed. Small improvements need more data to show. If the result is borderline, count for another period rather than claiming victory or abandoning the change.

## Limits of the test

- It assumes events occur independently at a steady rate within each period. A trend or a special cause inside a period breaks that assumption; plotting each period on a control chart for counts is the proper check.
- The normal approximation is rough with fewer than about 20 events in a comparison; use an exact binomial test then.
- It cannot say why the rate changed. Other changes made at the same time, such as a new label supplier, will be credited to the fix unless they are recorded and considered.

## Common mistakes

- Comparing raw counts from periods with different output.
- Declaring success from one good week.
- Looking only at the targeted category and missing a rise elsewhere.
- Running the test on a period that contained another process change.

## Questions to ask

- Were the units produced recorded for both periods?
- Did anything else change between the periods?
- Did the other categories rise beyond chance?
- Is the new method written into the work instructions so the gain holds?

## Bringing it together

Harbourline's fix is confirmed: the overall reject rate fell by 24.4 %, the label category by 61.9 %, and nothing else rose beyond chance. The guide rail inspection goes into the preventive maintenance plan, and the team turns to date codes and seal leaks. The last chapter takes the Pareto idea off the production line.

---

*Source: KEVOS notes on Pareto analysis, drawing on Montgomery (2019) for defect rates and control charts for counts. The conditional test of two Poisson counts is a standard statistical method. This chapter is general information.*
