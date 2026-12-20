---
book: weighted-decisions-by-the-numbers
chapterSlug: pairwise-comparison-weights
order: 3
title: "Weights from pairwise comparison"
description: "Compare criteria two at a time on the 1 to 9 scale, build the comparison matrix and turn it into weights by hand and with a calculator."
draft: false
---

When Daniel asked his team for percentage weights, they negotiated. When he asks a simpler question, "is cost more important than service, and by how much?", they answer quickly and mostly agree. Pairwise comparison builds weights from many such small judgements. It is the core of the analytic hierarchy process described by Thomas Saaty.

This is an illustration, continuing the fictional laser cutter decision.

## The comparison scale

Each pair of criteria is compared on a scale from 1 to 9.

| Value | Meaning |
| --- | --- |
| 1 | Equally important |
| 3 | The first is moderately more important |
| 5 | The first is strongly more important |
| 7 | The first is very strongly more important |
| 9 | The first is extremely more important |
| 2, 4, 6, 8 | Between the neighbouring descriptions |
| 1/3, 1/5 … | The second is more important, by the reciprocal amount |

With four criteria there are six pairs. Daniel's team agrees:

| Pair | Judgement |
| --- | --- |
| Cost compared with quality | 3 |
| Cost compared with service | 5 |
| Cost compared with delivery | 7 |
| Quality compared with service | 3 |
| Quality compared with delivery | 5 |
| Service compared with delivery | 3 |

## The comparison matrix

Put the judgements in a square matrix. The entry in row i, column j says how much more important criterion i is than criterion j. The diagonal is 1, and each entry below the diagonal is the reciprocal of its mirror above.

| | Cost | Quality | Service | Delivery |
| --- | --- | --- | --- | --- |
| Cost | 1 | 3 | 5 | 7 |
| Quality | 1/3 | 1 | 3 | 5 |
| Service | 1/5 | 1/3 | 1 | 3 |
| Delivery | 1/7 | 1/5 | 1/3 | 1 |

## Weights by hand: the geometric mean

A good hand method takes the geometric mean of each row and normalises the results to add up to 1.

- Cost: (1 × 3 × 5 × 7)^(1/4) = 105^(1/4) = 3.201
- Quality: (1/3 × 1 × 3 × 5)^(1/4) = 5^(1/4) = 1.495
- Service: (1/5 × 1/3 × 1 × 3)^(1/4) = 0.2^(1/4) = 0.669
- Delivery: (1/7 × 1/5 × 1/3 × 1)^(1/4) = (1/105)^(1/4) = 0.312

The sum is 5.678, so the weights are 56.4, 26.3, 11.8 and 5.5 per cent.

## Weights by the eigenvector

Saaty's method takes the weights as the principal eigenvector of the matrix: the set of weights w for which multiplying the matrix by w gives a multiple of w. In practice it is found by multiplying the matrix by a trial set of weights, normalising, and repeating until the weights stop changing.

```figure
type: formula
title: Principal eigenvector weights
formula: A w = λmax w, with w₁ + w₂ + w₃ + w₄ = 1
caption: A is the comparison matrix, w the weights and λmax the largest eigenvalue. For a perfectly consistent matrix λmax equals the number of criteria; inconsistency makes it larger.
- A | comparison matrix
- w | weights
- λmax | principal eigenvalue
```

For Daniel's matrix the KEVOS® [weighted decision matrix](/tools/ahp-decision-matrix/) calculator returns weights of 56.5, 26.2, 11.8 and 5.5 per cent. The geometric mean was within about one percentage point, which is typical when judgements are reasonably consistent.

## The weighted scores

With the eigenvector weights and the scores from Chapter 2:

- Machine A: 0.565 × 8 + 0.262 × 6 + 0.118 × 5 + 0.055 × 7 = 7.07
- Machine B: 0.565 × 6 + 0.262 × 9 + 0.118 × 7 + 0.055 × 5 = 6.85
- Machine C: 0.565 × 7 + 0.262 × 7 + 0.118 × 8 + 0.055 × 9 = 7.23

(The calculator works with unrounded weights and reports 7.068, 6.849 and 7.228.) Machine C still ranks first, but its lead over A has narrowed from 0.32 points with the negotiated weights to 0.16 points. Cost carries more weight than the team's percentages gave it, which helps the cheaper Machine A.

## Why pairwise comparison helps

Each question is small and concrete, so people can answer it from experience. The six answers over-determine the four weights: three would be enough in principle, so the extra answers act as a check. Chapter 4 uses that check to measure consistency. And the record of six judgements is easier to defend than four percentages: anyone who disagrees can point to the specific comparison they would change.

## Common mistakes

- Comparing options instead of criteria at this stage. Weights describe the business, not the machines.
- Entering a judgement the wrong way round. "Service compared with delivery is 3" means service matters more; the reciprocal would reverse it.
- Using the extreme values 7 to 9 for ordinary differences, which concentrates almost all the weight on one criterion.
- Letting the person with the favourite option make the comparisons alone. Agree them as a group, before the scores are known if possible.

## Bringing it together

Six judgements produce weights of 56.5, 26.2, 11.8 and 5.5 per cent and keep Machine C in first place by a narrow margin. Whether those judgements hang together, and whether a margin of 0.16 points is enough to act on, are the subjects of Chapter 4.

---

*Source: KEVOS notes on the analytic hierarchy process, drawing on Saaty (1980, 1990). This chapter is general information.*
