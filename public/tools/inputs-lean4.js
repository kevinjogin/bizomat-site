// BIZOMAT operational excellence tools
window.WORKOS_INPUTS = Object.assign(window.WORKOS_INPUTS || {}, {
  "production-kit-availability": {
    "plan": {
      "what": "Whole assemblies requested for one order and one approved bill revision.",
      "fig": "count"
    },
    "a": {
      "what": "Usable A pieces assigned to this order after exclusions. The example uses handle bodies.",
      "fig": "count"
    },
    "pa": {
      "what": "Number of A pieces consumed by one complete assembly under this revision.",
      "fig": "count"
    },
    "b": {
      "what": "Usable B pieces for the same order. The example uses retaining clips.",
      "fig": "count"
    },
    "pb": {
      "what": "Number of B pieces needed for each assembly, including both clip positions in the example.",
      "fig": "count"
    },
    "c": {
      "what": "Usable C pieces assigned to the order. The example uses pins.",
      "fig": "count"
    },
    "pc": {
      "what": "Number of C pieces in one assembly, measured in the same units as the available balance.",
      "fig": "count"
    }
  },
  "material-shortage": {
    "plan": {
      "what": "Number of whole assemblies to complete by the selected material deadline.",
      "fig": "count"
    },
    "per": {
      "what": "Base pieces of this component required per assembly on the effective bill.",
      "fig": "count"
    },
    "stock": {
      "what": "Total on hand before subtracting reserved or unavailable pieces.",
      "fig": "count"
    },
    "blocked": {
      "what": "Combined unavailable quantity including holds and other reservations. Count each piece once.",
      "fig": "count"
    },
    "due": {
      "what": "Additional confirmed pieces usable by the deadline and absent from current on hand stock.",
      "fig": "count"
    },
    "pack": {
      "what": "Smallest whole pack that the supplier can deliver for this shortage.",
      "fig": "count"
    }
  },
  "production-readiness": {
    "plan": {
      "what": "Assembly quantity covered by this readiness review.",
      "fig": "count"
    },
    "kits": {
      "what": "Number of assemblies with every mandatory component currently available.",
      "fig": "count"
    },
    "need": {
      "what": "Qualified labour hours needed for the full reviewed scope.",
      "fig": "time"
    },
    "hours": {
      "what": "Qualified hours available in the actual production window after other assignments.",
      "fig": "time"
    },
    "checks": {
      "what": "Number of mandatory tooling checks for this job under the approved process.",
      "fig": "count"
    },
    "passed": {
      "what": "Required tooling checks with current evidence of acceptance.",
      "fig": "count"
    },
    "approvals": {
      "what": "Separate mandatory authorisations for the same job and revision.",
      "fig": "count"
    },
    "signed": {
      "what": "Required approvals recorded and valid for this job. Exclude superseded versions.",
      "fig": "count"
    }
  },
  "inventory-ageing": {
    "a": {
      "what": "Whole days since the original receipt of the remaining units in lot A.",
      "fig": "count"
    },
    "va": {
      "what": "Value of remaining lot A pieces at the agreed snapshot in Australian dollars excluding GST.",
      "fig": "money"
    },
    "b": {
      "what": "Elapsed whole days for the second receipt lot using the same snapshot date.",
      "fig": "count"
    },
    "vb": {
      "what": "Remaining value of lot B on the same basis. Enter zero for an unused row.",
      "fig": "money"
    },
    "c": {
      "what": "Days since the original receipt of lot C, retaining its age across internal moves.",
      "fig": "count"
    },
    "vc": {
      "what": "Value still held in lot C after issues. Enter zero if there is no third lot.",
      "fig": "money"
    },
    "d": {
      "what": "Elapsed receipt age in days of the fourth lot at the review date.",
      "fig": "count"
    },
    "vd": {
      "what": "Remaining lot D value on the common cost basis. Use zero for an unused lot.",
      "fig": "money"
    },
    "goal": {
      "what": "Largest percentage of the total value over ninety days allowed before a review is flagged.",
      "fig": "percent"
    }
  },
  "excess-stock": {
    "stock": {
      "what": "Available stock before allocating the customer orders entered below. Exclude unusable material.",
      "fig": "count"
    },
    "incoming": {
      "what": "Additional usable pieces expected inside the period that cannot currently be cancelled.",
      "fig": "count"
    },
    "forecast": {
      "what": "Expected total consumption including the firm orders for the same item and period.",
      "fig": "count"
    },
    "firm": {
      "what": "Confirmed pieces inside the forecast horizon, replacing the forecast when higher.",
      "fig": "count"
    },
    "reserve": {
      "what": "Pieces required at the end of the selected period beyond expected consumption.",
      "fig": "count"
    },
    "cost": {
      "what": "Consistent planning value per usable piece in Australian dollars excluding GST.",
      "fig": "money"
    }
  },
  "obsolete-stock-recovery": {
    "sale": {
      "what": "Gross cash proceeds quoted for resale of the entire lot before route costs.",
      "fig": "money"
    },
    "sellCost": {
      "what": "All additional inspection, selling and transport costs specific to resale.",
      "fig": "money"
    },
    "avoid": {
      "what": "Confirmed purchase expenditure avoided through authorised reuse of the lot. This is not a cash receipt.",
      "fig": "money"
    },
    "reuseCost": {
      "what": "Total incremental qualification, transfer and preparation costs for internal reuse.",
      "fig": "money"
    },
    "scrap": {
      "what": "Gross recycler payment for the same quantity before collection charges.",
      "fig": "money"
    },
    "recycleCost": {
      "what": "Additional collection and processing charges for recycling the complete lot.",
      "fig": "money"
    },
    "dispose": {
      "what": "Total quoted cost to dispose of the lot with no proceeds.",
      "fig": "money"
    }
  }
});
