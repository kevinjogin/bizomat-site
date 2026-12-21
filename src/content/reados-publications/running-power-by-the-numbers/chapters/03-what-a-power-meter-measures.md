---
book: running-power-by-the-numbers
chapterSlug: what-a-power-meter-measures
order: 3
title: "What a running power meter measures"
description: "How running power meters estimate watts from motion sensors, why different makes disagree, how to calibrate the energy cost for your own meter, and how power compares with heart rate and pace."
draft: false
---

A cycling power meter measures force directly with strain gauges in a crank, hub or pedal. Running has nothing equivalent to bolt a gauge to. A running power meter is a model in a small box: it measures motion and turns it into an estimate of power. Knowing how it does this explains why it works well for some things and less well for others.

This is an illustration, continuing with Sam.

## From motion to watts

Most running power meters sit on the shoe or the waist and contain accelerometers and gyroscopes. Many also estimate the wind, and some use the barometric altitude. The principle is Newton's: force is mass times acceleration, and power is force times velocity.

```figure
type: steps
title: How a running power meter turns motion into watts
caption: A generic description. Each maker uses its own algorithms, which are not published in full.
- Sense | accelerations and rotations of the foot or body, hundreds of times each second
- Resolve | the speed along the ground, the vertical movement and the changes in speed within each stride
- Model | force from mass × acceleration; power from force × velocity; an estimate of air resistance
- Scale | apply the runner's mass from the app settings
- * Report | an average over a second or a few strides, in watts
```

Because the mass is a setting, an out-of-date body mass scales every reading. Because the algorithm belongs to the maker, two meters on the same runner at the same moment can report quite different numbers. Neither number is wrong in itself: each is consistent with its own model.

## Consistency matters more than accuracy

For training and pacing, what matters is that the same effort gives the same number on the same meter, run after run. Use one meter, keep its firmware and mass setting stable, and do not mix figures from different makes in one training log or one set of targets. A change of meter is a reason to re-test the targets described in the companion book, [Critical Power by the Numbers](/reados/publications/critical-power-by-the-numbers/).

## Calibrating the energy cost

The model of Chapter 2 has one number that varies most between runners and meters: the energy cost c. It can be calibrated in ten minutes.

1. Choose a flat course, on a calm day.
2. Run at a steady speed for at least five minutes, and note the average speed and average power.
3. Subtract the small air term and divide by mass and speed.

Sam's meter shows 245 W at 12 km/h (3.333 m/s). The air term from Chapter 2 is 5.4 W. So c = (245 − 5.4) ÷ (70 × 3.333) = 1.03 J/kg/m.

With c = 1.03 in the [running power model](/tools/running-power-model/), the model and Sam's meter agree on the flat, and the model can then estimate his power on hills and in wind in the meter's own scale.

## Power, heart rate and pace

Runners have used pace and heart rate for decades. Power adds a third view. None of the three replaces the others.

```figure
type: compare
title: Three ways to measure running effort
cols: Pace | Heart rate | Power
rowhead: Property
- Response to a change in effort | immediate | lags by a minute or more | within a stride or two
- Hills and wind | pace changes at the same effort | responds after the lag | power changes with the effort needed
- Heat, dehydration and fatigue | not reflected | heart rate drifts upwards | not reflected
- Short intervals under a minute | usable on a track | too slow to respond | usable
- What it tells you | the outcome | the body's strain | the work being done
caption: General comparison. Satellite pace also suffers under trees and between tall buildings; footpod speed needs its own calibration.
```

The lag of heart rate is the key difference for intervals. In a 200 m repetition heart rate is still rising when the repetition ends, so it cannot guide the effort. Power can. The drift of heart rate is the key difference in heat: at the same power, heart rate climbs through a long run on a hot day because the body is working harder to cool itself. That rise is real strain, and power does not show it.

## How this applies to a runner or a coach

Use power to control effort in the moment, on hills, in wind and in short repetitions. Use heart rate and how the effort feels to watch the body's response over a whole session, especially in heat. Use pace to read the outcome, and as the target on a flat, calm course or a track.

## Common mistakes

- Comparing watts between friends with different meters.
- Forgetting to update body mass in the app after a change of several kilograms.
- Calibrating c on a windy day or a course with gentle hills, which builds the error into the model.
- Treating a sudden jump in watts after a firmware update as a jump in fitness.

## Bringing it together

A running power meter estimates mechanical power from motion and a model. Its numbers are consistent rather than absolute, so use one meter, calibrate c against it, and read power alongside heart rate and pace. Chapter 4 uses power per kilogram to see what mass, wind and hills do to pace.

---

*Source: KEVOS notes on running power measurement. Background: van Dijk, van Megen and de Jong (2021). This chapter is general information.*
