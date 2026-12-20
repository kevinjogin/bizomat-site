---
book: prospective-fault-current-by-the-numbers
chapterSlug: choosing-devices-and-limits
order: 5
title: "Choosing devices, and what the calculation leaves out"
description: "Compare fault levels with breaking capacities, understand ultimate and service ratings and cascading, and see why earth faults and motors need further study."
draft: false
---

A fault-level calculation is done to choose equipment. This chapter turns Daniel's numbers into a short equipment check, then lists the effects a preliminary three-phase calculation leaves out.

This is an illustration, continuing the fictional plant.

## The equipment check

| Location | Fault current | Peak | Device offered | Result |
| --- | --- | --- | --- | --- |
| Transformer terminals | 27.97 kA | 64.22 kA | main breaker, 50 kA breaking | rated |
| Main switchboard | 21.94 kA | 43.66 kA | outgoing breakers, 25 kA breaking | rated |

The outgoing breakers have a margin of about 14 %. The switchboard's own rated short-time and peak withstand currents must also exceed the values at its incoming terminals, and the data sheets must confirm the making capacities.

## Ultimate and service breaking capacity

Low-voltage circuit breakers usually state two breaking capacities. The **ultimate** rating (I_cu) is the largest current the breaker can interrupt, after which it may need replacing. The **service** rating (I_cs), often 50 % to 100 % of I_cu, is the current it can interrupt and remain fit for service. For a main breaker that supplies a whole site, many designers choose a device whose service rating covers the prospective fault current, so that a fault does not leave the site waiting for a replacement.

## Cascading

A downstream breaker with a breaking capacity below the fault level can sometimes be used if an upstream current-limiting device always operates with it and the manufacturer has tested the combination. This is called cascading or back-up protection. It is valid only for the combinations in the manufacturer's tables and must be documented; it cannot be assumed from the ratings alone.

## What this calculation does not cover

```figure
type: checklist
title: Beyond a preliminary three-phase calculation
caption: The open items need a detailed study before the design is final.
- x Three-phase bolted fault at the transformer and the board | calculated
- x Peak current from the X/R ratio | calculated
- ? Earth faults | need the earth return path; usually lower, but they set protection sensitivity
- ? Motor contribution | running motors feed the fault for the first cycles
- ? Minimum fault current | sets the tripping time at the far end of each circuit
- ? Future changes | transformer upgrades and network reinforcement raise fault levels
```

- **Earth faults.** A fault from phase to earth depends on the impedance of the earth return path, including the neutral and protective earth conductors. It is often lower than the three-phase fault, which matters for protection sensitivity rather than breaking capacity. In some cases, close to large transformers, it can exceed the three-phase value.
- **Motor contribution.** A running induction motor acts briefly as a generator during a fault, adding current for the first few cycles. For a site with many large motors, this can add several kA at the switchboard.
- **Minimum fault current.** To check that protection trips fast enough, the lowest fault current at the end of each circuit is needed, using cable resistance at operating temperature and the minimum voltage factor.
- **Arc flash.** The energy released in an arcing fault depends on the fault current and the clearing time. It is a separate, specialist assessment.

## Exercise

The plant later adds a third 240 mm² cable per phase to reduce voltage drop. Estimate the new fault level at the switchboard.

*Guidance:* the cable impedance becomes two-thirds of its value: R = 1.257 and X = 1.333 mΩ. The totals are 2.639 and 9.893 mΩ, |Z| = 10.239 mΩ and I″k = 1.05 × 400 ÷ (√3 × 0.010239) = 23.68 kA, still inside 25 kA but with less margin.

## Common mistakes

- Choosing breakers on their current rating and forgetting breaking capacity.
- Assuming a cascading combination without the manufacturer's tables.
- Treating a preliminary calculation as the final design.

## Bringing it together

Daniel's preliminary calculation shows that the offered breakers are rated for the fault, with margins that a future third cable would reduce. The design now goes to a detailed study that adds motor contribution, earth faults and protection grading, with the network operator's confirmed data.

---

*Source: KEVOS notes on fault current. This chapter is general information, not electrical design advice.*
