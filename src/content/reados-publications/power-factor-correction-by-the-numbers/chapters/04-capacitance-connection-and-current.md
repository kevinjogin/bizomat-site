---
book: power-factor-correction-by-the-numbers
chapterSlug: capacitance-connection-and-current
order: 4
title: "Capacitance, connection and current"
description: "Convert a kvar rating into microfarads for delta, star and single-phase connections, find the capacitor current, and allow for the capacitor's rated voltage."
draft: false
---

Suppliers quote banks in kvar, but a capacitor is made in microfarads, and its reactive power depends on the voltage across it and the frequency. Converting between them shows why connection and voltage rating matter, and lets Mei check a supplier's datasheet.

This is an illustration, continuing the fictional moulding plant.

## Reactive power of a capacitor

```figure
type: formula
title: Reactive power of one capacitor
formula: Q = 2π f C V²
formula: I = 2π f C V = Q ÷ V
caption: f is the supply frequency in Hz, C the capacitance in farads and V the voltage across the capacitor in volts. Q is in var and I in amperes. Reactive power rises with the square of the voltage across the capacitor.
- C | capacitance
- V | voltage across the capacitor
```

## Delta connection

In a three-phase delta bank, each of three capacitors is connected between two lines and sees the full line voltage, 400 V. Each supplies one third of the bank: 118.4 ÷ 3 = 39.47 kvar.

C = 39,470 ÷ (2π × 50 × 400²) = 785 µF per capacitor.

Each capacitor carries 39,470 ÷ 400 = 98.7 A, and the current in each line feeding the bank is √3 × 98.7 = 170.9 A.

## Star connection

In a star bank, each capacitor is connected from a line to the star point and sees the phase voltage, 400 ÷ √3 = 230.9 V. To supply the same 39.47 kvar at a lower voltage, it needs three times the capacitance:

C = 39,470 ÷ (2π × 50 × 230.9²) = 2,355 µF per capacitor.

Each capacitor carries the line current, 170.9 A. Delta banks need less capacitance for the same kvar and are the usual arrangement for low-voltage correction. The KEVOS® [power factor correction calculator](/tools/power-factor-correction/) reports the capacitance and current for either connection.

## Single-phase

A single-phase load of 5 kW at a power factor of 0.70 on 230 V, corrected to 0.95, needs 3.46 kvar. The capacitor sees the full 230 V:

C = 3,460 ÷ (2π × 50 × 230²) = 208 µF, carrying 15 A.

The line current falls from 31.1 A to 22.9 A.

## Rated voltage

Low-voltage power factor capacitors are usually rated above the supply's nominal voltage, to allow for supply variation and harmonic voltages. A capacitor delivers its nameplate kvar only at its rated voltage. Because reactive power varies with the square of voltage, a 50 kvar capacitor rated at 440 V delivers 50 × (400 ÷ 440)² = 41.3 kvar on a 400 V supply. Banks with detuning reactors, described in Chapter 5, raise the voltage across the capacitors and need a higher rating still.

When comparing quotes, check whether the kvar is stated at the supply voltage or at the capacitor's rated voltage. The difference can be 20 per cent.

## Frequency

Reactive power is proportional to frequency. A capacitor rated for 60 Hz gives only five sixths of its kvar on a 50 Hz supply. Imported equipment should be checked.

## Stored energy

A capacitor holds charge after it is disconnected. Power factor capacitors have discharge resistors that bring the voltage down to a safe level within a stated time, but a failed resistor can leave a capacitor charged. Only licensed electricians should work on capacitor banks, following the manufacturer's isolation and discharge procedure.

## Common mistakes

- Using the line voltage for a star-connected capacitor, understating the capacitance needed by a factor of three.
- Taking nameplate kvar at face value when the capacitor's rated voltage is above the supply voltage.
- Sizing cables and fuses for the capacitor's nominal current without allowing for harmonics and tolerance.
- Working on a disconnected bank without checking it has discharged.

## Practice

**Problem.** A delta bank must supply 60 kvar on a 400 V, 50 Hz supply. What capacitance is each capacitor, and what current does it carry?

**Answer.** Each capacitor supplies 20 kvar at 400 V. C = 20,000 ÷ (2π × 50 × 160,000) = 398 µF. Current = 20,000 ÷ 400 = 50 A in each capacitor, and √3 × 50 = 86.6 A in each line.

## Bringing it together

Mei's 118.4 kvar delta bank needs three 785 µF capacitors at 400 V, or capacitors rated at a higher voltage with correspondingly higher nameplate kvar. Chapter 5 covers the risks that decide how the bank should be built.

---

*Source: KEVOS notes on power factor capacitors. This chapter is general information; capacitor banks must be specified and installed by licensed electricians.*
