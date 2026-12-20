---
book: transformer-loading-and-losses-by-the-numbers
chapterSlug: efficiency-at-each-load
order: 2
title: "Efficiency at each load"
description: "Calculate efficiency at any load and power factor, find the load of maximum efficiency where load loss equals no-load loss, and read the efficiency curve."
draft: false
---

Efficiency is output power divided by input power. For a transformer, input is output plus losses, and output depends on both the load and its power factor.

This is an illustration, continuing the fictional warehouse.

## The formula

```figure
type: formula
title: Efficiency at a load
formula: η = P ÷ (P + P₀ + P_k x²)
formula: P = S × cos φ
caption: P is the real power delivered, S the load in kVA and cos φ its power factor. Losses are in the same unit as P.
- η | efficiency
- P | real output power
- cos φ | load power factor
```

For Grace's three periods:

| Period | Output | Losses | Efficiency |
| --- | --- | --- | --- |
| Day, 750 kVA at 0.90 | 675.0 kW | 7.31 kW | 98.93 % |
| Evening, 450 kVA at 0.88 | 396.0 kW | 3.53 kW | 99.12 % |
| Night, 150 kVA at 0.85 | 127.5 kW | 1.64 kW | 98.73 % |

The transformer is most efficient in the evening, not at its heaviest load. That is not a coincidence.

## The load of maximum efficiency

Efficiency is highest where the two losses are equal: below that load, the fixed no-load loss is large compared with the small output; above it, the load loss grows faster than the output.

```figure
type: formula
title: Loading at maximum efficiency
formula: x_max = √(P₀ ÷ P_k)
caption: At this loading, load loss P_k x² equals no-load loss P₀. The result does not depend on the power factor, although the efficiency reached there does.
- x_max | loading of maximum efficiency
```

For Grace's transformer: x_max = √(1.4 ÷ 10.5) = 0.365, or 365 kVA. At that load, both losses are 1.4 kW, the total is 2.8 kW, and at a power factor of 0.88 the efficiency is 99.14 %. The KEVOS® [transformer loading, efficiency and loss cost](/tools/transformer-loading-efficiency/) calculator gives the same 365 kVA, 36.5 % of rating.

## The efficiency curve

At a power factor of 0.9, the transformer's efficiency across its range is:

```figure
type: line
title: Efficiency against loading at a power factor of 0.9
x: Loading, % of rating
y: Efficiency, %
ymin: 98
ymax: 99.4
caption: This is an illustration for a 1,000 kVA transformer with 1.4 kW no-load and 10.5 kW load loss. The curve is flat near its peak and falls away sharply at light load.
- 10 | 98.36
- 20 | 99.00
- 36.5 | 99.16
- 50 | 99.11
- 75 | 98.93
- 100 | 98.70
```

Two features are typical. The curve is flat over a wide band either side of the peak, so a transformer does not need to run exactly at its best load to be efficient. And efficiency falls steeply at very light load, because the no-load loss continues whatever the output.

## What the ratio tells a designer

The ratio of no-load to load loss sets where the peak falls. A transformer built with more core steel or better steel has a low no-load loss and peaks at light load: it suits a site that is lightly loaded much of the time, such as a commercial building at night. A transformer with heavier windings has a low load loss and peaks at heavier load: it suits a factory that runs near full load around the clock.

## Exercise

Another transformer of the same rating has 0.95 kW no-load and 8.5 kW load loss. Where is its maximum efficiency?

*Guidance:* x_max = √(0.95 ÷ 8.5) = 0.334, so 334 kVA. Its losses at the day load are 0.95 + 8.5 × 0.5625 = 5.73 kW, compared with 7.31 kW.

## Common mistakes

- Assuming a transformer is most efficient at full load.
- Calculating efficiency from kVA instead of kW.
- Judging a transformer by one efficiency figure without knowing the load it applies to.

## Bringing it together

Efficiency at each load is useful, but the energy bill depends on the whole day. Chapter 3 adds up the losses over time.

---

*Source: KEVOS notes on transformers. This chapter is general information, not electrical design advice.*
