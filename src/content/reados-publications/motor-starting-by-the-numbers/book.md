---
title: "Motor Starting by the Numbers"
subtitle: "Predict the voltage dip and starting torque when an induction motor starts, and choose between direct-on-line and reduced-voltage starters"
description: "Model an induction motor start from the supply fault level, cable and locked-rotor data, predict the voltage dip and torque, and compare starter types."
category: Engineering
tags: [design, systems, operations]
author: KEVOS®
publisher: KEVOS® Library
language: en-AU
status: published
publishDate: 2026-12-20
referencesChecked: 2026-12-20
edition: "1"
level: "Preliminary electrical design"
audience: "Electrical and plant engineers, licensed electricians, maintenance managers and students who need to decide how a large induction motor should be started and whether the supply can take it."
outcomes:
  - "Explain why an induction motor draws several times its full-load current at standstill and what that does to the supply voltage."
  - "Model a motor start from the switchboard fault level, cable impedance and locked-rotor data."
  - "Calculate the voltage dip at the switchboard, the voltage at the starter and the starting torque."
  - "Compare direct-on-line, star-delta, autotransformer and soft starters on current, dip and torque."
  - "Choose a starting method that suits the load, the supply and the network operator's limits."
coverVariant: category
references:
  - title: "IEEE Std 399-1997, Recommended Practice for Industrial and Commercial Power Systems Analysis (IEEE Brown Book)"
    creator: "Institute of Electrical and Electronics Engineers"
    year: "1998"
    note: "Background on motor-starting studies and the impedance model of a starting motor. Method described in original words; no text, tables or figures are reproduced."
  - title: "IEC 60034-12:2016, Rotating electrical machines, Part 12: Starting performance of single-speed three-phase cage induction motors"
    creator: "International Electrotechnical Commission"
    year: "2016"
    note: "Cited for the meaning of locked-rotor current and torque as stated on motor data sheets. No tables or text are reproduced."
  - title: "Electric Machinery Fundamentals, fifth edition"
    creator: "Stephen J. Chapman, McGraw-Hill"
    year: "2012"
    note: "General background on induction motor starting, torque and reduced-voltage starters. No passages, examples or figures are reproduced; the case and numbers in this book are original."
related:
  - title: "Prospective Fault Current by the Numbers"
    href: /reados/publications/prospective-fault-current-by-the-numbers/
  - title: "Power Factor Correction by the Numbers"
    href: /reados/publications/power-factor-correction-by-the-numbers/
---

An induction motor switched straight onto the supply draws six to eight times its full-load current until it gets up to speed. On a strong supply that is a brief flicker; on a weak rural feeder it can dim the lights, drop out contactors, trip variable-speed drives elsewhere on the site and breach the network operator's limits. The starting method decides how much current the motor draws, and with it how much torque it has to start its load.

This book follows one fictional case: a new 75 kW irrigation pump at a farm in the Riverina, on the end of a long rural supply. Its electrical contractor, Aisha, has to recommend a starter. Each chapter adds one idea and checks it with numbers you can repeat by hand. The same case runs through the KEVOS® [motor starting voltage dip](/tools/motor-starting-voltage-dip/) calculator, and the supply's fault level can come from the [prospective fault current](/tools/prospective-fault-current/) calculator.

This is an illustration. The farm, its people and its figures are invented. The calculations are preliminary and use a simple model; starter selection for a real installation needs the motor maker's data, the network operator's requirements and a competent electrical engineer, and the work must be done by licensed electricians.
