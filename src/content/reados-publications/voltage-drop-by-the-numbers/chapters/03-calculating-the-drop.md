---
book: voltage-drop-by-the-numbers
chapterSlug: calculating-the-drop
order: 3
title: "Calculating the drop in single-phase and three-phase circuits"
description: "Apply the voltage drop formula with resistance, reactance and power factor to single-phase and balanced three-phase circuits, and express it in millivolts per ampere metre."
draft: false
---

With the resistance known, Tom can calculate the drop on the 60 metre run to his extractor. The formula is the same for single-phase and three-phase circuits apart from one factor, and it includes the cable's reactance, which matters more for larger cables and lower power factors.

This is an illustration, continuing the fictional dust extractor installation.

## The formula

```figure
type: formula
title: Voltage drop in an alternating current circuit
formula: V_d = k × I × L × (R cos φ + X sin φ)
formula: Per cent drop = 100 × V_d ÷ V
caption: I is the load current in amperes, L the route length one way in metres, R and X the resistance and reactance of one conductor in ohms per metre, and cos φ the load power factor. k is √3 for a balanced three-phase circuit, with V the line voltage, and 2 for a single-phase two-wire circuit, with V the line-to-neutral voltage.
- k | √3 or 2
- R cos φ + X sin φ | effective impedance per metre
```

The factor 2 for single-phase counts the outgoing and return conductors. The factor √3 for three-phase converts the drop in one phase conductor into the drop between lines, which is what a three-phase load sees.

## Reactance and power factor

A cable's reactance comes from the magnetic field around its conductors. It depends on the spacing of the conductors, not much on their size, and for multicore cables is typically less than a tenth of a milliohm per metre at 50 hertz. For small cables resistance dominates; for large cables, whose resistance is small, reactance can contribute a significant share of the drop. Take the reactance from the cable data.

The power factor decides how resistance and reactance combine. At unity power factor only resistance matters. Motors at full load commonly run at power factors around 0.8 to 0.9; at starting, the power factor is much lower.

## Tom's circuit

Design current 32 A, route 60 m, 6 mm² copper at 75 °C (R = 3.495 mΩ/m), reactance 0.1 mΩ/m, power factor 0.85 (so sin φ = 0.527).

Effective impedance: 3.495 × 0.85 + 0.1 × 0.527 = 2.971 + 0.053 = 3.023 mΩ/m.

Drop: √3 × 32 × 60 × 0.003023 = 10.05 V.

Per cent: 100 × 10.05 ÷ 400 = 2.51 per cent.

The motor sees about 390 volts. If the submain uses 1.5 per cent, the total is about 4.0 per cent, within a 5 per cent allowance with a little margin.

## Millivolts per ampere metre

Designers often express a cable's drop as millivolts per ampere per metre of route, which folds k, R, X and the power factor into one figure:

mV/A·m = k × (R cos φ + X sin φ) × 1000.

For Tom's cable, √3 × 3.023 = 5.236 mV/A·m. Multiply by the current and the route length to get the drop: 5.236 × 32 × 60 = 10,053 mV, the same 10.05 V. Cable standards tabulate values of this kind for each cable type, size and installation; when using them, check whether they assume unity power factor or include reactance.

## A single-phase example

A 230 V single-phase circuit supplies a 20 A heater 30 m away in 2.5 mm² copper at 75 °C. At unity power factor, reactance drops out.

R = 0.017241 ÷ 2.5 × 1.2162 = 8.387 mΩ/m.

Drop: 2 × 20 × 30 × 0.008387 = 10.06 V, which is 4.38 per cent of 230 V.

The single-phase circuit loses about the same volts as Tom's three-phase circuit, carrying less current over half the distance, because it has a smaller conductor and the factor 2, and its percentage is larger because it is measured against 230 V.

## Checking with the calculator

The KEVOS® [voltage drop calculator](/tools/voltage-drop-check/) takes the circuit type, voltage, current, length, conductor material, size, temperature, power factor and reactance. For Tom's circuit it reports 3.4947 mΩ/m, 5.2363 mV/A·m, a drop of 10.054 V or 2.51 per cent, 389.95 V at the load and about 644 W lost in the conductors at full load.

## Common mistakes

- Using the factor 2 for a three-phase circuit, which overstates the drop by about 15 per cent.
- Measuring a three-phase drop against 230 V instead of 400 V.
- Doubling the route length and also using the factor 2, counting the return path twice.
- Ignoring reactance on large cables, where it can be a large part of the drop.

## Bringing it together

Tom's cable loses 2.51 per cent at full load. Chapter 4 asks the reverse questions: how long could the run be, and what is the smallest cable that would do?

---

*Source: KEVOS notes on voltage drop calculation. This chapter is general information; electrical work must be designed and carried out by a licensed electrician.*
