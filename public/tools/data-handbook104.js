// BIZOMAT workshop inspection tools
window.GOCORE_TOOLS = (window.GOCORE_TOOLS || []).concat([
  {
    "id": "bore-diameter-measurement",
    "name": "Bore Diameter Measurement",
    "category": "Quality",
    "collection": "MAKEOS",
    "question": "What diameter does this comparator reading represent?",
    "description": "Recover local bore diameter from a setting ring and two signed indications. Compare the result with lower and upper size limits.",
    "keywords": [
      "MAKEOS",
      "inspection",
      "bore gauge",
      "setting ring",
      "dial comparator"
    ],
    "fields": [
      {
        "key": "master",
        "label": "Setting ring diameter",
        "type": "number",
        "default": 50,
        "unit": "mm",
        "min": 0.001,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "zero",
        "label": "Reading on ring",
        "type": "number",
        "default": 2,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "work",
        "label": "Reading in bore",
        "type": "number",
        "default": 14,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "sense",
        "label": "Increasing indication",
        "type": "select",
        "default": "larger",
        "options": [
          [
            "larger",
            "Larger bore"
          ],
          [
            "smaller",
            "Smaller bore"
          ]
        ]
      },
      {
        "key": "low",
        "label": "Lower size limit",
        "type": "number",
        "default": 50,
        "unit": "mm",
        "min": 0.001,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "high",
        "label": "Upper size limit",
        "type": "number",
        "default": 50.02,
        "unit": "mm",
        "min": 0.001,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ]
  },
  {
    "id": "bore-ovality-check",
    "name": "Bore Ovality Check",
    "category": "Quality",
    "collection": "MAKEOS",
    "question": "How far apart are the four sampled diameters at one depth?",
    "description": "Compare four two-point diameters at one section. Identify the widest and narrowest sampled directions and check their difference.",
    "keywords": [
      "MAKEOS",
      "inspection",
      "diametral spread",
      "out of round",
      "oval bore"
    ],
    "fields": [
      {
        "key": "d0",
        "label": "Diameter at 0°",
        "type": "number",
        "default": 50.006,
        "unit": "mm",
        "min": 0.001,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "d1",
        "label": "Diameter at 45°",
        "type": "number",
        "default": 50.004,
        "unit": "mm",
        "min": 0.001,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "d2",
        "label": "Diameter at 90°",
        "type": "number",
        "default": 49.998,
        "unit": "mm",
        "min": 0.001,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "d3",
        "label": "Diameter at 135°",
        "type": "number",
        "default": 50.002,
        "unit": "mm",
        "min": 0.001,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "limit",
        "label": "Maximum sampled spread",
        "type": "number",
        "default": 10,
        "unit": "µm",
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ]
  },
  {
    "id": "bore-profile-analysis",
    "name": "Bore Profile Analysis",
    "category": "Quality",
    "collection": "MAKEOS",
    "question": "What changes along one marked diameter of the bore?",
    "description": "Compare three equally spaced diameters. Separate end change from the middle departure relative to a straight line and check the full sampled range.",
    "keywords": [
      "MAKEOS",
      "inspection",
      "bellmouth",
      "barrel",
      "waist",
      "axial taper"
    ],
    "fields": [
      {
        "key": "entry",
        "label": "Entry section",
        "type": "number",
        "default": 50.012,
        "unit": "mm",
        "min": 0.001,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "mid",
        "label": "Halfway section",
        "type": "number",
        "default": 50.006,
        "unit": "mm",
        "min": 0.001,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "exit",
        "label": "Exit section",
        "type": "number",
        "default": 50.009,
        "unit": "mm",
        "min": 0.001,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "span",
        "label": "Distance between end stations",
        "type": "number",
        "default": 60,
        "unit": "mm",
        "min": 0.001,
        "max": 100000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "limit",
        "label": "Maximum axial spread",
        "type": "number",
        "default": 10,
        "unit": "µm",
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ]
  },
  {
    "id": "shaft-runout",
    "name": "Shaft Runout Calculator",
    "category": "Quality",
    "collection": "MAKEOS",
    "question": "How much indicator travel was observed around one track?",
    "description": "Calculate the peak to valley range of eight equally spaced signed readings on one radial or face track. Locate the extreme sampled positions.",
    "keywords": [
      "MAKEOS",
      "inspection",
      "TIR",
      "face runout",
      "radial indicator"
    ],
    "fields": [
      {
        "key": "a0",
        "label": "First sweep at 0°",
        "type": "number",
        "default": -8,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "a1",
        "label": "First sweep at 45°",
        "type": "number",
        "default": 3,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "a2",
        "label": "First sweep at 90°",
        "type": "number",
        "default": 16,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "a3",
        "label": "First sweep at 135°",
        "type": "number",
        "default": 22,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "a4",
        "label": "First sweep at 180°",
        "type": "number",
        "default": 12,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "a5",
        "label": "First sweep at 225°",
        "type": "number",
        "default": 1,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "a6",
        "label": "First sweep at 270°",
        "type": "number",
        "default": -5,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "a7",
        "label": "First sweep at 315°",
        "type": "number",
        "default": -10,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "limit",
        "label": "Maximum indicated range",
        "type": "number",
        "default": 35,
        "unit": "µm",
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ]
  },
  {
    "id": "dial-indicator-repeatability",
    "name": "Dial Indicator Repeatability",
    "category": "Quality",
    "collection": "MAKEOS",
    "question": "Do two indicator sweeps agree at the same physical marks?",
    "description": "Compare signed indications at eight matching angular positions. Separate a common shift from the largest local disagreement without resetting either sweep.",
    "keywords": [
      "MAKEOS",
      "inspection",
      "repeat sweep",
      "matched readings",
      "dial gauge"
    ],
    "fields": [
      {
        "key": "a0",
        "label": "First sweep at 0°",
        "type": "number",
        "default": -8,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "a1",
        "label": "First sweep at 45°",
        "type": "number",
        "default": 3,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "a2",
        "label": "First sweep at 90°",
        "type": "number",
        "default": 16,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "a3",
        "label": "First sweep at 135°",
        "type": "number",
        "default": 22,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "a4",
        "label": "First sweep at 180°",
        "type": "number",
        "default": 12,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "a5",
        "label": "First sweep at 225°",
        "type": "number",
        "default": 1,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "a6",
        "label": "First sweep at 270°",
        "type": "number",
        "default": -5,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "a7",
        "label": "First sweep at 315°",
        "type": "number",
        "default": -10,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "b0",
        "label": "Repeat sweep at 0°",
        "type": "number",
        "default": -7,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "b1",
        "label": "Repeat sweep at 45°",
        "type": "number",
        "default": 3,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "b2",
        "label": "Repeat sweep at 90°",
        "type": "number",
        "default": 18,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "b3",
        "label": "Repeat sweep at 135°",
        "type": "number",
        "default": 23,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "b4",
        "label": "Repeat sweep at 180°",
        "type": "number",
        "default": 11,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "b5",
        "label": "Repeat sweep at 225°",
        "type": "number",
        "default": -1,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "b6",
        "label": "Repeat sweep at 270°",
        "type": "number",
        "default": -4,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "b7",
        "label": "Repeat sweep at 315°",
        "type": "number",
        "default": -10,
        "unit": "µm",
        "min": -10000,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "limit",
        "label": "Maximum paired difference",
        "type": "number",
        "default": 3,
        "unit": "µm",
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ]
  },
  {
    "id": "v-block-lobing",
    "name": "V-Block Lobing Calculator",
    "category": "Quality",
    "collection": "MAKEOS",
    "question": "What radial variation could explain the indicated range on a matched V-block?",
    "description": "Find the required included angle and amplification for a known odd lobe count. Estimate peak to valley radial variation only for a matching ideal support.",
    "keywords": [
      "MAKEOS",
      "inspection",
      "lobed shaft",
      "V block",
      "odd lobes"
    ],
    "fields": [
      {
        "key": "lobes",
        "label": "Confirmed lobe count",
        "type": "select",
        "default": "3",
        "options": [
          [
            "3",
            "3"
          ],
          [
            "5",
            "5"
          ],
          [
            "7",
            "7"
          ],
          [
            "9",
            "9"
          ]
        ]
      },
      {
        "key": "travel",
        "label": "Full indicator travel",
        "type": "number",
        "default": 30,
        "unit": "µm",
        "min": 0,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "matched",
        "label": "Support geometry",
        "type": "select",
        "default": "yes",
        "options": [
          [
            "yes",
            "Matched angle confirmed"
          ],
          [
            "no",
            "Unknown or unmatched"
          ]
        ]
      },
      {
        "key": "limit",
        "label": "Radial variation limit",
        "type": "number",
        "default": 12,
        "unit": "µm",
        "min": 0,
        "max": 10000000,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ]
  }
]);
