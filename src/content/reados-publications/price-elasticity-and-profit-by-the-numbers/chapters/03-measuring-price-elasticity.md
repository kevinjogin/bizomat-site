---
book: price-elasticity-and-profit-by-the-numbers
chapterSlug: measuring-price-elasticity
order: 3
title: "Measuring price elasticity"
description: "Define price elasticity of demand, measure it with your own price tests, sales history and controlled trials, and see why industry averages mislead."
draft: false
---

Chapter 2 set the bar: a 5 % rise on Kestrel's utensil rack can lose up to 8.20 % of volume. Whether it will lose more depends on the price elasticity of demand, the number most often guessed and least often measured.

This is an illustration, continuing the fictional Kestrel Steelware case.

## The definition

```figure
type: formula
title: Price elasticity of demand
formula: e = %ΔQ ÷ %ΔP
caption: For almost every product e is negative: when the price goes up, the volume goes down. It is a ratio of percentages, so it has no units.
- e | price elasticity of demand
- %ΔQ | percentage change in units sold
- %ΔP | percentage change in price
```

An elasticity of −1.6 means that a 1 % price rise loses about 1.6 % of volume, and a 1 % cut gains about 1.6 %. Two words describe its size:

- **Elastic** demand has e below −1: volume moves by a larger percentage than price, so a price rise lowers revenue.
- **Inelastic** demand has e between −1 and 0: volume moves by a smaller percentage, so a price rise raises revenue.

Revenue is not profit. Kestrel's demand is elastic and the 5 % rise lowers revenue, yet chapter 1 showed it raises profit by A$120. The break-even test of chapter 2 decides, not the revenue rule.

## Three ways to measure it

**Your own price tests.** Change the price and measure the change in volume. A plain before-and-after comparison is weak: season, competitors and advertising move volume at the same time.

**Sales history.** Price and volume records can be analysed together, usually by a regression of the logarithm of volume on the logarithm of price, with terms for season, promotions and trend. If the price has only ever moved during promotions, the history measures the response to promotions, not to a lasting change.

**Controlled trials.** The strongest evidence comes from changing the price for one group of customers or one channel and comparing it with a similar group that keeps the old price. The control group carries the effect of season and market, so the difference isolates the price effect.

```figure
type: steps
title: A controlled price trial
caption: Agree the measure and the length of the trial before it starts, so the result cannot be argued away afterwards.
- Choose groups | a test group and a similar control group of channels, regions or stores
- Fix the period | long enough to see past stockpiling and the first reaction, often 6 to 12 weeks
- Change the price | for the test group only, and record everything else that changes
- Compare | the change in the test group relative to the control group
- * Convert | divide the relative volume change by the price change to get e
```

## Worked example: Kestrel's trial

Dana raises the rack's price by 5 % for eight weeks in the online store only. Average monthly volumes are:

| Group | Before | During | Change |
| --- | --- | --- | --- |
| Test (online, +5 %) | 600 | 561 | −6.5 % |
| Control (old price) | 800 | 812 | +1.5 % |

The market was growing. Relative to the control, the test group's volume changed by (561 ÷ 600) ÷ (812 ÷ 800) − 1 = 0.935 ÷ 1.015 − 1 = −7.88 %. The elasticity is −7.88 ÷ 5 = −1.58, which Dana rounds to −1.6 for planning. A naive before-and-after reading of −6.5 ÷ 5 = −1.3 would have overstated the case for a rise.

## How much the answer depends on it

Estimates carry error, so test the decision over a plausible range. Entering three values in the KEVOS® [price change and profit with price elasticity](/tools/price-elasticity-profit/) calculator, with a straight-line demand curve and a 5 % rise, gives:

```figure
type: bars
title: Change in monthly profit from a 5 % rise, by elasticity
unit: A$
caption: Straight-line demand through 2,000 units at A$50. The decision changes sign within the plausible range of the estimate.
- e = −1.3 | 1035
- * e = −1.6 | 120
- e = −1.9 | −795
```

At −1.3 the rise is clearly worthwhile; at −1.9 it loses money. When the answer changes sign inside the range of uncertainty, recommend a longer trial or a smaller step, not a confident rollout.

## Why industry averages mislead

Published elasticities usually describe a whole category, measured across many brands and years. A single product faces more substitutes than its category: a shopper who will always buy a utensil rack may still switch brands, so brand-level demand is usually more elastic. Elasticities also differ by channel, by time (customers adjust more over a year than a month) and by the size of the change.

In words: necessities with few substitutes tend to be inelastic; branded products with close substitutes tend to be elastic; products customers can compare in seconds can be very elastic. Treat these as hints for where to start testing, not as values to use.

## Common mistakes

- Reading elasticity from a before-and-after comparison with no control group.
- Using a category or industry average for a single product.
- Measuring the response to a short promotion and applying it to a permanent price change.
- Reporting one number without its range.

## Exercise

In a trial, a 10 % price cut lifts the test group's volume by 20 %, while the control group grows by 4 %. What is the elasticity?

**Answer.** Relative volume change = 1.20 ÷ 1.04 − 1 = +15.38 %. The elasticity is 15.38 ÷ (−10) = −1.54.

## Bringing it together

A measured elasticity, with its range, tells you how customers respond near today's price. Chapter 4 uses it to draw a demand curve and find the most profitable price.

---

*Source: KEVOS notes on pricing and contribution. This chapter is general information, not financial advice.*
