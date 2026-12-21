---
book: critical-power-by-the-numbers
chapterSlug: race-times-from-critical-power
order: 3
title: "Race times from critical power"
description: "Turn critical power and W′ into a 5 km time with the running power model, compare the result with a prediction from another race, and see where critical power stops working."
draft: false
---

CP and W′ describe what a runner can hold for a given time. A race fixes the distance instead, and the time is the unknown. This chapter links the two to predict a 5 km, then pushes the method to 10 km to show where it fails.

This is an illustration, with Alex (CP 266.7 W, W′ 13.2 kJ, 70 kg) and Jordan (critical speed 12.34 km/h, D′ 274 m).

## From critical power to a race time

The link is the running power model of the companion book, [Running Power by the Numbers](/reados/publications/running-power-by-the-numbers/): a power gives a speed, and the speed gives a time. The time must be the one the power was chosen for, so the answer is found by trial.

```figure
type: steps
title: Alex's 5 km time from critical power
caption: This is an illustration. Running model with c = 1.0 kJ/kg/km and C_dA = 0.24 m² in still air on a flat course.
- Guess a time | 22 minutes: P = 266.7 + 13,200 ÷ 1,320 = 276.7 W
- Speed at that power | about 13.8 km/h on a flat, calm course
- Time at that speed | 5 km in about 21:44, a little under the guess
- Repeat until they agree | 21:44 at 276.8 W, 13.81 km/h
- * Prediction | 5 km in 21:44, a pace of 4:21 per kilometre
```

The answer settles quickly because the power changes little with the guess: 16 seconds of time moved it by only 0.1 W. The [critical power calculator](/tools/critical-power-two-tests/) gives the power for any duration, and the [running power model](/tools/running-power-model/) gives the time at a speed.

## With distance only

Jordan needs no trial. The critical speed line D = CS × t + D′ rearranges to give the time directly:

```figure
type: formula
title: Race time from critical speed
formula: t = (D − D′) ÷ CS
caption: D is the race distance and D′ the distance capacity, both in metres; CS is the critical speed in m/s and t the time in seconds.
- 3,000 m | (3,000 − 274) ÷ 3.429 = 795 s, 13:15: Jordan's own long test, as it must be
- 10,000 m | (10,000 − 274) ÷ 3.429 = 2,837 s, 47:17
```

Jordan's actual 10 km is 50:00. The prediction is nearly three minutes too fast, which is the subject of the next section.

## Where the method breaks down

The same trial for Alex over 10 km gives 44:14 at 271.6 W. A second opinion comes from the power law T₂ = T₁ × (D₂ ÷ D₁)^1.06, which predicts one race from another and is the subject of [Race Times by the Numbers](/reados/publications/race-times-by-the-numbers/). From Alex's 5 km of 21:44 it gives 45:18 for 10 km.

```figure
type: compare
title: 10 km by critical power against a second source
cols: Critical power model | Second source | Difference
rowhead: Runner
- Alex | 44:14 | 45:18 by the power law from 5 km | 1:04 too fast
- Jordan | 47:17 | 50:00 in a race | 2:43 too fast
caption: This is an illustration. Both runners would be on course for longer than the 2 to 20 minutes the two-parameter model fits best.
```

Both runners point the same way. Beyond about half an hour the critical power model overstates what can be held, because processes it does not include, such as fuel depletion, heat and the slow drift of efficiency, start to matter. CP itself cannot be held for ever, although the formula says that it can.

## Choosing a method

- **Up to about 20 to 30 minutes:** critical power, from recent tests. It uses current fitness directly.
- **Longer races:** predict from a recent race not too far from the target distance, with the [race time predictor](/tools/race-time-predictor/).
- **Both available:** compare them. A large gap says that a test was paced badly, or that endurance and short speed are out of balance.

## How this applies to a runner or a coach

Use the prediction to choose a starting power or pace, then adjust it with what the model does not have: the course profile, the expected weather and how recent training has gone.

## Common mistakes

- Using CP and W′ to predict a half marathon or a marathon.
- Taking the tests on one meter and racing on another.
- Predicting a hilly or windy race with the flat, still-air speed.

## Bringing it together

Critical power turns two short tests into a sound 5 km prediction: 21:44 for Alex. At 10 km it is already too fast for both runners, and a prediction from another race is the better guide. Chapter 4 turns from races to intervals.

---

*Source: KEVOS notes on race prediction, after the critical power literature, with Riegel (1981) for comparison. This chapter is general information, not coaching advice.*
