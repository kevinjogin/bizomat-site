---
book: reducing-machine-changeover-time
chapterSlug: move-preparation-outside-the-stop
order: 3
title: "Move preparation outside the stop"
description: "Calculate how much approved preparation fits before the stop and what remains on the stopped path."
draft: false
---

The first twelve minutes on Mara’s original sheet are spent assembling the job pack. The last eight are spent returning the outgoing paperwork to its owner. Both activities have been performed during every stop for years. When Joel asks why, the answer is that the job envelope has always travelled with the outgoing production record.

The team borrows the distinction between internal and external setup from Single Minute Exchange of Die, usually called SMED. Internal work requires the stopped condition. External work can be performed outside it under the approved method. A short label on an activity card is never enough to decide which kind it is.

## Establish eligibility before counting time

For the incoming pack, list what must be known before preparation begins. The order must be firm, the revision confirmed and the person preparing the pack available. Ask the owner of the release procedure which checks must stay with the stop. In this example the preparation can move and the mandatory confirmation remains in the common opening.

For the outgoing record, find the person who will accept it after restart. Check whether the record is needed to clear the new job. Here a separate copy satisfies the required handover and an assigned clerk can finish the filing later. If that arrangement falls through, leave the eight minutes in the stop.

## Count the time actually available

The baseline is sixty minutes to readiness. After removing twelve eligible minutes at the front and eight at the back, forty remain. These forty include the opening, the two packages still in sequence and the common close. They are the shortest possible stop under this particular division of work.

On Tuesday the order becomes firm eight minutes before the last good carton. The clerk begins immediately. Four minutes of preparation remain when the stop starts. Add those four to forty for a stop of 44 minutes. The saving is sixteen minutes. The clerk still does the full twelve minutes of work.

## Ask what interrupts the window

Suppose the order is firm twenty minutes early but the clerk spends the first fifteen closing another job. There are only five usable minutes. Seven spill into the stop and the result is 47. Entering twenty in the calculator would predict forty and leave the next order seven minutes behind before trials even begin.

For a preparation task that must be completed in one uninterrupted session, two short gaps may be useless. The worksheet assumes divisible preparation with no restart penalty. If the site requires an uninterrupted check, model that check as a separate block and keep it inside until a suitable window exists.

## Close the labour record

Walk forward to the next job. The clerk who took the outgoing paperwork may now be the person needed to prepare the following pack. Put both commitments on the shift sheet and see whether they overlap. An attractive result for one change can create a late start for its neighbour.

Keep the original labour total beside the revised elapsed time. Capture any additional copying, communication or verification as new work. The evidence for improvement is a shorter observed stop with the required work accounted for and a feasible owner for every activity outside it.

Calculate the stopped time remaining after approved preparation and follow-up move outside the stop. See the [BIZOMAT guide](/tools/smed-changeover-analysis/) for the inputs and use the [calculator](/tools/?tool=smed-changeover-analysis) to check the applicable step.

Review the preceding method in [Rebuild the observed stop](/reados/publications/reducing-machine-changeover-time/rebuild-the-observed-stop/).

```figure
type: layers
title: From eligible work to spill into stop
caption: Calculate how much approved preparation fits before the stop and what remains on the stopped path.
- Record | Eligible work
- Calculate | Available lead
- Check | Spill into stop
```

