// KEVOS® batch 107, third set
window.WORKOS_GUIDES = Object.assign(window.WORKOS_GUIDES || {}, {
  "running-power-model": {
    "purpose": "Running power from the three-part model: the energy cost of running on the flat times mass and speed, the power to push through the air at the air density for your temperature and pressure, and the power to climb the gradient. It reports each part, the total, power per kilogram, the share lost to the air, the pace the same power would give on a flat, calm road, and the time and mechanical work over a distance.",
    "uses": [
      "Estimate the power a planned pace needs before a race or a hilly training run.",
      "See how much a headwind, a hill or a change in body mass changes the power needed.",
      "Convert a pace on a hill or into wind into the equivalent flat, still-air pace."
    ],
    "users": [
      "Runners and coaches who train with power",
      "Engineers and students learning the physics of running",
      "Event planners assessing a course"
    ],
    "inputs": {
      "m": "Bathroom scales, dressed to run, with shoes.",
      "v": "Race pace or a planned training pace converted to km/h (60 ÷ minutes per km).",
      "grade": "A course profile or map: rise ÷ horizontal distance × 100.",
      "wind": "A local weather forecast or observation, as the component along your direction of running.",
      "ecor": "Your own power meter on a flat, calm run (power ÷ (mass × speed in m/s) gives J/kg/m, the same number as kJ/kg/km); about 1 is typical for footpod-style power.",
      "cda": "About 0.2 to 0.3 m² for an adult runner; larger for tall or broad runners and loose clothing.",
      "T": "The forecast or measured air temperature.",
      "p": "The station pressure from a weather service, or about 1013 hPa at sea level falling about 12 hPa per 100 m of altitude.",
      "dist": "The race or route distance."
    },
    "outputs": [
      "Air density",
      "Power on the flat",
      "Power against the air",
      "Power to climb",
      "Total running power",
      "Power per kilogram",
      "Share of power against the air",
      "Same power on a flat, still day",
      "Time for the distance",
      "Mechanical work over the distance"
    ],
    "method": [
      "Air density ρ = p ÷ (287.05 (T + 273.15)) with p in pascals.",
      "Power on the flat P_r = c m v, with c the energy cost in J/kg/m (numerically equal to kJ/kg/km) and v in m/s.",
      "Air resistance P_a = ½ ρ C_dA (v + v_w) |v + v_w| v, with v_w the headwind; climbing P_c = m g v sin(atan(grade)).",
      "Total P = P_r + P_a + P_c; the equivalent flat speed solves c m u + ½ ρ C_dA u³ = P by bisection.",
      "Example. 70 kg at 12 km/h on the flat in still air at 15 °C and 1013.25 hPa, c = 1.0 and C_dA = 0.24 m²: 233.3 + 5.4 = 238.8 W, 3.41 W/kg."
    ],
    "interpret": [
      "Power per kilogram, not watts, decides speed on the flat: two runners with the same W/kg run the same pace.",
      "Air resistance is small in still air at running speeds, but a headwind or a fast pace raises it quickly because it grows with the square of the air speed.",
      "A power meter reports its own scale; compare the model with your meter on a flat, calm run before using it for hills or wind."
    ],
    "limitations": [
      "Steady running only: no acceleration, turns or surface effects; downhill braking is not modelled.",
      "The energy cost and drag area are typical values unless you calibrate them; power meters from different makers can differ by a large margin.",
      "General information about exercise physics, not medical or coaching advice."
    ],
    "refs": [
      "Van Dijk, H. and van Megen, R. (2017) The Secret of Running. Meyer & Meyer Sport (background to the three-part running power model; no text or tables reproduced).",
      "Pugh, L. G. C. E. (1971) The influence of wind resistance in running and walking and the mechanical efficiency of work against horizontal or vertical forces. Journal of Physiology 213, 255–276.",
      "Di Prampero, P. E. (1986) The energy cost of human locomotion on land and in water. International Journal of Sports Medicine 7, 55–72.",
      "KEVOS® original worked examples, checked by hand and by an independent Python implementation."
    ]
  },
  "critical-power-two-tests": {
    "purpose": "Critical power (CP) and the work capacity above it (W′) from two maximal tests of different duration, or critical speed and D′ from the distance covered. It tabulates the power or speed the model allows for durations from 3 to 60 minutes and predicts the value for the duration you choose, with warnings where the model does not fit.",
    "uses": [
      "Find CP and W′ from a 3-minute and a 12-minute time trial.",
      "Set training targets from CP without a laboratory test.",
      "Estimate critical speed from two races or time trials without a power meter."
    ],
    "users": [
      "Runners and coaches",
      "Sports science students",
      "Engineers analysing human performance data"
    ],
    "inputs": {
      "mode": "Choose power when the tests were recorded with a power meter, distance when you only have time and distance.",
      "x1": "The average power, or the distance, of the first test from your watch or power meter file.",
      "t1": "The duration of the first test, from the same file.",
      "x2": "The average power, or the distance, of the second test.",
      "t2": "The duration of the second test.",
      "m": "Bathroom scales on the day of the tests.",
      "tq": "The duration of the effort you want to plan, for example a race."
    },
    "outputs": [
      "Critical power or critical speed",
      "W′ or D′",
      "Critical power per kilogram",
      "Power or speed for the duration chosen",
      "Table of sustainable power or speed by duration"
    ],
    "method": [
      "Work done in each test: W = P t (or distance D). The model W = CP t + W′ is a straight line through the two tests.",
      "CP = (W_long − W_short) ÷ (t_long − t_short); W′ = W_short − CP t_short.",
      "Power for a duration t: P(t) = CP + W′ ÷ t; speed for a duration: S(t) = CS + D′ ÷ t.",
      "Example. 340 W for 3 minutes and 285 W for 12 minutes: work 61.2 kJ and 205.2 kJ, CP = 144 kJ ÷ 540 s = 266.7 W, W′ = 61.2 − 48.0 = 13.2 kJ."
    ],
    "interpret": [
      "CP sits close to the boundary between steady and rising fatigue; efforts above it can only last until W′ is used.",
      "W′ is a store of work above CP, not a fixed sprint ability; it is spent faster the further above CP you run.",
      "Values that change by more than a few per cent between tests usually reflect pacing, conditions or the test course."
    ],
    "limitations": [
      "The two-parameter model fits best between about 2 and 20 minutes; it overstates both long efforts and very short ones.",
      "Both tests must be maximal and evenly paced, on similar ground and in similar conditions.",
      "General information, not medical or coaching advice; maximal tests are strenuous."
    ],
    "refs": [
      "Monod, H. and Scherrer, J. (1965) The work capacity of a synergic muscular group. Ergonomics 8, 329–338.",
      "Jones, A. M., Vanhatalo, A., Burnley, M., Morton, R. H. and Poole, D. C. (2010) Critical power: implications for determination of V̇O₂max and exercise tolerance. Medicine and Science in Sports and Exercise 42, 1876–1890.",
      "Hughson, R. L., Orok, C. J. and Staudt, L. E. (1984) A high velocity treadmill running test to assess endurance running potential. International Journal of Sports Medicine 5, 23–25.",
      "KEVOS® original worked examples, checked by an independent Python implementation."
    ]
  },
  "interval-power-targets": {
    "purpose": "The highest even power for every rep of an interval session, from critical power and W′: W′ is spent above CP during each rep and restored exponentially during each recovery below CP. The tool keeps the reserve of W′ you choose after the last rep and tabulates the balance rep by rep.",
    "uses": [
      "Set a power target that can be held for every rep, not just the first.",
      "Compare sessions with different rep lengths, recoveries and recovery power.",
      "See how much a jog recovery restores compared with a standing rest."
    ],
    "users": [
      "Runners and coaches who train with power",
      "Sports science students"
    ],
    "inputs": {
      "CP": "From recent tests or races, for example with the critical power tool.",
      "Wp": "From the same two-test analysis as CP.",
      "n": "The planned session.",
      "tw": "The planned session; convert a distance to time at your expected pace.",
      "tr": "The planned session.",
      "Pr": "Your typical power while walking or jogging between reps; a standing rest is close to zero.",
      "reserve": "0 per cent finishes completely spent; 10 to 20 per cent leaves the last rep controlled."
    },
    "outputs": [
      "Target power for every rep",
      "Power for a single rep from fresh",
      "W′ used in each rep",
      "Recovery time constant",
      "Share of the deficit restored in the first recovery",
      "W′ left after the last rep",
      "Table of the W′ balance"
    ],
    "method": [
      "During a rep at power P above CP: W′_end = W′_start − (P − CP) t_rep.",
      "During a recovery at power P_r below CP: W′_after = W′ − (W′ − W′_end) e^(−t_rec ÷ τ), with τ = 546 e^(−0.01 (CP − P_r)) + 316 seconds.",
      "The target is the highest P for which the lowest balance, after the last rep, equals the reserve; found by bisection between CP and CP + (W′ − reserve) ÷ t_rep.",
      "Example. CP 267 W, W′ 13.2 kJ, 6 × 120 s with 120 s at 150 W and a 10 per cent reserve: 295.0 W (110.5 per cent of CP)."
    ],
    "interpret": [
      "Short recoveries restore only a small part of W′, so each rep starts lower than the last; the target falls as the number of reps rises.",
      "A higher recovery power shortens nothing: the closer it is to CP, the slower W′ comes back.",
      "If the last rep cannot be held at the target, CP or W′ is set too high."
    ],
    "limitations": [
      "The recovery time constant was fitted to cycling; running may differ.",
      "Even power across reps; no account of heat, terrain or accumulated fatigue beyond W′.",
      "General information, not medical or coaching advice."
    ],
    "refs": [
      "Skiba, P. F., Chidnok, W., Vanhatalo, A. and Jones, A. M. (2012) Modeling the expenditure and reconstitution of work capacity above critical power. Medicine and Science in Sports and Exercise 44, 1526–1532.",
      "Monod, H. and Scherrer, J. (1965) The work capacity of a synergic muscular group. Ergonomics 8, 329–338.",
      "KEVOS® original worked examples, checked by an independent Python implementation."
    ]
  }
});
