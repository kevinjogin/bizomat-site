// KEVOS® batch 107: quality, project, electrical, inventory and running tools
window.GOCORE_TOOLS = (window.GOCORE_TOOLS || []).concat([
  {
    "id": "pareto-analysis",
    "name": "Pareto Analysis (Vital Few by Count and by Cost, Cumulative Share, Up to Eight Categories)",
    "category": "Quality",
    "question": "Which few problem categories account for most of the occurrences, which account for most of the cost, and do the two rankings agree?",
    "description": "Ranks up to eight problem categories by number of occurrences and by cost, gives each category’s share and the cumulative share, marks the vital few that reach your cut-off and shows whether counting and costing point to different priorities.",
    "keywords": [
      "MAKEOS",
      "Pareto",
      "Pareto chart",
      "80/20",
      "vital few",
      "defect analysis",
      "cost of quality",
      "prioritisation",
      "quality tools"
    ],
    "fields": [
      {
        "key": "n",
        "label": "Categories in the analysis",
        "type": "number",
        "unit": "categories",
        "default": 8,
        "min": 2,
        "max": 8,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "thr",
        "label": "Cumulative share that defines the vital few",
        "type": "number",
        "unit": "%",
        "default": 80,
        "min": 50,
        "max": 99,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hA",
        "label": "Category A",
        "type": "heading"
      },
      {
        "key": "cA",
        "label": "Occurrences in the period",
        "type": "number",
        "unit": "occurrences",
        "default": 48,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "kA",
        "label": "Cost of one occurrence",
        "type": "number",
        "unit": "AUD",
        "default": 35,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hB",
        "label": "Category B",
        "type": "heading"
      },
      {
        "key": "cB",
        "label": "Occurrences in the period",
        "type": "number",
        "unit": "occurrences",
        "default": 31,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "kB",
        "label": "Cost of one occurrence",
        "type": "number",
        "unit": "AUD",
        "default": 20,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hC",
        "label": "Category C",
        "type": "heading"
      },
      {
        "key": "cC",
        "label": "Occurrences in the period",
        "type": "number",
        "unit": "occurrences",
        "default": 22,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "kC",
        "label": "Cost of one occurrence",
        "type": "number",
        "unit": "AUD",
        "default": 8,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hD",
        "label": "Category D",
        "type": "heading"
      },
      {
        "key": "cD",
        "label": "Occurrences in the period",
        "type": "number",
        "unit": "occurrences",
        "default": 9,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "kD",
        "label": "Cost of one occurrence",
        "type": "number",
        "unit": "AUD",
        "default": 260,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hE",
        "label": "Category E",
        "type": "heading"
      },
      {
        "key": "cE",
        "label": "Occurrences in the period",
        "type": "number",
        "unit": "occurrences",
        "default": 6,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "kE",
        "label": "Cost of one occurrence",
        "type": "number",
        "unit": "AUD",
        "default": 150,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hF",
        "label": "Category F",
        "type": "heading"
      },
      {
        "key": "cF",
        "label": "Occurrences in the period",
        "type": "number",
        "unit": "occurrences",
        "default": 3,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "kF",
        "label": "Cost of one occurrence",
        "type": "number",
        "unit": "AUD",
        "default": 900,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hG",
        "label": "Category G",
        "type": "heading"
      },
      {
        "key": "cG",
        "label": "Occurrences in the period",
        "type": "number",
        "unit": "occurrences",
        "default": 12,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "kG",
        "label": "Cost of one occurrence",
        "type": "number",
        "unit": "AUD",
        "default": 60,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hH",
        "label": "Category H",
        "type": "heading"
      },
      {
        "key": "cH",
        "label": "Occurrences in the period",
        "type": "number",
        "unit": "occurrences",
        "default": 5,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "kH",
        "label": "Cost of one occurrence",
        "type": "number",
        "unit": "AUD",
        "default": 45,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "resource-levelling",
    "name": "Resource Levelling Within Float (Daily Resource Histogram, Lowest Peak and Smoothest Schedule, Up to Eight Activities)",
    "category": "Projects",
    "question": "How many people does this schedule need on its busiest day, and how far can moving activities within their float bring that peak down without moving the finish date?",
    "description": "Builds the daily resource histogram of an activity network at early start, then searches every whole-day start inside each activity’s float for the schedule with the lowest peak and the smoothest profile, keeping the logic and the finish date. Reports days over your resource limit before and after.",
    "keywords": [
      "MAKEOS",
      "resource levelling",
      "resource smoothing",
      "resource histogram",
      "critical path",
      "float",
      "crew planning",
      "shutdown planning",
      "Burgess"
    ],
    "fields": [
      {
        "key": "n",
        "label": "Activities in the network",
        "type": "number",
        "unit": "activities",
        "default": 8,
        "min": 2,
        "max": 8,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "cap",
        "label": "Resource available each day",
        "type": "number",
        "unit": "people",
        "default": 6,
        "min": 0,
        "max": 1000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hA",
        "label": "Activity A",
        "type": "heading"
      },
      {
        "key": "dA",
        "label": "Duration",
        "type": "number",
        "unit": "days",
        "default": 2,
        "min": 0,
        "max": 365,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "pA1",
        "label": "First predecessor",
        "type": "select",
        "options": [
          [
            "-",
            "None"
          ],
          [
            "A",
            "Activity A"
          ],
          [
            "B",
            "Activity B"
          ],
          [
            "C",
            "Activity C"
          ],
          [
            "D",
            "Activity D"
          ],
          [
            "E",
            "Activity E"
          ],
          [
            "F",
            "Activity F"
          ],
          [
            "G",
            "Activity G"
          ],
          [
            "H",
            "Activity H"
          ]
        ],
        "default": "-"
      },
      {
        "key": "pA2",
        "label": "Second predecessor",
        "type": "select",
        "options": [
          [
            "-",
            "None"
          ],
          [
            "A",
            "Activity A"
          ],
          [
            "B",
            "Activity B"
          ],
          [
            "C",
            "Activity C"
          ],
          [
            "D",
            "Activity D"
          ],
          [
            "E",
            "Activity E"
          ],
          [
            "F",
            "Activity F"
          ],
          [
            "G",
            "Activity G"
          ],
          [
            "H",
            "Activity H"
          ]
        ],
        "default": "-"
      },
      {
        "key": "rA",
        "label": "Resource needed each working day",
        "type": "number",
        "unit": "people",
        "default": 3,
        "min": 0,
        "max": 1000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hB",
        "label": "Activity B",
        "type": "heading"
      },
      {
        "key": "dB",
        "label": "Duration",
        "type": "number",
        "unit": "days",
        "default": 2,
        "min": 0,
        "max": 365,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "pB1",
        "label": "First predecessor",
        "type": "select",
        "options": [
          [
            "-",
            "None"
          ],
          [
            "A",
            "Activity A"
          ],
          [
            "B",
            "Activity B"
          ],
          [
            "C",
            "Activity C"
          ],
          [
            "D",
            "Activity D"
          ],
          [
            "E",
            "Activity E"
          ],
          [
            "F",
            "Activity F"
          ],
          [
            "G",
            "Activity G"
          ],
          [
            "H",
            "Activity H"
          ]
        ],
        "default": "A"
      },
      {
        "key": "pB2",
        "label": "Second predecessor",
        "type": "select",
        "options": [
          [
            "-",
            "None"
          ],
          [
            "A",
            "Activity A"
          ],
          [
            "B",
            "Activity B"
          ],
          [
            "C",
            "Activity C"
          ],
          [
            "D",
            "Activity D"
          ],
          [
            "E",
            "Activity E"
          ],
          [
            "F",
            "Activity F"
          ],
          [
            "G",
            "Activity G"
          ],
          [
            "H",
            "Activity H"
          ]
        ],
        "default": "-"
      },
      {
        "key": "rB",
        "label": "Resource needed each working day",
        "type": "number",
        "unit": "people",
        "default": 3,
        "min": 0,
        "max": 1000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hC",
        "label": "Activity C",
        "type": "heading"
      },
      {
        "key": "dC",
        "label": "Duration",
        "type": "number",
        "unit": "days",
        "default": 4,
        "min": 0,
        "max": 365,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "pC1",
        "label": "First predecessor",
        "type": "select",
        "options": [
          [
            "-",
            "None"
          ],
          [
            "A",
            "Activity A"
          ],
          [
            "B",
            "Activity B"
          ],
          [
            "C",
            "Activity C"
          ],
          [
            "D",
            "Activity D"
          ],
          [
            "E",
            "Activity E"
          ],
          [
            "F",
            "Activity F"
          ],
          [
            "G",
            "Activity G"
          ],
          [
            "H",
            "Activity H"
          ]
        ],
        "default": "A"
      },
      {
        "key": "pC2",
        "label": "Second predecessor",
        "type": "select",
        "options": [
          [
            "-",
            "None"
          ],
          [
            "A",
            "Activity A"
          ],
          [
            "B",
            "Activity B"
          ],
          [
            "C",
            "Activity C"
          ],
          [
            "D",
            "Activity D"
          ],
          [
            "E",
            "Activity E"
          ],
          [
            "F",
            "Activity F"
          ],
          [
            "G",
            "Activity G"
          ],
          [
            "H",
            "Activity H"
          ]
        ],
        "default": "-"
      },
      {
        "key": "rC",
        "label": "Resource needed each working day",
        "type": "number",
        "unit": "people",
        "default": 3,
        "min": 0,
        "max": 1000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hD",
        "label": "Activity D",
        "type": "heading"
      },
      {
        "key": "dD",
        "label": "Duration",
        "type": "number",
        "unit": "days",
        "default": 2,
        "min": 0,
        "max": 365,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "pD1",
        "label": "First predecessor",
        "type": "select",
        "options": [
          [
            "-",
            "None"
          ],
          [
            "A",
            "Activity A"
          ],
          [
            "B",
            "Activity B"
          ],
          [
            "C",
            "Activity C"
          ],
          [
            "D",
            "Activity D"
          ],
          [
            "E",
            "Activity E"
          ],
          [
            "F",
            "Activity F"
          ],
          [
            "G",
            "Activity G"
          ],
          [
            "H",
            "Activity H"
          ]
        ],
        "default": "A"
      },
      {
        "key": "pD2",
        "label": "Second predecessor",
        "type": "select",
        "options": [
          [
            "-",
            "None"
          ],
          [
            "A",
            "Activity A"
          ],
          [
            "B",
            "Activity B"
          ],
          [
            "C",
            "Activity C"
          ],
          [
            "D",
            "Activity D"
          ],
          [
            "E",
            "Activity E"
          ],
          [
            "F",
            "Activity F"
          ],
          [
            "G",
            "Activity G"
          ],
          [
            "H",
            "Activity H"
          ]
        ],
        "default": "-"
      },
      {
        "key": "rD",
        "label": "Resource needed each working day",
        "type": "number",
        "unit": "people",
        "default": 3,
        "min": 0,
        "max": 1000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hE",
        "label": "Activity E",
        "type": "heading"
      },
      {
        "key": "dE",
        "label": "Duration",
        "type": "number",
        "unit": "days",
        "default": 3,
        "min": 0,
        "max": 365,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "pE1",
        "label": "First predecessor",
        "type": "select",
        "options": [
          [
            "-",
            "None"
          ],
          [
            "A",
            "Activity A"
          ],
          [
            "B",
            "Activity B"
          ],
          [
            "C",
            "Activity C"
          ],
          [
            "D",
            "Activity D"
          ],
          [
            "E",
            "Activity E"
          ],
          [
            "F",
            "Activity F"
          ],
          [
            "G",
            "Activity G"
          ],
          [
            "H",
            "Activity H"
          ]
        ],
        "default": "B"
      },
      {
        "key": "pE2",
        "label": "Second predecessor",
        "type": "select",
        "options": [
          [
            "-",
            "None"
          ],
          [
            "A",
            "Activity A"
          ],
          [
            "B",
            "Activity B"
          ],
          [
            "C",
            "Activity C"
          ],
          [
            "D",
            "Activity D"
          ],
          [
            "E",
            "Activity E"
          ],
          [
            "F",
            "Activity F"
          ],
          [
            "G",
            "Activity G"
          ],
          [
            "H",
            "Activity H"
          ]
        ],
        "default": "-"
      },
      {
        "key": "rE",
        "label": "Resource needed each working day",
        "type": "number",
        "unit": "people",
        "default": 2,
        "min": 0,
        "max": 1000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hF",
        "label": "Activity F",
        "type": "heading"
      },
      {
        "key": "dF",
        "label": "Duration",
        "type": "number",
        "unit": "days",
        "default": 5,
        "min": 0,
        "max": 365,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "pF1",
        "label": "First predecessor",
        "type": "select",
        "options": [
          [
            "-",
            "None"
          ],
          [
            "A",
            "Activity A"
          ],
          [
            "B",
            "Activity B"
          ],
          [
            "C",
            "Activity C"
          ],
          [
            "D",
            "Activity D"
          ],
          [
            "E",
            "Activity E"
          ],
          [
            "F",
            "Activity F"
          ],
          [
            "G",
            "Activity G"
          ],
          [
            "H",
            "Activity H"
          ]
        ],
        "default": "C"
      },
      {
        "key": "pF2",
        "label": "Second predecessor",
        "type": "select",
        "options": [
          [
            "-",
            "None"
          ],
          [
            "A",
            "Activity A"
          ],
          [
            "B",
            "Activity B"
          ],
          [
            "C",
            "Activity C"
          ],
          [
            "D",
            "Activity D"
          ],
          [
            "E",
            "Activity E"
          ],
          [
            "F",
            "Activity F"
          ],
          [
            "G",
            "Activity G"
          ],
          [
            "H",
            "Activity H"
          ]
        ],
        "default": "-"
      },
      {
        "key": "rF",
        "label": "Resource needed each working day",
        "type": "number",
        "unit": "people",
        "default": 3,
        "min": 0,
        "max": 1000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hG",
        "label": "Activity G",
        "type": "heading"
      },
      {
        "key": "dG",
        "label": "Duration",
        "type": "number",
        "unit": "days",
        "default": 2,
        "min": 0,
        "max": 365,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "pG1",
        "label": "First predecessor",
        "type": "select",
        "options": [
          [
            "-",
            "None"
          ],
          [
            "A",
            "Activity A"
          ],
          [
            "B",
            "Activity B"
          ],
          [
            "C",
            "Activity C"
          ],
          [
            "D",
            "Activity D"
          ],
          [
            "E",
            "Activity E"
          ],
          [
            "F",
            "Activity F"
          ],
          [
            "G",
            "Activity G"
          ],
          [
            "H",
            "Activity H"
          ]
        ],
        "default": "D"
      },
      {
        "key": "pG2",
        "label": "Second predecessor",
        "type": "select",
        "options": [
          [
            "-",
            "None"
          ],
          [
            "A",
            "Activity A"
          ],
          [
            "B",
            "Activity B"
          ],
          [
            "C",
            "Activity C"
          ],
          [
            "D",
            "Activity D"
          ],
          [
            "E",
            "Activity E"
          ],
          [
            "F",
            "Activity F"
          ],
          [
            "G",
            "Activity G"
          ],
          [
            "H",
            "Activity H"
          ]
        ],
        "default": "E"
      },
      {
        "key": "rG",
        "label": "Resource needed each working day",
        "type": "number",
        "unit": "people",
        "default": 2,
        "min": 0,
        "max": 1000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hH",
        "label": "Activity H",
        "type": "heading"
      },
      {
        "key": "dH",
        "label": "Duration",
        "type": "number",
        "unit": "days",
        "default": 2,
        "min": 0,
        "max": 365,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "pH1",
        "label": "First predecessor",
        "type": "select",
        "options": [
          [
            "-",
            "None"
          ],
          [
            "A",
            "Activity A"
          ],
          [
            "B",
            "Activity B"
          ],
          [
            "C",
            "Activity C"
          ],
          [
            "D",
            "Activity D"
          ],
          [
            "E",
            "Activity E"
          ],
          [
            "F",
            "Activity F"
          ],
          [
            "G",
            "Activity G"
          ],
          [
            "H",
            "Activity H"
          ]
        ],
        "default": "F"
      },
      {
        "key": "pH2",
        "label": "Second predecessor",
        "type": "select",
        "options": [
          [
            "-",
            "None"
          ],
          [
            "A",
            "Activity A"
          ],
          [
            "B",
            "Activity B"
          ],
          [
            "C",
            "Activity C"
          ],
          [
            "D",
            "Activity D"
          ],
          [
            "E",
            "Activity E"
          ],
          [
            "F",
            "Activity F"
          ],
          [
            "G",
            "Activity G"
          ],
          [
            "H",
            "Activity H"
          ]
        ],
        "default": "G"
      },
      {
        "key": "rH",
        "label": "Resource needed each working day",
        "type": "number",
        "unit": "people",
        "default": 3,
        "min": 0,
        "max": 1000000,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "prospective-fault-current",
    "name": "Prospective Fault Current at a Switchboard (Source, Transformer and Cable Impedance, Peak Current, Breaking Capacity)",
    "category": "Engineering",
    "question": "What symmetrical three-phase fault current and peak current could flow at the transformer terminals and at the end of this cable, and are the protective devices rated to break it?",
    "description": "Adds the upstream network, transformer and cable impedances as resistance and reactance, then gives the initial symmetrical three-phase fault current, the X/R ratio, the peak factor and peak current at the transformer terminals and at the cable end, and compares them with the devices’ breaking capacities.",
    "keywords": [
      "MAKEOS",
      "fault current",
      "fault level",
      "short circuit",
      "prospective short-circuit current",
      "breaking capacity",
      "IEC 60909",
      "X/R ratio",
      "peak current"
    ],
    "fields": [
      {
        "key": "V",
        "label": "Nominal line-to-line voltage",
        "type": "number",
        "unit": "V",
        "default": 400,
        "min": 100,
        "max": 36000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "c",
        "label": "Voltage factor",
        "type": "number",
        "default": 1.05,
        "min": 0.9,
        "max": 1.2,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "Ssc",
        "label": "Fault level of the upstream network at the transformer",
        "type": "number",
        "unit": "MVA",
        "default": 250,
        "min": 1,
        "max": 100000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "xrs",
        "label": "X/R ratio of the upstream network",
        "type": "number",
        "default": 10,
        "min": 0.1,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "St",
        "label": "Transformer rating",
        "type": "number",
        "unit": "kVA",
        "default": 1000,
        "min": 1,
        "max": 100000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "uk",
        "label": "Transformer impedance voltage",
        "type": "number",
        "unit": "%",
        "default": 5,
        "min": 1,
        "max": 25,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "xrt",
        "label": "X/R ratio of the transformer",
        "type": "number",
        "default": 6,
        "min": 0.1,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hc",
        "label": "Cable from the transformer to the switchboard",
        "type": "heading"
      },
      {
        "key": "L",
        "label": "Cable route length",
        "type": "number",
        "unit": "m",
        "default": 50,
        "min": 0,
        "max": 5000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "r",
        "label": "Cable resistance per phase",
        "type": "number",
        "unit": "Ω/km",
        "default": 0.0754,
        "min": 0,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "x",
        "label": "Cable reactance per phase",
        "type": "number",
        "unit": "Ω/km",
        "default": 0.08,
        "min": 0,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "np",
        "label": "Parallel cables per phase",
        "type": "number",
        "unit": "cables",
        "default": 2,
        "min": 1,
        "max": 20,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "hd",
        "label": "Protective devices",
        "type": "heading"
      },
      {
        "key": "b1",
        "label": "Breaking capacity of the device at the transformer terminals",
        "type": "number",
        "unit": "kA",
        "default": 50,
        "min": 0.1,
        "max": 300,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "b2",
        "label": "Breaking capacity of the device at the switchboard",
        "type": "number",
        "unit": "kA",
        "default": 25,
        "min": 0.1,
        "max": 300,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "motor-starting-voltage-dip",
    "name": "Motor Starting Voltage Dip (Direct-on-Line, Star-Delta, Autotransformer or Soft Starter: Board Dip, Terminal Voltage, Starting Torque)",
    "category": "Engineering",
    "question": "How far will the switchboard voltage dip when this induction motor starts, what voltage will the motor see, and will it still produce enough torque to start its load?",
    "description": "Models the supply as its fault level, the cable as resistance and reactance and the stalled motor as its locked-rotor impedance, reduced by the starting method. Gives the starting current, dip at the switchboard, motor terminal voltage and starting torque, and compares all four starting methods side by side.",
    "keywords": [
      "MAKEOS",
      "motor starting",
      "voltage dip",
      "direct on line",
      "star-delta",
      "soft starter",
      "autotransformer starter",
      "locked-rotor current",
      "starting torque"
    ],
    "fields": [
      {
        "key": "V",
        "label": "Nominal line-to-line voltage",
        "type": "number",
        "unit": "V",
        "default": 400,
        "min": 100,
        "max": 15000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "Ssc",
        "label": "Fault level at the supplying switchboard",
        "type": "number",
        "unit": "MVA",
        "default": 15,
        "min": 0.1,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "xrs",
        "label": "X/R ratio at the switchboard",
        "type": "number",
        "default": 5,
        "min": 0.1,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "L",
        "label": "Cable length from the switchboard to the motor",
        "type": "number",
        "unit": "m",
        "default": 80,
        "min": 0,
        "max": 5000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "r",
        "label": "Motor cable resistance per phase",
        "type": "number",
        "unit": "Ω/km",
        "default": 0.193,
        "min": 0,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "x",
        "label": "Motor cable reactance per phase",
        "type": "number",
        "unit": "Ω/km",
        "default": 0.08,
        "min": 0,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hm",
        "label": "Motor",
        "type": "heading"
      },
      {
        "key": "P",
        "label": "Rated output",
        "type": "number",
        "unit": "kW",
        "default": 75,
        "min": 0.1,
        "max": 20000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "eff",
        "label": "Full-load efficiency",
        "type": "number",
        "unit": "%",
        "default": 94.5,
        "min": 50,
        "max": 99.9,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "pf",
        "label": "Full-load power factor",
        "type": "number",
        "default": 0.86,
        "min": 0.1,
        "max": 1,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "k",
        "label": "Locked-rotor current",
        "type": "number",
        "unit": "times full-load current",
        "default": 7,
        "min": 1,
        "max": 12,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "pfst",
        "label": "Power factor at locked rotor",
        "type": "number",
        "default": 0.3,
        "min": 0.05,
        "max": 1,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "lrt",
        "label": "Locked-rotor torque",
        "type": "number",
        "unit": "% of full-load torque",
        "default": 220,
        "min": 10,
        "max": 500,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "load",
        "label": "Load torque at the start",
        "type": "number",
        "unit": "% of motor full-load torque",
        "default": 50,
        "min": 0,
        "max": 300,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hs",
        "label": "Starting method",
        "type": "heading"
      },
      {
        "key": "method",
        "label": "Starting method",
        "type": "select",
        "options": [
          [
            "dol",
            "Direct on line"
          ],
          [
            "sd",
            "Star-delta"
          ],
          [
            "at",
            "Autotransformer"
          ],
          [
            "soft",
            "Soft starter with current limit"
          ]
        ],
        "default": "dol"
      },
      {
        "key": "tap",
        "label": "Autotransformer tap",
        "type": "number",
        "unit": "%",
        "default": 65,
        "min": 30,
        "max": 95,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "limit",
        "label": "Soft starter current limit",
        "type": "number",
        "unit": "times full-load current",
        "default": 3.5,
        "min": 1,
        "max": 12,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hl",
        "label": "Limits",
        "type": "heading"
      },
      {
        "key": "dipmax",
        "label": "Allowed voltage dip at the switchboard",
        "type": "number",
        "unit": "%",
        "default": 5,
        "min": 0.1,
        "max": 50,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "vmin",
        "label": "Lowest motor terminal voltage allowed during the start",
        "type": "number",
        "unit": "% of nominal",
        "default": 85,
        "min": 50,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "transformer-loading-efficiency",
    "name": "Transformer Loading, Efficiency and Loss Cost (Daily Load Profile, Maximum-Efficiency Load, All-Day Efficiency, Regulation)",
    "category": "Engineering",
    "question": "How heavily is this transformer loaded over a day, how efficient is it at each load, what do its losses cost a year, and how far does the voltage fall at peak load?",
    "description": "From the rating, no-load and load losses and a daily profile of up to four load periods: loading, efficiency per period, the load of maximum efficiency, all-day energy efficiency, daily loss energy and yearly loss cost, and the approximate voltage regulation at the peak period.",
    "keywords": [
      "MAKEOS",
      "transformer",
      "transformer efficiency",
      "all-day efficiency",
      "no-load loss",
      "load loss",
      "copper loss",
      "voltage regulation",
      "loss cost"
    ],
    "fields": [
      {
        "key": "S",
        "label": "Transformer rating",
        "type": "number",
        "unit": "kVA",
        "default": 1000,
        "min": 1,
        "max": 100000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "P0",
        "label": "No-load (iron) loss",
        "type": "number",
        "unit": "kW",
        "default": 1.4,
        "min": 0,
        "max": 1000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "Pcu",
        "label": "Load (copper) loss at rated current",
        "type": "number",
        "unit": "kW",
        "default": 10.5,
        "min": 0.001,
        "max": 5000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "uk",
        "label": "Impedance voltage",
        "type": "number",
        "unit": "%",
        "default": 5,
        "min": 0.1,
        "max": 25,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "price",
        "label": "Energy price",
        "type": "number",
        "unit": "AUD per kWh",
        "default": 0.25,
        "min": 0,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h1",
        "label": "Load period 1",
        "type": "heading"
      },
      {
        "key": "t1",
        "label": "Hours each day",
        "type": "number",
        "unit": "h",
        "default": 8,
        "min": 0,
        "max": 24,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "s1",
        "label": "Load",
        "type": "number",
        "unit": "kVA",
        "default": 750,
        "min": 0,
        "max": 1000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "f1",
        "label": "Power factor of the load",
        "type": "number",
        "default": 0.9,
        "min": 0.1,
        "max": 1,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h2",
        "label": "Load period 2",
        "type": "heading"
      },
      {
        "key": "t2",
        "label": "Hours each day",
        "type": "number",
        "unit": "h",
        "default": 8,
        "min": 0,
        "max": 24,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "s2",
        "label": "Load",
        "type": "number",
        "unit": "kVA",
        "default": 450,
        "min": 0,
        "max": 1000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "f2",
        "label": "Power factor of the load",
        "type": "number",
        "default": 0.88,
        "min": 0.1,
        "max": 1,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h3",
        "label": "Load period 3",
        "type": "heading"
      },
      {
        "key": "t3",
        "label": "Hours each day",
        "type": "number",
        "unit": "h",
        "default": 8,
        "min": 0,
        "max": 24,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "s3",
        "label": "Load",
        "type": "number",
        "unit": "kVA",
        "default": 150,
        "min": 0,
        "max": 1000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "f3",
        "label": "Power factor of the load",
        "type": "number",
        "default": 0.85,
        "min": 0.1,
        "max": 1,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h4",
        "label": "Load period 4",
        "type": "heading"
      },
      {
        "key": "t4",
        "label": "Hours each day",
        "type": "number",
        "unit": "h",
        "default": 0,
        "min": 0,
        "max": 24,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "s4",
        "label": "Load",
        "type": "number",
        "unit": "kVA",
        "default": 0,
        "min": 0,
        "max": 1000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "f4",
        "label": "Power factor of the load",
        "type": "number",
        "default": 1,
        "min": 0.1,
        "max": 1,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "abc-xyz-classification",
    "name": "ABC and XYZ Inventory Classification (Annual Usage Value, Demand Variability, Combined Class and Stock Policy, Up to Eight Items)",
    "category": "Inventory",
    "question": "Which stock items carry most of the money, which have steady and which erratic demand, and what control policy suits each combination?",
    "description": "Ranks up to eight items by annual usage value, assigns ABC classes at your cumulative-value limits and XYZ classes at your demand variability limits, and gives the combined class with a suggested stock control policy for each item.",
    "keywords": [
      "MAKEOS",
      "ABC analysis",
      "XYZ analysis",
      "inventory classification",
      "stock control",
      "coefficient of variation",
      "annual usage value",
      "Pareto",
      "inventory policy"
    ],
    "fields": [
      {
        "key": "n",
        "label": "Items in the analysis",
        "type": "number",
        "unit": "items",
        "default": 8,
        "min": 2,
        "max": 8,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "a",
        "label": "Cumulative value share for class A",
        "type": "number",
        "unit": "%",
        "default": 80,
        "min": 1,
        "max": 99,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "b",
        "label": "Cumulative value share for classes A and B",
        "type": "number",
        "unit": "%",
        "default": 95,
        "min": 2,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "x",
        "label": "Largest demand variation for class X",
        "type": "number",
        "unit": "%",
        "default": 25,
        "min": 0,
        "max": 1000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "y",
        "label": "Largest demand variation for class Y",
        "type": "number",
        "unit": "%",
        "default": 50,
        "min": 0,
        "max": 1000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hA",
        "label": "Item A",
        "type": "heading"
      },
      {
        "key": "uA",
        "label": "Annual usage",
        "type": "number",
        "unit": "units a year",
        "default": 12000,
        "min": 0,
        "max": 1000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "cA",
        "label": "Unit cost",
        "type": "number",
        "unit": "AUD",
        "default": 1.5,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "vA",
        "label": "Demand variation (coefficient of variation)",
        "type": "number",
        "unit": "%",
        "default": 15,
        "min": 0,
        "max": 1000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hB",
        "label": "Item B",
        "type": "heading"
      },
      {
        "key": "uB",
        "label": "Annual usage",
        "type": "number",
        "unit": "units a year",
        "default": 800,
        "min": 0,
        "max": 1000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "cB",
        "label": "Unit cost",
        "type": "number",
        "unit": "AUD",
        "default": 120,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "vB",
        "label": "Demand variation (coefficient of variation)",
        "type": "number",
        "unit": "%",
        "default": 60,
        "min": 0,
        "max": 1000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hC",
        "label": "Item C",
        "type": "heading"
      },
      {
        "key": "uC",
        "label": "Annual usage",
        "type": "number",
        "unit": "units a year",
        "default": 5000,
        "min": 0,
        "max": 1000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "cC",
        "label": "Unit cost",
        "type": "number",
        "unit": "AUD",
        "default": 2.4,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "vC",
        "label": "Demand variation (coefficient of variation)",
        "type": "number",
        "unit": "%",
        "default": 35,
        "min": 0,
        "max": 1000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hD",
        "label": "Item D",
        "type": "heading"
      },
      {
        "key": "uD",
        "label": "Annual usage",
        "type": "number",
        "unit": "units a year",
        "default": 20000,
        "min": 0,
        "max": 1000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "cD",
        "label": "Unit cost",
        "type": "number",
        "unit": "AUD",
        "default": 0.25,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "vD",
        "label": "Demand variation (coefficient of variation)",
        "type": "number",
        "unit": "%",
        "default": 12,
        "min": 0,
        "max": 1000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hE",
        "label": "Item E",
        "type": "heading"
      },
      {
        "key": "uE",
        "label": "Annual usage",
        "type": "number",
        "unit": "units a year",
        "default": 1500,
        "min": 0,
        "max": 1000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "cE",
        "label": "Unit cost",
        "type": "number",
        "unit": "AUD",
        "default": 6,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "vE",
        "label": "Demand variation (coefficient of variation)",
        "type": "number",
        "unit": "%",
        "default": 80,
        "min": 0,
        "max": 1000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hF",
        "label": "Item F",
        "type": "heading"
      },
      {
        "key": "uF",
        "label": "Annual usage",
        "type": "number",
        "unit": "units a year",
        "default": 400,
        "min": 0,
        "max": 1000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "cF",
        "label": "Unit cost",
        "type": "number",
        "unit": "AUD",
        "default": 310,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "vF",
        "label": "Demand variation (coefficient of variation)",
        "type": "number",
        "unit": "%",
        "default": 40,
        "min": 0,
        "max": 1000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hG",
        "label": "Item G",
        "type": "heading"
      },
      {
        "key": "uG",
        "label": "Annual usage",
        "type": "number",
        "unit": "units a year",
        "default": 8000,
        "min": 0,
        "max": 1000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "cG",
        "label": "Unit cost",
        "type": "number",
        "unit": "AUD",
        "default": 0.25,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "vG",
        "label": "Demand variation (coefficient of variation)",
        "type": "number",
        "unit": "%",
        "default": 28,
        "min": 0,
        "max": 1000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hH",
        "label": "Item H",
        "type": "heading"
      },
      {
        "key": "uH",
        "label": "Annual usage",
        "type": "number",
        "unit": "units a year",
        "default": 2500,
        "min": 0,
        "max": 1000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "cH",
        "label": "Unit cost",
        "type": "number",
        "unit": "AUD",
        "default": 1.6,
        "min": 0,
        "max": 1000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "vH",
        "label": "Demand variation (coefficient of variation)",
        "type": "number",
        "unit": "%",
        "default": 55,
        "min": 0,
        "max": 1000,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "earned-schedule-forecast",
    "name": "Earned Schedule Forecast (Earned Schedule, SPI(t), Schedule Variance in Time, Forecast Finish and Cost)",
    "category": "Projects",
    "question": "How far behind or ahead is this project in time rather than money, when is it likely to finish at its current pace, and what will it cost?",
    "description": "From the cumulative planned value curve, earned value and actual cost: earned schedule, schedule performance index in time, schedule variance in periods, forecast duration, the efficiency needed to finish on time, and the cost forecast, shown beside the cost-based schedule index for comparison.",
    "keywords": [
      "MAKEOS",
      "earned schedule",
      "earned value",
      "SPI(t)",
      "schedule variance",
      "forecast finish",
      "EVM",
      "project control",
      "estimate at completion"
    ],
    "fields": [
      {
        "key": "n",
        "label": "Planned duration",
        "type": "number",
        "unit": "periods",
        "default": 10,
        "min": 2,
        "max": 12,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "at",
        "label": "Periods elapsed to the status date",
        "type": "number",
        "unit": "periods",
        "default": 6,
        "min": 1,
        "max": 36,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "ev",
        "label": "Earned value to date",
        "type": "number",
        "unit": "AUD",
        "default": 480000,
        "min": 0,
        "max": 10000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "ac",
        "label": "Actual cost to date",
        "type": "number",
        "unit": "AUD",
        "default": 530000,
        "min": 0.01,
        "max": 10000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hp",
        "label": "Cumulative planned value at the end of each period",
        "type": "heading"
      },
      {
        "key": "pv1",
        "label": "Period 1",
        "type": "number",
        "unit": "AUD",
        "default": 50000,
        "min": 0,
        "max": 10000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "pv2",
        "label": "Period 2",
        "type": "number",
        "unit": "AUD",
        "default": 130000,
        "min": 0,
        "max": 10000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "pv3",
        "label": "Period 3",
        "type": "number",
        "unit": "AUD",
        "default": 250000,
        "min": 0,
        "max": 10000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "pv4",
        "label": "Period 4",
        "type": "number",
        "unit": "AUD",
        "default": 400000,
        "min": 0,
        "max": 10000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "pv5",
        "label": "Period 5",
        "type": "number",
        "unit": "AUD",
        "default": 560000,
        "min": 0,
        "max": 10000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "pv6",
        "label": "Period 6",
        "type": "number",
        "unit": "AUD",
        "default": 720000,
        "min": 0,
        "max": 10000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "pv7",
        "label": "Period 7",
        "type": "number",
        "unit": "AUD",
        "default": 870000,
        "min": 0,
        "max": 10000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "pv8",
        "label": "Period 8",
        "type": "number",
        "unit": "AUD",
        "default": 1000000,
        "min": 0,
        "max": 10000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "pv9",
        "label": "Period 9",
        "type": "number",
        "unit": "AUD",
        "default": 1110000,
        "min": 0,
        "max": 10000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "pv10",
        "label": "Period 10",
        "type": "number",
        "unit": "AUD",
        "default": 1200000,
        "min": 0,
        "max": 10000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "pv11",
        "label": "Period 11",
        "type": "number",
        "unit": "AUD",
        "default": 1200000,
        "min": 0,
        "max": 10000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "pv12",
        "label": "Period 12",
        "type": "number",
        "unit": "AUD",
        "default": 1200000,
        "min": 0,
        "max": 10000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "running-pace-heart-rate",
    "name": "Running Race Prediction, Pace and Heart Rate Zones (Riegel Formula, Heart Rate Reserve Zones, 180-Formula Aerobic Ceiling, Stride Length)",
    "category": "Planning",
    "question": "What time could this runner expect over a new race distance from a recent race, at what pace, and what heart rates mark easy, steady and hard running?",
    "description": "Predicts a race time with Riegel’s endurance formula, gives the pace per kilometre for both races, heart rate zones from the heart rate reserve, the 180-formula aerobic ceiling and the stride length that the target pace needs at your cadence.",
    "keywords": [
      "MAKEOS",
      "running",
      "race time prediction",
      "Riegel",
      "pace calculator",
      "heart rate zones",
      "Karvonen",
      "MAF heart rate",
      "cadence"
    ],
    "fields": [
      {
        "key": "d1",
        "label": "Recent race distance",
        "type": "number",
        "unit": "km",
        "default": 10,
        "min": 0.4,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "t1",
        "label": "Recent race time",
        "type": "number",
        "unit": "minutes",
        "default": 55,
        "min": 1,
        "max": 2000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "d2",
        "label": "Target race distance",
        "type": "number",
        "unit": "km",
        "default": 21.0975,
        "min": 0.4,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "b",
        "label": "Fatigue exponent",
        "type": "number",
        "default": 1.06,
        "min": 1,
        "max": 1.3,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hh",
        "label": "Heart rate",
        "type": "heading"
      },
      {
        "key": "age",
        "label": "Age",
        "type": "number",
        "unit": "years",
        "default": 40,
        "min": 10,
        "max": 100,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "rest",
        "label": "Resting heart rate",
        "type": "number",
        "unit": "beats a minute",
        "default": 60,
        "min": 25,
        "max": 120,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hrmax",
        "label": "Measured maximum heart rate (0 to estimate it)",
        "type": "number",
        "unit": "beats a minute",
        "default": 0,
        "min": 0,
        "max": 230,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "adj",
        "label": "Training and health history for the 180 formula",
        "type": "select",
        "options": [
          [
            "-10",
            "Recovering from major illness or surgery, or on regular medication"
          ],
          [
            "-5",
            "Injured, often unwell, training inconsistently or just starting"
          ],
          [
            "0",
            "Training consistently for up to two years without problems"
          ],
          [
            "5",
            "Training over two years without problems and still improving"
          ]
        ],
        "default": "0"
      },
      {
        "key": "hc",
        "label": "Cadence",
        "type": "heading"
      },
      {
        "key": "cad",
        "label": "Running cadence",
        "type": "number",
        "unit": "steps a minute",
        "default": 170,
        "min": 100,
        "max": 240,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ],
    "collection": "MAKEOS"
  }
]);
