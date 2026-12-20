// KEVOS® batch 108: athletics engineering tools (track geometry, surfacing, throws, jumps, drag, scoring, heats, pace)
window.GOCORE_TOOLS = (window.GOCORE_TOOLS || []).concat([
  {
    "id": "track-lane-stagger",
    "name": "Running Track Lane Staggers (Line of Running, Lap Length of Each Lane, 200 m to 4 × 400 m Starts)",
    "category": "Geometry",
    "question": "How far ahead must each lane start so that every athlete runs the same distance, and how long is a lap in each lane of this track?",
    "description": "Radius of the line of running and lap length in every lane of an oval track of two straights and two semicircular bends, with the start stagger for races run in lanes for one, two or three bends, and for the 800 m and 4 × 400 m, where athletes cut in after the break line. Exact values and marking values rounded up to the millimetre.",
    "keywords": [
      "MAKEOS",
      "running track",
      "athletics track",
      "lane stagger",
      "staggered start",
      "line of running",
      "400 m track",
      "break line",
      "track marking",
      "lane length"
    ],
    "fields": [
      {
        "key": "ev",
        "label": "Race",
        "type": "select",
        "options": [
          [
            "200",
            "200 m (one bend in lanes)"
          ],
          [
            "400",
            "400 m (two bends in lanes)"
          ],
          [
            "800",
            "800 m (one bend in lanes, then cut in after the break line)"
          ],
          [
            "4x100",
            "4 × 100 m relay (three bends in lanes)"
          ],
          [
            "4x400",
            "4 × 400 m relay (three bends in lanes, then cut in)"
          ]
        ],
        "default": "400"
      },
      {
        "key": "lanes",
        "label": "Lanes",
        "type": "number",
        "unit": "lanes",
        "default": 8,
        "min": 2,
        "max": 10,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "R",
        "label": "Radius of the inside kerb (construction radius)",
        "type": "number",
        "unit": "m",
        "default": 36.5,
        "min": 5,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "S",
        "label": "Length of each straight",
        "type": "number",
        "unit": "m",
        "default": 84.39,
        "min": 0,
        "max": 300,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "w",
        "label": "Lane width (including its outer line)",
        "type": "number",
        "unit": "m",
        "default": 1.22,
        "min": 0.8,
        "max": 1.5,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "d1",
        "label": "Line of running in lane 1, measured out from the kerb",
        "type": "number",
        "unit": "m",
        "default": 0.3,
        "min": 0,
        "max": 0.6,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "dn",
        "label": "Line of running in lanes 2 and beyond, out from the inner lane line",
        "type": "number",
        "unit": "m",
        "default": 0.2,
        "min": 0,
        "max": 0.6,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "running-track-surface-quantities",
    "name": "Running Track Surface Quantities and Budget (Surfaced Area, Overall Size, Lane Line Length, Material Volume)",
    "category": "Quoting",
    "question": "How many square metres of synthetic surface, how many metres of lane line and what budget does an oval running track of this size need?",
    "description": "Surfaced area of the oval running lanes from the kerb radius, straight length, number and width of lanes, plus any extra areas you enter, with the overall length and width, the total length and painted area of the lane lines, the volume of surfacing at your thickness and a budget from your own rates and contingency.",
    "keywords": [
      "MAKEOS",
      "running track",
      "synthetic track",
      "track surfacing",
      "track area",
      "line marking",
      "sports ground",
      "quantity take-off",
      "track budget",
      "athletics facility"
    ],
    "fields": [
      {
        "key": "lanes",
        "label": "Lanes",
        "type": "number",
        "unit": "lanes",
        "default": 8,
        "min": 1,
        "max": 10,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "w",
        "label": "Lane width (including its outer line)",
        "type": "number",
        "unit": "m",
        "default": 1.22,
        "min": 0.8,
        "max": 1.5,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "R",
        "label": "Radius of the inside kerb",
        "type": "number",
        "unit": "m",
        "default": 36.5,
        "min": 5,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "S",
        "label": "Length of each straight",
        "type": "number",
        "unit": "m",
        "default": 84.39,
        "min": 0,
        "max": 300,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "extra",
        "label": "Extra surfaced areas (run-outs, D areas, runways)",
        "type": "number",
        "unit": "m²",
        "default": 0,
        "min": 0,
        "max": 50000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "lw",
        "label": "Width of each lane line",
        "type": "number",
        "unit": "m",
        "default": 0.05,
        "min": 0.02,
        "max": 0.15,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "t",
        "label": "Surfacing thickness",
        "type": "number",
        "unit": "mm",
        "default": 13,
        "min": 1,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "rate",
        "label": "Supply and lay rate for the surface",
        "type": "number",
        "unit": "$/m²",
        "default": 95,
        "min": 0,
        "max": 10000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "mrate",
        "label": "Line marking rate",
        "type": "number",
        "unit": "$/m",
        "default": 4.5,
        "min": 0,
        "max": 1000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "cont",
        "label": "Contingency",
        "type": "number",
        "unit": "%",
        "default": 10,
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
    "id": "throw-release-range",
    "name": "Shot Put and Throwing Range from Release Speed, Angle and Height (Flight Time, Peak Height, Best Angle)",
    "category": "Mechanics",
    "question": "How far will an implement released at this speed, angle and height fly, what angle would give the most distance, and what is worth more: a little more speed or a better angle?",
    "description": "Drag-free projectile flight from the release speed, release angle and release height to a landing height: horizontal range, flight time, peak height, the best angle and the range at that angle for the same speed and height, and the extra distance from 0.1 m/s more speed or one more degree. Suited to the shot put; air drag and lift matter for discus and javelin.",
    "keywords": [
      "MAKEOS",
      "shot put",
      "projectile",
      "release angle",
      "release speed",
      "optimum angle",
      "throwing",
      "range",
      "athletics biomechanics",
      "trajectory"
    ],
    "fields": [
      {
        "key": "v",
        "label": "Release speed",
        "type": "number",
        "unit": "m/s",
        "default": 13.5,
        "min": 0.1,
        "max": 40,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "th",
        "label": "Release angle above horizontal",
        "type": "number",
        "unit": "°",
        "default": 37,
        "min": -10,
        "max": 89,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h",
        "label": "Release height above the ground",
        "type": "number",
        "unit": "m",
        "default": 2.1,
        "min": 0,
        "max": 5,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hl",
        "label": "Landing height above the ground",
        "type": "number",
        "unit": "m",
        "default": 0,
        "min": -5,
        "max": 5,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "g",
        "label": "Gravitational acceleration",
        "type": "number",
        "unit": "m/s²",
        "default": 9.81,
        "min": 9.7,
        "max": 9.9,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "jump-energy-height",
    "name": "High Jump and Pole Vault Height from Take-off Speed (Energy Model, Highest Bar, Speed Needed for a Target Bar)",
    "category": "Mechanics",
    "question": "How high can this athlete raise their centre of mass from their take-off speed, what bar does that clear, and what speed would a higher bar need?",
    "description": "Energy model of the vertical jumps. Pole vault: the run-up's kinetic energy, at the conversion efficiency you enter, becomes height, plus the height gained by pushing on the pole. High jump: the vertical take-off velocity becomes height. Gives the rise and peak of the centre of mass, the highest bar for your clearance margin and the take-off speed a target bar needs.",
    "keywords": [
      "MAKEOS",
      "pole vault",
      "high jump",
      "energy",
      "take-off speed",
      "centre of mass",
      "bar height",
      "kinetic energy",
      "athletics biomechanics",
      "jumping"
    ],
    "fields": [
      {
        "key": "ev",
        "label": "Event",
        "type": "select",
        "options": [
          [
            "pv",
            "Pole vault"
          ],
          [
            "hj",
            "High jump"
          ]
        ],
        "default": "pv"
      },
      {
        "key": "hpv",
        "label": "Pole vault",
        "type": "heading"
      },
      {
        "key": "v",
        "label": "Horizontal speed at take-off",
        "type": "number",
        "unit": "m/s",
        "default": 9.5,
        "min": 0,
        "max": 15,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "eta",
        "label": "Share of kinetic energy turned into height",
        "type": "number",
        "unit": "fraction",
        "default": 0.9,
        "min": 0.1,
        "max": 1,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "push",
        "label": "Height gained by pushing on the pole",
        "type": "number",
        "unit": "m",
        "default": 0.3,
        "min": 0,
        "max": 1.5,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hhj",
        "label": "High jump",
        "type": "heading"
      },
      {
        "key": "vz",
        "label": "Vertical velocity at take-off",
        "type": "number",
        "unit": "m/s",
        "default": 4.5,
        "min": 0,
        "max": 8,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hboth",
        "label": "Both events",
        "type": "heading"
      },
      {
        "key": "h0",
        "label": "Centre of mass height at take-off",
        "type": "number",
        "unit": "m",
        "default": 1.05,
        "min": 0.3,
        "max": 2,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "margin",
        "label": "Centre of mass height above the bar at clearance",
        "type": "number",
        "unit": "m",
        "default": 0.1,
        "min": -0.3,
        "max": 0.6,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "bar",
        "label": "Target bar height",
        "type": "number",
        "unit": "m",
        "default": 5.3,
        "min": 0.5,
        "max": 7,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "sprint-wind-drag",
    "name": "Sprinter Air Drag and Wind Reading (Drag Force and Power, Head or Tail Wind, Altitude, Legal Wind Check)",
    "category": "Mechanics",
    "question": "How much air resistance does a sprinter push against at this speed, how much does a following or opposing wind change it, and is the wind reading within the limit for records?",
    "description": "Aerodynamic drag on a running athlete from speed, wind and drag area: air density at altitude, relative air speed, drag force and power, the change from still air, and a check of the wind reading against the limit for records. A tail wind is positive. Drag area defaults to a published estimate for a sprinter of about 80 kg.",
    "keywords": [
      "MAKEOS",
      "sprint",
      "wind assistance",
      "air resistance",
      "drag",
      "tail wind",
      "head wind",
      "altitude",
      "wind gauge",
      "athletics biomechanics"
    ],
    "fields": [
      {
        "key": "v",
        "label": "Running speed",
        "type": "number",
        "unit": "m/s",
        "default": 10,
        "min": 0.5,
        "max": 15,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "w",
        "label": "Wind reading (tail wind positive, head wind negative)",
        "type": "number",
        "unit": "m/s",
        "default": 2.0,
        "min": -10,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "cda",
        "label": "Drag area of the athlete (drag coefficient × frontal area)",
        "type": "number",
        "unit": "m²",
        "default": 0.23,
        "min": 0.05,
        "max": 1,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "H",
        "label": "Altitude of the track",
        "type": "number",
        "unit": "m",
        "default": 0,
        "min": -500,
        "max": 5000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "rho0",
        "label": "Air density at sea level",
        "type": "number",
        "unit": "kg/m³",
        "default": 1.184,
        "min": 0.9,
        "max": 1.4,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "lim",
        "label": "Wind limit for records",
        "type": "number",
        "unit": "m/s",
        "default": 2.0,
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
    "id": "combined-events-points",
    "name": "Decathlon and Heptathlon Points (Combined Events Scoring Formula, Points per Event, Gap to a Target Total)",
    "category": "Mathematics",
    "question": "How many points does each performance score in a decathlon or heptathlon, what is the total, which events carry the score and how far is it from the target?",
    "description": "Points for each event of the men's decathlon or women's heptathlon from the published combined events scoring formula, points = A·(B − T)^C for running and A·(M − B)^C for jumps and throws, rounded down to whole points; the total, the strongest and weakest events, and the gap to a target total. Fully automatic times only.",
    "keywords": [
      "MAKEOS",
      "decathlon",
      "heptathlon",
      "combined events",
      "scoring tables",
      "points",
      "athletics",
      "multi-events",
      "track and field",
      "score calculator"
    ],
    "fields": [
      {
        "key": "ev",
        "label": "Competition",
        "type": "select",
        "options": [
          [
            "dec",
            "Decathlon (men)"
          ],
          [
            "hep",
            "Heptathlon (women)"
          ]
        ],
        "default": "dec"
      },
      {
        "key": "hdec",
        "label": "Decathlon results",
        "type": "heading"
      },
      {
        "key": "d100",
        "label": "100 m time",
        "type": "number",
        "unit": "s",
        "default": 10.5,
        "min": 5,
        "max": 60,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "dlj",
        "label": "Long jump",
        "type": "number",
        "unit": "m",
        "default": 7.5,
        "min": 0,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "dsp",
        "label": "Shot put",
        "type": "number",
        "unit": "m",
        "default": 15.0,
        "min": 0,
        "max": 30,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "dhj",
        "label": "High jump",
        "type": "number",
        "unit": "m",
        "default": 2.05,
        "min": 0,
        "max": 3,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "d400",
        "label": "400 m time",
        "type": "number",
        "unit": "s",
        "default": 47.5,
        "min": 30,
        "max": 200,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "d110",
        "label": "110 m hurdles time",
        "type": "number",
        "unit": "s",
        "default": 14.0,
        "min": 8,
        "max": 60,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "ddt",
        "label": "Discus",
        "type": "number",
        "unit": "m",
        "default": 45.0,
        "min": 0,
        "max": 90,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "dpv",
        "label": "Pole vault",
        "type": "number",
        "unit": "m",
        "default": 5.0,
        "min": 0,
        "max": 7,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "djt",
        "label": "Javelin",
        "type": "number",
        "unit": "m",
        "default": 65.0,
        "min": 0,
        "max": 110,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "d1500",
        "label": "1500 m time",
        "type": "number",
        "unit": "s",
        "default": 270.0,
        "min": 150,
        "max": 1000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "dtarget",
        "label": "Decathlon target total",
        "type": "number",
        "unit": "points",
        "default": 8000,
        "min": 0,
        "max": 12000,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "hhep",
        "label": "Heptathlon results",
        "type": "heading"
      },
      {
        "key": "h100h",
        "label": "100 m hurdles time",
        "type": "number",
        "unit": "s",
        "default": 13.2,
        "min": 8,
        "max": 60,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hhj",
        "label": "High jump",
        "type": "number",
        "unit": "m",
        "default": 1.85,
        "min": 0,
        "max": 3,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hsp",
        "label": "Shot put",
        "type": "number",
        "unit": "m",
        "default": 14.5,
        "min": 0,
        "max": 30,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h200",
        "label": "200 m time",
        "type": "number",
        "unit": "s",
        "default": 23.5,
        "min": 15,
        "max": 100,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hlj",
        "label": "Long jump",
        "type": "number",
        "unit": "m",
        "default": 6.5,
        "min": 0,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "hjt",
        "label": "Javelin",
        "type": "number",
        "unit": "m",
        "default": 50.0,
        "min": 0,
        "max": 90,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "h800",
        "label": "800 m time",
        "type": "number",
        "unit": "s",
        "default": 130.0,
        "min": 80,
        "max": 500,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "htarget",
        "label": "Heptathlon target total",
        "type": "number",
        "unit": "points",
        "default": 6000,
        "min": 0,
        "max": 10000,
        "step": "any",
        "integer": true,
        "sens": false
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "heats-and-lanes-allocation",
    "name": "Heats, Qualifiers and Seeding for a Track Race (Heat Sizes, Places and Fastest Losers, Serpentine Seeding, Session Time)",
    "category": "Operations",
    "question": "How many heats does this race need, how many athletes go in each, how many qualify on place and on time, how should the seeds be spread and how long will the round take?",
    "description": "Round planning for a track race run in lanes: the number of heats for the entries and lanes, balanced heat sizes, qualifiers by place from every heat and fastest losers on time to reach the number advancing, serpentine (zig-zag) seeding so the strongest athletes are spread across heats, empty lanes and the time the round takes.",
    "keywords": [
      "MAKEOS",
      "heats",
      "athletics meet",
      "seeding",
      "qualifiers",
      "fastest losers",
      "lanes",
      "timetable",
      "competition management",
      "track race"
    ],
    "fields": [
      {
        "key": "N",
        "label": "Athletes entered",
        "type": "number",
        "unit": "athletes",
        "default": 27,
        "min": 2,
        "max": 500,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "L",
        "label": "Lanes available",
        "type": "number",
        "unit": "lanes",
        "default": 8,
        "min": 2,
        "max": 12,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "A",
        "label": "Athletes to advance to the next round",
        "type": "number",
        "unit": "athletes",
        "default": 16,
        "min": 1,
        "max": 500,
        "step": "any",
        "integer": true,
        "sens": false
      },
      {
        "key": "race",
        "label": "Race duration including the start procedure",
        "type": "number",
        "unit": "min",
        "default": 2,
        "min": 0.1,
        "max": 60,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "turn",
        "label": "Changeover between heats",
        "type": "number",
        "unit": "min",
        "default": 4,
        "min": 0,
        "max": 60,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ],
    "collection": "MAKEOS"
  },
  {
    "id": "race-pace-splits",
    "name": "Race Pace and Lap Splits (Even or Negative Split, Pace per Kilometre and per Lap, Riegel Time Prediction)",
    "category": "Planning",
    "question": "What lap and kilometre pace does this target time need, what should the clock read at each lap, and what time does it predict for another distance?",
    "description": "Pace plan for a running race: average speed, pace per kilometre and per lap, the cumulative time at every lap mark counted back from the finish (so a 1500 m starts with a 300 m segment), an even or negative split, and Riegel's power-law prediction of the time for a second distance.",
    "keywords": [
      "MAKEOS",
      "pace",
      "splits",
      "lap times",
      "negative split",
      "race plan",
      "Riegel",
      "race prediction",
      "running",
      "athletics"
    ],
    "fields": [
      {
        "key": "D",
        "label": "Race distance",
        "type": "number",
        "unit": "m",
        "default": 1500,
        "min": 100,
        "max": 100000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "T",
        "label": "Target time",
        "type": "number",
        "unit": "s",
        "default": 240,
        "min": 1,
        "max": 100000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "lap",
        "label": "Lap length",
        "type": "number",
        "unit": "m",
        "default": 400,
        "min": 50,
        "max": 2000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "neg",
        "label": "Second half faster than the first (negative split)",
        "type": "number",
        "unit": "%",
        "default": 0,
        "min": -10,
        "max": 10,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "D2",
        "label": "Distance to predict",
        "type": "number",
        "unit": "m",
        "default": 5000,
        "min": 100,
        "max": 100000,
        "step": "any",
        "integer": false,
        "sens": true
      },
      {
        "key": "k",
        "label": "Fatigue exponent",
        "type": "number",
        "unit": "",
        "default": 1.06,
        "min": 1,
        "max": 1.2,
        "step": "any",
        "integer": false,
        "sens": true
      }
    ],
    "collection": "MAKEOS"
  }
]);
