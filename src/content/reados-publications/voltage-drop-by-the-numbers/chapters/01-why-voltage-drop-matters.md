---
book: voltage-drop-by-the-numbers
chapterSlug: why-voltage-drop-matters
order: 1
title: "Why voltage drop matters"
description: "See what low voltage does to motors, heaters, lighting and controls, and how an installation's allowance for drop is shared between its circuits."
draft: false
---

Tom owns a joinery workshop. He is buying a dust extraction unit with a 15 kilowatt three-phase motor, to sit outside the far wall, about 60 metres of cable route from the main switchboard. The electrician has quoted a cable size, and Tom wants to understand the numbers well enough to ask sensible questions.

This is an illustration. The workshop, its equipment and its figures are invented.

## Where the voltage goes

Current flowing through a conductor's resistance loses voltage in proportion to the current and the resistance: Ohm's law. In an alternating current circuit the cable's inductive reactance adds to the loss, depending on the load's power factor. The voltage available at the load is the supply voltage less the drop in the cable.

A drop of 2 per cent on a 400 volt supply is 8 volts. A drop of 8 per cent is 32 volts, leaving 368 volts at the motor.

## What low voltage does

**Induction motors.** A motor's torque is roughly proportional to the square of its supply voltage. At 92 per cent voltage, torque falls to about 85 per cent. To deliver the same mechanical power, the motor draws more current, which heats the windings and shortens insulation life. During starting, when current is several times normal, a weak supply can stop the motor reaching speed at all.

**Resistance heaters.** A heater's power is proportional to the square of voltage. At 95 per cent voltage, a heater gives about 90 per cent of its rated output, so a process takes longer to reach temperature.

**Lighting and electronics.** Older lamps dim and lose life; modern LED drivers and controls usually tolerate a range, but contactors, relays and some drives trip or drop out on low voltage, especially during a motor start elsewhere on the same circuit.

**Energy.** The voltage lost in a cable is power turned into heat. On a long, heavily loaded run, the cost of that wasted energy over the cable's life can exceed the cost of a larger cable.

```figure
type: compare
title: Approximate effect of supply voltage on common loads
cols: Motor torque | Heater output
rowhead: Voltage at the load
- 100 per cent | 100% | 100%
- 95 per cent | 90% | 90%
- * 92 per cent | 85% | 85%
- 90 per cent | 81% | 81%
caption: This is an illustration. Both rise and fall with the square of voltage, a first approximation; real motors also change speed and current, and real heater elements change resistance with temperature.
```

## The installation's allowance

AS/NZS 3000 limits the total voltage drop between the point of supply and any point in an installation, generally to 5 per cent of the nominal voltage, with some exceptions. Always read the current edition for the exact requirement. The limit applies to the whole route, not to each cable on its own.

Tom's supply arrives at a main switchboard and feeds a distribution board in the machine area through a submain. If the submain already uses 1.5 per cent at its design load, the final circuit to the extractor can use only the remaining 3.5 per cent. Sharing the allowance is a design decision: a generous submain leaves more room for the final circuits.

## Nominal voltages

In Australia the nominal low-voltage supply is 230 volts between an active conductor and neutral and 400 volts between active conductors. A balanced three-phase load's drop is measured against the 400 volt line voltage; a single-phase load's against 230 volts.

## How this applies to a small Australian business

Voltage drop is most often a problem on long runs to sheds, pumps, outbuildings, signs and machines placed at the far end of a building, exactly where extensions to existing installations go. Asking the electrician what drop the proposed cable gives at full load, and what is already used upstream, is a reasonable question for any owner.

## Common mistakes

- Treating the 5 per cent limit as available to the final circuit alone, forgetting the submain.
- Calculating drop at a light load instead of the design current.
- Ignoring motor starting, when current and drop are several times higher.
- Assuming a cable that is not overheating must be large enough for drop.

## Bringing it together

Tom's extractor needs a cable that delivers close to 400 volts at full load and lets the motor start reliably, using no more than the share of the drop allowance left after the submain. Chapter 2 calculates the cable's resistance.

---

*Source: KEVOS notes on low-voltage cable design. This chapter is general information; electrical work must be designed and carried out by a licensed electrician.*
