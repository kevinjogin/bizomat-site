---
title: "Prospective Fault Current by the Numbers"
subtitle: "Work out the short-circuit current at a switchboard from the network, transformer and cable impedances, and check the protective devices can break it"
description: "Calculate prospective three-phase fault current and peak current at a low-voltage switchboard by the impedance method, and check device breaking capacity."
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
audience: "Electrical engineers, licensed electricians, switchboard builders, plant and facility engineers and students who need to estimate fault levels in low-voltage installations and understand what the numbers mean for equipment ratings."
outcomes:
  - "Explain what prospective fault current is and why protective devices and switchboards must be rated for it."
  - "Express the supply network, transformer and cables as resistance and reactance in milliohms."
  - "Calculate the initial symmetrical three-phase fault current at the transformer terminals and at a switchboard."
  - "Work out the X/R ratio, the peak factor and the peak current, and compare them with device ratings."
  - "Recognise what a preliminary three-phase calculation leaves out, including earth faults and motor contribution."
coverVariant: category
references:
  - title: "IEC 60909-0:2016, Short-circuit currents in three-phase a.c. systems, Part 0: Calculation of currents"
    creator: "International Electrotechnical Commission"
    year: "2016"
    note: "The international method for short-circuit calculation. The voltage factor, impedance of network feeders and transformers and the peak factor formula are described in outline in original words; no tables, figures or text are reproduced. Readers designing real installations need the standard itself."
  - title: "AS/NZS 3000:2018, Electrical installations (known as the Australian/New Zealand Wiring Rules)"
    creator: "Standards Australia and Standards New Zealand"
    year: "2018"
    note: "Cited for the general requirement that protective devices interrupt the prospective fault current at their point of installation. No clauses are reproduced; check the current edition and amendments."
  - title: "Electrical Power Systems Quality"
    creator: "Roger C. Dugan, Mark F. McGranaghan, Surya Santoso and H. Wayne Beaty, McGraw-Hill, third edition"
    year: "2012"
    note: "General background on source impedance and X/R ratios in distribution systems. No passages or figures are reproduced."
related:
  - title: "Voltage Drop by the Numbers"
    href: /reados/publications/voltage-drop-by-the-numbers/
  - title: "Motor Starting by the Numbers"
    href: /reados/publications/motor-starting-by-the-numbers/
---

When a short circuit happens, the current is limited only by the impedance between the source and the fault. That current can be tens of thousands of amperes in an ordinary factory switchboard, enough to destroy a circuit breaker that was not made for it. Every protective device must be able to interrupt the largest fault current that can flow where it is installed, and the switchboard around it must survive the forces and heat until it does.

This book follows one fictional upgrade at a plastics recycling plant in Melbourne's south-east, where a new 1,000 kVA transformer will feed a new main switchboard through 50 m of cable. Its electrical engineer, Daniel, needs a preliminary fault level before the switchboard is ordered. Each chapter adds one idea and checks it with numbers you can repeat by hand. The same case runs through the KEVOS® [prospective fault current](/tools/prospective-fault-current/) calculator.

This is an illustration. The plant, its people and its figures are invented. A calculation like this is preliminary. Fault levels and protective device ratings for a real installation must be determined by a competent electrical engineer using the network operator's data and the current standards, and the work must be done by licensed electricians.
