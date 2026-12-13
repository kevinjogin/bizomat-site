// BIZOMAT operational excellence tools
window.GOCORE_TOOLS = (window.GOCORE_TOOLS || []).concat([
  {
    "id": "smed-changeover-analysis",
    "name": "SMED Changeover Analysis",
    "category": "Improvement",
    "collection": "MAKEOS",
    "question": "How much stopped time can move outside the changeover window?",
    "description": "Separate preparation and follow-up from work that must stay on the stopped path. Account for preparation that finishes late.",
    "keywords": [
      "MAKEOS",
      "production",
      "setup reduction",
      "internal setup",
      "external setup"
    ],
    "fields": [
      {
        "key": "before",
        "label": "Current stopped setup",
        "type": "number",
        "unit": "min",
        "default": 60.0,
        "min": 0.0001,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "prep",
        "label": "Eligible preparation",
        "type": "number",
        "unit": "min",
        "default": 12.0,
        "min": 0,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "available",
        "label": "Advance time available",
        "type": "number",
        "unit": "min",
        "default": 8.0,
        "min": 0,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "after",
        "label": "Eligible follow-up",
        "type": "number",
        "unit": "min",
        "default": 8.0,
        "min": 0,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "goal",
        "label": "Stopped setup target",
        "type": "number",
        "unit": "min",
        "default": 45.0,
        "min": 0,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      }
    ]
  },
  {
    "id": "parallel-setup-time",
    "name": "Parallel Setup Time",
    "category": "Operations",
    "collection": "MAKEOS",
    "question": "When will two independent setup paths both be ready?",
    "description": "Compare sequential setup with two concurrent tasks, including a delayed start on the second path and a shared finish.",
    "keywords": [
      "MAKEOS",
      "production",
      "changeover",
      "concurrent work",
      "critical path"
    ],
    "fields": [
      {
        "key": "start",
        "label": "Common opening",
        "type": "number",
        "unit": "min",
        "default": 8.0,
        "min": 0,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "a",
        "label": "Path A duration",
        "type": "number",
        "unit": "min",
        "default": 16.0,
        "min": 0,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "b",
        "label": "Path B duration",
        "type": "number",
        "unit": "min",
        "default": 11.0,
        "min": 0,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "delay",
        "label": "Path B start delay",
        "type": "number",
        "unit": "min",
        "default": 0.0,
        "min": 0,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "end",
        "label": "Common finish",
        "type": "number",
        "unit": "min",
        "default": 5.0,
        "min": 0,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "goal",
        "label": "Setup target",
        "type": "number",
        "unit": "min",
        "default": 30.0,
        "min": 0,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      }
    ]
  },
  {
    "id": "first-good-part-time",
    "name": "First Good Part Time",
    "category": "Operations",
    "collection": "MAKEOS",
    "question": "How long until the first accepted unit is available for release?",
    "description": "Separate machine readiness, rejected trials, the successful cycle and final approval from the last accepted unit of the previous job.",
    "keywords": [
      "MAKEOS",
      "production",
      "changeover",
      "first article",
      "restart",
      "approval"
    ],
    "fields": [
      {
        "key": "ready",
        "label": "Stop to ready",
        "type": "number",
        "unit": "min",
        "default": 29.0,
        "min": 0,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "failed",
        "label": "Unsuccessful trials",
        "type": "number",
        "unit": "units",
        "default": 2.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "retry",
        "label": "Average failed attempt",
        "type": "number",
        "unit": "min",
        "default": 2.0,
        "min": 0,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "cycle",
        "label": "Accepted cycle",
        "type": "number",
        "unit": "min",
        "default": 3.0,
        "min": 0.0001,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "approval",
        "label": "Final approval wait",
        "type": "number",
        "unit": "min",
        "default": 5.0,
        "min": 0,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "goal",
        "label": "Release target",
        "type": "number",
        "unit": "min",
        "default": 42.0,
        "min": 0,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      }
    ]
  },
  {
    "id": "rolled-throughput-yield",
    "name": "Rolled Throughput Yield",
    "category": "Quality",
    "collection": "MAKEOS",
    "question": "How many starts are expected to clear three stages without correction?",
    "description": "Multiply conditional first-pass yields on a single serial route. Show expected losses at the stage where a unit first needs attention.",
    "keywords": [
      "MAKEOS",
      "production",
      "RTY",
      "first pass yield",
      "defect free route"
    ],
    "fields": [
      {
        "key": "starts",
        "label": "Route starts",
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
        "key": "a",
        "label": "First stage yield",
        "type": "number",
        "unit": "%",
        "default": 96.0,
        "min": 0,
        "max": 100,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "b",
        "label": "Second stage yield",
        "type": "number",
        "unit": "%",
        "default": 95.0,
        "min": 0,
        "max": 100,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "c",
        "label": "Third stage yield",
        "type": "number",
        "unit": "%",
        "default": 98.0,
        "min": 0,
        "max": 100,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "goal",
        "label": "Route yield target",
        "type": "number",
        "unit": "%",
        "default": 90.0,
        "min": 0,
        "max": 100,
        "integer": false,
        "step": "any",
        "sens": true
      }
    ]
  },
  {
    "id": "rework-capacity-loss",
    "name": "Rework Capacity Loss",
    "category": "Operations",
    "collection": "MAKEOS",
    "question": "How much of one station’s available time goes to repeat work?",
    "description": "Count initial returns and additional visits separately. Convert occupied hours into equivalent normal cycles at the same resource.",
    "keywords": [
      "MAKEOS",
      "production",
      "repeat visits",
      "hidden factory",
      "lost hours"
    ],
    "fields": [
      {
        "key": "units",
        "label": "Units returned",
        "type": "number",
        "unit": "units",
        "default": 100.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "extra",
        "label": "Additional visits",
        "type": "number",
        "unit": "units",
        "default": 20.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "minutes",
        "label": "Minutes per visit",
        "type": "number",
        "unit": "min",
        "default": 8.0,
        "min": 0.0001,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "hours",
        "label": "Available station hours",
        "type": "number",
        "unit": "h",
        "default": 40.0,
        "min": 0.0001,
        "max": 1000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "cycle",
        "label": "Normal cycle",
        "type": "number",
        "unit": "min",
        "default": 2.0,
        "min": 0.0001,
        "max": 100000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "goal",
        "label": "Rework share ceiling",
        "type": "number",
        "unit": "%",
        "default": 35.0,
        "min": 0,
        "max": 100,
        "integer": false,
        "step": "any",
        "sens": true
      }
    ]
  },
  {
    "id": "rework-versus-scrap",
    "name": "Rework versus Scrap",
    "category": "Improvement",
    "collection": "MAKEOS",
    "question": "Which approved route has the lower expected incremental cost per rejected unit?",
    "description": "Compare immediate replacement with one authorised recovery attempt followed by replacement on failure. Use Australian dollars excluding GST.",
    "keywords": [
      "MAKEOS",
      "production",
      "replacement cost",
      "salvage",
      "recovery",
      "expected cost"
    ],
    "fields": [
      {
        "key": "replace",
        "label": "Replacement cost",
        "type": "number",
        "unit": "AUD",
        "default": 50.0,
        "min": 0,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "dispose",
        "label": "Disposal cost",
        "type": "number",
        "unit": "AUD",
        "default": 3.0,
        "min": 0,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "credit",
        "label": "Salvage credit",
        "type": "number",
        "unit": "AUD",
        "default": 5.0,
        "min": 0,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "attempt",
        "label": "Recovery attempt cost",
        "type": "number",
        "unit": "AUD",
        "default": 12.0,
        "min": 0,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "success",
        "label": "Successful recovery",
        "type": "number",
        "unit": "%",
        "default": 80.0,
        "min": 0,
        "max": 100,
        "integer": false,
        "step": "any",
        "sens": true
      }
    ]
  }
]);
