// KEVOS® batch 106: project, decision, quality, electrical, lighting and finance tools
window.GOCORE_TOOLS = (window.GOCORE_TOOLS || []).concat([
  {
    "id": "cpm-network-schedule",
    "name": "Critical Path Schedule (Forward and Backward Pass, Total and Activity Float, Up to Eight Activities)",
    "category": "Projects",
    "question": "Which activities set the finish date of this project, how much float does each of the others have, and does the network finish by the deadline?",
    "description": "Critical path method for a network of up to eight activities, each with a duration and up to two finish-to-start predecessors: earliest and latest start and finish, total float, free float, the critical activities and the project duration against your deadline. Loops and missing predecessors are refused.",
    "keywords": [
      "MAKEOS",
      "critical path",
      "CPM",
      "float",
      "slack",
      "network schedule",
      "forward pass",
      "backward pass",
      "precedence"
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
        "key": "dl",
        "label": "Deadline from the start",
        "type": "number",
        "unit": "days",
        "default": 30,
        "min": 0.001,
        "max": 100000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h1",
        "label": "Activity A",
        "type": "heading"
      },
      {
        "key": "dA",
        "label": "Duration",
        "type": "number",
        "unit": "days",
        "default": 5,
        "min": 0,
        "max": 100000,
        "step": "any",
        "integer": false,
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
        "key": "h2",
        "label": "Activity B",
        "type": "heading"
      },
      {
        "key": "dB",
        "label": "Duration",
        "type": "number",
        "unit": "days",
        "default": 3,
        "min": 0,
        "max": 100000,
        "step": "any",
        "integer": false,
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
        "key": "h3",
        "label": "Activity C",
        "type": "heading"
      },
      {
        "key": "dC",
        "label": "Duration",
        "type": "number",
        "unit": "days",
        "default": 8,
        "min": 0,
        "max": 100000,
        "step": "any",
        "integer": false,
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
        "key": "h4",
        "label": "Activity D",
        "type": "heading"
      },
      {
        "key": "dD",
        "label": "Duration",
        "type": "number",
        "unit": "days",
        "default": 4,
        "min": 0,
        "max": 100000,
        "step": "any",
        "integer": false,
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
        "default": "B"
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
        "key": "h5",
        "label": "Activity E",
        "type": "heading"
      },
      {
        "key": "dE",
        "label": "Duration",
        "type": "number",
        "unit": "days",
        "default": 6,
        "min": 0,
        "max": 100000,
        "step": "any",
        "integer": false,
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
        "default": "C"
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
        "default": "D"
      },
      {
        "key": "h6",
        "label": "Activity F",
        "type": "heading"
      },
      {
        "key": "dF",
        "label": "Duration",
        "type": "number",
        "unit": "days",
        "default": 2,
        "min": 0,
        "max": 100000,
        "step": "any",
        "integer": false,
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
        "default": "B"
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
        "key": "h7",
        "label": "Activity G",
        "type": "heading"
      },
      {
        "key": "dG",
        "label": "Duration",
        "type": "number",
        "unit": "days",
        "default": 5,
        "min": 0,
        "max": 100000,
        "step": "any",
        "integer": false,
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
        "default": "E"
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
        "default": "F"
      },
      {
        "key": "h8",
        "label": "Activity H",
        "type": "heading"
      },
      {
        "key": "dH",
        "label": "Duration",
        "type": "number",
        "unit": "days",
        "default": 3,
        "min": 0,
        "max": 100000,
        "step": "any",
        "integer": false,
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
        "default": "G"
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
        "default": "-"
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "ahp-decision-matrix",
    "name": "Weighted Decision Matrix with Pairwise Criteria Weights (AHP Consistency Check)",
    "category": "Decide",
    "question": "Given how the four criteria compare in importance and how each option scores, which option ranks first, how consistent are the comparisons, and how close is the decision?",
    "description": "Criteria weights from six pairwise comparisons on the 1 to 9 scale (principal eigenvector of the comparison matrix), the consistency index and ratio, a weighted score for each of three options, their ranking and the lead of the first option over the second.",
    "keywords": [
      "MAKEOS",
      "decision matrix",
      "weighted scoring",
      "AHP",
      "analytic hierarchy process",
      "pairwise comparison",
      "consistency ratio",
      "option selection"
    ],
    "fields": [
      {
        "key": "h9",
        "label": "Pairwise comparison of the four criteria",
        "type": "heading"
      },
      {
        "key": "c12",
        "label": "Criterion 1 compared with criterion 2",
        "type": "select",
        "options": [
          [
            "9",
            "9: first is extremely more important"
          ],
          [
            "8",
            "8"
          ],
          [
            "7",
            "7: first is very strongly more important"
          ],
          [
            "6",
            "6"
          ],
          [
            "5",
            "5: first is strongly more important"
          ],
          [
            "4",
            "4"
          ],
          [
            "3",
            "3: first is moderately more important"
          ],
          [
            "2",
            "2"
          ],
          [
            "1",
            "1: equally important"
          ],
          [
            "1/2",
            "1/2"
          ],
          [
            "1/3",
            "1/3: second is moderately more important"
          ],
          [
            "1/4",
            "1/4"
          ],
          [
            "1/5",
            "1/5: second is strongly more important"
          ],
          [
            "1/6",
            "1/6"
          ],
          [
            "1/7",
            "1/7: second is very strongly more important"
          ],
          [
            "1/8",
            "1/8"
          ],
          [
            "1/9",
            "1/9: second is extremely more important"
          ]
        ],
        "default": "3"
      },
      {
        "key": "c13",
        "label": "Criterion 1 compared with criterion 3",
        "type": "select",
        "options": [
          [
            "9",
            "9: first is extremely more important"
          ],
          [
            "8",
            "8"
          ],
          [
            "7",
            "7: first is very strongly more important"
          ],
          [
            "6",
            "6"
          ],
          [
            "5",
            "5: first is strongly more important"
          ],
          [
            "4",
            "4"
          ],
          [
            "3",
            "3: first is moderately more important"
          ],
          [
            "2",
            "2"
          ],
          [
            "1",
            "1: equally important"
          ],
          [
            "1/2",
            "1/2"
          ],
          [
            "1/3",
            "1/3: second is moderately more important"
          ],
          [
            "1/4",
            "1/4"
          ],
          [
            "1/5",
            "1/5: second is strongly more important"
          ],
          [
            "1/6",
            "1/6"
          ],
          [
            "1/7",
            "1/7: second is very strongly more important"
          ],
          [
            "1/8",
            "1/8"
          ],
          [
            "1/9",
            "1/9: second is extremely more important"
          ]
        ],
        "default": "5"
      },
      {
        "key": "c14",
        "label": "Criterion 1 compared with criterion 4",
        "type": "select",
        "options": [
          [
            "9",
            "9: first is extremely more important"
          ],
          [
            "8",
            "8"
          ],
          [
            "7",
            "7: first is very strongly more important"
          ],
          [
            "6",
            "6"
          ],
          [
            "5",
            "5: first is strongly more important"
          ],
          [
            "4",
            "4"
          ],
          [
            "3",
            "3: first is moderately more important"
          ],
          [
            "2",
            "2"
          ],
          [
            "1",
            "1: equally important"
          ],
          [
            "1/2",
            "1/2"
          ],
          [
            "1/3",
            "1/3: second is moderately more important"
          ],
          [
            "1/4",
            "1/4"
          ],
          [
            "1/5",
            "1/5: second is strongly more important"
          ],
          [
            "1/6",
            "1/6"
          ],
          [
            "1/7",
            "1/7: second is very strongly more important"
          ],
          [
            "1/8",
            "1/8"
          ],
          [
            "1/9",
            "1/9: second is extremely more important"
          ]
        ],
        "default": "7"
      },
      {
        "key": "c23",
        "label": "Criterion 2 compared with criterion 3",
        "type": "select",
        "options": [
          [
            "9",
            "9: first is extremely more important"
          ],
          [
            "8",
            "8"
          ],
          [
            "7",
            "7: first is very strongly more important"
          ],
          [
            "6",
            "6"
          ],
          [
            "5",
            "5: first is strongly more important"
          ],
          [
            "4",
            "4"
          ],
          [
            "3",
            "3: first is moderately more important"
          ],
          [
            "2",
            "2"
          ],
          [
            "1",
            "1: equally important"
          ],
          [
            "1/2",
            "1/2"
          ],
          [
            "1/3",
            "1/3: second is moderately more important"
          ],
          [
            "1/4",
            "1/4"
          ],
          [
            "1/5",
            "1/5: second is strongly more important"
          ],
          [
            "1/6",
            "1/6"
          ],
          [
            "1/7",
            "1/7: second is very strongly more important"
          ],
          [
            "1/8",
            "1/8"
          ],
          [
            "1/9",
            "1/9: second is extremely more important"
          ]
        ],
        "default": "3"
      },
      {
        "key": "c24",
        "label": "Criterion 2 compared with criterion 4",
        "type": "select",
        "options": [
          [
            "9",
            "9: first is extremely more important"
          ],
          [
            "8",
            "8"
          ],
          [
            "7",
            "7: first is very strongly more important"
          ],
          [
            "6",
            "6"
          ],
          [
            "5",
            "5: first is strongly more important"
          ],
          [
            "4",
            "4"
          ],
          [
            "3",
            "3: first is moderately more important"
          ],
          [
            "2",
            "2"
          ],
          [
            "1",
            "1: equally important"
          ],
          [
            "1/2",
            "1/2"
          ],
          [
            "1/3",
            "1/3: second is moderately more important"
          ],
          [
            "1/4",
            "1/4"
          ],
          [
            "1/5",
            "1/5: second is strongly more important"
          ],
          [
            "1/6",
            "1/6"
          ],
          [
            "1/7",
            "1/7: second is very strongly more important"
          ],
          [
            "1/8",
            "1/8"
          ],
          [
            "1/9",
            "1/9: second is extremely more important"
          ]
        ],
        "default": "5"
      },
      {
        "key": "c34",
        "label": "Criterion 3 compared with criterion 4",
        "type": "select",
        "options": [
          [
            "9",
            "9: first is extremely more important"
          ],
          [
            "8",
            "8"
          ],
          [
            "7",
            "7: first is very strongly more important"
          ],
          [
            "6",
            "6"
          ],
          [
            "5",
            "5: first is strongly more important"
          ],
          [
            "4",
            "4"
          ],
          [
            "3",
            "3: first is moderately more important"
          ],
          [
            "2",
            "2"
          ],
          [
            "1",
            "1: equally important"
          ],
          [
            "1/2",
            "1/2"
          ],
          [
            "1/3",
            "1/3: second is moderately more important"
          ],
          [
            "1/4",
            "1/4"
          ],
          [
            "1/5",
            "1/5: second is strongly more important"
          ],
          [
            "1/6",
            "1/6"
          ],
          [
            "1/7",
            "1/7: second is very strongly more important"
          ],
          [
            "1/8",
            "1/8"
          ],
          [
            "1/9",
            "1/9: second is extremely more important"
          ]
        ],
        "default": "3"
      },
      {
        "key": "crMax",
        "label": "Highest consistency ratio accepted",
        "type": "number",
        "default": 0.1,
        "min": 0.01,
        "max": 0.5,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "h10",
        "label": "Option A scores (0 to 10)",
        "type": "heading"
      },
      {
        "key": "s11",
        "label": "Score on criterion 1",
        "type": "number",
        "unit": "points",
        "default": 8,
        "min": 0,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "s12",
        "label": "Score on criterion 2",
        "type": "number",
        "unit": "points",
        "default": 6,
        "min": 0,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "s13",
        "label": "Score on criterion 3",
        "type": "number",
        "unit": "points",
        "default": 5,
        "min": 0,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "s14",
        "label": "Score on criterion 4",
        "type": "number",
        "unit": "points",
        "default": 7,
        "min": 0,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h11",
        "label": "Option B scores (0 to 10)",
        "type": "heading"
      },
      {
        "key": "s21",
        "label": "Score on criterion 1",
        "type": "number",
        "unit": "points",
        "default": 6,
        "min": 0,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "s22",
        "label": "Score on criterion 2",
        "type": "number",
        "unit": "points",
        "default": 9,
        "min": 0,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "s23",
        "label": "Score on criterion 3",
        "type": "number",
        "unit": "points",
        "default": 7,
        "min": 0,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "s24",
        "label": "Score on criterion 4",
        "type": "number",
        "unit": "points",
        "default": 5,
        "min": 0,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h12",
        "label": "Option C scores (0 to 10)",
        "type": "heading"
      },
      {
        "key": "s31",
        "label": "Score on criterion 1",
        "type": "number",
        "unit": "points",
        "default": 7,
        "min": 0,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "s32",
        "label": "Score on criterion 2",
        "type": "number",
        "unit": "points",
        "default": 7,
        "min": 0,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "s33",
        "label": "Score on criterion 3",
        "type": "number",
        "unit": "points",
        "default": 8,
        "min": 0,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "s34",
        "label": "Score on criterion 4",
        "type": "number",
        "unit": "points",
        "default": 9,
        "min": 0,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "fmea-risk-priority",
    "name": "FMEA Risk Priority (RPN, Severity and Occurrence, Ranking and Action Flags)",
    "category": "Quality",
    "question": "Which of these failure modes need action first, judged by severity, occurrence and detection together and by severity alone?",
    "description": "For up to five failure modes rated 1 to 10 for severity, occurrence and detection: the risk priority number, the severity-occurrence product, a ranking led by severity flags and then by RPN, and which modes need action against your RPN threshold and severity review level.",
    "keywords": [
      "MAKEOS",
      "FMEA",
      "failure mode and effects analysis",
      "RPN",
      "risk priority number",
      "severity",
      "occurrence",
      "detection",
      "criticality"
    ],
    "fields": [
      {
        "key": "n",
        "label": "Failure modes rated",
        "type": "number",
        "unit": "modes",
        "default": 5,
        "min": 1,
        "max": 5,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "rpnMax",
        "label": "Risk priority number that requires action",
        "type": "number",
        "default": 100,
        "min": 1,
        "max": 1000,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "sevMax",
        "label": "Severity that always requires review",
        "type": "number",
        "default": 9,
        "min": 1,
        "max": 10,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "h13",
        "label": "Failure mode 1",
        "type": "heading"
      },
      {
        "key": "s1",
        "label": "Severity",
        "type": "number",
        "unit": "1 to 10",
        "default": 8,
        "min": 1,
        "max": 10,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "o1",
        "label": "Occurrence",
        "type": "number",
        "unit": "1 to 10",
        "default": 4,
        "min": 1,
        "max": 10,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "d1",
        "label": "Detection",
        "type": "number",
        "unit": "1 to 10",
        "default": 6,
        "min": 1,
        "max": 10,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "h14",
        "label": "Failure mode 2",
        "type": "heading"
      },
      {
        "key": "s2",
        "label": "Severity",
        "type": "number",
        "unit": "1 to 10",
        "default": 9,
        "min": 1,
        "max": 10,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "o2",
        "label": "Occurrence",
        "type": "number",
        "unit": "1 to 10",
        "default": 2,
        "min": 1,
        "max": 10,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "d2",
        "label": "Detection",
        "type": "number",
        "unit": "1 to 10",
        "default": 3,
        "min": 1,
        "max": 10,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "h15",
        "label": "Failure mode 3",
        "type": "heading"
      },
      {
        "key": "s3",
        "label": "Severity",
        "type": "number",
        "unit": "1 to 10",
        "default": 5,
        "min": 1,
        "max": 10,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "o3",
        "label": "Occurrence",
        "type": "number",
        "unit": "1 to 10",
        "default": 7,
        "min": 1,
        "max": 10,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "d3",
        "label": "Detection",
        "type": "number",
        "unit": "1 to 10",
        "default": 7,
        "min": 1,
        "max": 10,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "h16",
        "label": "Failure mode 4",
        "type": "heading"
      },
      {
        "key": "s4",
        "label": "Severity",
        "type": "number",
        "unit": "1 to 10",
        "default": 7,
        "min": 1,
        "max": 10,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "o4",
        "label": "Occurrence",
        "type": "number",
        "unit": "1 to 10",
        "default": 3,
        "min": 1,
        "max": 10,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "d4",
        "label": "Detection",
        "type": "number",
        "unit": "1 to 10",
        "default": 2,
        "min": 1,
        "max": 10,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "h17",
        "label": "Failure mode 5",
        "type": "heading"
      },
      {
        "key": "s5",
        "label": "Severity",
        "type": "number",
        "unit": "1 to 10",
        "default": 3,
        "min": 1,
        "max": 10,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "o5",
        "label": "Occurrence",
        "type": "number",
        "unit": "1 to 10",
        "default": 8,
        "min": 1,
        "max": 10,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "d5",
        "label": "Detection",
        "type": "number",
        "unit": "1 to 10",
        "default": 5,
        "min": 1,
        "max": 10,
        "step": "any",
        "integer": true,
        "sens": true
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "voltage-drop-check",
    "name": "Voltage Drop in a Low-Voltage Circuit (Resistance at Temperature, Reactance, Longest Run, Smallest Conductor)",
    "category": "Engineering",
    "question": "How much voltage does this cable lose at full load, is it within the allowed drop, how long could the run be, and what is the smallest conductor that would meet the limit?",
    "description": "Voltage drop for a single-phase or balanced three-phase circuit from the load current, route length, conductor material, cross-section, operating temperature, load power factor and the cable reactance you enter: conductor resistance at temperature, drop in volts and per cent, power lost in the conductors, the longest run within the limit and the smallest cross-section that meets it. It does not check current rating, protection or fault loop impedance.",
    "keywords": [
      "MAKEOS",
      "voltage drop",
      "cable sizing",
      "conductor resistance",
      "three-phase",
      "single-phase",
      "mV/A.m",
      "electrical"
    ],
    "fields": [
      {
        "key": "sys",
        "label": "Circuit type",
        "type": "select",
        "options": [
          [
            "3ph",
            "Balanced three-phase (voltage is line to line)"
          ],
          [
            "1ph",
            "Single-phase two-wire (voltage is line to neutral)"
          ]
        ],
        "default": "3ph"
      },
      {
        "key": "V",
        "label": "Nominal voltage",
        "type": "number",
        "unit": "V",
        "default": 400,
        "min": 1,
        "max": 1000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "I",
        "label": "Load current",
        "type": "number",
        "unit": "A",
        "default": 32,
        "min": 0.001,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "L",
        "label": "Route length, one way",
        "type": "number",
        "unit": "m",
        "default": 60,
        "min": 0.01,
        "max": 100000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "mat",
        "label": "Conductor material",
        "type": "select",
        "options": [
          [
            "cu",
            "Copper"
          ],
          [
            "al",
            "Aluminium"
          ]
        ],
        "default": "cu"
      },
      {
        "key": "A",
        "label": "Conductor cross-section",
        "type": "number",
        "unit": "mm²",
        "default": 6,
        "min": 0.5,
        "max": 1000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "T",
        "label": "Conductor operating temperature",
        "type": "number",
        "unit": "°C",
        "default": 75,
        "min": -20,
        "max": 250,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "pf",
        "label": "Load power factor",
        "type": "number",
        "default": 0.85,
        "min": 0.05,
        "max": 1,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "X",
        "label": "Cable reactance per conductor",
        "type": "number",
        "unit": "mΩ/m",
        "default": 0.1,
        "min": 0,
        "max": 2,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "lim",
        "label": "Allowed voltage drop",
        "type": "number",
        "unit": "%",
        "default": 5,
        "min": 0.1,
        "max": 20,
        "step": "any",
        "integer": false,
        "sens": false
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "power-factor-correction",
    "name": "Power Factor Correction (Capacitor kvar, Capacitance per Phase, Current and Demand Saving)",
    "category": "Engineering",
    "question": "How much capacitive kvar raises this load to the target power factor, what capacitance does each capacitor need, and how much do the current and the kVA demand fall?",
    "description": "Reactive power before and after correction from the real power and the two power factors, the capacitor bank rating, the capacitance per capacitor for delta, star or single-phase connection at your voltage and frequency, the line current and apparent power before and after, the reduction in conductor losses and a monthly demand charge saving at the tariff you enter.",
    "keywords": [
      "MAKEOS",
      "power factor",
      "PFC",
      "capacitor bank",
      "kvar",
      "reactive power",
      "kVA demand",
      "electrical"
    ],
    "fields": [
      {
        "key": "sys",
        "label": "Supply",
        "type": "select",
        "options": [
          [
            "delta",
            "Three-phase, capacitors in delta"
          ],
          [
            "star",
            "Three-phase, capacitors in star"
          ],
          [
            "1ph",
            "Single-phase"
          ]
        ],
        "default": "delta"
      },
      {
        "key": "P",
        "label": "Real power of the load",
        "type": "number",
        "unit": "kW",
        "default": 250,
        "min": 0.001,
        "max": 100000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "pf1",
        "label": "Existing power factor",
        "type": "number",
        "default": 0.78,
        "min": 0.05,
        "max": 0.999,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "pf2",
        "label": "Target power factor",
        "type": "number",
        "default": 0.95,
        "min": 0.1,
        "max": 1,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "V",
        "label": "Supply voltage (line to line for three-phase)",
        "type": "number",
        "unit": "V",
        "default": 400,
        "min": 1,
        "max": 50000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "f",
        "label": "Supply frequency",
        "type": "number",
        "unit": "Hz",
        "default": 50,
        "min": 1,
        "max": 1000,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "tariff",
        "label": "Demand charge",
        "type": "number",
        "unit": "AUD per kVA per month",
        "default": 12,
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
    "id": "lumen-method-lighting",
    "name": "Lumen Method Lighting Layout (Room Index, Luminaire Count, Grid, Spacing and Power Density)",
    "category": "Engineering",
    "question": "How many luminaires give this room its target maintained illuminance, how should they be laid out, and what lighting power density results?",
    "description": "Lumen method for a rectangular room: the room index for looking up the utilisation factor, the number of luminaires for the target maintained illuminance, a rows-by-columns grid that meets it, the illuminance that grid gives, the spacing against your highest spacing-to-height ratio and the installed power per square metre.",
    "keywords": [
      "MAKEOS",
      "lumen method",
      "lighting design",
      "lux",
      "illuminance",
      "room index",
      "utilisation factor",
      "maintenance factor",
      "luminaire spacing"
    ],
    "fields": [
      {
        "key": "Lr",
        "label": "Room length",
        "type": "number",
        "unit": "m",
        "default": 20,
        "min": 0.5,
        "max": 1000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "Wr",
        "label": "Room width",
        "type": "number",
        "unit": "m",
        "default": 12,
        "min": 0.5,
        "max": 1000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "Hm",
        "label": "Luminaire height above the working plane",
        "type": "number",
        "unit": "m",
        "default": 3,
        "min": 0.1,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "E",
        "label": "Target maintained illuminance",
        "type": "number",
        "unit": "lx",
        "default": 400,
        "min": 1,
        "max": 20000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "lm",
        "label": "Luminous flux of one luminaire",
        "type": "number",
        "unit": "lm",
        "default": 6000,
        "min": 1,
        "max": 1000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "UF",
        "label": "Utilisation factor",
        "type": "number",
        "default": 0.6,
        "min": 0.01,
        "max": 1,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "MF",
        "label": "Maintenance factor",
        "type": "number",
        "default": 0.8,
        "min": 0.01,
        "max": 1,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "W",
        "label": "Power of one luminaire",
        "type": "number",
        "unit": "W",
        "default": 45,
        "min": 0.1,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "shr",
        "label": "Highest spacing-to-height ratio accepted",
        "type": "number",
        "default": 1.5,
        "min": 0.1,
        "max": 5,
        "step": "any",
        "integer": false,
        "sens": false
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "cash-conversion-cycle",
    "name": "Cash Conversion Cycle and Working Capital Release (DSO, DIO, DPO)",
    "category": "Money",
    "question": "How many days does cash spend tied up in debtors and stock, net of supplier credit, and how much cash would shortening those days release?",
    "description": "Days sales outstanding, days inventory outstanding and days payables outstanding from annual revenue, cost of goods sold and average balances, the cash conversion cycle against your target, trade working capital, and the cash released and yearly funding cost saved by collecting sooner, holding less stock and paying on agreed longer terms.",
    "keywords": [
      "MAKEOS",
      "cash conversion cycle",
      "working capital",
      "DSO",
      "DIO",
      "DPO",
      "debtor days",
      "stock days",
      "creditor days",
      "cash flow"
    ],
    "fields": [
      {
        "key": "rev",
        "label": "Annual revenue",
        "type": "number",
        "unit": "AUD",
        "default": 12000000,
        "min": 1,
        "max": 1000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "cogs",
        "label": "Annual cost of goods sold",
        "type": "number",
        "unit": "AUD",
        "default": 7800000,
        "min": 1,
        "max": 1000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "ar",
        "label": "Average trade receivables",
        "type": "number",
        "unit": "AUD",
        "default": 2100000,
        "min": 0,
        "max": 1000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "inv",
        "label": "Average inventory",
        "type": "number",
        "unit": "AUD",
        "default": 1500000,
        "min": 0,
        "max": 1000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "ap",
        "label": "Average trade payables",
        "type": "number",
        "unit": "AUD",
        "default": 900000,
        "min": 0,
        "max": 1000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "days",
        "label": "Days in the period",
        "type": "number",
        "unit": "days",
        "default": 365,
        "min": 28,
        "max": 366,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "target",
        "label": "Target cash conversion cycle",
        "type": "number",
        "unit": "days",
        "default": 75,
        "min": -365,
        "max": 1000,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "h18",
        "label": "Improvement case",
        "type": "heading"
      },
      {
        "key": "dDSO",
        "label": "Reduction in days sales outstanding",
        "type": "number",
        "unit": "days",
        "default": 10,
        "min": 0,
        "max": 365,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "dDIO",
        "label": "Reduction in days inventory outstanding",
        "type": "number",
        "unit": "days",
        "default": 7,
        "min": 0,
        "max": 365,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "dDPO",
        "label": "Increase in days payables outstanding",
        "type": "number",
        "unit": "days",
        "default": 5,
        "min": 0,
        "max": 365,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "rate",
        "label": "Cost of funds",
        "type": "number",
        "unit": "% a year",
        "default": 8,
        "min": 0,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "wacc-hurdle-rate",
    "name": "Weighted Average Cost of Capital and Project Hurdle Rate (CAPM, After-Tax Debt)",
    "category": "Money",
    "question": "What does this business pay for its capital, what return should a project of this risk clear, and does the project’s expected return clear it?",
    "description": "Cost of equity by the capital asset pricing model, after-tax cost of debt, market-value weights, the weighted average cost of capital, a hurdle rate with your project risk adjustment, and the margin between the project’s internal rate of return and that hurdle.",
    "keywords": [
      "MAKEOS",
      "WACC",
      "cost of capital",
      "hurdle rate",
      "CAPM",
      "beta",
      "cost of equity",
      "cost of debt",
      "discount rate"
    ],
    "fields": [
      {
        "key": "rf",
        "label": "Risk-free rate",
        "type": "number",
        "unit": "%",
        "default": 4.4,
        "min": -5,
        "max": 30,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "beta",
        "label": "Equity beta",
        "type": "number",
        "default": 1.1,
        "min": 0,
        "max": 5,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "mrp",
        "label": "Expected market return above the risk-free rate",
        "type": "number",
        "unit": "%",
        "default": 6,
        "min": 0,
        "max": 30,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "kd",
        "label": "Pre-tax cost of debt",
        "type": "number",
        "unit": "%",
        "default": 7,
        "min": 0,
        "max": 50,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "tax",
        "label": "Corporate tax rate",
        "type": "number",
        "unit": "%",
        "default": 30,
        "min": 0,
        "max": 60,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "E",
        "label": "Market value of equity",
        "type": "number",
        "unit": "AUD",
        "default": 6000000,
        "min": 0,
        "max": 10000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "D",
        "label": "Market value of debt",
        "type": "number",
        "unit": "AUD",
        "default": 4000000,
        "min": 0,
        "max": 10000000000000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "adj",
        "label": "Project risk adjustment",
        "type": "number",
        "unit": "percentage points",
        "default": 2,
        "min": -10,
        "max": 30,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "irr",
        "label": "Project internal rate of return",
        "type": "number",
        "unit": "%",
        "default": 14,
        "min": -100,
        "max": 1000,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ],
    "collection": "MAKEOS"
  }
]);
