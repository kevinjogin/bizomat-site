// KEVOS® batch 107, third set: running power, critical power and interval targets
window.GOCORE_TOOLS = (window.GOCORE_TOOLS || []).concat([
  {
    "id": "running-power-model",
    "name": "Running Power Model (Flat, Air and Climbing Power, Power per Kilogram, Equivalent Flat Pace)",
    "category": "Running",
    "question": "How many watts does running at this speed take for this runner, on this gradient and into this wind, and what pace would the same effort give on a flat, calm road?",
    "description": "Three-part model of running power: the energy cost of running on the flat times mass and speed, air resistance from the drag area, air density and headwind, and the power to climb the gradient. Reports each part, the total, power per kilogram, the share lost to the air, the equivalent flat still-air pace and the time and work over the distance.",
    "keywords": [
      "MAKEOS",
      "running power",
      "watts",
      "pace",
      "power to weight",
      "W/kg",
      "air resistance",
      "headwind",
      "gradient",
      "running economy"
    ],
    "fields": [
      {
        "key": "m",
        "label": "Runner's mass with clothing and shoes",
        "type": "number",
        "unit": "kg",
        "default": 70,
        "min": 20,
        "max": 250,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "v",
        "label": "Running speed",
        "type": "number",
        "unit": "km/h",
        "default": 12,
        "min": 1,
        "max": 30,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "grade",
        "label": "Gradient (positive uphill)",
        "type": "number",
        "unit": "%",
        "default": 0,
        "min": -30,
        "max": 30,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "wind",
        "label": "Headwind (negative for a tailwind)",
        "type": "number",
        "unit": "km/h",
        "default": 0,
        "min": -60,
        "max": 60,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "ecor",
        "label": "Energy cost of running on the flat",
        "type": "number",
        "unit": "kJ/kg/km",
        "default": 1.0,
        "min": 0.5,
        "max": 1.5,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "cda",
        "label": "Drag area (drag coefficient × frontal area)",
        "type": "number",
        "unit": "m²",
        "default": 0.24,
        "min": 0.05,
        "max": 1,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "T",
        "label": "Air temperature",
        "type": "number",
        "unit": "°C",
        "default": 15,
        "min": -30,
        "max": 50,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "p",
        "label": "Air pressure",
        "type": "number",
        "unit": "hPa",
        "default": 1013.25,
        "min": 500,
        "max": 1100,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "dist",
        "label": "Distance of the run",
        "type": "number",
        "unit": "km",
        "default": 10,
        "min": 0.1,
        "max": 300,
        "step": "any",
        "integer": false,
        "sens": false
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "critical-power-two-tests",
    "name": "Critical Power from Two Tests (CP and W′, or Critical Speed and D′, Sustainable Power by Duration)",
    "category": "Running",
    "question": "What critical power and work capacity above it do two maximal tests imply, and what power or speed can be held for a given duration?",
    "description": "Two-parameter critical power model from two maximal, evenly paced tests of different length: critical power (CP) and the work capacity above it (W′) from average power, or critical speed and D′ from distance. Tabulates the sustainable power or speed for 3 to 60 minutes and warns when the tests or the prediction fall outside the range where the model fits.",
    "keywords": [
      "MAKEOS",
      "critical power",
      "CP",
      "W prime",
      "critical speed",
      "D prime",
      "running power",
      "threshold",
      "time trial",
      "power duration"
    ],
    "fields": [
      {
        "key": "mode",
        "label": "What the tests measured",
        "type": "select",
        "options": [
          [
            "power",
            "Average power (W)"
          ],
          [
            "distance",
            "Distance covered (m)"
          ]
        ],
        "default": "power"
      },
      {
        "key": "x1",
        "label": "Test 1: average power, or distance covered",
        "type": "number",
        "unit": "W or m",
        "default": 340,
        "min": 0.001,
        "max": 100000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "t1",
        "label": "Test 1: duration",
        "type": "number",
        "unit": "min",
        "default": 3,
        "min": 0.25,
        "max": 120,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "x2",
        "label": "Test 2: average power, or distance covered",
        "type": "number",
        "unit": "W or m",
        "default": 285,
        "min": 0.001,
        "max": 100000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "t2",
        "label": "Test 2: duration",
        "type": "number",
        "unit": "min",
        "default": 12,
        "min": 0.25,
        "max": 120,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "m",
        "label": "Runner's mass",
        "type": "number",
        "unit": "kg",
        "default": 70,
        "min": 20,
        "max": 250,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "tq",
        "label": "Duration to predict",
        "type": "number",
        "unit": "min",
        "default": 20,
        "min": 0.5,
        "max": 300,
        "step": "any",
        "integer": false,
        "sens": false
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "interval-power-targets",
    "name": "Interval Power Targets (W′ Balance, Even Power for Every Rep, Recovery Time Constant)",
    "category": "Running",
    "question": "What is the highest even power I can hold for every rep of this interval session, given my critical power, W′, and the recoveries?",
    "description": "Sets an even target power for a session of repeated efforts from critical power and W′: W′ is spent above CP during each rep and restored exponentially during each recovery below CP. Finds the highest power that keeps the reserve you choose after the last rep, and tabulates the W′ balance rep by rep.",
    "keywords": [
      "MAKEOS",
      "interval training",
      "W prime balance",
      "critical power",
      "repetitions",
      "recovery",
      "running power",
      "workout",
      "target power"
    ],
    "fields": [
      {
        "key": "CP",
        "label": "Critical power",
        "type": "number",
        "unit": "W",
        "default": 267,
        "min": 10,
        "max": 2000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "Wp",
        "label": "Work capacity above CP (W′)",
        "type": "number",
        "unit": "kJ",
        "default": 13.2,
        "min": 0.1,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "n",
        "label": "Number of reps",
        "type": "number",
        "unit": "reps",
        "default": 6,
        "min": 1,
        "max": 30,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "tw",
        "label": "Duration of each rep",
        "type": "number",
        "unit": "s",
        "default": 120,
        "min": 5,
        "max": 3600,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "tr",
        "label": "Duration of each recovery",
        "type": "number",
        "unit": "s",
        "default": 120,
        "min": 0,
        "max": 3600,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "Pr",
        "label": "Power during the recoveries",
        "type": "number",
        "unit": "W",
        "default": 150,
        "min": 0,
        "max": 2000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "reserve",
        "label": "W′ to keep in reserve after the last rep",
        "type": "number",
        "unit": "%",
        "default": 10,
        "min": 0,
        "max": 99,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ],
    "collection": "MAKEOS"
  }
]);
