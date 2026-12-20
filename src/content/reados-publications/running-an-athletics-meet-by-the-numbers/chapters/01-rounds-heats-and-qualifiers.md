---
book: running-an-athletics-meet-by-the-numbers
chapterSlug: rounds-heats-and-qualifiers
order: 1
title: "Rounds, heats and qualifiers"
description: "Work out how many heats an event needs, how big each heat is, how many qualify on place and on time, and how to seed the heats so they are even."
draft: false
---

Entries for the regional championships have closed. Marco has 27 athletes in the under-18 100 m, eight lanes on the track and a final of eight. He wants semi-finals of 16 first, which means heats that send 16 athletes through.

This is an illustration. The club, its meet and its athletes are invented.

## How many heats

A heat can hold no more athletes than there are lanes. So the number of heats is the entries divided by the lanes, rounded up:

```figure
type: formula
title: Heats and qualifiers
formula: heats = ⌈N ÷ L⌉     Q = min(⌊A ÷ heats⌋, smallest heat)     q = A − Q·heats
caption: N entries, L lanes, A advancing. Q athletes qualify by place from every heat; q more qualify as the fastest of the rest.
step: 27 athletes, 8 lanes: ⌈27 ÷ 8⌉ = 4 heats
step: 16 advance: Q = ⌊16 ÷ 4⌋ = 4 by place from each heat; q = 16 − 16 = 0 on time
```

Four heats of 7, 7, 7 and 6 athletes, with the first four in each heat going through. Every heat is raced for places; nobody waits on other heats' times.

## Place or time

Qualifying on place rewards racing and is simple to understand. Qualifying on time (the "fastest losers") rewards fast running but favours the later heats, whose athletes know the times to beat, and depends on the wind being similar in every heat. A common compromise is most places by position and a few on time.

```figure
type: compare
title: Three entry lists for an 8-lane track
cols: Heats | Sizes | By place | On time
rowhead: Entries → advancing
- 27 → 16 | 4 | 7, 7, 7, 6 | 4 per heat | 0
- 40 → 16 | 5 | 8, 8, 8, 8, 8 | 3 per heat | 1
- * 22 → 8 | 3 | 7, 7, 8 | 2 per heat | 2
caption: Calculated with the KEVOS heats calculator. When the advancing number does not divide evenly by the heats, the remainder qualifies on time.
```

## Seeding the heats

If the fastest athletes all land in one heat, that heat is brutal and the others are easy. Seeding spreads them. Rank the entries by their best performances, then deal them across the heats in a serpentine (zig-zag): seeds 1 to 4 into heats 1 to 4, seeds 5 to 8 back from heat 4 to heat 1, and so on.

```figure
type: compare
title: Serpentine seeding of 27 athletes into four heats
cols: Seeds
rowhead: Heat
- Heat 1 | 1, 8, 9, 16, 17, 24, 25
- Heat 2 | 2, 7, 10, 15, 18, 23, 26
- Heat 3 | 3, 6, 11, 14, 19, 22, 27
- Heat 4 | 4, 5, 12, 13, 20, 21
caption: Each heat gets one athlete from every group of four seeds, so the heats are of similar strength. The deal also sets the heat sizes.
```

Within a heat, lanes are usually drawn, with the better seeds drawn into the middle lanes in championships. Follow the competition's rules for the lane draw.

## When no round is needed

If the advancing number is at least the entries, there is no heat round: everyone goes through. With 12 entries and a final of eight, Marco can run two heats of six as a timed final, or a heat round of two heats with four from each to the final. That is a choice about the programme, not arithmetic.

## Common mistakes

- Making heats uneven by more than one athlete.
- Choosing more fastest losers than heats, so most of the qualifying is on time.
- Seeding by entry order or club instead of by performance.
- Forgetting that the advancing number must also fit the next round's lanes.

## Bringing it together

Heats are the entries divided by the lanes, rounded up; places from each heat come first, and the rest go on time. A serpentine deal keeps the heats even. Chapter 2 turns the rounds into a timetable.

---

*Source: KEVOS notes on athletics competition management. Championship rules publish their own heat and qualifying tables; use them where they apply.*
