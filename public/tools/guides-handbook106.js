// KEVOS® batch 106
window.WORKOS_GUIDES = Object.assign(window.WORKOS_GUIDES || {}, {
  "cpm-network-schedule": {
    "purpose": "Critical path method for a network of up to eight activities, each with a duration and up to two finish-to-start predecessors: earliest and latest start and finish, total float, free float, the critical activities and the project duration against your deadline. Loops and missing predecessors are refused.",
    "uses": [
      "Find the activities that set the finish date before committing to a deadline.",
      "See how far each non-critical activity can slip, and which slip would delay the next activity."
    ],
    "users": [
      "Project managers",
      "Planners and schedulers",
      "Engineering and construction supervisors"
    ],
    "inputs": {
      "n": "Count the activities in your work breakdown at the level you schedule; group smaller tasks so the network has at most eight.",
      "dl": "The contract completion date, milestone or committed finish, converted to working days from the planned start.",
      "dA": "The estimate for activity A from the people who will do it, in working days on the project calendar.",
      "pA1": "The logic in the work breakdown or method statement: what physically or contractually has to be complete before A.",
      "pA2": "A second finish-to-start dependency for A; for more than two, link through an intermediate activity or milestone.",
      "dB": "The estimate for activity B from the people who will do it, in working days on the project calendar.",
      "pB1": "The logic in the work breakdown or method statement: what physically or contractually has to be complete before B.",
      "pB2": "A second finish-to-start dependency for B; for more than two, link through an intermediate activity or milestone.",
      "dC": "The estimate for activity C from the people who will do it, in working days on the project calendar.",
      "pC1": "The logic in the work breakdown or method statement: what physically or contractually has to be complete before C.",
      "pC2": "A second finish-to-start dependency for C; for more than two, link through an intermediate activity or milestone.",
      "dD": "The estimate for activity D from the people who will do it, in working days on the project calendar.",
      "pD1": "The logic in the work breakdown or method statement: what physically or contractually has to be complete before D.",
      "pD2": "A second finish-to-start dependency for D; for more than two, link through an intermediate activity or milestone.",
      "dE": "The estimate for activity E from the people who will do it, in working days on the project calendar.",
      "pE1": "The logic in the work breakdown or method statement: what physically or contractually has to be complete before E.",
      "pE2": "A second finish-to-start dependency for E; for more than two, link through an intermediate activity or milestone.",
      "dF": "The estimate for activity F from the people who will do it, in working days on the project calendar.",
      "pF1": "The logic in the work breakdown or method statement: what physically or contractually has to be complete before F.",
      "pF2": "A second finish-to-start dependency for F; for more than two, link through an intermediate activity or milestone.",
      "dG": "The estimate for activity G from the people who will do it, in working days on the project calendar.",
      "pG1": "The logic in the work breakdown or method statement: what physically or contractually has to be complete before G.",
      "pG2": "A second finish-to-start dependency for G; for more than two, link through an intermediate activity or milestone.",
      "dH": "The estimate for activity H from the people who will do it, in working days on the project calendar.",
      "pH1": "The logic in the work breakdown or method statement: what physically or contractually has to be complete before H.",
      "pH2": "A second finish-to-start dependency for H; for more than two, link through an intermediate activity or milestone."
    },
    "outputs": [
      "Project duration",
      "Critical activities",
      "Margin to the deadline",
      "Largest total float",
      "Near-critical activities"
    ],
    "method": [
      "Forward pass: each activity starts at the latest earliest finish of its predecessors (0 if none) and finishes its duration later. The project duration is the largest earliest finish.",
      "Backward pass: each activity’s latest finish is the smallest latest start of its successors (the project duration if none); latest start is latest finish less duration.",
      "Total float = latest start − earliest start; free float = earliest start of the earliest successor − own earliest finish. Zero total float marks the critical path.",
      "Example. A 5, B 3 after A, C 8 after A, D 4 after B, E 6 after C and D, F 2 after B, G 5 after E and F, H 3 after G gives 27 days with A, C, E, G and H critical; F has 9 days of total float."
    ],
    "interpret": [
      "Any delay to a critical activity delays the project by the same amount; delays within free float affect no other activity.",
      "Total float is shared along a path: using it on one activity removes it from the others on that path."
    ],
    "limitations": [
      "Finish-to-start links only, with no lags, leads, calendars or resource limits.",
      "Durations are single estimates; use the PERT schedule check for uncertainty along a path."
    ],
    "refs": [
      "Kelley, J. E. and Walker, M. R., Critical-path planning and scheduling, Proceedings of the Eastern Joint Computer Conference, 1959.",
      "KEVOS® original worked examples, checked by hand calculation."
    ]
  },
  "ahp-decision-matrix": {
    "purpose": "Criteria weights from six pairwise comparisons on the 1 to 9 scale (principal eigenvector of the comparison matrix), the consistency index and ratio, a weighted score for each of three options, their ranking and the lead of the first option over the second.",
    "uses": [
      "Turn a group’s judgements of criteria importance into numeric weights and check that they hang together.",
      "Rank three options on four criteria and see how close the decision is."
    ],
    "users": [
      "Engineering and procurement managers",
      "Project steering groups",
      "Business owners choosing between options"
    ],
    "inputs": {
      "c12": "The judgement of the decision group, agreed before the options are scored, comparing criterion 1 with criterion 2 only.",
      "c13": "The judgement of the decision group, agreed before the options are scored, comparing criterion 1 with criterion 3 only.",
      "c14": "The judgement of the decision group, agreed before the options are scored, comparing criterion 1 with criterion 4 only.",
      "c23": "The judgement of the decision group, agreed before the options are scored, comparing criterion 2 with criterion 3 only.",
      "c24": "The judgement of the decision group, agreed before the options are scored, comparing criterion 2 with criterion 4 only.",
      "c34": "The judgement of the decision group, agreed before the options are scored, comparing criterion 3 with criterion 4 only.",
      "crMax": "Your organisation’s decision procedure, or 0.10 as the conventional limit.",
      "s11": "Evidence for option A on criterion 1: test results, quotes, references or an agreed scoring rubric.",
      "s12": "Evidence for option A on criterion 2: test results, quotes, references or an agreed scoring rubric.",
      "s13": "Evidence for option A on criterion 3: test results, quotes, references or an agreed scoring rubric.",
      "s14": "Evidence for option A on criterion 4: test results, quotes, references or an agreed scoring rubric.",
      "s21": "Evidence for option B on criterion 1: test results, quotes, references or an agreed scoring rubric.",
      "s22": "Evidence for option B on criterion 2: test results, quotes, references or an agreed scoring rubric.",
      "s23": "Evidence for option B on criterion 3: test results, quotes, references or an agreed scoring rubric.",
      "s24": "Evidence for option B on criterion 4: test results, quotes, references or an agreed scoring rubric.",
      "s31": "Evidence for option C on criterion 1: test results, quotes, references or an agreed scoring rubric.",
      "s32": "Evidence for option C on criterion 2: test results, quotes, references or an agreed scoring rubric.",
      "s33": "Evidence for option C on criterion 3: test results, quotes, references or an agreed scoring rubric.",
      "s34": "Evidence for option C on criterion 4: test results, quotes, references or an agreed scoring rubric."
    },
    "outputs": [
      "Criteria weights",
      "Principal eigenvalue",
      "Consistency index and ratio",
      "First-ranked option",
      "Lead over the second option"
    ],
    "method": [
      "Build the 4 × 4 reciprocal comparison matrix from the six judgements. The weights are its principal eigenvector, found by repeated multiplication and normalised to sum to 1.",
      "λmax is the average of (A·w)ᵢ ÷ wᵢ. Consistency index CI = (λmax − 4) ÷ 3; consistency ratio CR = CI ÷ 0.90, the random index for four criteria.",
      "Each option’s weighted score is the sum of weight × score. Options are ranked on that score; the lead is the first score less the second.",
      "Example. Comparisons of 2, 4, 8, 2, 4 and 2 are perfectly consistent and give weights of 8/15, 4/15, 2/15 and 1/15 with CR = 0."
    ],
    "interpret": [
      "A consistency ratio above the limit means at least one judgement contradicts the others; revisit it rather than adjusting weights by hand.",
      "A small lead means the ranking could change with a modest change in one weight or score."
    ],
    "limitations": [
      "Four criteria and three options; criteria are assumed independent of each other.",
      "Scores must use one scale defined before scoring; weights only make sense with that scale."
    ],
    "refs": [
      "Saaty, T. L., The Analytic Hierarchy Process, McGraw-Hill, 1980.",
      "Saaty, T. L., How to make a decision: the analytic hierarchy process, European Journal of Operational Research 48, 1990, 9–26.",
      "KEVOS® original worked examples, checked by an independent implementation."
    ]
  },
  "fmea-risk-priority": {
    "purpose": "For up to five failure modes rated 1 to 10 for severity, occurrence and detection: the risk priority number, the severity-occurrence product, a ranking led by severity flags and then by RPN, and which modes need action against your RPN threshold and severity review level.",
    "uses": [
      "Put the failure modes from an FMEA worksheet into an action order that does not let a low RPN hide a severe effect.",
      "Show which modes exceed your procedure’s action limits."
    ],
    "users": [
      "Quality engineers",
      "Design and process engineers",
      "Reliability and maintenance teams"
    ],
    "inputs": {
      "n": "The failure modes from the FMEA worksheet you want to rank in this run.",
      "rpnMax": "Your quality procedure or customer requirement; many teams set their own figure. There is no universal value.",
      "sevMax": "The severity scale your team uses; commonly 9 and 10 cover safety and regulatory effects.",
      "s1": "Your team’s severity scale applied to the worst effect of failure mode 1.",
      "o1": "Field, warranty, process capability or test data for mode 1, rated on your occurrence scale.",
      "d1": "The inspection, test or error-proofing in place for mode 1, rated on your detection scale.",
      "s2": "Your team’s severity scale applied to the worst effect of failure mode 2.",
      "o2": "Field, warranty, process capability or test data for mode 2, rated on your occurrence scale.",
      "d2": "The inspection, test or error-proofing in place for mode 2, rated on your detection scale.",
      "s3": "Your team’s severity scale applied to the worst effect of failure mode 3.",
      "o3": "Field, warranty, process capability or test data for mode 3, rated on your occurrence scale.",
      "d3": "The inspection, test or error-proofing in place for mode 3, rated on your detection scale.",
      "s4": "Your team’s severity scale applied to the worst effect of failure mode 4.",
      "o4": "Field, warranty, process capability or test data for mode 4, rated on your occurrence scale.",
      "d4": "The inspection, test or error-proofing in place for mode 4, rated on your detection scale.",
      "s5": "Your team’s severity scale applied to the worst effect of failure mode 5.",
      "o5": "Field, warranty, process capability or test data for mode 5, rated on your occurrence scale.",
      "d5": "The inspection, test or error-proofing in place for mode 5, rated on your detection scale."
    },
    "outputs": [
      "Highest risk priority number",
      "First in the action order",
      "Modes needing action",
      "Highest severity",
      "Action order"
    ],
    "method": [
      "Risk priority number RPN = severity × occurrence × detection, from 1 to 1000. Criticality S × O shows the risk before detection.",
      "A mode needs action when its severity reaches the review level or its RPN reaches the threshold.",
      "Order: severity-flagged modes first, then by RPN, then severity, then occurrence.",
      "Example. Mode 2 rated 9, 2, 3 has an RPN of only 54 but leads the order because its severity reaches 9; mode 3 rated 5, 7, 7 follows with an RPN of 245."
    ],
    "interpret": [
      "RPN is a product of ordinal ratings: an RPN of 200 is not twice as risky as 100. Use it to sort, not to measure.",
      "Lowering occurrence by design or process change is usually more robust than relying on better detection."
    ],
    "limitations": [
      "Ratings must come from one consistent scale; RPNs from different teams or scales cannot be compared.",
      "This tool ranks; it does not replace the AIAG and VDA action priority tables if your customer requires them."
    ],
    "refs": [
      "IEC 60812:2018, Failure modes and effects analysis (FMEA and FMECA), International Electrotechnical Commission (cited for method; no tables reproduced).",
      "KEVOS® original worked examples."
    ]
  },
  "voltage-drop-check": {
    "purpose": "Voltage drop for a single-phase or balanced three-phase circuit from the load current, route length, conductor material, cross-section, operating temperature, load power factor and the cable reactance you enter: conductor resistance at temperature, drop in volts and per cent, power lost in the conductors, the longest run within the limit and the smallest cross-section that meets it. It does not check current rating, protection or fault loop impedance.",
    "uses": [
      "Check a proposed cable size against the allowed voltage drop at full load.",
      "Find the longest run or the smallest conductor that meets the drop limit."
    ],
    "users": [
      "Electrical engineers and designers",
      "Electrical contractors",
      "Engineering students"
    ],
    "inputs": {
      "sys": "The circuit schedule or switchboard drawing.",
      "V": "The supply characteristics, typically 400 V three-phase or 230 V single-phase in Australia.",
      "I": "The equipment nameplate, motor full-load current or the load schedule.",
      "L": "Measured along the planned cable route on the layout drawing, including risers and drops.",
      "mat": "The cable specification.",
      "A": "The cable size on the cable schedule or the cable’s marking.",
      "T": "The insulation’s maximum operating temperature, or a lower estimate if the cable runs well below its rating.",
      "pf": "The motor or equipment data, or a power quality measurement.",
      "X": "The cable manufacturer’s data or AS/NZS 3008.1.1 for the cable type; about 0.07 to 0.1 mΩ/m is common for multicore cables.",
      "lim": "AS/NZS 3000 sets an overall limit from the point of supply; allocate part of it to this circuit."
    },
    "outputs": [
      "Conductor resistance at temperature",
      "Voltage drop per ampere per metre",
      "Voltage drop",
      "Voltage at the load",
      "Power lost in the conductors",
      "Longest run within the allowed drop",
      "Smallest cross-section for the allowed drop"
    ],
    "method": [
      "Resistance per metre R = ρ₂₀ (1 + α (T − 20)) ÷ A, with ρ₂₀ = 1/58 Ω·mm²/m and α = 0.00393 /K for copper, 0.028264 and 0.00403 for aluminium.",
      "Drop V_d = k I L (R cos φ + X sin φ), with k = √3 for balanced three-phase (against line voltage) and 2 for single-phase (against line-to-neutral voltage).",
      "Longest run = allowed volts ÷ (k I (R cos φ + X sin φ)); smallest area A = ρ_T cos φ ÷ (allowed volts ÷ (k I L) − X sin φ).",
      "Example. 32 A three-phase at 400 V over 60 m of 6 mm² copper at 75 °C, power factor 0.85 and 0.1 mΩ/m gives 10.05 V, 2.51 per cent."
    ],
    "interpret": [
      "A drop within the limit says nothing about whether the cable can carry the current safely; that is a separate check.",
      "Motors starting direct on line draw several times full-load current; check the starting drop separately."
    ],
    "limitations": [
      "Steady load at the far end; no skin or proximity effect, harmonics or unbalance.",
      "Not a substitute for design to AS/NZS 3000 and AS/NZS 3008.1.1 by a qualified person."
    ],
    "refs": [
      "IEC 60028, International standard of resistance for copper (100 % IACS annealed copper, 1/58 Ω·mm²/m at 20 °C).",
      "AS/NZS 3000:2018 Electrical installations (Wiring Rules) and AS/NZS 3008.1.1:2017 Selection of cables (cited for scope; no tables reproduced).",
      "KEVOS® original worked examples, checked by hand calculation."
    ]
  },
  "power-factor-correction": {
    "purpose": "Reactive power before and after correction from the real power and the two power factors, the capacitor bank rating, the capacitance per capacitor for delta, star or single-phase connection at your voltage and frequency, the line current and apparent power before and after, the reduction in conductor losses and a monthly demand charge saving at the tariff you enter.",
    "uses": [
      "Size a capacitor bank to meet a tariff or network power factor requirement.",
      "Estimate the fall in line current, losses and kVA demand charges from correction."
    ],
    "users": [
      "Electrical engineers",
      "Facility and energy managers",
      "Electrical contractors"
    ],
    "inputs": {
      "sys": "The switchboard design or the proposed capacitor bank arrangement.",
      "P": "The maximum demand from a power quality log or the electricity bill’s demand reading.",
      "pf1": "A power quality meter, or real power divided by apparent power from the bill’s kW and kVA demand.",
      "pf2": "The supply agreement or tariff; 0.95 to 0.98 is a common target.",
      "V": "The supply characteristics, typically 400 V three-phase or 230 V single-phase in Australia.",
      "f": "50 Hz in Australia and New Zealand; 60 Hz in North America.",
      "tariff": "The network tariff shown on the electricity bill; enter 0 if the tariff has no kVA demand charge."
    },
    "outputs": [
      "Reactive power before and after",
      "Capacitor bank rating",
      "Capacitance per capacitor",
      "Current in each capacitor",
      "Apparent power before and after",
      "Line current before and after",
      "Reduction in conductor losses",
      "Demand charge saving"
    ],
    "method": [
      "Reactive power Q = P tan(arccos pf). The bank must supply Q_c = P (tan φ₁ − tan φ₂).",
      "Apparent power S = P ÷ pf; line current I = S ÷ (√3 V) for three-phase or S ÷ V for single-phase.",
      "Capacitance C = Q ÷ (2π f V²) for the voltage across each capacitor: delta capacitors take Q_c ÷ 3 at line voltage; star capacitors take Q_c ÷ 3 at line voltage ÷ √3.",
      "Example. 250 kW raised from 0.78 to 0.95 needs 118.4 kvar; apparent power falls from 320.5 to 263.2 kVA."
    ],
    "interpret": [
      "Conductor losses fall with the square of current, so the saving in losses is larger than the fall in current.",
      "Correcting close to unity on a varying load risks a leading power factor at light load; stepped automatic banks avoid this."
    ],
    "limitations": [
      "Sinusoidal conditions only; harmonics change capacitor current and can cause resonance.",
      "Does not select capacitor voltage ratings, detuning reactors, protection or switching."
    ],
    "refs": [
      "IEEE Std 1036-2020, Guide for the Application of Shunt Power Capacitors (cited for method; no tables reproduced).",
      "KEVOS® original worked examples, checked by hand calculation."
    ]
  },
  "lumen-method-lighting": {
    "purpose": "Lumen method for a rectangular room: the room index for looking up the utilisation factor, the number of luminaires for the target maintained illuminance, a rows-by-columns grid that meets it, the illuminance that grid gives, the spacing against your highest spacing-to-height ratio and the installed power per square metre.",
    "uses": [
      "Estimate how many luminaires a room needs for its target maintained illuminance.",
      "Check a regular layout’s spacing and power density before detailed design."
    ],
    "users": [
      "Lighting and electrical designers",
      "Facility managers",
      "Engineering students"
    ],
    "inputs": {
      "Lr": "The floor plan.",
      "Wr": "The floor plan.",
      "Hm": "Mounting height less working plane height, often 0.7 to 0.85 m for desks and 0.9 m for benches.",
      "E": "The task requirement from AS/NZS 1680 or your client brief.",
      "lm": "The luminaire datasheet (luminaire lumens, not the bare lamp or LED module).",
      "UF": "The manufacturer’s utilisation factor table for the luminaire.",
      "MF": "The product of lamp lumen maintenance, survival, luminaire and room surface maintenance factors for your cleaning schedule.",
      "W": "The luminaire datasheet (circuit watts).",
      "shr": "The manufacturer’s maximum spacing-to-height ratio for the luminaire’s light distribution."
    },
    "outputs": [
      "Room index",
      "Luminaires needed",
      "Layout",
      "Maintained illuminance of the layout",
      "Spacing",
      "Spacing-to-height ratio",
      "Installed power and power density",
      "Power density per 100 lx"
    ],
    "method": [
      "Room index K = L W ÷ (H_m (L + W)); read the utilisation factor for this K from the luminaire data.",
      "Luminaires N = E A ÷ (Φ UF MF), rounded up; the grid is chosen near the room’s proportions with the fewest luminaires that meet N, keeping the two spacings within 1.5 times of each other where possible.",
      "Achieved illuminance = luminaires × Φ × UF × MF ÷ A; spacing-to-height ratio = larger spacing ÷ H_m.",
      "Example. A 20 × 12 m room at 3 m, 400 lx, 6000 lm, UF 0.6 and MF 0.8 needs 33.3 luminaires; a 5 × 7 grid of 35 gives 420 lx."
    ],
    "interpret": [
      "The result is an average; corners and walls receive less light than the centre.",
      "If the spacing ratio is exceeded, add luminaires of lower output rather than relying on the average."
    ],
    "limitations": [
      "Rectangular room, regular grid and uniform reflectances; no daylight.",
      "Uniformity, glare and emergency lighting need separate checks."
    ],
    "refs": [
      "CIBSE, SLL Code for Lighting, Society of Light and Lighting (cited for method; no tables reproduced).",
      "AS/NZS 1680.1:2006 Interior and workplace lighting (cited for scope; no values reproduced).",
      "KEVOS® original worked examples, checked by hand calculation."
    ]
  },
  "cash-conversion-cycle": {
    "purpose": "Days sales outstanding, days inventory outstanding and days payables outstanding from annual revenue, cost of goods sold and average balances, the cash conversion cycle against your target, trade working capital, and the cash released and yearly funding cost saved by collecting sooner, holding less stock and paying on agreed longer terms.",
    "uses": [
      "Measure how long cash is tied up between paying suppliers and collecting from customers.",
      "Value the cash released by collecting sooner, holding less stock or agreeing longer supplier terms."
    ],
    "users": [
      "Business owners and managers",
      "Finance and operations managers",
      "Accountants and advisers"
    ],
    "inputs": {
      "rev": "The profit and loss statement for the period.",
      "cogs": "The profit and loss statement for the period.",
      "ar": "The average of the month-end trade debtors balances on the balance sheet.",
      "inv": "The average of the month-end inventory balances.",
      "ap": "The average of the month-end trade creditors balances.",
      "days": "365 for a year, or the number of days in the quarter or month analysed.",
      "target": "Your business plan, lender covenant or an internal benchmark.",
      "dDSO": "Your collection plan, for example invoicing on dispatch instead of month end.",
      "dDIO": "Your inventory reduction plan.",
      "dDPO": "Terms agreed in writing with suppliers; never assume late payment.",
      "rate": "The facility agreement or the business’s cost of borrowing."
    },
    "outputs": [
      "Days sales outstanding",
      "Days inventory outstanding",
      "Days payables outstanding",
      "Cash conversion cycle",
      "Trade working capital",
      "Cash released",
      "Yearly funding cost saved"
    ],
    "method": [
      "DSO = receivables ÷ revenue × days; DIO = inventory ÷ cost of goods sold × days; DPO = payables ÷ cost of goods sold × days.",
      "Cash conversion cycle = DSO + DIO − DPO; trade working capital = receivables + inventory − payables.",
      "Cash released = revenue ÷ days × DSO reduction + cost of goods sold ÷ days × (DIO reduction + DPO increase); funding saving = released × cost of funds.",
      "Example. Revenue A$12.0m, cost of goods sold A$7.8m, receivables A$2.1m, inventory A$1.5m and payables A$0.9m give 63.9 + 70.2 − 42.1 = 92.0 days."
    ],
    "interpret": [
      "A shorter cycle frees cash once; the funding saving recurs each year while the shorter cycle is held.",
      "A negative cycle means suppliers fund the business’s stock and debtors."
    ],
    "limitations": [
      "Uses cost of goods sold as a proxy for purchases in DPO.",
      "Year-end balances can misstate a seasonal business; use averages of month-end balances."
    ],
    "refs": [
      "Richards, V. D. and Laughlin, E. J., A cash conversion cycle approach to liquidity analysis, Financial Management 9(1), 1980, 32–38.",
      "KEVOS® original worked examples, checked by hand calculation."
    ]
  },
  "wacc-hurdle-rate": {
    "purpose": "Cost of equity by the capital asset pricing model, after-tax cost of debt, market-value weights, the weighted average cost of capital, a hurdle rate with your project risk adjustment, and the margin between the project’s internal rate of return and that hurdle.",
    "uses": [
      "Estimate the return a project must earn to cover the cost of the money invested in it.",
      "Compare a project’s internal rate of return with a risk-adjusted hurdle."
    ],
    "users": [
      "Business owners and finance managers",
      "Engineering managers preparing business cases",
      "Accountants and analysts"
    ],
    "inputs": {
      "rf": "Current yield on Commonwealth Government 10-year bonds from the Reserve Bank of Australia.",
      "beta": "A published beta for the company, or the average re-levered beta of comparable listed companies.",
      "mrp": "A long-run estimate; Australian practice commonly uses about 6 per cent. State your source.",
      "kd": "Current loan quotes or the yield on the company’s debt.",
      "tax": "The company tax rate that applies to the business; 25 or 30 per cent in Australia.",
      "E": "Share price times shares on issue for a listed company, or a valuation or target structure.",
      "D": "Loans and bonds on the balance sheet, or the target capital structure.",
      "adj": "Your capital budgeting policy for the project’s risk class.",
      "irr": "The project’s discounted cash flow model."
    },
    "outputs": [
      "Cost of equity",
      "After-tax cost of debt",
      "Weights",
      "Weighted average cost of capital",
      "Hurdle rate",
      "Project return less the hurdle"
    ],
    "method": [
      "Cost of equity k_e = r_f + β × excess market return (capital asset pricing model).",
      "After-tax cost of debt = k_d (1 − t); weights are E ÷ (E + D) and D ÷ (E + D) at market or target values.",
      "WACC = w_e k_e + w_d k_d (1 − t); hurdle = WACC + project risk adjustment.",
      "Example. r_f 4.4 %, β 1.1, excess return 6 %, k_d 7 %, tax 30 % and 60:40 equity to debt give k_e 11.0 %, WACC 8.56 % and, with 2 points added, a hurdle of 10.56 %."
    ],
    "interpret": [
      "A project that clears the hurdle is expected to add value at the assumed risk; one below it destroys value even if profitable.",
      "The result is sensitive to beta and the excess market return; show the range, not one figure."
    ],
    "limitations": [
      "Classical tax treatment; dividend imputation in Australia can lower the effective cost of equity for some investors.",
      "Assumes the project carries the firm’s average financing mix unless the weights are changed."
    ],
    "refs": [
      "Sharpe, W. F., Capital asset prices: a theory of market equilibrium under conditions of risk, Journal of Finance 19(3), 1964, 425–442.",
      "Modigliani, F. and Miller, M. H., Corporate income taxes and the cost of capital: a correction, American Economic Review 53(3), 1963, 433–443.",
      "KEVOS® original worked examples, checked by hand calculation."
    ]
  }
});
