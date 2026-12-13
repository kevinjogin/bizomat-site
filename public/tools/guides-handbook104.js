// BIZOMAT workshop inspection tools
window.WORKOS_GUIDES = Object.assign(window.WORKOS_GUIDES || {}, {
  "bore-diameter-measurement": {
    "purpose": "Recover local bore diameter from a setting ring and two signed indications. Compare the result with lower and upper size limits.",
    "uses": [
      "What diameter does this comparator reading represent?",
      "A negative margin places this observation outside the size window."
    ],
    "users": [
      "Machinists",
      "Quality inspectors",
      "Manufacturing engineers"
    ],
    "inputs": {
      "master": "Certified diameter at the reference condition used to set the comparator. Use the assigned value on the ring record.",
      "zero": "Signed indication observed on the setting ring immediately before the bore comparison.",
      "work": "Signed indication at the selected depth and direction with the setting unchanged.",
      "sense": "Direction established by comparing two known sizes with the same contact arrangement.",
      "low": "Smallest permitted local diameter from the applicable inspection plan.",
      "high": "Largest permitted local diameter at the same reference condition."
    },
    "outputs": [
      "Local diameter",
      "Signed deviation",
      "Nearest limit margin"
    ],
    "method": [
      "Subtract the indication on the ring from the indication in the bore.",
      "Reverse the difference when increasing indication means smaller size. Divide by 1000 and add to the ring diameter.",
      "Compare the diameter against both inclusive limits.",
      "Example. A reading of 14 µm against 2 µm on a 50 mm ring gives 50.012 mm for increasing size."
    ],
    "interpret": [
      "A negative margin places this observation outside the size window.",
      "The example limits are fictional. Replace them with the limits for your inspection before comparing results."
    ],
    "limitations": [
      "Use a comparator already reading diametral change. Radius signals need a separate conversion.",
      "Screening only. Measurement uncertainty and the authorised inspection plan govern release."
    ],
    "refs": [
      "Machinery’s Handbook, 29th edition (Industrial Press, 2012), pp. 688–692, checking shaft conditions and lobing. Topic reference; no source tables or recommended settings are reproduced.",
      "BIZOMAT workshop exercises. Signed differences, sampled ranges and decision limits are defined in the method above."
    ]
  },
  "bore-ovality-check": {
    "purpose": "Compare four two-point diameters at one section. Identify the widest and narrowest sampled directions and check their difference.",
    "uses": [
      "How far apart are the four sampled diameters at one depth?",
      "Check absolute size separately even when the range is small."
    ],
    "users": [
      "Machinists",
      "Quality inspectors",
      "Manufacturing engineers"
    ],
    "inputs": {
      "d0": "Two-point size measured across the bore on the 0 degree line at the marked depth.",
      "d1": "Two-point size measured across the bore on the 45 degree line at the marked depth.",
      "d2": "Two-point size measured across the bore on the 90 degree line at the marked depth.",
      "d3": "Two-point size measured across the bore on the 135 degree line at the marked depth.",
      "limit": "Permitted difference between the largest and smallest sampled diameters for this section."
    },
    "outputs": [
      "Sampled spread",
      "Extreme sizes and directions",
      "Mean diameter"
    ],
    "method": [
      "Find the highest and lowest of the four diameters.",
      "Multiply their difference by 1000 for the diametral spread in micrometres. Compare with the inclusive spread limit.",
      "Example. 50.006 less 49.998 mm gives 8 µm."
    ],
    "interpret": [
      "Check absolute size separately even when the range is small.",
      "The example limits are fictional. Replace them with the limits for your inspection before comparing results."
    ],
    "limitations": [
      "Two-point samples can miss odd lobes and peaks between directions. This screen cannot establish circularity.",
      "Screening only. Measurement uncertainty and the authorised inspection plan govern release."
    ],
    "refs": [
      "Machinery’s Handbook, 29th edition (Industrial Press, 2012), pp. 688–692, checking shaft conditions and lobing. Topic reference; no source tables or recommended settings are reproduced.",
      "BIZOMAT workshop exercises. Signed differences, sampled ranges and decision limits are defined in the method above."
    ]
  },
  "bore-profile-analysis": {
    "purpose": "Compare three equally spaced diameters. Separate end change from the middle departure relative to a straight line and check the full sampled range.",
    "uses": [
      "What changes along one marked diameter of the bore?",
      "An enlarged end needs nearby observations before calling it bellmouth."
    ],
    "users": [
      "Machinists",
      "Quality inspectors",
      "Manufacturing engineers"
    ],
    "inputs": {
      "entry": "Diameter just inside the first usable land beyond the entrance relief.",
      "mid": "Diameter halfway between the end stations along the same marked direction.",
      "exit": "Diameter on the last full land in the same angular direction as the entry reading.",
      "span": "Axial distance between the two actual end readings, excluding both edge allowances.",
      "limit": "Allowed range of sampled diameters along this direction from the inspection plan."
    },
    "outputs": [
      "Axial range",
      "End slope",
      "Middle departure",
      "Sample pattern"
    ],
    "method": [
      "Subtract entry from exit and divide by station spacing for the signed end slope.",
      "Subtract the mean of the two end diameters from the middle diameter.",
      "Compare the largest minus the smallest of all three sizes with the limit.",
      "Example. 50.012, 50.006 and 50.009 mm give a middle departure of minus 4.5 µm and a range of 6 µm."
    ],
    "interpret": [
      "An enlarged end needs nearby observations before calling it bellmouth.",
      "The example limits are fictional. Replace them with the limits for your inspection before comparing results."
    ],
    "limitations": [
      "Three stations cannot resolve narrow features or prove a continuous taper. Use equal spacing in one direction.",
      "Screening only. Measurement uncertainty and the authorised inspection plan govern release."
    ],
    "refs": [
      "Machinery’s Handbook, 29th edition (Industrial Press, 2012), pp. 688–692, checking shaft conditions and lobing. Topic reference; no source tables or recommended settings are reproduced.",
      "BIZOMAT workshop exercises. Signed differences, sampled ranges and decision limits are defined in the method above."
    ]
  },
  "shaft-runout": {
    "purpose": "Calculate the peak to valley range of eight equally spaced signed readings on one radial or face track. Locate the extreme sampled positions.",
    "uses": [
      "How much indicator travel was observed around one track?",
      "Keep the entire range when reporting indicator travel."
    ],
    "users": [
      "Machinists",
      "Quality inspectors",
      "Manufacturing engineers"
    ],
    "inputs": {
      "a0": "Signed indication at the 0 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "a1": "Signed indication at the 45 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "a2": "Signed indication at the 90 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "a3": "Signed indication at the 135 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "a4": "Signed indication at the 180 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "a5": "Signed indication at the 225 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "a6": "Signed indication at the 270 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "a7": "Signed indication at the 315 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "limit": "Upper limit assigned to the indicated travel on this particular track."
    },
    "outputs": [
      "Sampled range",
      "Extreme readings and angles",
      "Range margin"
    ],
    "method": [
      "Read eight positions in angular order using one reference.",
      "Subtract the lowest signed reading from the highest and compare the result with the range limit.",
      "Example. A high of 22 and a low of minus 10 give 32 µm."
    ],
    "interpret": [
      "Keep the entire range when reporting indicator travel.",
      "The example limits are fictional. Replace them with the limits for your inspection before comparing results."
    ],
    "limitations": [
      "Samples may miss peaks. This is neither a continuous total runout evaluation nor a direct measure of eccentricity.",
      "Screening only. Measurement uncertainty and the authorised inspection plan govern release."
    ],
    "refs": [
      "Machinery’s Handbook, 29th edition (Industrial Press, 2012), pp. 688–692, checking shaft conditions and lobing. Topic reference; no source tables or recommended settings are reproduced.",
      "BIZOMAT workshop exercises. Signed differences, sampled ranges and decision limits are defined in the method above."
    ]
  },
  "dial-indicator-repeatability": {
    "purpose": "Compare signed indications at eight matching angular positions. Separate a common shift from the largest local disagreement without resetting either sweep.",
    "uses": [
      "Do two indicator sweeps agree at the same physical marks?",
      "Equal sweep ranges can conceal a shift in all eight indications."
    ],
    "users": [
      "Machinists",
      "Quality inspectors",
      "Manufacturing engineers"
    ],
    "inputs": {
      "a0": "Signed indication at the 0 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "a1": "Signed indication at the 45 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "a2": "Signed indication at the 90 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "a3": "Signed indication at the 135 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "a4": "Signed indication at the 180 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "a5": "Signed indication at the 225 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "a6": "Signed indication at the 270 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "a7": "Signed indication at the 315 degree index on the first sweep, measured from the common angular origin and instrument zero.",
      "b0": "Signed indication at the 0 degree index on the repeat sweep, measured from the common angular origin and instrument zero.",
      "b1": "Signed indication at the 45 degree index on the repeat sweep, measured from the common angular origin and instrument zero.",
      "b2": "Signed indication at the 90 degree index on the repeat sweep, measured from the common angular origin and instrument zero.",
      "b3": "Signed indication at the 135 degree index on the repeat sweep, measured from the common angular origin and instrument zero.",
      "b4": "Signed indication at the 180 degree index on the repeat sweep, measured from the common angular origin and instrument zero.",
      "b5": "Signed indication at the 225 degree index on the repeat sweep, measured from the common angular origin and instrument zero.",
      "b6": "Signed indication at the 270 degree index on the repeat sweep, measured from the common angular origin and instrument zero.",
      "b7": "Signed indication at the 315 degree index on the repeat sweep, measured from the common angular origin and instrument zero.",
      "limit": "Largest absolute change allowed at any matching angular position between the two sweeps."
    },
    "outputs": [
      "Maximum disagreement",
      "Mean shift",
      "Both ranges",
      "Paired differences"
    ],
    "method": [
      "Subtract each first reading from its matching repeat.",
      "Average the eight signed changes and locate the greatest absolute change.",
      "Compare the greatest absolute change with the inclusive limit before removing any mean shift.",
      "Example. At 90 degrees the reading changes from 16 to 18 µm. The largest absolute change is 2 µm, tied with 225 degrees."
    ],
    "interpret": [
      "Equal sweep ranges can conceal a shift in all eight indications.",
      "The example limits are fictional. Replace them with the limits for your inspection before comparing results."
    ],
    "limitations": [
      "Two sweeps do not establish long term repeatability or gauge capability. Keep registration and zero unchanged.",
      "Screening only. Measurement uncertainty and the authorised inspection plan govern release."
    ],
    "refs": [
      "Machinery’s Handbook, 29th edition (Industrial Press, 2012), pp. 688–692, checking shaft conditions and lobing. Topic reference; no source tables or recommended settings are reproduced.",
      "BIZOMAT workshop exercises. Signed differences, sampled ranges and decision limits are defined in the method above."
    ]
  },
  "v-block-lobing": {
    "purpose": "Find the required included angle and amplification for a known odd lobe count. Estimate peak to valley radial variation only for a matching ideal support.",
    "uses": [
      "What radial variation could explain the indicated range on a matched V-block?",
      "Use the geometry result to check the fixture before interpreting travel."
    ],
    "users": [
      "Machinists",
      "Quality inspectors",
      "Manufacturing engineers"
    ],
    "inputs": {
      "lobes": "Number of equal, evenly spaced lobes established by independent profile evidence.",
      "travel": "Maximum indication less minimum indication over the entire observed revolution on the matched support.",
      "matched": "Whether the actual included angle matches the calculated ideal angle and the indicator lies on the bisector.",
      "limit": "Largest peak to valley radial variation allowed for this idealised comparison."
    },
    "outputs": [
      "Required angle",
      "Amplification",
      "Conditional radial variation"
    ],
    "method": [
      "Use 180 degrees minus 360 degrees divided by the odd lobe count for the required included angle.",
      "Amplification equals one plus the reciprocal sine of half that angle.",
      "Only on a confirmed match, divide full travel by amplification and compare with the radial limit.",
      "Example. Three equal lobes require 60 degrees. A 30 µm sweep then gives 10 µm radial variation."
    ],
    "interpret": [
      "Use the geometry result to check the fixture before interpreting travel.",
      "The example limits are fictional. Replace them with the limits for your inspection before comparing results."
    ],
    "limitations": [
      "A mismatched V, mixed harmonics or an unknown lobe count invalidate this conversion. Confirm the profile independently.",
      "Screening only. Measurement uncertainty and the authorised inspection plan govern release."
    ],
    "refs": [
      "Machinery’s Handbook, 29th edition (Industrial Press, 2012), pp. 688–692, checking shaft conditions and lobing. Topic reference; no source tables or recommended settings are reproduced.",
      "BIZOMAT workshop exercises. Signed differences, sampled ranges and decision limits are defined in the method above."
    ]
  }
});
