---
book: race-times-by-the-numbers
chapterSlug: vdot-one-fitness-score
order: 3
title: "VDOT: one fitness score from any race"
description: "Use the Daniels–Gilbert oxygen cost and time limit equations to score a race as VDOT, then solve them for equivalent times at other distances."
draft: false
---

The power law treats running as a black box: time goes in, time comes out. The VDOT method opens the box a little. It estimates how much oxygen a race speed costs and what fraction of a runner's maximum can be sustained for the race's duration, and divides one by the other.

This is an illustration, continuing Mia's example.

## Two equations

In 1979 the coach Jack Daniels and the mathematician Jimmy Gilbert fitted two equations to laboratory and race data from trained runners.

```figure
type: formula
title: Oxygen cost of running at speed v
formula: VO₂ = −4.60 + 0.182258 v + 0.000104 v²
caption: VO₂ in millilitres of oxygen per kilogram of body mass per minute, v in metres per minute on flat ground. The small squared term reflects the rising cost of faster running.
- v | race distance in metres ÷ time in minutes
```

```figure
type: formula
title: Fraction of maximum sustainable for t minutes
formula: F = 0.8 + 0.1894393 e^(−0.012778 t) + 0.2989558 e^(−0.1932605 t)
caption: t is the race duration in minutes. F is about 1 for a race of about 10 minutes (slightly above it, because in short races anaerobic energy adds to the aerobic supply) and falls towards 0.8 for very long efforts.
- F(10 min) | about 1.01
- F(60 min) | about 0.89
- F(210 min) | about 0.81
```

VDOT = VO₂ ÷ F. It is called an effective VO₂max: the maximum oxygen uptake a runner with average economy would need to have run that race. It is a performance score, not a laboratory measurement.

## Mia's VDOT

Her 10 km took 45 minutes, so v = 10,000 ÷ 45 = 222.22 m/min.

VO₂ = −4.60 + 0.182258 × 222.22 + 0.000104 × 222.22² = −4.60 + 40.502 + 5.136 = 41.04.

F(45) = 0.8 + 0.1894393 × e^(−0.5750) + 0.2989558 × e^(−8.6967) = 0.8 + 0.1066 + 0.0000 = 0.9066.

VDOT = 41.04 ÷ 0.9066 = 45.3.

```figure
type: stats
title: Mia's 10 km on the VDOT scale
caption: Calculated with the Daniels–Gilbert equations. The KEVOS® VDOT calculator reports the same figures.
- 222.2 m/min | race speed
- 41.0 | oxygen cost, mL/kg/min
- 90.7 % | fraction sustained for 45 minutes
- * 45.3 | VDOT
```

## Equivalent race times

To find the equivalent time over another distance, ask: for what time t does a race over that distance give the same VDOT? There is no neat formula, so the calculator searches for t by bisection, halving an interval until the answer is fixed to well under a second.

```figure
type: compare
title: Equivalent race times for VDOT 45.3
cols: Equivalent time | Average pace | Power law, b = 1.06
caption: Calculated with the Daniels–Gilbert equations and, for comparison, the power law from the same 10 km. The two methods agree within about 30 seconds from 5 km to the marathon.
- 1500 m | 5:54 | 3:56 per km | 6:01
- 5 km | 21:42 | 4:20 per km | 21:35
- * 10 km | 45:00 | 4:30 per km | 45:00
- Half marathon | 1:39:44 | 4:44 per km | 1:39:17
- Marathon | 3:27:15 | 4:55 per km | 3:27:01
```

Two methods built in quite different ways land within half a minute of each other for Mia's marathon. That agreement is reassuring, but both share the same assumption: that she trains for each distance as well as she has for 10 km.

## What VDOT adds

The power law only relates times. VDOT also gives a common scale on which a 1500 m, a parkrun and a marathon can be compared, and it yields training paces from physiological fractions of the score, which is the subject of Chapter 4. The KEVOS® [VDOT and training paces](/tools/vdot-training-paces/) calculator does both.

## Limits

The equations were fitted to trained runners racing for roughly 3.5 minutes to 4 hours. They assume flat ground, mild weather and average running economy. A runner with exceptional economy will run faster than their laboratory VO₂max suggests, and VDOT will rate them higher; that is intended, since VDOT scores performance. Heat, altitude, hills and wind all lower a race's VDOT without any change in fitness, so score only races run in reasonable conditions.

## Bringing it together

Mia's 10 km scores VDOT 45.3, with an equivalent marathon of 3:27:15. Chapter 4 turns the same score into the paces for her training week.

---

*Source: KEVOS notes on the Daniels–Gilbert equations. Worked figures checked with an independent calculation.*
