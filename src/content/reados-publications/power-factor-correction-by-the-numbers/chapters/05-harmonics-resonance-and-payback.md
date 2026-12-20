---
book: power-factor-correction-by-the-numbers
chapterSlug: harmonics-resonance-and-payback
order: 5
title: "Harmonics, resonance, over-correction and payback"
description: "Recognise when a capacitor bank can resonate with the supply, why detuned banks exist, how over-correction happens, and how to judge payback honestly."
draft: false
---

Capacitors are simple components, but a bank connected to a factory supply becomes part of a resonant circuit with the transformer and the network. On a site with variable speed drives or other electronic loads, a badly chosen bank can amplify harmonic currents, overheat and fail, or disturb the equipment it was meant to help. This chapter covers the risks, then the payback.

This is an illustration, completing the fictional moulding plant.

## Harmonics

Variable speed drives, rectifiers, LED drivers and computers draw current in pulses rather than smooth sine waves. That distorted current contains harmonics: currents at whole multiples of the supply frequency. Six-pulse drives, common in factories, produce mainly the fifth and seventh harmonics, at 250 Hz and 350 Hz on a 50 Hz supply.

A capacitor's impedance falls as frequency rises, so capacitors attract harmonic current. That alone can overload them.

## Resonance

The supply transformer's inductance and the capacitor bank form a parallel resonant circuit. At its resonant frequency, a small harmonic current from the drives can produce a large circulating current and a large harmonic voltage. A widely used estimate of the resonant harmonic order is:

```figure
type: formula
title: Approximate parallel resonance of a capacitor bank with the supply
formula: h_r ≈ √(S_sc ÷ Q_c)
caption: S_sc is the short-circuit power at the bank's connection point in kVA, roughly the transformer rating divided by its per-unit impedance when the network behind it is strong, and Q_c the connected capacitance in kvar. h_r is the harmonic order at which resonance occurs.
- h_r | resonant harmonic order
- S_sc | short-circuit power
- Q_c | capacitor kvar
```

Mei's site transformer is 400 kVA with an impedance of 4 per cent, giving a short-circuit power of about 400 ÷ 0.04 = 10,000 kVA.

- With 118 kvar connected, h_r ≈ √(10,000 ÷ 118) = 9.2.
- With 150 kvar, h_r ≈ 8.2.
- With 200 kvar, h_r ≈ 7.1, almost exactly on the seventh harmonic that the plant's drives produce.

An automatic bank switches steps in and out, so the resonant frequency moves through the day. If the plant has significant drive load, at some stage it is likely to land near the fifth or seventh harmonic.

## Detuned banks

The usual remedy is a detuned bank: each capacitor step is fitted with a series reactor that tunes the combination below the lowest significant harmonic, typically below the fifth. The bank then looks inductive to harmonics and cannot resonate with them, while still supplying reactive power at 50 Hz. Detuning raises the voltage across the capacitors, so they need a higher voltage rating, and the bank costs more. On any site with meaningful drive load, a power quality survey to measure harmonics should come before the bank is specified.

## Over-correction and switching

A leading power factor, from too much capacitance at light load, raises the site voltage and can be penalised by some tariffs. Automatic control prevents it, provided the controller's current transformer is in the right place and its settings are checked at commissioning.

Switching a capacitor step on causes a brief inrush current and voltage transient. Banks use contactors designed for capacitor duty, often with damping resistors, and the controller waits for a step to discharge before reconnecting it.

## Payback

Mei obtains a quotation for a 120 kvar automatic detuned bank, installed, of A$24,000. She estimates savings of about A$8,260 a year in demand charges and A$1,300 a year in losses, A$9,560 in total. Simple payback is 24,000 ÷ 9,560 = 2.5 years.

Two cautions. Savings depend on the tariff, which can change. And capacitors age: their capacitance falls over the years, and failed steps are common in neglected banks. Budget for an annual inspection and occasional replacement, and track the power factor on the bill each month so that a failing bank is noticed.

## How this applies to a small Australian business

Correction is worthwhile where the bill has a kVA demand charge and the power factor at maximum demand is well below the target, or where the supply is near its capacity. Start with the bill and a power quality log. Ask any supplier for the harmonic measurements behind their proposal, the capacitors' rated voltage, whether the bank is detuned, and the maintenance it needs.

## Common mistakes

- Installing an undetuned bank on a site with many drives, and finding failed capacitors within a year.
- Sizing to unity and over-correcting at light load.
- Estimating payback from the full demand charge when only part of it is reactive.
- Never checking the bank after installation.

## Practice problems

**Problem 1.** A site draws 180 kW at a power factor of 0.72. What bank corrects it to 0.95, and what does it save at A$12 per kVA per month?

**Problem 2.** A 1,000 kVA transformer with 5 per cent impedance feeds a 300 kvar bank. Estimate the resonant harmonic order.

**Problem 3.** A business on an energy-only tariff with no demand charge asks whether correction will cut its bill by 20 per cent. What do you tell them?

## Answers

**Problem 1.** tan φ₁ = 0.9638 and tan φ₂ = 0.3287, so Q_c = 180 × 0.6351 = 114.3 kvar. Apparent power falls from 250.0 to 189.5 kVA, saving 60.5 kVA × A$12 = A$726 a month. The KEVOS® [power factor correction calculator](/tools/power-factor-correction/) gives the same figures.

**Problem 2.** S_sc ≈ 1,000 ÷ 0.05 = 20,000 kVA. h_r ≈ √(20,000 ÷ 300) = 8.2, between the seventh and the eleventh harmonics. If drives are present, a harmonic survey and probably a detuned bank are needed.

**Problem 3.** Without a demand charge, the bill saving is limited to the reduction in losses in the site's own cables and transformer, usually a small part of the bill. Correction may still help with capacity or voltage, but a 20 per cent bill reduction is not realistic.

## Bringing it together

Correction pays where the tariff rewards it, and stays safe where the bank is designed for the site's harmonics. Mei specifies a 120 kvar automatic detuned bank after a power quality survey, with payback of about two and a half years and an annual inspection in the maintenance plan.

---

*Source: KEVOS notes on power factor correction, drawing on IEEE Std 1036-2020 for scope and the standard resonance estimate. This chapter is general information; capacitor banks must be specified and installed by licensed electricians.*
