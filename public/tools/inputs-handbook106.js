// KEVOS® batch 106
window.WORKOS_INPUTS = Object.assign(window.WORKOS_INPUTS || {}, {
  "cpm-network-schedule": {
    "n": {
      "what": "How many of the eight activity rows are part of this network, counted from activity A. Rows beyond this number are ignored."
    },
    "dl": {
      "what": "The number of working days from the project start by which the last activity must finish."
    },
    "dA": {
      "what": "Working days activity A takes from start to finish once it can begin. Zero makes it a milestone with no duration."
    },
    "pA1": {
      "what": "An activity that must finish before activity A can start (a finish-to-start link). Choose None if A can start at the beginning."
    },
    "pA2": {
      "what": "A further activity that must also finish before activity A starts, when A waits on two pieces of work. Choose None if there is only one."
    },
    "dB": {
      "what": "Working days activity B takes from start to finish once it can begin. Zero makes it a milestone with no duration."
    },
    "pB1": {
      "what": "An activity that must finish before activity B can start (a finish-to-start link). Choose None if B can start at the beginning."
    },
    "pB2": {
      "what": "A further activity that must also finish before activity B starts, when B waits on two pieces of work. Choose None if there is only one."
    },
    "dC": {
      "what": "Working days activity C takes from start to finish once it can begin. Zero makes it a milestone with no duration."
    },
    "pC1": {
      "what": "An activity that must finish before activity C can start (a finish-to-start link). Choose None if C can start at the beginning."
    },
    "pC2": {
      "what": "A further activity that must also finish before activity C starts, when C waits on two pieces of work. Choose None if there is only one."
    },
    "dD": {
      "what": "Working days activity D takes from start to finish once it can begin. Zero makes it a milestone with no duration."
    },
    "pD1": {
      "what": "An activity that must finish before activity D can start (a finish-to-start link). Choose None if D can start at the beginning."
    },
    "pD2": {
      "what": "A further activity that must also finish before activity D starts, when D waits on two pieces of work. Choose None if there is only one."
    },
    "dE": {
      "what": "Working days activity E takes from start to finish once it can begin. Zero makes it a milestone with no duration."
    },
    "pE1": {
      "what": "An activity that must finish before activity E can start (a finish-to-start link). Choose None if E can start at the beginning."
    },
    "pE2": {
      "what": "A further activity that must also finish before activity E starts, when E waits on two pieces of work. Choose None if there is only one."
    },
    "dF": {
      "what": "Working days activity F takes from start to finish once it can begin. Zero makes it a milestone with no duration."
    },
    "pF1": {
      "what": "An activity that must finish before activity F can start (a finish-to-start link). Choose None if F can start at the beginning."
    },
    "pF2": {
      "what": "A further activity that must also finish before activity F starts, when F waits on two pieces of work. Choose None if there is only one."
    },
    "dG": {
      "what": "Working days activity G takes from start to finish once it can begin. Zero makes it a milestone with no duration."
    },
    "pG1": {
      "what": "An activity that must finish before activity G can start (a finish-to-start link). Choose None if G can start at the beginning."
    },
    "pG2": {
      "what": "A further activity that must also finish before activity G starts, when G waits on two pieces of work. Choose None if there is only one."
    },
    "dH": {
      "what": "Working days activity H takes from start to finish once it can begin. Zero makes it a milestone with no duration."
    },
    "pH1": {
      "what": "An activity that must finish before activity H can start (a finish-to-start link). Choose None if H can start at the beginning."
    },
    "pH2": {
      "what": "A further activity that must also finish before activity H starts, when H waits on two pieces of work. Choose None if there is only one."
    }
  },
  "ahp-decision-matrix": {
    "c12": {
      "what": "How much more important criterion 1 is than criterion 2 on the 1 to 9 scale: 1 equal, 3 moderate, 5 strong, 7 very strong, 9 extreme, and the reciprocals when 2 matters more."
    },
    "c13": {
      "what": "How much more important criterion 1 is than criterion 3 on the 1 to 9 scale: 1 equal, 3 moderate, 5 strong, 7 very strong, 9 extreme, and the reciprocals when 3 matters more."
    },
    "c14": {
      "what": "How much more important criterion 1 is than criterion 4 on the 1 to 9 scale: 1 equal, 3 moderate, 5 strong, 7 very strong, 9 extreme, and the reciprocals when 4 matters more."
    },
    "c23": {
      "what": "How much more important criterion 2 is than criterion 3 on the 1 to 9 scale: 1 equal, 3 moderate, 5 strong, 7 very strong, 9 extreme, and the reciprocals when 3 matters more."
    },
    "c24": {
      "what": "How much more important criterion 2 is than criterion 4 on the 1 to 9 scale: 1 equal, 3 moderate, 5 strong, 7 very strong, 9 extreme, and the reciprocals when 4 matters more."
    },
    "c34": {
      "what": "How much more important criterion 3 is than criterion 4 on the 1 to 9 scale: 1 equal, 3 moderate, 5 strong, 7 very strong, 9 extreme, and the reciprocals when 4 matters more."
    },
    "crMax": {
      "what": "The largest consistency ratio you will accept before the pairwise judgements must be reviewed. 0.10 is the value Saaty proposed."
    },
    "s11": {
      "what": "How well option A performs on criterion 1, from 0 (unacceptable) to 10 (best that could be expected), on a scale defined in advance."
    },
    "s12": {
      "what": "How well option A performs on criterion 2, from 0 (unacceptable) to 10 (best that could be expected), on a scale defined in advance."
    },
    "s13": {
      "what": "How well option A performs on criterion 3, from 0 (unacceptable) to 10 (best that could be expected), on a scale defined in advance."
    },
    "s14": {
      "what": "How well option A performs on criterion 4, from 0 (unacceptable) to 10 (best that could be expected), on a scale defined in advance."
    },
    "s21": {
      "what": "How well option B performs on criterion 1, from 0 (unacceptable) to 10 (best that could be expected), on a scale defined in advance."
    },
    "s22": {
      "what": "How well option B performs on criterion 2, from 0 (unacceptable) to 10 (best that could be expected), on a scale defined in advance."
    },
    "s23": {
      "what": "How well option B performs on criterion 3, from 0 (unacceptable) to 10 (best that could be expected), on a scale defined in advance."
    },
    "s24": {
      "what": "How well option B performs on criterion 4, from 0 (unacceptable) to 10 (best that could be expected), on a scale defined in advance."
    },
    "s31": {
      "what": "How well option C performs on criterion 1, from 0 (unacceptable) to 10 (best that could be expected), on a scale defined in advance."
    },
    "s32": {
      "what": "How well option C performs on criterion 2, from 0 (unacceptable) to 10 (best that could be expected), on a scale defined in advance."
    },
    "s33": {
      "what": "How well option C performs on criterion 3, from 0 (unacceptable) to 10 (best that could be expected), on a scale defined in advance."
    },
    "s34": {
      "what": "How well option C performs on criterion 4, from 0 (unacceptable) to 10 (best that could be expected), on a scale defined in advance."
    }
  },
  "fmea-risk-priority": {
    "n": {
      "what": "How many of the five failure mode rows are rated, counted from mode 1. Rows beyond this number are ignored."
    },
    "rpnMax": {
      "what": "The risk priority number at or above which a failure mode must have an action, set by your FMEA procedure."
    },
    "sevMax": {
      "what": "The severity rating at or above which a failure mode needs review whatever its RPN, usually the ratings for safety or legal non-compliance."
    },
    "s1": {
      "what": "How serious the effect of failure mode 1 is for the customer or user, from 1 (no noticeable effect) to 10 (hazardous without warning)."
    },
    "o1": {
      "what": "How likely the cause of failure mode 1 is to occur with the current controls, from 1 (very unlikely) to 10 (almost certain)."
    },
    "d1": {
      "what": "How poorly current controls would detect failure mode 1 or its cause before it reaches the customer, from 1 (almost certain detection) to 10 (no detection)."
    },
    "s2": {
      "what": "How serious the effect of failure mode 2 is for the customer or user, from 1 (no noticeable effect) to 10 (hazardous without warning)."
    },
    "o2": {
      "what": "How likely the cause of failure mode 2 is to occur with the current controls, from 1 (very unlikely) to 10 (almost certain)."
    },
    "d2": {
      "what": "How poorly current controls would detect failure mode 2 or its cause before it reaches the customer, from 1 (almost certain detection) to 10 (no detection)."
    },
    "s3": {
      "what": "How serious the effect of failure mode 3 is for the customer or user, from 1 (no noticeable effect) to 10 (hazardous without warning)."
    },
    "o3": {
      "what": "How likely the cause of failure mode 3 is to occur with the current controls, from 1 (very unlikely) to 10 (almost certain)."
    },
    "d3": {
      "what": "How poorly current controls would detect failure mode 3 or its cause before it reaches the customer, from 1 (almost certain detection) to 10 (no detection)."
    },
    "s4": {
      "what": "How serious the effect of failure mode 4 is for the customer or user, from 1 (no noticeable effect) to 10 (hazardous without warning)."
    },
    "o4": {
      "what": "How likely the cause of failure mode 4 is to occur with the current controls, from 1 (very unlikely) to 10 (almost certain)."
    },
    "d4": {
      "what": "How poorly current controls would detect failure mode 4 or its cause before it reaches the customer, from 1 (almost certain detection) to 10 (no detection)."
    },
    "s5": {
      "what": "How serious the effect of failure mode 5 is for the customer or user, from 1 (no noticeable effect) to 10 (hazardous without warning)."
    },
    "o5": {
      "what": "How likely the cause of failure mode 5 is to occur with the current controls, from 1 (very unlikely) to 10 (almost certain)."
    },
    "d5": {
      "what": "How poorly current controls would detect failure mode 5 or its cause before it reaches the customer, from 1 (almost certain detection) to 10 (no detection)."
    }
  },
  "voltage-drop-check": {
    "sys": {
      "what": "Whether the load is fed by a balanced three-phase circuit or a single-phase two-wire circuit; this sets the factor √3 or 2 in the drop."
    },
    "V": {
      "what": "The nominal supply voltage the percentage is measured against: line-to-line for three-phase, line-to-neutral for single-phase."
    },
    "I": {
      "what": "The current the load draws in steady operation; use the design current, not the protective device rating."
    },
    "L": {
      "what": "The length of the cable route from the supply point to the load, one way; the calculation accounts for the return path."
    },
    "mat": {
      "what": "The conductor metal, which sets its resistivity and how fast the resistance rises with temperature."
    },
    "A": {
      "what": "The cross-sectional area of one active conductor in square millimetres."
    },
    "T": {
      "what": "The conductor temperature at full load, which raises its resistance; 75 °C is common for thermoplastic insulation at its rating, 90 °C for X-90 or XLPE."
    },
    "pf": {
      "what": "The ratio of real power to apparent power of the load, which decides how much of the cable reactance adds to the drop."
    },
    "X": {
      "what": "The inductive reactance of one conductor per metre at the supply frequency, which depends on the cable type and spacing."
    },
    "lim": {
      "what": "The largest voltage drop allowed in this part of the installation, as a percentage of nominal voltage."
    }
  },
  "power-factor-correction": {
    "sys": {
      "what": "How the supply and capacitors are arranged; delta capacitors see line voltage, star capacitors see phase voltage, which changes the capacitance needed."
    },
    "P": {
      "what": "The real power the load draws, in kilowatts, at the operating condition you are correcting."
    },
    "pf1": {
      "what": "The power factor of the load before correction, the cosine of the angle between voltage and current."
    },
    "pf2": {
      "what": "The power factor the correction should reach, usually set by the tariff or network operator."
    },
    "V": {
      "what": "The supply voltage at the capacitor bank; line-to-line voltage for three-phase supplies."
    },
    "f": {
      "what": "The frequency of the supply in hertz, which sets the reactance of each capacitor."
    },
    "tariff": {
      "what": "The charge per kVA of maximum demand per month on the electricity bill, used to value the reduction in apparent power."
    }
  },
  "lumen-method-lighting": {
    "Lr": {
      "what": "The longer inside dimension of the rectangular room or area being lit, wall to wall."
    },
    "Wr": {
      "what": "The shorter inside dimension of the room or area, wall to wall."
    },
    "Hm": {
      "what": "The vertical distance from the working plane (desk or bench height) up to the luminaires, which sets the room index and spacing."
    },
    "E": {
      "what": "The average illuminance on the working plane that must be maintained through the life of the installation, in lux."
    },
    "lm": {
      "what": "The light output of one complete luminaire in lumens, as rated by the manufacturer."
    },
    "UF": {
      "what": "The fraction of luminaire light that reaches the working plane, read from the luminaire’s table at this room index and the surface reflectances."
    },
    "MF": {
      "what": "The fraction of initial illuminance kept at the end of the maintenance period, allowing for lumen depreciation, failures and dirt."
    },
    "W": {
      "what": "The electrical power drawn by one luminaire including its driver or control gear, in watts."
    },
    "shr": {
      "what": "The largest ratio of luminaire spacing to mounting height you accept for even light, from the luminaire’s data."
    }
  },
  "cash-conversion-cycle": {
    "rev": {
      "what": "The sales recorded over the period, excluding GST, on the same basis as the receivables balance."
    },
    "cogs": {
      "what": "The cost of the goods sold over the period: materials, direct labour and production overhead charged to sales."
    },
    "ar": {
      "what": "The average amount customers owed for invoiced sales during the period, excluding GST if revenue excludes it."
    },
    "inv": {
      "what": "The average value of raw materials, work in progress and finished goods held during the period, at cost."
    },
    "ap": {
      "what": "The average amount owed to suppliers for goods and services received during the period."
    },
    "days": {
      "what": "The length of the period the revenue and costs cover, in days, used to turn balances into days."
    },
    "target": {
      "what": "The cash conversion cycle the business aims for, used to judge the current cycle."
    },
    "dDSO": {
      "what": "How many fewer days customers would take to pay after the improvement, such as faster invoicing or collection."
    },
    "dDIO": {
      "what": "How many fewer days of stock would be held after the improvement, such as smaller batches or fewer slow-moving lines."
    },
    "dDPO": {
      "what": "How many more days the business would take to pay suppliers under newly agreed terms."
    },
    "rate": {
      "what": "The yearly interest rate on the overdraft or loan that funds working capital, used to value the cash released."
    }
  },
  "wacc-hurdle-rate": {
    "rf": {
      "what": "The return on a government bond of maturity similar to the project’s life, the return available without default risk."
    },
    "beta": {
      "what": "How much the business’s share returns move with the market; 1 moves with the market, above 1 more strongly."
    },
    "mrp": {
      "what": "The extra yearly return investors expect from the share market as a whole above the risk-free rate."
    },
    "kd": {
      "what": "The interest rate the business would pay on new borrowing now, before tax."
    },
    "tax": {
      "what": "The tax rate at which interest is deducted, which lowers the effective cost of debt."
    },
    "E": {
      "what": "Owners’ equity measured at market prices, or the target equity share of total funding, used to weight the cost of equity."
    },
    "D": {
      "what": "Interest-bearing borrowings at their current value, or the target debt share of total funding, used to weight the cost of debt."
    },
    "adj": {
      "what": "Extra percentage points added for a project riskier than the business’s average, or subtracted for a safer one."
    },
    "irr": {
      "what": "The discount rate at which the project’s forecast cash flows have a net present value of zero."
    }
  }
});
