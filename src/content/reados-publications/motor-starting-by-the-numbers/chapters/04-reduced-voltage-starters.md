---
book: motor-starting-by-the-numbers
chapterSlug: reduced-voltage-starters
order: 4
title: "Reduced-voltage starters"
description: "Compare star-delta, autotransformer and soft starters by the current they draw, the dip they cause and the torque they leave, using one model for all four methods."
draft: false
---

A reduced-voltage starter lowers the voltage across the motor windings during the start, and with it the current. Each type does it differently, and the price is always paid in torque. The question is which starter keeps the dip within limits while leaving enough torque to start the load.

This is an illustration, continuing the fictional farm.

## How each starter changes current and torque

- **Star-delta.** The motor starts with its windings connected in star, so each winding sees 1 ÷ √3 of line voltage. The line current and the torque both fall to one-third of their direct-on-line values. The motor must be designed to run in delta, and the switch from star to delta causes a second, shorter current surge.
- **Autotransformer.** A tapped transformer applies a fraction of line voltage, the tap, to the motor. Motor current falls by the tap and line current by the tap squared, because the transformer steps the current down too. Torque also falls by the tap squared, so torque falls in proportion to line current, as with star-delta.
- **Soft starter.** Thyristors reduce the voltage and hold the motor current at a set limit. There is no transformer, so line current equals motor current. Torque falls with the square of the current reduction: a current limit of half the locked-rotor current leaves one-quarter of the torque.

```figure
type: formula
title: Current and torque factors used in the model
formula: line current factor f: direct on line 1; star-delta 1/3; autotransformer tap²; soft starter limit ÷ k
formula: torque factor: f for direct on line, star-delta and autotransformer; f² for a soft starter
caption: The model divides the motor's locked-rotor impedance by f, then applies the network voltage at the motor. The soft starter's torque factor is the square of its current factor because it lowers voltage without a transformer.
- f | line current as a share of direct-on-line current at full voltage
- k | locked-rotor current multiple
```

## All four methods on the farm's supply

The KEVOS® [motor starting voltage dip](/tools/motor-starting-voltage-dip/) calculator compares the methods side by side. With a 5 MVA fault level, a 65 % autotransformer tap, a soft starter limited to 3.5 times full-load current and a pump needing 20 % of full-load torque:

| Method | Starting current | Dip at the board | Voltage at the starter | Starting torque |
| --- | --- | --- | --- | --- |
| Direct on line | 795 A | 10.9 % | 85.3 % | 160 % |
| Star-delta | 294 A | 4.0 % | 94.6 % | 66 % |
| Autotransformer, 65 % | 367 A | 5.0 % | 93.2 % | 81 % |
| Soft starter, 3.5 × | 429 A | 5.9 % | 92.1 % | 47 % |

```figure
type: bars
title: Voltage dip at the switchboard for each starting method
x: Method
y: Dip, %
caption: This is an illustration on a 5 MVA supply. The operator's limit is 5 %.
- Direct on line | 10.9
- * Star-delta | 4.0
- Autotransformer 65 % | 5.0
- Soft starter 3.5 × | 5.9
```

Star-delta meets the 5 % limit with 66 % torque, more than three times what the pump needs. The 65 % autotransformer sits just above the limit at 5.05 %; a 60 % tap brings it to 4.3 % with 70 % torque. The soft starter at 3.5 times full-load current exceeds the limit; turned down to 2.8 times it gives a 4.8 % dip and 31 % torque, a margin of 11 percentage points over the pump, and at 2.5 times the margin shrinks to 5 points.

## Torque per amp

The table shows a pattern worth remembering. For the same line current, star-delta and autotransformer starters give more torque than a soft starter, because they reduce line current by the square of the voltage reduction while the soft starter reduces it only in proportion. A soft starter's advantage is control: a smooth ramp, adjustable limits and no switching surge, which suit pumps where water hammer matters.

## Variable-speed drives

A variable-speed drive starts the motor at low frequency and can hold the starting current near full-load current while giving full torque. It is the gentlest start of all, and worth considering if the pump would benefit from speed control anyway. It is not modelled here: its supply current depends on the drive design, and it brings harmonics that need their own assessment.

## Common mistakes

- Assuming a soft starter gives the same torque as a star-delta starter at the same current.
- Fitting star-delta to a motor not wound for delta at the supply voltage.
- Setting a soft starter's current limit so low that the motor runs up too slowly and overheats.

## Bringing it together

On the farm's supply, star-delta, a 60 % autotransformer or a soft starter limited to about 2.8 times full-load current would all meet the 5 % limit and start the pump. Chapter 5 chooses between them.

---

*Source: KEVOS notes on motor starting. This chapter is general information, not electrical design advice.*
