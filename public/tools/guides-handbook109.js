// KEVOS® batch 109
window.WORKOS_GUIDES = Object.assign(window.WORKOS_GUIDES || {}, {
  "gauge-rr-study": {
      "purpose": "Turns the average ranges and averages of a crossed gauge study (two or three operators, two or three trials, up to ten parts) into repeatability, reproducibility, gauge R&R, part variation and total variation, their shares of total variation and of the tolerance, and the number of distinct categories.",
      "uses": [
        "Decide whether a gauge is good enough to control a process or to accept and reject parts.",
        "Find out whether measurement variation comes mainly from the gauge or from the people using it.",
        "Check a gauge again after a fixture, method or training change."
      ],
      "users": [
        "Quality engineers and metrology technicians",
        "Production supervisors approving a new gauge or fixture",
        "Supplier quality and PPAP reviewers"
      ],
      "inputs": {
        "k": "Your study plan; three operators who normally use the gauge is the usual choice.",
        "r": "Your study plan; each operator measures every part this many times, in random order.",
        "n": "Your study plan; ten parts that cover the normal process spread is usual.",
        "tol": "Engineering drawing or specification: upper limit minus lower limit; 0 for a one-sided or no tolerance.",
        "rbA": "Study sheet for operator A: the range of each part’s trials, averaged over the parts.",
        "xbA": "Study sheet for operator A: the average of every reading that operator took.",
        "rbB": "Study sheet for operator B: the range of each part’s trials, averaged over the parts.",
        "xbB": "Study sheet for operator B: the average of every reading that operator took.",
        "rbC": "Study sheet for operator C: the range of each part’s trials, averaged over the parts.",
        "xbC": "Study sheet for operator C: the average of every reading that operator took.",
        "rp": "Study sheet: average each part over all operators and trials, then subtract the smallest part average from the largest."
      },
      "outputs": [
        "Repeatability (EV), reproducibility (AV) and gauge R&R (GRR) as standard deviations",
        "Shares of total variation and of the tolerance",
        "Number of distinct categories",
        "The larger source of measurement variation"
      ],
      "method": [
        "Repeatability EV = R̄ × K1, where R̄ is the average of the operators’ average ranges and K1 = 0.8862 for two trials or 0.5908 for three.",
        "Reproducibility AV = √((X̄diff × K2)² − EV² ÷ (n r)), with X̄diff the spread of the operator averages and K2 = 0.7071 or 0.5231 for two or three operators; a negative value under the root is set to zero.",
        "GRR = √(EV² + AV²); part variation PV = Rp × K3 (K3 from 0.7071 for two parts to 0.3146 for ten); total variation TV = √(GRR² + PV²).",
        "Shares are 100 × component ÷ TV; share of tolerance = 100 × 6 × GRR ÷ tolerance; distinct categories ndc = 1.41 × PV ÷ GRR, rounded down.",
        "Example. Three operators, three trials, ten shaft diameters: R̄ = 0.0045 mm, X̄diff = 0.0045 mm and Rp = 0.050 mm give EV 0.00266 mm, AV 0.00230 mm, GRR 0.00352 mm, 21.8 % of total variation, 10.6 % of a 0.20 mm tolerance and 6 distinct categories: a marginal gauge."
      ],
      "interpret": [
        "Up to 10 % of total variation is generally acceptable, 10 to 30 % may be acceptable depending on the use and the cost of a better gauge, and above 30 % the gauge needs improvement.",
        "When repeatability dominates, look at the gauge, fixture and method; when reproducibility dominates, look at how operators hold, locate and read the part."
      ],
      "limitations": [
        "The average and range method does not separate an operator-by-part interaction; use the analysis of variance method when one operator struggles with some parts only.",
        "Shares of total variation depend on the parts chosen: parts that do not cover the process spread make any gauge look poor."
      ],
      "refs": [
        "Automotive Industry Action Group, Measurement Systems Analysis Reference Manual, fourth edition, 2010 (method and constants; no text reproduced).",
        "Duncan, A. J., Quality Control and Industrial Statistics, fifth edition, Irwin, 1986 (the d2* distribution behind the constants).",
        "KEVOS® original worked example, checked by hand and by an independent Python implementation that rebuilds the constants from d2 and d3."
      ]
    },
    "customer-lifetime-value": {
      "purpose": "Discounts the gross margin of an average customer over a horizon with a constant yearly retention rate, compares it with the acquisition cost, gives the simple payback, the expected customer life, the value with no horizon and the retention needed for a target value to cost ratio, with a year by year table.",
      "uses": [
        "Set a ceiling on what to spend winning a new customer.",
        "Compare marketing channels by acquisition cost against the value of the customers they bring.",
        "Show how much a few points of retention are worth before funding a retention programme."
      ],
      "users": [
        "Business owners and sales managers",
        "Marketing and e-commerce managers",
        "Finance staff reviewing growth plans"
      ],
      "inputs": {
        "aov": "Sales records: revenue excluding GST divided by the number of orders, over at least a year.",
        "freq": "Sales records: orders divided by the number of active customers in the year.",
        "gm": "Accounts: (sales − cost of goods sold) ÷ sales for these products.",
        "ret": "Customer records: of customers who bought in one year, the share who bought again the next; use whole cohorts.",
        "disc": "Your finance team’s required return, or the cost of capital used for other investment decisions.",
        "years": "Your choice; five to ten years is common, and the result shows how much later years add.",
        "cac": "Marketing and sales spend in a period divided by the new customers won in it.",
        "target": "Your policy; three to one is a commonly quoted benchmark for subscription and repeat-purchase businesses."
      },
      "outputs": [
        "Lifetime value over the horizon and with no horizon",
        "Value to acquisition cost ratio and simple payback",
        "Expected customer life and the retention needed for the target ratio",
        "Year by year table of expected and discounted margin"
      ],
      "method": [
        "Yearly margin m = order value × orders a year × gross margin. A customer is active in year 1 and stays each later year with probability r.",
        "Lifetime value = Σ m r^(t−1) ÷ (1 + d)^t for t = 1 to the horizon; with no horizon it is m ÷ (1 + d − r). Expected life = 1 ÷ (1 − r) years.",
        "Ratio = lifetime value ÷ acquisition cost; simple payback = acquisition cost ÷ (m ÷ 12) months; the retention for the target ratio is found by bisection.",
        "Example. A$120 orders, 4 a year at 40 % margin give A$192 a year; at 70 % retention and 10 % discount the 10-year value is A$474.77, 3.17 times a A$150 acquisition cost, and 67.7 % retention would still give 3 to 1."
      ],
      "interpret": [
        "A ratio below 1 means each new customer loses money over the relationship; between 1 and the target the return is thin and sensitive to the assumptions.",
        "Retention usually moves the value more than order value: compare the year table at two retention rates before deciding where to invest."
      ],
      "limitations": [
        "Uses one average customer; segments with very different behaviour should be analysed separately.",
        "Assumes constant margin, retention and acquisition cost; referrals, price changes and cost of serving customers are not included."
      ],
      "refs": [
        "Gupta, S. and Lehmann, D. R., Customers as assets, Journal of Interactive Marketing 17(1), 2003, 9–24.",
        "Berger, P. D. and Nasr, N. I., Customer lifetime value: marketing models and applications, Journal of Interactive Marketing 12(1), 1998, 17–30.",
        "KEVOS® original worked example, checked by hand and by an independent Python implementation."
      ]
    },
    "ups-battery-runtime": {
      "purpose": "Works out the battery current for a UPS load through the inverter, the runtime with Peukert’s law and the usable-share, end-of-life and temperature factors, the runtime if capacity did not fall with current, and the capacity per string and number of strings needed for the required autonomy.",
      "uses": [
        "Check whether an existing UPS battery still gives the autonomy a site needs.",
        "Make a first estimate of battery capacity or strings before asking suppliers for quotes.",
        "Show how ageing and temperature cut the runtime a new battery gives."
      ],
      "users": [
        "Electrical and facilities engineers",
        "Data centre and IT infrastructure managers",
        "Maintenance planners responsible for standby power"
      ],
      "inputs": {
        "p": "UPS front panel or monitoring software: output kW; or the sum of the protected loads in kW.",
        "eff": "UPS data sheet: efficiency at the expected load, usually 90 to 96 %.",
        "v": "UPS data sheet or battery cabinet label: nominal DC bus voltage (cells × cell voltage).",
        "strings": "Battery cabinet: number of strings connected in parallel.",
        "treq": "Site or business continuity requirement, such as time for a generator to start or for a safe shutdown.",
        "c": "Battery data sheet: capacity of one block or string at its rated discharge time.",
        "h": "Battery data sheet: the hours the rated capacity is quoted for, often 10 or 20.",
        "k": "Battery data sheet, or fitted from two rated capacities at different times; 1.1 to 1.3 for lead-acid, near 1.05 for lithium-ion.",
        "dod": "Battery data sheet at the UPS cut-off voltage; 100 % when the rated capacity is quoted to that voltage.",
        "age": "Battery maintenance plan; 80 % is the usual end-of-life point for stationary batteries.",
        "temp": "Battery data sheet temperature correction for the room’s lowest expected temperature."
      },
      "outputs": [
        "Battery current per string",
        "Runtime with and without the Peukert effect",
        "Capacity and strings needed for the required autonomy",
        "Usable energy after derating"
      ],
      "method": [
        "Battery current I = load ÷ (inverter efficiency × battery voltage), shared equally between the strings.",
        "Peukert runtime t = H × (C ÷ (I H))^k, the rated time H scaled by how far the current is above the rated current, then multiplied by the usable share, end-of-life and temperature factors.",
        "Capacity per string for the required time = I H × (t_required ÷ (H × factors))^(1 ÷ k); strings needed are the total current case rounded up.",
        "Example. 20 kW through a 92 % inverter from a 384 V string draws 56.6 A; a 100 Ah, 20-hour, k = 1.2 battery at 80 % end of life runs 52.2 minutes, against 84.8 minutes if capacity did not fall with current, and 63.0 Ah would meet 30 minutes."
      ],
      "interpret": [
        "If the runtime is short only late in the battery’s life, a shorter replacement interval may be cheaper than more strings.",
        "A large gap between the Peukert and the straight runtime shows how much capacity is lost at high current; confirm it with the maker’s constant-power table."
      ],
      "limitations": [
        "Peukert’s law is fitted near the rated time; UPS discharges of minutes lie outside it, so the manufacturer’s constant-power or constant-current table at the UPS cut-off voltage governs the final design.",
        "Voltage sag during discharge, recharge time, cable losses and lithium-ion battery management limits are not modelled."
      ],
      "refs": [
        "Peukert, W., Über die Abhängigkeit der Kapazität von der Entladestromstärke bei Bleiakkumulatoren, Elektrotechnische Zeitschrift 18, 1897, 287–288.",
        "IEEE Std 485-2020, Recommended Practice for Sizing Lead-Acid Batteries for Stationary Applications (cited for the sizing approach; no content reproduced).",
        "KEVOS® original worked example, checked by hand and by an independent Python implementation."
      ]
    },
    "off-grid-solar-sizing": {
      "purpose": "Sizes a stand-alone solar system from the daily AC energy use, inverter and battery efficiency, the design month’s peak sun hours and a derating factor: array power and panel count, yield margin, battery energy and ampere-hours for the days of autonomy, units in series and parallel, installed autonomy, daily cycling and charge rate.",
      "uses": [
        "Make a first estimate of the array and battery for a remote site, farm shed, cabin or monitoring station.",
        "Check a supplier’s off-grid proposal against the daily energy balance.",
        "See how days of autonomy and the design month change the cost of the system."
      ],
      "users": [
        "Electrical designers and installers",
        "Farm, mining and remote-site managers",
        "Engineering students learning stand-alone power systems"
      ],
      "inputs": {
        "e": "Load list: each appliance’s power × hours a day, summed; or a month of metered use divided by its days.",
        "inv": "Inverter data sheet: efficiency at typical load.",
        "beff": "Battery data sheet: round-trip efficiency, about 95 % for lithium iron phosphate and 80 to 85 % for lead-acid.",
        "psh": "Bureau of Meteorology solar exposure for the worst month you need to cover (kWh/m² a day equals peak sun hours), adjusted for tilt.",
        "der": "Designer’s allowance for temperature, dirt, wiring, mismatch and charge controller losses; 70 to 80 % is typical.",
        "wp": "Panel data sheet: rated power at standard test conditions.",
        "vsys": "System design: the battery bank voltage, such as 24, 48 or 51.2 V.",
        "days": "Your choice of how many days without sun the battery must cover; two to five is common.",
        "dod": "Battery data sheet: recommended depth of discharge for the cycle life you want.",
        "vu": "Battery data sheet: nominal voltage of one block or module.",
        "ahu": "Battery data sheet: capacity of one block or module."
      },
      "outputs": [
        "Array power and panel count",
        "Daily yield and margin in the design month",
        "Battery energy, ampere-hours and the series and parallel arrangement",
        "Days of autonomy installed, daily cycling and charge rate"
      ],
      "method": [
        "Energy the array must deliver = AC energy ÷ inverter efficiency ÷ battery round-trip efficiency, taking all energy as passing through the battery.",
        "Array power = that energy ÷ (peak sun hours × derating); panels = array power ÷ panel rating, rounded up.",
        "Battery energy = DC energy a day × days of autonomy ÷ depth of discharge; units in series = system voltage ÷ unit voltage; parallel strings = ampere-hours needed ÷ unit capacity, rounded up.",
        "Example. 6 kWh a day with a 93 % inverter, 95 % battery efficiency, 3.5 peak sun hours and 75 % derating needs 2.59 kWp (six 440 W panels); three days at 80 % depth of discharge needs 24.2 kWh, met by twelve 12.8 V 200 Ah units (4 in series × 3 strings) giving 3.81 days."
      ],
      "interpret": [
        "A small array margin in the design month means a run of poor weather or new loads will empty the battery; add panels or a generator.",
        "If the battery is cycled deeply every day, its life is short; more capacity or a lower daily load is usually cheaper over the life of the system."
      ],
      "limitations": [
        "A daily energy balance for one design month; it does not simulate weather sequences, seasonal storage, generator run time or load growth.",
        "Cable sizing, protection, charge controller selection, inverter surge rating and compliance with AS/NZS 4509.2 and AS/NZS 5033 are for a qualified designer and installer."
      ],
      "refs": [
        "Sandia National Laboratories, Stand-Alone Photovoltaic Systems: A Handbook of Recommended Design Practices, SAND87-7023, revised 1995.",
        "Standards Australia, AS/NZS 4509.2:2010 Stand-alone power systems, Part 2: System design (cited for applicability; no content reproduced).",
        "KEVOS® original worked example, checked by hand and by an independent Python implementation."
      ]
    },
    "price-elasticity-profit": {
      "purpose": "Fits a straight-line or constant-elasticity demand curve through today’s price and volume with your price elasticity, then gives the volume and profit at the proposed price, the volume change the price change can absorb, the most profitable price in the model and a table of profit over a range of prices.",
      "uses": [
        "Test a proposed price rise or discount before announcing it.",
        "Show a sales team how much volume a discount must win just to stand still.",
        "Find out whether today’s price is near the most profitable one."
      ],
      "users": [
        "Business owners and product managers",
        "Sales and pricing analysts",
        "Finance and commercial managers"
      ],
      "inputs": {
        "p0": "Price list or average selling price after discounts, excluding GST.",
        "q0": "Sales records for a typical period of the same length as the fixed costs.",
        "c": "Costing: materials, direct labour paid by the unit, packaging, freight and commission per unit.",
        "f": "Accounts: overheads for the same period; they do not change the best price, only the profit.",
        "e": "Your own price tests or sales history at different prices; −1 to −3 is common for differentiated products.",
        "dp": "The price change being considered, as a percentage of today’s price.",
        "model": "Straight line for modest changes and a conservative optimum; constant elasticity when demand is known to respond in proportion."
      },
      "outputs": [
        "Volume and profit at the proposed price",
        "Break-even volume change for the price change",
        "Most profitable price in the model",
        "Volume, revenue and profit from −20 % to +20 %"
      ],
      "method": [
        "Straight line: Q = a − bP with b = −e Q0 ÷ P0 and a = Q0 + b P0. Constant elasticity: Q = Q0 (P ÷ P0)^e.",
        "Profit = (P − variable cost) × Q − fixed cost. Break-even volume change = −ΔP% ÷ (contribution margin % + ΔP%).",
        "Most profitable price: (a ÷ b + c) ÷ 2 for the straight line; c × e ÷ (1 + e) for constant elasticity when e < −1 (none when demand is inelastic).",
        "Example. A$50 price, 2,000 units, A$22 variable cost and elasticity −1.6: a 5 % rise loses 8.0 % of volume against a break-even of 8.2 %, so profit rises A$120 a month; the straight-line optimum is A$51.63."
      ],
      "interpret": [
        "If the predicted volume change is close to the break-even change, the decision rests on the elasticity; test the price before committing.",
        "A discount needs a much larger volume gain than most people expect when the contribution margin is thin."
      ],
      "limitations": [
        "Elasticity measured near today’s price does not hold far from it; the two curve shapes diverge as the price moves.",
        "Competitor reactions, capacity limits, cross-selling and customer perception of price changes are not modelled."
      ],
      "refs": [
        "Nagle, T. T. and Müller, G., The Strategy and Tactics of Pricing, sixth edition, Routledge, 2018 (break-even sales change method; no text reproduced).",
        "Lerner, A. P., The concept of monopoly and the measurement of monopoly power, Review of Economic Studies 1(3), 1934, 157–175.",
        "KEVOS® original worked example, checked by hand and by an independent Python implementation."
      ]
    },
    "critical-chain-buffers": {
      "purpose": "Takes safe and aggressive durations for up to eight tasks on a critical chain, sizes the project buffer by the root square and the cut and paste methods, gives the planned duration and deadline margin, and reports the buffer zone and burn ratio from progress to date.",
      "uses": [
        "Build a critical chain schedule with one shared project buffer instead of padding every task.",
        "Check whether a buffered plan meets a committed deadline.",
        "Report buffer status in weekly project reviews."
      ],
      "users": [
        "Project managers and planners",
        "Engineering and product development leads",
        "Maintenance shutdown and construction schedulers"
      ],
      "inputs": {
        "n": "Your schedule: tasks on the longest chain after resource conflicts are removed.",
        "method": "Your organisation’s convention; root square for longer chains of independent tasks, cut and paste for short chains.",
        "deadline": "Contract or sponsor’s committed date, as working days from the start.",
        "sA": "The person doing task A: a duration they are very likely to meet.",
        "aA": "The person doing task A: a duration they could meet half the time with focused work.",
        "sB": "The person doing task B: a duration they are very likely to meet.",
        "aB": "The person doing task B: a duration they could meet half the time with focused work.",
        "sC": "The person doing task C: a duration they are very likely to meet.",
        "aC": "The person doing task C: a duration they could meet half the time with focused work.",
        "sD": "The person doing task D: a duration they are very likely to meet.",
        "aD": "The person doing task D: a duration they could meet half the time with focused work.",
        "sE": "The person doing task E: a duration they are very likely to meet.",
        "aE": "The person doing task E: a duration they could meet half the time with focused work.",
        "sF": "The person doing task F: a duration they are very likely to meet.",
        "aF": "The person doing task F: a duration they could meet half the time with focused work.",
        "sG": "The person doing task G: a duration they are very likely to meet.",
        "aG": "The person doing task G: a duration they could meet half the time with focused work.",
        "sH": "The person doing task H: a duration they are very likely to meet.",
        "aH": "The person doing task H: a duration they could meet half the time with focused work.",
        "prog": "Progress report: share of the chain’s aggressive duration completed.",
        "used": "Progress report: days by which the chain’s forecast finish has moved past its aggressive plan."
      },
      "outputs": [
        "Project buffer by both methods",
        "Planned duration and deadline margin",
        "Buffer zone (green, yellow or red)",
        "Buffer burn ratio"
      ],
      "method": [
        "Safety removed from each task = safe − aggressive duration. Cut and paste buffer = half the total safety removed.",
        "Root square buffer = √Σ(safe − aggressive)², treating task uncertainties as independent so they partly cancel.",
        "Planned duration = sum of aggressive durations + buffer. Zone by thirds of the buffer used; burn ratio = share of buffer used ÷ share of chain complete.",
        "Example. Six tasks with safe durations of 71 days and aggressive durations of 42 days give a 12.92-day root square buffer, a 54.92-day plan and 5.08 days to a 60-day deadline; 6 days used at 40 % complete is 46.4 % of the buffer, the yellow zone, burning at 1.16."
      ],
      "interpret": [
        "Green needs no action, yellow is the time to plan a recovery, red is the time to carry it out.",
        "A burn ratio above 1 means the buffer is being consumed faster than work is completed; the trend matters more than one reading."
      ],
      "limitations": [
        "Feeding buffers, resource buffers and multi-project pipelining are not sized here.",
        "The root square method assumes independent task uncertainty; shared causes of delay make it too small."
      ],
      "refs": [
        "Goldratt, E. M., Critical Chain, North River Press, 1997.",
        "Leach, L. P., Critical Chain Project Management, third edition, Artech House, 2014.",
        "KEVOS® original worked example, checked by hand and by an independent Python implementation."
      ]
    },
    "system-availability-redundancy": {
      "purpose": "Combines up to four subsystems in series, each a k-out-of-n group of repairable units with their MTBF and MTTR, into the system availability, expected downtime a year, the availability with no spare units, the weakest subsystem and the gain from one more unit there.",
      "uses": [
        "Decide where a standby pump, compressor or drive gives the most extra availability.",
        "Check a plant design or a planned change against an availability target.",
        "Explain to management why one subsystem dominates downtime."
      ],
      "users": [
        "Reliability and maintenance engineers",
        "Plant and process engineers",
        "Asset managers preparing capital requests"
      ],
      "inputs": {
        "n": "Process flow diagram or reliability block diagram: subsystems the system cannot run without.",
        "target": "Operations or contract requirement, such as 99 % or 99.9 %.",
        "hours": "Operating calendar: 8,760 hours for continuous operation, fewer for shift work.",
        "fA": "Maintenance records or the maker’s data for one unit of subsystem A: operating hours divided by failures.",
        "rA": "Maintenance records for subsystem A: total downtime per failure, including waiting for parts and people.",
        "uA": "Plant layout or asset register: identical units fitted in subsystem A.",
        "kA": "Process design for subsystem A: units that must run for the subsystem to meet demand.",
        "fB": "Maintenance records or the maker’s data for one unit of subsystem B: operating hours divided by failures.",
        "rB": "Maintenance records for subsystem B: total downtime per failure, including waiting for parts and people.",
        "uB": "Plant layout or asset register: identical units fitted in subsystem B.",
        "kB": "Process design for subsystem B: units that must run for the subsystem to meet demand.",
        "fC": "Maintenance records or the maker’s data for one unit of subsystem C: operating hours divided by failures.",
        "rC": "Maintenance records for subsystem C: total downtime per failure, including waiting for parts and people.",
        "uC": "Plant layout or asset register: identical units fitted in subsystem C.",
        "kC": "Process design for subsystem C: units that must run for the subsystem to meet demand.",
        "fD": "Maintenance records or the maker’s data for one unit of subsystem D: operating hours divided by failures.",
        "rD": "Maintenance records for subsystem D: total downtime per failure, including waiting for parts and people.",
        "uD": "Plant layout or asset register: identical units fitted in subsystem D.",
        "kD": "Process design for subsystem D: units that must run for the subsystem to meet demand."
      },
      "outputs": [
        "System availability and downtime a year",
        "Availability with no redundancy",
        "Weakest subsystem",
        "Availability with one more unit in the weakest subsystem"
      ],
      "method": [
        "Unit availability A = MTBF ÷ (MTBF + MTTR).",
        "Subsystem availability for k of n units needed = Σ C(n, j) A^j (1 − A)^(n − j) for j = k to n.",
        "System availability = product of the subsystem availabilities; downtime = (1 − availability) × hours a year.",
        "Example. Pumps 2 of 3 (2,000 h, 12 h), a controller (50,000 h, 4 h), one compressor (1,200 h, 24 h) and drives 1 of 2 (3,000 h, 6 h) give 98.02 % and 173 hours down a year; a second compressor would lift the system to 99.94 %."
      ],
      "interpret": [
        "The weakest subsystem sets the ceiling: improving a subsystem that is already highly available gives almost nothing.",
        "Compare the gain from one more unit with the gain from a shorter repair time before buying spares."
      ],
      "limitations": [
        "Steady-state availability with independent failures and a repairer for every failed unit; shared repair crews, common-cause failures and switching failures lower the real figure.",
        "Planned maintenance downtime and partial capacity states are not included."
      ],
      "refs": [
        "Ebeling, C. E., An Introduction to Reliability and Maintainability Engineering, second edition, Waveland Press, 2010.",
        "IEC 61078:2016, Reliability block diagrams (cited for the method; no content reproduced).",
        "KEVOS® original worked example, checked by hand and by an independent Python implementation."
      ]
    },
    "strength-training-load": {
      "purpose": "Estimates the one-repetition maximum from a set with the Epley and Brzycki relations and reps in reserve, gives the load for a target number of reps and reps in reserve rounded to your plate step, a table of loads by reps to failure, the hard sets a week, the weekly volume load and the next step up.",
      "uses": [
        "Choose a starting load for a new block of training without testing a true maximum.",
        "Check whether a weekly plan gives a muscle group a reasonable number of hard sets.",
        "Plan the next load step when the target reps become easy."
      ],
      "users": [
        "People training for strength or muscle in a gym",
        "Coaches and personal trainers planning sessions",
        "Physical education and sport science students"
      ],
      "inputs": {
        "w": "Your training log: the load on the bar or machine for a recent hard set.",
        "reps": "Your training log: reps completed with good technique in that set.",
        "rir": "Your honest judgement at the end of the set: how many more good reps you could have done.",
        "formula": "Average for most lifters; Epley and Brzycki agree closely below about ten reps.",
        "tr": "Your training plan; 3 to 6 reps for strength, 6 to 15 for muscle growth.",
        "trir": "Your training plan; 1 to 3 reps in reserve for most sets.",
        "sets": "Your training plan: hard sets for this muscle group in one session.",
        "sess": "Your training plan: sessions a week that train this muscle group.",
        "inc": "Your gym: the smallest change of load available (plates, dumbbell steps or machine pin).",
        "prog": "Your plan; 2 to 5 % is common once all sets reach the target reps."
      },
      "outputs": [
        "Estimated one-repetition maximum by each relation",
        "Training load for the target sets and its share of the maximum",
        "Hard sets a week and weekly volume load",
        "Loads by reps to failure and the next load step"
      ],
      "method": [
        "Reps to failure = reps completed + reps in reserve. Epley: maximum = load × (1 + reps ÷ 30). Brzycki: maximum = load × 36 ÷ (37 − reps).",
        "Training load = maximum × share for the target reps plus reserve: 1 ÷ (1 + reps ÷ 30) for Epley and (37 − reps) ÷ 36 for Brzycki, rounded to the load step.",
        "Hard sets a week = sets × sessions; weekly volume load = sets × target reps × load × sessions.",
        "Example. 80 kg for 6 reps with 1 in reserve estimates 98.7 kg (Epley) and 96.0 kg (Brzycki); for 8 reps with 2 in reserve the load is 73.0 kg, rounded to 72.5 kg, and 4 sets twice a week gives 8 hard sets."
      ],
      "interpret": [
        "The estimate is a starting point: adjust the load in the session so the last rep of each set matches the target reps in reserve.",
        "Many studies of muscle growth use about 10 to 20 hard sets a muscle group a week; fewer still builds strength, especially for beginners."
      ],
      "limitations": [
        "The relations are averages; individuals, exercises and machines differ, and accuracy falls above about ten reps.",
        "General fitness information for healthy adults, not medical advice or an individual programme; children, people with medical conditions and people returning from injury need advice from a doctor or qualified coach."
      ],
      "refs": [
        "Brzycki, M., Strength testing: predicting a one-rep max from reps-to-fatigue, Journal of Physical Education, Recreation and Dance 64(1), 1993, 88–90.",
        "American College of Sports Medicine, Progression models in resistance training for healthy adults, Medicine and Science in Sports and Exercise 41(3), 2009, 687–708.",
        "Schoenfeld, B. J., Ogborn, D. and Krieger, J. W., Dose-response relationship between weekly resistance training volume and increases in muscle mass, Journal of Sports Sciences 35(11), 2017, 1073–1082."
      ]
    }
});
