---
book: off-grid-solar-and-batteries-by-the-numbers
chapterSlug: sun-in-the-worst-month
order: 2
title: "Sun in the worst month"
description: "Turn Bureau of Meteorology solar exposure into peak sun hours, choose the design month and tilt, and build a realistic derating for heat, dirt, wiring, mismatch and the controller."
draft: false
---

A grid-connected array is judged on its yearly yield, because the grid absorbs the surplus of summer and makes up the shortfall of winter. A stand-alone array has no such partner. It must deliver the daily energy budget in the worst month it is expected to cover, so it is sized on that month's sun, not the yearly average.

## Peak sun hours

The sunlight reaching a surface over a day is its solar exposure, or irradiation, in kilowatt-hours per square metre. Peak sun hours express the same quantity as the number of hours at the standard test irradiance of 1,000 W/m² that would deliver it. A day with 3.5 kWh/m² on the panels is 3.5 peak sun hours, however the light was actually spread through the day. Because panels are rated at 1,000 W/m², a 1 kW array in 3.5 peak sun hours collects about 3.5 kWh before losses.

The Bureau of Meteorology publishes daily global solar exposure for Australian sites, as measured values and as gridded estimates, in megajoules per square metre on a horizontal surface. One kilowatt-hour is 3.6 megajoules, so the conversion is simple.

```figure
type: formula
title: Solar exposure to peak sun hours
formula: PSH = H ÷ 3.6
step: PSH = 12.6 ÷ 3.6 = 3.5 hours
caption: This is an illustration. H is daily solar exposure in MJ/m². The result applies to the surface the exposure was measured on; Bureau of Meteorology figures are for a horizontal surface.
- PSH | peak sun hours, hours a day at 1,000 W/m²
- H | daily solar exposure, MJ/m²
- 3.6 | megajoules in one kilowatt-hour
```

## Tilt and the design month

Panels tilted towards the north collect more than a horizontal surface in winter, when the sun is low. Converting horizontal exposure to exposure on a tilted array needs a model of the direct and diffuse parts of the light; design software and solar calculators do it from the same data. For a system whose load is steady all year, a tilt steeper than the site's latitude is commonly used to favour winter at the expense of summer.

The design month is the one with the worst ratio of energy needed to sun available. On the Monaro the station's load is much the same all year, so the design month is midwinter, when the days are short and the sun low. On a site whose load peaks in summer, such as one with air conditioning, the design month may be different, so compare load and sun month by month rather than assuming.

For this illustration, Sam uses 3.5 peak sun hours on the array's tilt in the design month. It is an assumed round figure chosen for the example, not a Bureau of Meteorology value for any site. A real design takes long-term averages for the actual location and tilt, and remembers that an average month includes runs of cloudy days well below it; the battery's days of autonomy in Chapter 4 cover those.

## Derating

A panel rated 440 W delivers that only at 25 °C cell temperature and 1,000 W/m², with no dirt, wiring or conversion losses. Real output is lower, and a stand-alone design should say by how much, item by item. Sam's derating for the design month:

| Loss | Factor | Why |
| --- | --- | --- |
| Cell temperature | 0.95 | modest in winter, larger in summer |
| Dirt, dust and frost | 0.95 | dust from stock yards and roads |
| Power tolerance and ageing | 0.93 | allows for some years of degradation |
| Mismatch between panels | 0.98 | panels in a string never match exactly |
| DC cabling | 0.97 | long runs from the array to the hut |
| Charge controller | 0.96 | conversion loss in the controller |
| Low-sun shading | 0.99 | a shed shades the array early in winter mornings |
| **Product** | **0.758** | rounded down to **0.75** |

These factors are assumptions for the illustration. A real design takes them from the panel and controller data, the cable calculation and the site. The product is what matters, because the sizing calculator used in this book takes one overall derating: 75 % here.

The derating multiplies the panels' rated output. A 1 kW array in 3.5 peak sun hours with 75 % derating delivers 1 × 3.5 × 0.75 = 2.63 kWh a day to the battery.

## Where the numbers can mislead

Summer heat costs a hot array much more than winter: a cell at 65 °C may lose 12 % or more. If the design month were in summer, the temperature factor would need to fall accordingly. Dirt matters more on a stand-alone system than on a grid one, because a few per cent lost in the design month comes straight out of the margin. And panels age: a design that only just works when new will not work in ten years.

## Common mistakes

- Sizing on the yearly average sun instead of the design month.
- Using horizontal exposure for a tilted array, or the reverse, without converting.
- Applying no derating, or a single factor with no basis.
- Assuming the design month is midwinter for a site whose load peaks in summer.

## Exercise

In a cloudy month, the gridded data show an average daily exposure of 9.0 MJ/m² on a horizontal surface. What is that in peak sun hours?

**Answer:** PSH = 9.0 ÷ 3.6 = 2.5 hours a day on a horizontal surface, before converting to the array's tilt.

---

*Source: KEVOS notes on stand-alone solar systems. This chapter is general information, not an electrical design.*
