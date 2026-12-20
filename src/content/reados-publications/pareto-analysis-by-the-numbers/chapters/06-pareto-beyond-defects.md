---
book: pareto-analysis-by-the-numbers
chapterSlug: pareto-beyond-defects
order: 6
title: "Pareto beyond defects: stock and customers"
description: "Use the same ranking to classify stock into A, B and C by annual usage value, and to rank customers by profit with the whale curve that shows who carries the losses."
draft: false
---

The Pareto idea is not limited to rejects. Wherever a total is made up of many contributors of very different size, ranking them and accumulating their shares shows where attention pays. Harbourline uses it twice more: in its packaging store and on its customer list.

This is an illustration, continuing the fictional Harbourline study.

## ABC classification of stock

Harbourline's store holds film, sleeves, labels, cartons, adhesive, coder ribbons, caps and corner boards. Counting every item every week would waste time; counting none would invite shortages. ABC classification decides how much control each item gets by ranking items on their annual usage value.

```figure
type: formula
title: Annual usage value and the ABC classes
formula: Annual usage value = annual usage × unit cost
caption: Items are sorted by value, largest first. Class A is the smallest leading set that reaches the class A cut-off (often 80 %); class B adds items up to the second cut-off (often 95 %); the rest are class C.
- annual usage | units used or sold in a year
- unit cost | cost to buy or make one unit
```

| Item | Annual usage | Unit cost | Annual value | Cumulative share | Class |
| --- | --- | --- | --- | --- | --- |
| 1. Printed film, reels | 1,200 | A$85 | A$102,000 | 37.96 % | A |
| 2. Shrink sleeves, rolls | 400 | A$210 | A$84,000 | 69.22 % | A |
| 3. Printed labels, thousands | 5,000 | A$6.50 | A$32,500 | 81.32 % | A |
| 5. Shipper cartons, bundles | 2,500 | A$9 | A$22,500 | 89.69 % | B |
| 4. Hot-melt adhesive, bags | 300 | A$48 | A$14,400 | 95.05 % | B |
| 7. Caps, hundreds | 8,000 | A$0.80 | A$6,400 | 97.43 % | C |
| 6. Coder ribbons | 150 | A$30 | A$4,500 | 99.11 % | C |
| 8. Corner boards, bundles | 600 | A$4 | A$2,400 | 100.00 % | C |

The store uses A$268,700 of materials a year. Three of the eight items, 37.5 %, account for 81.3 % of that value; the three class C items for just 4.9 %. The KEVOS® [ABC inventory classification](/tools/abc-inventory-classification/) calculator produces this table and the class of every item.

Harbourline's stores supervisor sets three levels of control. Class A items are reviewed weekly, forecast with care and counted monthly. Class B items are reviewed monthly. Class C items run on a two-bin system: when the first bin empties, a reorder card goes in and the second bin covers the lead time.

One caution overrides the classes. Caps are class C by value, but without caps the line stops. Any item whose shortage would halt production or breach safety gets the tightest control whatever its value. ABC ranks money, not criticality.

## The customer profitability whale curve

The second use is on the customer list. Harbourline's managing director, Anika, knows which customers bring the most revenue. She is less sure which bring the most profit, because some ask for small rush orders, custom packs and frequent changeovers that never appear on the price list.

She asks the accountant to trace the full cost of serving each customer for a year: the product cost plus the activities each one causes, such as order handling, changeovers, deliveries, returns and support. Costs are traced by what drives them, not spread in proportion to revenue, which would make every customer look equally profitable.

| Rank by profit | Customer | Revenue | Cost to serve | Profit | Cumulative profit | Share of total profit |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Customer 1 | A$420,000 | A$330,000 | A$90,000 | A$90,000 | 45.5 % |
| 2 | Customer 2 | A$260,000 | A$196,000 | A$64,000 | A$154,000 | 77.8 % |
| 3 | Customer 3 | A$180,000 | A$141,000 | A$39,000 | A$193,000 | 97.5 % |
| 4 | Customer 4 | A$150,000 | A$124,000 | A$26,000 | A$219,000 | 110.6 % |
| 5 | Customer 5 | A$90,000 | A$78,000 | A$12,000 | A$231,000 | 116.7 % |
| 6 | Customer 6 | A$75,000 | A$71,000 | A$4,000 | A$235,000 | 118.7 % |
| 7 | Customer 7 | A$120,000 | A$129,000 | −A$9,000 | A$226,000 | 114.1 % |
| 8 | Customer 8 | A$60,000 | A$88,000 | −A$28,000 | A$198,000 | 100.0 % |

Total profit is A$198,000. Plotted against the customers in order of profit, the running total climbs to a peak of A$235,000 after six customers, 118.7 % of the total, then falls as the two loss-making customers subtract A$37,000. The shape, a steep rise, a hump above 100 % and a fall, is why management accountants call it the whale curve.

```figure
type: line
title: Harbourline's customer whale curve
x: Number of customers, most profitable first
y: Cumulative profit, % of total
ymin: 0
ymax: 130
legend: Cumulative profit
mark: 6 | Peak
caption: This is an illustration. Six customers produce 118.7 % of total profit; the last two take 18.7 percentage points of it away.
- 0 | 0
- 1 | 45.5
- 2 | 77.8
- 3 | 97.5
- 4 | 110.6
- 5 | 116.7
- 6 | 118.7
- 7 | 114.1
- 8 | 100
```

The KEVOS® [customer profitability whale curve](/tools/customer-profit-whale-curve/) calculator ranks the customers, finds the peak and lists the loss-makers with the revenue they bring: here 13.3 % of revenue earning a loss.

## What to do with the whale curve

The tempting conclusion, drop customers 7 and 8 and earn A$235,000, is usually wrong. Some of the cost traced to them, such as a share of the supervisor's time or the forklift, would not disappear if they left. The peak shows the size of the problem, not the profit after ending the relationships.

The better first response is to change what makes them unprofitable. Customer 7 places frequent small rush orders: a minimum order quantity and a rush surcharge would address that. Customer 8 has bespoke packs needing long changeovers: a changeover charge or a move to standard packaging could turn it profitable. Only if terms cannot be changed does ending the relationship come into the discussion, and then with care for the fixed costs that stay behind.

## The common thread

Defects, stock and customers share one method:

```figure
type: steps
title: The Pareto method in any setting
caption: The same five steps run through every chapter of this book.
- Choose the measure that matters | Rejects, cost, usage value or profit
- Rank the contributors | Largest first, catch-alls last
- * Accumulate and find the few | Cumulative share against a cut-off
- Weigh consequences the numbers miss | Safety, criticality, fixed costs
- Act, then measure again | Prove the change and repeat
```

## Common mistakes

- Classifying stock by value alone and starving a cheap but critical item.
- Ranking customers by revenue and calling it profitability.
- Spreading overheads by revenue, which hides the loss-makers.
- Dropping loss-making customers without checking which costs would really go.

## Questions to ask

- Which items would stop production if they ran out, whatever their class?
- When was the ABC classification last refreshed?
- Has the cost to serve each customer been traced by activity?
- What change in terms would make each loss-making customer profitable?

## Bringing it together

Harbourline started with a vague complaint about rejects. By counting carefully, ranking by the right measure, proving its fix and applying the same idea to stock and customers, it now knows where its effort, its money and its profit really sit. The method is simple. The discipline is in counting the right things and counting again.

---

*Source: KEVOS notes on Pareto analysis, drawing on Silver, Pyke and Thomas (2017) for ABC classification and on Kaplan and Anderson (2007) for customer profitability and the whale curve. This chapter is general information.*
