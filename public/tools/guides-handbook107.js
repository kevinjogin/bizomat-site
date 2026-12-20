// KEVOS® batch 107
window.WORKOS_GUIDES = Object.assign(window.WORKOS_GUIDES || {}, {
  "pareto-analysis": {
    "purpose": "Ranks up to eight problem categories by number of occurrences and by cost, gives each category’s share and the cumulative share, marks the vital few that reach your cut-off and shows whether counting and costing point to different priorities.",
    "uses": [
      "Choose which defect, delay or complaint category to work on first.",
      "Show a team why the most frequent problem is not always the most expensive one.",
      "Check, after an improvement, whether the order of the categories has changed."
    ],
    "users": [
      "Quality engineers and inspectors",
      "Production and maintenance supervisors",
      "Continuous improvement and Six Sigma practitioners"
    ],
    "inputs": {
      "n": "Count of categories in your check sheet or defect log for the period.",
      "thr": "Your team’s convention; 80 per cent is common, 70 to 90 per cent are also used.",
      "cA": "Check sheet, nonconformance register or maintenance log for category A.",
      "kA": "Scrap, rework, warranty or downtime cost records for category A; an agreed average is acceptable.",
      "cB": "Check sheet, nonconformance register or maintenance log for category B.",
      "kB": "Scrap, rework, warranty or downtime cost records for category B; an agreed average is acceptable.",
      "cC": "Check sheet, nonconformance register or maintenance log for category C.",
      "kC": "Scrap, rework, warranty or downtime cost records for category C; an agreed average is acceptable.",
      "cD": "Check sheet, nonconformance register or maintenance log for category D.",
      "kD": "Scrap, rework, warranty or downtime cost records for category D; an agreed average is acceptable.",
      "cE": "Check sheet, nonconformance register or maintenance log for category E.",
      "kE": "Scrap, rework, warranty or downtime cost records for category E; an agreed average is acceptable.",
      "cF": "Check sheet, nonconformance register or maintenance log for category F.",
      "kF": "Scrap, rework, warranty or downtime cost records for category F; an agreed average is acceptable.",
      "cG": "Check sheet, nonconformance register or maintenance log for category G.",
      "kG": "Scrap, rework, warranty or downtime cost records for category G; an agreed average is acceptable.",
      "cH": "Check sheet, nonconformance register or maintenance log for category H.",
      "kH": "Scrap, rework, warranty or downtime cost records for category H; an agreed average is acceptable."
    },
    "outputs": [
      "Vital few by occurrences",
      "Vital few by cost",
      "Share and cumulative share of each category",
      "Agreement between the two rankings"
    ],
    "method": [
      "Sort categories from most to least occurrences (earlier letter first on a tie) and work out each share and the running total.",
      "The vital few are the leading categories up to and including the one whose running total crosses the cut-off.",
      "Repeat with cost = occurrences × cost of one occurrence, and compare the two rankings.",
      "Example. Eight weld defect categories with 136 occurrences: porosity, undercut, spatter and misalignment give 83.1 % of occurrences, but cracks, lack of fusion, porosity and distortion give 81.4 % of the A$9,361 cost."
    ],
    "interpret": [
      "A clear Pareto effect has a few categories carrying most of the total; if most categories are needed to reach the cut-off, regroup the data or look for a common cause.",
      "When counting and costing disagree, decide whether the goal is fewer events (for example customer complaints) or lower cost before choosing a project."
    ],
    "limitations": [
      "Shows where problems are, not why they happen; follow it with cause analysis.",
      "Depends on consistent category definitions and one period of data; categories must not overlap."
    ],
    "refs": [
      "Juran, J. M., Pareto, Lorenz, Cournot, Bernoulli, Juran and others, Industrial Quality Control 17(4), 1960, 25.",
      "Ishikawa, K., Guide to Quality Control, Asian Productivity Organization, 1976 (second edition 1982).",
      "KEVOS® original worked examples, checked by hand calculation and an independent Python implementation."
    ]
  },
  "resource-levelling": {
    "purpose": "Builds the daily resource histogram of an activity network at early start, then searches every whole-day start inside each activity’s float for the schedule with the lowest peak and the smoothest profile, keeping the logic and the finish date.",
    "uses": [
      "Find out whether a shutdown or installation crew can do the work without extra people.",
      "Smooth a crew profile before agreeing labour hire or overtime.",
      "See which activities have to give up float to achieve a steady crew size."
    ],
    "users": [
      "Project managers and planners",
      "Maintenance shutdown planners",
      "Construction and installation supervisors"
    ],
    "inputs": {
      "n": "Number of activities in your network, counted from activity A.",
      "cap": "Crew roster, labour hire agreement or the number of people a work area can hold safely.",
      "dA": "Work estimate for activity A from the people who will do it, in whole days.",
      "pA1": "Logic of the work: what must finish before activity A can start.",
      "pA2": "A second finish-to-start link for activity A, if it has one.",
      "rA": "Crew size for activity A on each of its working days, from the estimate.",
      "dB": "Work estimate for activity B from the people who will do it, in whole days.",
      "pB1": "Logic of the work: what must finish before activity B can start.",
      "pB2": "A second finish-to-start link for activity B, if it has one.",
      "rB": "Crew size for activity B on each of its working days, from the estimate.",
      "dC": "Work estimate for activity C from the people who will do it, in whole days.",
      "pC1": "Logic of the work: what must finish before activity C can start.",
      "pC2": "A second finish-to-start link for activity C, if it has one.",
      "rC": "Crew size for activity C on each of its working days, from the estimate.",
      "dD": "Work estimate for activity D from the people who will do it, in whole days.",
      "pD1": "Logic of the work: what must finish before activity D can start.",
      "pD2": "A second finish-to-start link for activity D, if it has one.",
      "rD": "Crew size for activity D on each of its working days, from the estimate.",
      "dE": "Work estimate for activity E from the people who will do it, in whole days.",
      "pE1": "Logic of the work: what must finish before activity E can start.",
      "pE2": "A second finish-to-start link for activity E, if it has one.",
      "rE": "Crew size for activity E on each of its working days, from the estimate.",
      "dF": "Work estimate for activity F from the people who will do it, in whole days.",
      "pF1": "Logic of the work: what must finish before activity F can start.",
      "pF2": "A second finish-to-start link for activity F, if it has one.",
      "rF": "Crew size for activity F on each of its working days, from the estimate.",
      "dG": "Work estimate for activity G from the people who will do it, in whole days.",
      "pG1": "Logic of the work: what must finish before activity G can start.",
      "pG2": "A second finish-to-start link for activity G, if it has one.",
      "rG": "Crew size for activity G on each of its working days, from the estimate.",
      "dH": "Work estimate for activity H from the people who will do it, in whole days.",
      "pH1": "Logic of the work: what must finish before activity H can start.",
      "pH2": "A second finish-to-start link for activity H, if it has one.",
      "rH": "Crew size for activity H on each of its working days, from the estimate."
    },
    "outputs": [
      "Daily resource at early start",
      "Daily resource after levelling",
      "Peak and days over the limit before and after",
      "Activities moved and by how many days"
    ],
    "method": [
      "Run the forward and backward pass to get early and late starts and the project duration.",
      "Add up each activity’s resource on each day of its early-start dates to get the histogram.",
      "Try every combination of whole-day starts from early to late start that keeps each activity after its predecessors; keep the one with the lowest peak, then the smallest sum of squares of daily resource, then the least total movement.",
      "Example. Eight activities over 13 days need 9 people on days 3 and 4 at early start; moving D, E and G two days each gives a steady 6 people at most, with the finish date unchanged."
    ],
    "interpret": [
      "If the levelled peak is still above the limit, the work cannot be done in this duration with this crew: add people, split activities or accept a later finish.",
      "Activities that have been moved have used float; watch them more closely."
    ],
    "limitations": [
      "Finish-to-start links only, constant crew on every day of an activity and no splitting or calendars.",
      "Up to eight activities and 120 days; one resource type at a time."
    ],
    "refs": [
      "Burgess, A. R. and Killebrew, J. B., Variation in activity level on a cyclical arrow diagram, Journal of Industrial Engineering 13(2), 1962, 76–83.",
      "Kelley, J. E. and Walker, M. R., Critical-path planning and scheduling, Proceedings of the Eastern Joint Computer Conference, 1959, 160–173.",
      "KEVOS® original worked examples, checked by hand calculation and an independent Python implementation."
    ]
  },
  "prospective-fault-current": {
    "purpose": "Adds the upstream network, transformer and cable impedances as resistance and reactance, then gives the initial symmetrical three-phase fault current, the X/R ratio, the peak factor and peak current at the transformer terminals and at the cable end, and compares them with the devices’ breaking capacities.",
    "uses": [
      "Check that a circuit breaker’s breaking capacity is enough before buying a switchboard.",
      "Estimate how much a longer or smaller cable lowers the fault level at a distribution board.",
      "Prepare a preliminary fault level for a design review."
    ],
    "users": [
      "Electrical engineers and designers",
      "Licensed electricians planning switchboards",
      "Plant engineers reviewing site upgrades"
    ],
    "inputs": {
      "V": "Nominal low-voltage system voltage, 400 V line to line in Australia.",
      "c": "IEC 60909 voltage factor: 1.05 is used for maximum currents in low-voltage systems with a +6 % tolerance, 1.10 with +10 %.",
      "Ssc": "Fault level at the transformer primary from the network operator.",
      "xrs": "Network operator’s data; 10 is typical of a medium-voltage network when no figure is given.",
      "St": "Transformer nameplate.",
      "uk": "Transformer nameplate or test certificate, also called impedance voltage or short-circuit voltage.",
      "xrt": "Transformer test report, or the ratio of the reactive to resistive parts of the impedance.",
      "L": "Cable route length from the drawings, not the straight-line distance.",
      "r": "Cable manufacturer’s data sheet; resistance at 20 °C gives the highest fault current.",
      "x": "Cable manufacturer’s data sheet for the installed arrangement.",
      "np": "Switchboard drawings.",
      "b1": "Data sheet of the main circuit breaker: rated ultimate or service short-circuit breaking capacity.",
      "b2": "Data sheet of the device that protects the switchboard."
    },
    "outputs": [
      "Fault current at the transformer terminals and at the switchboard",
      "X/R ratio and peak factor",
      "Peak current",
      "Breaking capacity check"
    ],
    "method": [
      "Upstream impedance Z_Q = c U² ÷ S″kQ, transformer Z_T = (u_k ÷ 100) U² ÷ S_T, each split into R and X by its X/R ratio; cable R = r L ÷ n and X = x L ÷ n.",
      "Fault current I″k = c U ÷ (√3 |Z|), with Z the series sum of the impedances to the fault.",
      "Peak factor κ = 1.02 + 0.98 e^(−3R/X) and peak current i_p = κ √2 I″k.",
      "Example. A 1,000 kVA, 5 % transformer on a 250 MVA network gives 27.97 kA at its terminals; 50 m of two parallel 240 mm² cables bring this to 21.94 kA, peak 43.66 kA."
    ],
    "interpret": [
      "A device whose breaking capacity is below the prospective fault current may fail to clear a fault safely; choose a higher-rated device or rely only on a documented cascading combination.",
      "Lower X/R at the end of a cable means a lower peak factor."
    ],
    "limitations": [
      "Three-phase bolted faults only; earth faults need the earth return path and are not calculated.",
      "Motor contribution, which raises the first cycles of fault current, is ignored."
    ],
    "refs": [
      "IEC 60909-0:2016, Short-circuit currents in three-phase a.c. systems, Part 0: Calculation of currents (method only; no tables reproduced).",
      "AS/NZS 3000:2018, Electrical installations (Wiring Rules), for the requirement that protective devices interrupt the prospective fault current.",
      "KEVOS® original worked examples, checked by hand calculation and an independent Python implementation."
    ]
  },
  "motor-starting-voltage-dip": {
    "purpose": "Models the supply as its fault level, the cable as resistance and reactance and the stalled motor as its locked-rotor impedance, reduced by the starting method. Gives the starting current, dip at the switchboard, motor terminal voltage and starting torque, and compares all four starting methods side by side.",
    "uses": [
      "Decide whether a motor can start direct on line or needs a reduced-voltage starter.",
      "Check that a large motor start will not disturb other equipment on the same switchboard.",
      "Compare starter types before buying."
    ],
    "users": [
      "Electrical engineers",
      "Maintenance and plant engineers",
      "Licensed electricians and switchboard builders"
    ],
    "inputs": {
      "V": "Nominal system voltage.",
      "Ssc": "Fault level at the supplying switchboard, from a fault level study or the prospective fault current tool.",
      "xrs": "Fault study at the same board; lower values apply far from the transformer.",
      "L": "Cable route length from the drawings.",
      "r": "Cable data sheet; use the value at operating temperature for starting studies.",
      "x": "Cable data sheet.",
      "P": "Motor nameplate.",
      "eff": "Motor data sheet at full load.",
      "pf": "Motor data sheet at full load.",
      "k": "Motor data sheet: locked-rotor current divided by rated current, often 6 to 8 for modern motors.",
      "pfst": "Motor manufacturer; typically 0.2 to 0.4 for medium motors.",
      "lrt": "Motor data sheet: locked-rotor torque as a percentage of rated torque.",
      "load": "Driven machine’s breakaway torque from its supplier, referred to the motor shaft.",
      "method": "The starter you plan to use.",
      "tap": "Autotransformer tap setting on the starter.",
      "limit": "Soft starter current limit setting.",
      "dipmax": "Network operator’s or site’s limit for voltage fluctuation.",
      "vmin": "Lowest voltage at which the motor and its control gear are expected to start reliably."
    },
    "outputs": [
      "Full-load and starting current",
      "Voltage dip at the switchboard",
      "Voltage at the starter during the start",
      "Starting torque and margin",
      "All four methods compared"
    ],
    "method": [
      "Full-load current I = P ÷ (√3 U η cos φ); locked-rotor impedance Z_m = U ÷ (√3 k I) at the locked-rotor power factor.",
      "The starter divides the line current by a factor: 1 direct on line, 3 star-delta, 1 ÷ tap² autotransformer, k ÷ limit soft starter; the motor impedance seen by the line is Z_m divided by that factor.",
      "Current = (U ÷ √3) ÷ |Z_source + Z_cable + Z_motor|; dip at the board = 1 − |Z_cable + Z_motor| ÷ |Z_total|; starter voltage = |Z_motor| ÷ |Z_total|.",
      "Starting torque = locked-rotor torque × torque factor × (starter voltage)², with the torque factor equal to the current factor except for a soft starter, where it is its square.",
      "Example. A 75 kW motor 80 m from a 15 MVA board draws 858 A direct on line, dipping the board 3.9 % and giving 186 % starting torque."
    ],
    "interpret": [
      "A reduced-voltage starter lowers the dip but also the torque; it suits loads that start easily, such as fans and centrifugal pumps, not loaded conveyors.",
      "A torque margin below about 10 per cent of full-load torque means a long, hot run-up or a stall."
    ],
    "limitations": [
      "Constant-impedance motor model at standstill; run-up time and heating are not calculated.",
      "Other loads and transformer tap changers are ignored."
    ],
    "refs": [
      "IEEE Std 399-1997, Recommended Practice for Industrial and Commercial Power Systems Analysis (Brown Book), chapter on motor-starting studies (method only).",
      "IEC 60034-12:2016, Rotating electrical machines, Part 12: Starting performance of single-speed three-phase cage induction motors.",
      "KEVOS® original worked examples, checked by hand calculation and an independent Python implementation."
    ]
  },
  "transformer-loading-efficiency": {
    "purpose": "From the rating, no-load and load losses and a daily profile of up to four load periods: loading, efficiency per period, the load of maximum efficiency, all-day energy efficiency, daily loss energy and yearly loss cost, and the approximate voltage regulation at the peak period.",
    "uses": [
      "Check whether a transformer is overloaded or oversized for its real load.",
      "Estimate what its losses cost each year.",
      "Compare the losses of two transformers on the same load profile before buying."
    ],
    "users": [
      "Electrical and energy engineers",
      "Facility and plant managers",
      "Asset managers planning replacements"
    ],
    "inputs": {
      "S": "Transformer nameplate.",
      "P0": "Test report: no-load loss at rated voltage.",
      "Pcu": "Test report: load loss at rated current and reference temperature.",
      "uk": "Nameplate or test report.",
      "price": "Your electricity bill: energy charge per kWh, including any network energy charge.",
      "t1": "Interval meter data or the shift pattern for load period 1.",
      "s1": "Interval meter data for load period 1: average kVA over the period.",
      "f1": "Power quality meter or bill for load period 1.",
      "t2": "Interval meter data or the shift pattern for load period 2.",
      "s2": "Interval meter data for load period 2: average kVA over the period.",
      "f2": "Power quality meter or bill for load period 2.",
      "t3": "Interval meter data or the shift pattern for load period 3.",
      "s3": "Interval meter data for load period 3: average kVA over the period.",
      "f3": "Power quality meter or bill for load period 3.",
      "t4": "Interval meter data or the shift pattern for load period 4.",
      "s4": "Interval meter data for load period 4: average kVA over the period.",
      "f4": "Power quality meter or bill for load period 4."
    },
    "outputs": [
      "Peak loading",
      "Efficiency in each period",
      "Load of maximum efficiency",
      "All-day efficiency",
      "Daily loss energy and yearly loss cost",
      "Voltage regulation at peak"
    ],
    "method": [
      "Loading x = S_load ÷ S_rated; losses = P₀ + P_cu x²; efficiency = P ÷ (P + losses) with P = S_load cos φ.",
      "Maximum efficiency occurs where load loss equals no-load loss, at x = √(P₀ ÷ P_cu).",
      "All-day efficiency = output energy ÷ (output energy + loss energy), with no-load loss for the hours not listed.",
      "Regulation ≈ x(R cos φ + X sin φ) + [x(X cos φ − R sin φ)]² ÷ 200, with R = P_cu ÷ S × 100 and X = √(u_k² − R²).",
      "Example. A 1,000 kVA transformer with 1.4 kW and 10.5 kW losses on a three-shift profile is 98.97 % efficient over the day and loses 99.75 kWh, about A$9,102 a year at A$0.25 per kWh."
    ],
    "interpret": [
      "A transformer that is lightly loaded for most of the day wastes mainly no-load loss; one near full load wastes mainly load loss.",
      "Peak loading above the rating needs a thermal study before it is accepted."
    ],
    "limitations": [
      "Losses at reference temperature; harmonics, ambient temperature and cooling are not considered.",
      "Short overloads may be permissible under the loading guide but are not assessed here."
    ],
    "refs": [
      "IEC 60076-1:2011, Power transformers, Part 1: General (definitions of losses and impedance voltage).",
      "AS 2374.1.2-2003, Power transformers, minimum energy performance standard requirements for distribution transformers (context only).",
      "KEVOS® original worked examples, checked by hand calculation and an independent Python implementation."
    ]
  },
  "abc-xyz-classification": {
    "purpose": "Ranks up to eight items by annual usage value, assigns ABC classes at your cumulative-value limits and XYZ classes at your demand variability limits, and gives the combined class with a suggested stock control policy for each item.",
    "uses": [
      "Decide which items deserve tight control and frequent review.",
      "Set different stock policies for steady and erratic items.",
      "Explain to a team why a few items take most of the planning effort."
    ],
    "users": [
      "Inventory controllers and materials planners",
      "Supply chain and operations managers",
      "ERP and MRP implementers"
    ],
    "inputs": {
      "n": "Number of items in the sample, counted from item A.",
      "a": "Your policy; 70 to 80 per cent is common.",
      "b": "Your policy; 90 to 95 per cent is common.",
      "x": "Your policy; about 10 to 25 per cent is often used for steady demand.",
      "y": "Your policy; about 25 to 50 per cent is often used before demand is treated as erratic.",
      "uA": "Issue history or forecast for item A over twelve months.",
      "cA": "Standard or average cost of item A from the ERP item master.",
      "vA": "Monthly or weekly demand history for item A: standard deviation divided by mean.",
      "uB": "Issue history or forecast for item B over twelve months.",
      "cB": "Standard or average cost of item B from the ERP item master.",
      "vB": "Monthly or weekly demand history for item B: standard deviation divided by mean.",
      "uC": "Issue history or forecast for item C over twelve months.",
      "cC": "Standard or average cost of item C from the ERP item master.",
      "vC": "Monthly or weekly demand history for item C: standard deviation divided by mean.",
      "uD": "Issue history or forecast for item D over twelve months.",
      "cD": "Standard or average cost of item D from the ERP item master.",
      "vD": "Monthly or weekly demand history for item D: standard deviation divided by mean.",
      "uE": "Issue history or forecast for item E over twelve months.",
      "cE": "Standard or average cost of item E from the ERP item master.",
      "vE": "Monthly or weekly demand history for item E: standard deviation divided by mean.",
      "uF": "Issue history or forecast for item F over twelve months.",
      "cF": "Standard or average cost of item F from the ERP item master.",
      "vF": "Monthly or weekly demand history for item F: standard deviation divided by mean.",
      "uG": "Issue history or forecast for item G over twelve months.",
      "cG": "Standard or average cost of item G from the ERP item master.",
      "vG": "Monthly or weekly demand history for item G: standard deviation divided by mean.",
      "uH": "Issue history or forecast for item H over twelve months.",
      "cH": "Standard or average cost of item H from the ERP item master.",
      "vH": "Monthly or weekly demand history for item H: standard deviation divided by mean."
    },
    "outputs": [
      "Annual value, share and cumulative share",
      "ABC class",
      "XYZ class",
      "Combined class and suggested policy"
    ],
    "method": [
      "Annual usage value = annual usage × unit cost; rank largest first and add up the shares.",
      "Class A takes items until the running total reaches the A limit (the item that crosses it stays A), class B up to the B limit, and the rest are C.",
      "Class X has a coefficient of variation up to the X limit, Y up to the Y limit, and Z above it.",
      "Example. Eight items worth A$270,000 a year: two items carry 81.5 % of the value (A), three the next 14.4 % (B) and three the last 4.1 % (C); one A item has erratic demand and is AZ."
    ],
    "interpret": [
      "A items deserve the most frequent review; Z items need safety stock or order-to-demand rules because forecasts will miss.",
      "The combined class guides policy; it does not replace judgement about critical or long-lead items."
    ],
    "limitations": [
      "Value and variation only; criticality, lead time, shelf life and supplier risk are not considered.",
      "Coefficient of variation needs enough periods of demand to be meaningful."
    ],
    "refs": [
      "Dickie, H. F., ABC inventory analysis shoots for dollars, not pennies, Factory Management and Maintenance 109(7), 1951, 92–94.",
      "Silver, E. A., Pyke, D. F. and Thomas, D. J., Inventory and Production Management in Supply Chains, fourth edition, CRC Press, 2017 (classification background only).",
      "KEVOS® original worked examples, checked by hand calculation and an independent Python implementation."
    ]
  },
  "earned-schedule-forecast": {
    "purpose": "From the cumulative planned value curve, earned value and actual cost: earned schedule, schedule performance index in time, schedule variance in periods, forecast duration, the efficiency needed to finish on time, and the cost forecast, shown beside the cost-based schedule index for comparison.",
    "uses": [
      "Report how far behind a project is in weeks or months rather than dollars.",
      "Forecast a finish date from earned value data.",
      "Check whether the remaining work can realistically recover the schedule."
    ],
    "users": [
      "Project managers and project controllers",
      "Cost and schedule analysts",
      "Project sponsors and governance boards"
    ],
    "inputs": {
      "n": "Approved baseline schedule: number of reporting periods to completion.",
      "at": "Number of reporting periods from the start to the status date.",
      "ev": "Earned value from the progress measurement of the work packages.",
      "ac": "Actual cost from the cost ledger for the same scope and date.",
      "pv1": "Baseline cumulative budget planned to be earned by the end of period 1.",
      "pv2": "Baseline cumulative budget planned to be earned by the end of period 2.",
      "pv3": "Baseline cumulative budget planned to be earned by the end of period 3.",
      "pv4": "Baseline cumulative budget planned to be earned by the end of period 4.",
      "pv5": "Baseline cumulative budget planned to be earned by the end of period 5.",
      "pv6": "Baseline cumulative budget planned to be earned by the end of period 6.",
      "pv7": "Baseline cumulative budget planned to be earned by the end of period 7.",
      "pv8": "Baseline cumulative budget planned to be earned by the end of period 8.",
      "pv9": "Baseline cumulative budget planned to be earned by the end of period 9.",
      "pv10": "Baseline cumulative budget planned to be earned by the end of period 10.",
      "pv11": "Baseline cumulative budget planned to be earned by the end of period 11.",
      "pv12": "Baseline cumulative budget planned to be earned by the end of period 12."
    },
    "outputs": [
      "Earned schedule",
      "SPI(t) and SV(t)",
      "Forecast duration and lateness",
      "TSPI(t)",
      "Cost-based SPI, CPI and estimate at completion"
    ],
    "method": [
      "Find C, the number of whole periods whose planned value is not more than the earned value.",
      "Earned schedule ES = C + (EV − PV_C) ÷ (PV_C+1 − PV_C).",
      "SPI(t) = ES ÷ AT, SV(t) = ES − AT, forecast duration IEAC(t) = planned duration ÷ SPI(t), TSPI(t) = (PD − ES) ÷ (PD − AT).",
      "Example. After 6 of 10 months, A$480,000 has been earned against a curve that reached A$400,000 at month 4 and A$560,000 at month 5: ES = 4.5 months, SPI(t) = 0.75 and the forecast is 13.3 months."
    ],
    "interpret": [
      "SV(t) in periods is easier to act on than a variance in dollars and keeps its meaning to the end of the project, where the cost-based SPI returns to 1 by definition.",
      "A TSPI(t) well above 1.1 means finishing on time needs a change of plan, not hope."
    ],
    "limitations": [
      "Assumes the past schedule efficiency continues and that earned value reflects progress on the critical path.",
      "Planned value is interpolated linearly within a period."
    ],
    "refs": [
      "Lipke, W., Schedule is different, The Measurable News, March 2003, 31–34.",
      "Project Management Institute, Practice Standard for Earned Value Management, second edition, 2011 (earned schedule appendix).",
      "KEVOS® original worked examples, checked by hand calculation and an independent Python implementation."
    ]
  },
  "running-pace-heart-rate": {
    "purpose": "Predicts a race time with Riegel’s endurance formula, gives the pace per kilometre for both races, heart rate zones from the heart rate reserve, the 180-formula aerobic ceiling and the stride length that the target pace needs at your cadence.",
    "uses": [
      "Set a realistic goal time and pace for a new race distance.",
      "Turn a resting and maximum heart rate into training zones.",
      "See how stride length and cadence combine to make a pace."
    ],
    "users": [
      "Recreational and club runners",
      "Running coaches",
      "Workplace health and fitness programme organisers"
    ],
    "inputs": {
      "d1": "Distance of a recent race or time trial run at full effort.",
      "t1": "Finishing time of that race, converted to minutes (for example 55 minutes 30 seconds is 55.5).",
      "d2": "Distance of the race you are preparing for; a half marathon is 21.0975 km and a marathon 42.195 km.",
      "b": "Riegel used 1.06; runners with less endurance training often fit 1.07 to 1.10.",
      "age": "Your age in years.",
      "rest": "Lowest heart rate measured on waking, before getting up, averaged over a few mornings.",
      "hrmax": "Highest heart rate seen in a hard race finish or a supervised test; leave 0 to estimate it from age.",
      "adj": "Your recent training and health history, as described by the 180 formula.",
      "cad": "Steps per minute counted over one minute at the target pace, or from a running watch."
    },
    "outputs": [
      "Predicted race time and pace",
      "Maximum heart rate used",
      "Heart rate zones",
      "180-formula aerobic ceiling and range",
      "Stride length at the target pace"
    ],
    "method": [
      "Predicted time t₂ = t₁ (d₂ ÷ d₁)^b, with Riegel’s exponent b = 1.06 by default.",
      "Heart rate reserve = maximum − resting; each zone is resting + a fraction of the reserve (Karvonen method). Maximum is estimated as 208 − 0.7 × age when not measured.",
      "Aerobic ceiling = 180 − age, adjusted by −10, −5, 0 or +5 for health and training history; train between the ceiling and 10 beats below it.",
      "Stride length = speed ÷ cadence.",
      "Example. A 55-minute 10 km predicts a 2:01:21 half marathon at 5:45 per km; at 40 years with a resting heart rate of 60, the aerobic ceiling is 140 and the easy zone 132 to 144."
    ],
    "interpret": [
      "The prediction assumes training suited to the longer race; without it, expect to run slower.",
      "Most training should be at easy, conversational effort, with a small share of harder sessions."
    ],
    "limitations": [
      "Population formulas; an individual’s maximum heart rate can differ from the estimate by 10 beats a minute or more.",
      "General fitness information only, not medical advice or a substitute for a health check."
    ],
    "refs": [
      "Riegel, P. S., Athletic records and human endurance, American Scientist 69(3), 1981, 285–290.",
      "Tanaka, H., Monahan, K. D. and Seals, D. R., Age-predicted maximal heart rate revisited, Journal of the American College of Cardiology 37(1), 2001, 153–156.",
      "Karvonen, M. J., Kentala, E. and Mustala, O., The effects of training on heart rate: a longitudinal study, Annales Medicinae Experimentalis et Biologiae Fenniae 35(3), 1957, 307–315.",
      "Maffetone, P., The Big Book of Endurance Training and Racing, Skyhorse Publishing, 2010 (the 180 formula).",
      "KEVOS® original worked examples, checked by hand calculation and an independent Python implementation."
    ]
  }
});
