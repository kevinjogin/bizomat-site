---
book: critical-power-by-the-numbers
chapterSlug: two-tests-for-cp-and-w-prime
order: 2
title: "Two tests for critical power and W′"
description: "Find critical power and W′ from a short and a long maximal test, find critical speed and D′ from distance alone, and see how small test errors change the answers."
draft: false
---

Two points fix a straight line. Two maximal tests of different length fix the work-time line of the critical power model, and with it CP and W′. More tests give a better line, but two well-run tests are enough for training and for the predictions in the rest of this book.

This is an illustration, with Alex (power meter) and Jordan (watch only).

## The tests

A common choice is a 3-minute and a 12-minute test, each run flat out at the most even effort the runner can manage. Both should be on the same flat, firm course or a track, on a calm day, after the same warm-up, and on separate days or with a long, easy recovery between them. Uneven pacing, a hill, a headwind or fatigue from the first test all move the line.

## Alex's calculation

Alex averages 340 W for 3 minutes and 285 W for 12 minutes.

```figure
type: steps
title: Critical power and W′ from Alex's two tests
caption: This is an illustration. The calculation is the line through two points of work against time.
- Work in the short test | 340 W × 180 s = 61,200 J
- Work in the long test | 285 W × 720 s = 205,200 J
- Critical power | (205,200 − 61,200) ÷ (720 − 180) = 266.7 W
- W′ | 61,200 − 266.7 × 180 = 13,200 J, 13.2 kJ
- * Per kilogram | 266.7 ÷ 70 = 3.81 W/kg
```

The [critical power calculator](/tools/critical-power-two-tests/) gives the same result and a table of the power the model allows for each duration. It warns when a test is shorter than 2 or longer than 20 minutes, or when the long test is less than twice as long as the short one.

## Jordan's calculation from distance

Jordan has no power meter, so his tests are a distance and a time. He covers 1,200 m in 4:30 and 3,000 m in 13:15 on a track.

- Critical speed: (3,000 − 1,200) ÷ (795 − 270) = 3.429 m/s, which is 12.34 km/h or 4:52 per kilometre.
- D′: 1,200 − 3.429 × 270 = 274 m.

Jordan's critical speed is a little faster than his 10 km race pace of 5:00 per kilometre. That is expected: a 50-minute race lasts longer than the duration at which critical speed can be held, a point Chapter 3 returns to.

## How sensitive are the answers?

Small errors in the tests do not stay small. Suppose Alex paced the 12-minute test badly and averaged 2 per cent less, 279.3 W instead of 285 W.

```figure
type: compare
title: Effect of a 2 % error in one test on Alex's results
cols: CP, W | W′, kJ | Change in CP | Change in W′
rowhead: Tests
- * 340 W for 3 min, 285 W for 12 min | 266.7 | 13.2 | — | —
- Long test 2 % low: 279.3 W | 259.1 | 14.6 | −2.9 % | +10.4 %
- Short test 2 % high: 346.8 W | 264.4 | 14.8 | −0.9 % | +12.4 %
caption: This is an illustration. Calculated with the two-test formulas. W′ is the fragile number: a small error in either test moves it by more than ten per cent.
```

Two lessons follow.

- **CP is fairly robust; W′ is not.** Treat W′ from two tests as approximate. Repeated tests, or a third test, steady it.
- **Spread the tests.** The closer the two durations, the more an error in either one swings the slope. A long test at least twice, and better three or four times, the short test keeps the line steady.

## Choosing the test lengths

The two-parameter model fits efforts of roughly 2 to 20 minutes best. Very short tests, under 2 minutes, are limited by sprint mechanics and the fastest energy systems, which the model does not describe: its curve climbs without limit as the time shrinks. Long tests, beyond about 20 to 30 minutes, start to fall below the model's line as other kinds of fatigue appear. A 3-minute and a 12-minute test sit comfortably inside the range.

Races of a suitable length can also be used. A recent maximal 1,500 m or mile and a 5 km race, both run evenly, are two good points.

## How this applies to a runner or a coach

Retest every six to eight weeks in a training block, on the same course and under the same conditions, and keep a record of CP and W′ alongside the course, weather and meter used. A change in CP of more than about 2 or 3 per cent is likely to be real; a change in W′ of 10 per cent may not be.

## Common mistakes

- Starting the short test too fast and fading, which lowers its average and inflates the slope.
- Running the two tests on different courses or meters.
- Using two efforts that were not maximal, such as training runs.
- Reading a change in W′ between tests as a change in fitness.

## Bringing it together

Two maximal tests fix CP and W′, or critical speed and D′. Alex's are 266.7 W and 13.2 kJ; Jordan's are 12.34 km/h and 274 m. CP is the dependable number; W′ is approximate. Chapter 3 turns them into race times.

---

*Source: KEVOS notes on the two-test critical power method, after Monod and Scherrer (1965) and Hughson and colleagues (1984). This chapter is general information, not medical or coaching advice.*
