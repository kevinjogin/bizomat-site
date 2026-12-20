---
book: ups-battery-runtime-by-the-numbers
chapterSlug: what-a-ups-battery-must-do
order: 1
title: "What a UPS battery must do"
description: "Set the autonomy a UPS battery must give, tell kW from kVA, and turn the load into battery current through the inverter with I = P ÷ (η V)."
draft: false
---

A UPS battery carries the load from the moment the mains fails until something else takes over: a standby generator that starts within seconds, a generator started by hand after an automatic start fails, or nothing, in which case the battery must last until the equipment has shut down in an orderly way. The time it must give is its autonomy, a decision about risk before it is a calculation.

This is an illustration with invented people and figures. Dana, the facilities engineer at a regional hospital in Wagga Wagga, looks after the UPS that feeds the hospital's main IT room. The site has a standby diesel generator. The hospital's IT policy asks for 30 minutes of battery autonomy, built up from three allowances: about 15 minutes for staff to reach the generator and start it by hand if the automatic start fails, 10 minutes for the servers and storage to shut down cleanly if it still will not run, and 5 minutes of margin. Writing the allowances down means a later request for more or less autonomy is argued on them, not on a round number.

## Real power, not apparent power

UPS units are rated in both kVA and kW, for example 30 kVA and 27 kW. The kVA figure is apparent power, voltage times current, which limits the inverter's switches. The kW figure is real power, the rate at which energy is actually used. Reactive power flows back and forth between the load and the inverter's output stage without being drawn from the battery, so the battery supplies real power plus the inverter's losses.

Dana's metering shows the IT load at 20 kW with a power factor of 0.95, which is 20 ÷ 0.95 = 21.1 kVA. The battery calculation uses the 20 kW. Using 21.1 kVA would overstate the current by about 5 %; using the UPS's nameplate rating instead of the measured load can lead to a battery far larger than needed.

## From load to battery current

The inverter turns DC from the battery into AC and loses some energy as heat. Its efficiency η, AC power out divided by DC power in, varies with load, so take it from the maker's curve at the actual load. For Dana's UPS at 20 kW, the curve gives 92 %.

```figure
type: formula
title: Battery current for a UPS load
formula: I = P ÷ (η × V)
step: I = 20,000 W ÷ (0.92 × 384 V)
step: I = 20,000 ÷ 353.3 = 56.6 A
caption: This is an illustration. The current is the DC current the battery supplies at its nominal voltage. Divide by the number of parallel strings for the current in each string.
- I | battery current, A
- P | real power of the load, W
- η | inverter efficiency at this load, as a decimal
- V | nominal battery (DC bus) voltage, V
```

The battery delivers 20 ÷ 0.92 = 21.7 kW, of which 1.7 kW is lost in the inverter. The KEVOS® [UPS battery runtime](/tools/ups-battery-runtime/) calculator gives the same 56.6 A for the default case of 20 kW, 92 % and 384 V with one string.

## The bus voltage and how it moves

Dana's battery is one string of 32 blocks of 12 V, which is 192 lead-acid cells of 2 V each, a nominal 384 V. That nominal voltage is only a label. On float charge the string sits higher, and during a discharge it falls steadily. A UPS draws roughly constant power, so as the voltage falls the current rises. If the UPS stops at an end voltage of 1.75 V per cell, the string is at 192 × 1.75 = 336 V at the end, and the current needed for the same 21.7 kW is 21,739 ÷ 336 = 64.7 A, about 14 % more than at nominal voltage.

This book uses the nominal voltage, a fair average for planning; the maker's constant-power data in Chapter 2 handle the rising current properly.

## What else the battery must cover

Before sizing anything, Dana asks three questions:

- **Is all the load that matters on the UPS?** Network switches in another room may need it too.
- **Is the cooling on the UPS?** The IT room's air conditioning is on the generator only. If the generator fails, the room heats up and the servers will eventually shut down on temperature whatever the battery holds, so the 30 minutes must fit inside that window.
- **Will the load grow?** A battery sized exactly for today's 20 kW falls short when another rack arrives.

The IT room is not a patient area, which has its own electrical requirements. Any change to the UPS, its battery or its wiring is designed and carried out by a licensed electrician or qualified designer to AS/NZS 3000 and the relevant battery standards, and the battery room's ventilation, isolation, protection and the personal protective equipment for working on it are the installer's responsibility. The numbers in this book are preliminary.

## Common mistakes

- Sizing the battery from the UPS's kVA rating instead of the measured kW load.
- Using the inverter's peak efficiency rather than its efficiency at the actual load.
- Forgetting that current rises as the battery voltage falls during discharge.
- Choosing an autonomy without writing down what it is meant to cover.

## Exercise

A smaller UPS carries 12 kW through an inverter that is 94 % efficient at that load, from a 240 V battery. What is the battery current?

**Answer:** I = 12,000 ÷ (0.94 × 240) = 12,000 ÷ 225.6 = 53.2 A.

## Bringing it together

Dana's battery must supply 56.6 A for 30 minutes. A 100 Ah battery holding that current would seem to last 100 ÷ 56.6 = 1.77 hours. Chapter 2 shows why it will not.

---

*Source: KEVOS notes on UPS battery sizing. This chapter is general information, not an electrical design.*
