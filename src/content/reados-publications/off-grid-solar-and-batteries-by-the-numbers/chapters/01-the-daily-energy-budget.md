---
book: off-grid-solar-and-batteries-by-the-numbers
chapterSlug: the-daily-energy-budget
order: 1
title: "The daily energy budget"
description: "List the loads, add up the kilowatt-hours used each day, allow for inverter and battery losses, and check the peak demand and motor starting surge the inverter must carry."
draft: false
---

Every stand-alone system starts with a load list, and the array, battery and inverter are all sized from it. An optimistic list gives a system that runs flat every winter; one padded at every line costs twice what it should. The aim is an honest estimate of energy per day, in kilowatt-hours, and of the highest power drawn at any moment, in kilowatts.

This is an illustration with invented people and figures. Jess manages a cattle station on the Monaro, south of Cooma in New South Wales. The homestead workshop and radio hut are too far from the grid for a connection to be worth its cost. The radio and satellite internet run day and night; the workshop is used for an hour or two most days. Sam, a designer learning stand-alone systems, starts with what is plugged in.

## The load list

For each load, Sam records its power while running and the hours it runs on an average day in the design month, the time of year the system will be sized for. For loads that cycle, such as a fridge, the energy label or a plug-in meter gives the daily energy better than power times hours.

| Load | Power | Hours a day | Energy a day |
| --- | --- | --- | --- |
| HF and UHF radio equipment, average | 120 W | 24 | 2.88 kWh |
| Satellite internet modem and router | 40 W | 24 | 0.96 kWh |
| Workshop fridge, from its label of 330 kWh a year | cycles | — | 0.90 kWh |
| LED lighting | 200 W | 3 | 0.60 kWh |
| Workshop power tools | 800 W | 0.5 | 0.40 kWh |
| Water pressure pump | 650 W | 0.4 | 0.26 kWh |
| **Total** | | | **6.00 kWh** |

```figure
type: stack
title: Where the 6.0 kWh a day goes
unit: kWh
caption: This is an illustration. The radio and internet, which run around the clock, use almost two thirds of the energy, though the workshop loads draw far more power while running.
- Radio equipment | 2.88
- Satellite internet | 0.96
- Fridge | 0.90
- Lighting | 0.60
- Power tools | 0.40
- Pressure pump | 0.26
```

The small loads that never switch off dominate the energy budget. A 40 W modem uses more energy in a day than an 800 W grinder used for half an hour. A watt saved around the clock saves 24 Wh a day, which makes cutting standby loads one of the cheapest savings.

## From AC load to energy the array must supply

The loads use alternating current from the inverter, which draws direct current from the battery. Each conversion loses energy, so the array must collect more than the loads use.

```figure
type: formula
title: The daily energy chain
formula: E_DC = E_AC ÷ η_inv
formula: E_array = E_DC ÷ η_batt
step: E_DC = 6.00 ÷ 0.93 = 6.45 kWh
step: E_array = 6.45 ÷ 0.95 = 6.79 kWh
caption: This is an illustration. Charge controller and wiring losses on the array side are allowed for in the derating in Chapter 2.
- E_AC | AC energy used by the loads a day, kWh
- η_inv | inverter efficiency as a decimal
- E_DC | DC energy drawn from the battery a day, kWh
- η_batt | battery round-trip efficiency as a decimal
- E_array | energy the array must deliver a day, kWh
```

The 95 % round-trip efficiency suits lithium iron phosphate; lead-acid is lower. The KEVOS® [off-grid solar sizing](/tools/off-grid-solar-sizing/) calculator gives the same 6.45 kWh and 6.79 kWh. It assumes all the energy passes through the battery, which is cautious, since a midday load can be supplied straight from the array; for this site, whose main loads run all night, the difference is small.

## Peak demand and surge

Power sizes the inverter. Sam adds up what could run at once on a bad afternoon: the radio transmitting at 300 W, the modem, the fridge compressor at 150 W, the lights, a 900 W grinder and the pump, about 2.2 kW in all.

Motors make the real demand higher for a moment. An induction motor, such as the pump's or the fridge compressor's, draws several times its running current while it starts. If the pump draws about five times its running power for a fraction of a second, the inverter briefly sees around 4.8 kW with the other loads running. Sam therefore looks for an inverter whose continuous rating covers the 2.2 kW with room to spare and whose short-term surge rating, from the maker's data, covers the pump starting with everything else on. The Library's [Motor Starting by the Numbers](/reados/publications/motor-starting-by-the-numbers/) explains starting current in more depth.

## Safety and scope

These numbers are a preliminary budget. The inverter, protection, earthing and wiring of a real system are designed by a qualified designer to AS/NZS 4509.2 and installed by a licensed electrician to AS/NZS 3000. Isolation, battery enclosure ventilation and the personal protective equipment for the work are the installer's responsibility.

## Common mistakes

- Guessing hours of use instead of measuring them.
- Leaving out loads that run around the clock because each is small.
- Sizing the inverter on running power alone and finding it trips when the pump starts.
- Using summer usage for a system that must work in winter.

## Exercise

A second radio repeater would add 1.5 kWh a day, bringing the load to 7.5 kWh. With the same efficiencies, how much DC energy is drawn from the battery, and how much must the array deliver?

**Answer:** E_DC = 7.5 ÷ 0.93 = 8.06 kWh, and E_array = 8.06 ÷ 0.95 = 8.49 kWh, which the calculator confirms.

---

*Source: KEVOS notes on stand-alone solar systems. This chapter is general information, not an electrical design.*
