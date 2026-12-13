// BIZOMAT operational excellence tools
window.GOCORE_TOOLS = (window.GOCORE_TOOLS || []).concat([
  {
    "id": "maintenance-backlog",
    "name": "Maintenance Backlog Calculator",
    "category": "Improvement",
    "collection": "MAKEOS",
    "question": "How many weeks of ready work are waiting?",
    "description": "Separate blocked work from executable maintenance and compare the ready queue with weekly labour capacity and incoming work.",
    "keywords": [
      "MAKEOS",
      "production",
      "maintenance planning",
      "ready work",
      "crew weeks"
    ],
    "fields": [
      {
        "key": "open",
        "label": "Outstanding labour",
        "type": "number",
        "unit": "h",
        "default": 300.0,
        "min": 0,
        "max": 1000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "blocked",
        "label": "Blocked portion",
        "type": "number",
        "unit": "h",
        "default": 60.0,
        "min": 0,
        "max": 1000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "capacity",
        "label": "Weekly capacity",
        "type": "number",
        "unit": "h",
        "default": 80.0,
        "min": 0.0001,
        "max": 1000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "incoming",
        "label": "New ready work",
        "type": "number",
        "unit": "h",
        "default": 60.0,
        "min": 0,
        "max": 1000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "goal",
        "label": "Ready backlog limit",
        "type": "number",
        "unit": "weeks",
        "default": 4.0,
        "min": 0,
        "max": 5200,
        "integer": true,
        "step": 1,
        "sens": false
      }
    ]
  },
  {
    "id": "maintenance-schedule-compliance",
    "name": "Maintenance Schedule Compliance",
    "category": "Operations",
    "collection": "MAKEOS",
    "question": "How much of the original weekly maintenance plan was finished?",
    "description": "Compare completed scheduled work by job count and by estimated hours. Keep late additions outside the original plan.",
    "keywords": [
      "MAKEOS",
      "production",
      "weekly plan",
      "frozen schedule",
      "work orders"
    ],
    "fields": [
      {
        "key": "jobs",
        "label": "Scheduled jobs",
        "type": "number",
        "unit": "jobs",
        "default": 20.0,
        "min": 1,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "done",
        "label": "Completed scheduled jobs",
        "type": "number",
        "unit": "jobs",
        "default": 16.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "hours",
        "label": "Scheduled labour",
        "type": "number",
        "unit": "h",
        "default": 80.0,
        "min": 0.0001,
        "max": 1000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "earned",
        "label": "Completed planned hours",
        "type": "number",
        "unit": "h",
        "default": 56.0,
        "min": 0,
        "max": 1000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "goal",
        "label": "Job compliance target",
        "type": "number",
        "unit": "%",
        "default": 85.0,
        "min": 0,
        "max": 100,
        "integer": false,
        "step": "any",
        "sens": true
      }
    ]
  },
  {
    "id": "emergency-maintenance-ratio",
    "name": "Emergency Maintenance Ratio",
    "category": "Operations",
    "collection": "MAKEOS",
    "question": "How much maintenance labour went to emergencies?",
    "description": "Combine internal and contractor hours on the same basis and distinguish emergencies from the remaining maintenance effort.",
    "keywords": [
      "MAKEOS",
      "production",
      "breakdown work",
      "emergency hours",
      "reactive workload"
    ],
    "fields": [
      {
        "key": "staff",
        "label": "Internal maintenance",
        "type": "number",
        "unit": "h",
        "default": 90.0,
        "min": 0,
        "max": 1000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "urgent",
        "label": "Internal emergencies",
        "type": "number",
        "unit": "h",
        "default": 18.0,
        "min": 0,
        "max": 1000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "external",
        "label": "Contractor maintenance",
        "type": "number",
        "unit": "h",
        "default": 30.0,
        "min": 0,
        "max": 1000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "callout",
        "label": "Contractor emergencies",
        "type": "number",
        "unit": "h",
        "default": 6.0,
        "min": 0,
        "max": 1000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "goal",
        "label": "Emergency share limit",
        "type": "number",
        "unit": "%",
        "default": 15.0,
        "min": 0,
        "max": 100,
        "integer": false,
        "step": "any",
        "sens": true
      }
    ]
  },
  {
    "id": "otif-calculator",
    "name": "OTIF Calculator",
    "category": "Operations",
    "collection": "MAKEOS",
    "question": "What proportion of due orders met both delivery conditions?",
    "description": "Calculate on time in full performance and reconcile orders that missed both the delivery window and the quantity requirement.",
    "keywords": [
      "MAKEOS",
      "production",
      "on time in full",
      "customer delivery",
      "late orders"
    ],
    "fields": [
      {
        "key": "orders",
        "label": "Orders due",
        "type": "number",
        "unit": "orders",
        "default": 100.0,
        "min": 1,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "late",
        "label": "Timing failures",
        "type": "number",
        "unit": "orders",
        "default": 8.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "short",
        "label": "Quantity failures",
        "type": "number",
        "unit": "orders",
        "default": 6.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "both",
        "label": "Failed both tests",
        "type": "number",
        "unit": "orders",
        "default": 3.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "goal",
        "label": "OTIF target",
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
    "id": "order-fill-rate",
    "name": "Order Fill Rate",
    "category": "Operations",
    "collection": "MAKEOS",
    "question": "How much requested quantity was filled on the first shipment?",
    "description": "Compare first shipment unit fill with the proportion of complete orders. Limit credit separately on each order line.",
    "keywords": [
      "MAKEOS",
      "production",
      "unit fill",
      "first shipment",
      "short supply"
    ],
    "fields": [
      {
        "key": "orders",
        "label": "Orders requested",
        "type": "number",
        "unit": "orders",
        "default": 100.0,
        "min": 1,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "complete",
        "label": "Fully filled orders",
        "type": "number",
        "unit": "orders",
        "default": 94.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "units",
        "label": "Units requested",
        "type": "number",
        "unit": "units",
        "default": 1000.0,
        "min": 1,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "filled",
        "label": "Units filled first time",
        "type": "number",
        "unit": "units",
        "default": 980.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "goal",
        "label": "Unit fill target",
        "type": "number",
        "unit": "%",
        "default": 97.0,
        "min": 0,
        "max": 100,
        "integer": false,
        "step": "any",
        "sens": true
      }
    ]
  },
  {
    "id": "backlog-recovery",
    "name": "Backlog Recovery Calculator",
    "category": "Improvement",
    "collection": "MAKEOS",
    "question": "How much extra weekly output will clear overdue units by the deadline?",
    "description": "Balance overdue units against incoming demand and available weekly output. Find the smallest constant whole unit increase that meets a chosen deadline.",
    "keywords": [
      "MAKEOS",
      "production",
      "overdue orders",
      "catch up capacity",
      "weekly demand"
    ],
    "fields": [
      {
        "key": "backlog",
        "label": "Overdue units",
        "type": "number",
        "unit": "units",
        "default": 240.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "demand",
        "label": "New units each week",
        "type": "number",
        "unit": "units",
        "default": 180.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "capacity",
        "label": "Usable weekly output",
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
        "key": "weeks",
        "label": "Recovery window",
        "type": "number",
        "unit": "weeks",
        "default": 6.0,
        "min": 1,
        "max": 5200,
        "integer": true,
        "step": 1,
        "sens": false
      }
    ]
  }
]);
