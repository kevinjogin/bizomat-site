// KEVOS® batch 108
window.WORKOS_INPUTS = Object.assign(window.WORKOS_INPUTS || {}, {
  "track-lane-stagger": {
    "ev": {
      "what": "The race whose start lines you are setting. It fixes how many bends are run in lanes and whether athletes cut in after the break line."
    },
    "lanes": {
      "what": "The number of lanes for which staggers and lap lengths are listed, counted from the inside lane."
    },
    "R": {
      "what": "Radius of the semicircular bends measured to the inside edge of the track, including any raised kerb."
    },
    "S": {
      "what": "Length of one straight between the ends of the two bends; both straights are taken as equal."
    },
    "w": {
      "what": "Width of every lane, including the 50 mm line on its outer side, measured square to the direction of running."
    },
    "d1": {
      "what": "How far outside the inner edge of lane 1 the distance is measured, the path an athlete is assumed to run."
    },
    "dn": {
      "what": "How far outside the inner lane line the distance is measured in every lane except lane 1."
    }
  },
  "running-track-surface-quantities": {
    "lanes": {
      "what": "The number of running lanes around the oval whose surface and lines are counted."
    },
    "w": {
      "what": "Width of one running lane, including the line on its outer side, used to find the total width of the lanes."
    },
    "R": {
      "what": "Radius of the bends at the inside edge of the running surface."
    },
    "S": {
      "what": "Length of one of the two equal straights of the oval."
    },
    "extra": {
      "what": "Surfaced area outside the oval lanes that is laid in the same contract, such as straight run-outs and runways."
    },
    "lw": {
      "what": "Painted width of one lane line; used to work out the area of line paint."
    },
    "t": {
      "what": "Finished depth of the synthetic surfacing layer laid on the base."
    },
    "rate": {
      "what": "Price for supplying and laying one square metre of the surfacing system."
    },
    "mrate": {
      "what": "Price for marking one linear metre of lane line."
    },
    "cont": {
      "what": "Allowance added to the budget for quantities and prices not yet known."
    }
  },
  "throw-release-range": {
    "v": {
      "what": "Speed of the implement at the moment it leaves the hand, along its direction of travel."
    },
    "th": {
      "what": "Angle between the implement's direction of travel at release and the horizontal; negative points downward."
    },
    "h": {
      "what": "Height of the implement above the ground of the circle at the moment of release."
    },
    "hl": {
      "what": "Height of the landing point relative to the ground of the circle; negative if the sector is lower."
    },
    "g": {
      "what": "Acceleration due to gravity at the site, which pulls the implement down throughout its flight."
    }
  },
  "jump-energy-height": {
    "ev": {
      "what": "Whether to analyse a pole vault, using run-up speed, or a high jump, using vertical take-off velocity."
    },
    "v": {
      "what": "Running speed of the vaulter along the runway as the pole is planted and the feet leave the ground."
    },
    "eta": {
      "what": "Fraction of the run-up's kinetic energy that ends up as gain in height of the centre of mass in the vault."
    },
    "push": {
      "what": "Extra height the vaulter adds with the arms at the top of the pole, beyond what the run-up energy gives."
    },
    "vz": {
      "what": "Upward speed of the jumper's centre of mass at the instant the take-off foot leaves the ground."
    },
    "h0": {
      "what": "Height of the athlete's centre of mass above the ground at the instant of take-off."
    },
    "margin": {
      "what": "How far the centre of mass passes above the bar at its highest point; negative if it passes below."
    },
    "bar": {
      "what": "Bar height for which the margin and the take-off speed needed are worked out."
    }
  },
  "sprint-wind-drag": {
    "v": {
      "what": "Speed of the athlete along the track, used for the air speed and for the power spent against drag."
    },
    "w": {
      "what": "Wind speed along the straight as measured by the gauge: positive when blowing from behind the athlete."
    },
    "cda": {
      "what": "Product of the athlete's drag coefficient and frontal area, which scales the air resistance."
    },
    "H": {
      "what": "Height of the venue above sea level, which thins the air and lowers the drag."
    },
    "rho0": {
      "what": "Mass of a cubic metre of air at sea level for the day's temperature and humidity."
    },
    "lim": {
      "what": "Largest tail wind at which a performance can still count for records under the rules you apply."
    }
  },
  "combined-events-points": {
    "ev": {
      "what": "Which combined event to score: the ten-event decathlon or the seven-event heptathlon. The other group of results is ignored."
    },
    "dtarget": {
      "what": "Decathlon points total you are aiming for, such as a qualifying standard; the gap to it is reported."
    },
    "htarget": {
      "what": "Heptathlon points total you are aiming for, such as a qualifying standard; the gap to it is reported."
    },
    "d100": {
      "what": "Fully automatic 100 m time in the decathlon, in seconds (convert minutes: 4:30.00 is 270)."
    },
    "dlj": {
      "what": "Best valid long jump mark in the decathlon, in metres as measured by the officials."
    },
    "dsp": {
      "what": "Best valid shot put mark in the decathlon, in metres as measured by the officials."
    },
    "dhj": {
      "what": "Best valid high jump mark in the decathlon, in metres as measured by the officials."
    },
    "d400": {
      "what": "Fully automatic 400 m time in the decathlon, in seconds (convert minutes: 4:30.00 is 270)."
    },
    "d110": {
      "what": "Fully automatic 110 m hurdles time in the decathlon, in seconds (convert minutes: 4:30.00 is 270)."
    },
    "ddt": {
      "what": "Best valid discus mark in the decathlon, in metres as measured by the officials."
    },
    "dpv": {
      "what": "Best valid pole vault mark in the decathlon, in metres as measured by the officials."
    },
    "djt": {
      "what": "Best valid javelin mark in the decathlon, in metres as measured by the officials."
    },
    "d1500": {
      "what": "Fully automatic 1500 m time in the decathlon, in seconds (convert minutes: 4:30.00 is 270)."
    },
    "h100h": {
      "what": "Fully automatic 100 m hurdles time in the heptathlon, in seconds (convert minutes: 4:30.00 is 270)."
    },
    "hhj": {
      "what": "Best valid high jump mark in the heptathlon, in metres as measured by the officials."
    },
    "hsp": {
      "what": "Best valid shot put mark in the heptathlon, in metres as measured by the officials."
    },
    "h200": {
      "what": "Fully automatic 200 m time in the heptathlon, in seconds (convert minutes: 4:30.00 is 270)."
    },
    "hlj": {
      "what": "Best valid long jump mark in the heptathlon, in metres as measured by the officials."
    },
    "hjt": {
      "what": "Best valid javelin mark in the heptathlon, in metres as measured by the officials."
    },
    "h800": {
      "what": "Fully automatic 800 m time in the heptathlon, in seconds (convert minutes: 4:30.00 is 270)."
    }
  },
  "heats-and-lanes-allocation": {
    "N": {
      "what": "Number of athletes who will start in this round of the event."
    },
    "L": {
      "what": "Number of lanes that can be used in each heat, the most athletes one heat can hold."
    },
    "A": {
      "what": "How many athletes go through to the next round in total, by place and by time together."
    },
    "race": {
      "what": "Minutes one heat occupies the track, from the call to the start until the finish is clear."
    },
    "turn": {
      "what": "Minutes between the end of one heat and the start of the next, for setting blocks and calling athletes."
    }
  },
  "race-pace-splits": {
    "D": {
      "what": "Length of the race being planned, from start line to finish line."
    },
    "T": {
      "what": "Finishing time the athlete is aiming for, entered in seconds."
    },
    "lap": {
      "what": "Distance between the points where splits are read, normally one lap of the track."
    },
    "neg": {
      "what": "How much faster, in per cent of speed, the second half is run than the first; negative for a fading second half."
    },
    "D2": {
      "what": "A second race distance for which a time is predicted from the target time."
    },
    "k": {
      "what": "Exponent of the power law linking time and distance: higher values mean speed falls faster with distance."
    }
  }
});
