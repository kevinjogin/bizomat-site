---
book: throws-and-jumps-by-the-numbers
chapterSlug: the-best-release-angle
order: 2
title: "The best release angle"
description: "Derive the drag-free best release angle for a shot released above the ground, see why real throwers release lower, and compare the value of speed and angle."
draft: false
---

Mia has read that the best angle for a projectile is 45°. Her 37° looks far too low. Daniel uses the numbers to show her why 45° is wrong for a shot put, and why even the corrected answer is not the whole story.

This is an illustration. The athletes and their measurements are invented.

## Why 45° is wrong for the shot

The 45° answer is for a projectile released and landing at the same height. Mia releases 2.1 m above the ground, so the shot is already falling towards a lower landing point. A flatter path makes better use of that height. For a fixed release speed and height, the drag-free best angle is:

```figure
type: formula
title: Best release angle and greatest range for a fixed speed and height
formula: θ* = arcsin(v ÷ √(2·v² + 2·g·Δh))     range* = (v ÷ g)·√(v² + 2·g·Δh)
caption: With Δh = 0 the angle is 45°. The higher the release relative to the speed, the lower the best angle.
- v | release speed, m/s
- Δh | release height above the landing point, m
step: Mia: θ* = arcsin(13.5 ÷ √(2 × 13.5² + 2 × 9.81 × 2.1)) = 42.1°
step: range* = (13.5 ÷ 9.81) × √(13.5² + 2 × 9.81 × 2.1) = 20.57 m, only 0.26 m more than at 37°
```

So the drag-free best angle for Mia is about 42°, not 45°. And the range curve is flat near its top: 5° away from the best costs her only a quarter of a metre.

```figure
type: line
title: Mia's drag-free range against release angle at 13.5 m/s from 2.1 m
x: Release angle, degrees
y: Range, m
ymin: 19.5
ymax: 20.8
caption: Calculated with no air resistance. The curve is flat near its peak at 42°: angles from 37° to 47° all give more than 20.3 m.
- 34 | 19.92
- 37 | 20.31
- 42 | 20.57
- 47 | 20.32
```

## Why real throwers release even lower

The formula assumes Mia could release at 13.5 m/s whatever the angle. She cannot. Linthorne measured college shot putters throwing at a range of angles and found that release speed falls as release angle rises: the muscles of the body and arm can push harder horizontally than upward against gravity. Release height also changes with angle. When those links are included, each athlete has a personal best angle, and for his throwers it agreed with the angle they chose naturally. Other analyses note that measured release angles of top shot putters cluster around 37° to 38°.

```figure
type: balance
title: Raising the release angle
left: What a higher angle gains
right: What it costs
tilt: right
- A longer time in the air | A lower release speed, because pushing upward is harder
- A slightly higher release point | Less horizontal speed for the same effort
caption: Above the athlete's own best angle the loss of speed outweighs the gain in flight time.
```

Mia's 37° is therefore not a fault. It is very likely close to her own best angle. Pushing her towards 42° would probably cost speed and distance.

## Speed is worth far more than angle

The calculator's sensitivity results make the point in numbers. At Mia's release:

- 0.1 m/s more release speed adds 0.27 m;
- one more degree of angle adds 0.09 m.

A 1 per cent gain in speed gives about a 1.8 per cent gain in range, because range rises roughly with the square of speed. Daniel's conclusion for the training plan is simple: work on speed through the throw, and leave the angle she has chosen.

## Common mistakes

- Coaching a 45° release for the shot.
- Treating the drag-free best angle as a target, when an athlete's own best is lower.
- Judging technique by angle alone, when speed decides most of the distance.
- Comparing throws without measuring all three release numbers.

## Bringing it together

The drag-free best angle falls below 45° as release height rises, and an athlete's own best angle is lower still because speed falls at steeper angles. Near the best angle the range hardly changes, while every extra tenth of a metre per second is worth a quarter of a metre. Chapter 3 applies the same ideas to the long jump.

---

*Source: KEVOS notes on the mechanics of athletics, with the findings of Linthorne (2001). This chapter is general information.*
