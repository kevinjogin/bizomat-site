---
book: off-grid-solar-and-batteries-by-the-numbers
chapterSlug: sizing-the-battery-bank
order: 4
title: "Sizing the battery bank"
description: "Size a battery for the days of autonomy and depth of discharge, arrange units in series and parallel, and check daily cycling and charge rate for lithium iron phosphate and lead-acid."
draft: false
---

The battery carries the load at night and through runs of cloudy days. How many such days it must cover is the days of autonomy, a balance between the cost of a bigger battery and the cost of running out or starting a generator.

## Days of autonomy and depth of discharge

A system with a generator that starts automatically can use fewer days; one powering a critical load, such as the radio, with no backup needs more. Sam and Jess settle on 3 days, with a generator as backup (Chapter 5).

A battery must not be emptied completely. The maximum depth of discharge is the share of its capacity the design allows to be used. For lithium iron phosphate (LFP), makers commonly allow 80 % to 90 % or more; for lead-acid, about 50 % is common for a long life. Sam uses 80 % for the LFP units chosen.

```figure
type: formula
title: Battery capacity for the days of autonomy
formula: E_batt = E_DC × N ÷ DoD
formula: Ah = E_batt ÷ V_sys
step: E_batt = 6.45 kWh × 3 ÷ 0.80 = 24.19 kWh
step: Ah = 24,190 Wh ÷ 51.2 V = 473 Ah
caption: This is an illustration. The battery carries DC energy, so E_DC from Chapter 1 is used; the round-trip loss was already counted in the array.
- E_batt | battery energy needed, kWh
- E_DC | DC energy drawn from the battery a day, kWh
- N | days of autonomy
- DoD | maximum depth of discharge as a decimal
- V_sys | system battery voltage, V
```

## Series and parallel

The system voltage is set by the inverter and charge controller; 48 V class systems are common at this size because they keep currents and cable sizes moderate. Sam's units are 12.8 V, 200 Ah LFP batteries. Four in series give 4 × 12.8 = 51.2 V, one string of 200 Ah. Three strings are needed to reach 473 Ah, so the bank is 12 units: 4 in series × 3 parallel strings, 600 Ah, 51.2 × 600 = 30.72 kWh.

The installed bank gives 30.72 × 0.80 ÷ 6.45 = 3.81 days of autonomy, more than the 3 days asked for because strings come in whole numbers. The KEVOS® [off-grid solar sizing](/tools/off-grid-solar-sizing/) calculator gives the same bank and 3.81 days.

## Two checks

**Daily cycling.** An average day uses 6.45 ÷ 30.72 = 21.0 % of the bank. Battery life is quoted in cycles to a given depth, and shallow daily cycles last much longer than deep ones. At 21 % the bank is cycling gently, which the calculator marks as a pass.

**Charge rate.** At full output the minimum six-panel array would push 2,640 W ÷ 51.2 V = 51.6 A into the bank, 0.09 C on 600 Ah, as the calculator reports. With Sam's eight panels it is 3,520 ÷ 51.2 = 68.8 A, 0.11 C. Both are well within what LFP units generally accept, but the figure to check is the maker's maximum charge current, and the charge controller must be rated for the array.

## LFP or lead-acid

At a general level, LFP batteries allow deeper daily discharge, have high round-trip efficiency, need no topping up, and usually last more cycles. Lead-acid is cheaper per kilowatt-hour installed, well understood, tolerant of cold charging, but heavy, less efficient and best kept to shallow discharges. Sam reruns the calculator for a 48 V lead-acid bank of 12 V, 220 Ah units at 50 % depth of discharge, and lowers the round-trip efficiency to 85 %:

```figure
type: compare
title: Lithium iron phosphate against lead-acid for the same 6 kWh a day
cols: LFP, 80 % DoD | Lead-acid, 50 % DoD
rowhead: Item
- Battery energy needed | 24.19 kWh | 38.71 kWh
- Bank | 12 units, 4 × 3, 600 Ah at 51.2 V | 16 units, 4 × 4, 880 Ah at 48 V
- Installed energy | 30.72 kWh | 42.24 kWh
- Days of autonomy | 3.81 | 3.27
- Array energy a day | 6.79 kWh | 7.59 kWh
- Minimum panels | 6 | 7
caption: This is an illustration from the off-grid solar sizing calculator. Round-trip efficiency 95 % for LFP and 85 % for lead-acid, assumed. Four parallel lead-acid strings is more than many makers recommend; larger cells in one string may be better.
```

Lead-acid needs a larger bank for the same days, and its lower efficiency means a larger array. Its advantage on the Monaro is cold charging: most LFP batteries must not be charged below about 0 °C, and their battery management system blocks charging until they warm. Sam specifies an insulated enclosure for the LFP bank in the radio hut, with the maker's cold-charge protection.

## Safety

Battery systems store a great deal of energy and can deliver very high fault currents. The battery's enclosure, ventilation, isolation, overcurrent protection, signage and location are designed and installed to the relevant standards, including AS/NZS 4509.2 and the battery installation standard AS/NZS 5139, and the installation, isolation and personal protective equipment are the installer's responsibility. Use only batteries whose maker supports their use in stand-alone systems with the chosen inverter.

## Common mistakes

- Sizing the battery on AC energy and forgetting the inverter loss.
- Taking 100 % depth of discharge because the label says the capacity is usable.
- Paralleling many strings of small batteries, which share current unevenly.
- Ignoring the battery's charging limits in cold weather.

## Exercise

Jess asks what 2 days of autonomy would mean, with everything else unchanged.

**Answer:** E_batt = 6.45 × 2 ÷ 0.8 = 16.13 kWh, or 315 Ah at 51.2 V, so 2 strings: 8 units, 400 Ah, 20.48 kWh, giving 20.48 × 0.8 ÷ 6.45 = 2.54 days. The calculator confirms all four figures.

---

*Source: KEVOS notes on stand-alone solar systems. This chapter is general information, not an electrical design.*
