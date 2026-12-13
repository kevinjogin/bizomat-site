// BIZOMAT operational excellence tools
window.WORKOS_GUIDES = Object.assign(window.WORKOS_GUIDES || {}, {
  "maintenance-backlog": {
    "purpose": "Separate blocked work from executable maintenance and compare the ready queue with weekly labour capacity and incoming work.",
    "uses": [
      "How many weeks of ready work are waiting?",
      "Compare each trade separately before combining labour."
    ],
    "users": [
      "Production planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "open": "Remaining labour hours on all approved open jobs at the weekly snapshot.",
      "blocked": "Hours within outstanding work still waiting for parts, access or another prerequisite. Count each job once.",
      "capacity": "Usable labour hours per week assigned to the ready queue after other commitments.",
      "incoming": "Hours becoming ready per week including releases from previously blocked work.",
      "goal": "Maximum whole weeks of ready work desired at the snapshot. Use your own planning limit."
    },
    "outputs": [
      "Ready hours",
      "Weeks of cover",
      "Weekly net reduction",
      "Time to clear when feasible"
    ],
    "method": [
      "Subtract blocked hours from all outstanding hours. Divide the ready hours by weekly capacity for cover.",
      "For clearance deduct new ready hours from capacity. If the difference is zero or negative a positive queue cannot clear at these rates.",
      "Example. 240 ready hours cover three weeks at 80 hours per week. With 60 hours entering each week the queue takes twelve weeks to clear."
    ],
    "interpret": [
      "Compare each trade separately before combining labour.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "Assumes steady arrivals and interchangeable capacity within one trade. Clearance concerns ready work only.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "Reliabilityweb, Backlog, https://reliabilityweb.com/tips/article/backlog",
      "EPRI, Best Practice Guideline for Maintenance Planning and Scheduling, https://restservice.epri.com/publicdownload/000000000001000320/0/Product",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "maintenance-schedule-compliance": {
    "purpose": "Compare completed scheduled work by job count and by estimated hours. Keep late additions outside the original plan.",
    "uses": [
      "How much of the original weekly maintenance plan was finished?",
      "A lower hours percentage can reveal large unfinished jobs."
    ],
    "users": [
      "Production planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "jobs": "Distinct jobs in the frozen plan before the week began, including jobs later deferred.",
      "done": "Original jobs fully accepted by the weekly cut off, excluding work added during the week.",
      "hours": "Total baseline labour estimates for every job in the frozen plan.",
      "earned": "Original estimates for the completed scheduled jobs only. Exclude actual time and partial credit.",
      "goal": "Required percentage of the original scheduled jobs completed within the agreed week."
    },
    "outputs": [
      "Job compliance",
      "Hours compliance",
      "Deferred jobs",
      "Unfinished estimated hours"
    ],
    "method": [
      "Divide completed scheduled jobs by the frozen job count.",
      "Divide completed estimates by frozen estimated hours. Compare the job percentage with the target.",
      "Example. 16 of 20 jobs give 80% compliance. Those jobs account for 56 of 80 estimated hours or 70%."
    ],
    "interpret": [
      "A lower hours percentage can reveal large unfinished jobs.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "Each scheduled job must carry a positive original labour estimate. Job completion is all or nothing.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "Reliabilityweb, Backlog, https://reliabilityweb.com/tips/article/backlog",
      "EPRI, Best Practice Guideline for Maintenance Planning and Scheduling, https://restservice.epri.com/publicdownload/000000000001000320/0/Product",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "emergency-maintenance-ratio": {
    "purpose": "Combine internal and contractor hours on the same basis and distinguish emergencies from the remaining maintenance effort.",
    "uses": [
      "How much maintenance labour went to emergencies?",
      "Investigate the underlying work mix before attributing a higher ratio to more breakdowns."
    ],
    "users": [
      "Production planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "staff": "All recorded internal maintenance labour hours including internal emergency work.",
      "urgent": "Hours within internal maintenance that meet the agreed emergency definition.",
      "external": "Total contractor maintenance labour including emergency attendance for the same period.",
      "callout": "Contractor hours within the total that qualified as immediate emergency work.",
      "goal": "Maximum share of combined recorded labour allowed by your local review threshold."
    },
    "outputs": [
      "Total labour",
      "Emergency labour",
      "Other hours",
      "Emergency share"
    ],
    "method": [
      "Add internal and contractor emergency hours and divide by the sum of both maintenance totals.",
      "Subtract emergency hours from total hours to find the remainder. Compare the share with the limit.",
      "Example. 24 emergency hours in 120 maintenance hours give 20%, five percentage points above a 15% limit."
    ],
    "interpret": [
      "Investigate the underlying work mix before attributing a higher ratio to more breakdowns.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "Other maintenance includes non-emergency reactive work. A low ratio alone cannot establish reliability.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "Reliabilityweb, Backlog, https://reliabilityweb.com/tips/article/backlog",
      "EPRI, Best Practice Guideline for Maintenance Planning and Scheduling, https://restservice.epri.com/publicdownload/000000000001000320/0/Product",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "otif-calculator": {
    "purpose": "Calculate on time in full performance and reconcile orders that missed both the delivery window and the quantity requirement.",
    "uses": [
      "What proportion of due orders met both delivery conditions?",
      "Match order identifiers before entering the overlap."
    ],
    "users": [
      "Production planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "orders": "Distinct customer orders due in the period, including overdue orders still open at review.",
      "late": "Due orders missing the agreed delivery window, including those also short.",
      "short": "Due orders incomplete at the stated review cut off, including those also outside the window.",
      "both": "Distinct order identifiers present in both failure lists. Count each once.",
      "goal": "Minimum percentage of due orders meeting both conditions under the agreed customer rule."
    },
    "outputs": [
      "OTIF percentage",
      "Passing orders",
      "Timing only",
      "Quantity only",
      "Both failures",
      "Gap to target"
    ],
    "method": [
      "Add timing and quantity failures then subtract their overlap once.",
      "Subtract distinct misses from orders due and divide by orders due. Round the required passing count upwards.",
      "Example. Eight timing misses and six quantity misses share three orders. Eleven distinct misses leave 89 of 100 passing."
    ],
    "interpret": [
      "Match order identifiers before entering the overlap.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "Use one frozen due population and a documented rule for split deliveries. Customer definitions can vary.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "McKinsey, Defining on-time in-full in the consumer sector, https://www.mckinsey.com/capabilities/operations/our-insights/defining-on-time-in-full-in-the-consumer-sector",
      "Mindpera, Fill rate calculation, https://www.mindpera.com/en/guides/fill-rate-and-service-level",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "order-fill-rate": {
    "purpose": "Compare first shipment unit fill with the proportion of complete orders. Limit credit separately on each order line.",
    "uses": [
      "How much requested quantity was filled on the first shipment?",
      "Compare both rates to identify many small shortages."
    ],
    "users": [
      "Production planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "orders": "Distinct approved orders in the first shipment review. Each must request at least one unit.",
      "complete": "Orders receiving every requested line in full on the first shipment.",
      "units": "Original requested quantity across all orders in the same unit of measure.",
      "filled": "Accepted units credited on the first shipment after capping each line at its own requested quantity.",
      "goal": "Minimum first shipment unit percentage for the selected order population."
    },
    "outputs": [
      "Unit fill",
      "Complete order fill",
      "Short units",
      "Incomplete orders"
    ],
    "method": [
      "Divide credited units by requested units and completed orders by requested orders independently.",
      "Use the unit percentage for the target. Exclude later recoveries and surplus units from first shipment credit.",
      "Example. 980 of 1,000 units give 98% unit fill while 94 complete orders from 100 give 94% order fill."
    ],
    "interpret": [
      "Compare both rates to identify many small shortages.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "Whole units only. Later receipts can clear shortages without revising first shipment performance.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "McKinsey, Defining on-time in-full in the consumer sector, https://www.mckinsey.com/capabilities/operations/our-insights/defining-on-time-in-full-in-the-consumer-sector",
      "Mindpera, Fill rate calculation, https://www.mindpera.com/en/guides/fill-rate-and-service-level",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "backlog-recovery": {
    "purpose": "Balance overdue units against incoming demand and available weekly output. Find the smallest constant whole unit increase that meets a chosen deadline.",
    "uses": [
      "How much extra weekly output will clear overdue units by the deadline?",
      "Check dispatch and customer acceptance capacity as well as production."
    ],
    "users": [
      "Production planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "backlog": "Outstanding units already past the agreed delivery date at the start of the plan.",
      "demand": "New units due per week that must also be served throughout recovery.",
      "capacity": "Accepted units available for these orders each week after other commitments.",
      "weeks": "Number of complete weeks allowed to finish old demand and keep new commitments current."
    },
    "outputs": [
      "Required weekly output",
      "Extra weekly units",
      "Projected closing queue",
      "Existing recovery time if feasible"
    ],
    "method": [
      "Add opening overdue units to demand over the window. Divide by weeks and round up to a whole unit.",
      "Compare with existing output. If capacity does not exceed new demand, a positive backlog cannot shrink without a change.",
      "Example. 240 overdue units with 180 new each week require 220 per week for six weeks. Existing output of 200 leaves a weekly gap of twenty."
    ],
    "interpret": [
      "Check dispatch and customer acceptance capacity as well as production.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "Assumes interchangeable whole units and steady weekly demand. A zero opening queue can still grow if output falls short.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "McKinsey, Defining on-time in-full in the consumer sector, https://www.mckinsey.com/capabilities/operations/our-insights/defining-on-time-in-full-in-the-consumer-sector",
      "Mindpera, Fill rate calculation, https://www.mindpera.com/en/guides/fill-rate-and-service-level",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  }
});
