---
book: motor-starting-by-the-numbers
chapterSlug: supply-strength-and-cable-length
order: 3
title: "Supply strength and cable length"
description: "See how the switchboard fault level and the motor cable change the dip and the motor voltage, and why a long cable can starve a motor of torque."
draft: false
---

The same motor can start without fuss in a city factory and cause trouble on a farm. The difference is the strength of the supply, measured by its fault level, and the length of the cable between the switchboard and the motor.

This is an illustration, continuing the fictional farm.

## Fault level

A higher fault level means a lower supply impedance, so the motor's current produces a smaller voltage drop before the switchboard. Keeping everything else as in Chapter 2:

| Fault level at the switchboard | Starting current | Dip at the switchboard | Voltage at the motor |
| --- | --- | --- | --- |
| 5 MVA (the farm) | 795 A | 10.9 % | 85.3 % |
| 15 MVA (a typical factory board) | 858 A | 3.9 % | 92.0 % |

```figure
type: compare
title: The same 75 kW motor on two supplies
cols: Farm, 5 MVA | Factory, 15 MVA
caption: This is an illustration. Tripling the fault level cuts the dip by almost two-thirds.
- Starting current | 795 A | 858 A
- Dip at the switchboard | 10.9 % | 3.9 %
- Voltage at the motor | 85.3 % | 92.0 %
- Starting torque | 160 % | 186 %
```

The stronger supply allows a little more current, because less voltage is lost before the motor, yet the dip is far smaller. A rough rule follows: the dip at the switchboard is about the motor's starting kVA divided by the fault level. Here the starting kVA is √3 × 400 × 932 A = 646 kVA; 646 ÷ 5,000 = 12.9 %, an overestimate of the 10.9 % because the starting current is at a low power factor and the cable takes some of the drop.

## Cable length

The cable sits between the switchboard and the motor. A longer cable takes more of the voltage drop itself: the dip at the switchboard falls, but the motor's own voltage falls further. On the 15 MVA supply, with the motor 250 m away instead of 80 m:

- dip at the switchboard: 3.5 % instead of 3.9 %
- voltage at the motor: 84.1 % instead of 92.0 %
- starting torque: 156 % instead of 186 %

The neighbours see less dip, but the motor starts more weakly. For a hard-starting load, a long cable can be the difference between starting and stalling. The KEVOS® [motor starting voltage dip](/tools/motor-starting-voltage-dip/) calculator checks both limits: the allowed dip at the switchboard and the lowest motor voltage at which the motor and its control gear will start reliably, here 85 %. At 250 m the second limit fails.

## Where to find the fault level

The fault level at the switchboard comes from the supply. In a site with its own transformer, it can be calculated from the transformer and cable data, as in *Prospective Fault Current by the Numbers*. For a site supplied at low voltage, ask the network operator for the minimum fault level at the connection point, because the dip is largest when the supply is weakest. That is the opposite of a fault study, which uses the maximum.

## Common mistakes

- Using the maximum fault level, which understates the dip.
- Checking only the switchboard dip and missing a low motor voltage at the end of a long cable.
- Assuming that a dip which suits a factory will suit a farm on a rural line.

## Bringing it together

On the farm's weak supply a direct-on-line start is not acceptable. Chapter 4 compares the starters that reduce the current.

---

*Source: KEVOS notes on motor starting. This chapter is general information, not electrical design advice.*
