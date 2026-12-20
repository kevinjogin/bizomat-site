---
book: throws-and-jumps-by-the-numbers
chapterSlug: projectiles-in-athletics
order: 1
title: "Projectiles in athletics"
description: "Work out the range, flight time and peak height of a shot from its release speed, angle and height, and see which events drag-free flight describes well."
draft: false
---

Daniel coaches the throwers at Riverbend Athletics. One of his athletes, Mia, has filmed her shot put from the side at a known frame rate, with a marked pole in view for scale. From two frames just after release she measures a release speed of 13.5 m/s, an angle of 37° above horizontal and a release height of 2.1 m. Daniel wants to show her what those three numbers mean.

This is an illustration. The athletes and their measurements are invented.

## Free flight

Once the shot leaves Mia's hand, only gravity acts on it, if air resistance is ignored. Its horizontal speed stays constant; its vertical speed falls by 9.81 m/s every second. Splitting the release speed into parts:

- horizontal: vx = v·cos θ = 13.5 × cos 37° = 10.78 m/s;
- vertical: vy = v·sin θ = 13.5 × sin 37° = 8.12 m/s.

```figure
type: formula
title: Range of a projectile released above the landing point
formula: t = (vy + √(vy² + 2·g·Δh)) ÷ g     range = vx·t     peak = h + vy² ÷ (2·g)
caption: Δh is the release height above the landing height. With Δh = 0 the range becomes the textbook v²·sin 2θ ÷ g.
- v, θ | release speed and angle
- vx, vy | horizontal and vertical parts of the release speed, m/s
- h, Δh | release height, and its height above the landing point, m
- g | 9.81 m/s²
step: t = (8.12 + √(8.12² + 2 × 9.81 × 2.1)) ÷ 9.81 = 1.884 s
step: range = 10.78 × 1.884 = 20.31 m; peak = 2.1 + 8.12² ÷ 19.62 = 5.46 m
```

Mia's shot flies 20.31 m from the point of release. The official measurement runs from the inside of the stop board to the mark, so her result also depends on how far in front of the board she releases.

## A check on level ground

A useful check of any projectile calculation is the level-ground case. Released from the ground at 10 m/s and 45°, a projectile lands v² ÷ g = 100 ÷ 9.81 = 10.19 m away after 1.44 s. The KEVOS calculator gives the same.

## Which events this describes

```figure
type: compare
title: How well drag-free flight describes each event
cols: Air resistance | Use of the model
rowhead: Event
- * Shot put | negligible for a dense 7.26 kg or 4 kg ball | good
- Hammer | small for the dense head; the wire adds a little | good as a first estimate
- Long and triple jump | small for the jumper's centre of mass | good for the flight phase
- Discus | lift and drag shape the flight | rough guide only
- Javelin | lift, drag and pitching shape the flight | rough guide only
caption: The discus and javelin are aerodynamic implements: a headwind can lengthen a discus throw, which no drag-free model can show.
```

For the shot, published analyses find air resistance negligible. For the discus and javelin, the drag-free range is only a starting point.

## What each release number does

Daniel reruns the calculation for small changes, one at a time:

```figure
type: bars
title: Mia's range for small changes in release, metres
unit: m
max: 22
caption: This is an illustration. Each bar changes one quantity from 13.5 m/s, 37° and 2.1 m.
- As measured | 20.31
- * Speed 14.0 m/s | 21.67
- Angle 42° | 20.57
- Height 2.2 m | 20.41
```

Half a metre per second more speed adds 1.37 m. Moving to the best angle adds only 0.26 m. Ten centimetres more release height adds 0.10 m. Chapter 2 explains why speed dominates.

## Common mistakes

- Taking the release height as zero, which shortens the range and raises the best angle to 45°.
- Measuring the angle of the arm rather than the angle of the shot's path.
- Using too few video frames, so the release speed is a guess.
- Treating the range from the release point as the official distance.

## Bringing it together

Three numbers at release set the flight of a shot: speed, angle and height. Drag-free projectile motion turns them into range, flight time and peak height with a few lines of arithmetic. Chapter 2 asks which angle gives the most distance, and why Mia's 37° is closer to her best than it looks.

---

*Source: KEVOS notes on the mechanics of athletics. This chapter is general information; training decisions belong to a qualified coach.*
