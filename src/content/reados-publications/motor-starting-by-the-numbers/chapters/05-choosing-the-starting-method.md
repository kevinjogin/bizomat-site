---
book: motor-starting-by-the-numbers
chapterSlug: choosing-the-starting-method
order: 5
title: "Choosing the starting method"
description: "Weigh dip, torque, run-up, switching surges, starting frequency and the network operator's rules to choose a starter, and know what to check before installing it."
draft: false
---

The calculation narrows the choice; it does not make it. A starter must also suit the load's torque through the whole run-up, the number of starts a day, the motor's construction and the network operator's rules.

This is an illustration, continuing the fictional farm.

## Match the starter to the load

```figure
type: decision
title: Which starting method suits the load?
question: How much torque does the load need from standstill?
caption: These are general tendencies, not rules. The motor's speed–torque curve against the load's curve is the real test.
- Little, rising with speed | centrifugal pumps and fans | star-delta, autotransformer or soft starter usually suit
- * Moderate | mixers, compressors starting unloaded | autotransformer, or star-delta if torque at the change-over is enough
- High from standstill | loaded conveyors, crushers, positive-displacement pumps | direct on line on a strong supply, or a variable-speed drive
```

A pump or fan needs little torque at standstill and more as it speeds up. A reduced-voltage start suits it well, as long as the motor's torque stays above the load's torque all the way up. With star-delta, the danger point is just before the change to delta: if the motor has not reached most of its speed in star, the change-over draws a surge close to the direct-on-line current.

## Run-up time and heating

A reduced-voltage start takes longer, and during run-up the motor carries several times its full-load current. Its windings heat quickly, and motors have a limit on locked-rotor time and on the number of starts an hour. A soft starter set to a very low current limit can stretch the run-up until the motor's protection trips. Check the run-up time against the motor's thermal limit, using the speed–torque curves, before settling on a current limit.

## Starting frequency and the network operator

A dip that is acceptable once a day may be unacceptable twenty times an hour, because frequent flicker is more irritating and can disturb sensitive equipment. Network operators set limits by both size and frequency of voltage change. For a large motor on a rural feeder, ask the operator early: they may require a particular starter, a maximum starting current, or an upgrade of the supply at the customer's cost.

## Aisha's recommendation

For the irrigation pump, which starts once or twice a day:

- **Star-delta** meets the 5 % limit with a large torque margin and is the cheapest, but the change-over surge and the sudden torque step can cause water hammer in the pipeline.
- **A soft starter limited to about 2.8 times full-load current** meets the limit with a modest torque margin, ramps the pump smoothly and can also ramp it down to reduce water hammer when stopping.

Aisha recommends the soft starter, set initially at 2.8 times full-load current, with a check of the run-up time on commissioning and the operator's written acceptance of the starting current before the order is placed.

## Exercise

The farm adds a second, identical pump that will start while the first is running. Without recalculating, explain why the second start's dip will be slightly larger than the first.

*Guidance:* the running pump's current already lowers the switchboard voltage, so the second start begins from a lower voltage, and the running pump draws more current when the voltage dips. A study of the second start should include the running load.

## Common mistakes

- Choosing a starter on price alone without checking the load's torque curve.
- Ignoring the star-delta change-over surge on a weak supply.
- Commissioning without measuring the actual dip and run-up time.

## Bringing it together

A motor-starting study predicts the dip and torque for each method. Combined with the load's needs, the number of starts and the operator's rules, it leads to a starter that protects both the supply and the motor.

---

*Source: KEVOS notes on motor starting. This chapter is general information, not electrical design advice.*
