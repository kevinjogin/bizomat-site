---
book: measuring-threads-over-wires
chapterSlug: write-the-disposition
order: 8
title: "Write the inspection disposition"
description: "Separate numerical conformance from evidence completeness and make a bounded decision for every observed station."
draft: false
---

The final card has two signatures and a neat value in the centre of the tolerance band. It still lacks a wire-set identifier for the section near the shoulder. Can that row be signed off? A calculation can be internally consistent while its physical inputs remain unverified. Separate the state of the evidence from the numerical decision.

This is an illustration. On the school instruction the permitted pitch diameter is 18.475 to 18.525 mm. Each eligible reduced result receives an assigned decision allowance of 0.005 mm in this exercise. The full resulting interval must lie within the inclusive product interval to clear. If it lies wholly outside, mark the characteristic outside. Partial overlap requires review. These classroom rules and allowances are supplied inputs and do not specify a production uncertainty or a general standard.

## Name the controlling observation

A point result of 18.523 mm is inside the upper drawing limit. Its assigned interval is 18.518 to 18.528 mm. Since the upper end crosses the limit, the exercise requires review. By contrast an observation of 18.535 mm has a lower endpoint of 18.530 mm, already beyond the upper drawing limit. The two rows need different dispositions even though each may attract attention at the same end of the tolerance.

A calculator can transfer limits and recover a point estimate accurately and still show a simpler accept or reject result than this decision rule. Identify the output it actually provides. Apply the specified allowance to the correct derived quantity once. Adding it independently to each wire and again to the final result would be a different uncertainty model and would not implement this exercise.

## Make the next action specific

If a station is on review, identify which input or uncertainty contribution a repeat could improve. A new set identification can resolve a missing-record issue. A repeat using the same ambiguous wire label cannot. When two inspectors disagree locally, return to the same marked station rather than remeasuring an easy section in the middle. The aim is to resolve the controlling evidence.

Passing these sampled diameters does not independently verify lead, pitch variation, flank shape or functional assembly. Preserve the scope of the comparison in the report. A short disposition can identify the part, method and drawing, name the observed span and wire set, report the derived interval and state what remains to be decided. Attach the original paired records so the next inspector can recover how the conclusion was reached.

For an outside result, distinguish reporting the measurement from authorising rework. A removal amount inferred from one over-wire excess is not automatically a valid machining correction. The actual thread, datum and functional requirements govern that decision. A precise station and interval give the responsible person evidence to work with while keeping the inspection conclusion within its authority.

Translate pitch diameter limits into over-wire limits and recover the point estimate from a reading. See the [BIZOMAT guide](/tools/thread-wire-inspection/) for the inputs and use the [calculator](/tools/?tool=thread-wire-inspection) to check the applicable step.

Review the preceding method in [Recognise when lead matters](/reados/publications/measuring-threads-over-wires/account-for-lead/).

```figure
type: layers
title: Disposition at the upper limit
caption: Separate numerical conformance from evidence completeness and make a bounded decision for every observed station.
- Clear | The complete assigned interval lies inside
- Review | The interval overlaps the boundary
- Outside | The full interval lies beyond the range
```

