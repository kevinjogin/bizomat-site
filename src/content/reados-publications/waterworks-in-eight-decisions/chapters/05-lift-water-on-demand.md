---
book: waterworks-in-eight-decisions
chapterSlug: lift-water-on-demand
order: 5
title: "Specify what the pump must lift"
description: "Use the history of mine drainage to distinguish pump duty, hydraulic power and input energy, then test a modern comparison against a system curve."
draft: false
---

A mine can have excellent engines and still flood. The question for a shift supervisor is whether enough water has left the sump before the next inflow arrives. The maker’s description of the engine answers only part of that question. A discharge measurement, a lift and a time together say what the installation accomplished.

In the Newcomen engine, condensation reduced the pressure beneath a piston and atmospheric pressure supplied the working stroke. A beam linked the piston to pump rods. Kirby and colleagues describe how an engine devoted to mine drainage could do valuable work without first producing continuous rotary motion. This matters when reading an old drawing. A reader searching only for a rotating drive shaft could overlook the machine’s useful output.

## Start at the water

This is an illustration. A branch of Mill Reach has a sump that collects 7.2 cubic metres over an hour. Clearing that volume continuously requires 2 litres per second. Lifting it through a net static height of 6 metres gives a minimum hydraulic output of 117.72 watts. Over one hour the water has gained about 424 kilojoules of gravitational potential energy. These values assume the same density and gravity used at the wheel.

The wheel considered previously delivers roughly 14.7 watts under its baseline assumptions. Even a lossless transmission would leave a substantial power deficit. Observing that the wheel can lift a small bucket proves very little about clearing the sump at the required rate. Reduce the rate enough and the same available power may lift water successfully while the sump level continues to climb.

## Translate a historical question into a modern test

For a modern centrifugal pump, add the losses along the delivery path and find the intersection of pump and system curves. The [Pump Operating Point tool](/tools/?tool=pump-operating-point) models a quadratic pump curve and a system curve derived from static head and a known duty point. Its efficiency estimate depends on the supplied best-efficiency data. Use it for the centrifugal comparison. A reciprocating mine pump requires an account of stroke displacement, strokes per minute and delivery losses.

For a hand check, suppose a modern pump produces 10 metres at zero flow and 8 metres at 2 litres per second. The system requires 6 metres statically and 8 metres at 2 litres per second. The two curves meet at the specified common point. If someone substitutes the static head of 6 metres when calculating shaft demand at this operating point, the omitted 2 metres represents energy dissipated in the path. At 2 litres per second that omission amounts to 39.24 watts of hydraulic output.


## A beam is part of the explanation

A drawing of a pumping engine invites the reader to follow the moving end of the beam. To understand the duty, continue down the rods to the pump and then up the delivery path to the discharge. Energy can be lost along that entire chain. A statement about engine strokes per minute is an observation at one link. It needs displacement per effective stroke and a delivery fraction before it becomes an estimate of water removed. It also needs elapsed operating time before it can describe a day's service.

For a fictional displacement pump delivering 12 litres per effective stroke, ten effective strokes each minute would deliver 120 litres per minute or 2 litres per second. If only nine strokes out of every ten fill and discharge as assumed, the time-average output is 1.8 litres per second. An observer watching only the walking beam might report ten strokes and miss the loss. Compare the tank inflow or measured discharge over the same interval with the mechanical tally. Record what counts as a stroke so that a return movement is not inadvertently counted as another delivery.

## Follow a pump through a stoppage

A sump receives water while the machinery is idle. Restarting at exactly the average inflow will hold the sump at its new elevated level; it will not restore the opening condition. Suppose the pump stops for fifteen minutes at the Mill Reach inflow rate. The accumulated volume is 1.8 cubic metres. After restart, a delivery rate of 3 litres per second exceeds the incoming 2 by only 1 litre per second. Removing the backlog therefore takes half an hour. A recovery estimate made by dividing accumulated volume by the full pump rate would ignore continuing inflow.

Keep the intake and discharge levels under observation throughout that recovery. As the sump falls, the static lift may increase. The pump's actual delivery can respond to that changing head. The half-hour calculation assumes a fixed rate and is best read as a first estimate. The trend over the first few minutes will tell the operator whether the assumption is reasonable. A series of timestamped level readings gives a future historian better evidence than a single entry saying pumping resumed.

## Distinguish the source of motive power

A pump can stand beside a wheel, an atmospheric engine or an electric motor. The word pump identifies what is done to the water. It says little about the source of work. In the Marly works described by Kirby and colleagues, waterwheels and many pumps formed a staged installation to supply water uphill. Counting the stages gives insight into the physical organisation of the lift. It does not make each stage an independent source of energy. A maintenance difficulty in one part of the chain could limit what arrived at the top.

Compare a staged installation with two independent pumps each drawing from the same sump. In the staged case, a transfer between levels links operations. Water reaching an intermediate basin can accumulate if the next stage stops. In the parallel case, either pump may be able to contribute directly to final discharge. Counting two pumps in a drawing does not reveal which arrangement is present. Follow each delivery pipe before making a statement about redundancy.

## Keep a modern analogy within its limits

A centrifugal pump curve expresses an operating relationship under specified conditions. Its shut-off head occurs at zero delivered flow. Reading that value as the normal lifting capacity at any flow would predict impossible combinations of duty. The case deliberately uses a common duty point that can be checked without sophisticated software. Verify that both curves give 8 metres there before attempting to interpret the calculated efficiency.

