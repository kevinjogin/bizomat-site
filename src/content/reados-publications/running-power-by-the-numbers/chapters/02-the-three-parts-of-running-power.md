---
book: running-power-by-the-numbers
chapterSlug: the-three-parts-of-running-power
order: 2
title: "The three parts of running power"
description: "Build running power from three terms, the cost on the flat, air resistance and climbing, and calculate each for a runner on a calm flat road, into wind and up a hill."
draft: false
---

Chapter 1 gave the power to run on the flat in still air. Real roads have wind and hills. Running power can be split into three parts that add up: the power to keep running on the flat, the power to push through the air, and the power to lift the body uphill. Each part is simple physics, and together they explain most of what a power meter shows.

This is an illustration, continuing with Sam, 70 kg, at 12 km/h.

## The model

```figure
type: formula
title: Running power in three parts
formula: P = P_r + P_a + P_c
formula: P_r = c m v
formula: P_a = ½ ρ C_dA (v + v_w)² v
formula: P_c = m g v sin(atan(grade))
caption: v is the running speed and v_w the headwind, both in m/s; ρ is the air density, C_dA the drag area, g = 9.80665 m/s² and the grade is rise over run. With a tailwind v_w is negative; the air term keeps the sign of (v + v_w).
- P_r | running on the flat
- P_a | pushing through the air
- P_c | lifting the body uphill (negative downhill)
```

## Running on the flat

This is Chapter 1's term: P_r = c m v. For Sam, 1.0 × 70 × 3.333 = 233.3 W. It is by far the largest part for most runners in still air.

## Pushing through the air

Air resistance is a force of ½ ρ C_dA u², where u is the speed of the air relative to the runner. The power to overcome it is that force times the running speed v. Three inputs set it.

- **Air density ρ.** From the ideal gas law, ρ = p ÷ (287.05 × T), with the pressure p in pascals and T in kelvin. At 15 °C and 1,013.25 hPa it is 1.225 kg/m³. It falls with altitude and with heat.
- **Drag area C_dA.** The drag coefficient times the frontal area. Pugh's measurements and later work put an adult runner at roughly 0.2 to 0.3 m². This book uses 0.24 m².
- **Air speed.** In still air it equals the running speed. A headwind adds to it, a tailwind subtracts from it.

For Sam in still air: ½ × 1.225 × 0.24 × 3.333² × 3.333 = 5.4 W, only 2.3 per cent of his total.

## Lifting the body

On a slope the body rises at v × sin θ metres each second, where θ is the angle of the road. Lifting mass m at that rate needs m g v sin θ. For road gradients the sine and the grade are almost equal: a 4 per cent grade has sin θ = 0.03997.

For Sam on a 4 per cent climb: 70 × 9.80665 × 3.333 × 0.03997 = 91.5 W. A modest hill adds nearly 40 per cent to his power.

## Sam's five conditions

The [running power model](/tools/running-power-model/) adds the terms for any combination.

```figure
type: compare
title: Sam at 12 km/h in five conditions
cols: Flat term, W | Air term, W | Climb term, W | Total, W
rowhead: Condition
- * Flat, still air | 233.3 | 5.4 | 0 | 238.8
- Flat, 10 km/h headwind | 233.3 | 18.3 | 0 | 251.6
- Flat, 10 km/h tailwind | 233.3 | 0.2 | 0 | 233.5
- 4 % climb, still air | 233.3 | 5.4 | 91.5 | 330.2
- 4 % climb, 10 km/h headwind | 233.3 | 18.3 | 91.5 | 343.1
caption: This is an illustration. 70 kg, c = 1.0 kJ/kg/km, C_dA = 0.24 m², 15 °C, 1,013.25 hPa. Totals may differ from the sum of the rounded parts by 0.1 W.
```

Three lessons follow from the table.

- A 10 km/h headwind more than triples the air term because air resistance grows with the square of the air speed. A tailwind of the same strength saves far less than the headwind costs, so an out-and-back course in wind is slower than the same course in still air.
- Hills dominate. A 4 per cent climb costs more than any wind in this table.
- In still air, air resistance is small at recreational speeds. At 15 km/h Sam would need 302.3 W, of which 10.6 W, or 3.5 per cent, is air. For elite runners at 20 km/h or more the share is larger.

## Air density

Cold, dense air costs a little more; thin air at altitude costs a little less. At about 1,800 m the pressure is near 815 hPa and Sam's air term falls from 5.4 to 4.4 W. That is a saving of 1 W, easily lost to the reduced oxygen at altitude. The density term matters more for the record books than for most runners.

```figure
type: bars
title: Where Sam's watts go on a 4 % climb into a 10 km/h headwind
unit: W
caption: This is an illustration. 343.1 W in total; the flat term is unchanged by the conditions.
- Running on the flat | 233.3
- * Climbing | 91.5
- Air | 18.3
```

## Common mistakes

- Using the wind speed at a weather station 10 m above open ground. Wind near the ground and between buildings is usually weaker; use the component along your direction of running.
- Treating the gradient in degrees as a percentage. A 4 per cent grade is about 2.3 degrees.
- Applying the climbing term in full on steep descents, which Chapter 5 shows is wrong.

## Bringing it together

Running power is the cost of running on the flat plus air plus climbing. For Sam on a calm flat road it is 238.8 W; the same speed up a 4 per cent hill into a breeze needs 343.1 W. Chapter 3 asks how a small sensor on a shoe can estimate these numbers.

---

*Source: KEVOS notes on the three-part running model of van Dijk and van Megen, with air resistance after Pugh (1971). This chapter is general information.*
