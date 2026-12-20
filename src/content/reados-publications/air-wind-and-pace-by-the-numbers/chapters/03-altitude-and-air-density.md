---
book: air-wind-and-pace-by-the-numbers
chapterSlug: altitude-and-air-density
order: 3
title: "Altitude and air density"
description: "Estimate how altitude, temperature and air density change the drag on a runner, and why altitude helps sprinters while it slows distance runners."
draft: false
---

Leah's squad has the chance of a training camp at a high-altitude venue about 2 240 m above sea level. Her sprinters have heard that "the air is thinner, so you run faster". Her distance runners have heard the opposite. Both are right.

This is an illustration. The coach, athletes and venue are invented.

## Thinner air

Air density falls with height above sea level. Sprint models commonly use a simple exponential fall:

```figure
type: formula
title: Air density at altitude
formula: ρ(H) = ρ0·exp(−0.000125·H)
caption: A simple fit used in published sprint models. Temperature and weather change ρ0 from day to day.
- ρ0 | air density at sea level on the day, kg/m³
- H | altitude of the venue, m
step: At 2 240 m: ρ = 1.184 × exp(−0.28) = 0.895 kg/m³, 24% less than at sea level
step: Sprinter at 10 m/s in still air: drag falls from 13.6 N to 10.3 N
```

Drag is proportional to density, so a quarter less air means a quarter less drag. At 1 000 m the fall is about 12 per cent.

## Temperature and the day's weather

Density at sea level is not fixed. Warm air is less dense than cool air: about 1.184 kg/m³ near 25 °C against about 1.225 kg/m³ near 15 °C. Humidity and the passing weather systems change it a little more. For an estimate, enter the sea-level density for the day's temperature and the venue's altitude.

## Why sprinters and distance runners disagree

```figure
type: balance
title: What altitude does to a runner
left: Helps
right: Hurts
tilt: left
- Less air drag at every speed | Less oxygen in each breath
- Most valuable at sprint speed, where drag matters most | Most costly in events that rely on aerobic energy
caption: Sprints and jumps gain from thinner air; middle- and long-distance races lose more to reduced oxygen than they gain from reduced drag.
```

For a 100 m sprinter, almost all the energy comes from systems that do not need oxygen during the race, so thinner air is close to a free gift. For a 5000 m runner, the drag saving is smaller (drag matters less at their speed) and the loss of oxygen is large. Altitude camps for distance runners are about training adaptation, not fast times at altitude.

## Using the numbers

Leah uses the calculator to compare the drag on Tom at sea level and at the camp:

```figure
type: stats
title: Tom at 10 m/s, still air
caption: This is an illustration with a drag area of 0.23 m². Drag is not time; it is one part of the effort.
- 13.6 N | drag at sea level
- 10.3 N | drag at 2 240 m
- 24% | reduction from altitude alone
- 36% | reduction from a +2.0 m/s tail wind at sea level
```

A legal tail wind at sea level helps a sprinter's drag more than a high-altitude venue does, and both effects together are why marks set at altitude in windy conditions draw comment.

## Common mistakes

- Expecting distance races to be faster at altitude.
- Forgetting that temperature changes air density as much as a few hundred metres of altitude.
- Using the exponential fit far above the heights where athletics is held; it is an approximation.

## Bringing it together

Air density, and drag with it, falls by about a quarter at 2 240 m. That helps sprinters and jumpers, while distance runners lose more to reduced oxygen than they gain. Chapter 4 leaves the air behind and plans a race.

---

*Source: KEVOS notes on the physics of running, using the altitude relation of Mureika (2000). This chapter is general information.*
