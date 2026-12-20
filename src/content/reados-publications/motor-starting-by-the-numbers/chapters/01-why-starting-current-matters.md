---
book: motor-starting-by-the-numbers
chapterSlug: why-starting-current-matters
order: 1
title: "Why starting current matters"
description: "Understand locked-rotor current and torque, what a motor start does to the supply voltage, and why the effect depends on the strength of the supply."
draft: false
---

At standstill, an induction motor behaves much like a transformer with its secondary short-circuited: the rotor bars are a closed loop and nothing yet opposes the current. The motor draws its **locked-rotor current**, typically six to eight times its full-load current for a modern cage motor, at a low power factor of about 0.2 to 0.4. As the rotor speeds up, the current falls, and near full speed it drops to the running value.

## What the current does to the voltage

Every supply has impedance: the network, the transformer and the cables. A large current through that impedance lowers the voltage at the switchboard and further still at the motor. This **voltage dip** lasts as long as the run-up, from a fraction of a second for a fan to many seconds for a heavily loaded conveyor.

Its effects depend on its size:

- **A few per cent:** lights flicker; usually acceptable if starts are infrequent.
- **About 10 per cent or more:** contactors and relays may drop out, electronic equipment may reset and variable-speed drives may trip on undervoltage.
- **Large dips at the motor itself:** the motor may not produce enough torque to start, and stalls while drawing locked-rotor current.

Network operators limit voltage fluctuations at the point where a customer connects, because one customer's motor start affects the neighbours. The allowed size depends on how often the motor starts and on the operator's rules.

## Torque falls faster than voltage

A motor's torque is roughly proportional to the square of the voltage across it. A motor whose data sheet promises 220 % of full-load torque at standstill gives only 0.85² × 220 = 159 % if its terminal voltage falls to 85 %. Any starter that lowers the motor's voltage to reduce the current also reduces its torque, and the load must still be started.

```figure
type: steps
title: What happens in a direct-on-line start
caption: The current and the dip are largest at the instant of switching and fall as the motor accelerates.
- Switch on | motor at standstill draws locked-rotor current
- * Voltage dips | supply impedance drops voltage at the board and the motor
- Torque reduced | starting torque falls with the square of motor voltage
- Run-up | current falls as speed rises
- Running | current settles at the load current; voltage recovers
```

## The case

This is an illustration. Aisha's client is replacing a diesel irrigation pump with a 75 kW electric motor. The farm's main switchboard is fed from a pole-mounted transformer at the end of a long rural line, and the network operator gives a fault level of only 5 MVA at the switchboard. The motor is 80 m from the switchboard. The motor data sheet gives an efficiency of 94.5 %, a full-load power factor of 0.86, a locked-rotor current of 7 times full-load current at a power factor of 0.3, and a locked-rotor torque of 220 % of full-load torque. The centrifugal pump needs about 20 % of the motor's full-load torque to break away, with its discharge valve closed. The operator allows a 5 % dip at the switchboard.

## Common mistakes

- Judging a motor start by its full-load current rather than its locked-rotor current.
- Ignoring the low power factor of the starting current, which makes the dip larger than a simple resistance calculation suggests.
- Forgetting that reducing the dip also reduces the starting torque.

## Bringing it together

The farm's supply is weak and the motor is large. Chapter 2 builds a model that predicts the dip.

---

*Source: KEVOS notes on motor starting. This chapter is general information, not electrical design advice.*
