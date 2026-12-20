---
book: lighting-by-the-lumen-method
chapterSlug: room-index-utilisation-and-maintenance
order: 2
title: "Room index, utilisation factor and maintenance factor"
description: "Calculate the room index, read a utilisation factor from luminaire data, and build a maintenance factor from the losses expected over the maintenance period."
draft: false
---

Not all the light a luminaire emits reaches the working plane, and less still reaches it after years of dust and ageing. The lumen method accounts for both with two factors: the utilisation factor for the room's geometry and surfaces, and the maintenance factor for losses over time.

This is an illustration, continuing the fictional electronics workshop.

## Room index

The proportion of light that reaches the working plane depends on the shape of the room. In a large, low room most light goes straight down to the benches. In a small, tall room much of it strikes the walls first. The room index captures this in one number.

```figure
type: formula
title: Room index
formula: K = L × W ÷ (H_m × (L + W))
caption: L and W are the room's length and width and H_m the height of the luminaires above the working plane, all in metres. A larger K means a broader, lower room in which more light reaches the working plane directly.
- K | room index
- H_m | mounting height above the working plane
```

Anika's luminaires hang 3.85 m above the floor and the benches are 0.85 m high, so H_m = 3.0 m.

K = 20 × 12 ÷ (3.0 × (20 + 12)) = 240 ÷ 96 = 2.5.

## Utilisation factor

The utilisation factor, UF, is the fraction of the luminaires' total flux that reaches the working plane, directly or after reflection. It depends on the room index, the reflectances of the ceiling, walls and floor, and the luminaire's light distribution. Manufacturers publish a table of UF against room index and reflectances for each luminaire.

Anika's workshop will have a white ceiling, light grey walls and a mid-grey floor. For the chosen luminaire, the manufacturer's table gives a UF of 0.60 at a room index of 2.5 with those surfaces. The figure belongs to that luminaire and those surfaces; a different fitting or darker walls would change it.

## Maintenance factor

The maintenance factor, MF, is the fraction of the initial illuminance that remains at the end of the maintenance period. It is the product of several factors, each describing one kind of loss:

- **lamp lumen maintenance**: LEDs and lamps emit less light as they age;
- **lamp survival**: some fail before they are replaced;
- **luminaire maintenance**: dirt on the luminaire's optics;
- **room surface maintenance**: dirt on walls and ceiling reduces reflected light.

Anika's supplier states that the LED luminaires keep 90 per cent of their output at the planned 50,000 hours and that failures are replaced on demand. With cleaning once a year in a clean assembly room, she estimates the luminaire factor at 0.90 and the room surface factor at 0.98.

MF = 0.90 × 1.00 × 0.90 × 0.98 = 0.79, which she rounds to 0.80.

```figure
type: steps
title: Building the maintenance factor
caption: This is an illustration. Each loss multiplies the share remaining after the one before; the last line is the share of initial light left at the end of the maintenance period.
- Lamp lumen maintenance 0.90 | 0.90 of the initial light remains
- Lamp survival 1.00 | still 0.90, because failures are replaced promptly
- Luminaire maintenance 0.90 | 0.90 × 0.90 = 0.81
- Room surface maintenance 0.98 | 0.81 × 0.98 = 0.79, rounded to 0.80
```

A dirtier environment, longer cleaning intervals or older technology lowers the maintenance factor and means more luminaires. Cleaning more often is sometimes cheaper than installing extra light.

## Common mistakes

- Measuring the mounting height from the floor instead of from the working plane.
- Using a UF from a different luminaire or from default reflectances when the room's surfaces are darker.
- Leaving out the maintenance factor, so the room meets its target only on the first day.
- Choosing a maintenance factor with no connection to the actual cleaning and replacement plan.

## Bringing it together

Anika's workshop has a room index of 2.5, a utilisation factor of 0.60 and a maintenance factor of 0.80. Chapter 3 combines them into a luminaire count.

---

*Source: KEVOS notes on the lumen method, drawing on the SLL Code for Lighting for the room index and maintenance factor. This chapter is general information.*
