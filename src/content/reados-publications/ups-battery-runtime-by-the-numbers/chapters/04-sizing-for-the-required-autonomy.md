---
book: ups-battery-runtime-by-the-numbers
chapterSlug: sizing-for-the-required-autonomy
order: 4
title: "Sizing for the required autonomy"
description: "Turn Peukert's law round to find the capacity per string for a required autonomy, choose the number of parallel strings, check the discharge rate and compare options."
draft: false
---

Sizing asks the reverse of Chapters 2 and 3: what capacity must a string have to last a required time with all the allowances applied? Peukert's law can be turned round to answer it.

## Capacity for a required autonomy

Start from the runtime with derating, t = H × (C ÷ (I × H))^k × f, and solve for C.

```figure
type: formula
title: Capacity per string for a required autonomy
formula: C = I × H × (t ÷ (H × f))^(1/k)
formula: strings needed = next whole number above (total current × H ÷ C_unit) × (t ÷ (H × f))^(1/k)
step: C = 56.6 × 20 × (0.5 ÷ (20 × 0.80))^(1/1.2)
step: C = 1,132 × 0.03125^0.833 = 1,132 × 0.0557 = 63.0 Ah
caption: This is an illustration. C_unit is the rated capacity of the string you intend to use. The result is only as good as k and its fitted range.
- C | rated capacity needed in each string, Ah, at the H-hour rate
- I | current in each string, A
- t | required autonomy, h
- f | combined derating factor from Chapter 3
- k | Peukert exponent
```

For Dana's 30 minutes, each string needs 63.0 Ah at the 20-hour rate. The installed 100 Ah string is comfortably larger, which matches the 52.2 minutes found in Chapter 3. The KEVOS® [UPS battery runtime](/tools/ups-battery-runtime/) calculator reports 63.0 Ah needed per string and 1 string needed, and the verdict AUTONOMY MET.

## When the requirement grows

After a storm cut the mains for several hours, the IT manager asked whether the UPS could give 60 minutes. Dana reruns the case for 60 minutes. The calculator now reports AUTONOMY SHORT: the single string still gives 52.2 minutes, and a string would need 112.3 Ah to give an hour.

The gap can be closed with a larger battery, more strings in parallel or less load. Dana compares the first two, keeping 92 % efficiency, 384 V, k = 1.2 and 80 % end of life.

```figure
type: compare
title: Options for 60 minutes at 20 kW, end of life
cols: Runtime | Current per string | Discharge rate | Verdict
rowhead: Option
- One string of 100 Ah, as installed | 52.2 min | 56.6 A | 0.57 C | Short
- One string of 120 Ah | 64.9 min | 56.6 A | 0.47 C | Met, 8 % margin
- * Two strings of 100 Ah | 119.9 min | 28.3 A | 0.28 C | Met, about twice the hour
- Two strings, one out of service | 52.2 min | 56.6 A | 0.57 C | Short of 60, meets 30
caption: This is an illustration from the UPS battery runtime calculator. The 120 Ah string assumes a block of that rating exists in the same range at the 20-hour rate; confirm any choice with the maker's constant-power data.
```

## Why two strings more than double the runtime

Two strings of 100 Ah give 119.9 minutes, 2.3 times the 52.2 minutes of one string. Doubling the strings halves the current in each, and by Peukert's law each string then delivers more of its capacity, so the runtime more than doubles. The same effect appears if the load halves: one string at 10 kW also gives 119.9 minutes, because the current per string is the same 28.3 A.

Two strings also bring the discharge time to about 2 hours, inside the range where the Peukert fit can be trusted. The 120 Ah option sits just inside it at 1.08 hours, with little margin for uncertainty in k.

## Checking the discharge rate

The discharge rate, current divided by rated capacity, is written as a C-rate. At 0.57 C each 100 Ah string is working hard but within the range lead-acid batteries for UPS duty are built for. Above about 1 C, check the maker's maximum discharge current, the voltage drop in the inter-block links and cables, and the temperature rise. The calculator flags any rate above 1 C.

## Parallel strings in practice

More strings bring redundancy: with one isolated, the other still meets the original 30 minutes. They also bring obligations: each string needs its own protection and isolation, the strings must match in type and age to share current, and the charger must recharge twice the capacity in an acceptable time. IEEE Std 1184 discusses recharge time for UPS batteries; check the UPS charger's rating with the supplier. Many makers limit how many strings may be paralleled. The string protection, isolation, cable sizing and installation are for the licensed electrician or qualified designer to determine.

## The decision

Dana recommends the two-string option for the next battery replacement, as it meets the hour with a wide margin, keeps the estimate inside the fitted range and keeps 30 minutes with one string out of service. The hospital's engineering committee accepts it, and in the meantime the existing string must keep its 30 minutes, which is the subject of Chapter 5.

## Common mistakes

- Sizing the string for the required time with no end-of-life or temperature allowance.
- Assuming runtime is simply proportional to the number of strings.
- Mixing old and new strings in parallel.
- Adding strings without checking the charger and the string protection.
- Treating the Peukert estimate as final when the maker's constant-power data say otherwise.

## Exercise

The IT manager proposes a compromise of 45 minutes. What capacity per string is needed at 20 kW, and does the existing single 100 Ah string meet it?

**Answer:** C = 1,132 × (0.75 ÷ 16)^(1/1.2) = 1,132 × 0.0781 = 88.4 Ah, which the calculator confirms. The installed 100 Ah string is larger, and its estimated 52.2 minutes meets 45 minutes with about 16 % margin.

---

*Source: KEVOS notes on UPS battery sizing. This chapter is general information, not an electrical design.*
