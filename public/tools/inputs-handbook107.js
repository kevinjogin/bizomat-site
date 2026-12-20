// KEVOS® batch 107
window.WORKOS_INPUTS = Object.assign(window.WORKOS_INPUTS || {}, {
  "pareto-analysis": {
    "n": {
      "what": "How many of the eight category rows are part of this analysis, counted from category A. Rows beyond this number are ignored."
    },
    "thr": {
      "what": "The running share of the total that the vital few must reach; the category that crosses it is included."
    },
    "cA": {
      "what": "How many times a problem of category A was recorded in the period being analysed."
    },
    "kA": {
      "what": "The average money lost each time a problem of category A happens, such as scrap, rework, delay or warranty cost."
    },
    "cB": {
      "what": "How many times a problem of category B was recorded in the period being analysed."
    },
    "kB": {
      "what": "The average money lost each time a problem of category B happens, such as scrap, rework, delay or warranty cost."
    },
    "cC": {
      "what": "How many times a problem of category C was recorded in the period being analysed."
    },
    "kC": {
      "what": "The average money lost each time a problem of category C happens, such as scrap, rework, delay or warranty cost."
    },
    "cD": {
      "what": "How many times a problem of category D was recorded in the period being analysed."
    },
    "kD": {
      "what": "The average money lost each time a problem of category D happens, such as scrap, rework, delay or warranty cost."
    },
    "cE": {
      "what": "How many times a problem of category E was recorded in the period being analysed."
    },
    "kE": {
      "what": "The average money lost each time a problem of category E happens, such as scrap, rework, delay or warranty cost."
    },
    "cF": {
      "what": "How many times a problem of category F was recorded in the period being analysed."
    },
    "kF": {
      "what": "The average money lost each time a problem of category F happens, such as scrap, rework, delay or warranty cost."
    },
    "cG": {
      "what": "How many times a problem of category G was recorded in the period being analysed."
    },
    "kG": {
      "what": "The average money lost each time a problem of category G happens, such as scrap, rework, delay or warranty cost."
    },
    "cH": {
      "what": "How many times a problem of category H was recorded in the period being analysed."
    },
    "kH": {
      "what": "The average money lost each time a problem of category H happens, such as scrap, rework, delay or warranty cost."
    }
  },
  "resource-levelling": {
    "n": {
      "what": "How many of the eight activity rows are part of this network, counted from activity A. Rows beyond this number are ignored."
    },
    "cap": {
      "what": "People or units of the resource available on every working day, used to count the days that need more."
    },
    "dA": {
      "what": "Whole working days activity A takes once it starts. Zero makes it a milestone with no work."
    },
    "pA1": {
      "what": "An activity that must finish before activity A can start, or None if it can start at the beginning."
    },
    "pA2": {
      "what": "A second activity that must also finish before activity A can start, or None."
    },
    "rA": {
      "what": "People (or units of the resource) activity A needs on each day it is worked."
    },
    "dB": {
      "what": "Whole working days activity B takes once it starts. Zero makes it a milestone with no work."
    },
    "pB1": {
      "what": "An activity that must finish before activity B can start, or None if it can start at the beginning."
    },
    "pB2": {
      "what": "A second activity that must also finish before activity B can start, or None."
    },
    "rB": {
      "what": "People (or units of the resource) activity B needs on each day it is worked."
    },
    "dC": {
      "what": "Whole working days activity C takes once it starts. Zero makes it a milestone with no work."
    },
    "pC1": {
      "what": "An activity that must finish before activity C can start, or None if it can start at the beginning."
    },
    "pC2": {
      "what": "A second activity that must also finish before activity C can start, or None."
    },
    "rC": {
      "what": "People (or units of the resource) activity C needs on each day it is worked."
    },
    "dD": {
      "what": "Whole working days activity D takes once it starts. Zero makes it a milestone with no work."
    },
    "pD1": {
      "what": "An activity that must finish before activity D can start, or None if it can start at the beginning."
    },
    "pD2": {
      "what": "A second activity that must also finish before activity D can start, or None."
    },
    "rD": {
      "what": "People (or units of the resource) activity D needs on each day it is worked."
    },
    "dE": {
      "what": "Whole working days activity E takes once it starts. Zero makes it a milestone with no work."
    },
    "pE1": {
      "what": "An activity that must finish before activity E can start, or None if it can start at the beginning."
    },
    "pE2": {
      "what": "A second activity that must also finish before activity E can start, or None."
    },
    "rE": {
      "what": "People (or units of the resource) activity E needs on each day it is worked."
    },
    "dF": {
      "what": "Whole working days activity F takes once it starts. Zero makes it a milestone with no work."
    },
    "pF1": {
      "what": "An activity that must finish before activity F can start, or None if it can start at the beginning."
    },
    "pF2": {
      "what": "A second activity that must also finish before activity F can start, or None."
    },
    "rF": {
      "what": "People (or units of the resource) activity F needs on each day it is worked."
    },
    "dG": {
      "what": "Whole working days activity G takes once it starts. Zero makes it a milestone with no work."
    },
    "pG1": {
      "what": "An activity that must finish before activity G can start, or None if it can start at the beginning."
    },
    "pG2": {
      "what": "A second activity that must also finish before activity G can start, or None."
    },
    "rG": {
      "what": "People (or units of the resource) activity G needs on each day it is worked."
    },
    "dH": {
      "what": "Whole working days activity H takes once it starts. Zero makes it a milestone with no work."
    },
    "pH1": {
      "what": "An activity that must finish before activity H can start, or None if it can start at the beginning."
    },
    "pH2": {
      "what": "A second activity that must also finish before activity H can start, or None."
    },
    "rH": {
      "what": "People (or units of the resource) activity H needs on each day it is worked."
    }
  },
  "prospective-fault-current": {
    "V": {
      "what": "The rated voltage between phases of the low-voltage system where the fault is calculated."
    },
    "c": {
      "what": "A multiplier on the nominal voltage that allows for the highest operating voltage when maximum fault currents are calculated."
    },
    "Ssc": {
      "what": "The three-phase fault power the supply network can deliver at the transformer’s primary terminals."
    },
    "xrs": {
      "what": "Ratio of reactance to resistance of the supply network up to the transformer, which sets its power factor during a fault."
    },
    "St": {
      "what": "The rated apparent power of the transformer that feeds the low-voltage system."
    },
    "uk": {
      "what": "The share of rated voltage that drives rated current through the shorted transformer, which sets its impedance."
    },
    "xrt": {
      "what": "Ratio of reactance to resistance inside the transformer, which sets the split of its impedance."
    },
    "L": {
      "what": "Length of the cable run from the transformer terminals to the switchboard being checked."
    },
    "r": {
      "what": "Resistance of one phase conductor of the cable for each kilometre of length."
    },
    "x": {
      "what": "Reactance of one phase conductor of the cable for each kilometre of length, set by its size and spacing."
    },
    "np": {
      "what": "How many identical cables run side by side for each phase, which divides the cable impedance."
    },
    "b1": {
      "what": "The highest fault current the device at the transformer terminals is rated to interrupt."
    },
    "b2": {
      "what": "The highest fault current the device protecting the switchboard is rated to interrupt."
    }
  },
  "motor-starting-voltage-dip": {
    "V": {
      "what": "The rated voltage between phases of the supply to the motor."
    },
    "Ssc": {
      "what": "The three-phase fault power available at the switchboard that feeds the motor, a measure of how stiff the supply is."
    },
    "xrs": {
      "what": "Ratio of reactance to resistance of the supply up to that switchboard."
    },
    "L": {
      "what": "Length of the cable from the switchboard to the motor starter."
    },
    "r": {
      "what": "Resistance of one phase conductor of the motor cable for each kilometre."
    },
    "x": {
      "what": "Reactance of one phase conductor of the motor cable for each kilometre."
    },
    "P": {
      "what": "The mechanical output the motor is rated to deliver continuously, from its nameplate."
    },
    "eff": {
      "what": "Share of the electrical input that the motor turns into shaft output at full load."
    },
    "pf": {
      "what": "Ratio of real to apparent power the motor draws at full load."
    },
    "k": {
      "what": "How many times its full-load current the motor draws when switched on at standstill at full voltage."
    },
    "pfst": {
      "what": "Ratio of real to apparent power while the rotor is stalled at the moment of starting; it is low because the motor is mostly inductive."
    },
    "lrt": {
      "what": "Torque the motor produces at standstill at full voltage, as a share of its full-load torque."
    },
    "load": {
      "what": "Torque the driven machine needs to break away from standstill, as a share of the motor’s full-load torque."
    },
    "method": {
      "what": "How the motor is connected for starting, which reduces the current drawn and the torque produced."
    },
    "tap": {
      "what": "Share of the line voltage the autotransformer applies to the motor during the start."
    },
    "limit": {
      "what": "The highest current the soft starter lets the motor draw during the start, as a multiple of full-load current."
    },
    "dipmax": {
      "what": "The largest fall in switchboard voltage during the start that the site or the network operator allows."
    },
    "vmin": {
      "what": "The lowest voltage at the starter that still lets the motor and its contactors start reliably."
    }
  },
  "transformer-loading-efficiency": {
    "S": {
      "what": "The rated apparent power of the transformer from its nameplate."
    },
    "P0": {
      "what": "Power lost in the core whenever the transformer is energised, whether or not it carries load."
    },
    "Pcu": {
      "what": "Power lost in the windings when the transformer carries its rated current, growing with the square of the load."
    },
    "uk": {
      "what": "The share of rated voltage that drives rated current through the shorted transformer, used here for regulation."
    },
    "price": {
      "what": "What each kilowatt-hour of lost energy costs, used to put a yearly price on the losses."
    },
    "t1": {
      "what": "Hours in each day during which load period 1 applies; all periods together cannot exceed 24."
    },
    "s1": {
      "what": "Average apparent power drawn through the transformer during load period 1."
    },
    "f1": {
      "what": "Ratio of real to apparent power of the load during load period 1."
    },
    "t2": {
      "what": "Hours in each day during which load period 2 applies; all periods together cannot exceed 24."
    },
    "s2": {
      "what": "Average apparent power drawn through the transformer during load period 2."
    },
    "f2": {
      "what": "Ratio of real to apparent power of the load during load period 2."
    },
    "t3": {
      "what": "Hours in each day during which load period 3 applies; all periods together cannot exceed 24."
    },
    "s3": {
      "what": "Average apparent power drawn through the transformer during load period 3."
    },
    "f3": {
      "what": "Ratio of real to apparent power of the load during load period 3."
    },
    "t4": {
      "what": "Hours in each day during which load period 4 applies; all periods together cannot exceed 24."
    },
    "s4": {
      "what": "Average apparent power drawn through the transformer during load period 4."
    },
    "f4": {
      "what": "Ratio of real to apparent power of the load during load period 4."
    }
  },
  "abc-xyz-classification": {
    "n": {
      "what": "How many of the eight item rows are part of this analysis, counted from item A. Rows beyond this number are ignored."
    },
    "a": {
      "what": "The running share of total annual value up to which items are class A; the item that crosses it is A."
    },
    "b": {
      "what": "The running share of total annual value up to which items are class A or B; the rest are class C."
    },
    "x": {
      "what": "Largest coefficient of variation of period demand for an item to count as steady (class X)."
    },
    "y": {
      "what": "Largest coefficient of variation for an item to count as moderately variable (class Y); above it, demand is erratic (Z)."
    },
    "uA": {
      "what": "Quantity of item A used or sold in a year."
    },
    "cA": {
      "what": "Cost of one unit of item A, used to weigh its usage by money."
    },
    "vA": {
      "what": "How much the period demand for item A varies: its standard deviation as a share of its average."
    },
    "uB": {
      "what": "Quantity of item B used or sold in a year."
    },
    "cB": {
      "what": "Cost of one unit of item B, used to weigh its usage by money."
    },
    "vB": {
      "what": "How much the period demand for item B varies: its standard deviation as a share of its average."
    },
    "uC": {
      "what": "Quantity of item C used or sold in a year."
    },
    "cC": {
      "what": "Cost of one unit of item C, used to weigh its usage by money."
    },
    "vC": {
      "what": "How much the period demand for item C varies: its standard deviation as a share of its average."
    },
    "uD": {
      "what": "Quantity of item D used or sold in a year."
    },
    "cD": {
      "what": "Cost of one unit of item D, used to weigh its usage by money."
    },
    "vD": {
      "what": "How much the period demand for item D varies: its standard deviation as a share of its average."
    },
    "uE": {
      "what": "Quantity of item E used or sold in a year."
    },
    "cE": {
      "what": "Cost of one unit of item E, used to weigh its usage by money."
    },
    "vE": {
      "what": "How much the period demand for item E varies: its standard deviation as a share of its average."
    },
    "uF": {
      "what": "Quantity of item F used or sold in a year."
    },
    "cF": {
      "what": "Cost of one unit of item F, used to weigh its usage by money."
    },
    "vF": {
      "what": "How much the period demand for item F varies: its standard deviation as a share of its average."
    },
    "uG": {
      "what": "Quantity of item G used or sold in a year."
    },
    "cG": {
      "what": "Cost of one unit of item G, used to weigh its usage by money."
    },
    "vG": {
      "what": "How much the period demand for item G varies: its standard deviation as a share of its average."
    },
    "uH": {
      "what": "Quantity of item H used or sold in a year."
    },
    "cH": {
      "what": "Cost of one unit of item H, used to weigh its usage by money."
    },
    "vH": {
      "what": "How much the period demand for item H varies: its standard deviation as a share of its average."
    }
  },
  "earned-schedule-forecast": {
    "n": {
      "what": "Number of reporting periods in the baseline schedule, from the start to planned completion."
    },
    "at": {
      "what": "Number of reporting periods that have passed from the start to the status date."
    },
    "ev": {
      "what": "Budgeted cost of the work actually completed by the status date."
    },
    "ac": {
      "what": "Money actually spent on the work completed by the status date."
    },
    "pv1": {
      "what": "Budgeted cost of the work scheduled to be complete by the end of period 1, as a running total."
    },
    "pv2": {
      "what": "Budgeted cost of the work scheduled to be complete by the end of period 2, as a running total."
    },
    "pv3": {
      "what": "Budgeted cost of the work scheduled to be complete by the end of period 3, as a running total."
    },
    "pv4": {
      "what": "Budgeted cost of the work scheduled to be complete by the end of period 4, as a running total."
    },
    "pv5": {
      "what": "Budgeted cost of the work scheduled to be complete by the end of period 5, as a running total."
    },
    "pv6": {
      "what": "Budgeted cost of the work scheduled to be complete by the end of period 6, as a running total."
    },
    "pv7": {
      "what": "Budgeted cost of the work scheduled to be complete by the end of period 7, as a running total."
    },
    "pv8": {
      "what": "Budgeted cost of the work scheduled to be complete by the end of period 8, as a running total."
    },
    "pv9": {
      "what": "Budgeted cost of the work scheduled to be complete by the end of period 9, as a running total."
    },
    "pv10": {
      "what": "Budgeted cost of the work scheduled to be complete by the end of period 10, as a running total."
    },
    "pv11": {
      "what": "Budgeted cost of the work scheduled to be complete by the end of period 11, as a running total."
    },
    "pv12": {
      "what": "Budgeted cost of the work scheduled to be complete by the end of period 12, as a running total."
    }
  },
  "running-pace-heart-rate": {
    "d1": {
      "what": "Length of a race or time trial you ran recently at your best effort."
    },
    "t1": {
      "what": "Time you took for that recent race, in minutes with decimals for seconds."
    },
    "d2": {
      "what": "Length of the race whose time you want to predict."
    },
    "b": {
      "what": "Power in the Riegel formula that sets how much pace slows as distance grows; higher means more slowing."
    },
    "age": {
      "what": "Your age in whole years, used by the 180 formula and to estimate maximum heart rate."
    },
    "rest": {
      "what": "Your heart rate when fully at rest, measured on waking."
    },
    "hrmax": {
      "what": "The highest heart rate you can reach in an all-out effort; zero uses an age estimate instead."
    },
    "adj": {
      "what": "A correction to the 180 formula for your recent health and how consistently you have trained."
    },
    "cad": {
      "what": "Number of steps you take each minute while running at the target pace."
    }
  }
});
