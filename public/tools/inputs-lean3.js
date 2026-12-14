// BIZOMAT operational excellence tools
window.WORKOS_INPUTS = Object.assign(window.WORKOS_INPUTS || {}, {
  "inventory-accuracy": {
    "checked": {
      "what": "Distinct item and location records with a valid first count and a matching ERP snapshot.",
      "fig": "count"
    },
    "exact": {
      "what": "Records where counted quantity equals the ERP quantity without using any tolerance.",
      "fig": "count"
    },
    "within": {
      "what": "Nonmatching records accepted under the stated counting tolerance. Exclude exact matches.",
      "fig": "count"
    },
    "goal": {
      "what": "Minimum percentage required under the tolerance rule for the counted sample.",
      "fig": "percent"
    }
  },
  "stock-variance": {
    "book": {
      "what": "Recorded on hand quantity for one stock record at the count cut off.",
      "fig": "count"
    },
    "physical": {
      "what": "Verified quantity in the same base units and stock state at the same time.",
      "fig": "count"
    },
    "cost": {
      "what": "Australian dollars per base unit excluding GST for the selected reporting period.",
      "fig": "money"
    },
    "limit": {
      "what": "Largest absolute difference in pieces that meets the local review rule.",
      "fig": "count"
    }
  },
  "cycle-counting-planner": {
    "a": {
      "what": "Distinct active records assigned exclusively to the highest frequency class.",
      "fig": "count"
    },
    "fa": {
      "what": "Scheduled first counts for each class A record during the planning year.",
      "fig": "count"
    },
    "b": {
      "what": "Active records assigned to the middle class, excluding all class A and C records.",
      "fig": "count"
    },
    "fb": {
      "what": "Number of planned visits to each class B record in one year.",
      "fig": "count"
    },
    "c": {
      "what": "Remaining active records scheduled for counting in the lowest frequency class.",
      "fig": "count"
    },
    "fc": {
      "what": "Number of first counts required for each class C record in the year.",
      "fig": "count"
    },
    "days": {
      "what": "Working days available for first counts after planned closures and training.",
      "fig": "count"
    },
    "slots": {
      "what": "Number of first counts possible per day after reserving time for investigations and recounts.",
      "fig": "count"
    }
  },
  "kanban-cards": {
    "rate": {
      "what": "Whole pieces used in one operating hour on the selected production line.",
      "fig": "count"
    },
    "lead": {
      "what": "Minutes from opening a container and sending its signal until its replacement is usable.",
      "fig": "time"
    },
    "buffer": {
      "what": "Extra percentage of expected lead time consumption allowed for variation in this example.",
      "fig": "percent"
    },
    "size": {
      "what": "Usable pieces in a standard full container linked to one card.",
      "fig": "count"
    },
    "current": {
      "what": "Active cards assigned to this loop, including any signals currently being replenished.",
      "fig": "count"
    }
  },
  "two-bin-replenishment": {
    "rate": {
      "what": "Pieces consumed in each operating hour while the first empty bin is replenished.",
      "fig": "count"
    },
    "lead": {
      "what": "Elapsed minutes from the empty signal to the first bin being usable again.",
      "fig": "time"
    },
    "reserve": {
      "what": "Additional pieces to retain after expected lead time consumption in the second bin.",
      "fig": "count"
    },
    "pack": {
      "what": "Smallest permitted refill multiple in whole pieces for this item.",
      "fig": "count"
    },
    "current": {
      "what": "Quantity currently loaded into each of the two identical bins.",
      "fig": "count"
    }
  },
  "milk-run-planner": {
    "bins": {
      "what": "Full container deliveries required during the shift across all stops on one circuit.",
      "fig": "count"
    },
    "slots": {
      "what": "Usable outbound container positions per circuit after accounting for any shared space.",
      "fig": "count"
    },
    "shift": {
      "what": "Continuous available route minutes for the shift after excluded periods.",
      "fig": "time"
    },
    "interval": {
      "what": "Longest permitted time in minutes between successive visits to the same stop.",
      "fig": "time"
    },
    "trip": {
      "what": "Observed minutes for a full round including loading, service, returns and turnaround.",
      "fig": "time"
    }
  }
});
