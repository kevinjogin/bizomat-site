---
book: voltage-drop-by-the-numbers
chapterSlug: what-voltage-drop-does-not-check
order: 5
title: "What a voltage drop calculation does not check"
description: "Place voltage drop among the other cable checks: current rating, installation conditions, protection, fault loop impedance and earthing, and know who must sign off."
draft: false
---

Tom's 6 mm² cable passes the voltage drop check. That does not make it the right cable. A cable must pass several independent tests, and voltage drop is only one of them. This chapter lists the others so that a drop calculation is never mistaken for a design.

This is an illustration, completing the fictional dust extractor installation.

## Current-carrying capacity

A cable must carry the design current without its insulation exceeding its temperature limit. Its rating depends on the conductor size, the insulation, and above all how it is installed: clipped to a wall, in conduit, buried, in a tray with other cables, in a hot roof space. Grouping and high ambient temperature reduce the rating, sometimes by a third or more. Cable selection standards give ratings and correction factors for each case.

A cable sized only for drop may still be too small for current on a short run, and a cable sized only for current may fail the drop check on a long one. Do both.

## Protection

The circuit's protective device, such as a circuit breaker, must protect the cable against overload and short circuit. Its rating must lie between the design current and the cable's current-carrying capacity, with the coordination conditions the Wiring Rules set out. A larger cable chosen for drop may allow a larger device, or the device may already be fixed by the equipment.

## Fault loop impedance

If an active conductor touches earthed metal, the fault current must be large enough to operate the protective device quickly. That depends on the impedance of the whole fault loop: the supply, the active conductor and the protective earth conductor back to the source. Long runs of small cable can have so much impedance that a fault does not trip the breaker in time, leaving metal parts live. This check often governs long final circuits, and it needs the earth conductor size and the supply impedance as well as the active conductor.

## Earthing and residual current devices

The earthing system, the size of the protective earth conductor and the need for residual current devices are set by the Wiring Rules and depend on the installation. None of them appear in a voltage drop calculation.

## Harmonics and unbalance

Variable speed drives, LED drivers and other electronic loads draw non-sinusoidal current. Harmonic currents add heating and, in three-phase four-wire systems, can load the neutral heavily. The simple drop formula assumes sinusoidal, balanced currents.

```figure
type: checklist
title: Checks every new cable needs, in addition to voltage drop
caption: This is an illustration of the scope of a cable design, not a design procedure. The licensed electrician designs and certifies the installation to AS/NZS 3000 and the cable selection standards.
- Current-carrying capacity for the installation method, grouping and ambient temperature
- Protective device rating and coordination with the cable
- Fault loop impedance and disconnection time
- Protective earth conductor size and earthing arrangement
- Residual current device requirements
- Harmonic and neutral current where electronic loads are present
- Voltage drop from the point of supply, including motor starting
```

## Who signs off

In every Australian state and territory, electrical installation work must be carried out by a licensed electrician, who tests the work and issues the certificate the jurisdiction requires. An owner can and should understand the numbers, ask what drop and fault loop impedance the design achieves, and question a cable that looks marginal. The design and the certificate are the electrician's.

## Bringing it together for Tom

Tom asks his electrician four questions, each answered in a few minutes: what is the drop at full load, including the submain? What is the starting dip, and is a soft starter worthwhile? Is 6 mm² rated for 32 A in the planned installation method? Does the circuit meet the fault loop requirement at 60 m? The electrician confirms the cable, recommends a soft starter for the extractor, and notes that the protective earth conductor must be checked for the fault loop at that length.

## Common mistakes

- Treating a passing drop calculation as a complete cable design.
- Forgetting derating when cables are grouped or run through hot spaces.
- Leaving fault loop impedance to the final test instead of checking it at design.
- Sizing the neutral for balanced load when electronic loads produce heavy neutral currents.

## Practice

**Problem 1.** A 400 V three-phase circuit carries 50 A over 80 m in 10 mm² copper at 75 °C, power factor 0.9 and reactance 0.09 mΩ/m. What is the drop?

**Problem 2.** Is the cable acceptable if 2 per cent of a 5 per cent allowance is used upstream?

## Answers

**Problem 1.** R = 0.017241 ÷ 10 × 1.2162 = 2.097 mΩ/m. sin φ = 0.436. Effective impedance = 2.097 × 0.9 + 0.09 × 0.436 = 1.887 + 0.039 = 1.926 mΩ/m. Drop = √3 × 50 × 80 × 0.001926 = 13.35 V, 3.34 per cent.

**Problem 2.** Only 3 per cent is left, and 3.34 per cent exceeds it, so the cable fails for drop. The next size up, 16 mm², or a better share of the allowance, would be needed, and the chosen size must still pass the other checks in this chapter.

## Bringing it together

Voltage drop is a quick, reliable first check that catches undersized long runs before they cause trouble. It is one check among several. Use it to ask better questions, and leave the design to the people licensed to sign it.

---

*Source: KEVOS notes on low-voltage cable design, with scope taken from AS/NZS 3000:2018 and AS/NZS 3008.1.1:2017 (no clauses or tables reproduced). This chapter is general information; electrical work must be designed and carried out by a licensed electrician.*