When reporting the result, distinguish water power from absorbed power. At 8 metres and 2 litres per second the water receives 156.96 watts. If a model assumes 60 per cent pump efficiency there, the required mechanical input at the pump is about 262 watts. Electric input at the supply would additionally depend on the drive. Applying a modern centrifugal efficiency assumption to an atmospheric beam engine would give the historical equipment an unjustified performance rating. Keep the modern calculation clearly labelled as a comparison.

## Read a fuel account without assigning an imaginary efficiency

A mine owner can know how much fuel was bought and still have a poor estimate of engine efficiency. The account may include fuel for workshop heat, periods of raising steam before the first delivery, or multiple engines sharing a stockpile. A contract can specify a fuel grade while deliveries vary. Before dividing water work by purchased fuel energy, identify the stock boundary and time interval. The more remote a modern estimate is from the original measurement, the more important it is to preserve intermediate quantities.

Consider an engine operating intermittently. During a one-hour trial it delivers water for 40 minutes at 3 litres per second and remains idle for the other 20 minutes. Its total delivery is 7.2 cubic metres. The average across the shift is 2 litres per second. Reporting the active rate as the shift rate gives a 50 per cent overstatement. Reporting the shift rate as the instantaneous capacity understates what the delivery pipe carried while running. Both numbers are valuable if their time bases are visible.

What if the operator counts cycles rather than minutes? Suppose a tally indicates 500 delivery strokes in the trial and the measured discharge is 7.2 cubic metres. The observed average delivery per stroke is 14.4 litres. Comparing that with a geometric displacement requires the correct working end of the pump and the actual stroke length. A beam motion recorded at the engine end may differ from that at the pump rod if the lever arms differ. Measure or document the linkage geometry before assigning a discrepancy to leakage.

## Inspect a claim about the advantage of staging

Dividing a total lift into stages changes the pressures and arrangements that each stage must handle. In the ideal water-energy calculation, lifting a fixed volume through three successive 2 metre stages requires the same gravitational energy as lifting it through a single 6 metre stage. Actual installations can differ greatly in losses, accessibility, reliability and intermediate storage. Describe those potential advantages or disadvantages explicitly. A claim that the total ideal energy falls simply because there are more stages fails the most elementary balance.

Introduce a fictional intermediate basin between the first and second stages. If the first delivers 2 litres per second and the second removes 1.5, the basin accumulates 0.5 litres per second. Over half an hour the imbalance is 0.9 cubic metres. If free space is smaller, an overflow, shutdown or altered operating rate must occur before the interval ends. The two-stage scheme can continue delivering at the top while its intermediate basin quietly moves toward a limit. That is a warning about what an observer stationed at a single outlet can infer.

A maintenance historian might discover a repair ledger with repeated attention to one stage. Higher repair expenditure does not by itself prove that stage was mechanically inferior. It might be the only stage whose accounts survived, the one serving the greatest duty, or the one whose failure interrupted a particularly important service. Compare operating hours, spare holdings and the consequences of failure. Evidence about expenditure has to be translated into a like-for-like comparison before it can sustain a claim about reliability.

## Distinguish reserve capacity from a spare machine

Two pumps appear in the town drawing. One can deliver 2 litres per second at the required head. The other can deliver 1 litre per second at that head. If the larger unit fails, the smaller one can keep some water moving, but it cannot meet a steady inflow of 2 litres per second. During one hour of such operation the sump would gain 3.6 cubic metres. A label reading spare pump is therefore incomplete as a service promise. State which performance can be sustained and for how long the store can absorb the difference.

Conversely, a smaller pump may be perfectly adequate for dry-weather inflow. The correct question is whether the reserve can sustain the named duty under the named conditions. A historian comparing two periods should look for changes in inflow and operating expectations, not just machine additions. A once-adequate reserve can become inadequate as the works expands, even if its condition remains excellent. The machine's performance may be stable while the definition of acceptable service changes.

## Prepare the shift comparison

A fair comparison of the wheel, beam engine and centrifugal example should give a common row for delivered water, static lift and time interval. Add a row for energy supplied and identify where it is measured. Record the kind of motion available at the drive, the practical requirement during a stoppage and the evidence behind each number. Blank entries are informative. If one machine has a well-documented discharge but no trustworthy input-energy record, compare its service duty and leave efficiency open.

For the demonstration, calculate the lowest possible energy delivered to 7.2 cubic metres raised through 6 metres. The result is the same whether the lift takes one hour or a succession of short runs. The required rate of work during those runs changes. A source capable of providing the total daily energy might still be unable to meet the required peak power. A careful exhibit can show this distinction with two clocks and one vessel, giving visitors a way to interpret why similar-looking pumps could meet very different needs.

```figure
type: compare
title: Two boundaries for pump head
caption: Read these quantities with the assumptions in the worked case.
- Static lift | 6 m | 117.72 W at 2 L/s
- Operating head | 8 m | 156.96 W at 2 L/s
```

```figure
type: compare
title: Pair the water record with the drive record
caption: Use the two records together when testing the explanation.
- Water measurement | Discharge and lift
- Input measurement | Work supplied over the same time
```

## Exercise
The pump can operate only half of every hour while inflow remains steady. It must deliver 4 litres per second while operating to clear the same 7.2 cubic metres each hour. The sump needs room for at least 3.6 cubic metres accumulating during the idle half-hour. Check the new operating head at 4 litres per second. Doubling the required flow alone does not establish that the installed pump can provide it.
