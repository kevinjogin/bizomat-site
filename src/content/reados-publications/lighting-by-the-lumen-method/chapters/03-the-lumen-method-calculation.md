---
book: lighting-by-the-lumen-method
chapterSlug: the-lumen-method-calculation
order: 3
title: "The lumen method calculation"
description: "Combine the target illuminance, area, luminaire output and the two factors into a luminaire count, then work out the illuminance a whole number of luminaires gives."
draft: false
---

With the room index, utilisation factor and maintenance factor settled, the lumen method itself is one line of arithmetic. The care lies in its inputs and in what happens after rounding.

This is an illustration, continuing the fictional electronics workshop.

## The formula

```figure
type: formula
title: The lumen method
formula: N = E × A ÷ (Φ × UF × MF)
formula: E_achieved = N × Φ × UF × MF ÷ A
caption: N is the number of luminaires, E the target maintained illuminance in lux, A the area of the working plane in m², Φ the luminous flux of one luminaire in lumens, UF the utilisation factor and MF the maintenance factor.
- N | number of luminaires
- Φ | luminaire flux
- UF × MF | share of emitted light maintained on the working plane
```

The denominator is the flux each luminaire delivers to the working plane at the end of the maintenance period. The numerator is the flux the working plane needs.

## Anika's workshop

Anika has chosen an LED high-efficiency batten with an output of 6,000 lumens and an input of 45 watts.

- Flux needed on the working plane: 400 × 240 = 96,000 lm.
- Maintained flux delivered by one luminaire: 6,000 × 0.60 × 0.80 = 2,880 lm.
- N = 96,000 ÷ 2,880 = 33.3 luminaires.

Luminaires come in whole numbers, so at least 34 are needed. Chapter 4 arranges them in a grid, which in this room gives 35: five rows of seven.

With 35 luminaires the maintained illuminance is 35 × 2,880 ÷ 240 = 420 lx, slightly above the target, and higher still when the installation is new: 420 ÷ 0.80 = 525 lx before any ageing or dirt. Many modern LED systems use constant light output control to dim new luminaires to the maintained level and save the difference.

The KEVOS® [lumen method calculator](/tools/lumen-method-lighting/) gives the same room index of 2.5, an exact count of 33.33, a layout of five rows of seven and 420 lx.

## Changing the luminaire

The count depends strongly on the luminaire. If Anika chose a 4,000 lumen, 30 watt luminaire instead, the maintained flux per luminaire would be 4,000 × 0.48 = 1,920 lm and N = 96,000 ÷ 1,920 = 50 exactly. Fifty smaller luminaires give the same average illuminance as 35 larger ones but spread the light more evenly and reduce the brightness of each fitting, which helps with glare. They cost more to buy and install. Chapter 5 compares the two on energy.

## Sensitivity

Every input multiplies or divides the result, so a 10 per cent error in any of them changes the count by about 10 per cent. The inputs most often wrong are the utilisation factor, when taken from the wrong table or reflectances, and the maintenance factor, when chosen without a maintenance plan. A UF of 0.55 instead of 0.60 would raise the exact count from 33.3 to 36.4, needing 37 luminaires.

## Common mistakes

- Rounding N down because the result is "nearly" a whole number.
- Reporting the initial illuminance as if it were the maintained value.
- Using the floor area of the whole building when the working plane is only part of it.
- Applying the lumen method to a long, narrow corridor or an irregular space, where its averaging assumption is weak.

## Bringing it together

Anika needs 34 or more 6,000 lumen luminaires, and a grid of 35 gives 420 lx maintained. Chapter 4 decides where they go.

---

*Source: KEVOS notes on the lumen method. This chapter is general information.*
