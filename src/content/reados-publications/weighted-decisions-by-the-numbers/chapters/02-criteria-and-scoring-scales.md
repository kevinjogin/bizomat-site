---
book: weighted-decisions-by-the-numbers
chapterSlug: criteria-and-scoring-scales
order: 2
title: "Criteria and scoring scales"
description: "Set must-have gates, choose independent criteria, and define scoring scales in advance so that a score of 7 means the same thing for every option."
draft: false
---

A weighted score is only as good as its parts. If the criteria overlap, one consideration is counted twice. If the scales are vague, a 7 for one option and a 7 for another mean different things. Daniel's team spends a morning on criteria and scales before anyone looks at a quote again.

This is an illustration, continuing the fictional laser cutter decision from Chapter 1.

## Gates before weights

Some requirements are not traded off at all. A machine either meets them or it is out. Daniel's team lists them as gates:

- a fully enclosed cutting area with interlocked access, designed to the machine safety requirements the business applies;
- a bed of at least 3,000 by 1,500 millimetres for the sheet sizes the business buys;
- a 400 volt three-phase supply within the capacity of the existing switchboard;
- a supplier able to train operators on site.

All three machines pass. Had one failed, it would have been removed before scoring. Putting a gate in the matrix as a weighted criterion is dangerous: a machine that fails a safety requirement could still win on cost.

## Choosing criteria

Good criteria are few, independent and measurable. Four to seven is usually enough. Daniel's team tests each candidate criterion with three questions.

**Does it matter to the decision?** "Colour of the machine" does not.

**Is it independent of the others?** "Purchase price" and "lifecycle cost" overlap, because lifecycle cost includes the price. The team keeps lifecycle cost only.

**Can it be scored from evidence?** "Supplier reputation" becomes "service support", measured by response time and parts availability, which references can confirm.

The final four are lifecycle cost over seven years, cut quality and capability, service support and delivery time.

## Defining the scales in advance

Each criterion gets a 0 to 10 scale with its anchors written down before any option is scored.

**Lifecycle cost.** The team calculates a seven-year present cost for each machine: price, installation, energy, gas, consumables and service contract, less resale value. They anchor the scale at 10 points for A$300,000 and 0 points for A$850,000, a range covering everything they would consider, and interpolate in a straight line:

```figure
type: formula
title: Linear scale for a cost criterion
formula: Score = 10 × (A$850,000 − cost) ÷ (A$850,000 − A$300,000)
caption: This is an illustration. Lower cost earns a higher score. The anchors are chosen before seeing the quotes and cover every credible option.
- cost | seven-year present cost of the option
```

Machine A at A$410,000 scores 10 × 440 ÷ 550 = 8.0. Machine B at A$520,000 scores 6.0. Machine C at A$455,000 scores 7.2, which the team rounds to 7.

**Delivery time.** 10 points for four weeks or less, 0 points for twenty weeks or more, linear between. A at 9 weeks scores 6.9, rounded to 7; B at 12 weeks scores 5.0; C at 5.5 weeks scores 9.1, rounded to 9.

**Service support.** Described in words, because the evidence is qualitative:

| Score | Description |
| --- | --- |
| 10 | Technician on site within four hours; common parts held in the state |
| 7 | Technician next business day; parts within two days |
| 5 | Technician within three business days; parts from interstate |
| 0 | No local technician; parts from overseas |

Reference calls place A at 5, B at 7 and C at 8.

**Cut quality and capability.** Each supplier cuts the same five parts from the business's own drawings. A panel of two operators and the quality lead scores each set against a checklist of edge finish, dross, dimensional accuracy and cycle time, without knowing which machine made which set. The averages are A 6, B 9 and C 7.

## Why fixed anchors matter

Suppose the team had scored cost relative to the cheapest quote, giving the cheapest machine 10 by definition. Adding a fourth, cheaper quote would then lower every other machine's cost score and could change the ranking between the original three. Fixed anchors chosen in advance make each score depend only on that option's evidence.

Anchors also give weights their meaning. A weight says how much a full swing across the scale matters. If the cost scale ran from A$400,000 to A$450,000, a narrow range, the same weight would put enormous value on small differences in cost. Agree the scales first, then the weights.

## Common mistakes

- Scoring with no written anchors, so that each scorer uses a private scale.
- Letting the scorers know which supplier made which test part when a blind comparison is possible.
- Rounding too early. Keep the interpolated score until the end, or round consistently for all options.
- Mixing "higher is better" and "lower is better" scales without converting them.

## Questions to ask

- Which requirements are gates, and has every option been checked against them?
- Could any two criteria be measuring the same thing?
- Were the scale anchors written down before the options were scored?
- Where did each score come from, and who could check it?

## Bringing it together

The scores in Chapter 1 now rest on written scales and recorded evidence. What remains is the weights. Chapter 3 derives them from pairwise comparisons instead of negotiated percentages.

---

*Source: KEVOS notes on multi-criteria decision making, drawing on Keeney and Raiffa (1993). This chapter is general information.*