```figure
type: svg
title: A single boundary result
caption: Pitch diameter mm against position mm in the a single boundary result worksheet. Lines connect simulated observations.
alt: The plotted values range from 18.49300 to 18.52300. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Pitch diameter mm</text>
<text class="txs" x="12" y="73">18.5266</text>
<text class="txs" x="12" y="178">18.4894</text>
<text class="txs" x="82" y="193">0.00</text>
<text class="txs" x="419" y="193">28.00</text>
<text class="txs" x="172" y="220">Position mm</text>
<path class="la" d="M90.00 164.55 L115.00 161.65 L140.00 158.74 L165.00 155.84 L190.00 152.94 L215.00 150.03 L240.00 147.13 L265.00 144.23 L290.00 77.45 L315.00 138.42 L340.00 135.52 L365.00 132.61 L390.00 129.71 L415.00 126.81 L440.00 123.90"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="115.00" cy="161.65" r="3"/>
<circle class="bxa" cx="140.00" cy="158.74" r="3"/>
<circle class="bxa" cx="165.00" cy="155.84" r="3"/>
<circle class="bxa" cx="190.00" cy="152.94" r="3"/>
<circle class="bxa" cx="215.00" cy="150.03" r="3"/>
<circle class="bxa" cx="240.00" cy="147.13" r="3"/>
<circle class="bxa" cx="265.00" cy="144.23" r="3"/>
<circle class="bxa" cx="290.00" cy="77.45" r="3"/>
<circle class="bxa" cx="315.00" cy="138.42" r="3"/>
<circle class="bxa" cx="340.00" cy="135.52" r="3"/>
<circle class="bxa" cx="365.00" cy="132.61" r="3"/>
<circle class="bxa" cx="390.00" cy="129.71" r="3"/>
<circle class="bxa" cx="415.00" cy="126.81" r="3"/>
<circle class="bxa" cx="440.00" cy="123.90" r="3"/>
```

## Give a second inspector a reproducible stop point

A practical hold identifies what may change the disposition. “Check thread” leaves the second inspector to repeat the complete job. “Recover the wire-set identity for the 16 mm reading and recalculate the upper interval endpoint” names the missing evidence and the characteristic it controls. If the original set cannot be identified, record the new observation as a fresh measurement with its own conditions.

This approach also preserves a legitimate outside result. If the entire assigned interval exceeds the upper limit, additional averaging of unrelated sections cannot turn that station into a clear one. Record which original observation controls and who has authority over further inspection or repair. The largest raw span need not be the largest pitch diameter when wire sets differ between rows.

## Close the original two-slip investigation

The two sets are confirmed as 0.850 and 0.900 mm at the same station. The recorded spans of 19.751 and 19.901 mm both reduce to approximately 18.500038 mm under the axial approximation. Round the reported estimate to 18.500 mm at the precision of those slips. The classroom interval from 18.495 to 18.505 mm lies within the stated limits. The apparent disagreement came from the different wire sizes. This closes the paired observation at that station. The following independent records show why the remaining sections still deserve individual decisions.


## Record A · A clear series

This simulated decision sheet uses limits of 18.475 and 18.525 mm and an assigned allowance of 0.005 mm on each reduced result. The planned set diameter is 0.850 mm. An interval wholly inside the inclusive limits clears the point. One wholly beyond lies outside. Overlapping intervals require review. A missing wire identity takes precedence over the calculated decision. The value in such a row is a provisional reconstruction using the planned set.

| Position mm | Raw span mm | Reduced diameter mm | Lower endpoint mm | Upper endpoint mm | Evidence | Decision |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 19.743962 | 18.49300 | 18.48800 | 18.49800 | Traceable set | Clear |
| 2 | 19.744962 | 18.49400 | 18.48900 | 18.49900 | Traceable set | Clear |
| 4 | 19.745962 | 18.49500 | 18.49000 | 18.50000 | Traceable set | Clear |
| 6 | 19.746962 | 18.49600 | 18.49100 | 18.50100 | Traceable set | Clear |
| 8 | 19.747962 | 18.49700 | 18.49200 | 18.50200 | Traceable set | Clear |
| 10 | 19.748962 | 18.49800 | 18.49300 | 18.50300 | Traceable set | Clear |
| 12 | 19.749962 | 18.49900 | 18.49400 | 18.50400 | Traceable set | Clear |
| 14 | 19.750962 | 18.50000 | 18.49500 | 18.50500 | Traceable set | Clear |
| 16 | 19.751962 | 18.50100 | 18.49600 | 18.50600 | Traceable set | Clear |
| 18 | 19.752962 | 18.50200 | 18.49700 | 18.50700 | Traceable set | Clear |
| 20 | 19.753962 | 18.50300 | 18.49800 | 18.50800 | Traceable set | Clear |
| 22 | 19.754962 | 18.50400 | 18.49900 | 18.50900 | Traceable set | Clear |
| 24 | 19.755962 | 18.50500 | 18.50000 | 18.51000 | Traceable set | Clear |
| 26 | 19.756962 | 18.50600 | 18.50100 | 18.51100 | Traceable set | Clear |
| 28 | 19.757962 | 18.50700 | 18.50200 | 18.51200 | Traceable set | Clear |


