---
book: running-power-by-the-numbers
chapterSlug: watts-joules-and-the-runners-engine
order: 1
title: "Watts, joules and the runner's engine"
description: "Energy, power and efficiency for runners: metabolic and mechanical power, the energy cost of running per kilogram per kilometre, and why speed follows power per kilogram."
draft: false
---

Power is energy per second. A watt is one joule each second, the same unit that rates a light bulb or an electric motor. When a runner holds 240 watts for an hour, they do 240 × 3,600 = 864,000 joules, or 864 kilojoules, of work in that hour.

Running power meters made the watt familiar to runners, but the idea is old physics. This chapter separates the two kinds of power a runner deals with, introduces the energy cost of running, and shows why speed on the flat follows power per kilogram.

This is an illustration. Sam is a fictional runner of 70 kg who runs 10 km in 50 minutes, a steady 12 km/h.

## Energy units side by side

Food energy is usually given in kilocalories or kilojoules. One kilocalorie is 4.184 kilojoules. Electricity is billed in kilowatt hours, and one kilowatt hour is 3,600 kilojoules. All three measure the same thing, energy, and convert exactly.

```figure
type: stats
title: The same energy in three units
caption: Exact conversions. A kilocalorie is the "calorie" on food labels.
- 1 kcal | 4.184 kJ
- 1 kWh | 3,600 kJ
- 1 W | 1 J each second
- 1 kJ/kg/km | 1 J/kg/m, the same number
```

## Two kinds of power

The body turns chemical energy from food into movement. Most of the energy is released as heat; only part becomes mechanical work. So there are two powers to keep apart.

- **Metabolic power** is the rate at which the body uses energy. Laboratories estimate it from oxygen uptake.
- **Mechanical power** is the rate at which work is done on the body and its surroundings: pushing it forward against the ground and the air, and lifting it up hills.

The ratio of mechanical to metabolic power is the efficiency. For muscular work it is commonly quoted at around a fifth to a quarter, and it varies with the person and the task. A running power meter reports an estimate of mechanical power, not metabolic power.

## The energy cost of running

Measurements going back decades show that the metabolic energy to run one kilometre on level ground is roughly proportional to body mass and changes little with speed over the usual range of running speeds. Di Prampero's review puts it at about 4 joules per kilogram per metre, close to one kilocalorie per kilogram per kilometre. Individuals differ by about ten per cent either way, which is one reason some runners are more economical than others.

Running power meters work with the mechanical cost instead. Power meters of the footpod type report, for most runners, something near 1 joule per kilogram per metre on the flat in still air. The two figures differ by roughly the efficiency of the muscles, as they should.

Mechanical cost per kilogram per metre and kilojoules per kilogram per kilometre are the same number, because both the kilo and the kilometre carry a factor of 1,000. This book writes the cost as c and uses c = 1.0 kJ/kg/km unless stated.

## What Sam's 10 km costs

For Sam's 10 km at 70 kg:

- Mechanical work on the flat: c × m × distance = 1.0 × 70 × 10 = 700 kJ.
- Metabolic energy at about 4.184 kJ/kg/km: 4.184 × 70 × 10 = 2,929 kJ, about 700 kcal.

The air adds a little to the mechanical figure. The [running power model](/tools/running-power-model/) reports 716 kJ for Sam's run once air resistance is included.

## From cost to power

Power is work per second. If running on the flat costs c joules for every kilogram and metre, then at speed v in metres per second the power is

```figure
type: formula
title: Power to run on the flat, before air resistance
formula: P_r = c × m × v
formula: v = (P_r ÷ m) ÷ c
caption: c is the energy cost in J/kg/m, m the mass in kg and v the speed in m/s. Divide km/h by 3.6 for m/s.
- c | energy cost of running on the flat, about 1 J/kg/m
- m | mass of the runner with clothing and shoes
- P_r ÷ m | power per kilogram, W/kg
```

At 12 km/h Sam runs 3.333 m/s, so P_r = 1.0 × 70 × 3.333 = 233.3 W.

The second line is the important one. Speed on the flat depends on power per kilogram, not on watts alone. A 55 kg runner and an 85 kg runner who both produce 3.4 W/kg run at about the same pace on a calm, flat road, even though the heavier runner produces about 290 W and the lighter one about 190 W. Comparing watts between runners of different mass says little; comparing watts per kilogram says a great deal.

## How this applies to a runner or a coach

Watts are useful within one runner. The same meter on the same runner gives a number that rises and falls with effort, so it can set training targets and pace a race. Between runners, convert to watts per kilogram first. Between different makes of meter, be cautious: Chapter 3 shows why the numbers need not agree.

## Common mistakes

- Treating the meter's watts as the energy burned. Metabolic energy is roughly four times larger.
- Comparing raw watts with a heavier or lighter runner.
- Entering an old or rounded body mass in the meter's app, which shifts every power figure it reports.

## Bringing it together

Sam's 12 km/h on the flat needs about 233 W before the air is counted, 3.33 W/kg. Chapter 2 adds the air and hills, and builds the full model.

---

*Source: KEVOS notes on the physics of running power, drawing on di Prampero (1986) and the three-part running model of van Dijk and van Megen. This chapter is general information, not training or medical advice.*
