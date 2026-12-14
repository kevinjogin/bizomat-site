// BIZOMAT operational excellence tools
window.WORKOS_INPUTS = Object.assign(window.WORKOS_INPUTS || {}, {
  "batch-traceability": {
    "a": {
      "what": "Distinct finished serials linked to the component lot in the first run.",
      "fig": "count"
    },
    "b": {
      "what": "Distinct finished serials linked in the second run before removing reworked units.",
      "fig": "count"
    },
    "both": {
      "what": "Finished units recorded in both A and B after rework. Count the intersection only.",
      "fig": "count"
    },
    "unknown": {
      "what": "Distinct additional units from a mixed run that cannot yet be ruled out. Exclude all A and B serials.",
      "fig": "count"
    }
  },
  "recall-reconciliation": {
    "total": {
      "what": "Unique finished units in the approved exercise population.",
      "fig": "count"
    },
    "held": {
      "what": "Units still at the factory under verified hold excluding all returns.",
      "fig": "count"
    },
    "returned": {
      "what": "Units physically recovered from external locations and recorded separately from source holds.",
      "fig": "count"
    },
    "remote": {
      "what": "Units still controlled at other sites with current written evidence and no return yet.",
      "fig": "count"
    }
  },
  "mock-recall-performance": {
    "total": {
      "what": "Number of distinct serial records requested at exercise start.",
      "fig": "count"
    },
    "found": {
      "what": "Requested records with a verified chain to their latest known destination at the checkpoint.",
      "fig": "count"
    },
    "minutes": {
      "what": "Minutes from exercise start to the checkpoint including waiting time.",
      "fig": "time"
    },
    "limit": {
      "what": "Maximum elapsed minutes agreed for this simulation.",
      "fig": "time"
    },
    "goal": {
      "what": "Minimum percentage of requested records that must be verified by the checkpoint.",
      "fig": "percent"
    }
  },
  "warranty-claim-rate": {
    "sold": {
      "what": "Distinct units shipped with equal follow up and a consistent warranty scope.",
      "fig": "count"
    },
    "claims": {
      "what": "Distinct accepted claim cases after removing administrative duplicates. Repeat faults may create new events.",
      "fig": "count"
    },
    "failed": {
      "what": "Distinct confirmed failed units across those cases. Each case here relates to one unit.",
      "fig": "count"
    }
  },
  "poor-quality-cost": {
    "scrap": {
      "what": "Net material and conversion cost lost on scrapped units after salvage. Exclude rework recorded separately.",
      "fig": "money"
    },
    "rework": {
      "what": "Additional internal correction labour and materials excluding scrap and routine inspection.",
      "fig": "money"
    },
    "returns": {
      "what": "Total external freight and processing cost associated with returned products.",
      "fig": "money"
    },
    "warranty": {
      "what": "Gross replacement and service expense before supplier recoveries including any duplicated return entries.",
      "fig": "money"
    },
    "overlap": {
      "what": "Identical charges included in both return handling and warranty expense supported by matched transaction IDs.",
      "fig": "money"
    }
  },
  "supplier-cost-recovery": {
    "gross": {
      "what": "Total recorded loss linked to the case before exclusions and any settlements.",
      "fig": "money"
    },
    "excluded": {
      "what": "Loss outside the agreed claim scope or without supporting evidence.",
      "fig": "money"
    },
    "approved": {
      "what": "Part of the eligible request confirmed by the supplier in writing.",
      "fig": "money"
    },
    "cash": {
      "what": "Verified payments received against this approval excluding amounts already applied as credits.",
      "fig": "money"
    },
    "credit": {
      "what": "Credit notes actually applied to the account excluding any amount paid in cash.",
      "fig": "money"
    }
  }
});
