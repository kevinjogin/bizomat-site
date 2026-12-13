// BIZOMAT operational excellence tools
window.WORKOS_INPUTS = Object.assign(window.WORKOS_INPUTS || {}, {
  "smed-changeover-analysis": {
    "before": {
      "what": "Observed elapsed setup from the production stop to machine readiness, before restart trials.",
      "fig": "time"
    },
    "prep": {
      "what": "Part of current stopped setup approved for advance preparation on a separate resource.",
      "fig": "time"
    },
    "available": {
      "what": "Usable lead time before the stop with staff, materials and space actually available.",
      "fig": "time"
    },
    "after": {
      "what": "Part of current setup that can be completed later without delaying restart or the next job.",
      "fig": "time"
    },
    "goal": {
      "what": "Maximum elapsed setup allowed by the improvement trial before restart trials begin.",
      "fig": "time"
    }
  },
  "parallel-setup-time": {
    "start": {
      "what": "Elapsed work that must finish before either independent path can begin.",
      "fig": "time"
    },
    "a": {
      "what": "Time for the first team to complete its independent package after the common opening.",
      "fig": "time"
    },
    "b": {
      "what": "Working time for the second team after its own start, excluding its initial delay.",
      "fig": "time"
    },
    "delay": {
      "what": "Wait after the common opening before the second team becomes available in the proposed arrangement.",
      "fig": "time"
    },
    "end": {
      "what": "Elapsed closeout after both paths have handed back their results.",
      "fig": "time"
    },
    "goal": {
      "what": "Longest acceptable setup from common opening through common finish for this comparison.",
      "fig": "time"
    }
  },
  "first-good-part-time": {
    "ready": {
      "what": "Elapsed time from the last accepted unit of the old job until the equipment is ready for the new trial.",
      "fig": "time"
    },
    "failed": {
      "what": "Number of rejected attempts before the first accepted unit, excluding the successful attempt.",
      "fig": "count"
    },
    "retry": {
      "what": "Time per unsuccessful attempt including its own checks and adjustments up to the next start.",
      "fig": "time"
    },
    "cycle": {
      "what": "Duration of the successful attempt from its start to physical completion of the first good unit.",
      "fig": "time"
    },
    "approval": {
      "what": "Additional time after completion before the responsible person authorises release.",
      "fig": "time"
    },
    "goal": {
      "what": "Maximum time from the last good unit of the old job to authorised release of the new one.",
      "fig": "time"
    }
  },
  "rolled-throughput-yield": {
    "starts": {
      "what": "Distinct units entering the route once, before any returns to earlier operations.",
      "fig": "count"
    },
    "a": {
      "what": "Share of original starts passing the first stage without repair or a repeat.",
      "fig": "percent"
    },
    "b": {
      "what": "Share passing the second stage first time among units still clean after the first stage.",
      "fig": "percent"
    },
    "c": {
      "what": "Share passing the last stage first time among units clean through both earlier stages.",
      "fig": "percent"
    },
    "goal": {
      "what": "Minimum required share of starts clearing the whole route at the first attempt.",
      "fig": "percent"
    }
  },
  "rework-capacity-loss": {
    "units": {
      "what": "Distinct units returning to the station at least once in the period.",
      "fig": "count"
    },
    "extra": {
      "what": "Visits after the first return for those same units. Exclude the original production pass.",
      "fig": "count"
    },
    "minutes": {
      "what": "Average occupied station time for a complete return visit including checks at this station.",
      "fig": "time"
    },
    "hours": {
      "what": "Net scheduled station time before deducting repeat work in the same period.",
      "fig": "time"
    },
    "cycle": {
      "what": "Station time for one ordinary new unit under comparable operating conditions.",
      "fig": "time"
    },
    "goal": {
      "what": "Highest acceptable percentage of the scheduled station time allocated to return visits.",
      "fig": "percent"
    }
  },
  "rework-versus-scrap": {
    "replace": {
      "what": "Future cost of supplying one accepted replacement, excluding the rejected unit’s original production cost.",
      "fig": "money"
    },
    "dispose": {
      "what": "Incremental handling and disposal cost incurred whenever the rejected unit is scrapped.",
      "fig": "money"
    },
    "credit": {
      "what": "Net value recovered on disposal, assumed identical before and after an unsuccessful attempt.",
      "fig": "money"
    },
    "attempt": {
      "what": "Additional labour, materials and inspection for one attempt, incurred whether it succeeds or fails.",
      "fig": "money"
    },
    "success": {
      "what": "Estimated share of comparable single attempts yielding a fully accepted unit without replacement.",
      "fig": "percent"
    }
  }
});
