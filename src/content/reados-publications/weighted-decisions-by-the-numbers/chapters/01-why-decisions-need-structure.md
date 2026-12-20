---
book: weighted-decisions-by-the-numbers
chapterSlug: why-decisions-need-structure
order: 1
title: "Why decisions need structure"
description: "See how unstructured choices go wrong, and how a weighted decision matrix separates what matters from how well each option performs."
draft: false
---

Daniel manages operations at a sheet metal business that has outgrown its laser cutter. Three suppliers have quoted. The sales manager likes the machine with the fastest cutting head, the accountant likes the cheapest, and the maintenance lead likes the supplier with a technician in town. Each argument is reasonable. Each person is weighting a different criterion without saying so.

This is an illustration. The business, suppliers and numbers are invented.

## How unstructured decisions fail

Discussions like Daniel's tend to fail in predictable ways. The first option discussed becomes the reference that the others are measured against. A single striking fact, such as a famous brand or one bad service experience, outweighs a dozen ordinary ones. People argue about scores when they actually disagree about weights, so the argument never ends. And when the decision is reviewed a year later, nobody can reconstruct why it was made.

Structure does not remove judgement. It puts each judgement where it can be seen and challenged.

## Two separate questions

A weighted decision matrix splits the choice into two questions that are easy to confuse.

1. **How much does each criterion matter?** This is the weight. It is a statement about the business, not about any option, and it should be agreed before the options are scored.
2. **How well does each option perform on each criterion?** This is the score. It is a statement about evidence: test cuts, quotes, references.

The weighted score of an option is the sum of weight times score across the criteria.

```figure
type: formula
title: Weighted score of an option
formula: Weighted score = w₁s₁ + w₂s₂ + … + wₙsₙ
caption: wᵢ is the weight of criterion i, with the weights adding up to 1, and sᵢ is the option's score on criterion i on a scale fixed in advance, here 0 to 10.
- wᵢ | weight of criterion i
- sᵢ | score on criterion i
```

## A first matrix

Daniel's team agrees four criteria: lifecycle cost over seven years, cut quality and capability, local service support, and delivery time. As a first attempt they assign weights directly: 50, 30, 12 and 8 per cent. They score each machine from 0 to 10.

| Criterion | Weight | Machine A | Machine B | Machine C |
| --- | --- | --- | --- | --- |
| Lifecycle cost | 0.50 | 8 | 6 | 7 |
| Cut quality and capability | 0.30 | 6 | 9 | 7 |
| Service support | 0.12 | 5 | 7 | 8 |
| Delivery time | 0.08 | 7 | 5 | 9 |

Machine A: 0.50 × 8 + 0.30 × 6 + 0.12 × 5 + 0.08 × 7 = 4.00 + 1.80 + 0.60 + 0.56 = 6.96.
Machine B: 3.00 + 2.70 + 0.84 + 0.40 = 6.94.
Machine C: 3.50 + 2.10 + 0.96 + 0.72 = 7.28.

Machine C leads. Already the discussion has changed. The sales manager can see that B's excellent cut quality is valued, but not enough to outweigh its cost and delivery. The accountant can see that A's low cost almost carries it. The argument has moved to two questions that can be investigated: are the weights right, and is the evidence behind each score sound?

## Where direct weights fall short

Asking a group for percentages invites round numbers and horse-trading. Someone proposes 50 per cent for cost, someone else 40, and the meeting settles on 45 because it is in the middle. Nobody checks whether "cost is about four times as important as service" agrees with the percentages that were written down. Chapter 3 replaces direct weighting with pairwise comparison, which asks easier questions and checks the answers for consistency.

## How this applies to a small Australian business

A matrix is worth building whenever a decision is expensive to reverse, involves several people, or may need to be explained later, for example to a lender, a grant body or a board. For a small purchase it is overkill. For a machine, a software system, a site or a key supplier, an hour spent on structure can save months of regret.

## Common mistakes

- Scoring the options before agreeing the criteria and weights, then adjusting the weights until the favourite wins.
- Including criteria that measure the same thing twice, such as "price" and "value for money".
- Treating a must-have requirement as a weighted criterion, so that a machine that fails a safety requirement can still win on points.
- Presenting the winner without the scores and weights behind it.

## Bringing it together

Daniel's first matrix gives Machine C a narrow lead and turns a debate about preferences into two answerable questions. Chapter 2 builds the criteria and scoring scales properly so that the scores mean what they claim.

---

*Source: KEVOS notes on structured decision making. This chapter is general information.*
