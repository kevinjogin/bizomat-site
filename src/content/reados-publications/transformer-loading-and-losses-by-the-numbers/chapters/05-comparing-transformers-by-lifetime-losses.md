---
book: transformer-loading-and-losses-by-the-numbers
chapterSlug: comparing-transformers-by-lifetime-losses
order: 5
title: "Comparing transformers by lifetime losses"
description: "Put a present value on each transformer's losses over its life, compare a low-loss unit with a standard one, and see why a smaller transformer is not always cheaper to run."
draft: false
---

Two transformers of the same rating can differ in price by thousands of dollars and in losses by thousands of dollars a year. The fair comparison adds the price to the present value of the losses over the transformer's life, using the site's real load profile.

This is an illustration, continuing the fictional warehouse.

## Three options

Grace compares three transformers on today's profile:

| Option | Rating | No-load loss | Load loss | Peak loading | Yearly loss cost |
| --- | --- | --- | --- | --- | --- |
| Like for like | 1,000 kVA | 1.40 kW | 10.5 kW | 75 % | A$9,102 |
| Low-loss | 1,000 kVA | 0.95 kW | 8.5 kW | 75 % | A$6,967 |
| Smaller | 750 kVA | 1.10 kW | 8.2 kW | 100 % | A$10,789 |

Each row comes from the KEVOS® [transformer loading, efficiency and loss cost](/tools/transformer-loading-efficiency/) calculator with the same profile and an energy price of A$0.25 per kWh.

The smaller transformer surprises many buyers: it has lower losses on paper, but it runs at 100 % on the day shift, and because load loss grows with the square of loading, its day-shift losses of 9.3 kW are the highest of the three, as are its yearly losses. It would also leave no room for the planned freezer room.

## Present value of losses

The low-loss unit saves A$9,102 − A$6,967 = A$2,135 a year. Over a 25-year life at a 7 % discount rate, the present value of that saving is:

```figure
type: formula
title: Present value of a yearly saving
formula: PV = A × [1 − (1 + r)^(−n)] ÷ r
caption: A is the yearly saving, r the discount rate and n the life in years. The factor in brackets divided by r is the annuity factor.
- PV | present value of the saving
- r | discount rate per year
- n | years of service
```

The annuity factor for 7 % and 25 years is 11.65, so PV = 2,135 × 11.65 = about A$24,900. If the low-loss transformer costs less than about A$24,900 more than the like-for-like unit, it is the cheaper choice over its life, before counting any rise in energy prices or the lower heat in the substation. The discount rate should be the organisation's own hurdle rate for low-risk investments; *Cost of Capital and Hurdle Rates* explains how to set it.

## Loss capitalisation in a tender

Many utilities and large buyers state loss capitalisation rates in their tender documents: a dollar value for each kilowatt of no-load loss and of load loss. Tenderers' prices are then compared after adding the capitalised losses. The two rates differ because no-load loss runs every hour while load loss depends on the load profile; for Grace's profile, a kilowatt of no-load loss costs 8,760 × A$0.25 = A$2,190 a year, while a kilowatt of rated load loss costs much less, because the transformer seldom runs at full load.

## Minimum energy performance

Distribution transformers sold in Australia must meet minimum energy performance requirements, set out in AS 2374.1.2. Meeting the minimum is the floor, not the optimum: for a heavily used transformer, a higher-efficiency design often pays back well within its life.

## Exercise

With the new freezer room, the day-shift load becomes 1,050 kVA. Which of the three options remain suitable, and what further option should Grace consider?

*Guidance:* both 1,000 kVA units would run at 105 % on summer days, which needs a thermal study, and the 750 kVA unit would be at 140 %. A 1,250 kVA or larger unit, compared by price plus lifetime losses on the new profile, is the natural next option.

## Common mistakes

- Comparing transformers on price alone.
- Choosing a smaller transformer to "save losses" without checking its loading.
- Using a high discount rate that makes every future saving look worthless.

## Bringing it together

Loading, efficiency and losses together make a transformer a whole-of-life decision. Grace recommends a larger low-loss unit sized for the freezer room, with the choice between suppliers made on price plus the present value of losses.

---

*Source: KEVOS notes on transformers. This chapter is general information, not electrical design advice.*
