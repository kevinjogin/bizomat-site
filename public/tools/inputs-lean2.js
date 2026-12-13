// BIZOMAT operational excellence tools
window.WORKOS_INPUTS = Object.assign(window.WORKOS_INPUTS || {}, {
  "maintenance-backlog": {
    "open": {
      "what": "Remaining labour hours on all approved open jobs at the weekly snapshot.",
      "fig": "time"
    },
    "blocked": {
      "what": "Hours within outstanding work still waiting for parts, access or another prerequisite. Count each job once.",
      "fig": "time"
    },
    "capacity": {
      "what": "Usable labour hours per week assigned to the ready queue after other commitments.",
      "fig": "time"
    },
    "incoming": {
      "what": "Hours becoming ready per week including releases from previously blocked work.",
      "fig": "time"
    },
    "goal": {
      "what": "Maximum whole weeks of ready work desired at the snapshot. Use your own planning limit.",
      "fig": "count"
    }
  },
  "maintenance-schedule-compliance": {
    "jobs": {
      "what": "Distinct jobs in the frozen plan before the week began, including jobs later deferred.",
      "fig": "count"
    },
    "done": {
      "what": "Original jobs fully accepted by the weekly cut off, excluding work added during the week.",
      "fig": "count"
    },
    "hours": {
      "what": "Total baseline labour estimates for every job in the frozen plan.",
      "fig": "time"
    },
    "earned": {
      "what": "Original estimates for the completed scheduled jobs only. Exclude actual time and partial credit.",
      "fig": "time"
    },
    "goal": {
      "what": "Required percentage of the original scheduled jobs completed within the agreed week.",
      "fig": "percent"
    }
  },
  "emergency-maintenance-ratio": {
    "staff": {
      "what": "All recorded internal maintenance labour hours including internal emergency work.",
      "fig": "time"
    },
    "urgent": {
      "what": "Hours within internal maintenance that meet the agreed emergency definition.",
      "fig": "time"
    },
    "external": {
      "what": "Total contractor maintenance labour including emergency attendance for the same period.",
      "fig": "time"
    },
    "callout": {
      "what": "Contractor hours within the total that qualified as immediate emergency work.",
      "fig": "time"
    },
    "goal": {
      "what": "Maximum share of combined recorded labour allowed by your local review threshold.",
      "fig": "percent"
    }
  },
  "otif-calculator": {
    "orders": {
      "what": "Distinct customer orders due in the period, including overdue orders still open at review.",
      "fig": "count"
    },
    "late": {
      "what": "Due orders missing the agreed delivery window, including those also short.",
      "fig": "count"
    },
    "short": {
      "what": "Due orders incomplete at the stated review cut off, including those also outside the window.",
      "fig": "count"
    },
    "both": {
      "what": "Distinct order identifiers present in both failure lists. Count each once.",
      "fig": "count"
    },
    "goal": {
      "what": "Minimum percentage of due orders meeting both conditions under the agreed customer rule.",
      "fig": "percent"
    }
  },
  "order-fill-rate": {
    "orders": {
      "what": "Distinct approved orders in the first shipment review. Each must request at least one unit.",
      "fig": "count"
    },
    "complete": {
      "what": "Orders receiving every requested line in full on the first shipment.",
      "fig": "count"
    },
    "units": {
      "what": "Original requested quantity across all orders in the same unit of measure.",
      "fig": "count"
    },
    "filled": {
      "what": "Accepted units credited on the first shipment after capping each line at its own requested quantity.",
      "fig": "count"
    },
    "goal": {
      "what": "Minimum first shipment unit percentage for the selected order population.",
      "fig": "percent"
    }
  },
  "backlog-recovery": {
    "backlog": {
      "what": "Outstanding units already past the agreed delivery date at the start of the plan.",
      "fig": "count"
    },
    "demand": {
      "what": "New units due per week that must also be served throughout recovery.",
      "fig": "count"
    },
    "capacity": {
      "what": "Accepted units available for these orders each week after other commitments.",
      "fig": "count"
    },
    "weeks": {
      "what": "Number of complete weeks allowed to finish old demand and keep new commitments current.",
      "fig": "count"
    }
  }
});
