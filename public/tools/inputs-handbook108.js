// KEVOS® batch 108
window.WORKOS_INPUTS = Object.assign(window.WORKOS_INPUTS || {}, {
  "pareto-analysis": {
    "n": {
      "what": "How many of the eight category rows hold data, counted from category 1. Rows beyond this number are ignored."
    },
    "cut": {
      "what": "The cumulative percentage of the total that the vital few must reach. 80 % is the usual choice; a higher figure gives a longer list."
    },
    "other": {
      "what": "Whether the last category used is a catch-all of small causes. Pareto practice keeps Other at the end of the chart whatever its size."
    },
    "c1": {
      "what": "The number of occurrences of category 1 in the period, or its total in one common unit such as hours or dollars."
    },
    "c2": {
      "what": "The number of occurrences of category 2 in the period, or its total in one common unit such as hours or dollars."
    },
    "c3": {
      "what": "The number of occurrences of category 3 in the period, or its total in one common unit such as hours or dollars."
    },
    "c4": {
      "what": "The number of occurrences of category 4 in the period, or its total in one common unit such as hours or dollars."
    },
    "c5": {
      "what": "The number of occurrences of category 5 in the period, or its total in one common unit such as hours or dollars."
    },
    "c6": {
      "what": "The number of occurrences of category 6 in the period, or its total in one common unit such as hours or dollars."
    },
    "c7": {
      "what": "The number of occurrences of category 7 in the period, or its total in one common unit such as hours or dollars."
    },
    "c8": {
      "what": "The number of occurrences of category 8 in the period, or its total in one common unit such as hours or dollars."
    }
  },
  "cost-weighted-pareto": {
    "n": {
      "what": "How many of the six category rows hold data, counted from category 1. Rows beyond this number are ignored."
    },
    "cut": {
      "what": "The cumulative percentage of occurrences, and separately of cost, that the vital few must reach in each ranking."
    },
    "k1": {
      "what": "How many times category 1 happened in the period analysed."
    },
    "u1": {
      "what": "The average cost each time category 1 happens: scrap, rework time, delay, freight and claims, in Australian dollars."
    },
    "k2": {
      "what": "How many times category 2 happened in the period analysed."
    },
    "u2": {
      "what": "The average cost each time category 2 happens: scrap, rework time, delay, freight and claims, in Australian dollars."
    },
    "k3": {
      "what": "How many times category 3 happened in the period analysed."
    },
    "u3": {
      "what": "The average cost each time category 3 happens: scrap, rework time, delay, freight and claims, in Australian dollars."
    },
    "k4": {
      "what": "How many times category 4 happened in the period analysed."
    },
    "u4": {
      "what": "The average cost each time category 4 happens: scrap, rework time, delay, freight and claims, in Australian dollars."
    },
    "k5": {
      "what": "How many times category 5 happened in the period analysed."
    },
    "u5": {
      "what": "The average cost each time category 5 happens: scrap, rework time, delay, freight and claims, in Australian dollars."
    },
    "k6": {
      "what": "How many times category 6 happened in the period analysed."
    },
    "u6": {
      "what": "The average cost each time category 6 happens: scrap, rework time, delay, freight and claims, in Australian dollars."
    }
  },
  "pareto-before-after": {
    "n1": {
      "what": "The number of units made, inspected or delivered in the period before the change, over which the defects were counted."
    },
    "n2": {
      "what": "The number of units made, inspected or delivered in the period after the change, over which the defects were counted."
    },
    "level": {
      "what": "How sure the test must be before a change is called real. 95 % is usual; 99 % demands stronger evidence."
    },
    "target": {
      "what": "The category the improvement was aimed at, tested on its own as well as with the others."
    },
    "n": {
      "what": "How many of the six category rows hold data, counted from category 1. Rows beyond this number are ignored."
    },
    "b1": {
      "what": "How many times category 1 was recorded in the period before the change."
    },
    "a1": {
      "what": "How many times category 1 was recorded in the period after the change, using the same definition."
    },
    "b2": {
      "what": "How many times category 2 was recorded in the period before the change."
    },
    "a2": {
      "what": "How many times category 2 was recorded in the period after the change, using the same definition."
    },
    "b3": {
      "what": "How many times category 3 was recorded in the period before the change."
    },
    "a3": {
      "what": "How many times category 3 was recorded in the period after the change, using the same definition."
    },
    "b4": {
      "what": "How many times category 4 was recorded in the period before the change."
    },
    "a4": {
      "what": "How many times category 4 was recorded in the period after the change, using the same definition."
    },
    "b5": {
      "what": "How many times category 5 was recorded in the period before the change."
    },
    "a5": {
      "what": "How many times category 5 was recorded in the period after the change, using the same definition."
    },
    "b6": {
      "what": "How many times category 6 was recorded in the period before the change."
    },
    "a6": {
      "what": "How many times category 6 was recorded in the period after the change, using the same definition."
    }
  },
  "abc-inventory-classification": {
    "n": {
      "what": "How many of the eight item rows hold data, counted from item 1. Rows beyond this number are ignored."
    },
    "aCut": {
      "what": "The cumulative percentage of annual usage value that class A items reach together, largest items first; 80 % is common."
    },
    "bCut": {
      "what": "The cumulative percentage of annual usage value reached by class A and class B together; the remaining items are class C. Usually 95 %."
    },
    "q1": {
      "what": "How many units of item 1 are used or sold in a year."
    },
    "p1": {
      "what": "What one unit of item 1 costs to buy or make, in the same currency as every other item."
    },
    "q2": {
      "what": "How many units of item 2 are used or sold in a year."
    },
    "p2": {
      "what": "What one unit of item 2 costs to buy or make, in the same currency as every other item."
    },
    "q3": {
      "what": "How many units of item 3 are used or sold in a year."
    },
    "p3": {
      "what": "What one unit of item 3 costs to buy or make, in the same currency as every other item."
    },
    "q4": {
      "what": "How many units of item 4 are used or sold in a year."
    },
    "p4": {
      "what": "What one unit of item 4 costs to buy or make, in the same currency as every other item."
    },
    "q5": {
      "what": "How many units of item 5 are used or sold in a year."
    },
    "p5": {
      "what": "What one unit of item 5 costs to buy or make, in the same currency as every other item."
    },
    "q6": {
      "what": "How many units of item 6 are used or sold in a year."
    },
    "p6": {
      "what": "What one unit of item 6 costs to buy or make, in the same currency as every other item."
    },
    "q7": {
      "what": "How many units of item 7 are used or sold in a year."
    },
    "p7": {
      "what": "What one unit of item 7 costs to buy or make, in the same currency as every other item."
    },
    "q8": {
      "what": "How many units of item 8 are used or sold in a year."
    },
    "p8": {
      "what": "What one unit of item 8 costs to buy or make, in the same currency as every other item."
    }
  },
  "customer-profit-whale-curve": {
    "n": {
      "what": "How many of the eight customer rows hold data, counted from customer 1. Rows beyond this number are ignored."
    },
    "r1": {
      "what": "What customer 1 paid in the year after discounts, rebates and credits."
    },
    "s1": {
      "what": "The full yearly cost of serving customer 1: product cost plus the order handling, delivery, support, returns and credit costs that customer causes."
    },
    "r2": {
      "what": "What customer 2 paid in the year after discounts, rebates and credits."
    },
    "s2": {
      "what": "The full yearly cost of serving customer 2: product cost plus the order handling, delivery, support, returns and credit costs that customer causes."
    },
    "r3": {
      "what": "What customer 3 paid in the year after discounts, rebates and credits."
    },
    "s3": {
      "what": "The full yearly cost of serving customer 3: product cost plus the order handling, delivery, support, returns and credit costs that customer causes."
    },
    "r4": {
      "what": "What customer 4 paid in the year after discounts, rebates and credits."
    },
    "s4": {
      "what": "The full yearly cost of serving customer 4: product cost plus the order handling, delivery, support, returns and credit costs that customer causes."
    },
    "r5": {
      "what": "What customer 5 paid in the year after discounts, rebates and credits."
    },
    "s5": {
      "what": "The full yearly cost of serving customer 5: product cost plus the order handling, delivery, support, returns and credit costs that customer causes."
    },
    "r6": {
      "what": "What customer 6 paid in the year after discounts, rebates and credits."
    },
    "s6": {
      "what": "The full yearly cost of serving customer 6: product cost plus the order handling, delivery, support, returns and credit costs that customer causes."
    },
    "r7": {
      "what": "What customer 7 paid in the year after discounts, rebates and credits."
    },
    "s7": {
      "what": "The full yearly cost of serving customer 7: product cost plus the order handling, delivery, support, returns and credit costs that customer causes."
    },
    "r8": {
      "what": "What customer 8 paid in the year after discounts, rebates and credits."
    },
    "s8": {
      "what": "The full yearly cost of serving customer 8: product cost plus the order handling, delivery, support, returns and credit costs that customer causes."
    }
  }
});