### Interpretation

Each listed interval fits within the drawing range and the set identity is present throughout. On this fictional instruction the sampled sections clear this diameter check. Preserve the measured conditions and scope of the decision. The table says nothing about unsampled sections, cumulative lead or functional assembly.

## Record B · A single boundary result

This simulated decision sheet uses limits of 18.475 and 18.525 mm and an assigned allowance of 0.005 mm on each reduced result. The planned set diameter is 0.900 mm. An interval wholly inside the inclusive limits clears the point. One wholly beyond lies outside. Overlapping intervals require review. A missing wire identity takes precedence over the calculated decision. The value in such a row is a provisional reconstruction using the planned set.

| Position mm | Raw span mm | Reduced diameter mm | Lower endpoint mm | Upper endpoint mm | Evidence | Decision |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 19.893962 | 18.49300 | 18.48800 | 18.49800 | Traceable set | Clear |
| 2 | 19.894962 | 18.49400 | 18.48900 | 18.49900 | Traceable set | Clear |
| 4 | 19.895962 | 18.49500 | 18.49000 | 18.50000 | Traceable set | Clear |
| 6 | 19.896962 | 18.49600 | 18.49100 | 18.50100 | Traceable set | Clear |
| 8 | 19.897962 | 18.49700 | 18.49200 | 18.50200 | Traceable set | Clear |
| 10 | 19.898962 | 18.49800 | 18.49300 | 18.50300 | Traceable set | Clear |
| 12 | 19.899962 | 18.49900 | 18.49400 | 18.50400 | Traceable set | Clear |
| 14 | 19.900962 | 18.50000 | 18.49500 | 18.50500 | Traceable set | Clear |
| 16 | 19.923962 | 18.52300 | 18.51800 | 18.52800 | Traceable set | Review |
| 18 | 19.902962 | 18.50200 | 18.49700 | 18.50700 | Traceable set | Clear |
| 20 | 19.903962 | 18.50300 | 18.49800 | 18.50800 | Traceable set | Clear |
| 22 | 19.904962 | 18.50400 | 18.49900 | 18.50900 | Traceable set | Clear |
| 24 | 19.905962 | 18.50500 | 18.50000 | 18.51000 | Traceable set | Clear |
| 26 | 19.906962 | 18.50600 | 18.50100 | 18.51100 | Traceable set | Clear |
| 28 | 19.907962 | 18.50700 | 18.50200 | 18.51200 | Traceable set | Clear |


### Interpretation

At 16 mm the value is inside the drawing but the assigned interval reaches beyond the upper boundary. Put this station on review. Check the uncertainty contribution or obtain better evidence before changing the disposition. Taking an extra digit from the same displayed value does not reduce its assigned allowance.

## Record C · A confirmed large section

This simulated decision sheet uses limits of 18.475 and 18.525 mm and an assigned allowance of 0.005 mm on each reduced result. The planned set diameter is 0.875 mm. An interval wholly inside the inclusive limits clears the point. One wholly beyond lies outside. Overlapping intervals require review. A missing wire identity takes precedence over the calculated decision. The value in such a row is a provisional reconstruction using the planned set.

