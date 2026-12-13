// BIZOMAT operational excellence tools
window.WORKOS_GUIDES = Object.assign(window.WORKOS_GUIDES || {}, {
  "smed-changeover-analysis": {
    "purpose": "Separate preparation and follow-up from work that must stay on the stopped path. Account for preparation that finishes late.",
    "uses": [
      "How much stopped time can move outside the changeover window?",
      "Check who owns the deferred work on the next run."
    ],
    "users": [
      "Production planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "before": "Observed elapsed setup from the production stop to machine readiness, before restart trials.",
      "prep": "Part of current stopped setup approved for advance preparation on a separate resource.",
      "available": "Usable lead time before the stop with staff, materials and space actually available.",
      "after": "Part of current setup that can be completed later without delaying restart or the next job.",
      "goal": "Maximum elapsed setup allowed by the improvement trial before restart trials begin."
    },
    "outputs": [
      "Retained work",
      "Preparation spill",
      "New stop",
      "Minutes recovered",
      "Percentage reduction"
    ],
    "method": [
      "Remove both eligible portions from the current elapsed setup to isolate retained work.",
      "Add back preparation beyond the available lead time. Compare the new duration with the target.",
      "Example. From 60 minutes, moving eight of twelve preparation minutes and eight follow-up minutes leaves 44 minutes."
    ],
    "interpret": [
      "Check who owns the deferred work on the next run.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "Assumes disjoint serial portions of one stop. Preparation spill must finish before retained work begins.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "Lean Enterprise Institute, Single Minute Exchange of Die, https://www.lean.org/lexicon-terms/single-minute-exchange-of-die/",
      "Vorne, SMED, https://www.leanproduction.com/smed/",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "parallel-setup-time": {
    "purpose": "Compare sequential setup with two concurrent tasks, including a delayed start on the second path and a shared finish.",
    "uses": [
      "When will two independent setup paths both be ready?",
      "Shortening the earlier path alone leaves the later finish unchanged."
    ],
    "users": [
      "Production planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "start": "Elapsed work that must finish before either independent path can begin.",
      "a": "Time for the first team to complete its independent package after the common opening.",
      "b": "Working time for the second team after its own start, excluding its initial delay.",
      "delay": "Wait after the common opening before the second team becomes available in the proposed arrangement.",
      "end": "Elapsed closeout after both paths have handed back their results.",
      "goal": "Longest acceptable setup from common opening through common finish for this comparison."
    },
    "outputs": [
      "Serial time",
      "Concurrent time",
      "Controlling path",
      "Finish difference",
      "Elapsed saving"
    ],
    "method": [
      "For the serial baseline add opening, both tasks and finish without a resource delay.",
      "For the proposed plan use the later of A and delay plus B, then add the shared opening and finish once.",
      "Example. Eight plus the longer of sixteen and eleven plus five gives 29 minutes against 40 in sequence."
    ],
    "interpret": [
      "Shortening the earlier path alone leaves the later finish unchanged.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "Assumes independent resources and approved concurrent work. Delay belongs to the proposed plan only.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "Lean Enterprise Institute, Single Minute Exchange of Die, https://www.lean.org/lexicon-terms/single-minute-exchange-of-die/",
      "Vorne, SMED, https://www.leanproduction.com/smed/",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "first-good-part-time": {
    "purpose": "Separate machine readiness, rejected trials, the successful cycle and final approval from the last accepted unit of the previous job.",
    "uses": [
      "How long until the first accepted unit is available for release?",
      "Use the release result only when the production agreement includes approval."
    ],
    "users": [
      "Production planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "ready": "Elapsed time from the last accepted unit of the old job until the equipment is ready for the new trial.",
      "failed": "Number of rejected attempts before the first accepted unit, excluding the successful attempt.",
      "retry": "Time per unsuccessful attempt including its own checks and adjustments up to the next start.",
      "cycle": "Duration of the successful attempt from its start to physical completion of the first good unit.",
      "approval": "Additional time after completion before the responsible person authorises release.",
      "goal": "Maximum time from the last good unit of the old job to authorised release of the new one."
    },
    "outputs": [
      "Retry minutes",
      "Physical completion",
      "Approved release",
      "Time after readiness"
    ],
    "method": [
      "Multiply failed attempts by their average complete duration.",
      "Add readiness and the accepted cycle for physical completion, including the failed attempt total. Add the remaining approval wait for release.",
      "Example. After 29 minutes of setup, two failed attempts of two minutes and one three minute cycle finish at minute 36. Release follows at 41."
    ],
    "interpret": [
      "Use the release result only when the production agreement includes approval.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "Assumes a successful unit was eventually approved and all durations are non-overlapping.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "Lean Enterprise Institute, Single Minute Exchange of Die, https://www.lean.org/lexicon-terms/single-minute-exchange-of-die/",
      "Vorne, SMED, https://www.leanproduction.com/smed/",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "rolled-throughput-yield": {
    "purpose": "Multiply conditional first-pass yields on a single serial route. Show expected losses at the stage where a unit first needs attention.",
    "uses": [
      "How many starts are expected to clear three stages without correction?",
      "Keep fractional expected counts for planning and separate them from observed unit counts."
    ],
    "users": [
      "Production planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "starts": "Distinct units entering the route once, before any returns to earlier operations.",
      "a": "Share of original starts passing the first stage without repair or a repeat.",
      "b": "Share passing the second stage first time among units still clean after the first stage.",
      "c": "Share passing the last stage first time among units clean through both earlier stages.",
      "goal": "Minimum required share of starts clearing the whole route at the first attempt."
    },
    "outputs": [
      "Rolled yield",
      "Expected clean units",
      "Expected first losses by stage"
    ],
    "method": [
      "Convert the conditional percentages to fractions and multiply them.",
      "Apply each fraction to the preceding clean count. The drop at each stage is its expected first loss.",
      "Example. 96%, 95% and 98% produce 89.376% or 893.76 expected clean units per thousand starts."
    ],
    "interpret": [
      "Keep fractional expected counts for planning and separate them from observed unit counts.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "Requires one consistent route. Final yields after rework or unmatched populations cannot establish this clean share.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "Minitab, What are throughput yield and rolled throughput yield, https://support.minitab.com/en-us/minitab/help-and-how-to/quality-and-process-improvement/six-sigma/supporting-topics/what-are-throughput-yield-ytp-and-rolled-throughput-yield-yrt/",
      "ASQ, Cost of Quality, https://asq.org/quality-resources/cost-of-quality",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "rework-capacity-loss": {
    "purpose": "Count initial returns and additional visits separately. Convert occupied hours into equivalent normal cycles at the same resource.",
    "uses": [
      "How much of one station’s available time goes to repeat work?",
      "A negative balance means the requested work exceeds the available hours."
    ],
    "users": [
      "Production planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "units": "Distinct units returning to the station at least once in the period.",
      "extra": "Visits after the first return for those same units. Exclude the original production pass.",
      "minutes": "Average occupied station time for a complete return visit including checks at this station.",
      "hours": "Net scheduled station time before deducting repeat work in the same period.",
      "cycle": "Station time for one ordinary new unit under comparable operating conditions.",
      "goal": "Highest acceptable percentage of the scheduled station time allocated to return visits."
    },
    "outputs": [
      "Total visits",
      "Occupied hours",
      "Time share",
      "Equivalent cycles",
      "Remaining hours"
    ],
    "method": [
      "Add first returns and further visits, then multiply by the average duration.",
      "Divide by sixty for hours and by the normal cycle duration for equivalent cycles. Compare occupied hours with available hours.",
      "Example. 120 visits at eight minutes use sixteen hours or 40% of forty hours. At two minutes per cycle that equals 480 cycles."
    ],
    "interpret": [
      "A negative balance means the requested work exceeds the available hours.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "Equivalent cycles are an opportunity measure. Downstream capacity and demand can limit output.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "Minitab, What are throughput yield and rolled throughput yield, https://support.minitab.com/en-us/minitab/help-and-how-to/quality-and-process-improvement/six-sigma/supporting-topics/what-are-throughput-yield-ytp-and-rolled-throughput-yield-yrt/",
      "ASQ, Cost of Quality, https://asq.org/quality-resources/cost-of-quality",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "rework-versus-scrap": {
    "purpose": "Compare immediate replacement with one authorised recovery attempt followed by replacement on failure. Use Australian dollars excluding GST.",
    "uses": [
      "Which approved route has the lower expected incremental cost per rejected unit?",
      "A positive difference favours recovery on cost only."
    ],
    "users": [
      "Production planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "replace": "Future cost of supplying one accepted replacement, excluding the rejected unit’s original production cost.",
      "dispose": "Incremental handling and disposal cost incurred whenever the rejected unit is scrapped.",
      "credit": "Net value recovered on disposal, assumed identical before and after an unsuccessful attempt.",
      "attempt": "Additional labour, materials and inspection for one attempt, incurred whether it succeeds or fails.",
      "success": "Estimated share of comparable single attempts yielding a fully accepted unit without replacement."
    },
    "outputs": [
      "Replacement route",
      "Expected recovery route",
      "Expected difference",
      "Break-even probability when defined"
    ],
    "method": [
      "Immediate replacement costs replacement plus disposal less salvage.",
      "Recovery costs the attempt plus the failure probability times immediate replacement. Compare the two routes on equal delivered output.",
      "Example. Replacement costs A$48 net. Recovery costs A$12 plus 20% of A$48, giving A$21.60 and a difference of A$26.40."
    ],
    "interpret": [
      "A positive difference favours recovery on cost only.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "Assumes identical disposal terms after failure and one attempt. Excludes GST, sunk costs and unpriced risk. Quality approval governs eligibility.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "Minitab, What are throughput yield and rolled throughput yield, https://support.minitab.com/en-us/minitab/help-and-how-to/quality-and-process-improvement/six-sigma/supporting-topics/what-are-throughput-yield-ytp-and-rolled-throughput-yield-yrt/",
      "ASQ, Cost of Quality, https://asq.org/quality-resources/cost-of-quality",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  }
});
