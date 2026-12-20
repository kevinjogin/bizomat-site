---
book: voltage-drop-by-the-numbers
chapterSlug: conductor-resistance-and-temperature
order: 2
title: "Conductor resistance and temperature"
description: "Calculate the resistance of copper and aluminium conductors per metre and correct it for operating temperature."
draft: false
---

Before calculating drop, Tom needs the resistance of the cable the electrician proposed: a four-core copper cable with 6 square millimetre conductors. Resistance depends on the metal, the cross-section and the temperature.

This is an illustration, continuing the fictional dust extractor installation.

## Resistance from resistivity

```figure
type: formula
title: Conductor resistance per metre
formula: R₂₀ = ρ₂₀ ÷ A
formula: R_T = R₂₀ × (1 + α (T − 20))
caption: ρ₂₀ is the resistivity at 20 °C in Ω·mm²/m, A the cross-section in mm², α the temperature coefficient of resistance per kelvin and T the conductor temperature in °C. R is in ohms per metre of one conductor.
- ρ₂₀ | resistivity at 20 °C
- α | temperature coefficient
- A | cross-section
```

The standard values used in this book are:

| Conductor | ρ₂₀ (Ω·mm²/m) | α (per K) |
| --- | --- | --- |
| Annealed copper, 100 per cent IACS | 1/58 = 0.017241 | 0.00393 |
| Aluminium, 61 per cent IACS | 0.028264 | 0.00403 |

Copper at 100 per cent of the International Annealed Copper Standard has a resistivity of exactly 1/58 Ω·mm²/m at 20 °C. Aluminium conducts about 61 per cent as well, so it needs roughly 1.6 times the cross-section for the same resistance.

## Tom's cable at 20 °C

R₂₀ = 0.017241 ÷ 6 = 0.002874 Ω/m, or 2.874 milliohms per metre.

Over a 60 metre route, one conductor has 0.172 ohms. That looks tiny, but at 32 amperes it loses 5.5 volts, and a three-phase circuit has more than one conductor in the current path.

## Correcting for temperature

A loaded cable runs warm. Thermoplastic (V-90 or similar PVC) insulated cables are commonly rated for conductor temperatures of 75 °C in normal use, and X-90 or XLPE cables for 90 °C. Resistance rises with temperature, so a calculation at 20 °C underestimates the drop at full load.

For Tom's cable at 75 °C:

R₇₅ = 0.002874 × (1 + 0.00393 × 55) = 0.002874 × 1.2162 = 0.003495 Ω/m.

The resistance is 22 per cent higher than at 20 °C. If the cable will run well below its rating, for example a large cable chosen for drop rather than current, its real temperature is lower and the drop slightly smaller. Using the insulation's maximum operating temperature is the conservative choice.

## Published values and this method

Cable selection standards and manufacturers publish resistances and voltage drops for each cable type and size, measured or calculated for real stranded conductors. Real conductors can differ slightly from the simple formula because of stranding, compaction and the conductor class. The formula is accurate enough to understand the design and check it; the final design should use the published values for the actual cable.

## Common mistakes

- Using resistance at 20 °C for a cable that will run hot at full load.
- Confusing ohms per metre of one conductor with ohms per metre of the circuit.
- Forgetting that aluminium needs about 1.6 times the area of copper for the same resistance.
- Mixing milliohms and ohms in one calculation.

## Practice

**Problem.** Find the resistance per metre of a 35 square millimetre aluminium conductor at 90 °C.

**Answer.** R₂₀ = 0.028264 ÷ 35 = 0.0008075 Ω/m. R₉₀ = 0.0008075 × (1 + 0.00403 × 70) = 0.0008075 × 1.2821 = 0.0010354 Ω/m, or 1.035 milliohms per metre.

## Bringing it together

Tom's 6 square millimetre copper conductors have 3.495 milliohms per metre at full-load temperature. Chapter 3 turns that into a voltage drop for his three-phase circuit, including the cable's reactance.

---

*Source: KEVOS notes on conductor resistance, using the IACS resistivity of copper. This chapter is general information.*
