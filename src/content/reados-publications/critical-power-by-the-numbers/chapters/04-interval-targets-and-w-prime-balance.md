---
book: critical-power-by-the-numbers
chapterSlug: interval-targets-and-w-prime-balance
order: 4
title: "Interval targets and the W′ balance"
description: "Track W′ spent above critical power and restored below it, find the highest even power for every repetition of a session, and compare recoveries, rep lengths and reserves."
draft: false
---

An interval session repeats a hard effort with recoveries in between. The hard part is choosing the target. Set it from the first repetition and the last ones fall apart; set it too cautiously and the session does little. The W′ balance gives a principled answer: the highest even power that the store of work above critical power can support through every repetition.

This is an illustration. Alex has CP 266.7 W and W′ 13.2 kJ; for round numbers this chapter uses CP = 267 W.

## Spending and restoring W′

Chapter 1 showed that above CP, W′ is spent at the rate P − CP. Below CP it comes back, quickly at first and then more slowly. Skiba and colleagues modelled the recovery as exponential, with a time constant that is shorter when the recovery power is further below CP.

```figure
type: formula
title: The W′ balance through a session
formula: during a rep: W′_end = W′_start − (P − CP) × t_rep
formula: during a recovery: W′_after = W′ − (W′ − W′_end) × e^(−t_rec ÷ τ)
formula: τ = 546 × e^(−0.01 × (CP − P_rec)) + 316 seconds
caption: P is the rep power, P_rec the recovery power and τ the recovery time constant. The constants of τ were fitted to cycling; their use for running is an assumption, and the calculator says so.
- W′ − W′_end | the deficit at the end of a rep
- e^(−t_rec ÷ τ) | the share of the deficit still missing after the recovery
```

The target power is then the highest P for which the balance after the last repetition is no lower than a reserve the runner chooses. Each rep starts lower than the last, because short recoveries never fully restore W′; the last rep is always the hardest.

## Alex's session

Alex plans 6 × 2 minutes with 2 minutes of jogging at about 150 W between, and wants 10 per cent of W′ left at the end so the last rep is hard but controlled. The [interval power targets calculator](/tools/interval-power-targets/) finds 295.0 W, 110.5 per cent of CP.

```figure
type: compare
title: Alex's W′ balance at 295.0 W for 6 × 2 minutes
cols: W′ at the start, kJ | Used in the rep, kJ | W′ at the end, kJ | After recovery, kJ
rowhead: Rep
- 1 | 13.20 | 3.37 | 9.83 | 10.57
- 2 | 10.57 | 3.37 | 7.21 | 8.52
- 3 | 8.52 | 3.37 | 5.15 | 6.92
- 4 | 6.92 | 3.37 | 3.55 | 5.66
- 5 | 5.66 | 3.37 | 2.30 | 4.69
- * 6 | 4.69 | 3.37 | 1.32 | end
caption: This is an illustration. CP 267 W, W′ 13.2 kJ, recovery 120 s at 150 W (τ = 485 s), reserve 10 per cent. Each recovery restores about a fifth of the deficit.
```

From fresh, Alex could hold 366 W for one 2-minute rep while keeping the same reserve. The difference between 366 W and 295 W is what six repetitions with short recoveries cost.

## Changing the session

The same calculation compares sessions before they are run.

```figure
type: compare
title: Even target power for different sessions
cols: Target power, W | Share of CP
rowhead: Session, reserve 10 % unless stated
- * 6 × 2 min, 2 min jog at 150 W | 295.0 | 110.5 %
- 6 × 2 min, 2 min standing rest | 299.8 | 112.3 %
- 6 × 2 min, 2 min jog, no reserve | 298.2 | 111.7 %
- 10 × 1 min, 1 min jog at 150 W | 299.4 | 112.1 %
- 5 × 3 min, 2 min jog at 150 W | 287.4 | 107.6 %
- 6 × 2 min, recoveries at 280 W | 272.7 | 102.1 %
caption: This is an illustration. CP 267 W, W′ 13.2 kJ. The last row has recoveries above CP, which restore nothing.
```

- **Recovery power matters.** A standing rest restores W′ faster than a jog (τ of 354 s against 485 s), so the reps can be 5 W harder. A float recovery above CP restores nothing, and the session collapses into a long effort just above CP.
- **Longer reps need lower power.** Five 3-minute reps sit at 107.6 per cent of CP; ten 1-minute reps at 112.1 per cent.
- **The reserve is a small lever.** Ending fully spent adds only 3 W to the target, at the cost of a last rep run on empty.

## Using distance instead of time

On a track, reps are usually distances. Convert a distance to a duration at the expected speed, using the running power model or the pace of a recent session, then convert the target power back into a pace for a calm day if the runner has no meter.

## How this applies to a runner or a coach

Start the first session at the calculated target or 2 to 3 per cent below it. If the last rep is completed at even power and feels hard but controlled, the model fits; raise the target next time. If the last rep cannot be held, CP or W′ is set too high, or the recovery model does not suit the runner. Either way the session data refine the numbers.

## Common mistakes

- Setting the target from the first rep, which leaves nothing for the last.
- Jogging the recoveries too fast, so they restore little.
- Treating the recovery constants, which come from cycling, as exact for running.
- Running intervals before CP and W′ have been tested.

## Bringing it together

A W′ balance turns CP and W′ into an even target for every repetition. Alex's 6 × 2 minutes comes out at 295 W, about 110 per cent of CP, and the same calculation shows the effect of recoveries, rep length and reserve. Chapter 5 asks how far to trust any of these numbers.

---

*Source: KEVOS notes on the W′ balance, after Skiba and colleagues (2012). This chapter is general information, not medical or coaching advice.*
