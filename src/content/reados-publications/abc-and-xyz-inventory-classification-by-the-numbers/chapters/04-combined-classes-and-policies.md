---
book: abc-and-xyz-inventory-classification-by-the-numbers
chapterSlug: combined-classes-and-policies
order: 4
title: "Combined classes and policies"
description: "Combine ABC and XYZ into nine classes, choose a review method, safety stock approach and ordering rule for each, and see what the policies cost."
draft: false
---

Putting the two classifications together gives a three-by-three matrix. Each cell suggests how closely an item should be watched and how it should be replenished.

This is an illustration, continuing the fictional distributor.

## The matrix

| Value class | X steady | Y variable | Z erratic |
| --- | --- | --- | --- |
| A high value | tight control, frequent review, low safety stock, kanban or scheduled delivery | tight control, frequent review, safety stock from measured variation | closest attention, buy to order or planned strategic stock, review demand with customers |
| B middle value | periodic review, standard reorder point | periodic review, reorder point with safety stock | review the demand pattern, order to demand or more safety stock |
| C low value | simple rules, larger and less frequent orders | two-bin or min–max | stock only on demand or remove from the range |

These are starting points, not rules. Each business adjusts them for lead times, customer promises and criticality.

The KEVOS® [ABC and XYZ inventory classification](/tools/abc-xyz-classification/) calculator assigns each item its combined class and the matching policy. For Marco's items:

| Item | Class | Policy in brief |
| --- | --- | --- |
| F Impeller assembly | AY | frequent review, safety stock from measured variation |
| B Seal kit | AZ | closest attention, plan with customers' shutdown dates |
| A O-ring set | BX | periodic review, standard reorder point |
| C Grease cartridge | BY | periodic review with safety stock |
| E Shaft sleeve | BZ | order to demand or more safety stock |
| D M12 bolt | CX | larger, less frequent orders |
| G Cable tie pack | CY | two-bin |
| H Coupling insert | CZ | stock only on demand, or review whether to range it |

## Why variability drives safety stock

Safety stock protects against demand during the replenishment lead time being higher than expected. A common approximation, for demand that varies randomly around a steady average, is:

```figure
type: formula
title: Safety stock for demand variation
formula: SS = z × s × √L
caption: s is the standard deviation of demand per period, L the lead time in the same periods and z the service factor, 1.645 for a 95 % chance of not running out in a cycle.
- SS | safety stock
- z | service factor
- L | lead time in periods
```

For the O-ring set, with s = 150 a month, a one-month lead time and z = 1.645, SS = 1.645 × 150 × 1 = 247 sets, worth about A$370. For the seal kit, with s = 40.1 a month and a two-month lead time, SS = 1.645 × 40.1 × √2 = 93 kits, worth about A$11,200.

The seal kit's safety stock is thirty times the O-ring set's in value. That is the AZ problem in one number: holding enough stock to cover erratic demand on a valuable item is expensive. The better answer for AZ items is usually not more stock but better information. Marco learns that two mining customers plan their shutdowns six months ahead and agrees to receive their schedules; most of the seal-kit "variability" becomes forecast demand, and the safety stock can fall.

## Review frequency

A items should be reviewed often, weekly or with every transaction, because a small error ties up a lot of money. C items can be reviewed monthly or quarterly with simple rules. A two-bin system for cable ties, where a full second bin is opened when the first empties and triggers a reorder, costs almost nothing to run.

## Common mistakes

- Applying a safety stock formula to Z items as if their demand were random, when it is driven by a few known events.
- Giving A items the same reorder rules as C items because the ERP default is the same.
- Forgetting that a policy for each class needs a person responsible for it.

## Bringing it together

The combined class turns two numbers into a policy. Chapter 5 covers how to keep the classes current and what they leave out.

---

*Source: KEVOS notes on inventory classification. This chapter is general information.*
