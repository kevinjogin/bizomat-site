---
book: power-factor-correction-by-the-numbers
chapterSlug: sizing-the-capacitor-bank
order: 3
title: "Sizing the capacitor bank"
description: "Calculate the kvar needed to reach a target power factor, compare targets by their marginal return, and choose between fixed and automatically switched banks."
draft: false
---

Capacitors draw reactive current that is opposite in phase to the reactive current of motors. Placed on the same supply, they cancel part of it, so the network supplies less. The size of the bank, in kvar, is the reactive power that must be cancelled to reach the target power factor.

This is an illustration, continuing the fictional moulding plant.

## The sizing formula

```figure
type: formula
title: Capacitor bank rating for a target power factor
formula: Q_c = P × (tan φ₁ − tan φ₂)
formula: tan φ = √(1 − pf²) ÷ pf
caption: P is the real power in kW at the condition being corrected, φ₁ the angle at the existing power factor and φ₂ the angle at the target. Q_c is the capacitive reactive power the bank must supply, in kvar.
- Q_c | bank rating in kvar
- φ₁ | existing angle
- φ₂ | target angle
```

For Mei's plant: tan φ₁ at 0.78 is 0.8023 and tan φ₂ at 0.95 is 0.3287.

Q_c = 250 × (0.8023 − 0.3287) = 250 × 0.4736 = 118.4 kvar.

The KEVOS® [power factor correction calculator](/tools/power-factor-correction/) gives the same 118.4 kvar, with reactive power falling from 200.6 to 82.2 kvar and apparent power from 320.5 to 263.2 kVA.

## Choosing the target

A higher target needs more kvar for less additional saving, because the power triangle flattens as the angle approaches zero.

| Target power factor | Bank rating | Apparent power | Saving at A$12 per kVA |
| --- | --- | --- | --- |
| 0.95 | 118.4 kvar | 263.2 kVA | A$688 a month |
| 0.98 | 149.8 kvar | 255.1 kVA | A$785 a month |
| 1.00 | 200.6 kvar | 250.0 kVA | A$846 a month |

Going from 0.95 to 0.98 adds 31.4 kvar for A$97 a month more. Going from 0.98 to 1.00 adds another 50.8 kvar for A$61 a month more, and brings the risk of over-correction at light load. Most designs aim between 0.95 and 0.98, or at whatever the network operator requires.

```figure
type: bars
title: Bank size needed for each target power factor
x: Target power factor
y: Bank rating, kvar
caption: This is an illustration for 250 kW at an existing power factor of 0.78. Each step towards unity costs more capacitance for less saving.
- 0.90 | 79.5
- * 0.95 | 118.4
- 0.98 | 149.8
- 1.00 | 200.6
```

## Fixed or switched

The 118.4 kvar is right at 250 kW and a power factor of 0.78. But the plant's load changes through the day. On the night shift, with half the moulding machines idle, the load might be 100 kW at a power factor of 0.70, needing only about 100 × (1.020 − 0.329) = 69 kvar to reach 0.95. Its whole reactive demand is about 102 kvar. A fixed 118 kvar bank would supply more reactive power than the plant uses, pushing the site to a leading power factor and raising the voltage.

An automatic bank divides the capacitance into steps, for example six steps of 20 kvar, and a controller switches steps in and out to hold the target as the load changes. For a plant with a varying load, an automatic bank is the normal choice. A fixed capacitor is suitable for correcting a single large motor that runs at steady load, connected so that it is switched with the motor.

## Where to connect

Correction can be placed at each motor, at distribution boards or at the main switchboard.

- **At the main switchboard**, one automatic bank corrects the whole site and lowers the demand charge, but does nothing for losses inside the site.
- **At individual large motors**, correction lowers current in the motor's own cable and switches with the motor, but costs more per kvar and must be sized to avoid problems when the motor is switched off.
- **At distribution boards**, a compromise.

Mei's priority is the demand charge, so a bank at the main switchboard makes sense.

## Common mistakes

- Sizing for the maximum demand without checking the light-load reactive power.
- Choosing unity as the target, buying expensive capacitance for little extra saving.
- Using nameplate motor data instead of measured load, so the bank is far too large or small.
- Fitting a fixed bank on a site with a strongly varying load.

## Bringing it together

A 118.4 kvar automatic bank at the main switchboard brings Mei's plant to 0.95 at maximum demand. Chapter 4 turns kvar into capacitors.

---

*Source: KEVOS notes on power factor correction. This chapter is general information.*
