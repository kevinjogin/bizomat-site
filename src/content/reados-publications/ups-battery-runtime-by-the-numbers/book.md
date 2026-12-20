---
title: "UPS Battery Runtime by the Numbers"
subtitle: "Work out how long a UPS battery will carry its load, why the answer shrinks with current, age and cold, and how to size and keep the autonomy you need"
description: "Estimate UPS battery current and runtime with Peukert's law, derate for end of life, temperature and usable capacity, size strings for a required autonomy and keep it."
category: Engineering
tags: [design, systems, operations, validation]
author: KEVOS®
publisher: KEVOS® Library
language: en-AU
status: published
publishDate: 2026-12-21
referencesChecked: 2026-12-21
edition: "1"
level: "Practical electrical and facilities engineering"
audience: "Electrical and facilities engineers, data centre and IT infrastructure managers, maintenance planners and students who need to check a UPS battery's autonomy, question a supplier's runtime figure or plan battery testing and replacement."
outcomes:
  - "Turn a UPS load in kilowatts into the battery current through the inverter, and explain why kVA is the wrong figure for the battery."
  - "Use Peukert's law to estimate runtime from a rated capacity, and say where the fit stops being trustworthy."
  - "Apply end-of-life, temperature and usable-capacity factors, and explain why a new battery overstates the autonomy."
  - "Size the capacity per string and the number of parallel strings for a required autonomy, and check the discharge rate."
  - "Plan inspections, capacity tests and replacement so the battery still gives its autonomy late in its life."
coverVariant: category
references:
  - title: "Über die Abhängigkeit der Kapazität von der Entladestromstärke bei Bleiakkumulatoren"
    creator: "W. Peukert, Elektrotechnische Zeitschrift 18, 287–288"
    year: "1897"
    note: "The original statement of the relation between discharge current and the capacity of a lead-acid battery. Cited in Chapter 2 for the form of the law; no text is reproduced."
  - title: "IEEE Std 485-2020, Recommended Practice for Sizing Lead-Acid Batteries for Stationary Applications"
    creator: "IEEE"
    year: "2020"
    note: "Background on duty-cycle sizing, the ageing allowance that corresponds to sizing for 80 % of rated capacity, temperature correction and design margin. Used for method only; no text, tables or factors beyond the 80 % end-of-life point are reproduced."
  - title: "IEEE Std 1188-2005, Recommended Practice for Maintenance, Testing and Replacement of VRLA Batteries for Stationary Applications"
    creator: "IEEE"
    year: "2005"
    note: "Background for Chapter 5 on inspections, capacity tests and the 80 % replacement point. No text or procedures are reproduced; check the current revision and amendments."
  - title: "IEEE Std 1184-2006, Guide for Batteries for Uninterruptible Power Supply Systems"
    creator: "IEEE"
    year: "2006"
    note: "Background on battery selection and sizing for UPS duty, constant-power discharge and recharge. Used for general method only; no text or tables are reproduced."
  - title: "Handbook of Batteries, fourth edition"
    creator: "D. Linden and T. B. Reddy (eds), McGraw-Hill"
    year: "2011"
    note: "General background on lead-acid and lithium-ion behaviour, the effect of discharge rate and temperature on capacity, and battery ageing. No passages, data or figures are reproduced; the case and its numbers are original."
  - title: "AS/NZS 3000:2018, Electrical installations (known as the Australian/New Zealand Wiring Rules)"
    creator: "Standards Australia and Standards New Zealand"
    year: "2018"
    note: "Named for applicability only: UPS and battery installations in Australia must comply with the wiring rules, as must the stationary battery guidance of the AS 2676 series. No clauses are reproduced; check current editions and amendments."
related:
  - title: "Power Factor Correction by the Numbers"
    href: /reados/publications/power-factor-correction-by-the-numbers/
  - title: "On-Site Power and Heat by the Numbers"
    href: /reados/publications/on-site-power-and-heat-by-the-numbers/
  - title: "Managing the Maintenance Backlog"
    href: /reados/publications/managing-the-maintenance-backlog/
---

An uninterruptible power supply is only as good as its battery, and the battery's runtime is the number people most often get wrong. A nameplate in ampere-hours describes a slow discharge that a UPS never makes, a new battery delivers more than an old one, and a cold room delivers less than a warm one. This book works through runtime from first principles: the current the battery must supply, how capacity falls as that current rises, the allowances for age, temperature and cut-off voltage, and how to size and keep a battery that still meets its autonomy at the end of its life.

The book follows one fictional case: the IT room of a regional hospital in Wagga Wagga, New South Wales, where a 20 kW load runs from a UPS with a 384 V battery. Dana, the hospital's facilities engineer, has been asked whether the battery really gives the 30 minutes the IT policy requires, and what it would take to give an hour. This is an illustration: the hospital, its people and all of its figures are invented.

Every chapter checks its numbers by hand and with the KEVOS® [UPS battery runtime](/tools/ups-battery-runtime/) calculator, which applies Peukert's law and the derating factors used here. The method gives a preliminary estimate. A real battery is confirmed with the maker's constant-power discharge data and a commissioning test, and a real installation is designed and installed by a licensed electrician or qualified designer to AS/NZS 3000 and the relevant battery standards.
