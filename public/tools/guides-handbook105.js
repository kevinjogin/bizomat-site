// KEVOS® CAD geometry
window.WORKOS_GUIDES = Object.assign(window.WORKOS_GUIDES || {}, {
  "parabola-station": {
    "purpose": "Calculate the height above the baseline and the drop from the crown at a horizontal station.",
    "uses": [
      "Where does a vertical station meet a parabolic arch?",
      "Compare the mirror station with the opposite drawing ordinate."
    ],
    "users": [
      "CAD designers",
      "Drafting students",
      "Manufacturing engineers"
    ],
    "inputs": {
      "span": "Horizontal distance between the two equal-height endpoints on the profile drawing.",
      "rise": "Vertical distance from the endpoint baseline to the crown at midspan.",
      "x": "Horizontal distance from the left endpoint to the selected station, including either endpoint."
    },
    "outputs": [
      "Height above baseline",
      "Drop from crown",
      "Mirror station"
    ],
    "method": [
      "Divide the station by the full span to get the fraction u. Multiply 4 times the rise by u and by (1 − u).",
      "Check all lengths against one drawing in millimetres. Keep full precision until the final comparison.",
      "Example. On an 800 mm span with 80 mm rise, station 200 gives 60 mm of height and 20 mm of drop."
    ],
    "interpret": [
      "Compare the mirror station with the opposite drawing ordinate."
    ],
    "limitations": [
      "Only for a symmetric parabola with level endpoints.",
      "These examples describe ideal geometry. Confirm the drawing revision and reference frame before use."
    ],
    "refs": [
      "Oberg et al., Machinery’s Handbook, 29th edition, Industrial Press, 2012, p. 54, Parabola.",
      "KEVOS® original CAD exercises and derived comparisons."
    ]
  },
  "parabola-tangent": {
    "purpose": "Calculate the signed local slope and angle from the positive horizontal for a CAD tangent check.",
    "uses": [
      "Which way does the profile slope at a station?",
      "Positive means uphill when moving to the right. The tangent touches the curve locally."
    ],
    "users": [
      "CAD designers",
      "Drafting students",
      "Manufacturing engineers"
    ],
    "inputs": {
      "span": "Horizontal distance between the two equal-height endpoints on the profile drawing.",
      "rise": "Vertical distance from the endpoint baseline to the crown at midspan.",
      "x": "Horizontal distance from the left endpoint to the selected station, including either endpoint."
    },
    "outputs": [
      "Tangent angle",
      "Slope",
      "Tangent rise per 100 mm"
    ],
    "method": [
      "Multiply four times rise over span by (1 − 2x/span). Take the inverse tangent in degrees.",
      "Check all lengths against one drawing in millimetres. Keep full precision until the final comparison.",
      "Example. At 200 mm on the 800 by 80 mm profile the slope is 0.2 and the angle is 11.3099°."
    ],
    "interpret": [
      "Positive means uphill when moving to the right. The tangent touches the curve locally."
    ],
    "limitations": [
      "A straight line between adjacent stations gives an average slope over that interval.",
      "These examples describe ideal geometry. Confirm the drawing revision and reference frame before use."
    ],
    "refs": [
      "Oberg et al., Machinery’s Handbook, 29th edition, Industrial Press, 2012, p. 54, Parabola.",
      "KEVOS® original CAD exercises and derived comparisons."
    ]
  },
  "parabola-chord-gap": {
    "purpose": "Size a straight-segment export and compare its worst vertical gap with a candidate segment count.",
    "uses": [
      "How many equal intervals keep the vertical gap within the drawing budget?",
      "Double the count to quarter the vertical gap."
    ],
    "users": [
      "CAD designers",
      "Drafting students",
      "Manufacturing engineers"
    ],
    "inputs": {
      "span": "Horizontal distance between the two equal-height endpoints on the profile drawing.",
      "rise": "Vertical distance from the endpoint baseline to the crown at midspan.",
      "segments": "Number of equal horizontal intervals in the full export. Count spaces between points.",
      "limit": "Maximum allowed vertical separation between the ideal profile and each straight segment."
    },
    "outputs": [
      "Maximum vertical gap",
      "Minimum intervals",
      "Minimum vertices"
    ],
    "method": [
      "Divide rise by the square of the interval count. Round the square root of rise divided by budget upwards for the minimum count.",
      "Check all lengths against one drawing in millimetres. Keep full precision until the final comparison.",
      "Example. With 80 mm rise and 10 intervals the gap is 0.8 mm. A 0.25 mm budget requires 18 intervals."
    ],
    "interpret": [
      "Double the count to quarter the vertical gap."
    ],
    "limitations": [
      "Equal horizontal increments and exact vertices only. This does not evaluate surface normal deviation.",
      "These examples describe ideal geometry. Confirm the drawing revision and reference frame before use."
    ],
    "refs": [
      "Oberg et al., Machinery’s Handbook, 29th edition, Industrial Press, 2012, p. 54, Parabola.",
      "KEVOS® original CAD exercises and derived comparisons."
    ]
  },
  "helix-development": {
    "purpose": "Calculate developed distance, axial travel and both angle conventions for a constant-lead cylindrical helix.",
    "uses": [
      "How long is the trace on an unrolled cylinder?",
      "Check which of the two complementary angles the drawing labels."
    ],
    "users": [
      "CAD designers",
      "Drafting students",
      "Manufacturing engineers"
    ],
    "inputs": {
      "diameter": "Diameter through the centreline of the traced path, measured perpendicular to the cylinder axis.",
      "lead": "Positive axial travel along one continuous trace in a full revolution. For multiple starts follow the same trace.",
      "sweep": "Accumulated positive rotation from the start, including all completed revolutions. Enter 450 for one and a quarter turns."
    },
    "outputs": [
      "Developed length",
      "Axial travel",
      "Angle from end plane",
      "Angle from axis"
    ],
    "method": [
      "Form a right triangle with the circumference and the lead. Multiply its diagonal by total degrees divided by 360.",
      "Check all lengths against one drawing in millimetres. Keep full precision until the final comparison.",
      "Example. A 100 mm diameter with 60 mm lead advances 75 mm and traces about 399.80 mm over 450°."
    ],
    "interpret": [
      "Check which of the two complementary angles the drawing labels."
    ],
    "limitations": [
      "Constant diameter and lead only. No allowance for ends, deformation or tooling.",
      "These examples describe ideal geometry. Confirm the drawing revision and reference frame before use."
    ],
    "refs": [
      "Oberg et al., Machinery’s Handbook, 29th edition, Industrial Press, 2012, pp. 2061–2062, Helical Milling.",
      "KEVOS® original CAD exercises and derived comparisons."
    ]
  },
  "helix-station-xyz": {
    "purpose": "Resolve the trace into signed Cartesian coordinates while retaining complete turns in the axial distance.",
    "uses": [
      "Where is a point after a specified rotation?",
      "Looking from positive Z, increasing rotation is anticlockwise and Z increases."
    ],
    "users": [
      "CAD designers",
      "Drafting students",
      "Manufacturing engineers"
    ],
    "inputs": {
      "diameter": "Diameter through the centreline of the traced path, measured perpendicular to the cylinder axis.",
      "lead": "Positive axial travel along one continuous trace in a full revolution. For multiple starts follow the same trace.",
      "sweep": "Accumulated positive rotation from the start, including all completed revolutions. Enter 450 for one and a quarter turns.",
      "phase": "Starting angle in the XY plane from positive X towards positive Y, viewed from positive Z."
    },
    "outputs": [
      "X coordinate",
      "Y coordinate",
      "Z coordinate",
      "End phase"
    ],
    "method": [
      "Add the rotation to the start angle and reduce it modulo 360 for cosine and sine. Multiply the full rotation in turns by the lead for Z.",
      "Check all lengths against one drawing in millimetres. Keep full precision until the final comparison.",
      "Example. With a 50 mm radius and 60 mm lead, 450° from zero puts the point at (0, 50, 75) mm."
    ],
    "interpret": [
      "Looking from positive Z, increasing rotation is anticlockwise and Z increases."
    ],
    "limitations": [
      "Right-handed trace starting at Z = 0. The start angle shifts orientation only.",
      "These examples describe ideal geometry. Confirm the drawing revision and reference frame before use."
    ],
    "refs": [
      "Oberg et al., Machinery’s Handbook, 29th edition, Industrial Press, 2012, pp. 2061–2062, Helical Milling.",
      "KEVOS® original CAD exercises and derived comparisons."
    ]
  },
  "helix-chord-length": {
    "purpose": "Compare the length of a segmented 3D trace with the ideal helix over a whole number of turns.",
    "uses": [
      "How much length is lost by joining sampled helix points with straight lines?",
      "A positive shortfall measures missing path length accumulated across all intervals."
    ],
    "users": [
      "CAD designers",
      "Drafting students",
      "Manufacturing engineers"
    ],
    "inputs": {
      "diameter": "Diameter through the centreline of the traced path, measured perpendicular to the cylinder axis.",
      "lead": "Positive axial travel along one continuous trace in a full revolution. For multiple starts follow the same trace.",
      "segments": "Equal angular steps around one full revolution, excluding the duplicated start point.",
      "turns": "Complete turns in the section being compared, counted along the same continuous line."
    },
    "outputs": [
      "Length shortfall",
      "Single 3D chord",
      "Polyline length",
      "True length"
    ],
    "method": [
      "Combine the transverse chord D sin(π/n) with lead/n by Pythagoras. Multiply by intervals and turns before subtracting from true length.",
      "Check all lengths against one drawing in millimetres. Keep full precision until the final comparison.",
      "Example. With diameter 100 mm, lead 60 mm and four intervals, the first chord measures about 72.28 mm."
    ],
    "interpret": [
      "A positive shortfall measures missing path length accumulated across all intervals."
    ],
    "limitations": [
      "Length comparison only. It cannot establish a positional tolerance.",
      "These examples describe ideal geometry. Confirm the drawing revision and reference frame before use."
    ],
    "refs": [
      "Oberg et al., Machinery’s Handbook, 29th edition, Industrial Press, 2012, pp. 2061–2062, Helical Milling.",
      "KEVOS® original CAD exercises and derived comparisons."
    ]
  }
});
