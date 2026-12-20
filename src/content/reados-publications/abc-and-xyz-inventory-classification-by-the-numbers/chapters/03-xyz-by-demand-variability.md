---
book: abc-and-xyz-inventory-classification-by-the-numbers
chapterSlug: xyz-by-demand-variability
order: 3
title: "XYZ by demand variability"
description: "Measure how much each item's demand varies from period to period with the coefficient of variation, and assign X, Y and Z classes."
draft: false
---

Two items with the same annual value can be very different to plan. One sells a similar amount every month; the other sells nothing for weeks and then a large batch. XYZ classification measures that difference.

This is an illustration, continuing the fictional distributor.

## The coefficient of variation

```figure
type: formula
title: Coefficient of variation of period demand
formula: CV = s ÷ d̄ × 100 %
formula: s = √( Σ (d_t − d̄)² ÷ (n − 1) )
caption: d_t is the demand in period t, d̄ the average and n the number of periods. Use the same period length, such as months, for every item.
- CV | coefficient of variation
- s | standard deviation of period demand
- d̄ | average demand per period
```

The CV expresses the spread as a share of the average, so items with very different volumes can be compared.

## Two worked examples

The O-ring set's monthly demand over the year was:

974, 1,130, 805, 1,026, 1,195, 870, 1,104, 922, 1,273, 831, 1,000, 870.

The total is 12,000 and the average 1,000. The standard deviation is 150, so CV = 150 ÷ 1,000 = 15 %.

The seal kit's monthly demand was:

30, 125, 40, 90, 25, 135, 45, 35, 110, 30, 85, 50.

The total is 800 and the average 66.7. The standard deviation is 40.1, so CV = 40.1 ÷ 66.7 = 60 %. The spikes come from mine maintenance shutdowns, which order many seal kits at once.

## Classes

Marco sets X at a CV up to 25 % and Y up to 50 %; above that, Z. These limits are a policy choice; some businesses use 10 % and 25 %.

| Item | CV | Class |
| --- | --- | --- |
| A O-ring set | 15 % | X |
| B Seal kit | 60 % | Z |
| C Grease cartridge | 35 % | Y |
| D M12 bolt | 12 % | X |
| E Shaft sleeve | 80 % | Z |
| F Impeller assembly | 40 % | Y |
| G Cable tie pack | 28 % | Y |
| H Coupling insert | 55 % | Z |

```figure
type: bars
title: Demand variability of each item
x: Item
y: Coefficient of variation, %
caption: This is an illustration. Items above 50 % are class Z: their demand is hard to forecast month by month.
- A O-rings | 15
- * B Seal kit | 60
- C Grease | 35
- D Bolt | 12
- * E Sleeve | 80
- F Impeller | 40
- G Cable ties | 28
- * H Coupling | 55
```

## Reading a high CV

A high CV can mean several things, and each calls for a different response:

- **Lumpy demand from a few large customers**, like the seal kits. Talk to those customers: shutdown dates are often known months ahead.
- **Seasonal demand.** A strong seasonal pattern gives a high CV but can be forecast; treat it with a seasonal forecast rather than as random.
- **Intermittent demand**, with many periods of zero. CV is less useful here; specialised forecasting methods and stocking rules apply.
- **A trend.** A rising or falling item has a high CV against its average; measure variability around the trend instead.

## Common mistakes

- Measuring variability over too few periods; twelve is a practical minimum.
- Mixing weekly and monthly data across items.
- Treating a seasonal item as erratic.

## Bringing it together

The seal kit is valuable and erratic, the impeller valuable and moderately variable. Chapter 4 combines the two classifications into policies.

---

*Source: KEVOS notes on inventory classification. This chapter is general information.*
