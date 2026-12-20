---
book: ups-battery-runtime-by-the-numbers
chapterSlug: keeping-the-autonomy
order: 5
title: "Keeping the autonomy"
description: "Keep a UPS battery's autonomy through its life with inspections, capacity tests, trended records and planned replacement, and compare VRLA and lithium-ion at a high level."
draft: false
---

The end-of-life factor in Chapter 3 is a promise: the battery will be replaced before its capacity falls below 80 %. Keeping it takes inspection, testing, records and a replacement planned before the battery fails.

## What to inspect and test

IEEE Std 1188 sets out recommended maintenance, testing and replacement for valve-regulated lead-acid (VRLA) batteries in stationary service. In outline, a programme has three layers.

- **Regular inspections.** Float voltage of the string and of each block, charger output, ambient and battery temperature, the condition of terminals and links, and any swelling, leaks or corrosion. These catch problems early and cost little.
- **Ohmic measurements.** Internal resistance, impedance or conductance of each block, measured with a hand-held instrument or a fixed monitor. A single reading means little; the trend against the block's own baseline and against the other blocks in the string is what reveals a failing block.
- **Capacity tests.** A controlled discharge at a known load to the cut-off voltage, timed and compared with the maker's data. This is the only test that measures capacity directly, and the one that tells you the end-of-life factor you are actually working with.

A capacity test on a live UPS removes the battery's protection for the test and the recharge. It needs a written procedure, the generator confirmed available and the IT team told. Isolation, the personal protective equipment for work near a battery, and the arrangements for a battery that fails during the test are the responsibility of the licensed electrician or battery technician doing the work.

```figure
type: cycle
title: The battery care cycle
caption: This is an illustration. Each pass through the cycle turns a measurement into a decision about the battery's remaining life.
- Inspect | voltages, temperatures, links, condition
- Measure | ohmic readings trended block by block
- Test | timed capacity discharge at a known load
- Record | results against the baseline and the 80 % line
- Decide | replace blocks, the string, or wait
```

## Turning test results into runtime

A capacity test gives a percentage of rated capacity. Put that percentage into the end-of-life factor of the KEVOS® [UPS battery runtime](/tools/ups-battery-runtime/) calculator and it gives the runtime the battery would deliver today at the actual load. Dana keeps a simple log for the hospital's single 100 Ah string at 20 kW.

| Year | Capacity test result | Estimated runtime at 20 kW | Against the 30-minute requirement |
| --- | --- | --- | --- |
| 0, commissioning | 100 % | 65.2 min | Met, baseline |
| 2 | 92 % | 60.0 min | Met |
| 4 | 85 % | 55.4 min | Met |
| 5 | 78 % | 50.9 min | Met, but below the 80 % replacement point |

Year 5 still meets 30 minutes, so why replace the string? Because the design assumed 80 %, and past that point a lead-acid battery's capacity tends to fall faster. A block with a high ohmic reading may fail open-circuit during the very outage it is there for. The log shows the trend early enough to budget the replacement, planned for the following year with the two strings from Chapter 4. These test results are invented; a real battery's decline depends on its temperature history, its float charging and the number of discharges it has seen.

## Replacement intervals

VRLA blocks for UPS duty carry a design life, commonly around 5 years or 10 years or more at 20 °C; service life is often shorter, especially in a warm room. Plan the replacement from test results and age together, not from the design life alone. Replace a whole string at once: a new block in an old string is held back by its neighbours and ages unevenly. Old batteries are hazardous waste and go back through a licensed recycler.

## VRLA and lithium-ion

Lithium-ion batteries are now common in UPS systems. At a high level, compared with VRLA they are lighter and smaller for the same energy, tolerate warm rooms better, often last longer and lose less capacity at high discharge rates. In the calculator, setting the Peukert exponent to 1.05 instead of 1.2 raises Dana's end-of-life runtime from 52.2 to 75.1 minutes, a sign of how much less the rate matters, though the maker's data must replace any such estimate. They cost more to buy, depend on a battery management system to stay within safe limits of voltage, current and temperature, and have different fire behaviour and installation requirements. The choice between them belongs to the designer, the UPS maker and the hospital's risk and fire advisers, and the installation to a licensed electrician working to the relevant standards.

## Monitoring

A fixed battery monitor measures string current, block voltages, temperature and ohmic values continuously. It does not replace a capacity test, but it shortens the time between a block starting to fail and someone knowing. Make sure its alarms reach a person who acts on them.

## Common mistakes

- Treating a UPS self-test, a few seconds on battery, as a capacity test.
- Recording ohmic readings without a baseline, so no trend can be seen.
- Replacing single blocks in an ageing string instead of the string.
- Keeping no record of discharges, so a battery's history is unknown at replacement time.
- Relying on a monitor whose alarms go nowhere.

## Exercise

A capacity test in year 6 shows the existing string at 75 %. What runtime does the calculator give at 20 kW, and what should Dana do?

**Answer:** The calculator gives 48.9 minutes. It still exceeds 30 minutes, but the battery is below the 80 % assumed in the design and falling, so the planned replacement should go ahead without delay, with closer monitoring of the ohmic readings until it is done.

---

*Source: KEVOS notes on UPS battery sizing. This chapter is general information, not an electrical design.*
