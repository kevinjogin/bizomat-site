// BIZOMAT operational excellence tools
window.WORKOS_GUIDES = Object.assign(window.WORKOS_GUIDES || {}, {
  "production-kit-availability": {
    "purpose": "Check a three component bill against usable stock and find the component limiting complete production kits.",
    "uses": [
      "How many complete kits can three component balances support?",
      "Check every mandatory component before issuing a real order."
    ],
    "users": [
      "Inventory planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "plan": "Whole assemblies requested for one order and one approved bill revision.",
      "a": "Usable A pieces assigned to this order after exclusions. The example uses handle bodies.",
      "pa": "Number of A pieces consumed by one complete assembly under this revision.",
      "b": "Usable B pieces for the same order. The example uses retaining clips.",
      "pb": "Number of B pieces needed for each assembly, including both clip positions in the example.",
      "c": "Usable C pieces assigned to the order. The example uses pins.",
      "pc": "Number of C pieces in one assembly, measured in the same units as the available balance."
    },
    "outputs": [
      "Capacity by component",
      "Limiting components",
      "Kits allocated",
      "Order gap",
      "Material coverage"
    ],
    "method": [
      "Divide each usable balance by its own requirement and round down.",
      "Use the smallest complete count and cap the order allocation at planned assemblies.",
      "Example. 520 bodies, 841 clips and 510 pins at one, two and one per handle support 420 complete handles. Eighty remain."
    ],
    "interpret": [
      "Check every mandatory component before issuing a real order.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "Exactly three distinct components. No substitutes, losses or incoming material are assumed.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "Microsoft Learn, About production orders, https://learn.microsoft.com/en-us/dynamics365/business-central/production-about-production-orders",
      "Oracle, Oracle Manufacturing Execution System for Discrete Manufacturing User’s Guide, https://docs.oracle.com/cd/E79783_05/current/acrobat/122mesug.pdf#page=182",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "material-shortage": {
    "purpose": "Balance one component requirement against stock, exclusions and eligible receipts. Round a positive gap to the supplier pack.",
    "uses": [
      "How many more pieces must be secured by the production cut off?",
      "Keep the current stock and projected receipts separate."
    ],
    "users": [
      "Inventory planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "plan": "Number of whole assemblies to complete by the selected material deadline.",
      "per": "Base pieces of this component required per assembly on the effective bill.",
      "stock": "Total on hand before subtracting reserved or unavailable pieces.",
      "blocked": "Combined unavailable quantity including holds and other reservations. Count each piece once.",
      "due": "Additional confirmed pieces usable by the deadline and absent from current on hand stock.",
      "pack": "Smallest whole pack that the supplier can deliver for this shortage."
    },
    "outputs": [
      "Required pieces",
      "Available now",
      "Projected supply",
      "Shortage",
      "Order packs",
      "Proposed quantity",
      "Closing balance"
    ],
    "method": [
      "Multiply order quantity by pieces per assembly. Subtract excluded stock and add confirmed eligible receipts to obtain projected supply.",
      "Round only a positive shortfall upwards to whole packs. Show remaining pieces if the purchase arrives.",
      "Example. 1,000 required against 841 usable and 100 due leaves 59 missing. Three packs of 25 leave sixteen spare."
    ],
    "interpret": [
      "Keep the current stock and projected receipts separate.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "One part and one deadline. Check delivery timing and purchase commitments before ordering.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "Microsoft Learn, About production orders, https://learn.microsoft.com/en-us/dynamics365/business-central/production-about-production-orders",
      "Oracle, Oracle Manufacturing Execution System for Discrete Manufacturing User’s Guide, https://docs.oracle.com/cd/E79783_05/current/acrobat/122mesug.pdf#page=182",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "production-readiness": {
    "purpose": "Compare complete kits, qualified labour hours, tooling checks and required approvals. Keep every incomplete area visible.",
    "uses": [
      "Which production prerequisites are still incomplete?",
      "Use the outstanding list for follow up. The score cannot grant permission to start."
    ],
    "users": [
      "Inventory planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "plan": "Assembly quantity covered by this readiness review.",
      "kits": "Number of assemblies with every mandatory component currently available.",
      "need": "Qualified labour hours needed for the full reviewed scope.",
      "hours": "Qualified hours available in the actual production window after other assignments.",
      "checks": "Number of mandatory tooling checks for this job under the approved process.",
      "passed": "Required tooling checks with current evidence of acceptance.",
      "approvals": "Separate mandatory authorisations for the same job and revision.",
      "signed": "Required approvals recorded and valid for this job. Exclude superseded versions."
    },
    "outputs": [
      "Four coverage rates",
      "Mean score",
      "Outstanding areas"
    ],
    "method": [
      "Divide available by required for each area and cap each percentage at 100.",
      "Average the four percentages equally. Flag any incomplete area even when the average is high.",
      "Example. 420 kits for 500 units give 84% material coverage. With all other areas complete the score is 96%, with materials outstanding."
    ],
    "interpret": [
      "Use the outstanding list for follow up. The score cannot grant permission to start.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "Illustrative equal weighting. Requires positive requirements in all four areas. Availability does not establish timing, suitability or authorisation.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "Microsoft Learn, About production orders, https://learn.microsoft.com/en-us/dynamics365/business-central/production-about-production-orders",
      "Oracle, Oracle Manufacturing Execution System for Discrete Manufacturing User’s Guide, https://docs.oracle.com/cd/E79783_05/current/acrobat/122mesug.pdf#page=182",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "inventory-ageing": {
    "purpose": "Group up to four receipt lots by elapsed age. Show the value and share requiring an age review.",
    "uses": [
      "How much stock value is over ninety days old?",
      "Use age to identify questions for the owner. Check consumption history separately."
    ],
    "users": [
      "Inventory planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "a": "Whole days since the original receipt of the remaining units in lot A.",
      "va": "Value of remaining lot A pieces at the agreed snapshot in Australian dollars excluding GST.",
      "b": "Elapsed whole days for the second receipt lot using the same snapshot date.",
      "vb": "Remaining value of lot B on the same basis. Enter zero for an unused row.",
      "c": "Days since the original receipt of lot C, retaining its age across internal moves.",
      "vc": "Value still held in lot C after issues. Enter zero if there is no third lot.",
      "d": "Elapsed receipt age in days of the fourth lot at the review date.",
      "vd": "Remaining lot D value on the common cost basis. Use zero for an unused lot.",
      "goal": "Largest percentage of the total value over ninety days allowed before a review is flagged."
    },
    "outputs": [
      "Four age bands",
      "Total value",
      "Value over ninety days",
      "Review share"
    ],
    "method": [
      "Assign each lot once to 0 to 30, 31 to 90, 91 to 180 or over 180 days.",
      "Sum the two oldest bands and divide by total value for the review percentage.",
      "Example. A$30,000 and A$15,000 over ninety days represent 18% of A$250,000."
    ],
    "interpret": [
      "Use age to identify questions for the owner. Check consumption history separately.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "Known receipt ages for up to four balances. Age alone cannot establish obsolescence or an accounting adjustment.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "Microsoft Learn, Inventory aging report examples and logic, https://learn.microsoft.com/en-us/dynamics365/supply-chain/cost-management/inventory-aging-report",
      "Oracle, Using Supply Chain Planning Common Features, https://docs.oracle.com/en/cloud/saas/supply-chain-and-manufacturing/24d/faspf/using-supply-chain-planning-common-features.pdf#page=92",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "excess-stock": {
    "purpose": "Compare current and projected surplus for one item over a chosen horizon without counting firm orders twice.",
    "uses": [
      "What surplus remains after expected demand and protected stock?",
      "Use a time phased check before moving any current stock."
    ],
    "users": [
      "Inventory planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "stock": "Available stock before allocating the customer orders entered below. Exclude unusable material.",
      "incoming": "Additional usable pieces expected inside the period that cannot currently be cancelled.",
      "forecast": "Expected total consumption including the firm orders for the same item and period.",
      "firm": "Confirmed pieces inside the forecast horizon, replacing the forecast when higher.",
      "reserve": "Pieces required at the end of the selected period beyond expected consumption.",
      "cost": "Consistent planning value per usable piece in Australian dollars excluding GST."
    },
    "outputs": [
      "Demand basis",
      "Current surplus",
      "Projected surplus",
      "Surplus value",
      "Projected gap"
    ],
    "method": [
      "Use the greater of inclusive forecast and firm orders, then add the protected closing quantity.",
      "Compare that requirement with on hand alone and with arrivals included. Value positive projected excess at the given unit cost.",
      "Example. 1,200 on hand plus 200 due less 900 demand and 100 protection leaves 400 projected surplus pieces worth A$10,000."
    ],
    "interpret": [
      "Use a time phased check before moving any current stock.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "The forecast must include firm demand. The surplus value is potential exposure, not cash released.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "Microsoft Learn, Inventory aging report examples and logic, https://learn.microsoft.com/en-us/dynamics365/supply-chain/cost-management/inventory-aging-report",
      "Oracle, Using Supply Chain Planning Common Features, https://docs.oracle.com/en/cloud/saas/supply-chain-and-manufacturing/24d/faspf/using-supply-chain-planning-common-features.pdf#page=92",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "obsolete-stock-recovery": {
    "purpose": "Compare net resale, internal reuse, recycling and disposal for the same stock lot. Show cash proceeds separately from avoided purchases.",
    "uses": [
      "How do four eligible recovery routes compare for one lot?",
      "Check that every route is eligible and reuse actually displaces a purchase."
    ],
    "users": [
      "Inventory planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "sale": "Gross cash proceeds quoted for resale of the entire lot before route costs.",
      "sellCost": "All additional inspection, selling and transport costs specific to resale.",
      "avoid": "Confirmed purchase expenditure avoided through authorised reuse of the lot. This is not a cash receipt.",
      "reuseCost": "Total incremental qualification, transfer and preparation costs for internal reuse.",
      "scrap": "Gross recycler payment for the same quantity before collection charges.",
      "recycleCost": "Additional collection and processing charges for recycling the complete lot.",
      "dispose": "Total quoted cost to dispose of the lot with no proceeds."
    },
    "outputs": [
      "Four net outcomes",
      "Highest net benefit",
      "Best cash outcome",
      "Benefit over disposal"
    ],
    "method": [
      "Deduct each route cost from its proceeds or avoided purchase. Enter disposal as a negative net amount.",
      "Compare the highest net benefit with disposal. Identify ties and show the best cash result excluding avoided purchases.",
      "Example. Resale nets A$3,000. Reuse avoids A$4,200 at A$900 cost, giving A$3,300 net benefit and A$3,800 above disposal."
    ],
    "interpret": [
      "Check that every route is eligible and reuse actually displaces a purchase.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "All amounts are whole lot totals in Australian dollars excluding GST. Assumes comparable timing and four feasible alternatives. No accounting treatment is implied.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "Microsoft Learn, Inventory aging report examples and logic, https://learn.microsoft.com/en-us/dynamics365/supply-chain/cost-management/inventory-aging-report",
      "Oracle, Using Supply Chain Planning Common Features, https://docs.oracle.com/en/cloud/saas/supply-chain-and-manufacturing/24d/faspf/using-supply-chain-planning-common-features.pdf#page=92",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  }
});
