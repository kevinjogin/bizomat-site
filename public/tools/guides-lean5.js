// BIZOMAT operational excellence tools
window.WORKOS_GUIDES = Object.assign(window.WORKOS_GUIDES || {}, {
  "batch-traceability": {
    "purpose": "Combine verified and uncertain production runs and reconcile overlapping serial ranges.",
    "uses": [
      "How many finished units need review across three runs?",
      "Trace identity before removing duplicates."
    ],
    "users": [
      "Inventory planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "a": "Distinct finished serials linked to the component lot in the first run.",
      "b": "Distinct finished serials linked in the second run before removing reworked units.",
      "both": "Finished units recorded in both A and B after rework. Count the intersection only.",
      "unknown": "Distinct additional units from a mixed run that cannot yet be ruled out. Exclude all A and B serials."
    },
    "outputs": [
      "Linked units",
      "Uncertain units",
      "Review population"
    ],
    "method": [
      "Add both linked counts and subtract their shared serials once.",
      "Add distinct unresolved units to obtain the review population.",
      "Example. 5,200 plus 4,800 less 200 gives 9,800 linked. Another 2,200 bring the review to 12,000."
    ],
    "interpret": [
      "Trace identity before removing duplicates.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "Requires known intersections. Does not determine affected product scope or release any goods.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "GS1, What is the GS1 Traceability Standard?, https://support.gs1.org/support/solutions/articles/43000734535-what-is-the-gs1-traceability-standard-",
      "Microsoft Learn, Item Tracing, https://learn.microsoft.com/en-us/dynamics365/business-central/application/base-application/page/microsoft.inventory.tracking.item-tracing",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "recall-reconciliation": {
    "purpose": "Reconcile distinct current states against a fixed review population without counting returned stock twice.",
    "uses": [
      "How many units remain outside recorded control?",
      "Move each returned serial out of its previous holding category."
    ],
    "users": [
      "Inventory planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "total": "Unique finished units in the approved exercise population.",
      "held": "Units still at the factory under verified hold excluding all returns.",
      "returned": "Units physically recovered from external locations and recorded separately from source holds.",
      "remote": "Units still controlled at other sites with current written evidence and no return yet."
    },
    "outputs": [
      "Controlled units",
      "Unresolved units",
      "Control coverage"
    ],
    "method": [
      "Sum three mutually exclusive current states.",
      "Subtract controlled units from the review population and divide controlled units by the population for coverage.",
      "Example. 11,400 of 12,000 are controlled. The remaining balance is 600."
    ],
    "interpret": [
      "Move each returned serial out of its previous holding category.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "A balanced quantity does not close a recall. Use the responsible team and applicable procedures.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "GS1, What is the GS1 Traceability Standard?, https://support.gs1.org/support/solutions/articles/43000734535-what-is-the-gs1-traceability-standard-",
      "Microsoft Learn, Item Tracing, https://learn.microsoft.com/en-us/dynamics365/business-central/application/base-application/page/microsoft.inventory.tracking.item-tracing",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "mock-recall-performance": {
    "purpose": "Check the verified record count and elapsed time against two independent exercise goals.",
    "uses": [
      "Did the exercise meet both evidence and timing targets?",
      "Log the first checkpoint meeting both goals."
    ],
    "users": [
      "Inventory planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "total": "Number of distinct serial records requested at exercise start.",
      "found": "Requested records with a verified chain to their latest known destination at the checkpoint.",
      "minutes": "Minutes from exercise start to the checkpoint including waiting time.",
      "limit": "Maximum elapsed minutes agreed for this simulation.",
      "goal": "Minimum percentage of requested records that must be verified by the checkpoint."
    },
    "outputs": [
      "Coverage",
      "Unverified records",
      "Time margin"
    ],
    "method": [
      "Divide verified records by requested records.",
      "Compare coverage and elapsed time separately. Both must meet their targets.",
      "Example. 11,880 records give 99 percent coverage in 105 minutes. The 90 minute goal was missed by 15 minutes."
    ],
    "interpret": [
      "Log the first checkpoint meeting both goals.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "Exercise goals are illustrative and do not establish compliance or product control.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "GS1, What is the GS1 Traceability Standard?, https://support.gs1.org/support/solutions/articles/43000734535-what-is-the-gs1-traceability-standard-",
      "Microsoft Learn, Item Tracing, https://learn.microsoft.com/en-us/dynamics365/business-central/application/base-application/page/microsoft.inventory.tracking.item-tracing",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "warranty-claim-rate": {
    "purpose": "Compare claim events with unique failed units for shipments observed over a common service period.",
    "uses": [
      "How often do claims and distinct confirmed failures occur in the same cohort?",
      "Keep a separate count of units and events."
    ],
    "users": [
      "Inventory planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "sold": "Distinct units shipped with equal follow up and a consistent warranty scope.",
      "claims": "Distinct accepted claim cases after removing administrative duplicates. Repeat faults may create new events.",
      "failed": "Distinct confirmed failed units across those cases. Each case here relates to one unit."
    },
    "outputs": [
      "Claim rate",
      "Failed unit percentage",
      "Failed units per million",
      "Repeat events"
    ],
    "method": [
      "Divide claim events by shipments and multiply by 100.",
      "Divide unique failed units by shipments and multiply by one million.",
      "Example. 350 cases on 50,000 units give 0.7 claims per hundred. 320 failed units give 6,400 failures per million shipped."
    ],
    "interpret": [
      "Keep a separate count of units and events.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "One confirmed unit per claim event. Repeat events can push the event rate above 100 per hundred.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "ASQ, Cost of Quality, https://asq.org/quality-resources/cost-of-quality",
      "Microsoft Learn, Process returns or cancellations, https://learn.microsoft.com/en-us/dynamics365/business-central/purchasing-how-process-purchase-returns-cancellations",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "poor-quality-cost": {
    "purpose": "Combine separate cost buckets and remove identified overlap between return handling and warranty costs.",
    "uses": [
      "What did internal and external failures cost this period?",
      "Reconcile shared invoice lines before adding subtotals."
    ],
    "users": [
      "Inventory planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "scrap": "Net material and conversion cost lost on scrapped units after salvage. Exclude rework recorded separately.",
      "rework": "Additional internal correction labour and materials excluding scrap and routine inspection.",
      "returns": "Total external freight and processing cost associated with returned products.",
      "warranty": "Gross replacement and service expense before supplier recoveries including any duplicated return entries.",
      "overlap": "Identical charges included in both return handling and warranty expense supported by matched transaction IDs."
    },
    "outputs": [
      "Internal losses",
      "External losses",
      "Total failure costs"
    ],
    "method": [
      "Add scrap and rework for internal losses.",
      "Add returns and warranty then deduct their intersection once. Combine both subtotals.",
      "Example. AUD 6,000 internal plus AUD 10,500 external gives AUD 16,500."
    ],
    "interpret": [
      "Reconcile shared invoice lines before adding subtotals.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "Australian dollars excluding GST. Only the specified overlap is supported. Excludes prevention and appraisal.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "ASQ, Cost of Quality, https://asq.org/quality-resources/cost-of-quality",
      "Microsoft Learn, Process returns or cancellations, https://learn.microsoft.com/en-us/dynamics365/business-central/purchasing-how-process-purchase-returns-cancellations",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  },
  "supplier-cost-recovery": {
    "purpose": "Track eligibility, approval, settled cash and applied credits separately for one supplier case.",
    "uses": [
      "How much of a supplier claim is still awaiting approval or settlement?",
      "Verify settlement references before closing the case."
    ],
    "users": [
      "Inventory planners",
      "Improvement teams",
      "Quality engineers"
    ],
    "inputs": {
      "gross": "Total recorded loss linked to the case before exclusions and any settlements.",
      "excluded": "Loss outside the agreed claim scope or without supporting evidence.",
      "approved": "Part of the eligible request confirmed by the supplier in writing.",
      "cash": "Verified payments received against this approval excluding amounts already applied as credits.",
      "credit": "Credit notes actually applied to the account excluding any amount paid in cash."
    },
    "outputs": [
      "Eligible request",
      "Unapproved balance",
      "Settled amount",
      "Approved outstanding",
      "Unsettled request"
    ],
    "method": [
      "Subtract exclusions to obtain the eligible request.",
      "Subtract cash and applied credits from approval. Track the unresolved request separately.",
      "Example. AUD 12,000 eligible and AUD 9,000 approved. AUD 6,500 settled leaves AUD 2,500 approved and AUD 3,000 undecided."
    ],
    "interpret": [
      "Verify settlement references before closing the case.",
      "The example values are fictional. Replace them with records from one consistent observation period."
    ],
    "limitations": [
      "One request in Australian dollars excluding GST. Assumes no rejected portion within the eligible request. Does not establish entitlement.",
      "Use only approved methods and retain all required quality and safety controls."
    ],
    "refs": [
      "ASQ, Cost of Quality, https://asq.org/quality-resources/cost-of-quality",
      "Microsoft Learn, Process returns or cancellations, https://learn.microsoft.com/en-us/dynamics365/business-central/purchasing-how-process-purchase-returns-cancellations",
      "BIZOMAT original classroom comparison. The stated time boundaries, limits and decision rules belong to this example."
    ]
  }
});
