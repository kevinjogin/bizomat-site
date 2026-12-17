// KEVOS® CAD geometry
window.GOCORE_TOOLS = (window.GOCORE_TOOLS || []).concat([
  {
    "id": "parabola-station",
    "name": "Parabolic Profile Heights",
    "question": "Where does a vertical station meet a parabolic arch?",
    "description": "Calculate the height above the baseline and the drop from the crown at a horizontal station.",
    "fields": [
      {
        "key": "span",
        "label": "Full span",
        "type": "number",
        "unit": "mm",
        "default": 800,
        "min": 0.001,
        "max": 1000000,
        "step": "any",
        "sens": false
      },
      {
        "key": "rise",
        "label": "Centre rise",
        "type": "number",
        "unit": "mm",
        "default": 80,
        "min": 0.001,
        "max": 1000000,
        "step": "any",
        "sens": false
      },
      {
        "key": "x",
        "label": "Station from the left",
        "type": "number",
        "unit": "mm",
        "default": 200,
        "min": 0,
        "max": 1000000,
        "step": "any",
        "sens": false
      }
    ],
    "category": "Geometry",
    "collection": "MAKEOS",
    "keywords": [
      "MAKEOS",
      "CAD",
      "parabola",
      "profile",
      "ordinate"
    ]
  },
  {
    "id": "parabola-tangent",
    "name": "Parabolic Tangent Direction",
    "question": "Which way does the profile slope at a station?",
    "description": "Calculate the signed local slope and angle from the positive horizontal for a CAD tangent check.",
    "fields": [
      {
        "key": "span",
        "label": "Full span",
        "type": "number",
        "unit": "mm",
        "default": 800,
        "min": 0.001,
        "max": 1000000,
        "step": "any",
        "sens": false
      },
      {
        "key": "rise",
        "label": "Centre rise",
        "type": "number",
        "unit": "mm",
        "default": 80,
        "min": 0.001,
        "max": 1000000,
        "step": "any",
        "sens": false
      },
      {
        "key": "x",
        "label": "Station from the left",
        "type": "number",
        "unit": "mm",
        "default": 200,
        "min": 0,
        "max": 1000000,
        "step": "any",
        "sens": false
      }
    ],
    "category": "Geometry",
    "collection": "MAKEOS",
    "keywords": [
      "MAKEOS",
      "CAD",
      "parabola",
      "profile",
      "ordinate"
    ]
  },
  {
    "id": "parabola-chord-gap",
    "name": "Parabolic Polyline Spacing",
    "question": "How many equal intervals keep the vertical gap within the drawing budget?",
    "description": "Size a straight-segment export and compare its worst vertical gap with a candidate segment count.",
    "fields": [
      {
        "key": "span",
        "label": "Full span",
        "type": "number",
        "unit": "mm",
        "default": 800,
        "min": 0.001,
        "max": 1000000,
        "step": "any",
        "sens": false
      },
      {
        "key": "rise",
        "label": "Centre rise",
        "type": "number",
        "unit": "mm",
        "default": 80,
        "min": 0.001,
        "max": 1000000,
        "step": "any",
        "sens": false
      },
      {
        "key": "segments",
        "label": "Proposed intervals",
        "type": "number",
        "unit": "segments",
        "default": 10,
        "min": 1,
        "max": 1000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "limit",
        "label": "Vertical gap budget",
        "type": "number",
        "unit": "mm",
        "default": 0.25,
        "min": 0.000001,
        "max": 1000000,
        "step": "any",
        "sens": false
      }
    ],
    "category": "Geometry",
    "collection": "MAKEOS",
    "keywords": [
      "MAKEOS",
      "CAD",
      "parabola",
      "profile",
      "ordinate"
    ]
  },
  {
    "id": "helix-development",
    "name": "Unrolled Helix Length",
    "question": "How long is the trace on an unrolled cylinder?",
    "description": "Calculate developed distance, axial travel and both angle conventions for a constant-lead cylindrical helix.",
    "fields": [
      {
        "key": "diameter",
        "label": "Path diameter",
        "type": "number",
        "unit": "mm",
        "default": 100,
        "min": 0.001,
        "max": 1000000,
        "step": "any",
        "sens": false
      },
      {
        "key": "lead",
        "label": "Axial lead",
        "type": "number",
        "unit": "mm",
        "default": 60,
        "min": 0.001,
        "max": 1000000,
        "step": "any",
        "sens": false
      },
      {
        "key": "sweep",
        "label": "Total rotation",
        "type": "number",
        "unit": "°",
        "default": 450,
        "min": 0,
        "max": 360000,
        "step": "any",
        "sens": false
      }
    ],
    "category": "Geometry",
    "collection": "MAKEOS",
    "keywords": [
      "MAKEOS",
      "CAD",
      "helix",
      "lead",
      "cylindrical coordinates"
    ]
  },
  {
    "id": "helix-station-xyz",
    "name": "Helix Station Coordinates",
    "question": "Where is a point after a specified rotation?",
    "description": "Resolve the trace into signed Cartesian coordinates while retaining complete turns in the axial distance.",
    "fields": [
      {
        "key": "diameter",
        "label": "Path diameter",
        "type": "number",
        "unit": "mm",
        "default": 100,
        "min": 0.001,
        "max": 1000000,
        "step": "any",
        "sens": false
      },
      {
        "key": "lead",
        "label": "Axial lead",
        "type": "number",
        "unit": "mm",
        "default": 60,
        "min": 0.001,
        "max": 1000000,
        "step": "any",
        "sens": false
      },
      {
        "key": "sweep",
        "label": "Total rotation",
        "type": "number",
        "unit": "°",
        "default": 450,
        "min": 0,
        "max": 360000,
        "step": "any",
        "sens": false
      },
      {
        "key": "phase",
        "label": "Start angle",
        "type": "number",
        "unit": "°",
        "default": 0,
        "min": 0,
        "max": 360,
        "step": "any",
        "sens": false
      }
    ],
    "category": "Geometry",
    "collection": "MAKEOS",
    "keywords": [
      "MAKEOS",
      "CAD",
      "helix",
      "lead",
      "cylindrical coordinates"
    ]
  },
  {
    "id": "helix-chord-length",
    "name": "Helix Chord and Path Length",
    "question": "How much length is lost by joining sampled helix points with straight lines?",
    "description": "Compare the length of a segmented 3D trace with the ideal helix over a whole number of turns.",
    "fields": [
      {
        "key": "diameter",
        "label": "Path diameter",
        "type": "number",
        "unit": "mm",
        "default": 100,
        "min": 0.001,
        "max": 1000000,
        "step": "any",
        "sens": false
      },
      {
        "key": "lead",
        "label": "Axial lead",
        "type": "number",
        "unit": "mm",
        "default": 60,
        "min": 0.001,
        "max": 1000000,
        "step": "any",
        "sens": false
      },
      {
        "key": "segments",
        "label": "Intervals per revolution",
        "type": "number",
        "unit": "segments",
        "default": 4,
        "min": 3,
        "max": 1000000,
        "integer": true,
        "step": 1,
        "sens": false
      },
      {
        "key": "turns",
        "label": "Full revolutions",
        "type": "number",
        "unit": "turns",
        "default": 1,
        "min": 1,
        "max": 1000,
        "integer": true,
        "step": 1,
        "sens": false
      }
    ],
    "category": "Geometry",
    "collection": "MAKEOS",
    "keywords": [
      "MAKEOS",
      "CAD",
      "helix",
      "lead",
      "cylindrical coordinates"
    ]
  }
]);
