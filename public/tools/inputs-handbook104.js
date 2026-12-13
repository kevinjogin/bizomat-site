// BIZOMAT workshop inspection tools
window.WORKOS_INPUTS = Object.assign(window.WORKOS_INPUTS || {}, {
  "bore-diameter-measurement": {
    "master": {
      "what": "Certified diameter at the reference condition used to set the comparator. Use the assigned value on the ring record.",
      "fig": "diameter"
    },
    "zero": {
      "what": "Signed indication observed on the setting ring immediately before the bore comparison.",
      "fig": "length"
    },
    "work": {
      "what": "Signed indication at the selected depth and direction with the setting unchanged.",
      "fig": "length"
    },
    "sense": {
      "what": "Direction established by comparing two known sizes with the same contact arrangement.",
      "fig": "choice"
    },
    "low": {
      "what": "Smallest permitted local diameter from the applicable inspection plan.",
      "fig": "diameter"
    },
    "high": {
      "what": "Largest permitted local diameter at the same reference condition.",
      "fig": "diameter"
    }
  },
  "bore-ovality-check": {
    "d0": {
      "what": "Two-point size measured across the bore on the 0 degree line at the marked depth.",
      "fig": "diameter"
    },
    "d1": {
      "what": "Two-point size measured across the bore on the 45 degree line at the marked depth.",
      "fig": "diameter"
    },
    "d2": {
      "what": "Two-point size measured across the bore on the 90 degree line at the marked depth.",
      "fig": "diameter"
    },
    "d3": {
      "what": "Two-point size measured across the bore on the 135 degree line at the marked depth.",
      "fig": "diameter"
    },
    "limit": {
      "what": "Permitted difference between the largest and smallest sampled diameters for this section.",
      "fig": "length"
    }
  },
  "bore-profile-analysis": {
    "entry": {
      "what": "Diameter just inside the first usable land beyond the entrance relief.",
      "fig": "diameter"
    },
    "mid": {
      "what": "Diameter halfway between the end stations along the same marked direction.",
      "fig": "diameter"
    },
    "exit": {
      "what": "Diameter on the last full land in the same angular direction as the entry reading.",
      "fig": "diameter"
    },
    "span": {
      "what": "Axial distance between the two actual end readings, excluding both edge allowances.",
      "fig": "length"
    },
    "limit": {
      "what": "Allowed range of sampled diameters along this direction from the inspection plan.",
      "fig": "length"
    }
  },
  "shaft-runout": {
    "a0": {
      "what": "Signed indication at the 0 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "a1": {
      "what": "Signed indication at the 45 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "a2": {
      "what": "Signed indication at the 90 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "a3": {
      "what": "Signed indication at the 135 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "a4": {
      "what": "Signed indication at the 180 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "a5": {
      "what": "Signed indication at the 225 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "a6": {
      "what": "Signed indication at the 270 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "a7": {
      "what": "Signed indication at the 315 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "limit": {
      "what": "Upper limit assigned to the indicated travel on this particular track.",
      "fig": "length"
    }
  },
  "dial-indicator-repeatability": {
    "a0": {
      "what": "Signed indication at the 0 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "a1": {
      "what": "Signed indication at the 45 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "a2": {
      "what": "Signed indication at the 90 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "a3": {
      "what": "Signed indication at the 135 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "a4": {
      "what": "Signed indication at the 180 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "a5": {
      "what": "Signed indication at the 225 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "a6": {
      "what": "Signed indication at the 270 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "a7": {
      "what": "Signed indication at the 315 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "b0": {
      "what": "Signed indication at the 0 degree index on the repeat sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "b1": {
      "what": "Signed indication at the 45 degree index on the repeat sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "b2": {
      "what": "Signed indication at the 90 degree index on the repeat sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "b3": {
      "what": "Signed indication at the 135 degree index on the repeat sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "b4": {
      "what": "Signed indication at the 180 degree index on the repeat sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "b5": {
      "what": "Signed indication at the 225 degree index on the repeat sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "b6": {
      "what": "Signed indication at the 270 degree index on the repeat sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "b7": {
      "what": "Signed indication at the 315 degree index on the repeat sweep, measured from the common angular origin and instrument zero.",
      "fig": "length"
    },
    "limit": {
      "what": "Largest absolute change allowed at any matching angular position between the two sweeps.",
      "fig": "length"
    }
  },
  "v-block-lobing": {
    "lobes": {
      "what": "Number of equal, evenly spaced lobes established by independent profile evidence.",
      "fig": "choice"
    },
    "travel": {
      "what": "Maximum indication less minimum indication over the entire observed revolution on the matched support.",
      "fig": "length"
    },
    "matched": {
      "what": "Whether the actual included angle matches the calculated ideal angle and the indicator lies on the bisector.",
      "fig": "choice"
    },
    "limit": {
      "what": "Largest peak to valley radial variation allowed for this idealised comparison.",
      "fig": "length"
    }
  }
});
