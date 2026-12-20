// KEVOS® batch 108
window.WORKOS_GUIDES = Object.assign(window.WORKOS_GUIDES || {}, {
  "track-lane-stagger": {
    "purpose": "Lap length along the line of running in each lane, and the start stagger each lane needs so that every athlete covers the race distance, for races in lanes for one, two or three bends, including the cut-in after the break line in the 800 m and 4 × 400 m.",
    "uses": [
      "Check the staggers painted on an existing track before a meet or a resurfacing.",
      "Set out start lines on a new or non-standard track, such as a school oval with a smaller radius.",
      "Explain to officials and students why lane 8 starts more than 50 m ahead in a 400 m race."
    ],
    "users": [
      "Track and sports-ground engineers and surveyors",
      "Facility managers and line-marking contractors",
      "Athletics officials, coaches and teachers"
    ],
    "inputs": {
      "ev": "The event's rules on how many bends are run in lanes; the race programme names the event.",
      "lanes": "Count the marked lanes on the track or the drawing.",
      "R": "The construction radius on the track drawing or certificate: 36.5 m on a World Athletics 400 m standard track.",
      "S": "The straight length on the track drawing: 84.39 m on the 400 m standard track, so that lane 1 measures 400 m.",
      "w": "The lane width on the drawing or measured centre to centre of the lines: 1.22 m on a standard track.",
      "d1": "The measurement rule of the governing body: 0.30 m from a raised kerb (0.20 m from a painted line where there is no kerb).",
      "dn": "The measurement rule of the governing body: 0.20 m from the outer edge of the inner lane line."
    },
    "outputs": [
      "Radius of the line of running in each lane",
      "Lap length in each lane",
      "Stagger of each lane",
      "Marking value rounded up to the millimetre",
      "Stagger of the outside lane"
    ],
    "method": [
      "Line of running: lane 1 at r1 = R + d1; lane n at rn = R + (n − 1)·w + dn. A lap in lane n is 2·S + 2·π·rn.",
      "Each bend run in lanes is a half circle, so lane n runs π·(rn − r1) further per bend than lane 1. Stagger = bends × π·(rn − r1).",
      "After the break line an athlete in lane n runs a straight diagonal to lane 1's line at the end of the straight: allowance = √(S² + (rn − r1)²) − S, added to the stagger of the 800 m and 4 × 400 m.",
      "Marking value: the one-bend stagger rounded up to the next millimetre, multiplied by the bends, plus the cut-in allowance, rounded to the millimetre. On the standard track this reproduces the World Athletics marking plan for lanes 2 to 4.",
      "Example. Standard track, 400 m, lane 2: r2 = 36.5 + 1.22 + 0.20 = 37.92 m, r1 = 36.80 m, stagger = 2π × 1.12 = 7.037 m (marked 7.038 m). Lane 1 laps 2 × 84.39 + 2π × 36.80 = 400.001 m."
    ],
    "interpret": [
      "A stagger of zero in lane 1 is correct: every other lane is measured against it.",
      "Small differences of a millimetre or two from a published plan come from rounding conventions, not from the geometry."
    ],
    "limitations": [
      "Two equal straights and two semicircular bends of one radius; not for double-bend (compound radius) tracks or banked indoor tracks.",
      "The cut-in allowance assumes athletes run straight from the break line to lane 1 at the end of the back straight.",
      "A track used for records must be surveyed and certified by the governing body; this calculation does not certify a track."
    ],
    "refs": [
      "World Athletics, Track and Field Facilities Manual, 400 m standard track marking plan (construction radius 36.500 m, lane 1 line of running 36.800 m, straights 84.390 m, lanes 1.22 m).",
      "UK Athletics, Know the Game: Athletics, A & C Black. Background on staggered starts and the break line.",
      "KEVOS® original worked examples, checked by an independent Python implementation."
    ]
  },
  "running-track-surface-quantities": {
    "purpose": "Surfaced area of the oval running lanes, the overall length and width of the oval, the length and painted area of the lane lines, the volume of surfacing material and a budget from your own rates, for early estimates and checks of a contractor's quantities.",
    "uses": [
      "Prepare a first budget for a new or resurfaced track before asking for quotations.",
      "Check the area and line lengths in a contractor's quotation.",
      "Compare six and eight lanes, or a smaller school radius, on area and cost."
    ],
    "users": [
      "Facility and asset managers",
      "Quantity surveyors and estimators",
      "Schools, councils and athletics clubs planning a track"
    ],
    "inputs": {
      "lanes": "The number of lanes in the design brief or on the drawing.",
      "w": "The drawing, or 1.22 m for a World Athletics standard track.",
      "R": "The construction radius on the drawing: 36.5 m on the 400 m standard track.",
      "S": "The straight length on the drawing: 84.39 m on the 400 m standard track.",
      "extra": "Measure the run-outs at each end of the home straight, the D areas, jump runways and aprons from the site plan.",
      "lw": "The marking specification: 50 mm lines are usual on athletics tracks.",
      "t": "The surfacing system's data sheet or the specification for the chosen product.",
      "rate": "A recent supplier or contractor rate for the chosen surfacing system, on the same basis of preparation and base works.",
      "mrate": "A line-marking contractor's rate per linear metre of 50 mm line.",
      "cont": "Your organisation's estimating policy for the stage of design; higher at concept stage."
    },
    "outputs": [
      "Surfaced area of the oval",
      "Total surfaced area",
      "Overall length and width",
      "Total lane line length",
      "Painted line area",
      "Volume of surfacing material",
      "Budget estimate"
    ],
    "method": [
      "Width of the running lanes W = lanes × lane width. Oval area = 2·S·W (straights) + π·((R + W)² − R²) (the two bends together make one ring).",
      "Overall length = S + 2·(R + W); overall width = 2·(R + W).",
      "Each lane's outer line runs around the oval at radius R + k·w − line width/2 for lane k, so its length is 2·S + 2·π·that radius; the lines are summed over all lanes.",
      "Volume = total area × thickness. Budget = (area × surface rate + line length × marking rate) × (1 + contingency).",
      "Example. Standard 8-lane track: W = 9.76 m, oval area = 1 647.3 + 2 537.6 = 4 184.9 m², overall 176.91 m × 92.52 m, lane lines 3 459.6 m."
    ],
    "interpret": [
      "The oval area excludes the infield, the run-out areas and the field event facilities unless you add them as extra areas.",
      "The budget covers the surface and lines only; base works, drainage, kerbs, fencing and equipment are separate."
    ],
    "limitations": [
      "Two equal straights and semicircular bends of one radius; extra areas are entered, not calculated.",
      "Rates are your inputs; the tool holds no prices.",
      "An estimate for planning, not a quotation or a design."
    ],
    "refs": [
      "World Athletics, Track and Field Facilities Manual, 400 m standard track (radius 36.5 m, straights 84.39 m, lanes 1.22 m).",
      "KEVOS® original worked examples, checked by an independent Python implementation."
    ]
  },
  "throw-release-range": {
    "purpose": "Range, flight time and peak height of an implement in drag-free flight from its release speed, angle and height, the best release angle and greatest range for that speed and height, and how much distance a small gain in speed or angle is worth.",
    "uses": [
      "Show athletes and students why release speed matters far more than release angle.",
      "Estimate the distance a measured release (from video) should produce.",
      "Check the drag-free optimum against an athlete's own best angle, which is usually lower."
    ],
    "users": [
      "Athletics coaches and throwers",
      "Sports science and physics teachers and students",
      "Biomechanists analysing video"
    ],
    "inputs": {
      "v": "Video analysis of the release (two frames either side, scaled to a known length) or a radar gun aimed along the flight.",
      "th": "Video analysis: the angle of the implement's path just after release, measured from the horizontal.",
      "h": "Video analysis or a direct measure of the hand's height at release; about 2 m for an adult thrower.",
      "hl": "Zero on a level sector; enter the difference if the landing area is higher or lower than the circle.",
      "g": "9.81 m/s² unless you need local gravity, which varies from about 9.78 to 9.83 m/s² over the earth."
    },
    "outputs": [
      "Range",
      "Flight time",
      "Peak height",
      "Best release angle",
      "Range at the best angle",
      "Distance lost to the angle",
      "Gain from 0.1 m/s more speed",
      "Gain from one more degree"
    ],
    "method": [
      "Components: vx = v·cos θ, vy = v·sin θ. With Δh = release height − landing height, flight time t = (vy + √(vy² + 2·g·Δh)) / g and range = vx·t.",
      "Peak height = release height + vy² / (2·g) when the angle is upward.",
      "Best angle for fixed speed and height: θ* = arcsin(v / √(2·v² + 2·g·Δh)); greatest range = (v/g)·√(v² + 2·g·Δh).",
      "Gains are found by recalculating with 0.1 m/s more speed and with one more degree.",
      "Example. 13.5 m/s at 37° from 2.1 m: range 20.31 m, flight 1.88 s, peak 5.46 m; best angle 42.1° gives 20.57 m, so the angle costs only 0.26 m."
    ],
    "interpret": [
      "The drag-free best angle is a ceiling for an athlete who could throw equally fast at every angle. Real throwers release more slowly at steeper angles, so their own best angle is lower, typically in the high 30s for the shot.",
      "A 1% gain in release speed is worth about 2% in range, far more than a degree of angle near the optimum."
    ],
    "limitations": [
      "No air drag or lift: reasonable for the shot and hammer, not for the discus or javelin, whose flight depends on aerodynamics.",
      "Range is measured from the release point; the official distance is measured from the inside of the stop board or arc.",
      "Speed, angle and height are treated as independent; for a real athlete they are linked."
    ],
    "refs": [
      "Linthorne, N. P. (2001) Optimum release angle in the shot put. Journal of Sports Sciences 19(5), 359–372.",
      "UK Athletics, Know the Game: Athletics, A & C Black. Background on throwing technique and implement masses.",
      "KEVOS® original worked examples, checked by an independent Python implementation."
    ]
  },
  "jump-energy-height": {
    "purpose": "Rise and peak height of the centre of mass from the take-off speed, the highest bar it clears with your clearance margin, and the take-off speed needed for a target bar, using conservation of energy for the pole vault and high jump.",
    "uses": [
      "Show a vaulter why run-up speed sets the ceiling on bar height.",
      "Estimate the speed or vertical velocity a target bar needs, to set a training goal.",
      "Explain to students how kinetic energy becomes potential energy in sport."
    ],
    "users": [
      "Jumps coaches and athletes",
      "Physics and sports science teachers and students",
      "Biomechanists"
    ],
    "inputs": {
      "ev": "The event you are analysing.",
      "v": "Timing gates over the last 5 m of the run-up, or video analysis of the last strides.",
      "eta": "An assumed value: 1 is the ideal ceiling with no losses; lower values allow for energy lost in the take-off and the pole. Use your own measurements if you have them.",
      "push": "An assumed value from video: how far the athlete raises the centre of mass above the top of the pole's swing by pushing off.",
      "vz": "Force plate data or video analysis of the take-off.",
      "h0": "Video analysis or a body segment estimate; roughly 55% of standing height in an upright take-off.",
      "margin": "Video analysis of clearances; a good bar clearance can pass the centre of mass close to or even below the bar.",
      "bar": "The height you want to analyse."
    },
    "outputs": [
      "Rise of the centre of mass",
      "Peak height of the centre of mass",
      "Highest bar cleared",
      "Margin over the target bar",
      "Take-off speed needed for the target bar"
    ],
    "method": [
      "Pole vault: rise = η·v² / (2·g) from ½·m·v²·η = m·g·rise; peak = take-off height + rise + push.",
      "High jump: rise = vz² / (2·g); peak = take-off height + rise.",
      "Highest bar = peak − clearance margin. Speed needed: v = √(2·g·(bar + margin − take-off height − push)/η) for the vault, vz = √(2·g·(bar + margin − take-off height)) for the high jump.",
      "Example. 9.5 m/s, η 0.9, push 0.3 m, take-off 1.05 m: rise 4.14 m, peak 5.49 m, highest bar 5.39 m with a 0.1 m margin."
    ],
    "interpret": [
      "The result is a ceiling set by energy; technique decides how close an athlete gets to it.",
      "Speed enters squared: 5% more run-up speed gives about 10% more rise."
    ],
    "limitations": [
      "Energy model only: ignores the pole's bending and the athlete's work during the swing, except through the efficiency and push you enter.",
      "The efficiency and push are assumptions unless you have measured them; the defaults are examples.",
      "Not a safety assessment: pole selection, grip height and landing equipment follow the coach and the rules."
    ],
    "refs": [
      "Linthorne, N. P., Guzman, M. S. and Bridgett, L. A. (2005) Optimum take-off angle in the long jump. Journal of Sports Sciences 23(7), 703–712. Background on take-off mechanics.",
      "UK Athletics, Know the Game: Athletics, A & C Black. Background on the vertical jumps.",
      "KEVOS® original worked examples, checked by an independent Python implementation."
    ]
  },
  "sprint-wind-drag": {
    "purpose": "Drag force and the power spent against it for a running athlete from speed, wind and drag area, with air density adjusted for altitude, the change from running in still air, and a check of the wind reading against the limit for records.",
    "uses": [
      "Show how much a 2 m/s tail wind reduces the air resistance on a sprinter.",
      "Compare the effect of altitude on air resistance with the effect of wind.",
      "Check a wind gauge reading against the record limit after a race or jump."
    ],
    "users": [
      "Athletics coaches and officials",
      "Sports science and physics teachers and students",
      "Biomechanists"
    ],
    "inputs": {
      "v": "The race distance divided by the time for an average, or timing gates for a top speed; about 10 to 12 m/s for elite sprinters.",
      "w": "The official wind gauge reading for the race or jump, in metres per second along the straight.",
      "cda": "A published or measured estimate; 0.23 m² comes from a published sprint model for an 80 kg athlete. Larger athletes have more.",
      "H": "The venue's elevation above sea level from a map or the stadium's details.",
      "rho0": "1.184 kg/m³ is dry air at sea level near 25 °C; cooler air is denser (about 1.225 kg/m³ at 15 °C).",
      "lim": "The competition rules: 2.0 m/s for records in the sprints, sprint hurdles, long jump and triple jump."
    },
    "outputs": [
      "Air density at the altitude",
      "Air speed relative to the athlete",
      "Drag force",
      "Power against drag",
      "Drag force and power in still air",
      "Change from still air",
      "Wind within the limit"
    ],
    "method": [
      "Air density ρ = ρ0·exp(−0.000125·H), the altitude relation used in published sprint models.",
      "Relative air speed u = v − w (a tail wind reduces it). Drag force F = ½·ρ·CdA·u·|u|; power against drag P = F·v.",
      "Still air uses u = v. Change = (F − F still) / F still.",
      "Example. 10 m/s with +2.0 m/s at sea level: u = 8 m/s, F = 0.5 × 1.184 × 0.23 × 64 = 8.71 N, P = 87.1 W; still air 13.62 N, so drag falls by 36%."
    ],
    "interpret": [
      "Drag is a part of the total effort. Pugh's classic measurements put the energy spent against air at about 16% of the total for a 10.0 s 100 m and about 8% at 5000 m pace.",
      "Because force rises with the square of relative speed, a head wind costs more than the same tail wind saves."
    ],
    "limitations": [
      "Steady speed and steady wind along the straight; ignores acceleration, gusts, cross-winds and drafting.",
      "The drag area changes with body size, posture and clothing; the default is an estimate.",
      "Does not convert drag into a time correction; published corrections need a full sprint model."
    ],
    "refs": [
      "Mureika, J. R. (2000) A realistic quasi-physical model of the 100 metre dash. arXiv:physics/0007042 (drag area about 0.23 m² for 80 kg; ρ0 = 1.184; altitude factor exp(−0.000125·H)).",
      "Pugh, L. G. C. E. (1970) Oxygen intake in track and treadmill running with observations on the effect of air resistance. Journal of Physiology 207(3), 823–835.",
      "Pugh, L. G. C. E. (1971) The influence of wind resistance in running and walking. Journal of Physiology 213(2), 255–276.",
      "KEVOS® original worked examples, checked by an independent Python implementation."
    ]
  },
  "combined-events-points": {
    "purpose": "Points for every event of a decathlon or heptathlon from the combined events scoring formula, the total, each event's share, the strongest and weakest events and the gap to a target total.",
    "uses": [
      "Score a club or school combined event competition and check the official result sheet.",
      "Plan which events offer the most points for training time.",
      "Teach power functions and scoring design with real numbers."
    ],
    "users": [
      "Combined event athletes and coaches",
      "Competition officials and results teams",
      "Mathematics teachers and students"
    ],
    "inputs": {
      "ev": "The competition you are scoring.",
      "dtarget": "A qualifying standard, a club record or the athlete's own goal.",
      "htarget": "A qualifying standard, a club record or the athlete's own goal.",
      "d100": "The official result sheet; enter fully automatic (electronic) times in seconds.",
      "dlj": "The official result sheet: the best valid attempt, in metres.",
      "dsp": "The official result sheet: the best valid attempt, in metres.",
      "dhj": "The official result sheet: the best valid attempt, in metres.",
      "d400": "The official result sheet; enter fully automatic (electronic) times in seconds.",
      "d110": "The official result sheet; enter fully automatic (electronic) times in seconds.",
      "ddt": "The official result sheet: the best valid attempt, in metres.",
      "dpv": "The official result sheet: the best valid attempt, in metres.",
      "djt": "The official result sheet: the best valid attempt, in metres.",
      "d1500": "The official result sheet; enter fully automatic (electronic) times in seconds.",
      "h100h": "The official result sheet; enter fully automatic (electronic) times in seconds.",
      "hhj": "The official result sheet: the best valid attempt, in metres.",
      "hsp": "The official result sheet: the best valid attempt, in metres.",
      "h200": "The official result sheet; enter fully automatic (electronic) times in seconds.",
      "hlj": "The official result sheet: the best valid attempt, in metres.",
      "hjt": "The official result sheet: the best valid attempt, in metres.",
      "h800": "The official result sheet; enter fully automatic (electronic) times in seconds."
    },
    "outputs": [
      "Points in each event",
      "Total points",
      "Strongest and weakest events",
      "Gap to the target total"
    ],
    "method": [
      "Running events: points = INT(A·(B − T)^C), with T the time in seconds. Jumps: points = INT(A·(M − B)^C), with M in centimetres. Throws: the same with the distance in metres. A performance at or beyond B scores 0.",
      "A, B and C are fixed for each event and sex in the combined events scoring tables (for example the decathlon 100 m: A 25.4347, B 18, C 1.81).",
      "Total = sum of the event points; share = event points ÷ total.",
      "Check against the public record: 10.23, 7.88 m, 14.52 m, 2.01 m, 45.00, 13.69, 43.34 m, 5.20 m, 63.63 m and 4:17.52 give 9 045 points; 12.69, 1.86 m, 15.80 m, 22.56, 7.27 m, 45.66 m and 2:08.51 give 7 291 points."
    ],
    "interpret": [
      "Exponents C above 1 make the scoring progressive: each improvement is worth more points the better the athlete already is.",
      "Compare events by points per unit of improvement rather than by raw marks."
    ],
    "limitations": [
      "Fully automatic timing only; hand times are converted under the rules before scoring.",
      "Wind, implement and record conditions are not checked.",
      "Uses the published formula; the official printed tables and the governing body's software are the authority for results."
    ],
    "refs": [
      "International Association of Athletics Federations (now World Athletics) (2001, revised 2004) IAAF Scoring Tables for Combined Events.",
      "KEVOS® original worked examples, checked against two published totals and an independent Python implementation."
    ]
  },
  "heats-and-lanes-allocation": {
    "purpose": "Number and size of heats, qualifiers by place and fastest losers on time, serpentine seeding of the ranked entries across the heats, empty lanes and the duration of the round, for planning a meet timetable.",
    "uses": [
      "Draft the rounds and the timetable of a club, school or open meet from the entries.",
      "Check how many heats a late entry list now needs and whether the session still fits.",
      "Explain to athletes how qualification by place and by time works."
    ],
    "users": [
      "Meet directors and competition secretaries",
      "Track referees and officials",
      "School sports coordinators"
    ],
    "inputs": {
      "N": "The confirmed entry list after scratchings.",
      "L": "The lanes on the track that are in good condition for the race; some meets leave lane 1 empty.",
      "A": "The size of the next round, usually one full race of the lanes available or two semi-finals.",
      "race": "The time from calling the athletes to the start, the race itself and clearing the track.",
      "turn": "Experience from previous meets: the time between one heat's finish and the next heat's start."
    },
    "outputs": [
      "Number of heats",
      "Athletes in each heat",
      "Qualifiers by place per heat",
      "Fastest losers on time",
      "Empty lanes",
      "Seeds in each heat",
      "Duration of the round"
    ],
    "method": [
      "Heats = ceiling(entries ÷ lanes). The heat sizes are those the serpentine deal leaves, which differ by at most one.",
      "Qualifiers by place per heat Q = the smaller of floor(advancing ÷ heats) and the smallest heat size; fastest losers q = advancing − Q × heats.",
      "Serpentine seeding: rank the entries, then deal seeds 1 to h across the heats, h + 1 to 2h back in reverse, and so on.",
      "Duration = heats × (race + changeover).",
      "Example. 27 athletes, 8 lanes, 16 advance: 4 heats of 7, 7, 7 and 6; first 4 in each heat qualify, no fastest losers; heat 1 holds seeds 1, 8, 9, 16, 17, 24 and 25; the round takes 24 minutes."
    ],
    "interpret": [
      "Qualifying on place rewards racing; fastest losers reward times and favour later heats with more information.",
      "Serpentine seeding spreads the strength evenly, so heats are of similar quality."
    ],
    "limitations": [
      "Championship rules publish fixed tables of heats and qualifiers, and draw the lanes within seeding groups: use them where they apply.",
      "Seeding is by the ranking you supply; lane draws are not made here.",
      "Durations are averages; allow time for false starts, protests and presentations."
    ],
    "refs": [
      "World Athletics, Competition and Technical Rules (rounds, heats and qualification). Read the current edition.",
      "UK Athletics, Know the Game: Athletics, A & C Black. Background on officials and meet organisation.",
      "KEVOS® original worked examples, checked by an independent Python implementation."
    ]
  },
  "race-pace-splits": {
    "purpose": "Average speed, pace per kilometre and per lap, the clock time at every lap mark for an even or negative split, and a predicted time for a second distance from Riegel's power law.",
    "uses": [
      "Write lap splits on a card for an athlete or a pacemaker.",
      "Turn a goal time into a training pace per 400 m.",
      "Estimate a sensible goal for a new distance from a recent race."
    ],
    "users": [
      "Runners and coaches",
      "Pacemakers and meet officials",
      "Physical education teachers"
    ],
    "inputs": {
      "D": "The race distance in metres: 42 195 for a marathon.",
      "T": "The goal time in seconds (4:00.00 is 240; 2:30:00 is 9 000).",
      "lap": "400 m on a standard outdoor track, 200 m indoors, 1000 m for kilometre splits on the road.",
      "neg": "Zero for even pace; a small positive value, such as 1 to 2%, for a planned faster second half.",
      "D2": "The other race distance you are considering.",
      "k": "1.06 from Riegel's analysis of world records; well-trained endurance runners often fit slightly lower values."
    },
    "outputs": [
      "Average speed",
      "Pace per kilometre",
      "Pace per lap",
      "Clock time at each lap mark",
      "Predicted time for the second distance"
    ],
    "method": [
      "Average speed = D/T; pace per km = 1000·T/D; pace per lap = lap·T/D.",
      "Negative split n%: first-half speed v1 = (D/2)·(1 + 1/(1 + n))/T, second-half speed v2 = v1·(1 + n), so the total is still T. Time at distance d = d/v1 in the first half, then (D/2)/v1 + (d − D/2)/v2.",
      "Lap marks are counted back from the finish: the first segment is D mod lap (or a full lap), then one lap each. Above 100 laps, kilometre marks are used.",
      "Riegel: T2 = T·(D2/D)^k.",
      "Example. 1500 m in 4:00.00: 6.25 m/s, 2:40 per km, 64.0 s per lap; clock at 300 m 48.0 s, 700 m 1:52.0, 1100 m 2:56.0; predicted 5000 m 14:19.9."
    ],
    "interpret": [
      "Even pace is the most economical plan for most races; a small negative split protects against a fast start.",
      "Riegel's prediction is a guide: it assumes the athlete is as well trained for the second distance."
    ],
    "limitations": [
      "Riegel's relation was fitted to performances lasting about 3.5 to 230 minutes; outside that range it is less reliable.",
      "Splits assume steady pace within each half; tactics, wind, hills and the start are not modelled."
    ],
    "refs": [
      "Riegel, P. S. (1981) Athletic records and human endurance. American Scientist 69(3), 285–290.",
      "UK Athletics, Know the Game: Athletics, A & C Black. Background on pace judgement in middle-distance races.",
      "KEVOS® original worked examples, checked by an independent Python implementation."
    ]
  }
});
