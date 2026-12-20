---
book: power-factor-correction-by-the-numbers
chapterSlug: what-a-low-power-factor-costs
order: 2
title: "What a low power factor costs"
description: "Price the demand charge, the extra losses and the lost capacity that a low power factor causes, and check whether the tariff rewards correction at all."
draft: false
---

Before spending money on capacitors, Mei wants to know what the low power factor actually costs. There are three costs, and the size of each depends on the tariff and the site.

This is an illustration, continuing the fictional moulding plant.

## Demand charges

The first and usually largest cost is the kVA demand charge. Raising the power factor from 0.78 to 0.95 lowers the plant's apparent power from 320.5 kVA to 263.2 kVA, a fall of 57.4 kVA. At A$12 per kVA per month that is about A$688 a month, or about A$8,260 a year.

Two cautions. First, not every tariff has a kVA charge. Some charge for kW demand, some for energy only. A business on an energy-only tariff saves little on the bill from correction. Second, demand is usually set by the maximum over a short interval in the month. What matters is the power factor at the moment of maximum demand, not the average.

## Losses in the site's own cables and transformer

Current heats every conductor it flows through, in proportion to the square of the current. Correction lowers the current from 462.6 A to 379.8 A, so the losses in the cables and transformer between the point of correction and the network fall by:

1 − (379.8 ÷ 462.6)² = 1 − (0.78 ÷ 0.95)² = 32.6 per cent.

Suppose Mei's electrician estimates 5 kW of losses in the main cables and the site transformer at full load. Correction would cut that to about 3.37 kW, saving about 1.63 kW. Over 4,000 hours a year at an average of A$0.20 per kilowatt-hour, that is 6,520 kWh and about A$1,300 a year. Losses are only reduced upstream of the capacitors: a bank at the main switchboard does nothing for the cables between the board and the motors.

## Capacity

The third cost is hidden until the plant grows. Mei's site transformer is rated at 400 kVA. At 320.5 kVA it is 80 per cent loaded. After correction, the same work draws 263.2 kVA, 66 per cent. The released 137 kVA could carry about 130 kW of new machines at a power factor of 0.95 without a transformer upgrade. Where a supply is near its limit, correction can defer an expensive network augmentation.

```figure
type: compare
title: The moulding plant before and after correction to 0.95
cols: Before | After
rowhead: Measure
- Apparent power | 320.5 kVA | 263.2 kVA
- Line current at 400 V | 462.6 A | 379.8 A
- Demand charge at A$12 per kVA | A$3,846 a month | A$3,158 a month
- * Upstream losses (5 kW estimate) | 5.00 kW | 3.37 kW
- Transformer loading (400 kVA) | 80% | 66%
caption: This is an illustration. Real power stays at 250 kW throughout; only the reactive current supplied by the network changes.
```

## What correction does not change

Correction does not reduce the energy the motors use to do their work. The kilowatt-hours used by the presses and heaters stay the same; only the losses in the upstream conductors fall. Claims that capacitors cut energy bills by large percentages on energy-only tariffs should be treated with suspicion.

## How this applies to a small Australian business

Look at the bill first. If it has a kVA demand charge, the saving is easy to estimate from the maximum demand in kW and kVA shown on it. If it has none, correction may still be worthwhile for capacity or voltage reasons, but the bill saving will be small. A power quality log over a few weeks, from a licensed electrician, shows the power factor at the times that set the demand.

## Common mistakes

- Estimating savings from average power factor instead of power factor at maximum demand.
- Claiming energy savings from correction on an energy-only tariff.
- Correcting at the main switchboard and expecting lower losses in the branch circuits.
- Forgetting that the tariff can change; check the network tariff before relying on a saving over many years.

## Bringing it together

On Mei's tariff, correction to 0.95 is worth about A$8,260 a year in demand charges, about A$1,300 in losses and 137 kVA of transformer capacity. Chapter 3 sizes the capacitor bank that achieves it.

---

*Source: KEVOS notes on power factor and demand tariffs. This chapter is general information.*
