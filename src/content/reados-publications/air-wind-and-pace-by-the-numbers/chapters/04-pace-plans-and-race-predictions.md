---
book: air-wind-and-pace-by-the-numbers
chapterSlug: pace-plans-and-race-predictions
order: 4
title: "Pace plans and race predictions"
description: "Turn a target time into pace per kilometre and lap, write clock times counted back from the finish, plan a negative split and predict other distances."
draft: false
---

Leah's 1500 m runner, Grace, wants to break four minutes at the state championships. Leah needs a pace card: what the track clock should read at each lap, and whether the same fitness predicts a good 5000 m.

This is an illustration. The coach, athletes and figures are invented.

## Pace from a target time

Pace is the target time spread over the distance.

```figure
type: formula
title: Average pace
formula: speed = D ÷ T     pace per km = 1000·T ÷ D     pace per lap = lap·T ÷ D
caption: Times in seconds, distances in metres. 4:00.00 is 240 seconds.
step: 1500 m in 240 s: 6.25 m/s, 160 s (2:40) per kilometre, 64.0 s per 400 m lap
```

## Laps counted from the finish

A 1500 m is three and three-quarter laps. The finish line is fixed, so the start is 300 m before a lap boundary and the first split comes after 300 m. Counting marks back from the finish makes every later split fall at the finish line, where the clock and the bell are.

```figure
type: compare
title: Grace's even-pace card for 4:00.00
cols: Clock time | Segment
rowhead: Distance
- 300 m | 0:48.00 | 48.00 s
- 700 m | 1:52.00 | 64.00 s
- 1100 m | 2:56.00 | 64.00 s
- * 1500 m | 4:00.00 | 64.00 s
caption: Write clock times on the card, not segment times: the athlete sees the track clock, and clock times do not accumulate errors.
```

## Even or negative

Even pace is the most economical plan for most races: every second gained by starting fast costs more than a second later. Some coaches plan a small negative split, a slightly faster second half, to protect against an over-fast start. With the second half 1 per cent faster than the first, the total stays the same but the early splits are a little slower. For a 5000 m in 15:00 run that way, the first 200 m mark reads 36.18 s rather than 36.00 s.

```figure
type: formula
title: Negative split with the same total time
formula: v1 = (D/2)·(1 + 1/(1 + n)) ÷ T     v2 = v1·(1 + n)
caption: n is the fraction by which the second half is faster. With n = 0 both halves run at D/T.
step: 1500 m in 240 s with n = 0.02: clock 0:48.48 at 300 m, 1:53.11 at 700 m, 2:56.63 at 1100 m, 4:00.00 at the finish
```

## Predicting another distance

Riegel found that record times over a wide range of distances fit a power law: time grows a little faster than distance.

```figure
type: formula
title: Riegel's prediction
formula: T2 = T1·(D2 ÷ D1)^k     k ≈ 1.06
caption: Fitted to performances lasting about 3.5 to 230 minutes. Well-trained endurance runners often fit a slightly lower exponent.
step: Grace's 4:00.00 for 1500 m predicts 240 × (5000 ÷ 1500)^1.06 = 860 s, 14:19.9, for 5000 m
step: 15:00 for 5000 m predicts 31:16.4 for 10 000 m
```

The prediction assumes Grace is as well trained for the 5000 m as for the 1500 m. A middle-distance specialist usually runs slower than predicted over longer races; a distance runner moving down usually runs slower than predicted over shorter ones. The 1500 m itself lasts four minutes, just inside Riegel's range.

For an everyday runner's view of the same prediction, with heart rate zones and cadence, see the KEVOS® [race prediction and heart rate calculator](/tools/running-pace-heart-rate/). This chapter stays with track racing: where the time goes lap by lap, and how a split plan is read against the clock.

## Exercises

1. What is the drag on a 9 m/s runner in still air at sea level with a drag area of 0.23 m²?
2. What is the same runner's drag at 10 m/s at a venue 1 000 m above sea level?
3. What is the change in drag at 10 m/s into a 1 m/s head wind?
4. What lap time does a 10 000 m in 40:00 need, and what half marathon does it predict?
5. An 800 m in 2:00.00 is run at even pace. What are the clock times at each lap?

**Answers.** (1) 11.0 N. (2) density 1.045 kg/m³, drag 12.0 N. (3) 21 per cent more. (4) 96 s per lap; 1:28:15. (5) 1:00.00 and 2:00.00.

## Glossary

- **Drag area (CdA)**: drag coefficient times frontal area; scales the air resistance on a body.
- **Negative split**: running the second half of a race faster than the first.
- **Relative air speed**: the speed of the air past the runner: running speed less a tail wind or plus a head wind.
- **Wind-assisted**: a result with a tail wind above the limit for records.

## Bringing it together

Air resistance rises steeply with speed, wind changes it unevenly, and altitude thins it. Pace is simpler but just as numerical: a target time becomes a card of clock times, and Riegel's law gives a first estimate for another distance.

---

*Source: KEVOS notes on the physics of running and race planning, with Riegel (1981). This chapter is general information.*
