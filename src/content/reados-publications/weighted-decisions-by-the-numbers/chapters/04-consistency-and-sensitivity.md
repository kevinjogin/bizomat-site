---
book: weighted-decisions-by-the-numbers
chapterSlug: consistency-and-sensitivity
order: 4
title: "Consistency and sensitivity"
description: "Measure whether pairwise judgements agree with each other, find the one that does not, and test how far a weight or score must move before the ranking changes."
draft: false
---

Daniel now has a ranking: Machine C first with 7.23 points, Machine A second with 7.07. Before he takes it to the owner he wants answers to two questions. Do the team's judgements agree with one another? And is a lead of 0.16 points large enough to act on?

This is an illustration, continuing the fictional laser cutter decision.

## Measuring consistency

If cost is three times as important as quality, and quality five times as important as delivery, a perfectly consistent team would rate cost fifteen times as important as delivery. The scale stops at 9, and people are not perfectly consistent, so some disagreement is normal. The question is how much.

```figure
type: formula
title: Consistency index and consistency ratio
formula: CI = (λmax − n) ÷ (n − 1)
formula: CR = CI ÷ RI
caption: n is the number of criteria and λmax the principal eigenvalue from Chapter 3. RI is the average index of randomly filled matrices of the same size, 0.90 for four criteria in Saaty's table. A ratio of 0.10 or less is conventionally acceptable.
- CI | consistency index
- CR | consistency ratio
- RI | random index
```

For Daniel's matrix, λmax = 4.117. So CI = (4.117 − 4) ÷ 3 = 0.039 and CR = 0.039 ÷ 0.90 = 0.043. That is well inside 0.10: the six judgements broadly agree.

## Finding a faulty judgement

Suppose a team member had entered "quality compared with service" as 1/3 instead of 3, saying service matters more than quality, while every other judgement still says quality outranks service through its relation to cost and delivery. The KEVOS® [weighted decision matrix](/tools/ahp-decision-matrix/) calculator then reports λmax = 4.414 and a consistency ratio of 0.153, above the limit, and flags the comparisons for review.

To find the culprit, look for the judgement that most disagrees with the path through a third criterion. Cost to service directly is 5; cost to quality to service is 3 × 1/3 = 1. Those disagree by a factor of five. Cost to quality to service with the original value of 3 is 9, much closer to the direct 5. The team checks the entry, finds the typing error, and the ratio returns to 0.043.

Never fix an inconsistency by adjusting the weights directly. Return to the judgement, discuss it, and change it only if the team agrees it was wrong.

## How close is the decision?

A lead of 0.16 points on a 10-point scale is small. Daniel asks two kinds of what-if questions.

**How much would a weight have to change?** If the cost weight rose and the other three shrank in proportion, Machine A would draw level with Machine C when cost reached about 62.5 per cent, up from 56.5. That is six percentage points, a shift a reasonable person could argue for. The ranking is sensitive to how much cost matters.

**How much would a score have to change?** If Machine A's service score rose from 5 to 7, for example because its supplier agreed to station a technician in the region, A's weighted score would rise by 2 × 0.118 = 0.235 to 7.30, overtaking C at 7.23. Equally, if Machine C's cost score were 6 instead of 7, C would fall to 6.66 and A would lead clearly.

The calculator flags any lead under half a point, as a prompt to do exactly this kind of test.

```figure
type: compare
title: What would change the ranking
cols: Change | Machine A | Machine C | First
rowhead: Case
- Base case | none | 7.07 | 7.23 | C
- Cost weight to 62.5 per cent | others scaled down | 7.20 | 7.20 | tie
- * A's service score 5 to 7 | regional technician | 7.30 | 7.23 | A
- C's cost score 7 to 6 | higher lifecycle cost | 7.07 | 6.66 | A
caption: This is an illustration. Scores are weighted totals on the 0 to 10 scale with the eigenvector weights from Chapter 3.
```

## What sensitivity tells you

Sensitivity analysis does not choose for you. It shows where the decision is fragile, and therefore where better evidence would be worth having. Daniel's analysis says the choice between A and C turns on two things: how much weight cost deserves, and how good Machine A's service would really be. Machine B is not close on any reasonable change; it can be set aside.

Daniel asks Machine A's supplier for a written service commitment and asks the accountant to recheck both machines' seven-year cost estimates. A week of work on two specific questions is worth more than another meeting about the whole decision.

## Common mistakes

- Treating the first-ranked option as the answer when its lead is smaller than the uncertainty in the scores.
- Running sensitivity on every input at once, so that nothing can be learned from it. Change one thing at a time.
- Ignoring the consistency ratio, or chasing a ratio of zero. Some inconsistency is human; a ratio well above 0.10 needs attention.
- Changing the weights after seeing the scores without recording why.

## Questions to ask

- Is the consistency ratio within the agreed limit, and if not, which judgement is responsible?
- How far would the leading weight have to move to change the ranking?
- Which single score, if wrong, would change the decision, and how good is its evidence?
- Can any option be eliminated because no plausible change brings it close?

## Bringing it together

The judgements are consistent, the ranking favours Machine C, and the decision depends on two checkable facts. Chapter 5 turns the analysis into a recommendation the owner can approve.

---

*Source: KEVOS notes on the analytic hierarchy process, drawing on Saaty (1980, 1990). This chapter is general information.*
