---
book: prospective-fault-current-by-the-numbers
chapterSlug: the-impedance-method
order: 2
title: "The impedance method"
description: "Convert the supply network's fault level, the transformer's impedance voltage and the cable data into resistance and reactance at the low-voltage side."
draft: false
---

The impedance method adds up every impedance between the source and the fault, as resistance and reactance, and divides the source voltage by the total. It is the method behind IEC 60909 and most fault-level software. This chapter turns Daniel's three components into milliohms at 400 V.

This is an illustration, continuing the fictional plant.

## The voltage factor

Network voltages vary, and maximum fault currents occur at the highest voltage. IEC 60909 allows for this with a voltage factor *c* applied to the nominal voltage. For maximum fault currents in low-voltage systems, it is commonly 1.05 where the voltage tolerance is +6 % and 1.10 where it is +10 %. Daniel uses 1.05 and the nominal 400 V.

## The supply network

The network operator states the fault level at the transformer's primary terminals as an apparent power, here 250 MVA. Referred to the 400 V side, its impedance is:

```figure
type: formula
title: Impedance of the supply network, referred to the low-voltage side
formula: Z_Q = c × U² ÷ S″kQ
formula: R_Q = Z_Q ÷ √(1 + (X/R)²),  X_Q = R_Q × (X/R)
caption: U is the low-voltage nominal voltage (line to line) and S″kQ the network fault level. The X/R ratio splits the impedance into resistance and reactance.
- Z_Q | network impedance
- S″kQ | fault level at the transformer primary
- X/R | network ratio of reactance to resistance
```

Z_Q = 1.05 × 400² ÷ 250,000,000 = 0.000672 Ω = 0.672 mΩ.

With an X/R ratio of 10 from the operator, R_Q = 0.672 ÷ √101 = 0.067 mΩ and X_Q = 0.669 mΩ.

## The transformer

A transformer's impedance voltage u_k is the percentage of rated voltage that drives rated current through it with the secondary shorted. It gives the impedance directly:

```figure
type: formula
title: Transformer impedance at the low-voltage side
formula: Z_T = (u_k ÷ 100) × U² ÷ S_T
caption: S_T is the transformer rating. The resistive part can come from the load loss (R_T = P_cu × U² ÷ S_T²) or from the X/R ratio on the test report.
- u_k | impedance voltage, %
- S_T | transformer rating
- Z_T | transformer impedance
```

Z_T = 0.05 × 400² ÷ 1,000,000 = 0.008 Ω = 8.000 mΩ.

With X/R = 6, R_T = 8.000 ÷ √37 = 1.315 mΩ and X_T = 7.891 mΩ.

## The cable

Cable makers publish resistance and reactance per kilometre for each size and arrangement. For the highest fault current, use the resistance at 20 °C, because a cold cable has the lowest resistance. Daniel's cable is 240 mm² copper at 0.0754 Ω/km and 0.08 Ω/km, two in parallel per phase over 50 m:

R_C = 0.0754 × 50 ÷ 1000 ÷ 2 = 1.885 mΩ, X_C = 0.08 × 50 ÷ 1000 ÷ 2 = 2.000 mΩ.

## Adding them up

| Component | R (mΩ) | X (mΩ) | Z (mΩ) |
| --- | --- | --- | --- |
| Supply network | 0.067 | 0.669 | 0.672 |
| Transformer | 1.315 | 7.891 | 8.000 |
| Cable | 1.885 | 2.000 | 2.748 |
| To the transformer terminals | 1.382 | 8.560 | 8.671 |
| To the switchboard | 3.267 | 10.560 | 11.054 |

Resistances and reactances add separately; the magnitudes do not. Adding 0.672, 8.000 and 2.748 would give 11.42 mΩ, about 3 % too high. That error is on the safe side for fault current but grows with long cables, so always add R and X separately.

```figure
type: bars
title: Share of the impedance to the switchboard
x: Component
y: Impedance, mΩ
caption: This is an illustration. The transformer dominates; the network adds little because 250 MVA is a strong supply.
- Supply network | 0.672
- * Transformer | 8.000
- Cable | 2.748
```

## Common mistakes

- Forgetting to refer the network impedance to the low-voltage side.
- Using cable resistance at operating temperature for a maximum fault calculation.
- Adding impedance magnitudes instead of R and X.
- Forgetting to divide by the number of parallel cables.

## Bringing it together

The impedance to the transformer terminals is 8.671 mΩ and to the switchboard 11.054 mΩ. Chapter 3 turns them into fault currents.

---

*Source: KEVOS notes on fault current. This chapter is general information, not electrical design advice.*
