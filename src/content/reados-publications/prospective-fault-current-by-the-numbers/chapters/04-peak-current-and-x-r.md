---
book: prospective-fault-current-by-the-numbers
chapterSlug: peak-current-and-x-r
order: 4
title: "Peak current and the X/R ratio"
description: "Work out the peak factor from the X/R ratio, calculate the first peak of fault current and compare it with making capacity and peak withstand ratings."
draft: false
---

A fault current does not start as a tidy sine wave. Its first peak can be more than twice the rms value times √2, and that peak sets the mechanical force on busbars and the duty of a breaker closing onto a fault.

This is an illustration, continuing the fictional plant.

## Why the first peak is higher

In an inductive circuit, current cannot change instantly. When a fault begins at a moment when the steady fault current would not be zero, a decaying direct-current component appears so that the current starts from its pre-fault value. That component adds to the alternating current for the first few cycles. How fast it decays depends on the circuit's time constant L ÷ R, which is set by the X/R ratio: a high X/R means a slow decay and a high first peak.

## The peak factor

IEC 60909 gives a simple expression for the factor κ that relates the peak to the initial symmetrical current:

```figure
type: formula
title: Peak factor and peak current
formula: κ = 1.02 + 0.98 × e^(−3 R ÷ X)
formula: i_p = κ × √2 × I″k
caption: R and X are the total resistance and reactance to the fault. κ lies between 1.02 for a purely resistive circuit and 2.0 for a purely inductive one.
- κ | peak factor
- i_p | peak short-circuit current
- I″k | initial symmetrical fault current
```

At the transformer terminals, X/R = 8.560 ÷ 1.382 = 6.19:

κ = 1.02 + 0.98 × e^(−3 ÷ 6.19) = 1.02 + 0.98 × 0.616 = 1.624, and i_p = 1.624 × 1.414 × 27.97 = 64.22 kA.

At the switchboard, X/R = 10.560 ÷ 3.267 = 3.23:

κ = 1.02 + 0.98 × e^(−3 ÷ 3.23) = 1.407, and i_p = 1.407 × 1.414 × 21.94 = 43.66 kA.

The cable adds resistance faster than reactance, so the X/R ratio and the peak factor both fall along the cable. The KEVOS® [prospective fault current](/tools/prospective-fault-current/) calculator reports κ and i_p at both points.

```figure
type: compare
title: Fault current and peak at each point
cols: Transformer terminals | Switchboard
caption: This is an illustration. The cable lowers the rms fault current by 22 % but the peak by 32 %, because it also lowers X/R.
- Initial symmetrical current | 27.97 kA | 21.94 kA
- X/R ratio | 6.19 | 3.23
- Peak factor κ | 1.624 | 1.407
- * Peak current | 64.22 kA | 43.66 kA
```

## What the peak is compared with

- **Making capacity** of a circuit breaker: the peak current it can close onto. For low-voltage breakers it is stated in kA peak and is tied to the breaking capacity by a ratio that depends on the power factor assumed in the product standard. Check the data sheet rather than assuming a ratio.
- **Rated peak withstand current** of a switchboard: the peak its busbars and supports can carry without damage.
- **Rated short-time withstand current** of a switchboard or breaker: an rms current it can carry for a stated time, often one second, while a downstream device clears the fault.

## When X/R is high

Large transformers, switchboards close to them and networks with long overhead lines can have X/R ratios of 10 or more, which gives κ above 1.7. Some device ratings are based on an assumed power factor; if the real X/R is higher than that assumption, the device's effective breaking capacity is lower than its label. That check belongs in the detailed design.

## Common mistakes

- Multiplying the rms fault current by √2 and calling it the peak.
- Comparing the peak current with a breaking capacity, which is an rms value.
- Using the switchboard's X/R for a device mounted at the transformer.

## Bringing it together

The new switchboard must withstand a peak of 43.66 kA and the main breaker at the transformer 64.22 kA. Chapter 5 brings the ratings together and lists what this calculation does not cover.

---

*Source: KEVOS notes on fault current. This chapter is general information, not electrical design advice.*
