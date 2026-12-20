// KEVOS® batch 108
window.WORKOS_GUIDES = Object.assign(window.WORKOS_GUIDES || {}, {
  "pareto-analysis": {
    "purpose": "Pareto table for up to eight categories of defects, delays, complaints or costs: sorted largest first with Other kept last, the share and cumulative share of each, the vital few that reach your cut-off and a warning when the problem is spread out rather than concentrated.",
    "uses": [
      "Choose the first improvement target from a defect or downtime log.",
      "Show a team where most of a problem sits before a problem-solving session.",
      "Check whether a category list needs regrouping before it is useful."
    ],
    "users": [
      "Quality engineers and technicians",
      "Production and operations supervisors",
      "Continuous improvement and Lean Six Sigma practitioners",
      "Small-business owners reviewing complaints or returns"
    ],
    "inputs": {
      "n": "Your check sheet, defect log or report: one row per category, in any order.",
      "cut": "Your team’s choice; 80 % is conventional, 70 % or 90 % are common alternatives.",
      "other": "Your category list: choose yes when the last row gathers the rare categories together.",
      "c1": "The tally for category 1 from the same period and the same unit as every other category.",
      "c2": "The tally for category 2 from the same period and the same unit as every other category.",
      "c3": "The tally for category 3 from the same period and the same unit as every other category.",
      "c4": "The tally for category 4 from the same period and the same unit as every other category.",
      "c5": "The tally for category 5 from the same period and the same unit as every other category.",
      "c6": "The tally for category 6 from the same period and the same unit as every other category.",
      "c7": "The tally for category 7 from the same period and the same unit as every other category.",
      "c8": "The tally for category 8 from the same period and the same unit as every other category."
    },
    "outputs": [
      "Total",
      "Largest category",
      "Vital few",
      "Share of categories in the vital few",
      "Share carried by the leading 20 % of categories",
      "Pareto order"
    ],
    "method": [
      "Sort the categories from largest to smallest; a category marked Other stays last whatever its size.",
      "Share = category ÷ total × 100. Cumulative share = running total ÷ total × 100.",
      "The vital few are the smallest number of leading categories whose cumulative share reaches the cut-off.",
      "The share carried by the leading 20 % of categories is read off the cumulative curve by straight-line interpolation between categories.",
      "Example. Counts 148, 96, 41, 27, 18, 11, 6 and Other 9 total 356. The first three reach 285, 80.06 %, so 3 of 8 categories form the vital few."
    ],
    "interpret": [
      "A vital few of half the categories or fewer gives a clear target. A flat Pareto, where most categories are needed, says the grouping is wrong, not that there is no problem.",
      "The 80/20 split is a pattern seen often, not a law: 70/30 or 90/10 is just as normal.",
      "Rank by cost or severity as well as by count before committing resources (cost-weighted Pareto)."
    ],
    "limitations": [
      "Counts must come from one period and one unit, with categories that do not overlap.",
      "A Pareto shows where a problem is largest, not why it happens: follow it with cause analysis."
    ],
    "refs": [
      "Juran, J. M. and De Feo, J. A., Juran’s Quality Handbook, 7th ed., McGraw-Hill, 2016 (the vital few and useful many; cited for method).",
      "Ishikawa, K., Guide to Quality Control, Asian Productivity Organization, 1982 (Pareto diagram construction; cited for method).",
      "KEVOS® original worked examples."
    ]
  },
  "cost-weighted-pareto": {
    "purpose": "For up to six categories, each with a count and an average cost per occurrence: the Pareto order by count and by cost side by side, the vital few in each, the cost they carry, the largest change in rank and a warning when cost changes the priority.",
    "uses": [
      "Check that the most frequent defect is really the most expensive before choosing a project.",
      "Build a business case for an improvement from the cost of the vital few."
    ],
    "users": [
      "Quality and continuous improvement engineers",
      "Operations and finance managers",
      "Small-business owners deciding where to spend improvement time"
    ],
    "inputs": {
      "n": "Your defect or failure log: one row per category.",
      "cut": "Your team’s choice; 80 % is conventional.",
      "k1": "The tally for category 1 from the defect log or check sheet for the period.",
      "u1": "Your costing of one occurrence of category 1, agreed with finance and on the same basis as the others.",
      "k2": "The tally for category 2 from the defect log or check sheet for the period.",
      "u2": "Your costing of one occurrence of category 2, agreed with finance and on the same basis as the others.",
      "k3": "The tally for category 3 from the defect log or check sheet for the period.",
      "u3": "Your costing of one occurrence of category 3, agreed with finance and on the same basis as the others.",
      "k4": "The tally for category 4 from the defect log or check sheet for the period.",
      "u4": "Your costing of one occurrence of category 4, agreed with finance and on the same basis as the others.",
      "k5": "The tally for category 5 from the defect log or check sheet for the period.",
      "u5": "Your costing of one occurrence of category 5, agreed with finance and on the same basis as the others.",
      "k6": "The tally for category 6 from the defect log or check sheet for the period.",
      "u6": "Your costing of one occurrence of category 6, agreed with finance and on the same basis as the others."
    },
    "outputs": [
      "Total cost of the period",
      "Largest by count",
      "Largest by cost",
      "Vital few by count",
      "Vital few by cost",
      "Largest change in rank"
    ],
    "method": [
      "Cost of each category = occurrences × cost per occurrence.",
      "Rank once by occurrences and once by cost, largest first, and find the vital few in each ranking as the smallest leading set that reaches the cut-off.",
      "Compare the two rankings: the largest category, the members of the vital few and each category’s change in rank.",
      "Example. Category 1 happens 148 times at A$4 (A$592); category 5 happens 18 times at A$220 (A$3,960). By count category 1 leads; by cost category 5 leads and category 1 falls to fourth."
    ],
    "interpret": [
      "When the two rankings disagree, cost usually decides where improvement pays back. Where safety or customer harm is involved, severity comes before both.",
      "A large change in rank is a sign that frequency alone would send effort to the wrong place."
    ],
    "limitations": [
      "Average costs hide spread: a rare category may have occasional very large costs.",
      "Costs must be on one basis (marginal or full) for every category."
    ],
    "refs": [
      "Juran, J. M. and De Feo, J. A., Juran’s Quality Handbook, 7th ed., McGraw-Hill, 2016 (cost of poor quality; cited for method).",
      "KEVOS® original worked examples."
    ]
  },
  "pareto-before-after": {
    "purpose": "Compares two Pareto counts of up to six categories over different production volumes: rates per 1,000 units before and after, the change in each category, a two-sided test of the overall change, of the targeted category and of all the others together, and a warning when the problem has moved.",
    "uses": [
      "Show whether an improvement project changed the defect rate or whether the difference could be chance.",
      "Check that fixing one category did not push defects into another."
    ],
    "users": [
      "Quality and continuous improvement engineers",
      "Lean Six Sigma belts closing a project",
      "Production managers reviewing results"
    ],
    "inputs": {
      "n1": "Production records for the period before the change, matching the defect log’s dates.",
      "n2": "Production records for the period after the change, matching the defect log’s dates.",
      "level": "Your team’s or customer’s rule for evidence; 95 % is the common default.",
      "target": "The improvement project’s charter or action record.",
      "n": "Your defect log: the same category list in both periods.",
      "b1": "The defect log or check sheet for the earlier period, category 1.",
      "a1": "The defect log or check sheet for the later period, category 1, counted the same way.",
      "b2": "The defect log or check sheet for the earlier period, category 2.",
      "a2": "The defect log or check sheet for the later period, category 2, counted the same way.",
      "b3": "The defect log or check sheet for the earlier period, category 3.",
      "a3": "The defect log or check sheet for the later period, category 3, counted the same way.",
      "b4": "The defect log or check sheet for the earlier period, category 4.",
      "a4": "The defect log or check sheet for the later period, category 4, counted the same way.",
      "b5": "The defect log or check sheet for the earlier period, category 5.",
      "a5": "The defect log or check sheet for the later period, category 5, counted the same way.",
      "b6": "The defect log or check sheet for the earlier period, category 6.",
      "a6": "The defect log or check sheet for the later period, category 6, counted the same way."
    },
    "outputs": [
      "Rate before",
      "Rate after",
      "Change in the overall rate",
      "Overall change test",
      "Targeted category",
      "All other categories together"
    ],
    "method": [
      "Rate per 1,000 units = count ÷ units × 1,000 for each period; change = (rate after − rate before) ÷ rate before.",
      "If the rates are equal, the count after, given the total of both periods C, is binomial with p = units after ÷ (units before + units after).",
      "z = (count after − C × p) ÷ √(C × p × (1 − p)); two-sided p-value = erfc(|z| ÷ √2). A change is confirmed when |z| exceeds the value for the chosen confidence.",
      "The same test is applied to the targeted category and to all other categories added together.",
      "Example. 341 defects in 52,000 units, then 238 in 48,000: 6.558 then 4.958 per 1,000 (−24.4 %). C = 579, p = 0.48, z = (238 − 277.92) ÷ 12.02 = −3.32, so the fall is confirmed at 95 %."
    ],
    "interpret": [
      "A confirmed fall with no rise elsewhere is the result an improvement should show. A fall in the target with a rise in the others means the problem moved.",
      "No confirmed change does not prove the change failed: it may need a longer period to show."
    ],
    "limitations": [
      "Treats defects as independent events at a steady rate within each period; a trend or a special cause inside a period breaks this.",
      "Uses the normal approximation; with fewer than about 20 events in a test use an exact binomial test.",
      "Check the periods on a control chart; the test does not replace one."
    ],
    "refs": [
      "Montgomery, D. C., Introduction to Statistical Quality Control, 8th ed., Wiley, 2019 (rates of defects and their comparison; cited for method).",
      "Przyborowski, J. and Wilenski, H., Homogeneity of results in testing samples from Poisson series, Biometrika 31, 1940 (the conditional test of two Poisson counts).",
      "KEVOS® original worked examples."
    ]
  },
  "abc-inventory-classification": {
    "purpose": "For up to eight stock items: annual usage value from usage and unit cost, items in Pareto order with their cumulative share, classes A, B and C at your two cut-offs, the number of items and share of value in each class, and a warning when value is not concentrated.",
    "uses": [
      "Decide which items deserve frequent counting, tight reorder points and supplier attention.",
      "Explain to a team why a few items get most of the control effort."
    ],
    "users": [
      "Inventory controllers and purchasing officers",
      "Warehouse and operations managers",
      "Small-business owners managing stock"
    ],
    "inputs": {
      "n": "Your stock list or item master: one row per stocked item.",
      "aCut": "Your inventory policy; 70 % to 80 % is typical.",
      "bCut": "Your inventory policy; 90 % to 95 % is typical.",
      "q1": "Issues or sales history for item 1 over the last twelve months, or the forecast for the next twelve.",
      "p1": "The standard or average purchase cost of item 1 from the item master or recent invoices.",
      "q2": "Issues or sales history for item 2 over the last twelve months, or the forecast for the next twelve.",
      "p2": "The standard or average purchase cost of item 2 from the item master or recent invoices.",
      "q3": "Issues or sales history for item 3 over the last twelve months, or the forecast for the next twelve.",
      "p3": "The standard or average purchase cost of item 3 from the item master or recent invoices.",
      "q4": "Issues or sales history for item 4 over the last twelve months, or the forecast for the next twelve.",
      "p4": "The standard or average purchase cost of item 4 from the item master or recent invoices.",
      "q5": "Issues or sales history for item 5 over the last twelve months, or the forecast for the next twelve.",
      "p5": "The standard or average purchase cost of item 5 from the item master or recent invoices.",
      "q6": "Issues or sales history for item 6 over the last twelve months, or the forecast for the next twelve.",
      "p6": "The standard or average purchase cost of item 6 from the item master or recent invoices.",
      "q7": "Issues or sales history for item 7 over the last twelve months, or the forecast for the next twelve.",
      "p7": "The standard or average purchase cost of item 7 from the item master or recent invoices.",
      "q8": "Issues or sales history for item 8 over the last twelve months, or the forecast for the next twelve.",
      "p8": "The standard or average purchase cost of item 8 from the item master or recent invoices."
    },
    "outputs": [
      "Total annual usage value",
      "Class A",
      "Class B",
      "Class C",
      "Share of items in class A"
    ],
    "method": [
      "Annual usage value = annual usage × unit cost for each item.",
      "Sort the items by value, largest first, and accumulate their share of the total.",
      "Class A is the smallest leading set that reaches the class A cut-off; class B adds items until the class B cut-off is reached; the rest are class C.",
      "Example. Eight items worth A$268,700 a year: items 1, 2 and 3 reach 81.32 % (class A), items 5 and 4 take the total to 95.05 % (class B), and items 7, 6 and 8 hold the last 4.95 % (class C)."
    ],
    "interpret": [
      "Class A items repay close control: frequent review, accurate forecasts and safety stock set with care. Class C items need simple, cheap rules.",
      "A class A that needs more than half the items says value is spread out; ABC then gives little focus."
    ],
    "limitations": [
      "Ranks by money only: a cheap item that stops the line is still critical. Add a criticality flag where it matters.",
      "Usage and costs change: reclassify at least once a year."
    ],
    "refs": [
      "Silver, E. A., Pyke, D. F. and Thomas, D. J., Inventory and Production Management in Supply Chains, 4th ed., CRC Press, 2017 (ABC classification; cited for method).",
      "KEVOS® original worked examples."
    ]
  },
  "customer-profit-whale-curve": {
    "purpose": "For up to eight customers with revenue and full cost to serve: profit and margin of each, customers ranked by profit with cumulative profit, the peak of the whale curve and its share of total profit, the loss-making customers, the profit they cost and the revenue they bring.",
    "uses": [
      "Find the customers whose terms, order pattern or service level turn sales into losses.",
      "Show the board how concentrated profit is before a pricing or account review."
    ],
    "users": [
      "Business owners and general managers",
      "Sales and account managers",
      "Management accountants and business analysts"
    ],
    "inputs": {
      "n": "Your sales ledger: the customers, or customer groups, to be compared.",
      "r1": "The sales ledger or invoicing report for customer 1, net of rebates and credit notes.",
      "s1": "Cost of goods for customer 1’s sales plus activity costs traced by driver (orders, deliveries, support hours).",
      "r2": "The sales ledger or invoicing report for customer 2, net of rebates and credit notes.",
      "s2": "Cost of goods for customer 2’s sales plus activity costs traced by driver (orders, deliveries, support hours).",
      "r3": "The sales ledger or invoicing report for customer 3, net of rebates and credit notes.",
      "s3": "Cost of goods for customer 3’s sales plus activity costs traced by driver (orders, deliveries, support hours).",
      "r4": "The sales ledger or invoicing report for customer 4, net of rebates and credit notes.",
      "s4": "Cost of goods for customer 4’s sales plus activity costs traced by driver (orders, deliveries, support hours).",
      "r5": "The sales ledger or invoicing report for customer 5, net of rebates and credit notes.",
      "s5": "Cost of goods for customer 5’s sales plus activity costs traced by driver (orders, deliveries, support hours).",
      "r6": "The sales ledger or invoicing report for customer 6, net of rebates and credit notes.",
      "s6": "Cost of goods for customer 6’s sales plus activity costs traced by driver (orders, deliveries, support hours).",
      "r7": "The sales ledger or invoicing report for customer 7, net of rebates and credit notes.",
      "s7": "Cost of goods for customer 7’s sales plus activity costs traced by driver (orders, deliveries, support hours).",
      "r8": "The sales ledger or invoicing report for customer 8, net of rebates and credit notes.",
      "s8": "Cost of goods for customer 8’s sales plus activity costs traced by driver (orders, deliveries, support hours)."
    },
    "outputs": [
      "Total profit",
      "Peak of the whale curve",
      "Loss-making customers",
      "Profit from the two most profitable customers",
      "Total revenue"
    ],
    "method": [
      "Profit of each customer = revenue − cost to serve; margin = profit ÷ revenue.",
      "Rank customers by profit, largest first, and accumulate profit. Plotted against the customers in order, the running total rises, peaks and falls: the whale curve.",
      "The peak is the highest running total; its share of total profit shows how much the loss-making customers take away.",
      "Example. Profits of A$90,000, 64,000, 39,000, 26,000, 12,000, 4,000, −9,000 and −28,000 total A$198,000. The running total peaks at A$235,000 after six customers, 118.7 % of total profit."
    ],
    "interpret": [
      "A peak well above 100 % means the profitable customers carry losses elsewhere. The first response is to change prices, order sizes or service, not to drop the customer.",
      "Revenue rank and profit rank often differ: a large customer can be among the loss-makers."
    ],
    "limitations": [
      "Only as good as the cost tracing: overheads spread in proportion to revenue hide the loss-makers.",
      "One year’s figures; a customer in a launch or recovery year can look worse than its future.",
      "Fixed costs freed by losing a customer may not disappear, so the peak is not the profit after dropping the loss-makers."
    ],
    "refs": [
      "Kaplan, R. S. and Anderson, S. R., Time-Driven Activity-Based Costing, Harvard Business School Press, 2007 (customer profitability and the whale curve; cited for method).",
      "KEVOS® original worked examples."
    ]
  }
});
