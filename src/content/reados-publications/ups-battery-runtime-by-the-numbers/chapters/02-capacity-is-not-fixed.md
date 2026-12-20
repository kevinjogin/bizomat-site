---
book: ups-battery-runtime-by-the-numbers
chapterSlug: capacity-is-not-fixed
order: 2
title: "Capacity is not fixed"
description: "Why a battery delivers fewer ampere-hours at a high current, how Peukert's law estimates runtime, where the fit stops, and what constant-power tables and cut-off voltage add."
draft: false
---

A battery's rated capacity is a measurement under stated conditions. "100 Ah at the 20-hour rate" means the battery delivered 5 A for 20 hours, at a stated temperature, before its voltage fell to a stated final value, often 10.5 V for a 12 V lead-acid block. Draw 50 A and it will not last two hours, because capacity depends on how fast it is drawn.

## Why capacity falls with current

In a lead-acid cell the reaction at the plates uses sulphuric acid from the electrolyte. At a slow discharge, acid diffuses deep into the porous plates fast enough to keep the reaction going there. At a fast discharge, acid near the surface is used up faster than it is replaced, and the voltage reaches its end value while much of the active material is unused. Internal resistance adds to the effect: more current means more voltage drop inside the battery, so the cut-off comes sooner. Lithium-ion cells show the same effect much less strongly.

## Peukert's law

In 1897 Wilhelm Peukert described the relation between current and discharge time for lead-acid cells with a simple power law. Written in terms of the rated capacity, it gives the runtime directly.

```figure
type: formula
title: Runtime by Peukert's law
formula: t = H × (C ÷ (I × H))^k
step: t = 20 × (100 ÷ (56.6 × 20))^1.2 = 20 × 0.0883^1.2
step: t = 20 × 0.0543 = 1.087 h for a new battery at full capacity
caption: This is an illustration. When I equals C ÷ H, t equals H, so the law passes through the rated point. Chapter 3 adds the derating factors.
- t | runtime to the final voltage, h
- H | discharge time at which the capacity is rated, h
- C | rated capacity of one string, Ah
- I | current in each string, A
- k | Peukert exponent, 1 for an ideal battery, larger for real ones
```

The exponent k describes how strongly capacity falls with current. For lead-acid batteries it typically lies between about 1.1 and 1.3; for lithium-ion it is close to 1. Dana uses 1.2 for the hospital's VRLA blocks, to be confirmed against the maker's data.

At 56.6 A, the new battery lasts 1.087 hours and delivers 56.6 × 1.087 = 61.5 Ah, not 100 Ah. A simple division, which assumes capacity does not change with current, would promise 1.77 hours. The difference is the whole point of this chapter.

| Peukert exponent k | Runtime at 56.6 A, new | Ampere-hours delivered |
| --- | --- | --- |
| 1.0 | 1.77 h | 100 Ah |
| 1.1 | 1.39 h | 78.5 Ah |
| 1.2 | 1.09 h | 61.5 Ah |
| 1.3 | 0.85 h | 48.3 Ah |

A small change in k makes a large change here, because the current is more than 11 times the 20-hour current.

## Only a fit near the rated time

Peukert's law is a curve fitted to measurements, trustworthy only near the data behind it. An exponent found from discharges of 1 to 20 hours says little about a 10-minute discharge, and UPS batteries are usually asked for 5 to 30 minutes.

The KEVOS® [UPS battery runtime](/tools/ups-battery-runtime/) calculator flags this. For Dana's case at end of life it estimates 0.87 hours, outside the 1-hour to 20-hour range it treats as fitted, and warns that the result should be confirmed against the maker's constant-power data.

```figure
type: line
title: Runtime against UPS load, one 100 Ah string at end of life
x: Load, kW
y: Runtime, minutes
legend: Peukert, k = 1.2 | Capacity fixed, k = 1
mark: 20 | Dana's load
caption: This is an illustration from the UPS battery runtime calculator (92 % efficiency, 384 V, 80 % end of life). The relative gap between the lines grows with load.
- 5 | 275.4 | 339.1
- 10 | 119.9 | 169.6
- 15 | 73.7 | 113.0
- 20 | 52.2 | 84.8
- 25 | 39.9 | 67.8
- 30 | 32.1 | 56.5
```

## Constant-power tables and the cut-off voltage

Battery makers publish data for UPS duty as constant-power tables: the power each cell or block can deliver for times such as 5, 10, 15, 30 and 60 minutes, down to several final voltages. Because a UPS draws roughly constant power, these tables match the real duty better than any ampere-hour rating and already include the rise in current as the voltage falls. This book reproduces no maker's table; read the one for the exact battery offered.

To use one, convert the load to power per cell: 21,739 W from 192 cells is 113 W per cell. Check that the battery can supply at least that for the autonomy required, after the allowances in Chapter 3, in the column for the UPS's end voltage.

The UPS stops at a set cut-off voltage that protects the battery and the inverter. A table read at a lower final voltage than the UPS uses overstates the runtime, so ask the UPS supplier for the setting.

## Common mistakes

- Dividing ampere-hours by current and calling it runtime.
- Using an exponent found at slow rates to predict a five-minute discharge.
- Comparing batteries rated at different discharge times, such as 10 hours and 20 hours, as if their ampere-hours meant the same.
- Reading a constant-power table at a lower final voltage than the UPS cut-off.

## Exercise

Dana's load falls to 15 kW at night. Using k = 1.2 and the end-of-life battery, what runtime does the calculator give, and is it inside the fitted range?

**Answer:** The current is 15,000 ÷ (0.92 × 384) = 42.5 A, and the calculator gives 73.7 minutes, or 1.23 hours, which lies inside the 1-hour to 20-hour range.

---

*Source: KEVOS notes on UPS battery sizing. This chapter is general information, not an electrical design.*
