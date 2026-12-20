---
book: ups-battery-runtime-by-the-numbers
chapterSlug: derating-for-age-and-temperature
order: 3
title: "Derating for age, temperature and usable capacity"
description: "Apply the end-of-life, temperature and usable-share factors to a runtime estimate, and see why a commissioning test on a new battery overstates the autonomy."
draft: false
---

The runtime in Chapter 2 is for a new battery at its rating temperature, discharged to the rating's final voltage. On the day it is needed, a UPS battery may be five years old, in a cool plant room, with a UPS that stops at a higher voltage than the datasheet's. A design that ignores these meets its autonomy only on commissioning day.

## Three factors

The calculation in this book scales the capacity the battery delivers at the UPS rate by three factors, multiplied together into one factor f.

```figure
type: formula
title: Runtime with derating
formula: f = usable share × end-of-life capacity × temperature factor
formula: t = H × (C ÷ (I × H))^k × f
step: f = 1.00 × 0.80 × 1.00 = 0.80
step: t = 1.087 h × 0.80 = 0.870 h = 52.2 minutes
caption: This is an illustration. Each factor is a decimal share of the rated capacity. The other symbols are as in Chapter 2.
- usable share | share of capacity available above the UPS cut-off voltage
- end-of-life capacity | capacity the battery is expected to hold when it is due for replacement
- temperature factor | capacity at the battery's working temperature as a share of capacity at the rating temperature
```

**End of life.** Lead-acid batteries lose capacity with age, through grid corrosion, loss of active material and, in sealed batteries, drying out. Stationary practice treats a battery as due for replacement when a capacity test shows it below 80 % of rating, and IEEE Std 485 builds the same idea into sizing as an ageing allowance. Dana's case uses 80 %, so the battery meets its autonomy on its last day of service, not only its first.

**Temperature.** A lead-acid battery gives less capacity when cold, because the reactions and acid diffusion slow down. Ratings are usually given at 20 °C or 25 °C; take the correction for other temperatures from the maker's data. Heat gives a little more capacity but shortens life sharply. A widely used rule of thumb for VRLA batteries is that service life roughly halves for each 8 to 10 °C of sustained operation above 25 °C, so a battery room that runs warm buys a few minutes now at the cost of years later.

**Usable share.** If the UPS cut-off voltage is the same as the final voltage in the battery rating, the usable share is 100 %. If the UPS stops earlier, at a higher voltage, part of the rated capacity is never used. The share comes from the maker's data at the two voltages, or is measured in a test.

## Why a new battery overstates the autonomy

When Dana's UPS was commissioned, the installer ran a discharge test on the new battery and recorded more than an hour. The IT manager remembered that figure. The calculator shows the reason: with the end-of-life factor at 100 %, the KEVOS® [UPS battery runtime](/tools/ups-battery-runtime/) calculator gives 65.2 minutes for the new battery. At 80 % it gives 52.2 minutes, still well above the 30 minutes required, but a fifth less than the figure people remember.

The commissioning test still proves the system works and gives a baseline for later tests; it is just not the runtime to plan on.

## The cold plant room

The hospital plans to move the battery cabinet into an unconditioned plant room next door, which can be cold on a Wagga Wagga winter night. For illustration, Dana assumes the maker's data give a temperature factor of 80 % at the coldest expected battery temperature, and that the UPS's cut-off leaves a usable share of 90 %.

```figure
type: bars
title: Runtime of one 100 Ah string at 20 kW as the allowances are added
unit: minutes
caption: This is an illustration from the UPS battery runtime calculator. Each runtime bar adds one allowance to the bar before it; the last bar is the required autonomy.
- New battery, 25 °C, full usable share | 65.2
- * End of life, 80 % | 52.2
- End of life and cold room, 80 % | 41.7
- End of life, cold room and 90 % usable | 37.6
- Required autonomy | 30
```

All three factors together give f = 0.90 × 0.80 × 0.80 = 0.576, and the calculator gives 37.6 minutes. The battery still meets 30 minutes, with less margin. With every factor applied, the estimated discharge lasts only 0.63 hours, further outside Peukert's fitted range, so the constant-power check in Chapter 2 becomes more important, not less.

The move also changes the installation: a separate battery room needs ventilation, signage, access control, isolation, fire and spill provisions, and cabling designed for the battery's fault current. These are for the licensed electrician or qualified designer under the battery installation standards, such as the AS 2676 series, and the room's ventilation, isolation and personal protective equipment are the installer's responsibility. A conditioned enclosure may be a better answer than a larger battery.

## Common mistakes

- Planning on the runtime measured at commissioning.
- Sizing at 100 % of rated capacity, so the battery falls short as it ages.
- Using a datasheet rated at 25 °C for a battery that lives in a cold room.
- Assuming the UPS discharges the battery to the same final voltage as the datasheet.
- Counting the same allowance twice, for example applying an ageing factor and a capacity test result that already includes ageing.

## Exercise

Three years after commissioning, a capacity test shows Dana's battery at 85 % of its rating. With no other derating, what runtime does the calculator give at 20 kW?

**Answer:** Setting the end-of-life capacity to 85 % gives f = 0.85 and a runtime of 1.087 × 0.85 = 0.924 hours, which the calculator reports as 55.4 minutes.

---

*Source: KEVOS notes on UPS battery sizing. This chapter is general information, not an electrical design.*
