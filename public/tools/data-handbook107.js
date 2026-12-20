// KEVOS® batch 107: running and endurance training tools
window.GOCORE_TOOLS = (window.GOCORE_TOOLS || []).concat([
  {
    "id": "race-time-predictor",
    "category": "Running",
    "name": "Race Time Predictor (Riegel Power Law, Your Own Fatigue Exponent, Slowdown per Doubling of Distance)",
    "question": "What time should I expect over a new race distance, and do my existing race times hang together the way a well-trained distance runner’s do?",
    "description": "Predicts a race time from a recent race with the power law T₂ = T₁ (D₂/D₁)^b. Enter a second race to work out your own exponent, see how much your pace slows each time the distance doubles, and get predictions for 5 km to the marathon.",
    "keywords": [
      "race predictor",
      "Riegel",
      "marathon time",
      "half marathon",
      "10k",
      "5k",
      "fatigue exponent",
      "pace",
      "running"
    ],
    "fields": [
      {
        "key": "h1",
        "label": "Recent race",
        "type": "heading"
      },
      {
        "key": "d1",
        "label": "Distance of the recent race",
        "type": "number",
        "unit": "km",
        "default": 10,
        "min": 0.4,
        "max": 250,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "t1h",
        "label": "Finish time: hours",
        "type": "number",
        "unit": "h",
        "default": 0,
        "min": 0,
        "max": 99,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "t1m",
        "label": "Finish time: minutes",
        "type": "number",
        "unit": "min",
        "default": 45,
        "min": 0,
        "max": 59,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "t1s",
        "label": "Finish time: seconds",
        "type": "number",
        "unit": "s",
        "default": 0,
        "min": 0,
        "max": 59.99,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "h2",
        "label": "Race to predict",
        "type": "heading"
      },
      {
        "key": "d2",
        "label": "Distance to predict",
        "type": "number",
        "unit": "km",
        "default": 42.195,
        "min": 0.4,
        "max": 250,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "b",
        "label": "Fatigue exponent",
        "type": "number",
        "unit": "",
        "default": 1.06,
        "min": 1,
        "max": 1.3,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h3",
        "label": "Second race (optional)",
        "type": "heading"
      },
      {
        "key": "use2",
        "label": "Work out my own exponent from a second race",
        "type": "select",
        "options": [
          [
            "no",
            "No: use the exponent above"
          ],
          [
            "yes",
            "Yes: use the second race below"
          ]
        ],
        "default": "no"
      },
      {
        "key": "d3",
        "label": "Distance of the second race",
        "type": "number",
        "unit": "km",
        "default": 21.0975,
        "min": 0.4,
        "max": 250,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "t3h",
        "label": "Second race time: hours",
        "type": "number",
        "unit": "h",
        "default": 1,
        "min": 0,
        "max": 99,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "t3m",
        "label": "Second race time: minutes",
        "type": "number",
        "unit": "min",
        "default": 40,
        "min": 0,
        "max": 59,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "t3s",
        "label": "Second race time: seconds",
        "type": "number",
        "unit": "s",
        "default": 0,
        "min": 0,
        "max": 59.99,
        "step": "any",
        "integer": false,
        "sens": false
      }
    ]
  },
  {
    "id": "vdot-training-paces",
    "category": "Running",
    "name": "VDOT and Training Paces (Daniels–Gilbert Oxygen Cost and Time Limit Equations, Equivalent Race Times)",
    "question": "What does my recent race say about my aerobic fitness, and what paces should my easy, marathon, threshold, interval and repetition sessions be?",
    "description": "Works out the VDOT fitness score of a race with the published Daniels–Gilbert equations, then solves the same equations for equivalent race times from 1500 m to the marathon and for five training paces.",
    "keywords": [
      "VDOT",
      "VO2max",
      "training paces",
      "threshold pace",
      "interval pace",
      "easy pace",
      "Daniels",
      "race equivalence",
      "running"
    ],
    "fields": [
      {
        "key": "d",
        "label": "Race distance",
        "type": "number",
        "unit": "km",
        "default": 10,
        "min": 1.5,
        "max": 42.195,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "th",
        "label": "Finish time: hours",
        "type": "number",
        "unit": "h",
        "default": 0,
        "min": 0,
        "max": 9,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "tm",
        "label": "Finish time: minutes",
        "type": "number",
        "unit": "min",
        "default": 45,
        "min": 0,
        "max": 59,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "ts",
        "label": "Finish time: seconds",
        "type": "number",
        "unit": "s",
        "default": 0,
        "min": 0,
        "max": 59.99,
        "step": "any",
        "integer": false,
        "sens": false
      }
    ]
  },
  {
    "id": "heart-rate-zones",
    "category": "Running",
    "name": "Heart Rate Training Zones (Heart Rate Reserve or Percentage of Maximum, Estimated or Measured Maximum)",
    "question": "Which heart rates mark my five training zones, my easy aerobic ceiling and my likely marathon effort?",
    "description": "Five training zones from the Karvonen heart rate reserve method or from percentages of maximum heart rate, using a measured maximum or an age-based estimate, with Hadd’s practical guides for the aerobic ceiling and marathon effort.",
    "keywords": [
      "heart rate zones",
      "Karvonen",
      "heart rate reserve",
      "maximum heart rate",
      "aerobic",
      "Tanaka",
      "running",
      "cycling"
    ],
    "fields": [
      {
        "key": "age",
        "label": "Age",
        "type": "number",
        "unit": "years",
        "default": 45,
        "min": 10,
        "max": 100,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "rest",
        "label": "Resting heart rate",
        "type": "number",
        "unit": "bpm",
        "default": 55,
        "min": 30,
        "max": 110,
        "step": "any",
        "integer": true,
        "sens": true
      },
      {
        "key": "max",
        "label": "Measured maximum heart rate (0 to estimate)",
        "type": "number",
        "unit": "bpm",
        "default": 0,
        "min": 0,
        "max": 230,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "est",
        "label": "Estimate used when no maximum is measured",
        "type": "select",
        "options": [
          [
            "tanaka",
            "Tanaka: 208 − 0.7 × age"
          ],
          [
            "gellish",
            "Gellish: 207 − 0.7 × age"
          ],
          [
            "fox",
            "Traditional: 220 − age"
          ]
        ],
        "default": "tanaka"
      },
      {
        "key": "method",
        "label": "Zone method",
        "type": "select",
        "options": [
          [
            "hrr",
            "Heart rate reserve (Karvonen)"
          ],
          [
            "pmax",
            "Percentage of maximum"
          ]
        ],
        "default": "hrr"
      }
    ]
  },
  {
    "id": "aerobic-step-test",
    "category": "Running",
    "name": "Aerobic Heart Rate Step Test (Pace at Fixed Heart Rates, Two Tests Compared, Heart Rate Saved at the Same Pace)",
    "question": "Is my aerobic fitness improving: am I running faster at the same heart rate, and how many beats lower is the same pace now?",
    "description": "Compares two runs of a fixed-heart-rate step test, such as five 2400 m stages at 140 to 180 bpm: pace and beats per kilometre at each stage, the speed gained at each heart rate and the heart rate the new test needs for the old test’s pace.",
    "keywords": [
      "heart rate test",
      "aerobic test",
      "Hadd",
      "MAF test",
      "lactate threshold",
      "aerobic base",
      "pace at heart rate",
      "running"
    ],
    "fields": [
      {
        "key": "dist",
        "label": "Distance of each stage",
        "type": "number",
        "unit": "m",
        "default": 2400,
        "min": 400,
        "max": 5000,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "hrmax",
        "label": "Maximum heart rate",
        "type": "number",
        "unit": "bpm",
        "default": 190,
        "min": 120,
        "max": 230,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "cmp",
        "label": "Compare with a second test",
        "type": "select",
        "options": [
          [
            "yes",
            "Yes: compare test A with test B"
          ],
          [
            "no",
            "No: analyse test A only"
          ]
        ],
        "default": "yes"
      },
      {
        "key": "hs1",
        "label": "Stage 1",
        "type": "heading"
      },
      {
        "key": "hr1",
        "label": "Target heart rate",
        "type": "number",
        "unit": "bpm",
        "default": 140,
        "min": 80,
        "max": 230,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "am1",
        "label": "Test A time: minutes",
        "type": "number",
        "unit": "min",
        "default": 10,
        "min": 0,
        "max": 59,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "as1",
        "label": "Test A time: seconds",
        "type": "number",
        "unit": "s",
        "default": 0,
        "min": 0,
        "max": 59.99,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "bm1",
        "label": "Test B time: minutes",
        "type": "number",
        "unit": "min",
        "default": 9,
        "min": 0,
        "max": 59,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "bs1",
        "label": "Test B time: seconds",
        "type": "number",
        "unit": "s",
        "default": 32,
        "min": 0,
        "max": 59.99,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "hs2",
        "label": "Stage 2",
        "type": "heading"
      },
      {
        "key": "hr2",
        "label": "Target heart rate",
        "type": "number",
        "unit": "bpm",
        "default": 150,
        "min": 80,
        "max": 230,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "am2",
        "label": "Test A time: minutes",
        "type": "number",
        "unit": "min",
        "default": 9,
        "min": 0,
        "max": 59,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "as2",
        "label": "Test A time: seconds",
        "type": "number",
        "unit": "s",
        "default": 18,
        "min": 0,
        "max": 59.99,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "bm2",
        "label": "Test B time: minutes",
        "type": "number",
        "unit": "min",
        "default": 8,
        "min": 0,
        "max": 59,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "bs2",
        "label": "Test B time: seconds",
        "type": "number",
        "unit": "s",
        "default": 54,
        "min": 0,
        "max": 59.99,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "hs3",
        "label": "Stage 3",
        "type": "heading"
      },
      {
        "key": "hr3",
        "label": "Target heart rate",
        "type": "number",
        "unit": "bpm",
        "default": 160,
        "min": 80,
        "max": 230,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "am3",
        "label": "Test A time: minutes",
        "type": "number",
        "unit": "min",
        "default": 8,
        "min": 0,
        "max": 59,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "as3",
        "label": "Test A time: seconds",
        "type": "number",
        "unit": "s",
        "default": 42,
        "min": 0,
        "max": 59.99,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "bm3",
        "label": "Test B time: minutes",
        "type": "number",
        "unit": "min",
        "default": 8,
        "min": 0,
        "max": 59,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "bs3",
        "label": "Test B time: seconds",
        "type": "number",
        "unit": "s",
        "default": 21,
        "min": 0,
        "max": 59.99,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "hs4",
        "label": "Stage 4",
        "type": "heading"
      },
      {
        "key": "hr4",
        "label": "Target heart rate",
        "type": "number",
        "unit": "bpm",
        "default": 170,
        "min": 80,
        "max": 230,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "am4",
        "label": "Test A time: minutes",
        "type": "number",
        "unit": "min",
        "default": 8,
        "min": 0,
        "max": 59,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "as4",
        "label": "Test A time: seconds",
        "type": "number",
        "unit": "s",
        "default": 9,
        "min": 0,
        "max": 59.99,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "bm4",
        "label": "Test B time: minutes",
        "type": "number",
        "unit": "min",
        "default": 7,
        "min": 0,
        "max": 59,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "bs4",
        "label": "Test B time: seconds",
        "type": "number",
        "unit": "s",
        "default": 51,
        "min": 0,
        "max": 59.99,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "hs5",
        "label": "Stage 5",
        "type": "heading"
      },
      {
        "key": "hr5",
        "label": "Target heart rate",
        "type": "number",
        "unit": "bpm",
        "default": 180,
        "min": 80,
        "max": 230,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "am5",
        "label": "Test A time: minutes",
        "type": "number",
        "unit": "min",
        "default": 7,
        "min": 0,
        "max": 59,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "as5",
        "label": "Test A time: seconds",
        "type": "number",
        "unit": "s",
        "default": 41,
        "min": 0,
        "max": 59.99,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "bm5",
        "label": "Test B time: minutes",
        "type": "number",
        "unit": "min",
        "default": 7,
        "min": 0,
        "max": 59,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "bs5",
        "label": "Test B time: seconds",
        "type": "number",
        "unit": "s",
        "default": 27,
        "min": 0,
        "max": 59.99,
        "step": "any",
        "integer": false,
        "sens": false
      }
    ]
  },
  {
    "id": "training-load-acwr",
    "category": "Running",
    "name": "Training Load Check (Session RPE Load, Acute to Chronic Workload Ratio, Monotony and Strain)",
    "question": "Has my training load this week risen too fast for the load I am used to, and is it too repetitive?",
    "description": "Session RPE load (minutes × effort) for each day of the week, the weekly load against the three weeks before (acute to chronic workload ratio, coupled and uncoupled), the change from last week, and Foster’s monotony and strain.",
    "keywords": [
      "training load",
      "ACWR",
      "acute chronic",
      "session RPE",
      "monotony",
      "strain",
      "injury risk",
      "overtraining",
      "running"
    ],
    "fields": [
      {
        "key": "hMon",
        "label": "Monday",
        "type": "heading"
      },
      {
        "key": "mMon",
        "label": "Training time",
        "type": "number",
        "unit": "min",
        "default": 0,
        "min": 0,
        "max": 600,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "rMon",
        "label": "Session effort (RPE 0 to 10)",
        "type": "number",
        "unit": "",
        "default": 0,
        "min": 0,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "hTue",
        "label": "Tuesday",
        "type": "heading"
      },
      {
        "key": "mTue",
        "label": "Training time",
        "type": "number",
        "unit": "min",
        "default": 60,
        "min": 0,
        "max": 600,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "rTue",
        "label": "Session effort (RPE 0 to 10)",
        "type": "number",
        "unit": "",
        "default": 4,
        "min": 0,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "hWed",
        "label": "Wednesday",
        "type": "heading"
      },
      {
        "key": "mWed",
        "label": "Training time",
        "type": "number",
        "unit": "min",
        "default": 45,
        "min": 0,
        "max": 600,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "rWed",
        "label": "Session effort (RPE 0 to 10)",
        "type": "number",
        "unit": "",
        "default": 3,
        "min": 0,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "hThu",
        "label": "Thursday",
        "type": "heading"
      },
      {
        "key": "mThu",
        "label": "Training time",
        "type": "number",
        "unit": "min",
        "default": 70,
        "min": 0,
        "max": 600,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "rThu",
        "label": "Session effort (RPE 0 to 10)",
        "type": "number",
        "unit": "",
        "default": 6,
        "min": 0,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "hFri",
        "label": "Friday",
        "type": "heading"
      },
      {
        "key": "mFri",
        "label": "Training time",
        "type": "number",
        "unit": "min",
        "default": 0,
        "min": 0,
        "max": 600,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "rFri",
        "label": "Session effort (RPE 0 to 10)",
        "type": "number",
        "unit": "",
        "default": 0,
        "min": 0,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "hSat",
        "label": "Saturday",
        "type": "heading"
      },
      {
        "key": "mSat",
        "label": "Training time",
        "type": "number",
        "unit": "min",
        "default": 40,
        "min": 0,
        "max": 600,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "rSat",
        "label": "Session effort (RPE 0 to 10)",
        "type": "number",
        "unit": "",
        "default": 3,
        "min": 0,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "hSun",
        "label": "Sunday",
        "type": "heading"
      },
      {
        "key": "mSun",
        "label": "Training time",
        "type": "number",
        "unit": "min",
        "default": 120,
        "min": 0,
        "max": 600,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "rSun",
        "label": "Session effort (RPE 0 to 10)",
        "type": "number",
        "unit": "",
        "default": 5,
        "min": 0,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "hp",
        "label": "Previous weeks and limits",
        "type": "heading"
      },
      {
        "key": "w1",
        "label": "Load last week",
        "type": "number",
        "unit": "AU",
        "default": 1450,
        "min": 0,
        "max": 100000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "w2",
        "label": "Load two weeks ago",
        "type": "number",
        "unit": "AU",
        "default": 1350,
        "min": 0,
        "max": 100000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "w3",
        "label": "Load three weeks ago",
        "type": "number",
        "unit": "AU",
        "default": 1300,
        "min": 0,
        "max": 100000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hi",
        "label": "Upper ratio limit",
        "type": "number",
        "unit": "",
        "default": 1.3,
        "min": 1,
        "max": 3,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "lo",
        "label": "Lower ratio limit",
        "type": "number",
        "unit": "",
        "default": 0.8,
        "min": 0,
        "max": 1,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "monoMax",
        "label": "Monotony limit",
        "type": "number",
        "unit": "",
        "default": 2,
        "min": 1,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": false
      }
    ]
  },
  {
    "id": "grade-adjusted-pace",
    "category": "Running",
    "name": "Hilly Course Time Estimate (Grade-Adjusted Pace from Minetti’s Energy Cost of Running on Gradients)",
    "question": "How long will a hilly course take at the effort of my usual flat pace, and which climbs and descents cost or save the most time?",
    "description": "Splits a course into up to six sections with distance and climb or descent, adjusts your flat-ground pace by the energy cost of running on each gradient (Minetti and others, 2002) and gives section times, total time and the equivalent flat distance.",
    "keywords": [
      "grade adjusted pace",
      "hill running",
      "trail running",
      "elevation",
      "Minetti",
      "energy cost",
      "course time",
      "ultra",
      "running"
    ],
    "fields": [
      {
        "key": "pm",
        "label": "Flat-ground pace: minutes per km",
        "type": "number",
        "unit": "min",
        "default": 5,
        "min": 2,
        "max": 20,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "ps",
        "label": "Flat-ground pace: seconds per km",
        "type": "number",
        "unit": "s",
        "default": 30,
        "min": 0,
        "max": 59.99,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "n",
        "label": "Sections in the course",
        "type": "number",
        "unit": "sections",
        "default": 6,
        "min": 1,
        "max": 6,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "hs1",
        "label": "Section 1",
        "type": "heading"
      },
      {
        "key": "d1",
        "label": "Distance",
        "type": "number",
        "unit": "km",
        "default": 3,
        "min": 0.01,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "e1",
        "label": "Height gained (negative for a descent)",
        "type": "number",
        "unit": "m",
        "default": 0,
        "min": -5000,
        "max": 5000,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "hs2",
        "label": "Section 2",
        "type": "heading"
      },
      {
        "key": "d2",
        "label": "Distance",
        "type": "number",
        "unit": "km",
        "default": 2,
        "min": 0.01,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "e2",
        "label": "Height gained (negative for a descent)",
        "type": "number",
        "unit": "m",
        "default": 150,
        "min": -5000,
        "max": 5000,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "hs3",
        "label": "Section 3",
        "type": "heading"
      },
      {
        "key": "d3",
        "label": "Distance",
        "type": "number",
        "unit": "km",
        "default": 1.5,
        "min": 0.01,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "e3",
        "label": "Height gained (negative for a descent)",
        "type": "number",
        "unit": "m",
        "default": -120,
        "min": -5000,
        "max": 5000,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "hs4",
        "label": "Section 4",
        "type": "heading"
      },
      {
        "key": "d4",
        "label": "Distance",
        "type": "number",
        "unit": "km",
        "default": 4,
        "min": 0.01,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "e4",
        "label": "Height gained (negative for a descent)",
        "type": "number",
        "unit": "m",
        "default": 40,
        "min": -5000,
        "max": 5000,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "hs5",
        "label": "Section 5",
        "type": "heading"
      },
      {
        "key": "d5",
        "label": "Distance",
        "type": "number",
        "unit": "km",
        "default": 2.5,
        "min": 0.01,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "e5",
        "label": "Height gained (negative for a descent)",
        "type": "number",
        "unit": "m",
        "default": -70,
        "min": -5000,
        "max": 5000,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "hs6",
        "label": "Section 6",
        "type": "heading"
      },
      {
        "key": "d6",
        "label": "Distance",
        "type": "number",
        "unit": "km",
        "default": 2,
        "min": 0.01,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "e6",
        "label": "Height gained (negative for a descent)",
        "type": "number",
        "unit": "m",
        "default": 0,
        "min": -5000,
        "max": 5000,
        "step": "any",
        "integer": false,
        "sens": false
      }
    ]
  },
  {
    "id": "sweat-rate-fluid-plan",
    "category": "Running",
    "name": "Sweat Rate and Race Fluid Plan (Body Mass Change, Fluid to Hold a Mass Loss Limit, Carbohydrate and Sodium per Hour)",
    "question": "How much do I sweat, how much should I drink per hour in my race to limit body mass loss, and how much carbohydrate and sodium does that plan supply or lose?",
    "description": "Sweat rate from body mass before and after a training session, the fluid per hour that keeps race mass loss within your limit without drinking more than you sweat, the carbohydrate your drink supplies against a target, and sodium lost at your sweat concentration.",
    "keywords": [
      "sweat rate",
      "hydration",
      "fluid plan",
      "dehydration",
      "hyponatraemia",
      "carbohydrate per hour",
      "sodium",
      "marathon",
      "ultra",
      "running"
    ],
    "fields": [
      {
        "key": "hs",
        "label": "Test session",
        "type": "heading"
      },
      {
        "key": "pre",
        "label": "Body mass before",
        "type": "number",
        "unit": "kg",
        "default": 70,
        "min": 25,
        "max": 250,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "post",
        "label": "Body mass after",
        "type": "number",
        "unit": "kg",
        "default": 69.1,
        "min": 25,
        "max": 250,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "drink",
        "label": "Fluid drunk during the session",
        "type": "number",
        "unit": "L",
        "default": 0.5,
        "min": 0,
        "max": 20,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "urine",
        "label": "Urine passed during the session",
        "type": "number",
        "unit": "L",
        "default": 0,
        "min": 0,
        "max": 5,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "dur",
        "label": "Session duration",
        "type": "number",
        "unit": "min",
        "default": 75,
        "min": 10,
        "max": 1440,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hr",
        "label": "Race plan",
        "type": "heading"
      },
      {
        "key": "race",
        "label": "Expected race duration",
        "type": "number",
        "unit": "h",
        "default": 3.5,
        "min": 0.25,
        "max": 48,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "lim",
        "label": "Body mass loss limit",
        "type": "number",
        "unit": "%",
        "default": 2,
        "min": 0,
        "max": 5,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "cho",
        "label": "Carbohydrate target",
        "type": "number",
        "unit": "g/h",
        "default": 60,
        "min": 0,
        "max": 120,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "conc",
        "label": "Carbohydrate in the drink",
        "type": "number",
        "unit": "%",
        "default": 6,
        "min": 0,
        "max": 20,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "na",
        "label": "Sodium concentration of your sweat",
        "type": "number",
        "unit": "mg/L",
        "default": 900,
        "min": 100,
        "max": 3000,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ]
  },
  {
    "id": "training-block-taper",
    "category": "Running",
    "name": "Training Block and Taper Planner (Weekly Volume Build, Recovery Weeks, Peak, Taper and Long Run)",
    "question": "Can I build from my current weekly volume to my target peak before race day with steady increases and recovery weeks, and what does each week, long run and taper look like?",
    "description": "Week-by-week volume from today to race day: steady percentage increases, a lighter recovery week at a set interval, a hold at your target peak and a progressive taper, with the long run for each week and the week the peak is first reached.",
    "keywords": [
      "training plan",
      "mileage build",
      "10 percent rule",
      "taper",
      "recovery week",
      "cutback week",
      "long run",
      "marathon plan",
      "ultra plan",
      "running"
    ],
    "fields": [
      {
        "key": "cur",
        "label": "Current weekly volume",
        "type": "number",
        "unit": "km",
        "default": 50,
        "min": 5,
        "max": 400,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "peak",
        "label": "Target peak weekly volume",
        "type": "number",
        "unit": "km",
        "default": 70,
        "min": 5,
        "max": 400,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "weeks",
        "label": "Weeks until race day",
        "type": "number",
        "unit": "weeks",
        "default": 18,
        "min": 3,
        "max": 52,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "inc",
        "label": "Weekly increase in building weeks",
        "type": "number",
        "unit": "%",
        "default": 8,
        "min": 1,
        "max": 20,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "every",
        "label": "Recovery week every",
        "type": "number",
        "unit": "weeks",
        "default": 4,
        "min": 0,
        "max": 8,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "cut",
        "label": "Volume reduction in a recovery week",
        "type": "number",
        "unit": "%",
        "default": 25,
        "min": 0,
        "max": 60,
        "step": "any",
        "integer": false,
        "sens": false
      },
      {
        "key": "taper",
        "label": "Taper length",
        "type": "number",
        "unit": "weeks",
        "default": 2,
        "min": 0,
        "max": 4,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "red",
        "label": "Taper reduction by race week",
        "type": "number",
        "unit": "%",
        "default": 50,
        "min": 0,
        "max": 80,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "share",
        "label": "Long run share of weekly volume",
        "type": "number",
        "unit": "%",
        "default": 30,
        "min": 10,
        "max": 60,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "cap",
        "label": "Longest planned long run",
        "type": "number",
        "unit": "km",
        "default": 32,
        "min": 5,
        "max": 160,
        "step": "any",
        "integer": false,
        "sens": false
      }
    ]
  }
]);
