// KEVOS® batch 107
window.WORKOS_GUIDES = Object.assign(window.WORKOS_GUIDES || {}, {
  "race-time-predictor": {
    "purpose": "Predicts a finish time over a new distance from one recent race using the power law T₂ = T₁ (D₂/D₁)^b, and, from two races, works out your own fatigue exponent so the prediction reflects how you personally slow down as races get longer.",
    "uses": [
      "Set a realistic goal time and pace for a first half marathon or marathon from a recent 5 km or 10 km.",
      "Check whether your times across distances hang together, a sign of how well your endurance matches your speed."
    ],
    "users": [
      "Distance runners and triathletes",
      "Running coaches",
      "Event pacers and race planners"
    ],
    "inputs": {
      "d1": "The official distance of a race run all-out within the last eight weeks or so.",
      "t1h": "The chip or gun time of that race, from the results list or your watch.",
      "t1m": "The minutes part of that finish time.",
      "t1s": "The seconds part of that finish time.",
      "d2": "The official distance of the race you are preparing for.",
      "b": "Leave at 1.06 (Riegel’s published average) unless you have worked out your own value from two races.",
      "use2": "Choose Yes when you have a second recent race at a clearly different distance.",
      "d3": "A second recent all-out race, ideally at least twice or half the first distance.",
      "t3h": "The hours part of the second race time.",
      "t3m": "The minutes part of the second race time.",
      "t3s": "The seconds part of the second race time."
    },
    "outputs": [
      "Predicted finish time and average pace",
      "Exponent used (published or your own)",
      "Pace added each time the distance doubles",
      "Predictions for 5 km, 10 km, half marathon and marathon"
    ],
    "method": [
      "Times are converted to seconds. Predicted time T₂ = T₁ × (D₂/D₁)^b, and average pace = T₂ / D₂.",
      "With a second race: b = ln(T₃/T₁) / ln(D₃/D₁), the slope of log time against log distance through the two races.",
      "Pace added per doubling of distance = pace at D₁ × (2^(b−1) − 1). An exponent of 1 means no slowing; 1.06 means pace slows about 4.3 % each time the distance doubles.",
      "Example. 10 km in 45:00 with b = 1.06 predicts a marathon of 3:27:01 (4:54 per km). Adding a half marathon of 1:40:00 gives b = 1.0696 and a marathon prediction of 3:29:53."
    ],
    "interpret": [
      "A personal exponent near 1.04 to 1.07 suggests your endurance matches your speed; values above about 1.10 suggest your aerobic endurance lags your speed, so more steady volume may pay off more than speed work.",
      "A prediction is the time you could run with training specific to the new distance, on a similar course and day, not a promise."
    ],
    "limitations": [
      "The power law was fitted to performances from about 3.5 minutes to about 4 hours; beyond the marathon, heat, terrain, fuelling and pacing dominate and the prediction is optimistic.",
      "Assumes both races were all-out efforts in comparable conditions and that you train for the new distance.",
      "Predictions far from the known distance (more than about four times longer) are less reliable."
    ],
    "refs": [
      "Riegel, P. S., Athletic records and human endurance, American Scientist 69 (3), 1981, 285–290.",
      "Hadd, J., Hadd’s approach to distance training (online coaching notes, about 2005): the relationship between race times as a sign of aerobic development.",
      "KEVOS® original worked examples, checked by an independent Python calculation."
    ]
  },
  "vdot-training-paces": {
    "purpose": "Estimates the VDOT (an effective VO₂max) of one race from the Daniels–Gilbert oxygen cost and time limit equations, and solves the same equations for equivalent race times and five training paces: easy, marathon, threshold, interval and repetition.",
    "uses": [
      "Set training paces that match current fitness rather than goal fitness.",
      "Compare performances over different distances on one fitness scale."
    ],
    "users": [
      "Distance runners",
      "Running coaches",
      "School and club athletics programmes"
    ],
    "inputs": {
      "d": "The official distance of a recent race between 1500 m and the marathon, run all-out.",
      "th": "The finish time from the results list.",
      "tm": "The minutes part of the finish time.",
      "ts": "The seconds part of the finish time."
    },
    "outputs": [
      "VDOT",
      "Equivalent race times from 1500 m to the marathon",
      "Easy, marathon, threshold, interval and repetition paces"
    ],
    "method": [
      "Speed v (m/min) = distance / time. Oxygen cost VO₂ = −4.60 + 0.182258 v + 0.000104 v² (mL/kg/min).",
      "Fraction of VO₂max sustainable for t minutes: F = 0.8 + 0.1894393 e^(−0.012778 t) + 0.2989558 e^(−0.1932605 t). VDOT = VO₂ / F.",
      "Equivalent race times: for each distance the time t is found (by bisection) at which VO₂(distance/t) / F(t) equals the VDOT.",
      "Paces: easy = speeds costing 59 % to 74 % of VDOT; marathon = equivalent marathon pace; threshold = pace of an equivalent race lasting 60 minutes; interval = speed costing 100 % of VDOT; repetition = equivalent mile race pace.",
      "Example. 10 km in 45:00 gives VDOT 45.3, an equivalent marathon of 3:27:15 and a threshold pace of 4:35 per km."
    ],
    "interpret": [
      "Train at the paces of your current VDOT; raise them after a new race or a test shows improvement, not because a goal requires it.",
      "Equivalent times assume training specific to each distance; most runners are relatively better at either the short or the long end."
    ],
    "limitations": [
      "The equations were fitted to trained runners’ performances lasting roughly 3.5 minutes to 4 hours; outside that range they are extrapolations.",
      "VDOT is a performance score, not a laboratory VO₂max; running economy, heat, altitude, hills and wind change it.",
      "Paces are for flat ground in mild conditions: slow them on hills, in heat or at altitude."
    ],
    "refs": [
      "Daniels, J. and Gilbert, J., Oxygen Power: Performance Tables for Distance Runners, 1979 (the two published equations).",
      "Daniels, J., Daniels’ Running Formula, Human Kinetics (easy running at about 59 % to 74 % of VO₂max; threshold as the pace of an hour-long race).",
      "KEVOS® original worked examples, checked by an independent Python calculation."
    ]
  },
  "heart-rate-zones": {
    "purpose": "Sets five heart rate training zones from either heart rate reserve (Karvonen) or percentage of maximum heart rate, using a measured maximum or an age-based estimate, and adds two practical guides: an easy aerobic ceiling about 50 beats below maximum and a marathon effort 15 to 20 beats below maximum.",
    "uses": [
      "Keep easy runs easy enough to build aerobic endurance.",
      "Set heart rate targets for steady, threshold and interval sessions on a watch."
    ],
    "users": [
      "Runners, cyclists and triathletes",
      "Coaches and personal trainers",
      "Workplace and community fitness programmes"
    ],
    "inputs": {
      "age": "Your age in whole years, used only for the estimated maximum.",
      "rest": "The lowest pulse measured on waking, lying still, averaged over three or more mornings.",
      "max": "The highest heart rate seen with a chest strap at the end of a hard, all-out effort such as an 800 m or a hill repeat after a full warm-up.",
      "est": "The age formula used when no maximum is measured; Tanaka is the default.",
      "method": "Heart rate reserve uses resting heart rate as well and usually suits trained people better."
    },
    "outputs": [
      "Maximum heart rate used and heart rate reserve",
      "Five zones in beats per minute",
      "Easy aerobic ceiling and marathon effort guides"
    ],
    "method": [
      "Estimated maximum: Tanaka 208 − 0.7 × age, Gellish 207 − 0.7 × age, or the traditional 220 − age.",
      "Heart rate reserve HRR = maximum − resting. Karvonen target = resting + fraction × HRR; percentage of maximum target = fraction × maximum.",
      "Zone boundaries at 50, 60, 70, 80, 90 and 100 % give zone 1 (recovery) to zone 5 (maximal).",
      "Hadd’s guides: easy aerobic running at about maximum − 50 bpm; best marathon effort at about maximum − 20 to maximum − 15 bpm for a well-trained runner.",
      "Example. Age 45, resting 55, no measured maximum: Tanaka maximum 176.5, reserve 121.5, zone 2 from 128 to 140 bpm."
    ],
    "interpret": [
      "A measured maximum is far better than any estimate; age formulas can be 10 or more beats wrong for an individual.",
      "Heart rate rises during long efforts (cardiac drift) and in heat; hold the effort rather than chasing a number late in a long run."
    ],
    "limitations": [
      "Age-based maximums have a typical error of about ±10 bpm; zones built on them are only a starting point.",
      "Medicines such as beta blockers, illness, heat, dehydration and caffeine change heart rate; zones do not apply while they do.",
      "General fitness information only: anyone with a heart condition, chest pain, fainting or unusual breathlessness should see a doctor before hard exercise."
    ],
    "refs": [
      "Karvonen, M. J., Kentala, E. and Mustala, O., The effects of training on heart rate: a longitudinal study, Annales Medicinae Experimentalis et Biologiae Fenniae 35, 1957.",
      "Tanaka, H., Monahan, K. D. and Seals, D. R., Age-predicted maximal heart rate revisited, Journal of the American College of Cardiology 37 (1), 2001.",
      "Gellish, R. L. et al., Longitudinal modeling of the relationship between age and maximal heart rate, Medicine and Science in Sports and Exercise 39 (5), 2007.",
      "Hadd, J., Hadd’s approach to distance training (online coaching notes, about 2005)."
    ]
  },
  "aerobic-step-test": {
    "purpose": "Analyses a fixed-heart-rate step test of the kind Hadd describes (for example five 2400 m stages held at 140, 150, 160, 170 and 180 bpm): pace and beats per kilometre at each stage and, for two tests, the speed gained at each heart rate and the heart rate saved at the earlier test’s pace.",
    "uses": [
      "Track aerobic development every four to six weeks without a laboratory.",
      "See whether easy, high-volume training is lowering the heart rate needed for marathon pace."
    ],
    "users": [
      "Distance runners",
      "Coaches",
      "Triathletes using run tests"
    ],
    "inputs": {
      "dist": "A measured distance you can repeat exactly, such as six laps of a 400 m track.",
      "hrmax": "Your measured maximum heart rate, used for the marathon effort guide.",
      "cmp": "Choose Yes when you have two tests on the same course, protocol and time of day.",
      "hr1": "The first and lowest heart rate step of the protocol.",
      "am1": "The stage time from your watch lap.",
      "as1": "The seconds of the stage time.",
      "bm1": "The later test’s stage time.",
      "bs1": "The seconds of the later stage time.",
      "hr2": "The second heart rate step.",
      "am2": "The stage time from your watch lap.",
      "as2": "The seconds of the stage time.",
      "bm2": "The later test’s stage time.",
      "bs2": "The seconds of the later stage time.",
      "hr3": "The third heart rate step.",
      "am3": "The stage time from your watch lap.",
      "as3": "The seconds of the stage time.",
      "bm3": "The later test’s stage time.",
      "bs3": "The seconds of the later stage time.",
      "hr4": "The fourth heart rate step.",
      "am4": "The stage time from your watch lap.",
      "as4": "The seconds of the stage time.",
      "bm4": "The later test’s stage time.",
      "bs4": "The seconds of the later stage time.",
      "hr5": "The fifth and highest heart rate step.",
      "am5": "The stage time from your watch lap.",
      "as5": "The seconds of the stage time.",
      "bm5": "The later test’s stage time.",
      "bs5": "The seconds of the later stage time."
    },
    "outputs": [
      "Pace and beats per kilometre at each heart rate",
      "Speed gained at each heart rate",
      "Heart rate saved at the earlier pace",
      "Pace near the marathon effort guide"
    ],
    "method": [
      "Pace (s/km) = stage time / (distance / 1000); speed = distance / time; beats per kilometre = heart rate × pace in minutes per km.",
      "Speed gained at a heart rate = (speed B − speed A) / speed A.",
      "Heart rate saved: the heart rate test B needs for test A’s speed is interpolated linearly between test B’s stages; the saving is the test A heart rate less that value (only within test B’s range).",
      "Marathon guide pace: the speed at a heart rate of maximum − 17.5 bpm (Hadd’s maximum − 15 to − 20), interpolated within the latest test.",
      "Example. Test A stage 2 at 150 bpm took 9:18 for 2400 m (3:52.5 per km); test B 8:54 (3:42.5 per km), 4.5 % faster. Test B needs about 143.5 bpm for test A’s stage-2 pace, 6.5 beats fewer."
    ],
    "interpret": [
      "Faster pace at every heart rate, or a lower heart rate at the same pace, shows aerobic improvement.",
      "Small differences (1 to 2 %) are within the day-to-day effect of weather, sleep and course conditions."
    ],
    "limitations": [
      "Wind, heat, hills, fatigue, caffeine and watch accuracy change the result; repeat the test under the same conditions.",
      "Linear interpolation between stages is an approximation; outside the tested heart rates no value is reported.",
      "The marathon guide follows Hadd’s coaching experience for well-trained runners, not a physiological law."
    ],
    "refs": [
      "Hadd, J., Hadd’s approach to distance training (online coaching notes, about 2005): the 2400 m heart rate step test.",
      "Maffetone, P., The Big Book of Endurance Training and Racing, 2010 (repeated aerobic heart rate test).",
      "KEVOS® original worked examples, checked by an independent Python calculation."
    ]
  },
  "training-load-acwr": {
    "purpose": "Totals a week of session RPE load (minutes × session effort on the 0 to 10 scale) and compares it with the three weeks before: acute to chronic workload ratio (uncoupled and coupled), change from last week, and Foster’s monotony and strain for the week.",
    "uses": [
      "Spot a sudden jump in training load after illness, travel or a race.",
      "See whether every day is similarly hard, which adds stress without adding variety."
    ],
    "users": [
      "Runners and other endurance athletes",
      "Coaches and sports trainers",
      "Team strength and conditioning staff"
    ],
    "inputs": {
      "mMon": "Total session time on Monday from your training log; 0 for a rest day.",
      "rMon": "The rating you gave Monday’s whole session about 30 minutes after it.",
      "mTue": "Total session time on Tuesday.",
      "rTue": "Your rating of Tuesday’s whole session.",
      "mWed": "Total session time on Wednesday.",
      "rWed": "Your rating of Wednesday’s whole session.",
      "mThu": "Total session time on Thursday.",
      "rThu": "Your rating of Thursday’s whole session.",
      "mFri": "Total session time on Friday.",
      "rFri": "Your rating of Friday’s whole session.",
      "mSat": "Total session time on Saturday.",
      "rSat": "Your rating of Saturday’s whole session.",
      "mSun": "Total session time on Sunday.",
      "rSun": "Your rating of Sunday’s whole session.",
      "w1": "The weekly load of the week before, calculated the same way.",
      "w2": "The weekly load two weeks before.",
      "w3": "The weekly load three weeks before.",
      "hi": "The ratio above which you choose to review the plan; 1.3 is often quoted.",
      "lo": "The ratio below which load is falling away; 0.8 is often quoted.",
      "monoMax": "Foster suggested monotony above about 2 marks a repetitive week."
    },
    "outputs": [
      "Daily and weekly load",
      "Acute to chronic workload ratio, uncoupled and coupled",
      "Change from last week",
      "Monotony and strain"
    ],
    "method": [
      "Daily load (arbitrary units, AU) = minutes × session RPE; weekly (acute) load = sum of the seven days.",
      "Chronic load: uncoupled = mean of the three previous weeks; coupled = mean of those three and this week. Ratio = acute / chronic.",
      "Monotony = mean daily load / standard deviation of the daily loads (population standard deviation over seven days, rest days included); strain = weekly load × monotony.",
      "Example. 0, 240, 135, 420, 0, 120 and 600 AU make 1515 AU; against 1450, 1350 and 1300 the uncoupled ratio is 1.11, monotony 1.05 and strain 1587 AU."
    ],
    "interpret": [
      "A ratio well above the usual range means this week is much bigger than you are used to; consider holding next week steady.",
      "Monotony above about 2 means hard and easy days are not distinct; add a genuinely easy or rest day."
    ],
    "limitations": [
      "The link between the acute to chronic ratio and injury is debated; the ratio is a prompt to look at the plan, not a prediction of injury.",
      "Session RPE is subjective; rate the whole session the same way each time, about 30 minutes after finishing.",
      "A single week cannot show long-term trends; keep the record going."
    ],
    "refs": [
      "Foster, C., Monitoring training in athletes with reference to overtraining syndrome, Medicine and Science in Sports and Exercise 30 (7), 1998.",
      "Foster, C. et al., A new approach to monitoring exercise training, Journal of Strength and Conditioning Research 15 (1), 2001.",
      "Gabbett, T. J., The training–injury prevention paradox, British Journal of Sports Medicine 50, 2016.",
      "Impellizzeri, F. M. et al., Acute:chronic workload ratio: conceptual issues and fundamental pitfalls, International Journal of Sports Physiology and Performance 15, 2020."
    ]
  },
  "grade-adjusted-pace": {
    "purpose": "Estimates the time for a hilly course at the same effort as your flat-ground pace, by scaling the pace of each section by the energy cost of running on its gradient relative to flat ground (Minetti and others, 2002), and reports section times, total time and the equivalent flat distance.",
    "uses": [
      "Plan pacing and cut-off margins for trail races and hilly road courses.",
      "Compare two routes or training loops on effort rather than distance."
    ],
    "users": [
      "Trail and ultra runners",
      "Race directors setting cut-offs",
      "Coaches planning hill sessions"
    ],
    "inputs": {
      "pm": "A pace you can hold on flat ground for the duration of the course, such as a recent flat long run or race pace.",
      "ps": "The seconds part of that pace.",
      "n": "The number of sections you split the course into, from a course profile or GPS file.",
      "d1": "The distance of section 1 from the course map or GPS file.",
      "e1": "Height at the end of section 1 less height at its start, from the profile.",
      "d2": "The distance of section 2.",
      "e2": "The height change over section 2.",
      "d3": "The distance of section 3.",
      "e3": "The height change over section 3.",
      "d4": "The distance of section 4.",
      "e4": "The height change over section 4.",
      "d5": "The distance of section 5.",
      "e5": "The height change over section 5.",
      "d6": "The distance of section 6.",
      "e6": "The height change over section 6."
    },
    "outputs": [
      "Estimated total time and average pace",
      "Equivalent flat distance",
      "Time, grade and pace for each section",
      "Total climb and descent"
    ],
    "method": [
      "Grade i = height change / horizontal distance of the section (as a fraction).",
      "Energy cost of running Cr(i) = 155.4 i⁵ − 30.4 i⁴ − 43.3 i³ + 46.3 i² + 19.5 i + 3.6 J/kg/m (valid from −0.45 to +0.45), which is 3.6 J/kg/m on the flat.",
      "Section time = distance × flat pace × Cr(i) / 3.6, which assumes the same metabolic power (effort) throughout. Equivalent flat distance = Σ distance × Cr(i) / 3.6.",
      "Example. At 5:30 per km, a 2 km section climbing 150 m (7.5 %) costs 1.47 times flat running: 16:12 instead of 11:00. The default six-section, 15 km course takes 1:24:08 against 1:22:30 on the flat."
    ],
    "interpret": [
      "Climbs cost far more time than descents give back, so even a loop course is slower than flat ground.",
      "On grades steeper than about 15 to 20 % most runners save energy by walking; on steep descents real runners are slower than the model because of braking and footing."
    ],
    "limitations": [
      "Treats each section as one even grade; split long sections where the gradient changes.",
      "The cost model comes from treadmill running by trained men; technical terrain, mud, altitude, heat, fatigue and load add time it does not show.",
      "Fitted for grades between −45 % and +45 %; steeper sections are refused."
    ],
    "refs": [
      "Minetti, A. E., Moia, C., Roi, G. S., Susta, D. and Ferretti, G., Energy cost of walking and running at extreme uphill and downhill slopes, Journal of Applied Physiology 93 (3), 2002, 1039–1046.",
      "KEVOS® original worked examples, checked by an independent Python calculation."
    ]
  },
  "sweat-rate-fluid-plan": {
    "purpose": "Works out sweat rate from body mass change over a training session (1 kg ≈ 1 L), the fluid per hour that holds race body mass loss within a chosen limit while never planning to drink more than you sweat, the carbohydrate that fluid supplies against a target, and sodium lost per hour at a stated sweat concentration.",
    "uses": [
      "Plan drinks for a marathon or ultra in conditions like the test session.",
      "Check that a plan does not risk drinking so much that body mass rises, which can lead to low blood sodium."
    ],
    "users": [
      "Marathon, ultra and triathlon athletes",
      "Coaches and sports dietitians",
      "Event medical and aid station planners"
    ],
    "inputs": {
      "pre": "Nude or minimal-clothing mass on accurate scales just before a session like your race effort, after emptying your bladder.",
      "post": "The same scales after towelling dry, before eating or drinking.",
      "drink": "The volume of all fluid drunk during the session, from measured bottles.",
      "urine": "An estimate of urine passed during the session, or 0.",
      "dur": "The session time from your watch.",
      "race": "Your planned finish time.",
      "lim": "Common sports guidance keeps losses below about 2 % of body mass.",
      "cho": "Sports nutrition guidance for events over about 2.5 hours is up to 60 to 90 g per hour for people trained to tolerate it.",
      "conc": "From the drink label: grams of carbohydrate per 100 mL.",
      "na": "From a sweat test if you have one; otherwise a typical value, remembering it varies several-fold between people."
    },
    "outputs": [
      "Sweat loss and sweat rate",
      "Body mass change in the session",
      "Planned fluid per hour and for the race",
      "Carbohydrate from the drink and the gap to the target",
      "Sodium lost per hour"
    ],
    "method": [
      "Sweat loss (L) = mass before − mass after + fluid drunk − urine (1 kg of mass ≈ 1 L of sweat). Sweat rate = loss / duration in hours.",
      "Allowed race loss (L) = limit % × mass before. Planned intake (L/h) = sweat rate − allowed loss / race hours, never below zero and never above the sweat rate.",
      "Carbohydrate from the drink (g/h) = intake (L/h) × 1000 × concentration / 100. Sodium lost (mg/h) = sweat rate × sweat sodium concentration.",
      "Example. 70 kg to 69.1 kg with 0.5 L drunk over 75 minutes is 1.12 L/h. For 3.5 hours with a 2 % limit, plan about 0.72 L/h, which at 6 % supplies 43 g of carbohydrate per hour."
    ],
    "interpret": [
      "A gain in mass during the test means you drank more than you sweated; reduce intake, as overdrinking can lower blood sodium dangerously.",
      "Sweat rate changes with heat, humidity, pace and acclimatisation; test in conditions like the race."
    ],
    "limitations": [
      "Mass change also includes small amounts of fuel used and water released from it; the 1 kg ≈ 1 L rule slightly overstates sweat over very long efforts.",
      "Sweat sodium varies widely between people and days; the sodium figure is only as good as the concentration entered.",
      "General information only, not medical advice. People with heart, kidney or blood pressure conditions, or who take diuretics, should get individual advice. If you feel confused, very unwell or have a severe headache during or after an event, seek medical help (in Australia call 000)."
    ],
    "refs": [
      "American College of Sports Medicine, Exercise and fluid replacement (position stand), Medicine and Science in Sports and Exercise 39 (2), 2007.",
      "Thomas, D. T., Erdman, K. A. and Burke, L. M., Nutrition and athletic performance (joint position statement), Medicine and Science in Sports and Exercise 48 (3), 2016.",
      "Hew-Butler, T. et al., Statement of the Third International Exercise-Associated Hyponatremia Consensus Development Conference, Clinical Journal of Sport Medicine 25 (4), 2015."
    ]
  },
  "training-block-taper": {
    "purpose": "Lays out weekly running volume from now to race day: steady percentage increases, a recovery week at a set interval, a hold at the target peak and a linear taper, with the long run each week and the week the peak is first reached, so you can see whether the target is realistic in the time available.",
    "uses": [
      "Check whether a marathon or ultra build fits the weeks before the race.",
      "Set weekly volume and long runs for a training block before writing the daily sessions."
    ],
    "users": [
      "Distance and ultra runners",
      "Running coaches",
      "Club and charity event training programmes"
    ],
    "inputs": {
      "cur": "Your average weekly distance over the last three or four weeks, from your training log.",
      "peak": "The highest weekly volume you plan to reach, ideally one you or similar runners have handled before.",
      "weeks": "Whole weeks from next Monday to race day; the race week counts as the last week.",
      "inc": "Many coaches build by 5 to 10 % a week; experienced runners returning to familiar volume may go faster.",
      "every": "Commonly every third or fourth week; 0 for no recovery weeks.",
      "cut": "Commonly 20 to 30 % below the week before.",
      "taper": "Commonly two weeks for a marathon and two to three for an ultra.",
      "red": "Research summaries favour a 40 to 60 % reduction in volume while keeping some intensity.",
      "share": "Commonly 25 to 35 % of the week; higher shares concentrate risk in one run.",
      "cap": "Your longest planned training run for this race."
    },
    "outputs": [
      "Week the target peak is first reached",
      "Weeks at peak and total distance",
      "Week-by-week volume and long run",
      "Race-week volume"
    ],
    "method": [
      "Building weeks: level = min(peak, previous level × (1 + increase)); the first week builds on the current volume. A recovery week (every N-th building week) runs at level × (1 − reduction) and keeps the level for the next week.",
      "Taper of T weeks: week j runs at final level × (1 − reduction × j / T), so race week is the full reduction below the final level.",
      "Long run = min(cap, share × weekly volume).",
      "Example. 50 km now, 70 km peak, 8 % increases, recovery every fourth week at −25 %, 18 weeks with a two-week taper to −50 %: the peak is first reached in week 6 and held for nine building weeks; race week is 35 km and the plan totals 1113 km."
    ],
    "interpret": [
      "If the peak is not reached before the taper, lower the target, accept a higher increase only if your history supports it, or choose a later race.",
      "Treat each week’s figure as a ceiling: illness, niggles or fatigue are reasons to repeat a week, not push through."
    ],
    "limitations": [
      "The percentage rule is a convention: a randomised trial found no difference in injuries between 10 % and larger increases among novices, and what matters is avoiding sudden jumps.",
      "Volume only: intensity, terrain, strength work and recovery also determine training stress.",
      "General training guidance, not individual coaching or medical advice."
    ],
    "refs": [
      "Bosquet, L. et al., Effects of tapering on performance: a meta-analysis, Medicine and Science in Sports and Exercise 39 (8), 2007.",
      "Buist, I. et al., No effect of a graded training program on the number of running-related injuries in novice runners, American Journal of Sports Medicine 36 (1), 2008.",
      "Powell, B., Relentless Forward Progress, Breakaway Books, 2011 (volume and long runs in ultramarathon training).",
      "KEVOS® original worked examples, checked by an independent Python calculation."
    ]
  }
});
