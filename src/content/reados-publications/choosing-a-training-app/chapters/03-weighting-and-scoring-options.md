---
book: choosing-a-training-app
chapterSlug: weighting-and-scoring-options
order: 3
title: "Weighting the criteria and scoring the options"
description: "Weight four criteria by pairwise comparison, check the judgements are consistent, score three shortlisted apps and read how close the result is."
draft: false
---

Saying that analysis matters more than safety is easy. Saying by how much is hard, and that is where most weighted scoring goes wrong. Pairwise comparison breaks the problem into small questions that are easier to answer honestly.

This is an illustration, continuing Nina's example.

## Pairwise comparison

Instead of assigning weights directly, Nina compares each pair of criteria on Saaty's 1 to 9 scale: 1 means equally important, 3 moderately more, 5 strongly more, 7 very strongly more and 9 extremely more, with reciprocals when the second criterion matters more.

```figure
type: compare
title: Nina's pairwise judgements
cols: Judgement | Value
caption: This is an illustration. Six comparisons cover every pair of four criteria.
- Analysis against sync and ease | moderately more important | 3
- Analysis against planning | strongly more important | 5
- Analysis against safety | very strongly more important | 7
- Sync and ease against planning | moderately more important | 3
- Sync and ease against safety | strongly more important | 5
- Planning against safety | moderately more important | 3
```

## Weights and consistency

The weights are the principal eigenvector of the comparison matrix. The KEVOS® [pairwise-weighted decision matrix](/tools/ahp-decision-matrix/) calculates them and checks how consistent the judgements are. If analysis is three times sync and sync three times planning, consistency would put analysis at nine times planning; Nina said five, which is a mild inconsistency. The consistency ratio measures how far the whole set strays from perfect consistency; below 0.10 is the conventional limit.

```figure
type: stats
title: Nina's criteria weights
caption: Calculated with the KEVOS® pairwise-weighted decision matrix. The consistency ratio of 0.043 is well within the 0.10 limit, so the judgements hang together.
- * 56.5 % | analysis
- 26.2 % | sync and ease of use
- 11.8 % | planning
- 5.5 % | safety
- 0.043 | consistency ratio
```

## Scoring the apps

Nina uses each app on a two-week trial and scores it from 0 to 10 on each criterion, writing down the evidence for each score.

```figure
type: compare
title: Nina's scores and the weighted result
cols: Analysis | Sync and ease | Planning | Safety | Weighted score
caption: Calculated with the KEVOS® calculator. App C ranks first, but only 0.16 points ahead of app A.
- App A | 8 | 6 | 5 | 7 | 7.07
- App B | 6 | 9 | 7 | 5 | 6.85
- * App C | 7 | 7 | 8 | 9 | 7.23
```

## Reading a close result

A lead of 0.16 points out of 10 is small. The calculator flags any lead under half a point. Two questions decide what to do with it.

First, is the ranking robust? If Nina's analysis score for app C were one point lower, app A would lead. A result that turns on one uncertain score is a tie in practice.

Second, what does the tie cost? Here price, left out of the scoring, becomes the tie-breaker. If app A is cheaper, or offers a free tier with everything she scored, it may be the better choice.

## Weights reflect the person

Nina's weights put safety last because she runs on busy, lit streets and her partner knows her routes. A runner who trains alone on remote trails might rank live tracking near the top, and the same three apps would then rank differently. Pairwise weights are personal and should be written down with the reasons, so the decision can be revisited when circumstances change.

## Bringing it together

Pairwise comparison gives Nina consistent weights led by analysis at 56.5 per cent. App C scores 7.23 and app A 7.07: too close to call on scores alone. Chapter 4 adds the checks that settle it.

---

*Source: KEVOS notes on pairwise-weighted decisions, applying Saaty's method. General information only.*
