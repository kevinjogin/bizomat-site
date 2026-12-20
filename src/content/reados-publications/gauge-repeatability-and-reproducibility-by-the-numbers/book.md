---
title: "Gauge Repeatability and Reproducibility by the Numbers"
subtitle: "Plan a crossed gauge study, work the average and range calculation by hand, read the result against the tolerance and the process, and improve the gauge"
description: "Run and calculate a gauge R&R study with the average and range method: repeatability, reproducibility, part variation, ndc and share of tolerance, then improve the gauge."
category: Manufacturing
tags: [quality, manufacturing, validation, process-improvement]
author: KEVOS®
publisher: KEVOS® Library
language: en-AU
status: published
publishDate: 2026-12-21
referencesChecked: 2026-12-21
edition: "1"
level: "Practical measurement system analysis"
audience: "Quality engineers, metrology technicians, production supervisors who approve gauges for use, and students who need to plan, calculate and explain a gauge repeatability and reproducibility study."
outcomes:
  - "Explain what repeatability, reproducibility and part variation are, and why measurement error matters for inspection and process control."
  - "Plan and run a crossed gauge study with ten parts, three operators and three trials, in blind random order."
  - "Calculate EV, AV, GRR, PV, TV, the percentage shares, the number of distinct categories and the share of tolerance by hand."
  - "Judge a gauge against the 10 % and 30 % guidance and five distinct categories, and choose between share of tolerance and share of total variation."
  - "Diagnose whether the gauge or the operators cause most of the error, improve it and confirm the improvement with a second study."
coverVariant: category
references:
  - title: "Measurement Systems Analysis Reference Manual, fourth edition"
    creator: "Automotive Industry Action Group (AIAG)"
    year: "2010"
    note: "The usual reference for the average and range method, the 10 % and 30 % acceptance guidance and the number of distinct categories. Used for method and terminology; only the few constants the KEVOS® tool itself uses are named, and no text, tables or figures are reproduced."
  - title: "Quality Control and Industrial Statistics, fifth edition"
    creator: "A. J. Duncan, Irwin"
    year: "1986"
    note: "Background on the d2* factors that relate an average range to a standard deviation, which underlie the K constants in Chapter 3. No tables or text are reproduced."
  - title: "Introduction to Statistical Quality Control, eighth edition"
    creator: "D. C. Montgomery, Wiley"
    year: "2019"
    note: "General background on gauge capability studies, variance components and the analysis of variance method mentioned in Chapter 4. No passages, examples or figures are reproduced; the case and numbers are original."
  - title: "Design and Analysis of Gauge R&R Studies: Making Decisions with Confidence Intervals in Random and Mixed ANOVA Models"
    creator: "R. K. Burdick, C. M. Borror and D. C. Montgomery, SIAM and ASA"
    year: "2005"
    note: "Cited in Chapter 4 for readers who need the analysis of variance method, the operator-by-part interaction and confidence intervals on gauge results. No text or tables are reproduced."
related:
  - title: "Accept or Reject by the Numbers"
    href: /reados/publications/accept-or-reject-by-the-numbers/
  - title: "Control Charts by the Numbers"
    href: /reados/publications/control-charts-by-the-numbers/
  - title: "Random Error and Drift by the Numbers"
    href: /reados/publications/random-error-and-drift-by-the-numbers/
---

Every measurement a shop makes is the sum of two things: the true size of the part and the error of the measuring process. A gauge repeatability and reproducibility study, usually called a gauge R&R study, splits the variation in a set of readings into the part that comes from the parts themselves and the part that comes from the gauge and the people using it. It answers a plain question: can this gauge, used the way the shop uses it, tell good parts from bad and one part from the next? *Accept or Reject by the Numbers* ends its gauge chapter with a Type 1 study on a single master and names the full gauge study as the next step. This book is that next step.

The book follows one fictional case. A precision machining shop in Bendigo, Victoria, grinds a pin to 10.00 mm diameter with a tolerance of 0.20 mm and checks it on a bench micrometer used by three operators across two shifts. Its quality engineer, Lena, plans a crossed study, works the average and range calculation by hand, reads the result, improves the gauge and runs the study again. This is an illustration: the shop, its people and every figure are invented.

Each chapter checks its numbers with the KEVOS® [gauge R&R study](/tools/gauge-rr-study/) calculator, which takes the operators' average ranges and averages, the range of the part averages and the tolerance, and returns repeatability, reproducibility, gauge R&R, part variation, the number of distinct categories and the share of tolerance. The method assumes normal measurement error and no interaction between operator and part. A competent person must approve any real gauge for use, and customer requirements for measurement system analysis take precedence over the general guidance here.
