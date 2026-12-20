---
book: voltage-drop-by-the-numbers
chapterSlug: sizing-for-drop-and-length
order: 4
title: "Sizing for drop and length, and checking motor starts"
description: "Rearrange the drop formula to find the longest run and the smallest conductor for a given allowance, choose a standard size and check the drop during a motor start."
draft: false
---

The forward calculation answers "is this cable good enough?" Design usually asks the reverse: what is the smallest cable that will do, or how far can this cable go? Both come from rearranging the same formula.

This is an illustration, continuing the fictional dust extractor installation.

## The longest run

Set the drop equal to the allowance and solve for length:

L_max = allowed volts ÷ (k × I × (R cos φ + X sin φ)).

With the whole 5 per cent (20 V at 400 V), Tom's 6 mm² cable could run √3 × 32 × 0.003023 = 0.1676 V per metre, so 20 ÷ 0.1676 = 119.4 m. With only the 3.5 per cent left after the submain (14 V), the longest run is 83.6 m. His 60 m route is within both.

## The smallest conductor

Solve for the cross-section instead. The resistance part of the drop must fit into what is left after the reactance part:

A_min = ρ_T cos φ ÷ (allowed volts ÷ (k I L) − X sin φ),

where ρ_T is the resistivity at the operating temperature, 0.017241 × 1.2162 = 0.020968 Ω·mm²/m for copper at 75 °C.

For Tom's 60 m run with 3.5 per cent:

- allowed volts ÷ (k I L) = 14 ÷ (√3 × 32 × 60) = 0.004210 Ω/m;
- less X sin φ = 0.0001 × 0.527 = 0.0000527, leaving 0.004157 Ω/m;
- A_min = 0.020968 × 0.85 ÷ 0.004157 = 4.29 mm².

No standard size is 4.29 mm², so the next size up, 6 mm², is the smallest that meets the drop. With the whole 5 per cent available, the minimum would have been 2.99 mm², and 4 mm² would do for drop. The upstream allowance changed the answer by one cable size.

If the reactance term alone exceeds what is allowed, no conductor size can meet the limit, because reactance does not fall much with size. The KEVOS® [voltage drop calculator](/tools/voltage-drop-check/) reports this case as "not reachable" rather than a meaningless area; the remedy is a shorter route, parallel cables or a higher voltage.

```figure
type: steps
title: Choosing a cable size for drop
caption: This is an illustration. Drop is only one of several checks; the chosen size must also pass current rating, protection and fault loop checks.
- Allowance | Subtract the drop used upstream from the installation's limit
- Minimum area | Solve the drop formula for the cross-section at operating temperature
- Standard size | Round up to the next standard conductor size
- Recheck | Recalculate the drop with the standard size
- Other checks | Current rating for the installation method, protection and fault loop
```

## A larger, aluminium example

A submain carries 100 A three-phase over 120 m in 35 mm² aluminium at 90 °C, power factor 0.9 and reactance 0.08 mΩ/m, with a 4 per cent allowance. The calculator gives a drop of 20.1 V, 5.02 per cent: too high. The smallest area for 4 per cent is 44.4 mm², so the next standard size, 50 mm², is needed. At 50 mm² the drop is 14.3 V, 3.57 per cent.

## Motor starting

A motor started direct on line draws a starting current several times its full-load current, at a low power factor, for a few seconds. Suppose Tom's extractor draws six times 32 A, that is 192 A, at a power factor of 0.3 while starting. The calculator gives a drop of 22.8 V, 5.7 per cent, on the final circuit alone, before adding the submain's share.

A short dip of this size may be acceptable for the motor, but it can trip contactors or upset other equipment on the same board. The acceptable starting dip depends on the motor, the driven load and the other equipment, so check it with the motor supplier. A soft starter or a variable speed drive reduces starting current and the dip with it, and is often a better answer than a larger cable.

## Practice

**Problem.** A 230 V single-phase circuit supplies 16 A to a pump 45 m away in 2.5 mm² copper at 75 °C, power factor 0.95 and reactance 0.1 mΩ/m, with a 5 per cent allowance. Does it pass? If not, what size is needed?

**Answer.** R = 8.387 mΩ/m and sin φ = 0.312, so the effective impedance is 8.387 × 0.95 + 0.1 × 0.312 = 7.999 mΩ/m. Drop = 2 × 16 × 45 × 0.007999 = 11.52 V, 5.01 per cent: just over. The minimum area is 2.504 mm², just above the 2.5 mm² proposed, so the next standard size, 4 mm², is needed; it passes with margin. Alternatively, a route of 44.9 m or less would pass with 2.5 mm².

## Common mistakes

- Rounding the minimum area down to the nearest standard size.
- Sizing for the whole 5 per cent when part has been used upstream.
- Forgetting the starting condition for direct-on-line motors.
- Choosing a size for drop and assuming it is therefore large enough for current, or the reverse.

## Bringing it together

For Tom's run, 6 mm² is the smallest copper conductor that meets the drop with 3.5 per cent available, and the motor start needs checking with the supplier. Chapter 5 covers what else the cable must satisfy.

---

*Source: KEVOS notes on cable sizing for voltage drop. This chapter is general information; electrical work must be designed and carried out by a licensed electrician.*
