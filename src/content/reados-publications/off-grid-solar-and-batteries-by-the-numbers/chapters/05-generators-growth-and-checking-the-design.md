---
book: off-grid-solar-and-batteries-by-the-numbers
chapterSlug: generators-growth-and-checking-the-design
order: 5
title: "A generator, growth and checking the design"
description: "Decide when a generator beats a bigger array, test the design against load growth, monitor it in service, and know which standards and qualified people a real system needs."
draft: false
---

The array and battery from Chapters 3 and 4 meet the design month on average, with over three days of storage. Real winters are not averages, and loads grow.

## A long run of grey weather

Suppose three weeks of midwinter cloud average only 2 peak sun hours. The battery's 3.81 days cannot bridge three weeks, so either the array must make enough energy on those days or something else must. Rerunning the KEVOS® [off-grid solar sizing](/tools/off-grid-solar-sizing/) calculator with 2 peak sun hours shows the array would need 4.527 kWp, or 11 panels, to break even.

Eleven panels would solve the grey weeks, but for the rest of the year the three beyond Sam's eight would produce mostly surplus that the battery cannot store. The alternative is a generator. With eight panels at 2 peak sun hours, the array yields 3.52 × 2 × 0.75 = 5.28 kWh a day against 6.79 kWh needed, a shortfall of 1.51 kWh a day, or about 31.7 kWh over 21 days.

```figure
type: compare
title: Covering three grey weeks at 2 peak sun hours
cols: Bigger array | Eight panels and a generator
rowhead: Item
- Panels | 11, 4.84 kWp | 8, 3.52 kWp
- Energy shortfall over 21 days | none | about 31.7 kWh
- Generator charging time | none | about 10 hours at 3.07 kW
- Use of the extra equipment | three panels mostly surplus | generator also backs up a failure
caption: This is an illustration. The 3.07 kW charging rate is 0.1 C on the 600 Ah bank at 51.2 V; charger losses mean the generator itself produces somewhat more energy than the battery receives.
```

About 10 hours of charging spread over three weeks, for example four runs of two and a half hours, is little fuel and wear. The generator also covers an inverter or controller failure, which no number of panels can. Sam recommends a generator with an automatic start on low battery state of charge, sized to carry the loads and charge the battery at the same time, and run well loaded rather than idling. Its location, fuel storage, exhaust, earthing and connection are matters for the licensed electrician and the installer, and are their responsibility.

As a rule, a generator beats a bigger array when the shortfall is concentrated in a few weeks a year, and a bigger array wins when it is spread across many months or fuel is hard to deliver. Fuel, maintenance and noise enter the decision; the energy sums show its size.

## Load growth

Jess is considering a second radio repeater. Sam checks the eight panels and the 12-unit bank against three load levels.

| Load a day | Minimum panels from the calculator | Margin with 8 panels | Autonomy with the 600 Ah bank |
| --- | --- | --- | --- |
| 6.0 kWh, today | 6 | 36.0 % | 3.81 days |
| 6.6 kWh, plus 10 % | 7 | 23.7 % | 3.46 days |
| 7.5 kWh, plus a repeater | 8 | 8.8 % | 3.05 days |

The design absorbs a 10 % rise easily. At 7.5 kWh the margin falls under 10 % and the autonomy to just above 3 days, so a repeater is the point to add panels; leaving space on the frame now costs little.

## Monitoring in service

The charge controller and inverter log daily energy in and out, battery state of charge, battery temperature and generator run hours. Each month Jess compares measured use with the 6.0 kWh budget and generator hours with what the design expected. Rising use, dirty panels or a battery reaching low charge more often show up in the logs long before a flat battery on a cold morning.

## Checking the design

```figure
type: checklist
title: Before a preliminary sizing becomes a design
caption: This is an illustration of the checks Sam lists for the station. A qualified designer confirms each against the standards and equipment data.
- Load list measured | daily energy and peak demand, including motor starting
- Design month justified | from long-term solar data on the array's tilt
- Derating itemised | each loss with its basis
- Array margin of at least 10 % | and space for growth
- Battery days, depth and cycling | within the maker's limits, cold charging included
- String voltages checked | coldest morning and hottest afternoon
- ? Standards and people | designer, accredited installer and licensed electrician engaged
```

The design of a stand-alone power system is the subject of AS/NZS 4509.2, PV array installation and safety of AS/NZS 5033, battery installations of AS/NZS 5139, and all wiring of AS/NZS 3000. This book names them only; it does not reproduce or interpret their requirements. A real system is designed by a qualified designer and installed by a licensed electrician working with an accredited installer, who are responsible for isolation, protection, the battery enclosure and its ventilation, and safe work practices including personal protective equipment.

## Common mistakes

- Sizing the array for the worst week of the decade instead of adding a generator.
- Leaving no room for growth on the frame or in the enclosure.
- Never reading the monitoring.
- Treating a calculator result as a design.

## Exercise

The second repeater is installed and the load becomes 7.5 kWh a day. What does the calculator give for the minimum array, the battery needed, and the autonomy of the existing bank?

**Answer:** It gives 3.234 kWp, or 8 panels with a margin of 8.8 %, which Sam's eight panels just meet. The battery needed is 30.24 kWh, 591 Ah at 51.2 V, which the 600 Ah bank still covers, for 3.05 days of autonomy. The calculator's margin warning is the signal to plan more panels before the next addition.

---

*Source: KEVOS notes on stand-alone solar systems. This chapter is general information, not an electrical design.*
