---
book: running-an-athletics-meet-by-the-numbers
chapterSlug: scoring-the-combined-events
order: 3
title: "Scoring the combined events"
description: "Score a decathlon or heptathlon with the combined events formula, check the method against two totals on the public record, and see which events pay best."
draft: false
---

The championships include a decathlon and a heptathlon. Marco's results team will use the scoring software, but he wants to understand the scores well enough to spot a mistake and to answer athletes who ask why their shot put is worth less than their 400 m.

This is an illustration. The club, its meet and its athletes are invented, apart from the two totals on the public record.

## The formula

Every event's points come from one of two formulas, with three constants A, B and C for each event:

```figure
type: formula
title: Combined events points
formula: running: points = INT(A·(B − T)^C)     jumps and throws: points = INT(A·(M − B)^C)
caption: T is a fully automatic time in seconds; M is a jump in centimetres or a throw in metres. A performance at or beyond B scores nothing. INT means round down.
- A | scale of the event's points
- B | the performance that scores zero
- C | the curve's exponent; above 1 means each improvement is worth more for better athletes
step: Decathlon 100 m in 10.50 s: 25.4347 × (18 − 10.50)^1.81 = 975.6, so 975 points
step: Decathlon long jump of 7.50 m: 0.14354 × (750 − 220)^1.4 = 935.3, so 935 points
```

## Checking against the public record

The formula should reproduce known totals exactly. Two totals on the public record make good checks:

```figure
type: compare
title: Two published totals reproduced with the formula
cols: Performances | Total
rowhead: Competition
- Decathlon world record, 2015 | 10.23, 7.88 m, 14.52 m, 2.01 m, 45.00, 13.69, 43.34 m, 5.20 m, 63.63 m, 4:17.52 | 9 045
- * Heptathlon world record, 1988 | 12.69, 1.86 m, 15.80 m, 22.56, 7.27 m, 45.66 m, 2:08.51 | 7 291
caption: Calculated with the KEVOS combined events calculator; both totals match the published scores point for point.
```

If a calculator or spreadsheet does not give 9 045 and 7 291 for these performances, something in it is wrong: a coefficient, a unit (jumps must be in centimetres) or the rounding.

## Which events pay best

Marco's strongest decathlete has a score near 8 700. Small improvements in each event are worth:

```figure
type: bars
title: Points from one realistic improvement in each event, for an 8 693-point decathlete
unit: points
max: 35
caption: This is an illustration. The improvements are chosen to be similar in effort; the points are from the formula.
- 100 m, 0.1 s faster | 24
- Long jump, 10 cm further | 25
- High jump, 3 cm higher | 28
- Shot put, 50 cm further | 30
- Pole vault, 10 cm higher | 31
- Javelin, 2 m further | 31
- * 1500 m, 5 s faster | 33
```

The 1500 m, often a decathlete's least favourite event, offers some of the cheapest points. Analysts have long noted that the tables tend to favour running and jumping over throwing; coaches use numbers like these to decide where training time goes.

## Units and timing

The two most common mistakes in a results room are units and timing:

- Jumps are entered in centimetres in the formula; a long jump of 7.50 entered as 7.50 instead of 750 scores nothing.
- Times longer than a minute must be in seconds: 4:30.00 is 270 seconds.
- The formula assumes fully automatic timing. Hand times are converted under the rules before scoring.

## Common mistakes

- Rounding points to the nearest whole number instead of down.
- Entering jumps in metres into a formula built for centimetres.
- Mixing hand and automatic times.
- Trusting a spreadsheet that has never been checked against a published total.

## Bringing it together

Each event's points come from a power law with three constants. A calculator that reproduces 9 045 and 7 291 is right; one that does not is wrong. The same formula shows athletes where points are cheapest. Chapter 4 covers the checks that make every result stand.

---

*Source: KEVOS notes on athletics competition management, with the IAAF Scoring Tables for Combined Events. The governing body's software and printed tables are the authority for official results.*