```figure
type: svg
title: Advance window
caption: Stopped minutes against lead min in the advance window worksheet. Lines connect simulated observations.
alt: The plotted values range from 40.00000 to 52.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Stopped minutes</text>
<text class="txs" x="3" y="70">53.44</text>
<text class="txs" x="3" y="178">38.56</text>
<text class="txs" x="82" y="193">0.0</text>
<text class="txs" x="388" y="193">24.0</text>
<text class="txs" x="172" y="220">Lead min</text>
<path class="la" d="M90.00 77.45 L104.58 84.71 L119.17 91.97 L133.75 99.23 L148.33 106.48 L162.92 113.74 L177.50 121.00 L192.08 128.26 L206.67 135.52 L221.25 142.77 L235.83 150.03 L250.42 157.29 L265.00 164.55 L279.58 164.55 L294.17 164.55 L308.75 164.55 L323.33 164.55 L337.92 164.55 L352.50 164.55 L367.08 164.55 L381.67 164.55 L396.25 164.55 L410.83 164.55 L425.42 164.55 L440.00 164.55"/>
<circle class="bxa" cx="90.00" cy="77.45" r="3"/>
<circle class="bxa" cx="104.58" cy="84.71" r="3"/>
<circle class="bxa" cx="119.17" cy="91.97" r="3"/>
<circle class="bxa" cx="133.75" cy="99.23" r="3"/>
<circle class="bxa" cx="148.33" cy="106.48" r="3"/>
<circle class="bxa" cx="162.92" cy="113.74" r="3"/>
<circle class="bxa" cx="177.50" cy="121.00" r="3"/>
<circle class="bxa" cx="192.08" cy="128.26" r="3"/>
<circle class="bxa" cx="206.67" cy="135.52" r="3"/>
<circle class="bxa" cx="221.25" cy="142.77" r="3"/>
<circle class="bxa" cx="235.83" cy="150.03" r="3"/>
<circle class="bxa" cx="250.42" cy="157.29" r="3"/>
<circle class="bxa" cx="265.00" cy="164.55" r="3"/>
<circle class="bxa" cx="279.58" cy="164.55" r="3"/>
<circle class="bxa" cx="294.17" cy="164.55" r="3"/>
<circle class="bxa" cx="308.75" cy="164.55" r="3"/>
<circle class="bxa" cx="323.33" cy="164.55" r="3"/>
<circle class="bxa" cx="337.92" cy="164.55" r="3"/>
<circle class="bxa" cx="352.50" cy="164.55" r="3"/>
<circle class="bxa" cx="367.08" cy="164.55" r="3"/>
<circle class="bxa" cx="381.67" cy="164.55" r="3"/>
<circle class="bxa" cx="396.25" cy="164.55" r="3"/>
<circle class="bxa" cx="410.83" cy="164.55" r="3"/>
<circle class="bxa" cx="425.42" cy="164.55" r="3"/>
<circle class="bxa" cx="440.00" cy="164.55" r="3"/>
```

## Record A · Advance window

Locate the shortest advance window that meets the 45 minute target. Then identify the last extra minute of advance preparation that changes the stop.

| Lead min | Prep | Later | Keep | Spill | Stopped | Saved | Target 45 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 12 | 8 | 40 | 12 | 52 | 8 | Miss |
| 1 | 12 | 8 | 40 | 11 | 51 | 9 | Miss |
| 2 | 12 | 8 | 40 | 10 | 50 | 10 | Miss |
| 3 | 12 | 8 | 40 | 9 | 49 | 11 | Miss |
| 4 | 12 | 8 | 40 | 8 | 48 | 12 | Miss |
| 5 | 12 | 8 | 40 | 7 | 47 | 13 | Miss |
| 6 | 12 | 8 | 40 | 6 | 46 | 14 | Miss |
| 7 | 12 | 8 | 40 | 5 | 45 | 15 | Met |
| 8 | 12 | 8 | 40 | 4 | 44 | 16 | Met |
| 9 | 12 | 8 | 40 | 3 | 43 | 17 | Met |
| 10 | 12 | 8 | 40 | 2 | 42 | 18 | Met |
| 11 | 12 | 8 | 40 | 1 | 41 | 19 | Met |
| 12 | 12 | 8 | 40 | 0 | 40 | 20 | Met |
| 13 | 12 | 8 | 40 | 0 | 40 | 20 | Met |
| 14 | 12 | 8 | 40 | 0 | 40 | 20 | Met |
| 15 | 12 | 8 | 40 | 0 | 40 | 20 | Met |
| 16 | 12 | 8 | 40 | 0 | 40 | 20 | Met |
| 17 | 12 | 8 | 40 | 0 | 40 | 20 | Met |
| 18 | 12 | 8 | 40 | 0 | 40 | 20 | Met |
| 19 | 12 | 8 | 40 | 0 | 40 | 20 | Met |
| 20 | 12 | 8 | 40 | 0 | 40 | 20 | Met |
| 21 | 12 | 8 | 40 | 0 | 40 | 20 | Met |
| 22 | 12 | 8 | 40 | 0 | 40 | 20 | Met |
| 23 | 12 | 8 | 40 | 0 | 40 | 20 | Met |
| 24 | 12 | 8 | 40 | 0 | 40 | 20 | Met |


### Interpretation

Seven minutes of advance time leave five on the stopped path and bring the result to 45. The twelfth minute removes the last preparation spill. Every additional minute shown leaves the stop at forty. The original eight minute window therefore meets the target with one minute to spare.

## Record B · Smaller kit

Only six minutes of the original preparation can now move. What happened to the other six and why does the target remain out of reach?

