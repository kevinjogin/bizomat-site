---
book: race-times-by-the-numbers
chapterSlug: why-race-times-hang-together
order: 1
title: "Why race times hang together"
description: "How finish time grows with distance as a power law, what the fatigue exponent means, and why the relationship between your own times tells you where to train."
draft: false
---

Double the distance of a race and you take a little more than twice as long. That small extra is the whole story of endurance. It is small for a well-trained distance runner and larger for someone whose speed has run ahead of their stamina.

This is an illustration. Mia and her race times are invented.

## The power law

In 1981 Peter Riegel, an engineer, plotted world records for running, swimming, cycling and walking on logarithmic axes and found that, from a few minutes to a few hours, they lay close to straight lines. A straight line on log–log axes is a power law.

```figure
type: formula
title: Riegel's power law for race times
formula: T₂ = T₁ × (D₂ ÷ D₁)^b
caption: T₁ is the time over distance D₁ and T₂ the predicted time over D₂, in the same units. The exponent b is the fatigue exponent; for trained runners Riegel's average was about 1.06.
- b = 1 | same pace at every distance
- b ≈ 1.06 | trained distance runner
- b > 1.10 | pace falls away quickly as races get longer
```

If b were exactly 1, pace would never change: a runner would hold 10 km pace for a marathon. Nobody can. The exponent above 1 is the price of distance.

## Pace lost each time the distance doubles

A more intuitive way to read b is the pace you lose each time the race doubles in length. Doubling D multiplies time by 2^b, so it multiplies average pace by 2^(b−1).

```figure
type: compare
title: Pace lost per doubling of distance, from a 4:30 per km race
cols: Pace slower per doubling | Seconds per km added | Marathon from 10 km in 45:00
caption: Calculated with the power law. Small differences in the exponent make large differences in a marathon prediction.
- b = 1.04 | 2.8 % | 7.6 | 3:21:08
- * b = 1.06 | 4.2 % | 11.5 | 3:27:01
- b = 1.08 | 5.7 % | 15.4 | 3:33:03
- b = 1.10 | 7.2 % | 19.4 | 3:39:17
- b = 1.15 | 11.0 % | 29.6 | 3:55:39
```

Coaches have long used rules of the same shape. Frank Horwill's rule of thumb, quoted by the coach John Hadd, was that a runner should slow by about 16 seconds a mile each time the distance doubles. At 5:28 a mile that is a 4.9 per cent slowdown, an exponent of about 1.07, right in the trained runner's range.

## What a loose relationship means

Hadd's starting point with a new athlete was not how fast their times were but how well they hung together. His example of an older road runner had 17:02 for 5 km, 36:45 for 10 km, 1:24 for the half marathon and 3:10 for the marathon.

```figure
type: bars
title: Fatigue exponent between each pair of Hadd's example times
x: Pair of races
y: Exponent b
caption: Calculated with b = ln(T₂/T₁) ÷ ln(D₂/D₁). A trained distance runner is usually between about 1.04 and 1.08; every pair here is looser, and the marathon falls away most.
- 5 km to 10 km | 1.109
- 10 km to half | 1.107
- * Half to marathon | 1.178
```

Each step up in distance costs this runner more than it should. Hadd read that as a runner whose aerobic system, the capillaries, mitochondria and enzymes built by steady running, had not caught up with their speed. His usual explanation was one or both of two things: too little weekly volume, or most running done too fast for the runner's level.

The opposite pattern also happens. A runner whose longer races are unusually strong against their short ones often lacks speed or simply has not raced a short distance flat out.

## What the numbers cannot tell you

The power law describes races run all-out, on similar courses, in similar weather, by a runner trained for each distance. A 10 km run in a heatwave or a half marathon run as a training run breaks those conditions, and the exponent between them means little. Treat any exponent outside about 1.02 to 1.15 as a reason to check the data before drawing conclusions.

The law was fitted to efforts lasting from about three and a half minutes to about four hours. Beyond the marathon, walking breaks, terrain, fuelling and heat matter more than the curve, and predictions from it are optimistic.

## Bringing it together

Race times follow a power law with an exponent near 1.06 for trained runners. Your own exponent, worked out from two good races, says whether your endurance matches your speed. Chapter 2 uses Mia's races to predict her marathon.

---

*Source: KEVOS notes on race time relationships, drawing on Riegel (1981) and Hadd's coaching notes. General information only.*