| Position mm | Raw span mm | Reduced diameter mm | Lower endpoint mm | Upper endpoint mm | Evidence | Decision |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 19.818962 | 18.49300 | 18.48800 | 18.49800 | Traceable set | Clear |
| 2 | 19.819962 | 18.49400 | 18.48900 | 18.49900 | Traceable set | Clear |
| 4 | 19.820962 | 18.49500 | 18.49000 | 18.50000 | Traceable set | Clear |
| 6 | 19.821962 | 18.49600 | 18.49100 | 18.50100 | Traceable set | Clear |
| 8 | 19.822962 | 18.49700 | 18.49200 | 18.50200 | Traceable set | Clear |
| 10 | 19.823962 | 18.49800 | 18.49300 | 18.50300 | Traceable set | Clear |
| 12 | 19.824962 | 18.49900 | 18.49400 | 18.50400 | Traceable set | Clear |
| 14 | 19.825962 | 18.50000 | 18.49500 | 18.50500 | Traceable set | Clear |
| 16 | 19.860962 | 18.53500 | 18.53000 | 18.54000 | Traceable set | Outside |
| 18 | 19.827962 | 18.50200 | 18.49700 | 18.50700 | Traceable set | Clear |
| 20 | 19.828962 | 18.50300 | 18.49800 | 18.50800 | Traceable set | Clear |
| 22 | 19.829962 | 18.50400 | 18.49900 | 18.50900 | Traceable set | Clear |
| 24 | 19.830962 | 18.50500 | 18.50000 | 18.51000 | Traceable set | Clear |
| 26 | 19.831962 | 18.50600 | 18.50100 | 18.51100 | Traceable set | Clear |
| 28 | 19.832962 | 18.50700 | 18.50200 | 18.51200 | Traceable set | Clear |


### Interpretation

At 16 mm even the lower end of the interval is larger than the upper drawing limit. Record the outside condition with its signed departure, then route it for disposition under the training procedure. The result identifies a characteristic and a station, not a repair amount or process cause.

## Exercise · A record with missing evidence

This simulated decision sheet uses limits of 18.475 and 18.525 mm and an assigned allowance of 0.005 mm on each reduced result. The planned set diameter is 0.865 mm. An interval wholly inside the inclusive limits clears the point. One wholly beyond lies outside. Overlapping intervals require review. A missing wire identity takes precedence over the calculated decision. The value in such a row is a provisional reconstruction using the planned set.

| Position mm | Raw span mm | Reduced diameter mm | Lower endpoint mm | Upper endpoint mm | Evidence | Decision |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 19.788962 | 18.49300 | 18.48800 | 18.49800 | Traceable set | Clear |
| 2 | 19.789962 | 18.49400 | 18.48900 | 18.49900 | Traceable set | Clear |
| 4 | 19.790962 | 18.49500 | 18.49000 | 18.50000 | Traceable set | Clear |
| 6 | 19.791962 | 18.49600 | 18.49100 | 18.50100 | Traceable set | Clear |
| 8 | 19.792962 | 18.49700 | 18.49200 | 18.50200 | Traceable set | Clear |
| 10 | 19.793962 | 18.49800 | 18.49300 | 18.50300 | Traceable set | Clear |
| 12 | 19.794962 | 18.49900 | 18.49400 | 18.50400 | Traceable set | Clear |
| 14 | 19.795962 | 18.50000 | 18.49500 | 18.50500 | Traceable set | Clear |
| 16 | 19.796962 | 18.50100 | 18.49600 | 18.50600 | Wire ID missing | Hold |
| 18 | 19.797962 | 18.50200 | 18.49700 | 18.50700 | Traceable set | Clear |
| 20 | 19.798962 | 18.50300 | 18.49800 | 18.50800 | Traceable set | Clear |
| 22 | 19.799962 | 18.50400 | 18.49900 | 18.50900 | Traceable set | Clear |
| 24 | 19.800962 | 18.50500 | 18.50000 | 18.51000 | Traceable set | Clear |
| 26 | 19.801962 | 18.50600 | 18.50100 | 18.51100 | Traceable set | Clear |
| 28 | 19.802962 | 18.50700 | 18.50200 | 18.51200 | Traceable set | Clear |


### Worked answer

The interval at 16 mm looks ordinary but its wire set identity is missing. The calculation assumes the planned set. Recover the contemporaneous identifier or repeat under known conditions before deciding. A traceable neighbour on each side cannot establish which set was used for the intervening reading.
