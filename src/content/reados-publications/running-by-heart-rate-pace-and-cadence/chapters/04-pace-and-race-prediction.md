---
book: running-by-heart-rate-pace-and-cadence
chapterSlug: pace-and-race-prediction
order: 4
title: "Pace and race prediction"
description: "Convert race times to pace per kilometre, predict a time for a new distance with Riegel's formula, and understand why marathon predictions are often too optimistic."
draft: false
---

A goal time should come from evidence: a recent race or time trial run at full effort. A simple formula then gives a realistic target for another distance, and the pace that target needs.

## Pace

Pace is time per kilometre. A 10 km race in 55 minutes is 5.5 minutes per kilometre, or 5:30 per km. Runners usually think in pace because it can be checked during a run, kilometre by kilometre.

## Riegel's formula

In 1981 Peter Riegel showed that world-record times across many sports follow a simple relationship between distance and time:

```figure
type: formula
title: Riegel's endurance formula
formula: t₂ = t₁ × (d₂ ÷ d₁)^b
caption: t₁ is the time for a recent race of distance d₁, d₂ the target distance and t₂ the predicted time. Riegel used b = 1.06 for running.
- t₁, d₁ | recent race time and distance
- t₂, d₂ | predicted time and target distance
- b | fatigue exponent
```

The exponent 1.06 means that pace slows a little as distance increases: doubling the distance multiplies the time by 2^1.06 = 2.09, not 2.

For a 55-minute 10 km:

- **5 km:** 55 × (5 ÷ 10)^1.06 = 26.4 minutes, about 26:23, at 5:17 per km.
- **Half marathon (21.0975 km):** 55 × 2.10975^1.06 = 121.4 minutes, about 2:01:21, at 5:45 per km.
- **Marathon (42.195 km):** 55 × 4.2195^1.06 = 253.0 minutes, about 4:13:01, at 6:00 per km.

The KEVOS® [running race prediction, pace and heart rate zones](/tools/running-pace-heart-rate/) calculator gives the same times and paces.

```figure
type: bars
title: Predicted times from a 55-minute 10 km
x: Distance
y: Predicted time, minutes
caption: This is an illustration with Riegel's exponent of 1.06. The marathon prediction assumes marathon training and is often optimistic.
- 5 km | 26.4
- 10 km | 55.0
- * Half marathon | 121.4
- Marathon | 253.0
```

## When the prediction fails

The formula assumes that the runner is equally well trained for both distances. That is rarely true for a first marathon. A runner who has trained for 10 km races has the speed for a fast marathon but not the endurance, and slows sharply in the last 10 km. Two adjustments help:

- **Predict from the closest distance you have raced.** A half marathon predicts a marathon far better than a 10 km does. The calculator flags any prediction across more than about four times the distance.
- **Use a larger exponent.** Many recreational runners fit an exponent of 1.07 to 1.10 rather than 1.06. With 1.08, the same 10 km predicts a marathon of 260.4 minutes, about 4:20, seven minutes slower.

Riegel fitted his relationship to performances lasting from about 3.5 to 230 minutes. Outside that range, treat any prediction as a rough guide.

## Pacing a race

An even pace, or a slightly faster second half, is the most efficient way to race. Starting faster than goal pace, which is tempting in a crowd, costs more time later than it gains early. A realistic goal pace from a recent race, checked over the first few kilometres, is the best defence.

## Other ways to set training paces

Several coaching systems set training paces from a race performance, such as the tables in Jack Daniels' *Daniels' Running Formula*. They share the same principle as this chapter: paces come from what you can do now, not from what you hope to do.

## Common mistakes

- Setting a marathon goal from a 5 km time.
- Using a race run in heat, wind or on hills without allowing for it.
- Starting a race at the pace you want rather than the pace you have trained for.

## Bringing it together

A recent race gives realistic goals. Chapter 5 looks at how pace is made: steps per minute and the length of each step.

---

*Source: KEVOS running notes. This chapter is general fitness information, not medical advice.*