| Lead min | Prep | Later | Keep | Spill | Stopped | Saved | Target 45 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 6 | 8 | 46 | 6 | 52 | 8 | Miss |
| 1 | 6 | 8 | 46 | 5 | 51 | 9 | Miss |
| 2 | 6 | 8 | 46 | 4 | 50 | 10 | Miss |
| 3 | 6 | 8 | 46 | 3 | 49 | 11 | Miss |
| 4 | 6 | 8 | 46 | 2 | 48 | 12 | Miss |
| 5 | 6 | 8 | 46 | 1 | 47 | 13 | Miss |
| 6 | 6 | 8 | 46 | 0 | 46 | 14 | Miss |
| 7 | 6 | 8 | 46 | 0 | 46 | 14 | Miss |
| 8 | 6 | 8 | 46 | 0 | 46 | 14 | Miss |
| 9 | 6 | 8 | 46 | 0 | 46 | 14 | Miss |
| 10 | 6 | 8 | 46 | 0 | 46 | 14 | Miss |
| 11 | 6 | 8 | 46 | 0 | 46 | 14 | Miss |
| 12 | 6 | 8 | 46 | 0 | 46 | 14 | Miss |
| 13 | 6 | 8 | 46 | 0 | 46 | 14 | Miss |
| 14 | 6 | 8 | 46 | 0 | 46 | 14 | Miss |
| 15 | 6 | 8 | 46 | 0 | 46 | 14 | Miss |
| 16 | 6 | 8 | 46 | 0 | 46 | 14 | Miss |
| 17 | 6 | 8 | 46 | 0 | 46 | 14 | Miss |
| 18 | 6 | 8 | 46 | 0 | 46 | 14 | Miss |
| 19 | 6 | 8 | 46 | 0 | 46 | 14 | Miss |
| 20 | 6 | 8 | 46 | 0 | 46 | 14 | Miss |
| 21 | 6 | 8 | 46 | 0 | 46 | 14 | Miss |
| 22 | 6 | 8 | 46 | 0 | 46 | 14 | Miss |
| 23 | 6 | 8 | 46 | 0 | 46 | 14 | Miss |
| 24 | 6 | 8 | 46 | 0 | 46 | 14 | Miss |


### Interpretation

The six minutes stay inside retained work, which is now 46. Once the advance window covers all six eligible minutes, further lead time has nothing left to move. The shortest result in this sheet misses the target by one. Revisit the method or the planning promise instead of asking for an earlier start.

## Exercise · Follow up stays

The person who would receive the follow-up work is unavailable. Retain that work inside the stop. Find the best achievable setup in the sheet and explain the effect on the production plan.

| Lead min | Prep | Later | Keep | Spill | Stopped | Saved | Target 45 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 12 | 0 | 48 | 12 | 60 | 0 | Miss |
| 1 | 12 | 0 | 48 | 11 | 59 | 1 | Miss |
| 2 | 12 | 0 | 48 | 10 | 58 | 2 | Miss |
| 3 | 12 | 0 | 48 | 9 | 57 | 3 | Miss |
| 4 | 12 | 0 | 48 | 8 | 56 | 4 | Miss |
| 5 | 12 | 0 | 48 | 7 | 55 | 5 | Miss |
| 6 | 12 | 0 | 48 | 6 | 54 | 6 | Miss |
| 7 | 12 | 0 | 48 | 5 | 53 | 7 | Miss |
| 8 | 12 | 0 | 48 | 4 | 52 | 8 | Miss |
| 9 | 12 | 0 | 48 | 3 | 51 | 9 | Miss |
| 10 | 12 | 0 | 48 | 2 | 50 | 10 | Miss |
| 11 | 12 | 0 | 48 | 1 | 49 | 11 | Miss |
| 12 | 12 | 0 | 48 | 0 | 48 | 12 | Miss |
| 13 | 12 | 0 | 48 | 0 | 48 | 12 | Miss |
| 14 | 12 | 0 | 48 | 0 | 48 | 12 | Miss |
| 15 | 12 | 0 | 48 | 0 | 48 | 12 | Miss |
| 16 | 12 | 0 | 48 | 0 | 48 | 12 | Miss |
| 17 | 12 | 0 | 48 | 0 | 48 | 12 | Miss |
| 18 | 12 | 0 | 48 | 0 | 48 | 12 | Miss |
| 19 | 12 | 0 | 48 | 0 | 48 | 12 | Miss |
| 20 | 12 | 0 | 48 | 0 | 48 | 12 | Miss |
| 21 | 12 | 0 | 48 | 0 | 48 | 12 | Miss |
| 22 | 12 | 0 | 48 | 0 | 48 | 12 | Miss |
| 23 | 12 | 0 | 48 | 0 | 48 | 12 | Miss |
| 24 | 12 | 0 | 48 | 0 | 48 | 12 | Miss |


### Worked answer

With all twelve minutes prepared outside, the original sixty still includes the eight minutes that must remain. The best stop is 48. The gap to the target is three. Report the unavailable resource alongside the result. An instruction to put the eight minutes after restart without an owner would make the schedule look feasible on paper alone.
