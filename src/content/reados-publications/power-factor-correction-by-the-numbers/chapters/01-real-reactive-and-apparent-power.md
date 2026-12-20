---
book: power-factor-correction-by-the-numbers
chapterSlug: real-reactive-and-apparent-power
order: 1
title: "Real, reactive and apparent power"
description: "Build the power triangle, see why induction motors draw reactive power, and calculate apparent power and current from real power and power factor."
draft: false
---

Mei is the engineering manager at a plastics moulding plant. Her monthly electricity bill has a line labelled "demand charge, kVA" that is larger than she expected. The plant's maximum demand last month was 250 kilowatts, but the bill charges for 320 kilovolt-amperes. The difference is reactive power, and understanding it is the first step to reducing it.

This is an illustration. The plant, its tariff and its figures are invented.

## Three kinds of power

**Real power**, P, measured in kilowatts, does useful work: it turns motors, heats barrels and lights the building. It is what an energy meter counts in kilowatt-hours.

**Reactive power**, Q, measured in kilovolt-amperes reactive (kvar), flows back and forth between the supply and the magnetic fields of motors, transformers and other inductive equipment each cycle. It does no net work, but it is needed: an induction motor cannot make its magnetic field without it.

**Apparent power**, S, measured in kilovolt-amperes, is the combination the supply must actually deliver. Cables, switchgear and transformers are sized for apparent power, because it sets the current.

## The power triangle

```figure
type: formula
title: The power triangle
formula: S² = P² + Q²
formula: Power factor = cos φ = P ÷ S
formula: Q = P × tan φ
caption: P is real power in kW, Q reactive power in kvar and S apparent power in kVA. φ is the angle between voltage and current. The relations hold for sinusoidal voltage and current.
- P | real power
- Q | reactive power
- S | apparent power
```

For Mei's plant, P = 250 kW and the power factor is 0.78:

- S = 250 ÷ 0.78 = 320.5 kVA;
- tan φ = √(1 − 0.78²) ÷ 0.78 = 0.6258 ÷ 0.78 = 0.8023;
- Q = 250 × 0.8023 = 200.6 kvar.

Check: √(250² + 200.6²) = √(62,500 + 40,240) = 320.5 kVA.

## Current follows apparent power

The current in each line of a three-phase supply is:

I = S × 1000 ÷ (√3 × V).

At 400 V, Mei's 320.5 kVA draws 462.6 A in each line. If the same 250 kW were drawn at unity power factor, the current would be 360.8 A. The extra 100 A carries reactive power: it does no work but it heats every cable and transformer between the network and the motors.

## Where reactive power comes from

Induction motors are the main source in most factories. A motor's power factor is best near full load and falls sharply at light load, because the magnetising current stays roughly constant while the working current falls. A plant with many oversized or lightly loaded motors therefore has a poor power factor. Transformers, welding machines, induction furnaces and older fluorescent lighting with magnetic ballasts add more.

Variable speed drives and many electronic loads present a different problem: they can have a good displacement power factor but draw distorted current. That matters for correction and is covered in Chapter 5.

## Reading the bill

Mei's tariff, like many Australian business network tariffs, charges each month for the maximum demand in kVA. At A$12 per kVA per month, her 320.5 kVA costs about A$3,846 a month. A plant drawing the same real power at a power factor of 0.95 would pay for 263.2 kVA, or about A$3,158. The difference is what correction is worth on this line of the bill.

## Common mistakes

- Treating kW and kVA as the same thing on a bill or a transformer rating.
- Assuming reactive power is wasted energy. It is not consumed, but the current that carries it causes real losses.
- Measuring power factor once at full load and assuming it holds at light load.
- Ignoring the difference between distorted current from electronic loads and the displacement of motor current.

## Bringing it together

Mei's plant draws 200.6 kvar of reactive power, raising its apparent power to 320.5 kVA and its current by about 100 A. Chapter 2 prices what that costs beyond the demand charge.

---

*Source: KEVOS notes on alternating current power. This chapter is general information.*
