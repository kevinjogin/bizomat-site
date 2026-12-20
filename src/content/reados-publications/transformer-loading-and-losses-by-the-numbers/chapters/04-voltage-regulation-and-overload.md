---
book: transformer-loading-and-losses-by-the-numbers
chapterSlug: voltage-regulation-and-overload
order: 4
title: "Voltage regulation and overload"
description: "Estimate how far the secondary voltage falls at peak load from the transformer's resistance and reactance, and know when loading above rating needs a thermal study."
draft: false
---

As load increases, the transformer's own impedance lowers the secondary voltage. The fall from no load to the actual load, as a percentage of the no-load voltage, is the voltage regulation. Together with peak loading, it tells you whether the transformer still suits the site as the load grows.

This is an illustration, continuing the fictional warehouse.

## Resistance and reactance from the test report

The impedance voltage u_k, here 5 %, has a resistive part and a reactive part. The resistive part comes from the load loss:

R% = P_k ÷ S_r × 100 = 10.5 ÷ 1,000 × 100 = 1.05 %.

The reactive part is the rest: X% = √(5² − 1.05²) = 4.89 %.

## Regulation at a load

```figure
type: formula
title: Approximate voltage regulation
formula: ε ≈ x (R% cos φ + X% sin φ) + [x (X% cos φ − R% sin φ)]² ÷ 200
caption: x is the per-unit loading and cos φ the load power factor, lagging. The second term is a small correction that matters only at heavy load or low power factor.
- ε | regulation, % of no-load voltage
- R%, X% | resistance and reactance, % of rating
```

At the day peak, x = 0.75 and cos φ = 0.90 (sin φ = 0.436):

ε ≈ 0.75 × (1.05 × 0.90 + 4.89 × 0.436) + [0.75 × (4.89 × 0.90 − 1.05 × 0.436)]² ÷ 200 = 2.31 + 0.04 = 2.35 %.

The KEVOS® [transformer loading, efficiency and loss cost](/tools/transformer-loading-efficiency/) calculator gives 2.35 % for the peak period. The secondary voltage at peak is about 2.35 % below its no-load value, before any drop in the site's cables. Regulation is mostly reactive: improving the power factor lowers it more than lowering the resistance would.

## What happens if the warehouse grows

The owner plans another freezer room that would add about 300 kVA to the day shift, taking the peak to 1,050 kVA. The calculator then reports "OVERLOADED AT PEAK":

| Measure | Today | With the new freezer room |
| --- | --- | --- |
| Peak loading | 75 % | 105 % |
| Losses at the peak | 7.31 kW | 12.98 kW |
| Regulation at the peak | 2.35 % | 3.32 % |
| Yearly cost of losses | A$9,102 | A$13,241 |

Losses at the peak rise by 78 % for a 40 % rise in load, because load loss follows the square.

## Is 105 % acceptable?

A transformer's rating is the load it can carry continuously at a reference ambient temperature without its insulation ageing faster than intended. Loading above rating raises the winding hot-spot temperature, and insulation life falls rapidly as that temperature rises. Whether a given overload is acceptable depends on its duration, the ambient temperature, the cooling and the load before it, which is what the transformer loading guide (IEC 60076-7 for oil-immersed units) is for. A summer day shift of eight hours at 105 % in Queensland heat is exactly the case that needs that thermal study and the manufacturer's advice. It should not be accepted from a loading percentage alone.

```figure
type: checklist
title: Before accepting a peak above rating
caption: The open items need the manufacturer's data and the loading guide; a percentage alone is not enough.
- x Peak loading calculated from interval data | 105 % on summer day shifts
- x Losses and regulation at the peak | 12.98 kW and 3.32 %
- ? Hot-spot temperature at the summer ambient | needs the loading guide and the manufacturer's thermal data
- ? Effect on insulation life | needs the same study
- ? Protection settings still suit the higher load | check with the electrical engineer
```

## Common mistakes

- Treating the rating as a hard limit in both directions: some short overloads are acceptable, and some steady loads below rating are not, in very hot or poorly ventilated rooms.
- Forgetting that regulation adds to the voltage drop in the site's cables.
- Planning a load increase without checking the transformer's loading at the hottest time of year.

## Bringing it together

Today's transformer is comfortably loaded with modest regulation, but the planned freezer room would overload it. Chapter 5 compares replacements.

---

*Source: KEVOS notes on transformers. This chapter is general information, not electrical design advice.*
