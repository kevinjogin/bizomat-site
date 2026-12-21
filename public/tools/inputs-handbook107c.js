// KEVOS® batch 107, third set
window.WORKOS_INPUTS = Object.assign(window.WORKOS_INPUTS || {}, {
  "running-power-model": {
    "m": {
      "what": "The total mass being carried forward: body, clothing, shoes and anything carried. Power on the flat and on hills rises in proportion to it."
    },
    "v": {
      "what": "The speed along the ground; 12 km/h is a pace of 5:00 per kilometre."
    },
    "grade": {
      "what": "The slope of the road as rise over run in per cent; uphill positive, downhill negative."
    },
    "wind": {
      "what": "The wind speed along your direction of running: positive into your face, negative from behind."
    },
    "ecor": {
      "what": "The mechanical energy needed to move one kilogram one kilometre on level ground at steady speed, which reflects running economy and the power meter's scale."
    },
    "cda": {
      "what": "The product of the drag coefficient and the frontal area of the runner, which sets how hard the air pushes back."
    },
    "T": {
      "what": "The air temperature, which with pressure sets the air density; cold air is denser and costs a little more power."
    },
    "p": {
      "what": "The atmospheric pressure at the course, which falls with altitude and lowers the air density."
    },
    "dist": {
      "what": "The length of the run, used only for the finishing time and the total mechanical work."
    }
  },
  "critical-power-two-tests": {
    "mode": {
      "what": "Whether the two tests are described by average power in watts or by the distance covered in metres; the second gives critical speed instead of critical power."
    },
    "x1": {
      "what": "The average power over the whole of the first test, or the distance it covered, depending on the mode chosen."
    },
    "t1": {
      "what": "How long the first maximal test lasted, in minutes; decimals are allowed, so 3.5 is three and a half minutes."
    },
    "x2": {
      "what": "The average power over the whole of the second test, or the distance it covered; it should be a clearly longer effort than the first."
    },
    "t2": {
      "what": "How long the second maximal test lasted, in minutes; ideally at least twice the first."
    },
    "m": {
      "what": "Body mass used to express critical power per kilogram; not used in the distance mode."
    },
    "tq": {
      "what": "A duration for which you want the sustainable power or speed, such as the expected time of a race."
    }
  },
  "interval-power-targets": {
    "CP": {
      "what": "The highest power you can sustain for a long time without steadily accumulating fatigue, from tests or races."
    },
    "Wp": {
      "what": "The fixed amount of work you can do above critical power before you must slow down, in kilojoules."
    },
    "n": {
      "what": "How many hard efforts the session contains."
    },
    "tw": {
      "what": "The length of each hard effort in seconds."
    },
    "tr": {
      "what": "The rest between hard efforts, in seconds; zero means continuous efforts."
    },
    "Pr": {
      "what": "The average power you produce while recovering between efforts: walking, jogging or standing."
    },
    "reserve": {
      "what": "The share of W′ you want left after the last effort, so the session ends hard but controlled."
    }
  }
});
