// KEVOS® CAD geometry
window.WORKOS_INPUTS = Object.assign(window.WORKOS_INPUTS || {}, {
  "parabola-station": {
    "span": {
      "what": "Horizontal distance between the two equal-height endpoints on the profile drawing.",
      "fig": "length"
    },
    "rise": {
      "what": "Vertical distance from the endpoint baseline to the crown at midspan.",
      "fig": "height"
    },
    "x": {
      "what": "Horizontal distance from the left endpoint to the selected station, including either endpoint.",
      "fig": "length"
    }
  },
  "parabola-tangent": {
    "span": {
      "what": "Horizontal distance between the two equal-height endpoints on the profile drawing.",
      "fig": "length"
    },
    "rise": {
      "what": "Vertical distance from the endpoint baseline to the crown at midspan.",
      "fig": "height"
    },
    "x": {
      "what": "Horizontal distance from the left endpoint to the selected station, including either endpoint.",
      "fig": "length"
    }
  },
  "parabola-chord-gap": {
    "span": {
      "what": "Horizontal distance between the two equal-height endpoints on the profile drawing.",
      "fig": "length"
    },
    "rise": {
      "what": "Vertical distance from the endpoint baseline to the crown at midspan.",
      "fig": "height"
    },
    "segments": {
      "what": "Number of equal horizontal intervals in the full export. Count spaces between points.",
      "fig": "count"
    },
    "limit": {
      "what": "Maximum allowed vertical separation between the ideal profile and each straight segment.",
      "fig": "tolerance"
    }
  },
  "helix-development": {
    "diameter": {
      "what": "Diameter through the centreline of the traced path, measured perpendicular to the cylinder axis.",
      "fig": "diameter"
    },
    "lead": {
      "what": "Positive axial travel along one continuous trace in a full revolution. For multiple starts follow the same trace.",
      "fig": "pitch"
    },
    "sweep": {
      "what": "Accumulated positive rotation from the start, including all completed revolutions. Enter 450 for one and a quarter turns.",
      "fig": "angle"
    }
  },
  "helix-station-xyz": {
    "diameter": {
      "what": "Diameter through the centreline of the traced path, measured perpendicular to the cylinder axis.",
      "fig": "diameter"
    },
    "lead": {
      "what": "Positive axial travel along one continuous trace in a full revolution. For multiple starts follow the same trace.",
      "fig": "pitch"
    },
    "sweep": {
      "what": "Accumulated positive rotation from the start, including all completed revolutions. Enter 450 for one and a quarter turns.",
      "fig": "angle"
    },
    "phase": {
      "what": "Starting angle in the XY plane from positive X towards positive Y, viewed from positive Z.",
      "fig": "angle"
    }
  },
  "helix-chord-length": {
    "diameter": {
      "what": "Diameter through the centreline of the traced path, measured perpendicular to the cylinder axis.",
      "fig": "diameter"
    },
    "lead": {
      "what": "Positive axial travel along one continuous trace in a full revolution. For multiple starts follow the same trace.",
      "fig": "pitch"
    },
    "segments": {
      "what": "Equal angular steps around one full revolution, excluding the duplicated start point.",
      "fig": "count"
    },
    "turns": {
      "what": "Complete turns in the section being compared, counted along the same continuous line.",
      "fig": "count"
    }
  }
});
