// BIZOMAT operational excellence tools
window.GOCORE_TOOLS = (window.GOCORE_TOOLS || []).concat([
  {
    "id": "batch-traceability",
    "name": "Batch Traceability Calculator",
    "category": "Operations",
    "collection": "MAKEOS",
    "question": "How many finished units need review across three runs?",
    "description": "Combine verified and uncertain production runs and reconcile overlapping serial ranges.",
    "keywords": [
      "MAKEOS",
      "production",
      "lot genealogy",
      "suspect units",
      "mixed lots"
    ],
    "fields": [
      {
        "key": "a",
        "label": "Run A linked",
        "type": "number",
        "unit": "units",
        "default": 5200.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "b",
        "label": "Run B linked",
        "type": "number",
        "unit": "units",
        "default": 4800.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "both",
        "label": "Serials in both runs",
        "type": "number",
        "unit": "units",
        "default": 200.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "unknown",
        "label": "Additional uncertain units",
        "type": "number",
        "unit": "units",
        "default": 2200.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      }
    ]
  },
  {
    "id": "recall-reconciliation",
    "name": "Recall Reconciliation Calculator",
    "category": "Inventory",
    "collection": "MAKEOS",
    "question": "How many units remain outside recorded control?",
    "description": "Reconcile distinct current states against a fixed review population without counting returned stock twice.",
    "keywords": [
      "MAKEOS",
      "production",
      "returned",
      "contained",
      "control balance"
    ],
    "fields": [
      {
        "key": "total",
        "label": "Review population",
        "type": "number",
        "unit": "units",
        "default": 12000.0,
        "min": 1,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "held",
        "label": "Held at source",
        "type": "number",
        "unit": "units",
        "default": 2400.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "returned",
        "label": "Recovered units",
        "type": "number",
        "unit": "units",
        "default": 3600.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "remote",
        "label": "Confirmed remote holds",
        "type": "number",
        "unit": "units",
        "default": 5400.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      }
    ]
  },
  {
    "id": "mock-recall-performance",
    "name": "Mock Recall Performance Calculator",
    "category": "Operations",
    "collection": "MAKEOS",
    "question": "Did the exercise meet both evidence and timing targets?",
    "description": "Check the verified record count and elapsed time against two independent exercise goals.",
    "keywords": [
      "MAKEOS",
      "production",
      "trace exercise",
      "response time"
    ],
    "fields": [
      {
        "key": "total",
        "label": "Records requested",
        "type": "number",
        "unit": "records",
        "default": 12000.0,
        "min": 1,
        "max": 1000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "found",
        "label": "Verified records",
        "type": "number",
        "unit": "records",
        "default": 11880.0,
        "min": 0,
        "max": 1000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "minutes",
        "label": "Elapsed time",
        "type": "number",
        "unit": "min",
        "default": 105.0,
        "min": 0,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "limit",
        "label": "Time allowed",
        "type": "number",
        "unit": "min",
        "default": 90.0,
        "min": 0.0001,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "goal",
        "label": "Coverage goal",
        "type": "number",
        "unit": "%",
        "default": 99.0,
        "min": 0.0001,
        "max": 100,
        "integer": false,
        "step": "any",
        "sens": true
      }
    ]
  },
  {
    "id": "warranty-claim-rate",
    "name": "Warranty Claim Rate Calculator",
    "category": "Inventory",
    "collection": "MAKEOS",
    "question": "How often do claims and distinct confirmed failures occur in the same cohort?",
    "description": "Compare claim events with unique failed units for shipments observed over a common service period.",
    "keywords": [
      "MAKEOS",
      "production",
      "cohort",
      "failures per million",
      "warranty claims"
    ],
    "fields": [
      {
        "key": "sold",
        "label": "Units in cohort",
        "type": "number",
        "unit": "units",
        "default": 50000.0,
        "min": 1,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "claims",
        "label": "Valid claim events",
        "type": "number",
        "unit": "records",
        "default": 350.0,
        "min": 0,
        "max": 1000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "failed",
        "label": "Unique failed units",
        "type": "number",
        "unit": "units",
        "default": 320.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      }
    ]
  },
  {
    "id": "poor-quality-cost",
    "name": "Cost of Poor Quality Calculator",
    "category": "Inventory",
    "collection": "MAKEOS",
    "question": "What did internal and external failures cost this period?",
    "description": "Combine separate cost buckets and remove identified overlap between return handling and warranty costs.",
    "keywords": [
      "MAKEOS",
      "production",
      "COPQ",
      "internal failure",
      "external failure"
    ],
    "fields": [
      {
        "key": "scrap",
        "label": "Scrap cost",
        "type": "number",
        "unit": "AUD",
        "default": 4200.0,
        "min": 0,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "rework",
        "label": "Rework cost",
        "type": "number",
        "unit": "AUD",
        "default": 1800.0,
        "min": 0,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "returns",
        "label": "Return handling",
        "type": "number",
        "unit": "AUD",
        "default": 1500.0,
        "min": 0,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "warranty",
        "label": "Warranty expense",
        "type": "number",
        "unit": "AUD",
        "default": 9500.0,
        "min": 0,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "overlap",
        "label": "Shared return charges",
        "type": "number",
        "unit": "AUD",
        "default": 500.0,
        "min": 0,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      }
    ]
  },
  {
    "id": "supplier-cost-recovery",
    "name": "Supplier Cost Recovery Calculator",
    "category": "Inventory",
    "collection": "MAKEOS",
    "question": "How much of a supplier claim is still awaiting approval or settlement?",
    "description": "Track eligibility, approval, settled cash and applied credits separately for one supplier case.",
    "keywords": [
      "MAKEOS",
      "production",
      "debit claim",
      "credit note",
      "reimbursement"
    ],
    "fields": [
      {
        "key": "gross",
        "label": "Documented loss",
        "type": "number",
        "unit": "AUD",
        "default": 16500.0,
        "min": 0.0001,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "excluded",
        "label": "Excluded amount",
        "type": "number",
        "unit": "AUD",
        "default": 4500.0,
        "min": 0,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "approved",
        "label": "Approved amount",
        "type": "number",
        "unit": "AUD",
        "default": 9000.0,
        "min": 0,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "cash",
        "label": "Cash received",
        "type": "number",
        "unit": "AUD",
        "default": 2000.0,
        "min": 0,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "credit",
        "label": "Credits applied",
        "type": "number",
        "unit": "AUD",
        "default": 4500.0,
        "min": 0,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      }
    ]
  }
]);
