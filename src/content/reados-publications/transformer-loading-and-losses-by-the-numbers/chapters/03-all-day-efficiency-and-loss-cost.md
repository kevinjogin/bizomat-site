---
book: transformer-loading-and-losses-by-the-numbers
chapterSlug: all-day-efficiency-and-loss-cost
order: 3
title: "All-day efficiency and the cost of losses"
description: "Add up energy delivered and lost over a daily profile, work out all-day efficiency, and turn the losses into a yearly cost with the site's energy price."
draft: false
---

A transformer's bill is paid in kilowatt-hours, not kilowatts. All-day efficiency compares the energy delivered over a day with the energy lost, and it is the figure that connects a transformer to the energy bill.

This is an illustration, continuing the fictional warehouse.

## Energy over the day

Multiply each period's output and losses by its hours:

| Period | Hours | Energy delivered | Energy lost |
| --- | --- | --- | --- |
| Day | 8 | 5,400 kWh | 58.5 kWh |
| Evening | 8 | 3,168 kWh | 28.2 kWh |
| Night | 8 | 1,020 kWh | 13.1 kWh |
| Total | 24 | 9,588 kWh | 99.75 kWh |

```figure
type: formula
title: All-day efficiency
formula: η_day = E_out ÷ (E_out + E_loss)
formula: E_loss = Σ (P₀ + P_k x_i²) t_i + P₀ × (24 − Σ t_i)
caption: t_i are the hours of each load period. Any hour in which the transformer is energised but not listed carries the no-load loss alone.
- E_out | energy delivered in the day
- E_loss | energy lost in the day
- t_i | hours in period i
```

All-day efficiency = 9,588 ÷ (9,588 + 99.75) = 98.97 %.

## The yearly cost

At an energy price of A$0.25 per kWh, including the network's energy charges, the losses cost 99.75 × 365 × 0.25 = A$9,102 a year. The KEVOS® [transformer loading, efficiency and loss cost](/tools/transformer-loading-efficiency/) calculator reports the same daily loss and yearly cost.

The split is instructive. No-load loss is 1.4 kW × 24 h = 33.6 kWh a day, about a third of the total, and it is paid whether the warehouse is busy or not. The other two-thirds is load loss, two-thirds of which occurs on the day shift.

```figure
type: stack
title: Where the 99.75 kWh lost each day comes from
unit: kWh
caption: This is an illustration. No-load loss runs all 24 hours; load loss is concentrated in the busy day shift.
- No-load loss, 24 hours | 33.6
- Load loss, day shift | 47.25
- Load loss, evening | 17.01
- Load loss, night | 1.89
```

## How the profile changes the answer

- **Longer day shift.** With 10 hours at 750 kVA, 6 at 450 kVA and 8 at 150 kVA, losses rise to 107.3 kWh a day and A$9,792 a year.
- **Load switched off at night.** If the night load could be supplied another way and the transformer stayed energised with no load, the night's 13.1 kWh would fall to 11.2 kWh. De-energising a transformer that is not needed saves its no-load loss entirely, but that is possible only where another supply carries the essential load.
- **Seasonal change.** A cold store works harder in summer. A profile for each season, weighted by its days, gives a better yearly figure than one typical day.

## Common mistakes

- Multiplying the full-load loss by 8,760 hours, which grossly overstates the cost for a part-loaded transformer.
- Forgetting the no-load loss in idle hours.
- Using the energy rate without the network energy charges, which are part of the cost of each kWh lost.

## Bringing it together

Grace's transformer loses about A$9,100 of energy a year. Chapter 4 checks the voltage at peak load and what happens if the warehouse grows.

---

*Source: KEVOS notes on transformers. This chapter is general information, not electrical design advice.*
