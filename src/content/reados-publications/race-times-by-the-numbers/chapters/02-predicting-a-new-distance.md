---
book: race-times-by-the-numbers
chapterSlug: predicting-a-new-distance
order: 2
title: "Predicting a new distance and finding your own exponent"
description: "Predict a marathon from a 10 km race with the power law, then use a second race to work out a personal fatigue exponent and see how the prediction changes."
draft: false
---

Mia's 10 km best is 45:00, run three weeks ago on a flat course. She wants a sensible goal for a marathon in five months. This chapter predicts it from one race, then from two.

This is an illustration, continuing Mia's example.

## One race and the published exponent

Convert the time to seconds: 45:00 is 2,700 seconds. The marathon is 42.195 km, so the distance ratio is 4.2195.

T = 2,700 × 4.2195^1.06.

ln 4.2195 = 1.4397; × 1.06 = 1.5261; e^1.5261 = 4.6002. So T = 2,700 × 4.6002 = 12,421 seconds, which is 3:27:01, an average of 4:54 per km.

```figure
type: steps
title: Predicting a race time by hand
caption: Any calculator with a power key will do. Keep both times in the same unit and both distances in the same unit.
- Convert the known time to seconds | 45:00 = 2,700 s
- Divide the distances | 42.195 ÷ 10 = 4.2195
- * Raise the ratio to the exponent | 4.2195^1.06 = 4.6002
- Multiply by the known time | 2,700 × 4.6002 = 12,421 s = 3:27:01
- Divide by the distance for pace | 12,421 ÷ 42.195 = 294 s = 4:54 per km
```

The KEVOS® [race time predictor](/tools/race-time-predictor/) gives the same 3:27:01 and also lists 21:35 for 5 km and 1:39:17 for the half marathon. It flags the prediction because the marathon is more than four times the known distance; the further a prediction reaches, the more it depends on the exponent being right for this runner.

## Two races and a personal exponent

Mia also ran a half marathon last month, in 1:40:00 (6,000 seconds). With two races, the exponent is no longer an assumption.

```figure
type: formula
title: Personal fatigue exponent from two races
formula: b = ln(T₂ ÷ T₁) ÷ ln(D₂ ÷ D₁)
caption: The slope of the straight line through the two races on log–log axes. Use two all-out races in comparable conditions, ideally at least a factor of two apart in distance.
- T₁, D₁ | the shorter race
- T₂, D₂ | the longer race
```

b = ln(6,000 ÷ 2,700) ÷ ln(21.0975 ÷ 10) = 0.7985 ÷ 0.7466 = 1.0696.

Her marathon prediction with her own exponent becomes 2,700 × 4.2195^1.0696 = 12,593 seconds, or 3:29:53. Choosing "use the second race" in the calculator gives the same.

```figure
type: compare
title: Mia's marathon prediction by method
cols: Exponent | Predicted marathon | Average pace
caption: Calculated with the power law. Her half marathon was a little slower than her 10 km predicts, so her own exponent is a little higher than the published average.
- From 10 km, published average | 1.0600 | 3:27:01 | 4:54 per km
- * From 10 km and half marathon | 1.0696 | 3:29:53 | 4:58 per km
- From the half marathon alone, b = 1.06 | 1.0600 | 3:28:30 | 4:56 per km
```

## Reading her exponent

At 1.0696 Mia slows about 4.9 per cent per doubling, almost exactly Horwill's 16 seconds a mile. Her 10 km and half marathon hang together like a trained distance runner's. If her exponent had been 1.12 or more, the better plan would be more steady volume before the marathon rather than more fast sessions, because her endurance would be lagging her speed.

Two further checks belong with any personal exponent. First, were both races genuinely all-out and run in similar conditions? A hot half marathon makes the exponent look worse than it is. Second, is the exponent stable? A third race, or the same pair a few months later, shows whether it is a property of the runner or of one bad day.

## Choosing a goal

A prediction is the time a runner could run with training specific to the new distance. Mia has not yet done that training: her longest run is 21 km. A reasonable plan is to set her goal range from the two predictions, 3:27 to 3:30, and to re-run the calculation after a tune-up half marathon eight weeks before the race. If that half is faster, the prediction moves with it.

## Common mistakes

- Predicting from a training run or a race run in heat or wind, which makes every other distance look slow.
- Predicting an ultramarathon from a 5 km: the law was not fitted that far, and fuelling and terrain dominate.
- Treating a prediction as a pacing plan without the training to support it. The prediction assumes specific preparation.
- Mixing gun time and chip time, or a short course with an accurate one.

## Bringing it together

One race and the published exponent gave 3:27:01. Two races gave Mia's own exponent, 1.0696, and 3:29:53. Chapter 3 scores the same 10 km on the VDOT scale, a second, independent method.

---

*Source: KEVOS notes on race prediction with the power law. Worked figures checked with an independent calculation.*
