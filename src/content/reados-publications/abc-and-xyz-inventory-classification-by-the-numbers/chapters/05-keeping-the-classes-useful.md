---
book: abc-and-xyz-inventory-classification-by-the-numbers
chapterSlug: keeping-the-classes-useful
order: 5
title: "Keeping the classes useful"
description: "Review classes on a schedule, add criticality for spares and safety items, link classes to cycle counting, and avoid the traps that make classifications stale."
draft: false
---

A classification is a snapshot. Prices change, customers come and go, and an item's demand can move from steady to erratic in a year. Classes that are never reviewed slowly send attention to the wrong items.

This is an illustration, continuing the fictional distributor.

## Review on a schedule

Marco recalculates the classes every six months from the previous twelve months' data, and immediately for any item whose cost or demand changes markedly, such as a new contract. Changes of class are listed for the planners, because each one changes a policy: an item moving from B to A needs a tighter reorder rule and a named planner.

## What value and variability leave out

```figure
type: checklist
title: Questions ABC and XYZ do not answer
caption: The open items are reasons to override a class. Record the reason with the override.
- x How much money does the item tie up? | ABC
- x How predictable is its demand? | XYZ
- ? Would a stock-out stop a customer's plant or a safety system? | criticality
- ? How long is the replenishment lead time? | long-lead items need more cover
- ? Does it expire, degrade or become obsolete? | shelf life and engineering changes
- ? Is the supplier reliable? | supply risk
```

A coupling insert worth A$1.60 is a C item, but if a customer's dewatering pump stops without it, the cost of a stock-out is far higher than its value suggests. Many businesses add a criticality code, such as vital, essential and desirable, and let it override the ABC class for stocking decisions. Long-lead items, items with a shelf life and items at risk of obsolescence need their own rules, whatever their class.

## Classes and cycle counting

ABC classes are widely used to set how often items are counted. A common pattern is to count A items monthly or quarterly, B items twice a year and C items once a year, so that counting effort follows the money. A count programme based on classes is described in *Inventory Accuracy and Cycle Counting*.

## Classes in an ERP system

Most ERP systems store an ABC code on the item master and can calculate it from usage value. Few calculate XYZ. Store both, with the date and the limits used, so that reports and policies can use them and so that the next review is comparable. Use the class to set default planning parameters, such as review frequency and safety stock method, and let planners override them with a reason.

## Exercise

Next year the impeller's price rises to A$350 and its usage falls to 250. The other items are unchanged. What is its new class, and what is the new total value?

*Guidance:* its value becomes A$87,500 and the total A$233,500. The seal kit, at A$96,000 (41.1 %), is now first and the impeller second, reaching 78.6 %, so both remain A; the O-ring set, starting at 78.6 %, is now also A. One price change has moved another item between classes, which is why classes are recalculated rather than edited by hand.

## Common mistakes

- Classifying once and never reviewing.
- Ignoring criticality, so a cheap but vital part runs out.
- Overriding classes without recording why, so the next review cannot tell a deliberate exception from an error.

## Bringing it together

ABC tells you where the money is, XYZ how predictable it is, and criticality what a stock-out would cost. Used together and reviewed regularly, they let a small planning team look after a large range of stock.

---

*Source: KEVOS notes on inventory classification. This chapter is general information.*
