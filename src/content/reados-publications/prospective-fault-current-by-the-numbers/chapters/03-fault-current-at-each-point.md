---
book: prospective-fault-current-by-the-numbers
chapterSlug: fault-current-at-each-point
order: 3
title: "Fault current at each point"
description: "Calculate the initial symmetrical three-phase fault current at the transformer terminals and the switchboard, and see how cable length and network strength change it."
draft: false
---

With the impedances known, the fault current is one division. The interesting part is how it changes as the fault moves further from the transformer and as the supply changes.

This is an illustration, continuing the fictional plant.

## The formula

```figure
type: formula
title: Initial symmetrical three-phase fault current
formula: I″k = c × U ÷ (√3 × |Z|)
formula: |Z| = √(R² + X²)
caption: U is the nominal line-to-line voltage, c the voltage factor and Z the total impedance per phase from the source to the fault.
- I″k | initial symmetrical fault current, rms
- c | voltage factor
- Z | impedance to the fault
```

At the transformer terminals: I″k = 1.05 × 400 ÷ (√3 × 0.008671) = 27.97 kA.

At the switchboard: I″k = 1.05 × 400 ÷ (√3 × 0.011054) = 21.94 kA.

The KEVOS® [prospective fault current](/tools/prospective-fault-current/) calculator gives the same two values and compares them with the 50 kA main breaker and the 25 kA switchboard breakers: both are rated for the fault.

## The transformer sets the ceiling

If the supply network were infinitely strong, only the transformer would limit the current: 1.05 × 400 ÷ (√3 × 0.008) = 30.31 kA. No fault on its secondary side can exceed this. A useful rule of thumb follows: the maximum fault current at a transformer's terminals is about its full-load current divided by u_k. For this transformer, full-load current is 1,443 A, and 1,443 ÷ 0.05 = 28.9 kA, close to the calculated value.

## How cable length changes it

Cable impedance grows with length, so fault current falls along the cable. With Daniel's two parallel 240 mm² cables:

| Cable length | Fault current at the board | X/R at the board |
| --- | --- | --- |
| 0 m | 27.97 kA | 6.19 |
| 25 m | 24.65 kA | 4.11 |
| 50 m | 21.94 kA | 3.23 |
| 100 m | 17.86 kA | 2.44 |
| 200 m | 12.89 kA | 1.86 |

```figure
type: line
title: Fault current at the switchboard against cable length
x: Cable length, m
y: Fault current, kA
caption: This is an illustration for two parallel 240 mm² copper cables per phase from a 1,000 kVA, 5 % transformer. A switchboard close to the transformer needs a higher rating.
- 0 | 27.97
- 25 | 24.65
- 50 | 21.94
- 100 | 17.86
- 200 | 12.89
```

At 0 m the switchboard would see 27.97 kA and the 25 kA breakers would not be enough. The cable is doing useful work. That has a consequence for design changes: if the switchboard is later moved closer to the transformer, or a third parallel cable is added to reduce voltage drop, the fault level rises and the breaker ratings must be checked again. Using one cable instead of two halves the conductor area and doubles the cable impedance; it gives 17.86 kA, the same as two cables over 100 m.

## How the supply changes it

The network fault level matters less than many people expect, because the transformer dominates:

| Network fault level | At the terminals | At the board |
| --- | --- | --- |
| 100 MVA | 25.06 kA | 20.13 kA |
| 250 MVA | 27.97 kA | 21.94 kA |
| 500 MVA | 29.09 kA | 22.61 kA |

Still, use the network operator's maximum figure, and remember that networks get stronger over time as they are reinforced. A larger transformer has the opposite effect to a longer cable: replacing the 1,000 kVA, 5 % unit with a 1,500 kVA, 6 % unit raises the board's fault level to 25.60 kA, above the 25 kA breakers.

## Common mistakes

- Calculating at the switchboard and applying the result to a board installed closer to the transformer.
- Forgetting that a future transformer upgrade raises every fault level downstream.
- Using the network's typical fault level instead of its maximum.

## Bringing it together

The switchboard will see 21.94 kA, inside the 25 kA rating with a modest margin. Chapter 4 looks at the first peak of that current.

---

*Source: KEVOS notes on fault current. This chapter is general information, not electrical design advice.*
