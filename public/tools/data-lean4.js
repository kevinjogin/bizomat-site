// BIZOMAT operational excellence tools
window.GOCORE_TOOLS = (window.GOCORE_TOOLS || []).concat([
  {
    "id": "production-kit-availability",
    "name": "Production Kit Availability",
    "category": "Operations",
    "collection": "MAKEOS",
    "question": "How many complete kits can three component balances support?",
    "description": "Check a three component bill against usable stock and find the component limiting complete production kits.",
    "keywords": [
      "MAKEOS",
      "production",
      "buildable quantity",
      "assembly kits",
      "limiting part"
    ],
    "fields": [
      {
        "key": "plan",
        "label": "Assemblies planned",
        "type": "number",
        "unit": "units",
        "default": 500.0,
        "min": 1,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "a",
        "label": "Component A available",
        "type": "number",
        "unit": "units",
        "default": 520.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "pa",
        "label": "A per assembly",
        "type": "number",
        "unit": "units",
        "default": 1.0,
        "min": 1,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "b",
        "label": "Component B available",
        "type": "number",
        "unit": "units",
        "default": 841.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "pb",
        "label": "B per assembly",
        "type": "number",
        "unit": "units",
        "default": 2.0,
        "min": 1,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "c",
        "label": "Component C available",
        "type": "number",
        "unit": "units",
        "default": 510.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "pc",
        "label": "C per assembly",
        "type": "number",
        "unit": "units",
        "default": 1.0,
        "min": 1,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      }
    ]
  },
  {
    "id": "material-shortage",
    "name": "Material Shortage Calculator",
    "category": "Inventory",
    "collection": "MAKEOS",
    "question": "How many more pieces must be secured by the production cut off?",
    "description": "Balance one component requirement against stock, exclusions and eligible receipts. Round a positive gap to the supplier pack.",
    "keywords": [
      "MAKEOS",
      "production",
      "production orders",
      "purchase multiple",
      "component deficit"
    ],
    "fields": [
      {
        "key": "plan",
        "label": "Order quantity",
        "type": "number",
        "unit": "units",
        "default": 500.0,
        "min": 1,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "per",
        "label": "Pieces per assembly",
        "type": "number",
        "unit": "units",
        "default": 2.0,
        "min": 1,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "stock",
        "label": "Stock recorded",
        "type": "number",
        "unit": "units",
        "default": 900.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "blocked",
        "label": "Excluded pieces",
        "type": "number",
        "unit": "units",
        "default": 59.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "due",
        "label": "Eligible receipts",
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
        "key": "pack",
        "label": "Order multiple",
        "type": "number",
        "unit": "units",
        "default": 25.0,
        "min": 1,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      }
    ]
  },
  {
    "id": "production-readiness",
    "name": "Production Readiness Score",
    "category": "Operations",
    "collection": "MAKEOS",
    "question": "Which production prerequisites are still incomplete?",
    "description": "Compare complete kits, qualified labour hours, tooling checks and required approvals. Keep every incomplete area visible.",
    "keywords": [
      "MAKEOS",
      "production",
      "labour cover",
      "tooling checks",
      "release review"
    ],
    "fields": [
      {
        "key": "plan",
        "label": "Planned units",
        "type": "number",
        "unit": "units",
        "default": 500.0,
        "min": 1,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "kits",
        "label": "Complete kits",
        "type": "number",
        "unit": "units",
        "default": 420.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "need",
        "label": "Labour required",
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
        "key": "hours",
        "label": "Labour available",
        "type": "number",
        "unit": "h",
        "default": 80.0,
        "min": 0,
        "max": 1000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "checks",
        "label": "Tooling checks required",
        "type": "number",
        "unit": "units",
        "default": 4.0,
        "min": 1,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "passed",
        "label": "Tooling checks passed",
        "type": "number",
        "unit": "units",
        "default": 4.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "approvals",
        "label": "Approvals required",
        "type": "number",
        "unit": "units",
        "default": 2.0,
        "min": 1,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "signed",
        "label": "Approvals recorded",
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
    "id": "inventory-ageing",
    "name": "Inventory Ageing Analysis",
    "category": "Inventory",
    "collection": "MAKEOS",
    "question": "How much stock value is over ninety days old?",
    "description": "Group up to four receipt lots by elapsed age. Show the value and share requiring an age review.",
    "keywords": [
      "MAKEOS",
      "production",
      "age buckets",
      "stock age",
      "inventory review"
    ],
    "fields": [
      {
        "key": "a",
        "label": "Lot A age",
        "type": "number",
        "unit": "days",
        "default": 15.0,
        "min": 0,
        "max": 100000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "va",
        "label": "Lot A value",
        "type": "number",
        "unit": "AUD",
        "default": 125000.0,
        "min": 0,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "b",
        "label": "Lot B age",
        "type": "number",
        "unit": "days",
        "default": 60.0,
        "min": 0,
        "max": 100000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "vb",
        "label": "Lot B value",
        "type": "number",
        "unit": "AUD",
        "default": 80000.0,
        "min": 0,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "c",
        "label": "Lot C age",
        "type": "number",
        "unit": "days",
        "default": 120.0,
        "min": 0,
        "max": 100000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "vc",
        "label": "Lot C value",
        "type": "number",
        "unit": "AUD",
        "default": 30000.0,
        "min": 0,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "d",
        "label": "Lot D age",
        "type": "number",
        "unit": "days",
        "default": 210.0,
        "min": 0,
        "max": 100000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "vd",
        "label": "Lot D value",
        "type": "number",
        "unit": "AUD",
        "default": 15000.0,
        "min": 0,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "goal",
        "label": "Review threshold",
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
    "id": "excess-stock",
    "name": "Excess Stock Calculator",
    "category": "Inventory",
    "collection": "MAKEOS",
    "question": "What surplus remains after expected demand and protected stock?",
    "description": "Compare current and projected surplus for one item over a chosen horizon without counting firm orders twice.",
    "keywords": [
      "MAKEOS",
      "production",
      "surplus units",
      "demand cover",
      "unavoidable receipts"
    ],
    "fields": [
      {
        "key": "stock",
        "label": "Usable on hand",
        "type": "number",
        "unit": "units",
        "default": 1200.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "incoming",
        "label": "Committed arrivals",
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
        "key": "forecast",
        "label": "Inclusive forecast",
        "type": "number",
        "unit": "units",
        "default": 900.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "firm",
        "label": "Firm orders",
        "type": "number",
        "unit": "units",
        "default": 700.0,
        "min": 0,
        "max": 100000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "reserve",
        "label": "Protected closing stock",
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
        "key": "cost",
        "label": "Cost per piece",
        "type": "number",
        "unit": "AUD",
        "default": 25.0,
        "min": 0,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      }
    ]
  },
  {
    "id": "obsolete-stock-recovery",
    "name": "Obsolete Stock Recovery",
    "category": "Inventory",
    "collection": "MAKEOS",
    "question": "How do four eligible recovery routes compare for one lot?",
    "description": "Compare net resale, internal reuse, recycling and disposal for the same stock lot. Show cash proceeds separately from avoided purchases.",
    "keywords": [
      "MAKEOS",
      "production",
      "resale",
      "reuse",
      "recycling",
      "disposal"
    ],
    "fields": [
      {
        "key": "sale",
        "label": "Resale proceeds",
        "type": "number",
        "unit": "AUD",
        "default": 3600.0,
        "min": 0,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "sellCost",
        "label": "Resale costs",
        "type": "number",
        "unit": "AUD",
        "default": 600.0,
        "min": 0,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "avoid",
        "label": "Purchase avoided",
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
        "key": "reuseCost",
        "label": "Reuse costs",
        "type": "number",
        "unit": "AUD",
        "default": 900.0,
        "min": 0,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "scrap",
        "label": "Recycling proceeds",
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
        "key": "recycleCost",
        "label": "Recycling costs",
        "type": "number",
        "unit": "AUD",
        "default": 300.0,
        "min": 0,
        "max": 10000000,
        "integer": false,
        "step": "any",
        "sens": true
      },
      {
        "key": "dispose",
        "label": "Disposal costs",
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
  }
]);
