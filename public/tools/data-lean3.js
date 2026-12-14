// BIZOMAT operational excellence tools
window.GOCORE_TOOLS = (window.GOCORE_TOOLS || []).concat([
  {
    "id": "inventory-accuracy",
    "name": "Inventory Accuracy",
    "category": "Inventory",
    "collection": "MAKEOS",
    "question": "How many stock records match exactly and how many pass a stated tolerance?",
    "description": "Compare exact record accuracy with tolerance based accuracy using one count per item and location.",
    "keywords": [
      "MAKEOS",
      "production",
      "record accuracy",
      "cycle counting",
      "location audit"
    ],
    "fields": [
      {
        "key": "checked",
        "label": "Records counted",
        "type": "number",
        "unit": "records",
        "default": 200.0,
        "min": 1,
        "max": 1000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "exact",
        "label": "Exact matches",
        "type": "number",
        "unit": "records",
        "default": 188.0,
        "min": 0,
        "max": 1000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "within",
        "label": "Additional records within tolerance",
        "type": "number",
        "unit": "records",
        "default": 6.0,
        "min": 0,
        "max": 1000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "goal",
        "label": "Accuracy target",
        "type": "number",
        "unit": "%",
        "default": 95.0,
        "min": 0,
        "max": 100,
        "integer": false,
        "step": "any",
        "sens": true
      }
    ]
  },
  {
    "id": "stock-variance",
    "name": "Stock Variance",
    "category": "Inventory",
    "collection": "MAKEOS",
    "question": "What quantity and value separate a physical count from the ERP balance?",
    "description": "Measure the signed difference for one item in a common unit and estimate its value at a stated standard cost.",
    "keywords": [
      "MAKEOS",
      "production",
      "physical stock",
      "adjustment value",
      "stocktake"
    ],
    "fields": [
      {
        "key": "book",
        "label": "ERP quantity",
        "type": "number",
        "unit": "units",
        "default": 500.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "physical",
        "label": "Physical quantity",
        "type": "number",
        "unit": "units",
        "default": 476.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "cost",
        "label": "Standard cost per unit",
        "type": "number",
        "unit": "AUD",
        "default": 2.5,
        "min": 0,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "limit",
        "label": "Allowed difference",
        "type": "number",
        "unit": "units",
        "default": 2.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      }
    ]
  },
  {
    "id": "cycle-counting-planner",
    "name": "Cycle Counting Planner",
    "category": "Inventory",
    "collection": "MAKEOS",
    "question": "How many stock records should the team count each day?",
    "description": "Plan first counts across three ABC classes and check whether daily capacity covers the annual workload.",
    "keywords": [
      "MAKEOS",
      "production",
      "ABC classes",
      "count workload",
      "inventory audit"
    ],
    "fields": [
      {
        "key": "a",
        "label": "Class A records",
        "type": "number",
        "unit": "records",
        "default": 60.0,
        "min": 0,
        "max": 1000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "fa",
        "label": "A counts per year",
        "type": "number",
        "unit": "per year",
        "default": 12.0,
        "min": 1,
        "max": 366,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "b",
        "label": "Class B records",
        "type": "number",
        "unit": "records",
        "default": 180.0,
        "min": 0,
        "max": 1000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "fb",
        "label": "B counts per year",
        "type": "number",
        "unit": "per year",
        "default": 4.0,
        "min": 1,
        "max": 366,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "c",
        "label": "Class C records",
        "type": "number",
        "unit": "records",
        "default": 360.0,
        "min": 0,
        "max": 1000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "fc",
        "label": "C counts per year",
        "type": "number",
        "unit": "per year",
        "default": 1.0,
        "min": 1,
        "max": 366,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "days",
        "label": "Available count days",
        "type": "number",
        "unit": "days",
        "default": 240.0,
        "min": 1,
        "max": 366,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "slots",
        "label": "Daily counting capacity",
        "type": "number",
        "unit": "records",
        "default": 8.0,
        "min": 0,
        "max": 1000000,
        "integer": true,
        "step": 1,
        "sens": false
      }
    ]
  },
  {
    "id": "kanban-cards",
    "name": "Kanban Card Calculator",
    "category": "Operations",
    "collection": "MAKEOS",
    "question": "How many circulating cards cover demand during replenishment?",
    "description": "Size one card per full container with a signal sent as soon as a container is opened.",
    "keywords": [
      "MAKEOS",
      "production",
      "pull system",
      "container loop",
      "replenishment"
    ],
    "fields": [
      {
        "key": "rate",
        "label": "Hourly consumption",
        "type": "number",
        "unit": "units per hour",
        "default": 120.0,
        "min": 1,
        "max": 1000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "lead",
        "label": "Signal to refill",
        "type": "number",
        "unit": "min",
        "default": 75.0,
        "min": 0.0001,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "buffer",
        "label": "Demand allowance",
        "type": "number",
        "unit": "%",
        "default": 20.0,
        "min": 0,
        "max": 100,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "size",
        "label": "Pieces per container",
        "type": "number",
        "unit": "units",
        "default": 30.0,
        "min": 1,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "current",
        "label": "Cards in circulation",
        "type": "number",
        "unit": "containers",
        "default": 5.0,
        "min": 0,
        "max": 100000,
        "integer": true,
        "step": 1,
        "sens": false
      }
    ]
  },
  {
    "id": "two-bin-replenishment",
    "name": "Two-Bin Replenishment",
    "category": "Operations",
    "collection": "MAKEOS",
    "question": "How many pieces must each of two equal bins hold?",
    "description": "Size the reserve bin for the interval from the first bin becoming empty to a usable replacement, allowing for whole packs.",
    "keywords": [
      "MAKEOS",
      "production",
      "reserve bin",
      "two bin",
      "pack multiple"
    ],
    "fields": [
      {
        "key": "rate",
        "label": "Consumption per hour",
        "type": "number",
        "unit": "units per hour",
        "default": 120.0,
        "min": 1,
        "max": 1000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "lead",
        "label": "Empty to replacement",
        "type": "number",
        "unit": "min",
        "default": 45.0,
        "min": 0.0001,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "reserve",
        "label": "Extra reserve pieces",
        "type": "number",
        "unit": "units",
        "default": 15.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "pack",
        "label": "Pieces per pack",
        "type": "number",
        "unit": "units",
        "default": 20.0,
        "min": 1,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "current",
        "label": "Present pieces per bin",
        "type": "number",
        "unit": "units",
        "default": 100.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      }
    ]
  },
  {
    "id": "milk-run-planner",
    "name": "Milk Run Planner",
    "category": "Operations",
    "collection": "MAKEOS",
    "question": "Can one internal route deliver the required containers before the next service deadline?",
    "description": "Check shift demand, trip capacity, time between visits and circuit duration for one evenly spaced delivery route.",
    "keywords": [
      "MAKEOS",
      "production",
      "internal logistics",
      "line supply",
      "delivery frequency"
    ],
    "fields": [
      {
        "key": "bins",
        "label": "Containers required",
        "type": "number",
        "unit": "containers",
        "default": 96.0,
        "min": 1,
        "max": 100000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "slots",
        "label": "Delivery slots per trip",
        "type": "number",
        "unit": "containers",
        "default": 8.0,
        "min": 1,
        "max": 100000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "shift",
        "label": "Operating window",
        "type": "number",
        "unit": "min",
        "default": 480.0,
        "min": 0.0001,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "interval",
        "label": "Maximum service interval",
        "type": "number",
        "unit": "min",
        "default": 30.0,
        "min": 0.0001,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "trip",
        "label": "Full circuit duration",
        "type": "number",
        "unit": "min",
        "default": 24.0,
        "min": 0.0001,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      }
    ]
  }
]);
