// KEVOS® batch 108: Pareto analysis, cost-weighted Pareto, before and after, ABC inventory and customer profitability tools
window.GOCORE_TOOLS = (window.GOCORE_TOOLS || []).concat([
  {
    "id": "pareto-analysis",
    "name": "Pareto Analysis (Ranked Categories, Cumulative Percentage and the Vital Few)",
    "category": "Quality",
    "question": "Which few categories account for most of the problem, and is the problem concentrated enough to pick a clear target?",
    "description": "Pareto table for up to eight categories of defects, delays, complaints or costs: sorted largest first with Other kept last, share and cumulative share of each, the vital few that reach your cut-off, the share carried by the leading 20 % of categories and a warning when the problem is spread out.",
    "keywords": [
      "MAKEOS",
      "Pareto",
      "Pareto chart",
      "80/20",
      "vital few",
      "cumulative percentage",
      "defect analysis",
      "quality tools",
      "check sheet"
    ],
    "fields": [
      {
        "key": "n",
        "label": "Categories in the analysis",
        "type": "number",
        "unit": "categories",
        "default": 8,
        "min": 2,
        "max": 8,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "cut",
        "label": "Cumulative share that defines the vital few",
        "type": "number",
        "unit": "%",
        "default": 80,
        "min": 50,
        "max": 99,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "other",
        "label": "Last category is Other",
        "type": "select",
        "options": [
          [
            "yes",
            "Yes: keep it last"
          ],
          [
            "no",
            "No: rank it with the rest"
          ]
        ],
        "default": "yes"
      },
      {
        "key": "h1",
        "label": "Category 1",
        "type": "heading"
      },
      {
        "key": "c1",
        "label": "Count or amount",
        "type": "number",
        "unit": "count",
        "default": 148,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h2",
        "label": "Category 2",
        "type": "heading"
      },
      {
        "key": "c2",
        "label": "Count or amount",
        "type": "number",
        "unit": "count",
        "default": 96,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h3",
        "label": "Category 3",
        "type": "heading"
      },
      {
        "key": "c3",
        "label": "Count or amount",
        "type": "number",
        "unit": "count",
        "default": 41,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h4",
        "label": "Category 4",
        "type": "heading"
      },
      {
        "key": "c4",
        "label": "Count or amount",
        "type": "number",
        "unit": "count",
        "default": 27,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h5",
        "label": "Category 5",
        "type": "heading"
      },
      {
        "key": "c5",
        "label": "Count or amount",
        "type": "number",
        "unit": "count",
        "default": 18,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h6",
        "label": "Category 6",
        "type": "heading"
      },
      {
        "key": "c6",
        "label": "Count or amount",
        "type": "number",
        "unit": "count",
        "default": 11,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h7",
        "label": "Category 7",
        "type": "heading"
      },
      {
        "key": "c7",
        "label": "Count or amount",
        "type": "number",
        "unit": "count",
        "default": 6,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h8",
        "label": "Category 8",
        "type": "heading"
      },
      {
        "key": "c8",
        "label": "Count or amount",
        "type": "number",
        "unit": "count",
        "default": 9,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "cost-weighted-pareto",
    "name": "Cost-Weighted Pareto (Ranking by Frequency and by Cost, Vital Few and Rank Changes)",
    "category": "Quality",
    "question": "Do the categories that happen most often also cost the most, or does weighting by cost change which problems to fix first?",
    "description": "For up to six categories, each with a count and an average cost per occurrence: the Pareto order by count and by cost side by side, the vital few in each, the cost they carry, the largest change in rank and a warning when cost changes the priority.",
    "keywords": [
      "MAKEOS",
      "Pareto",
      "weighted Pareto",
      "cost of poor quality",
      "defect cost",
      "priority",
      "vital few",
      "80/20"
    ],
    "fields": [
      {
        "key": "n",
        "label": "Categories compared",
        "type": "number",
        "unit": "categories",
        "default": 6,
        "min": 2,
        "max": 6,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "cut",
        "label": "Cumulative share that defines the vital few",
        "type": "number",
        "unit": "%",
        "default": 80,
        "min": 50,
        "max": 99,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "h1",
        "label": "Category 1",
        "type": "heading"
      },
      {
        "key": "k1",
        "label": "Occurrences",
        "type": "number",
        "unit": "count",
        "default": 148,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "u1",
        "label": "Cost per occurrence",
        "type": "number",
        "unit": "AUD",
        "default": 4,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h2",
        "label": "Category 2",
        "type": "heading"
      },
      {
        "key": "k2",
        "label": "Occurrences",
        "type": "number",
        "unit": "count",
        "default": 96,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "u2",
        "label": "Cost per occurrence",
        "type": "number",
        "unit": "AUD",
        "default": 35,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h3",
        "label": "Category 3",
        "type": "heading"
      },
      {
        "key": "k3",
        "label": "Occurrences",
        "type": "number",
        "unit": "count",
        "default": 41,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "u3",
        "label": "Cost per occurrence",
        "type": "number",
        "unit": "AUD",
        "default": 12,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h4",
        "label": "Category 4",
        "type": "heading"
      },
      {
        "key": "k4",
        "label": "Occurrences",
        "type": "number",
        "unit": "count",
        "default": 27,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "u4",
        "label": "Cost per occurrence",
        "type": "number",
        "unit": "AUD",
        "default": 60,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h5",
        "label": "Category 5",
        "type": "heading"
      },
      {
        "key": "k5",
        "label": "Occurrences",
        "type": "number",
        "unit": "count",
        "default": 18,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "u5",
        "label": "Cost per occurrence",
        "type": "number",
        "unit": "AUD",
        "default": 220,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h6",
        "label": "Category 6",
        "type": "heading"
      },
      {
        "key": "k6",
        "label": "Occurrences",
        "type": "number",
        "unit": "count",
        "default": 11,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "u6",
        "label": "Cost per occurrence",
        "type": "number",
        "unit": "AUD",
        "default": 25,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "pareto-before-after",
    "name": "Pareto Before and After (Rates per Unit, Change by Category, Test of the Overall Change)",
    "category": "Quality",
    "question": "Did the improvement really lower the defect rate, did the targeted category fall, and did the problem move to other categories?",
    "description": "Compares two Pareto counts of up to six categories over different production volumes: rates per 1,000 units before and after, the change in each category, a two-sided test of the overall change, of the targeted category and of all the others together, and a warning when the problem has moved.",
    "keywords": [
      "MAKEOS",
      "Pareto",
      "before and after",
      "improvement verification",
      "defect rate",
      "Poisson rate test",
      "significance",
      "control phase"
    ],
    "fields": [
      {
        "key": "n1",
        "label": "Units produced before",
        "type": "number",
        "unit": "units",
        "default": 52000,
        "min": 1,
        "max": 1000000000,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "n2",
        "label": "Units produced after",
        "type": "number",
        "unit": "units",
        "default": 48000,
        "min": 1,
        "max": 1000000000,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "level",
        "label": "Confidence level",
        "type": "select",
        "options": [
          [
            "90",
            "90 % (z = 1.645)"
          ],
          [
            "95",
            "95 % (z = 1.960)"
          ],
          [
            "99",
            "99 % (z = 2.576)"
          ]
        ],
        "default": "95"
      },
      {
        "key": "target",
        "label": "Category targeted by the improvement",
        "type": "select",
        "options": [
          [
            "1",
            "Category 1"
          ],
          [
            "2",
            "Category 2"
          ],
          [
            "3",
            "Category 3"
          ],
          [
            "4",
            "Category 4"
          ],
          [
            "5",
            "Category 5"
          ],
          [
            "6",
            "Category 6"
          ]
        ],
        "default": "1"
      },
      {
        "key": "n",
        "label": "Categories compared",
        "type": "number",
        "unit": "categories",
        "default": 6,
        "min": 2,
        "max": 6,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "h1",
        "label": "Category 1",
        "type": "heading"
      },
      {
        "key": "b1",
        "label": "Count before",
        "type": "number",
        "unit": "count",
        "default": 148,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "a1",
        "label": "Count after",
        "type": "number",
        "unit": "count",
        "default": 52,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "h2",
        "label": "Category 2",
        "type": "heading"
      },
      {
        "key": "b2",
        "label": "Count before",
        "type": "number",
        "unit": "count",
        "default": 96,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "a2",
        "label": "Count after",
        "type": "number",
        "unit": "count",
        "default": 90,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "h3",
        "label": "Category 3",
        "type": "heading"
      },
      {
        "key": "b3",
        "label": "Count before",
        "type": "number",
        "unit": "count",
        "default": 41,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "a3",
        "label": "Count after",
        "type": "number",
        "unit": "count",
        "default": 44,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "h4",
        "label": "Category 4",
        "type": "heading"
      },
      {
        "key": "b4",
        "label": "Count before",
        "type": "number",
        "unit": "count",
        "default": 27,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "a4",
        "label": "Count after",
        "type": "number",
        "unit": "count",
        "default": 25,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "h5",
        "label": "Category 5",
        "type": "heading"
      },
      {
        "key": "b5",
        "label": "Count before",
        "type": "number",
        "unit": "count",
        "default": 18,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "a5",
        "label": "Count after",
        "type": "number",
        "unit": "count",
        "default": 15,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "h6",
        "label": "Category 6",
        "type": "heading"
      },
      {
        "key": "b6",
        "label": "Count before",
        "type": "number",
        "unit": "count",
        "default": 11,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "a6",
        "label": "Count after",
        "type": "number",
        "unit": "count",
        "default": 12,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": true,
        "sens": true
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "abc-inventory-classification",
    "name": "ABC Inventory Classification (Annual Usage Value, Pareto Order, Class A, B and C)",
    "category": "Inventory",
    "question": "Which stock items carry most of the money tied up in usage, and how should control effort be split between them?",
    "description": "For up to eight stock items: annual usage value from usage and unit cost, items in Pareto order with their cumulative share, classes A, B and C at your two cut-offs, the number of items and share of value in each class, and a warning when value is not concentrated.",
    "keywords": [
      "MAKEOS",
      "ABC analysis",
      "ABC classification",
      "inventory control",
      "Pareto",
      "annual usage value",
      "stock control",
      "80/20"
    ],
    "fields": [
      {
        "key": "n",
        "label": "Items classified",
        "type": "number",
        "unit": "items",
        "default": 8,
        "min": 3,
        "max": 8,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "aCut",
        "label": "Cumulative value share for class A",
        "type": "number",
        "unit": "%",
        "default": 80,
        "min": 50,
        "max": 95,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "bCut",
        "label": "Cumulative value share for classes A and B",
        "type": "number",
        "unit": "%",
        "default": 95,
        "min": 60,
        "max": 99.9,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "h1",
        "label": "Item 1",
        "type": "heading"
      },
      {
        "key": "q1",
        "label": "Annual usage",
        "type": "number",
        "unit": "units/yr",
        "default": 1200,
        "min": 0,
        "max": 100000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "p1",
        "label": "Unit cost",
        "type": "number",
        "unit": "$/unit",
        "default": 85,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h2",
        "label": "Item 2",
        "type": "heading"
      },
      {
        "key": "q2",
        "label": "Annual usage",
        "type": "number",
        "unit": "units/yr",
        "default": 400,
        "min": 0,
        "max": 100000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "p2",
        "label": "Unit cost",
        "type": "number",
        "unit": "$/unit",
        "default": 210,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h3",
        "label": "Item 3",
        "type": "heading"
      },
      {
        "key": "q3",
        "label": "Annual usage",
        "type": "number",
        "unit": "units/yr",
        "default": 5000,
        "min": 0,
        "max": 100000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "p3",
        "label": "Unit cost",
        "type": "number",
        "unit": "$/unit",
        "default": 6.5,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h4",
        "label": "Item 4",
        "type": "heading"
      },
      {
        "key": "q4",
        "label": "Annual usage",
        "type": "number",
        "unit": "units/yr",
        "default": 300,
        "min": 0,
        "max": 100000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "p4",
        "label": "Unit cost",
        "type": "number",
        "unit": "$/unit",
        "default": 48,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h5",
        "label": "Item 5",
        "type": "heading"
      },
      {
        "key": "q5",
        "label": "Annual usage",
        "type": "number",
        "unit": "units/yr",
        "default": 2500,
        "min": 0,
        "max": 100000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "p5",
        "label": "Unit cost",
        "type": "number",
        "unit": "$/unit",
        "default": 9,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h6",
        "label": "Item 6",
        "type": "heading"
      },
      {
        "key": "q6",
        "label": "Annual usage",
        "type": "number",
        "unit": "units/yr",
        "default": 150,
        "min": 0,
        "max": 100000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "p6",
        "label": "Unit cost",
        "type": "number",
        "unit": "$/unit",
        "default": 30,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h7",
        "label": "Item 7",
        "type": "heading"
      },
      {
        "key": "q7",
        "label": "Annual usage",
        "type": "number",
        "unit": "units/yr",
        "default": 8000,
        "min": 0,
        "max": 100000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "p7",
        "label": "Unit cost",
        "type": "number",
        "unit": "$/unit",
        "default": 0.8,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h8",
        "label": "Item 8",
        "type": "heading"
      },
      {
        "key": "q8",
        "label": "Annual usage",
        "type": "number",
        "unit": "units/yr",
        "default": 600,
        "min": 0,
        "max": 100000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "p8",
        "label": "Unit cost",
        "type": "number",
        "unit": "$/unit",
        "default": 4,
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "customer-profit-whale-curve",
    "name": "Customer Profitability Whale Curve (Profit by Customer, Peak Cumulative Profit, Loss-Making Customers)",
    "category": "Money",
    "question": "Which customers make the profit, which ones lose money, and how much higher would profit be without the losses?",
    "description": "For up to eight customers with revenue and full cost to serve: profit and margin of each, customers ranked by profit with cumulative profit, the peak of the whale curve and its share of total profit, the loss-making customers, the profit they cost and the revenue they bring.",
    "keywords": [
      "MAKEOS",
      "customer profitability",
      "whale curve",
      "cost to serve",
      "Pareto",
      "activity-based costing",
      "key accounts",
      "80/20"
    ],
    "fields": [
      {
        "key": "n",
        "label": "Customers analysed",
        "type": "number",
        "unit": "customers",
        "default": 8,
        "min": 2,
        "max": 8,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "h1",
        "label": "Customer 1",
        "type": "heading"
      },
      {
        "key": "r1",
        "label": "Revenue",
        "type": "number",
        "unit": "AUD/yr",
        "default": 420000,
        "min": 0,
        "max": 10000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "s1",
        "label": "Cost to serve, including product cost",
        "type": "number",
        "unit": "AUD/yr",
        "default": 330000,
        "min": 0,
        "max": 10000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h2",
        "label": "Customer 2",
        "type": "heading"
      },
      {
        "key": "r2",
        "label": "Revenue",
        "type": "number",
        "unit": "AUD/yr",
        "default": 260000,
        "min": 0,
        "max": 10000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "s2",
        "label": "Cost to serve, including product cost",
        "type": "number",
        "unit": "AUD/yr",
        "default": 196000,
        "min": 0,
        "max": 10000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h3",
        "label": "Customer 3",
        "type": "heading"
      },
      {
        "key": "r3",
        "label": "Revenue",
        "type": "number",
        "unit": "AUD/yr",
        "default": 180000,
        "min": 0,
        "max": 10000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "s3",
        "label": "Cost to serve, including product cost",
        "type": "number",
        "unit": "AUD/yr",
        "default": 141000,
        "min": 0,
        "max": 10000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h4",
        "label": "Customer 4",
        "type": "heading"
      },
      {
        "key": "r4",
        "label": "Revenue",
        "type": "number",
        "unit": "AUD/yr",
        "default": 150000,
        "min": 0,
        "max": 10000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "s4",
        "label": "Cost to serve, including product cost",
        "type": "number",
        "unit": "AUD/yr",
        "default": 124000,
        "min": 0,
        "max": 10000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h5",
        "label": "Customer 5",
        "type": "heading"
      },
      {
        "key": "r5",
        "label": "Revenue",
        "type": "number",
        "unit": "AUD/yr",
        "default": 90000,
        "min": 0,
        "max": 10000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "s5",
        "label": "Cost to serve, including product cost",
        "type": "number",
        "unit": "AUD/yr",
        "default": 78000,
        "min": 0,
        "max": 10000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h6",
        "label": "Customer 6",
        "type": "heading"
      },
      {
        "key": "r6",
        "label": "Revenue",
        "type": "number",
        "unit": "AUD/yr",
        "default": 75000,
        "min": 0,
        "max": 10000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "s6",
        "label": "Cost to serve, including product cost",
        "type": "number",
        "unit": "AUD/yr",
        "default": 71000,
        "min": 0,
        "max": 10000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h7",
        "label": "Customer 7",
        "type": "heading"
      },
      {
        "key": "r7",
        "label": "Revenue",
        "type": "number",
        "unit": "AUD/yr",
        "default": 120000,
        "min": 0,
        "max": 10000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "s7",
        "label": "Cost to serve, including product cost",
        "type": "number",
        "unit": "AUD/yr",
        "default": 129000,
        "min": 0,
        "max": 10000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h8",
        "label": "Customer 8",
        "type": "heading"
      },
      {
        "key": "r8",
        "label": "Revenue",
        "type": "number",
        "unit": "AUD/yr",
        "default": 60000,
        "min": 0,
        "max": 10000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "s8",
        "label": "Cost to serve, including product cost",
        "type": "number",
        "unit": "AUD/yr",
        "default": 88000,
        "min": 0,
        "max": 10000000000,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ],
    "collection": "MAKEOS"
  }
]);
