---
book: off-grid-solar-and-batteries-by-the-numbers
chapterSlug: sizing-the-array
order: 3
title: "Sizing the array"
description: "Find the array power in kilowatts peak for the design month, round up to whole panels, work out the margin and decide how much more to install for bad months and growth."
draft: false
---

With the daily energy the array must deliver from Chapter 1 and the design month's sun and derating from Chapter 2, the array size follows from one division. The judgement comes afterwards, in deciding how much margin to add.

## Array power for the design month

```figure
type: formula
title: Array size for the design month
formula: P_array = E_array ÷ (PSH × D)
step: P_array = 6.79 ÷ (3.5 × 0.75) = 6.79 ÷ 2.625 = 2.587 kWp
step: panels = 2,587 W ÷ 440 W = 5.88, rounded up to 6 panels = 2.64 kWp
caption: This is an illustration. kWp is kilowatts peak, the array's rated output at standard test conditions. Always round the panel count up.
- P_array | array power needed, kWp
- E_array | energy the array must deliver a day, kWh, from Chapter 1
- PSH | peak sun hours in the design month on the array's tilt
- D | overall derating as a decimal
```

Six 440 W panels make 2.64 kWp, which in the design month yields 2.64 × 3.5 × 0.75 = 6.93 kWh a day against the 6.79 kWh needed. The margin is 6.93 ÷ 6.79 − 1 = 2.0 %. The KEVOS® [off-grid solar sizing](/tools/off-grid-solar-sizing/) calculator gives 2.587 kWp, 6 panels, 6.93 kWh and +2.0 %, and warns that a margin under 10 % leaves little room for a poor month or load growth.

## Why 2 % is not enough

The design month is an average. Within it there will be weeks well below 3.5 peak sun hours, and the derating in Chapter 2 was itself an estimate. A 2 % margin means that any of these, or a small new load, makes the battery's state of charge drift downwards through the month. The battery can cover a run of bad days, but only if good days refill it; with almost no surplus, a battery drawn down in a cloudy week may never recover before the next one.

Panels are inexpensive compared with the cost of a flat battery on a remote site, and their number changes the margin in steps.

```figure
type: bars
title: Design-month margin by number of 440 W panels
unit: %
caption: This is an illustration. Margin = yield ÷ 6.79 kWh − 1, with 3.5 peak sun hours and 75 % derating. Six panels is the minimum; Sam recommends eight.
- 6 panels, 2.64 kWp | 2.0
- 7 panels, 3.08 kWp | 19.1
- * 8 panels, 3.52 kWp | 36.0
```

## Sam's choice

Sam recommends eight panels for three reasons. First, the margin of 36 % covers poorer-than-average weeks and the uncertainty in the derating. Second, the second radio repeater Jess is considering would raise the load to 7.5 kWh a day; the calculator shows that needs 3.234 kWp, or 8 panels, and with eight installed the margin would still be 8.8 %. Third, eight panels divide evenly into two strings of four, which suits the charge controller's input, whereas seven would not divide into equal strings.

## Strings and the controller

Panels are connected in series strings to raise the voltage, and strings in parallel to raise the current. The arrangement must keep the string voltage inside the charge controller's operating window in all conditions. The highest voltage comes on the coldest bright morning, when cell temperature is lowest and open-circuit voltage highest, and the Monaro has hard frosts. The installer checks the string's open-circuit voltage at the lowest expected temperature against the controller's maximum input voltage, using the panel's temperature coefficient, and checks the lowest operating voltage on a hot afternoon against the controller's minimum. Array wiring, protection, isolation and earthing are designed and installed to AS/NZS 5033 and AS/NZS 3000 by the licensed electrician and accredited installer; that, and safe work on the roof or frame, is the installer's responsibility.

The Library's [Rooftop Solar for Factories by the Numbers](/reados/publications/rooftop-solar-for-factories-by-the-numbers/) works through string voltage against temperature in more depth, for a grid-connected array.

## Orientation and shading

Each derating factor assumes the array faces roughly north at the chosen tilt and is clear of shade in the design month. On a winter day the sun is low, and a shed, tree or water tank that is harmless in summer may shade the array for hours. Sam walks the site with a sun path chart for midwinter before fixing the array's position, and sets it far enough from the shed that winter shading stays within the 0.99 allowed for it.

## Common mistakes

- Rounding the panel count down "because it is close".
- Treating the design month's average as the worst it will be.
- Choosing a panel count that does not divide into equal strings for the controller.
- Checking string voltage at 25 °C instead of the coldest morning.
- Fixing the array's position from a summer site visit.

## Exercise

If the design-month sun were only 3.2 peak sun hours, with the same load and derating, how many 440 W panels would the minimum array need, and what would its margin be?

**Answer:** P = 6.79 ÷ (3.2 × 0.75) = 2.830 kWp, so 2,830 ÷ 440 = 6.43 rounds up to 7 panels, 3.08 kWp. The yield is 3.08 × 3.2 × 0.75 = 7.39 kWh, a margin of 8.8 %, which the calculator confirms and still flags as under 10 %.

---

*Source: KEVOS notes on stand-alone solar systems. This chapter is general information, not an electrical design.*
