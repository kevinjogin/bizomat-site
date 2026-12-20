---
book: transformer-loading-and-losses-by-the-numbers
chapterSlug: how-a-transformer-loses-energy
order: 1
title: "How a transformer loses energy"
description: "Understand no-load loss in the core and load loss in the windings, how each changes with load, and where to find reliable figures for both."
draft: false
---

A transformer is one of the most efficient machines in common use; a large distribution transformer often converts more than 98 % of its input to output. The remaining one or two per cent still matters, because it is lost continuously.

## Two kinds of loss

**No-load loss**, also called core or iron loss, is the energy needed to magnetise the steel core fifty times a second. It comes from hysteresis and eddy currents in the core and depends on voltage and frequency, not on load. It is the same at midnight with the warehouse idle as at midday at full load, as long as the transformer is energised.

**Load loss**, also called copper or winding loss, is the heat produced by current flowing through the resistance of the windings, plus smaller stray losses. It is proportional to the square of the current, so it rises steeply with load: at half load it is one-quarter of its full-load value.

```figure
type: formula
title: Total loss at a given load
formula: P_loss = P₀ + P_k × x²
formula: x = S ÷ S_r
caption: P₀ is the no-load loss, P_k the load loss at rated current, S the load in kVA and S_r the transformer rating. x is the per-unit loading.
- P₀ | no-load loss
- P_k | load loss at rated current
- x | loading as a fraction of rating
```

## Where the figures come from

The most reliable figures are on the manufacturer's **test report** for the actual unit: no-load loss measured at rated voltage and load loss measured at rated current, corrected to a reference temperature. Catalogue figures are often maximum guaranteed values, and nameplates may not show losses at all. For an old transformer without a report, the manufacturer may hold the original test data under the serial number.

This is an illustration. Grace's transformer is rated at 1,000 kVA, 11 kV to 400 V. Its test report shows a no-load loss of 1.4 kW, a load loss of 10.5 kW at rated current and an impedance voltage of 5 %.

## Loading

Loading is the actual apparent power through the transformer as a share of its rating. Interval meter data give the load in kVA for every half hour of the year. Grace reduces a typical weekday to three periods:

| Period | Hours | Load | Power factor | Loading |
| --- | --- | --- | --- | --- |
| Day shift, all freezers and docks | 8 | 750 kVA | 0.90 | 75 % |
| Evening, freezers and some docks | 8 | 450 kVA | 0.88 | 45 % |
| Night, freezers only | 8 | 150 kVA | 0.85 | 15 % |

The losses in each period, from the formula above, are 1.4 + 10.5 × 0.75² = 7.31 kW by day, 3.53 kW in the evening and 1.64 kW at night. By day, load loss dominates; at night, almost all the loss is no-load loss.

```figure
type: bars
title: Losses in each period of the day
x: Period
y: Loss, kW
caption: This is an illustration. No-load loss is 1.4 kW in every period; the rest is load loss, which grows with the square of loading.
- Day, 75 % | 7.31
- Evening, 45 % | 3.53
- Night, 15 % | 1.64
```

## Common mistakes

- Treating loss as proportional to load; load loss follows the square.
- Forgetting no-load loss in hours when the site is idle but the transformer is energised.
- Using catalogue maximums when the test report is available.

## Bringing it together

Grace knows the transformer's two losses and its daily profile. Chapter 2 turns them into efficiencies.

---

*Source: KEVOS notes on transformers. This chapter is general information, not electrical design advice.*
