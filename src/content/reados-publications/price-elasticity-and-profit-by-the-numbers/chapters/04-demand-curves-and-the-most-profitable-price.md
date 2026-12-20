---
book: price-elasticity-and-profit-by-the-numbers
chapterSlug: demand-curves-and-the-most-profitable-price
order: 4
title: "Demand curves and the most profitable price"
description: "Fit a straight-line or constant-elasticity demand curve through today's price and volume, find the most profitable price in each, and see why they disagree."
draft: false
---

An elasticity measured near today's price gives the slope of demand at one point. To predict volume at other prices you need a whole curve. Two shapes are common, both passing through today's price and volume with the measured elasticity. Close to today they agree; further away they can point to very different prices.

This is an illustration, continuing the fictional Kestrel case: A$50.00, 2,000 units a month, variable cost A$22.00, fixed costs A$30,000 and elasticity −1.6.

## The straight-line curve

A straight line assumes each extra dollar loses the same number of units.

```figure
type: formula
title: Straight-line demand through today's point
formula: Q = a − b × P
formula: b = −e × Q₀ ÷ P₀,  a = Q₀ + b × P₀
formula: P* = (a ÷ b + c) ÷ 2
caption: P* is the price that maximises (P − c) × Q − F on this line, where the slope of profit against price is zero.
- Q₀, P₀ | today's volume and price
- e | measured price elasticity at today's price
- b | units lost for each dollar of price
- a | volume the line predicts at a price of zero
- a ÷ b | the price at which the line predicts no sales
- c | variable cost per unit
```

For the rack, b = 1.6 × 2,000 ÷ 50 = 64 units for each dollar, and a = 2,000 + 64 × 50 = 5,200. The line predicts no sales at 5,200 ÷ 64 = A$81.25. The most profitable price is P* = (81.25 + 22) ÷ 2 = A$51.625, about A$51.63. At that price volume is 5,200 − 64 × 51.625 = 1,896 units and profit is 29.625 × 1,896 − 30,000 = A$26,169 a month, A$169 more than today.

## The constant-elasticity curve

The second shape keeps the elasticity the same at every price.

```figure
type: formula
title: Constant-elasticity demand and the Lerner rule
formula: Q = Q₀ × (P ÷ P₀)^e
formula: (P* − c) ÷ P* = −1 ÷ e,  so  P* = c × e ÷ (1 + e)
caption: The second line is Lerner's relation: at the most profitable price the contribution margin equals one over the size of the elasticity. It has a solution only when e is below −1.
- e | the constant elasticity, negative
- P* | the most profitable price
```

With e = −1.6, the best margin is 1 ÷ 1.6 = 62.5 %, and P* = 22 × (−1.6) ÷ (−0.6) = A$58.67. Volume there is 1,549 units and profit A$26,784 a month. The KEVOS® [price change and profit with price elasticity](/tools/price-elasticity-profit/) calculator gives both: A$51.63 and A$26,169 for the straight line, A$58.67 and A$26,784 for constant elasticity.

## Why the two curves disagree

On the straight line the elasticity is not constant. At any price it equals −b × P ÷ Q, so it grows in size as the price rises. At A$51.63 it is already −64 × 51.625 ÷ 1,896 = −1.74, and at A$58.67 about −2.60. Customers become more sensitive the higher the price goes, so the profit peak comes early. On the constant curve they never do, so the peak comes later.

```figure
type: line
title: Monthly profit at different prices under the two demand curves
x: Price, A$ excluding GST
y: Profit, A$ a month
legend: Straight line | Constant elasticity
mark: 50 | today
caption: Within about 5 % of today's price the curves differ by a few hundred dollars; at A$60 by more than A$5,000.
- 40 | 17520 | 21447
- 42.5 | 20840 | 23176
- 45 | 23360 | 24446
- 47.5 | 25080 | 25362
- 50 | 26000 | 26000
- 52.5 | 26120 | 26419
- 55 | 25440 | 26665
- 57.5 | 23960 | 26773
- 60 | 21680 | 26771
```

At +5 % the two predict 1,840 and 1,850 units. At A$60 they predict 1,360 and 1,494 units, and profits of A$21,680 and A$26,771. A 5 % trial cannot say which curve is right at A$60, because nobody has observed demand there. Both are extrapolations, and the further the price moves, the more the choice of shape drives the answer.

## When demand is inelastic

If the elasticity is between −1 and 0, the constant curve has no profit peak: every rise loses less volume, in percentage terms, than the price gains. With e = −0.8 the calculator reports no most profitable price in that model. The straight line still has one, at A$67.25, but that is 34.5 % above today's price and far outside any measured range. An inelastic estimate says a rise is likely to help, not how far to go.

## Using the models well

- Treat the model's best price as a direction. For Kestrel both curves say the price is somewhat low.
- Move in steps no larger than the range you have tested, measure, and refit.
- Far from today's price, prefer the straight line: its rising elasticity is the more cautious assumption.

## Common mistakes

- Reporting a single "optimal price" without saying which demand curve produced it.
- Applying the Lerner rule when demand is inelastic, where it has no solution.
- Moving the price far beyond the tested range on the strength of a model.
- Forgetting that the models assume competitors do not react.

## Exercise

Suppose the measured elasticity were −2.0. Find the most profitable price for the rack under each curve.

**Answer.** Straight line: b = 2.0 × 2,000 ÷ 50 = 80 and a = 2,000 + 80 × 50 = 6,000, so a ÷ b = 75 and P* = (75 + 22) ÷ 2 = A$48.50. Constant elasticity: P* = 22 × (−2.0) ÷ (−1.0) = A$44.00. Both now say the price is too high; the calculator agrees, with profits of A$26,180 and A$26,818.

## Bringing it together

A demand curve turns one elasticity into predictions at every price, and its shape matters more the further you move. Chapter 5 takes the numbers into real decisions.

---

*Source: KEVOS notes on pricing and contribution. This chapter is general information, not financial advice.*
