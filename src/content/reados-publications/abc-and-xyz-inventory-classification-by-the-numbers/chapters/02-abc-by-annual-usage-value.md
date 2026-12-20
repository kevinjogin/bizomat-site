---
book: abc-and-xyz-inventory-classification-by-the-numbers
chapterSlug: abc-by-annual-usage-value
order: 2
title: "ABC by annual usage value"
description: "Calculate annual usage value, rank items, add up cumulative shares and draw the A, B and C boundaries with a stated rule for the items that cross them."
draft: false
---

ABC classification ranks items by annual usage value, the product of annual usage and unit cost, and cuts the ranked list at two cumulative shares of the total.

This is an illustration, continuing the fictional distributor.

## Annual usage value

```figure
type: formula
title: Annual usage value and cumulative share
formula: V_i = annual usage_i × unit cost_i
formula: cumulative share_k = (V_1 + … + V_k) ÷ ΣV × 100 %
caption: Items are ranked from the largest V to the smallest before the cumulative share is added up.
- V_i | annual usage value of item i
- k | rank of the item
```

For Marco's items, the total is A$270,000. Ranked:

| Rank | Item | Annual value | Share | Cumulative | Class |
| --- | --- | --- | --- | --- | --- |
| 1 | F Impeller assembly | A$124,000 | 45.9 % | 45.9 % | A |
| 2 | B Seal kit | A$96,000 | 35.6 % | 81.5 % | A |
| 3 | A O-ring set | A$18,000 | 6.7 % | 88.1 % | B |
| 4 | C Grease cartridge | A$12,000 | 4.4 % | 92.6 % | B |
| 5 | E Shaft sleeve | A$9,000 | 3.3 % | 95.9 % | B |
| 6 | D M12 bolt | A$5,000 | 1.9 % | 97.8 % | C |
| 7 | H Coupling insert | A$4,000 | 1.5 % | 99.3 % | C |
| 8 | G Cable tie pack | A$2,000 | 0.7 % | 100 % | C |

## Where to draw the lines

Marco uses limits of 80 % for class A and 95 % for classes A and B together, which are common choices. The rule for items that straddle a limit must be stated, because it changes the result:

> An item is A if the cumulative share before it is below the A limit, so the item that crosses the limit stays in the higher class. The same rule applies at the B limit.

The impeller and seal kit reach 81.5 %, so both are A. The O-ring set starts at 81.5 %, above 80 %, so it is B. The shaft sleeve starts at 92.6 %, below 95 %, so it is B even though it takes the total to 95.9 %. The KEVOS® [ABC and XYZ inventory classification](/tools/abc-xyz-classification/) calculator uses this rule.

```figure
type: stack
title: Annual usage value by class
unit: A$
caption: This is an illustration. Two of eight items carry 81.5 % of the value.
- Class A, 2 items | 220000
- Class B, 3 items | 39000
- Class C, 3 items | 11000
```

## Typical shapes

In a full item master of thousands of items, A items are often 10 % to 20 % of the items and 70 % to 80 % of the value; C items are often half the items and 5 % to 10 % of the value. Marco's eight-item sample is too small to show this pattern reliably; it is chosen to make the calculation easy to follow. A business with a very flat value distribution, where most items are similar in value, gains less from ABC and should look harder at XYZ and at criticality.

## Other ways to set the boundaries

Some businesses set classes by item count instead of value (the top 20 % of items are A), or by fixed value thresholds (everything above A$50,000 a year is A). These are simpler to explain but drift as the business changes. Cumulative value shares adapt automatically and are the most common choice.

## Common mistakes

- Using selling price instead of cost, which inflates high-margin items.
- Leaving out items with no usage this year; they belong in a separate slow-moving and obsolete review.
- Not stating the boundary rule, so two people classify the same item differently.

## Bringing it together

The impeller assembly and the seal kit are Marco's A items. Chapter 3 asks whether their demand is steady enough to plan.

---

*Source: KEVOS notes on inventory classification. This chapter is general information.*
