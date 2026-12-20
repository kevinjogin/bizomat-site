// KEVOS® batch 109
window.WORKOS_INPUTS = Object.assign(window.WORKOS_INPUTS || {}, {
  "gauge-rr-study": {
      "k": {
        "what": "How many people took part in the study, each measuring every part."
      },
      "r": {
        "what": "How many times each operator measured each part, without seeing earlier readings."
      },
      "n": {
        "what": "How many different parts were measured; they should span the normal process spread."
      },
      "tol": {
        "what": "The width of the specification band the gauge is used to check; enter 0 to judge the gauge against process variation only."
      },
      "rbA": {
        "what": "For operator A: the largest minus the smallest of the repeated readings on each part, averaged over all the parts."
      },
      "xbA": {
        "what": "For operator A: the mean of all that operator’s readings on all parts and trials."
      },
      "rbB": {
        "what": "For operator B: the largest minus the smallest of the repeated readings on each part, averaged over all the parts."
      },
      "xbB": {
        "what": "For operator B: the mean of all that operator’s readings on all parts and trials."
      },
      "rbC": {
        "what": "For operator C: the largest minus the smallest of the repeated readings on each part, averaged over all the parts."
      },
      "xbC": {
        "what": "For operator C: the mean of all that operator’s readings on all parts and trials."
      },
      "rp": {
        "what": "How far apart the parts really are: the largest part average minus the smallest, each averaged over every operator and trial."
      }
    },
    "customer-lifetime-value": {
      "aov": {
        "what": "The average amount a customer spends in one order, before GST."
      },
      "freq": {
        "what": "How many orders an active customer places in a year on average."
      },
      "gm": {
        "what": "The share of each sale left after the direct cost of the goods or service sold."
      },
      "ret": {
        "what": "The share of this year’s customers who are still buying next year; 100 minus the yearly churn rate."
      },
      "disc": {
        "what": "The yearly return money must earn, used to convert future margin into today’s dollars."
      },
      "years": {
        "what": "How many years of the relationship to count; later years are left out."
      },
      "cac": {
        "what": "The average marketing and sales cost of winning one new customer."
      },
      "target": {
        "what": "The lifetime value you want each customer to return for every dollar spent winning them."
      }
    },
    "ups-battery-runtime": {
      "p": {
        "what": "The real power the UPS supplies to the protected equipment during the outage."
      },
      "eff": {
        "what": "The share of battery power that reaches the load after the inverter’s losses."
      },
      "v": {
        "what": "The nominal voltage of one battery string as connected to the UPS."
      },
      "strings": {
        "what": "How many identical battery strings share the load in parallel."
      },
      "treq": {
        "what": "The minimum time the battery must carry the load after mains power fails."
      },
      "c": {
        "what": "The ampere-hours one string delivers when discharged over its rated time."
      },
      "h": {
        "what": "The discharge time at which the battery maker states the rated capacity."
      },
      "k": {
        "what": "How strongly the available capacity falls as the discharge current rises; 1 means no fall."
      },
      "dod": {
        "what": "The share of the rated capacity that can be used before the UPS cuts off at its lowest battery voltage."
      },
      "age": {
        "what": "The capacity left at the end of the battery’s planned life, as a share of new capacity."
      },
      "temp": {
        "what": "The capacity at the coldest expected battery temperature as a share of capacity at the rating temperature."
      }
    },
    "off-grid-solar-sizing": {
      "e": {
        "what": "The energy all the AC appliances use in a typical day of the design month."
      },
      "inv": {
        "what": "The share of battery energy that reaches the AC appliances after the inverter’s losses."
      },
      "beff": {
        "what": "The share of energy put into the battery that can be taken out again."
      },
      "psh": {
        "what": "The daily solar energy on the panels in the design month, expressed as hours of full 1 kW/m² sunshine."
      },
      "der": {
        "what": "The share of the panels’ rated output that reaches the battery after heat, dirt, wiring and controller losses."
      },
      "wp": {
        "what": "The rated output of one solar panel at standard test conditions."
      },
      "vsys": {
        "what": "The nominal voltage of the battery bank that the charge controller and inverter connect to."
      },
      "days": {
        "what": "How many days of normal use the battery must supply with no solar input."
      },
      "dod": {
        "what": "The largest share of the battery’s capacity that may be used before recharging."
      },
      "vu": {
        "what": "The nominal voltage of one battery block or module wired into the bank."
      },
      "ahu": {
        "what": "The ampere-hours one battery block or module stores."
      }
    },
    "price-elasticity-profit": {
      "p0": {
        "what": "The average price customers pay for one unit now, before GST."
      },
      "q0": {
        "what": "How many units sell in a typical period at today’s price."
      },
      "c": {
        "what": "The cost that is added for each extra unit made and sold."
      },
      "f": {
        "what": "Costs that stay the same for the period whatever the volume sold."
      },
      "e": {
        "what": "The percentage change in volume for a 1 % change in price, as a negative number."
      },
      "dp": {
        "what": "How much to raise (positive) or cut (negative) the price, relative to today."
      },
      "model": {
        "what": "How volume is assumed to respond as the price moves further from today’s price."
      }
    },
    "critical-chain-buffers": {
      "n": {
        "what": "How many of the eight task rows lie on the critical chain, counted from task A; later rows are ignored."
      },
      "method": {
        "what": "The rule that turns the safety taken out of the tasks into one shared project buffer."
      },
      "deadline": {
        "what": "The finish date promised to the client or sponsor, counted in working days from the start."
      },
      "sA": {
        "what": "A duration for task A that includes the usual allowance for things going wrong."
      },
      "aA": {
        "what": "A focused duration for task A with the personal safety taken out, met about half the time."
      },
      "sB": {
        "what": "A duration for task B that includes the usual allowance for things going wrong."
      },
      "aB": {
        "what": "A focused duration for task B with the personal safety taken out, met about half the time."
      },
      "sC": {
        "what": "A duration for task C that includes the usual allowance for things going wrong."
      },
      "aC": {
        "what": "A focused duration for task C with the personal safety taken out, met about half the time."
      },
      "sD": {
        "what": "A duration for task D that includes the usual allowance for things going wrong."
      },
      "aD": {
        "what": "A focused duration for task D with the personal safety taken out, met about half the time."
      },
      "sE": {
        "what": "A duration for task E that includes the usual allowance for things going wrong."
      },
      "aE": {
        "what": "A focused duration for task E with the personal safety taken out, met about half the time."
      },
      "sF": {
        "what": "A duration for task F that includes the usual allowance for things going wrong."
      },
      "aF": {
        "what": "A focused duration for task F with the personal safety taken out, met about half the time."
      },
      "sG": {
        "what": "A duration for task G that includes the usual allowance for things going wrong."
      },
      "aG": {
        "what": "A focused duration for task G with the personal safety taken out, met about half the time."
      },
      "sH": {
        "what": "A duration for task H that includes the usual allowance for things going wrong."
      },
      "aH": {
        "what": "A focused duration for task H with the personal safety taken out, met about half the time."
      },
      "prog": {
        "what": "How much of the critical chain’s work is finished, as a share of its aggressive duration."
      },
      "used": {
        "what": "How many days of the project buffer delays on the chain have used up so far."
      }
    },
    "system-availability-redundancy": {
      "n": {
        "what": "How many of the four subsystem rows the system needs in series, counted from subsystem A."
      },
      "target": {
        "what": "The share of the operating year the system must be able to run."
      },
      "hours": {
        "what": "The hours in a year the system is meant to be available, used to turn availability into downtime."
      },
      "fA": {
        "what": "The average running time between failures of one unit in subsystem A."
      },
      "rA": {
        "what": "The average time one unit in subsystem A is out of action after a failure, from failure to return to service."
      },
      "uA": {
        "what": "How many identical units are fitted in subsystem A, including standby units."
      },
      "kA": {
        "what": "How many of subsystem A’s units must be working for it to do its job."
      },
      "fB": {
        "what": "The average running time between failures of one unit in subsystem B."
      },
      "rB": {
        "what": "The average time one unit in subsystem B is out of action after a failure, from failure to return to service."
      },
      "uB": {
        "what": "How many identical units are fitted in subsystem B, including standby units."
      },
      "kB": {
        "what": "How many of subsystem B’s units must be working for it to do its job."
      },
      "fC": {
        "what": "The average running time between failures of one unit in subsystem C."
      },
      "rC": {
        "what": "The average time one unit in subsystem C is out of action after a failure, from failure to return to service."
      },
      "uC": {
        "what": "How many identical units are fitted in subsystem C, including standby units."
      },
      "kC": {
        "what": "How many of subsystem C’s units must be working for it to do its job."
      },
      "fD": {
        "what": "The average running time between failures of one unit in subsystem D."
      },
      "rD": {
        "what": "The average time one unit in subsystem D is out of action after a failure, from failure to return to service."
      },
      "uD": {
        "what": "How many identical units are fitted in subsystem D, including standby units."
      },
      "kD": {
        "what": "How many of subsystem D’s units must be working for it to do its job."
      }
    },
    "strength-training-load": {
      "w": {
        "what": "The weight used in a recent hard set of the exercise."
      },
      "reps": {
        "what": "How many full repetitions you completed in that set with good form."
      },
      "rir": {
        "what": "How many more good repetitions you could have done when you stopped the set."
      },
      "formula": {
        "what": "Which published relation turns a set into an estimated one-repetition maximum."
      },
      "tr": {
        "what": "How many repetitions each planned set should have."
      },
      "trir": {
        "what": "How many repetitions to leave in hand at the end of each planned set."
      },
      "sets": {
        "what": "How many hard working sets of this muscle group you do in one session, not counting warm-ups."
      },
      "sess": {
        "what": "How many times a week you train this muscle group."
      },
      "inc": {
        "what": "The smallest jump in weight your equipment allows, used to round the loads."
      },
      "prog": {
        "what": "How much to add to the load once every set reaches the target repetitions."
      }
    }
});
