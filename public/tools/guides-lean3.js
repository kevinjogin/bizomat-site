// BIZOMAT operational excellence tools
window.WORKOS_GUIDES = Object.assign(window.WORKOS_GUIDES || {}, {
  "inventory-accuracy": {
    "purpose": "Compare exact record accuracy with tolerance based accuracy using one count per item and location.",
    "uses": [
      "How many stock records match exactly and how many pass a stated tolerance?",
      "Retain the exact figure when tolerance rules change."
    ],
    "users": [
      "Production planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "checked": "Distinct item and location records with a valid first count and a matching ERP snapshot.",
      "exact": "Records where counted quantity equals the ERP quantity without using any tolerance.",
      "within": "Nonmatching records accepted under the stated counting tolerance. Exclude exact matches.",
      "goal": "Minimum percentage required under the tolerance rule for the counted sample."
    },
    "outputs": [
      "Exact accuracy",
      "Accepted accuracy",
      "Nonmatching records",
      "Outside tolerance"
    ],
    "method": [
      "Divide exact matches by distinct records checked.",
      "Add other accepted records once and divide by the same total. Compare the accepted rate with the target.",
      "Example. 188 exact plus six additional passes among 200 records give 94% exact and 97% within tolerance."
    ],
    "interpret": [
      "Retain the exact figure when tolerance rules change.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "An accepted count can still contain a difference. Results describe the sample only.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "Oracle, Defining Cycle Count Classes, https://docs.oracle.com/cd/A60725_05/html/comnls/us/inv/ccclass.htm",
      "Microsoft Learn, Cycle counting, https://learn.microsoft.com/en-us/dynamics365/supply-chain/warehousing/cycle-counting",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "stock-variance": {
    "purpose": "Measure the signed difference for one item in a common unit and estimate its value at a stated standard cost.",
    "uses": [
      "What quantity and value separate a physical count from the ERP balance?",
      "Investigate transfers and unposted receipts before considering an adjustment."
    ],
    "users": [
      "Production planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "book": "Recorded on hand quantity for one stock record at the count cut off.",
      "physical": "Verified quantity in the same base units and stock state at the same time.",
      "cost": "Australian dollars per base unit excluding GST for the selected reporting period.",
      "limit": "Largest absolute difference in pieces that meets the local review rule."
    },
    "outputs": [
      "Signed quantity",
      "Signed value",
      "Absolute value",
      "Relative variance when defined"
    ],
    "method": [
      "Subtract recorded units from counted units and multiply by unit cost.",
      "Compare the absolute difference with tolerance. Relative variance uses recorded stock only when positive.",
      "Example. 476 counted against 500 recorded gives a shortage of 24 and a signed value of negative A$60 at A$2.50 each."
    ],
    "interpret": [
      "Investigate transfers and unposted receipts before considering an adjustment.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "This comparison does not post an adjustment. Cost is an illustrative valuation basis.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "Oracle, Defining Cycle Count Classes, https://docs.oracle.com/cd/A60725_05/html/comnls/us/inv/ccclass.htm",
      "Microsoft Learn, Cycle counting, https://learn.microsoft.com/en-us/dynamics365/supply-chain/warehousing/cycle-counting",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "cycle-counting-planner": {
    "purpose": "Plan first counts across three ABC classes and check whether daily capacity covers the annual workload.",
    "uses": [
      "How many stock records should the team count each day?",
      "Check the calendar for spacing and location access."
    ],
    "users": [
      "Production planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "a": "Distinct active records assigned exclusively to the highest frequency class.",
      "fa": "Scheduled first counts for each class A record during the planning year.",
      "b": "Active records assigned to the middle class, excluding all class A and C records.",
      "fb": "Number of planned visits to each class B record in one year.",
      "c": "Remaining active records scheduled for counting in the lowest frequency class.",
      "fc": "Number of first counts required for each class C record in the year.",
      "days": "Working days available for first counts after planned closures and training.",
      "slots": "Number of first counts possible per day after reserving time for investigations and recounts."
    },
    "outputs": [
      "Annual visits by class",
      "Daily average",
      "Daily capacity required",
      "Annual spare slots"
    ],
    "method": [
      "Multiply each class population by its annual frequency and sum the visits.",
      "Divide total visits by count days and round up for the minimum uniform daily capacity.",
      "Example. 720 A visits plus 720 B visits and 360 C visits need 1,800 slots over 240 days. Alternate seven and eight counts."
    ],
    "interpret": [
      "Check the calendar for spacing and location access.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "Assumes at most one first count per record per day and equal effort per visit. This is a capacity check, not a dated schedule.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "Oracle, Defining Cycle Count Classes, https://docs.oracle.com/cd/A60725_05/html/comnls/us/inv/ccclass.htm",
      "Microsoft Learn, Cycle counting, https://learn.microsoft.com/en-us/dynamics365/supply-chain/warehousing/cycle-counting",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "kanban-cards": {
    "purpose": "Size one card per full container with a signal sent as soon as a container is opened.",
    "uses": [
      "How many circulating cards cover demand during replenishment?",
      "Verify the signal event before sizing."
    ],
    "users": [
      "Production planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "rate": "Whole pieces used in one operating hour on the selected production line.",
      "lead": "Minutes from opening a container and sending its signal until its replacement is usable.",
      "buffer": "Extra percentage of expected lead time consumption allowed for variation in this example.",
      "size": "Usable pieces in a standard full container linked to one card.",
      "current": "Active cards assigned to this loop, including any signals currently being replenished."
    },
    "outputs": [
      "Lead demand",
      "Protected demand",
      "Required cards",
      "Authorised pieces",
      "Card shortfall"
    ],
    "method": [
      "Multiply hourly use by lead minutes divided by sixty. Apply the percentage allowance once.",
      "Divide protected demand by pieces per container and round upwards. Compare with active cards.",
      "Example. 120 per hour over 75 minutes uses 150 pieces. With 20% allowance the loop needs 180 pieces or six containers of thirty."
    ],
    "interpret": [
      "Verify the signal event before sizing.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "Assumes immediate signalling on opening, stable demand and reusable full containers. Empty bin signals need a different allowance.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "Lean Enterprise Institute, Material Handling, https://www.lean.org/lexicon-terms/material-handling/",
      "Lean Enterprise Institute, Paced Withdrawal, https://www.lean.org/lexicon-terms/paced-withdrawal/",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "two-bin-replenishment": {
    "purpose": "Size the reserve bin for the interval from the first bin becoming empty to a usable replacement, allowing for whole packs.",
    "uses": [
      "How many pieces must each of two equal bins hold?",
      "Compare the current bin with the rounded requirement."
    ],
    "users": [
      "Production planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "rate": "Pieces consumed in each operating hour while the first empty bin is replenished.",
      "lead": "Elapsed minutes from the empty signal to the first bin being usable again.",
      "reserve": "Additional pieces to retain after expected lead time consumption in the second bin.",
      "pack": "Smallest permitted refill multiple in whole pieces for this item.",
      "current": "Quantity currently loaded into each of the two identical bins."
    },
    "outputs": [
      "Lead demand",
      "Packs per bin",
      "Pieces per bin",
      "Full pair",
      "Cover minutes"
    ],
    "method": [
      "Add reserve pieces to hourly use multiplied by elapsed minutes divided by sixty.",
      "Round up to whole refill packs for one bin and double for the full pair.",
      "Example. Ninety pieces of expected use plus fifteen reserve need six packs of twenty per bin or 240 pieces for the pair."
    ],
    "interpret": [
      "Compare the current bin with the rounded requirement.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "Uses two equal bins with one bin remaining at the empty signal. Confirm physical fit independently.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "Lean Enterprise Institute, Material Handling, https://www.lean.org/lexicon-terms/material-handling/",
      "Lean Enterprise Institute, Paced Withdrawal, https://www.lean.org/lexicon-terms/paced-withdrawal/",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "milk-run-planner": {
    "purpose": "Check shift demand, trip capacity, time between visits and circuit duration for one evenly spaced delivery route.",
    "uses": [
      "Can one internal route deliver the required containers before the next service deadline?",
      "Check the busiest individual stop as well as the aggregate load."
    ],
    "users": [
      "Production planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "bins": "Full container deliveries required during the shift across all stops on one circuit.",
      "slots": "Usable outbound container positions per circuit after accounting for any shared space.",
      "shift": "Continuous available route minutes for the shift after excluded periods.",
      "interval": "Longest permitted time in minutes between successive visits to the same stop.",
      "trip": "Observed minutes for a full round including loading, service, returns and turnaround."
    },
    "outputs": [
      "Required rounds",
      "Planned spacing",
      "Planned slots",
      "Time margin",
      "Maximum complete circuits"
    ],
    "method": [
      "Round up the trips required by container demand and by maximum spacing separately. Take the larger count.",
      "Divide shift minutes by that count for even spacing. One circuit must fit inside each interval.",
      "Example. 96 containers require twelve loads of eight. A thirty minute service interval over 480 minutes requires sixteen rounds. A 24 minute circuit fits."
    ],
    "interpret": [
      "Check the busiest individual stop as well as the aggregate load.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "A repeating route with even demand is assumed. Slot arithmetic cannot verify physical loading, handling or local operating rules.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "Lean Enterprise Institute, Material Handling, https://www.lean.org/lexicon-terms/material-handling/",
      "Lean Enterprise Institute, Paced Withdrawal, https://www.lean.org/lexicon-terms/paced-withdrawal/",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  }
});
