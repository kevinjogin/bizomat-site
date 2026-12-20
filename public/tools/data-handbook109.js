// KEVOS® batch 109: quality, business, electrical, project, maintenance and strength training tools
window.GOCORE_TOOLS = (window.GOCORE_TOOLS || []).concat([
  {
      "id": "gauge-rr-study",
      "name": "Gauge Repeatability and Reproducibility Study (Average and Range Method: EV, AV, GRR, Part Variation, ndc, Share of Tolerance)",
      "category": "Quality",
      "question": "How much of the measured variation comes from the gauge and the people using it, and can the gauge tell the parts apart well enough for process control and inspection?",
      "description": "Turns the average ranges and averages of a crossed gauge study (two or three operators, two or three trials, up to ten parts) into repeatability, reproducibility, gauge R&R, part variation and total variation, their shares of total variation and of the tolerance, and the number of distinct categories.",
      "keywords": [
        "MAKEOS",
        "gauge R&R",
        "GR&R",
        "measurement system analysis",
        "MSA",
        "repeatability",
        "reproducibility",
        "average and range method",
        "number of distinct categories",
        "gauge study"
      ],
      "fields": [
        {
          "key": "k",
          "label": "Operators in the study",
          "type": "select",
          "options": [
            [
              "2",
              "Two operators"
            ],
            [
              "3",
              "Three operators"
            ]
          ],
          "default": "3"
        },
        {
          "key": "r",
          "label": "Trials per part by each operator",
          "type": "select",
          "options": [
            [
              "2",
              "Two trials"
            ],
            [
              "3",
              "Three trials"
            ]
          ],
          "default": "3"
        },
        {
          "key": "n",
          "label": "Parts in the study",
          "type": "number",
          "unit": "parts",
          "default": 10,
          "min": 2,
          "max": 10,
          "step": "any",
          "integer": true,
          "sens": false
        },
        {
          "key": "tol",
          "label": "Tolerance width (upper limit minus lower limit, 0 if none)",
          "type": "number",
          "unit": "measurement unit",
          "default": 0.2,
          "min": 0,
          "max": 1000000000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "hA",
          "label": "Operator A",
          "type": "heading"
        },
        {
          "key": "rbA",
          "label": "Average range across the parts",
          "type": "number",
          "unit": "measurement unit",
          "default": 0.004,
          "min": 0,
          "max": 1000000000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "xbA",
          "label": "Average of all readings",
          "type": "number",
          "unit": "measurement unit",
          "default": 10.002,
          "min": -1000000000,
          "max": 1000000000,
          "step": "any",
          "integer": false,
          "sens": false
        },
        {
          "key": "hB",
          "label": "Operator B",
          "type": "heading"
        },
        {
          "key": "rbB",
          "label": "Average range across the parts",
          "type": "number",
          "unit": "measurement unit",
          "default": 0.005,
          "min": 0,
          "max": 1000000000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "xbB",
          "label": "Average of all readings",
          "type": "number",
          "unit": "measurement unit",
          "default": 9.999,
          "min": -1000000000,
          "max": 1000000000,
          "step": "any",
          "integer": false,
          "sens": false
        },
        {
          "key": "hC",
          "label": "Operator C",
          "type": "heading"
        },
        {
          "key": "rbC",
          "label": "Average range across the parts",
          "type": "number",
          "unit": "measurement unit",
          "default": 0.0045,
          "min": 0,
          "max": 1000000000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "xbC",
          "label": "Average of all readings",
          "type": "number",
          "unit": "measurement unit",
          "default": 10.0035,
          "min": -1000000000,
          "max": 1000000000,
          "step": "any",
          "integer": false,
          "sens": false
        },
        {
          "key": "hP",
          "label": "Parts",
          "type": "heading"
        },
        {
          "key": "rp",
          "label": "Range of the part averages (largest minus smallest)",
          "type": "number",
          "unit": "measurement unit",
          "default": 0.05,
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
      "id": "customer-lifetime-value",
      "name": "Customer Lifetime Value and Acquisition Payback (Discounted Margin with Retention, Value to Cost Ratio, Retention Needed)",
      "category": "Money",
      "question": "What is one customer worth in today’s money over the relationship, does that justify what it costs to win them, and what retention would make the numbers work?",
      "description": "Discounts the gross margin of an average customer over a horizon with a constant yearly retention rate, compares it with the acquisition cost, gives the simple payback, the expected customer life, the value with no horizon and the retention needed for a target value to cost ratio, with a year by year table.",
      "keywords": [
        "MAKEOS",
        "customer lifetime value",
        "CLV",
        "LTV",
        "customer acquisition cost",
        "CAC",
        "LTV to CAC",
        "retention rate",
        "churn",
        "marketing payback"
      ],
      "fields": [
        {
          "key": "aov",
          "label": "Average order value (excluding GST)",
          "type": "number",
          "unit": "AUD",
          "default": 120,
          "min": 0.01,
          "max": 1000000000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "freq",
          "label": "Orders per customer a year",
          "type": "number",
          "unit": "orders a year",
          "default": 4,
          "min": 0.01,
          "max": 10000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "gm",
          "label": "Gross margin on sales",
          "type": "number",
          "unit": "%",
          "default": 40,
          "min": 0.1,
          "max": 100,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "ret",
          "label": "Customers kept from one year to the next",
          "type": "number",
          "unit": "%",
          "default": 70,
          "min": 0,
          "max": 99.9,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "disc",
          "label": "Discount rate",
          "type": "number",
          "unit": "% a year",
          "default": 10,
          "min": 0,
          "max": 50,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "years",
          "label": "Horizon",
          "type": "number",
          "unit": "years",
          "default": 10,
          "min": 1,
          "max": 30,
          "step": "any",
          "integer": true,
          "sens": false
        },
        {
          "key": "cac",
          "label": "Cost to acquire one customer (0 if not known)",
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
          "key": "target",
          "label": "Target ratio of lifetime value to acquisition cost",
          "type": "number",
          "unit": "to 1",
          "default": 3,
          "min": 1,
          "max": 20,
          "step": "any",
          "integer": false,
          "sens": false
        }
      ],
      "collection": "MAKEOS"
    },
    {
      "id": "ups-battery-runtime",
      "name": "UPS Battery Runtime and Autonomy Check (Peukert Capacity, Ageing and Temperature Factors, Strings Needed)",
      "category": "Engineering",
      "question": "How long will this UPS battery carry the load, and how much capacity or how many parallel strings does the required autonomy need?",
      "description": "Works out the battery current for a UPS load through the inverter, the runtime with Peukert’s law and the usable-share, end-of-life and temperature factors, the runtime if capacity did not fall with current, and the capacity per string and number of strings needed for the required autonomy.",
      "keywords": [
        "MAKEOS",
        "UPS",
        "battery runtime",
        "autonomy",
        "Peukert",
        "VRLA",
        "battery sizing",
        "standby power",
        "uninterruptible power supply",
        "IEEE 485"
      ],
      "fields": [
        {
          "key": "p",
          "label": "Load on the UPS (real power)",
          "type": "number",
          "unit": "kW",
          "default": 20,
          "min": 0.01,
          "max": 10000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "eff",
          "label": "Inverter efficiency at this load",
          "type": "number",
          "unit": "%",
          "default": 92,
          "min": 50,
          "max": 100,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "v",
          "label": "Nominal battery voltage (DC bus)",
          "type": "number",
          "unit": "V",
          "default": 384,
          "min": 2,
          "max": 2000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "strings",
          "label": "Parallel battery strings installed",
          "type": "number",
          "unit": "strings",
          "default": 1,
          "min": 1,
          "max": 20,
          "step": "any",
          "integer": true,
          "sens": false
        },
        {
          "key": "treq",
          "label": "Required autonomy",
          "type": "number",
          "unit": "minutes",
          "default": 30,
          "min": 1,
          "max": 1440,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "hb",
          "label": "Battery data",
          "type": "heading"
        },
        {
          "key": "c",
          "label": "Rated capacity of one string",
          "type": "number",
          "unit": "Ah",
          "default": 100,
          "min": 0.1,
          "max": 100000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "h",
          "label": "Discharge time for the rated capacity",
          "type": "number",
          "unit": "hours",
          "default": 20,
          "min": 0.05,
          "max": 100,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "k",
          "label": "Peukert exponent",
          "type": "number",
          "default": 1.2,
          "min": 1,
          "max": 1.6,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "dod",
          "label": "Share of capacity usable to the cut-off voltage",
          "type": "number",
          "unit": "%",
          "default": 100,
          "min": 10,
          "max": 100,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "age",
          "label": "End-of-life capacity",
          "type": "number",
          "unit": "% of rated",
          "default": 80,
          "min": 50,
          "max": 100,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "temp",
          "label": "Temperature capacity factor",
          "type": "number",
          "unit": "% of rated",
          "default": 100,
          "min": 50,
          "max": 120,
          "step": "any",
          "integer": false,
          "sens": true
        }
      ],
      "collection": "MAKEOS"
    },
    {
      "id": "off-grid-solar-sizing",
      "name": "Off-Grid Solar Array and Battery Sizing (Design-Month Energy Balance, Panels, Days of Autonomy, Series and Parallel Units)",
      "category": "Engineering",
      "question": "How large a solar array and battery bank does a stand-alone system need to meet a daily load in the worst month, with the days of autonomy wanted?",
      "description": "Sizes a stand-alone solar system from the daily AC energy use, inverter and battery efficiency, the design month’s peak sun hours and a derating factor: array power and panel count, yield margin, battery energy and ampere-hours for the days of autonomy, units in series and parallel, installed autonomy, daily cycling and charge rate.",
      "keywords": [
        "MAKEOS",
        "off-grid solar",
        "stand-alone power system",
        "SAPS",
        "solar battery sizing",
        "peak sun hours",
        "days of autonomy",
        "PV array sizing",
        "AS/NZS 4509",
        "renewable energy"
      ],
      "fields": [
        {
          "key": "e",
          "label": "AC energy used a day",
          "type": "number",
          "unit": "kWh a day",
          "default": 6,
          "min": 0.01,
          "max": 1000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "inv",
          "label": "Inverter efficiency",
          "type": "number",
          "unit": "%",
          "default": 93,
          "min": 50,
          "max": 100,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "beff",
          "label": "Battery round-trip efficiency",
          "type": "number",
          "unit": "%",
          "default": 95,
          "min": 50,
          "max": 100,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "ha",
          "label": "Solar array",
          "type": "heading"
        },
        {
          "key": "psh",
          "label": "Peak sun hours in the design month",
          "type": "number",
          "unit": "hours a day",
          "default": 3.5,
          "min": 0.5,
          "max": 9,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "der",
          "label": "Overall array derating (heat, dirt, wiring, mismatch)",
          "type": "number",
          "unit": "%",
          "default": 75,
          "min": 40,
          "max": 100,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "wp",
          "label": "Panel rating",
          "type": "number",
          "unit": "W",
          "default": 440,
          "min": 10,
          "max": 1000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "hb",
          "label": "Battery bank",
          "type": "heading"
        },
        {
          "key": "vsys",
          "label": "System battery voltage",
          "type": "number",
          "unit": "V",
          "default": 51.2,
          "min": 6,
          "max": 1000,
          "step": "any",
          "integer": false,
          "sens": false
        },
        {
          "key": "days",
          "label": "Days of autonomy",
          "type": "number",
          "unit": "days",
          "default": 3,
          "min": 0.5,
          "max": 10,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "dod",
          "label": "Maximum depth of discharge",
          "type": "number",
          "unit": "%",
          "default": 80,
          "min": 10,
          "max": 100,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "vu",
          "label": "Voltage of one battery unit",
          "type": "number",
          "unit": "V",
          "default": 12.8,
          "min": 1,
          "max": 1000,
          "step": "any",
          "integer": false,
          "sens": false
        },
        {
          "key": "ahu",
          "label": "Capacity of one battery unit",
          "type": "number",
          "unit": "Ah",
          "default": 200,
          "min": 1,
          "max": 10000,
          "step": "any",
          "integer": false,
          "sens": true
        }
      ],
      "collection": "MAKEOS"
    },
    {
      "id": "price-elasticity-profit",
      "name": "Price Change and Profit with Price Elasticity (Break-Even Volume Change, Predicted Volume, Most Profitable Price)",
      "category": "Money",
      "question": "Will a proposed price change raise or lower profit, given how sensitive customers are to price, and where does the model put the most profitable price?",
      "description": "Fits a straight-line or constant-elasticity demand curve through today’s price and volume with your price elasticity, then gives the volume and profit at the proposed price, the volume change the price change can absorb, the most profitable price in the model and a table of profit over a range of prices.",
      "keywords": [
        "MAKEOS",
        "price elasticity",
        "pricing",
        "price increase",
        "break-even sales change",
        "profit maximising price",
        "demand curve",
        "contribution margin",
        "Lerner index",
        "revenue management"
      ],
      "fields": [
        {
          "key": "p0",
          "label": "Current price (excluding GST)",
          "type": "number",
          "unit": "AUD",
          "default": 50,
          "min": 0.01,
          "max": 1000000000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "q0",
          "label": "Current sales volume",
          "type": "number",
          "unit": "units a period",
          "default": 2000,
          "min": 1,
          "max": 1000000000000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "c",
          "label": "Variable cost per unit",
          "type": "number",
          "unit": "AUD",
          "default": 22,
          "min": 0,
          "max": 1000000000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "f",
          "label": "Fixed costs a period",
          "type": "number",
          "unit": "AUD",
          "default": 30000,
          "min": 0,
          "max": 1000000000000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "e",
          "label": "Price elasticity of demand (negative)",
          "type": "number",
          "default": -1.6,
          "min": -10,
          "max": -0.05,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "dp",
          "label": "Proposed price change",
          "type": "number",
          "unit": "%",
          "default": 5,
          "min": -50,
          "max": 100,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "model",
          "label": "Shape of the demand curve",
          "type": "select",
          "options": [
            [
              "linear",
              "Straight line through today’s price and volume"
            ],
            [
              "constant",
              "Constant elasticity"
            ]
          ],
          "default": "linear"
        }
      ],
      "collection": "MAKEOS"
    },
    {
      "id": "critical-chain-buffers",
      "name": "Critical Chain Project Buffer and Fever Check (Root Square and Cut and Paste Buffers, Planned Duration, Buffer Zone, Burn Ratio)",
      "category": "Projects",
      "question": "How large should the project buffer be once safety is taken out of each task, does the plan meet the deadline, and is the buffer being used up faster than the chain is completed?",
      "description": "Takes safe and aggressive durations for up to eight tasks on a critical chain, sizes the project buffer by the root square and the cut and paste methods, gives the planned duration and deadline margin, and reports the buffer zone and burn ratio from progress to date.",
      "keywords": [
        "MAKEOS",
        "critical chain",
        "CCPM",
        "project buffer",
        "buffer management",
        "fever chart",
        "root square error",
        "Goldratt",
        "schedule contingency",
        "theory of constraints"
      ],
      "fields": [
        {
          "key": "n",
          "label": "Tasks on the critical chain",
          "type": "number",
          "unit": "tasks",
          "default": 6,
          "min": 2,
          "max": 8,
          "step": "any",
          "integer": true,
          "sens": false
        },
        {
          "key": "method",
          "label": "Project buffer method",
          "type": "select",
          "options": [
            [
              "rse",
              "Root square of the safety removed"
            ],
            [
              "cp",
              "Half the safety removed (cut and paste)"
            ]
          ],
          "default": "rse"
        },
        {
          "key": "deadline",
          "label": "Committed deadline from the start",
          "type": "number",
          "unit": "days",
          "default": 60,
          "min": 1,
          "max": 100000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "hA",
          "label": "Task A",
          "type": "heading"
        },
        {
          "key": "sA",
          "label": "Safe duration",
          "type": "number",
          "unit": "days",
          "default": 10,
          "min": 0,
          "max": 100000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "aA",
          "label": "Aggressive duration",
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
          "key": "hB",
          "label": "Task B",
          "type": "heading"
        },
        {
          "key": "sB",
          "label": "Safe duration",
          "type": "number",
          "unit": "days",
          "default": 15,
          "min": 0,
          "max": 100000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "aB",
          "label": "Aggressive duration",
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
          "key": "hC",
          "label": "Task C",
          "type": "heading"
        },
        {
          "key": "sC",
          "label": "Safe duration",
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
          "key": "aC",
          "label": "Aggressive duration",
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
          "key": "hD",
          "label": "Task D",
          "type": "heading"
        },
        {
          "key": "sD",
          "label": "Safe duration",
          "type": "number",
          "unit": "days",
          "default": 12,
          "min": 0,
          "max": 100000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "aD",
          "label": "Aggressive duration",
          "type": "number",
          "unit": "days",
          "default": 7,
          "min": 0,
          "max": 100000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "hE",
          "label": "Task E",
          "type": "heading"
        },
        {
          "key": "sE",
          "label": "Safe duration",
          "type": "number",
          "unit": "days",
          "default": 20,
          "min": 0,
          "max": 100000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "aE",
          "label": "Aggressive duration",
          "type": "number",
          "unit": "days",
          "default": 12,
          "min": 0,
          "max": 100000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "hF",
          "label": "Task F",
          "type": "heading"
        },
        {
          "key": "sF",
          "label": "Safe duration",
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
          "key": "aF",
          "label": "Aggressive duration",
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
          "key": "hG",
          "label": "Task G",
          "type": "heading"
        },
        {
          "key": "sG",
          "label": "Safe duration",
          "type": "number",
          "unit": "days",
          "default": 9,
          "min": 0,
          "max": 100000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "aG",
          "label": "Aggressive duration",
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
          "key": "hH",
          "label": "Task H",
          "type": "heading"
        },
        {
          "key": "sH",
          "label": "Safe duration",
          "type": "number",
          "unit": "days",
          "default": 7,
          "min": 0,
          "max": 100000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "aH",
          "label": "Aggressive duration",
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
          "key": "hp",
          "label": "Progress",
          "type": "heading"
        },
        {
          "key": "prog",
          "label": "Critical chain completed",
          "type": "number",
          "unit": "%",
          "default": 40,
          "min": 0,
          "max": 100,
          "step": "any",
          "integer": false,
          "sens": false
        },
        {
          "key": "used",
          "label": "Project buffer consumed",
          "type": "number",
          "unit": "days",
          "default": 6,
          "min": 0,
          "max": 100000,
          "step": "any",
          "integer": false,
          "sens": true
        }
      ],
      "collection": "MAKEOS"
    },
    {
      "id": "system-availability-redundancy",
      "name": "System Availability with Redundancy (Subsystems in Series, k-out-of-n Units, Downtime a Year, Weakest Subsystem)",
      "category": "Maintenance",
      "question": "How available is a plant system made of subsystems in series, some with standby units, how many hours a year will it be down, and which subsystem should be improved first?",
      "description": "Combines up to four subsystems in series, each a k-out-of-n group of repairable units with their MTBF and MTTR, into the system availability, expected downtime a year, the availability with no spare units, the weakest subsystem and the gain from one more unit there.",
      "keywords": [
        "MAKEOS",
        "availability",
        "redundancy",
        "k-out-of-n",
        "MTBF",
        "MTTR",
        "reliability block diagram",
        "standby pump",
        "downtime",
        "N+1"
      ],
      "fields": [
        {
          "key": "n",
          "label": "Subsystems in series",
          "type": "number",
          "unit": "subsystems",
          "default": 4,
          "min": 1,
          "max": 4,
          "step": "any",
          "integer": true,
          "sens": false
        },
        {
          "key": "target",
          "label": "Target availability",
          "type": "number",
          "unit": "%",
          "default": 99,
          "min": 50,
          "max": 99.9999,
          "step": "any",
          "integer": false,
          "sens": false
        },
        {
          "key": "hours",
          "label": "Hours in the year of operation",
          "type": "number",
          "unit": "hours",
          "default": 8760,
          "min": 1,
          "max": 8784,
          "step": "any",
          "integer": false,
          "sens": false
        },
        {
          "key": "hA",
          "label": "Subsystem A",
          "type": "heading"
        },
        {
          "key": "fA",
          "label": "Mean time between failures of one unit",
          "type": "number",
          "unit": "hours",
          "default": 2000,
          "min": 0.01,
          "max": 1000000000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "rA",
          "label": "Mean time to repair one unit",
          "type": "number",
          "unit": "hours",
          "default": 12,
          "min": 0,
          "max": 1000000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "uA",
          "label": "Units installed",
          "type": "number",
          "unit": "units",
          "default": 3,
          "min": 1,
          "max": 6,
          "step": "any",
          "integer": true,
          "sens": false
        },
        {
          "key": "kA",
          "label": "Units needed for the subsystem to work",
          "type": "number",
          "unit": "units",
          "default": 2,
          "min": 1,
          "max": 6,
          "step": "any",
          "integer": true,
          "sens": false
        },
        {
          "key": "hB",
          "label": "Subsystem B",
          "type": "heading"
        },
        {
          "key": "fB",
          "label": "Mean time between failures of one unit",
          "type": "number",
          "unit": "hours",
          "default": 50000,
          "min": 0.01,
          "max": 1000000000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "rB",
          "label": "Mean time to repair one unit",
          "type": "number",
          "unit": "hours",
          "default": 4,
          "min": 0,
          "max": 1000000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "uB",
          "label": "Units installed",
          "type": "number",
          "unit": "units",
          "default": 1,
          "min": 1,
          "max": 6,
          "step": "any",
          "integer": true,
          "sens": false
        },
        {
          "key": "kB",
          "label": "Units needed for the subsystem to work",
          "type": "number",
          "unit": "units",
          "default": 1,
          "min": 1,
          "max": 6,
          "step": "any",
          "integer": true,
          "sens": false
        },
        {
          "key": "hC",
          "label": "Subsystem C",
          "type": "heading"
        },
        {
          "key": "fC",
          "label": "Mean time between failures of one unit",
          "type": "number",
          "unit": "hours",
          "default": 1200,
          "min": 0.01,
          "max": 1000000000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "rC",
          "label": "Mean time to repair one unit",
          "type": "number",
          "unit": "hours",
          "default": 24,
          "min": 0,
          "max": 1000000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "uC",
          "label": "Units installed",
          "type": "number",
          "unit": "units",
          "default": 1,
          "min": 1,
          "max": 6,
          "step": "any",
          "integer": true,
          "sens": false
        },
        {
          "key": "kC",
          "label": "Units needed for the subsystem to work",
          "type": "number",
          "unit": "units",
          "default": 1,
          "min": 1,
          "max": 6,
          "step": "any",
          "integer": true,
          "sens": false
        },
        {
          "key": "hD",
          "label": "Subsystem D",
          "type": "heading"
        },
        {
          "key": "fD",
          "label": "Mean time between failures of one unit",
          "type": "number",
          "unit": "hours",
          "default": 3000,
          "min": 0.01,
          "max": 1000000000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "rD",
          "label": "Mean time to repair one unit",
          "type": "number",
          "unit": "hours",
          "default": 6,
          "min": 0,
          "max": 1000000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "uD",
          "label": "Units installed",
          "type": "number",
          "unit": "units",
          "default": 2,
          "min": 1,
          "max": 6,
          "step": "any",
          "integer": true,
          "sens": false
        },
        {
          "key": "kD",
          "label": "Units needed for the subsystem to work",
          "type": "number",
          "unit": "units",
          "default": 1,
          "min": 1,
          "max": 6,
          "step": "any",
          "integer": true,
          "sens": false
        }
      ],
      "collection": "MAKEOS"
    },
    {
      "id": "strength-training-load",
      "name": "Strength Training Load and Weekly Volume (One-Repetition Maximum from a Set, Reps in Reserve, Training Load, Weekly Sets)",
      "category": "Planning",
      "question": "What is my estimated one-repetition maximum from a recent set, what load suits the sets I plan, and how many hard sets a week does the plan give this muscle group?",
      "description": "Estimates the one-repetition maximum from a set with the Epley and Brzycki relations and reps in reserve, gives the load for a target number of reps and reps in reserve rounded to your plate step, a table of loads by reps to failure, the hard sets a week, the weekly volume load and the next step up.",
      "keywords": [
        "MAKEOS",
        "one rep max",
        "1RM calculator",
        "strength training",
        "reps in reserve",
        "RIR",
        "training volume",
        "progressive overload",
        "Epley",
        "Brzycki"
      ],
      "fields": [
        {
          "key": "w",
          "label": "Load lifted in the recent set",
          "type": "number",
          "unit": "kg",
          "default": 80,
          "min": 1,
          "max": 1000,
          "step": "any",
          "integer": false,
          "sens": true
        },
        {
          "key": "reps",
          "label": "Reps completed",
          "type": "number",
          "unit": "reps",
          "default": 6,
          "min": 1,
          "max": 15,
          "step": "any",
          "integer": true,
          "sens": false
        },
        {
          "key": "rir",
          "label": "Reps left in reserve at the end of the set",
          "type": "number",
          "unit": "reps",
          "default": 1,
          "min": 0,
          "max": 5,
          "step": "any",
          "integer": true,
          "sens": false
        },
        {
          "key": "formula",
          "label": "Estimating relation",
          "type": "select",
          "options": [
            [
              "avg",
              "Average of Epley and Brzycki"
            ],
            [
              "epley",
              "Epley"
            ],
            [
              "brzycki",
              "Brzycki"
            ]
          ],
          "default": "avg"
        },
        {
          "key": "hp",
          "label": "Plan",
          "type": "heading"
        },
        {
          "key": "tr",
          "label": "Target reps per set",
          "type": "number",
          "unit": "reps",
          "default": 8,
          "min": 1,
          "max": 15,
          "step": "any",
          "integer": true,
          "sens": false
        },
        {
          "key": "trir",
          "label": "Target reps in reserve",
          "type": "number",
          "unit": "reps",
          "default": 2,
          "min": 0,
          "max": 5,
          "step": "any",
          "integer": true,
          "sens": false
        },
        {
          "key": "sets",
          "label": "Hard sets in each session",
          "type": "number",
          "unit": "sets",
          "default": 4,
          "min": 1,
          "max": 10,
          "step": "any",
          "integer": true,
          "sens": false
        },
        {
          "key": "sess",
          "label": "Sessions a week for this muscle group",
          "type": "number",
          "unit": "sessions",
          "default": 2,
          "min": 1,
          "max": 7,
          "step": "any",
          "integer": true,
          "sens": false
        },
        {
          "key": "inc",
          "label": "Smallest load step available",
          "type": "number",
          "unit": "kg",
          "default": 2.5,
          "min": 0.25,
          "max": 20,
          "step": "any",
          "integer": false,
          "sens": false
        },
        {
          "key": "prog",
          "label": "Load increase when the target reps get easy",
          "type": "number",
          "unit": "%",
          "default": 2.5,
          "min": 0,
          "max": 10,
          "step": "any",
          "integer": false,
          "sens": false
        }
      ],
      "collection": "MAKEOS"
    }
]);
