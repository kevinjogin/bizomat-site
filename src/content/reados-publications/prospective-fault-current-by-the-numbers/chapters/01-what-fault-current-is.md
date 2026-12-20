---
book: prospective-fault-current-by-the-numbers
chapterSlug: what-fault-current-is
order: 1
title: "What fault current is"
description: "Understand bolted faults, prospective and actual fault current, and why breaking capacity and switchboard ratings depend on the largest current that can flow."
draft: false
---

A fault is an unintended path for current: a phase conductor touching another phase, the neutral or earth. If the path has almost no resistance, such as a spanner dropped across busbars, it is called a bolted fault, and the current is limited only by the impedance of the supply and the conductors up to the fault.

The **prospective fault current** at a point is the current that would flow if a bolted fault happened there with no protective device acting. It is a property of the supply and the wiring, not of the fault, and it is the number that equipment must be rated for.

## Why it matters

Three ratings depend on it:

- **Breaking capacity.** A circuit breaker or fuse must interrupt the prospective fault current at its point of installation. A device asked to break more than its rating may fail violently.
- **Short-time and peak withstand.** Busbars, cables and switchboard enclosures must survive the heat and electromagnetic forces of the fault until the device clears it.
- **Making capacity.** A breaker closed onto a fault must withstand the first, highest peak of current.

There is a second reason. Protective devices must also see enough fault current to trip quickly at the far end of a circuit. That needs the *minimum* fault current, usually an earth fault at the end of a long cable, which is a different calculation from the one in this book.

## Prospective and actual

The current that actually flows is usually lower than the prospective value: arcs have resistance, and fast fuses and current-limiting breakers cut the current off before it reaches its peak. Ratings are still checked against the prospective value, because it is the worst case the device must handle.

## The shape of a fault current

When a fault starts, the current has two parts: a steady alternating component, whose size is set by the circuit impedance, and a decaying direct-current component, whose size depends on the moment in the voltage cycle the fault begins. The first peak can therefore be much higher than √2 times the steady value. How much higher depends on the ratio of reactance to resistance, X/R. Chapter 4 calculates it.

```figure
type: layers
title: What limits a fault current at the new switchboard
caption: This is an illustration. Each layer adds impedance; the further the fault is from the transformer, the lower the current.
- Supply network | the distribution network's impedance up to the transformer
- Transformer | usually the largest impedance in a low-voltage fault
- Cable | resistance and reactance per metre, divided by the number of parallel cables
- * Fault | a bolted fault adds no impedance
```

## The case

This is an illustration. Daniel's plant will take supply from a new 1,000 kVA, 11 kV to 400 V transformer with an impedance voltage of 5 %. The network operator gives a fault level of 250 MVA at the transformer's 11 kV terminals. Two cables per phase, 50 m long, run to the new main switchboard. The switchboard supplier offers a main circuit breaker rated at 50 kA and outgoing breakers at 25 kA. Daniel's question is whether those ratings are enough.

## Common mistakes

- Taking the transformer's full-load current as a guide to fault current; fault current is twenty times or more higher.
- Assuming a breaker's current rating says anything about its breaking capacity.
- Using typical network data when the network operator can supply the real figure.

## Bringing it together

The fault current at the switchboard is set by three impedances in series. Chapter 2 turns each of them into ohms.

---

*Source: KEVOS notes on fault current. This chapter is general information, not electrical design advice.*
