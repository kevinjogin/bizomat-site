---
book: motor-starting-by-the-numbers
chapterSlug: modelling-a-direct-on-line-start
order: 2
title: "Modelling a direct-on-line start"
description: "Turn the switchboard fault level, cable data and motor locked-rotor data into impedances, and calculate the starting current, the dip and the starting torque."
draft: false
---

A motor-starting study at its simplest treats the stalled motor as a fixed impedance and the supply as a voltage behind its own impedance. The current, the dip and the voltage at the motor then follow from a voltage divider.

This is an illustration, continuing the fictional farm.

## Full-load and locked-rotor current

```figure
type: formula
title: Full-load current and locked-rotor impedance
formula: I_FL = P ÷ (√3 × U × η × cos φ)
formula: Z_m = U ÷ (√3 × k × I_FL), at the locked-rotor power factor
caption: P is the rated output, U the line voltage, η the efficiency, cos φ the full-load power factor and k the locked-rotor current as a multiple of full-load current.
- I_FL | full-load current
- k | locked-rotor current multiple
- Z_m | locked-rotor impedance per phase
```

I_FL = 75,000 ÷ (√3 × 400 × 0.945 × 0.86) = 133.2 A. At full voltage the motor would draw 7 × 133.2 = 932 A, so its locked-rotor impedance is Z_m = 400 ÷ (√3 × 932.4) = 0.2477 Ω. At a power factor of 0.3, that is R_m = 0.0743 Ω and X_m = 0.2363 Ω.

## The supply and the cable

The fault level at the switchboard sets the supply impedance: Z_s = U² ÷ S_k = 400² ÷ 5,000,000 = 0.0320 Ω. With an X/R ratio of 5, R_s = 0.0063 Ω and X_s = 0.0314 Ω.

The 80 m motor cable, at 0.193 Ω/km and 0.08 Ω/km, adds R_c = 0.0154 Ω and X_c = 0.0064 Ω. For a starting study, use the cable resistance at its operating temperature; the motor will usually start from warm.

## Current, dip and motor voltage

The three impedances are in series:

| Part | R (Ω) | X (Ω) |
| --- | --- | --- |
| Supply | 0.0063 | 0.0314 |
| Cable | 0.0154 | 0.0064 |
| Motor at standstill | 0.0743 | 0.2363 |
| Total | 0.0960 | 0.2741 |

|Z| = √(0.0960² + 0.2741²) = 0.2904 Ω, so the starting current is (400 ÷ √3) ÷ 0.2904 = 795 A, less than the 932 A the motor would draw from a perfect supply.

```figure
type: formula
title: Voltage dip at the switchboard and voltage at the motor
formula: dip = 1 − |Z_c + Z_m| ÷ |Z_s + Z_c + Z_m|
formula: V_motor = |Z_m| ÷ |Z_s + Z_c + Z_m|
caption: Impedances add as resistance and reactance separately. Both results are fractions of the voltage before the start.
- dip | fall in switchboard voltage
- V_motor | voltage at the motor during the start
```

|Z_c + Z_m| = √(0.0897² + 0.2427²) = 0.2588 Ω, so the switchboard keeps 0.2588 ÷ 0.2904 = 89.1 % of its voltage: a **dip of 10.9 %**. The motor sees 0.2477 ÷ 0.2904 = **85.3 %** of nominal voltage.

## Starting torque

At 85.3 % voltage, the motor's starting torque is 220 % × 0.853² = 160 % of full-load torque, far more than the pump's 20 %. Torque is not the problem; the dip is. At 10.9 %, more than twice the operator's 5 % limit, the farm's own contactors could chatter and the neighbours would notice.

The KEVOS® [motor starting voltage dip](/tools/motor-starting-voltage-dip/) calculator, with a 5 MVA fault level and a 20 % load torque, gives the same 795 A, 10.9 % and 85.3 %, and reports "VOLTAGE DIP TOO LARGE".

## What the model assumes

- The motor is a constant impedance at standstill. In reality its impedance rises as it speeds up, so the dip is largest at the instant of starting and the model describes that worst moment.
- The supply voltage behind its impedance stays constant. Transformer tap changers and other loads are ignored.
- Torque follows the square of voltage. Real torque curves vary with speed; the run-up needs the maker's speed–torque curve.

## Common mistakes

- Using the cold cable resistance from a fault study, which understates the voltage drop in the cable.
- Calculating the dip with the motor's full-load power factor instead of its locked-rotor power factor.
- Adding impedance magnitudes instead of resistance and reactance.

## Bringing it together

A direct-on-line start on this supply dips the switchboard by 10.9 %. Chapter 3 shows how much of that is down to the weak supply.

---

*Source: KEVOS notes on motor starting. This chapter is general information, not electrical design advice.*
