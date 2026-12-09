---
book: inspecting-a-bolt-circle
chapterSlug: find-the-widest-pair
order: 4
title: "Find the widest available pair"
description: "Use station intervals to distinguish true diameters on even rings from the widest possible chords on odd rings and incomplete samples."
draft: false
---

A note clipped to a seven-hole sample says “measure opposite plugs”. An inspector following that instruction will have to invent part of the method. No hole sits exactly opposite any other hole on a regular seven-hole circle.

This is an illustration. Wattle Creek keeps its original eight-hole display plate and several independent teaching coupons with different hole counts. All use the same 100 mm nominal pitch diameter and 8 mm plugs in this investigation. The coupons let students discover why a sound instruction for the production plate can fail when copied to a related part.

```figure
type: svg
title: A seven-hole ring has two far partners
alt: Two chords run from H1 to H4 and H5 on opposite sides of the empty diametral position.
caption: Both solid chords have the same length. The dashed diameter misses the hole centres at its far end.
viewbox: 0 0 420 260
body:
<circle class="lf dsh" cx="144.00" cy="138.00" r="91"/>
<circle class="bxa" cx="144.00" cy="138.00" r="3"/>
<circle class="bxa" cx="235.00" cy="138.00" r="4"/>
<circle class="bxa" cx="200.74" cy="66.85" r="4"/>
<circle class="bxa" cx="123.75" cy="49.28" r="4"/>
<circle class="bxa" cx="62.01" cy="98.52" r="4"/>
<circle class="bxa" cx="62.01" cy="177.48" r="4"/>
<circle class="bxa" cx="123.75" cy="226.72" r="4"/>
<circle class="bxa" cx="200.74" cy="209.15" r="4"/>
<path class="la" d="M235.00 138.00L62.01 98.52"/>
<path class="la" d="M235.00 138.00L62.01 177.48"/>
<path class="lf dsh" d="M53.00 138.00L235.00 138.00"/>
<text class="txs" x="242.0" y="141.0">H1</text>
<text class="txs" x="24.0" y="92.0">H4</text>
<text class="txs" x="24.0" y="191.0">H5</text>
```

## Count intervals around the circle

Starting at H1, stepping to H2 crosses one interval. Starting at H1 and ending at H3 crosses two. If a note says “skip a hole” it describes the second situation. If it says “two holes apart”, readers may count the endpoints differently. Record both identifiers and the number of intervals. For a ring with numbered stations the two routes round the ring reach the same chord. A forward count of six on eight stations gives the same straight length as a backward count of two.

The included minor angle is the smaller interval count multiplied by the step angle. The chord grows as that angle increases from zero to half a turn. Beyond half a turn the complementary route gives the same straight length. This is why measuring H1 to H8 on the original plate gives the adjacent span even though the labels differ by seven.

An even count admits a step of exactly half the count. The centre chord is then a diameter. Odd counts stop half a station short. On a seven-hole pattern H1 to H4 and H1 to H5 have equal maximum length. They lean to opposite sides of the missing diametral line. Taking the average of their lengths does not turn that length into a diameter.

## Understand what a widest-span check covers

For any regular n-hole ring let k be the smaller number of steps. The predicted outside span is d plus D times sin(k times 180 degrees divided by n), where d is the common plug diameter and D is the pitch diameter. Choose k as the whole number part of n divided by two to obtain the widest available pair. For an odd count the sine factor is below one and its effect becomes smaller as the count increases. It never becomes exactly one for a finite odd count.

Consider the limit with just three stations. They make an equilateral triangle. Its side is clearly shorter than the diameter of the circle through its corners. The outside span over two plugs adds the plug diameter to that side length. A technician who subtracts only the plug diameter from the measured maximum would report the triangle side as the circle diameter. Sketching the three-station case makes the fault visible before it becomes a subtle error on a thirteen-station part.

A widest pair can also be awkward when the reference face has a raised boss or an edge feature in the measurement path. The geometric maximum and the practical maximum accessible on a particular setup need separate entries. For the eight-hole plate a chosen three-step reading may be perfectly usable with the correct three-step factor even though a four-step chord would be longer. Record the physical restriction that led to the choice so a future inspector can evaluate a change of instrument.

## Show the pairing before showing a number

Draw the ring as a clock face seen from the marked side. Circle the two measured holes and place a tick in every interval you cross on the shorter path. Label the diametral line separately when there is one. An empty position on the far side of an odd ring is useful evidence. Filling it with a dot because the sketch looks more symmetrical silently changes the model.

The check for an eight-hole plate with one missing plug is different from the check for a seven-hole regular ring. Missing a plug removes a measurement opportunity. It does not change the original pitch angle. Check the drawing and inspect the part before decreasing the count in a calculator. A blocked hole, absent pin or inaccessible station must remain in the station map with an explanation.

Finally, ask what a good widest reading rules out. On the regular model it challenges the diameter along one chord. It does not test every other chord, and on its own it cannot reveal a rigid change of centre or clocking. A damaged local hole outside the chosen pair can escape the reading entirely. Write the identifiers next to the conclusion so that its coverage remains visible.

## A family of teaching coupons

Read each line as a separate regular coupon, with 100 mm pitch diameter and 8 mm equal plugs. The shortfall is the difference between a true 100 mm centre diameter and the longest available centre chord. The station pair is one valid choice; odd counts permit an equally long pair on the other side of the diametral line.
| Count | Steps | Named pair | Included angle in degrees | Widest over plugs | Shortfall | Pair type |
| --- | --- | --- | --- | --- | --- | --- |
| 3 | 1 | H1 to H2 | 120.000 | 94.603 | 13.397 | near opposite |
| 4 | 2 | H1 to H3 | 180.000 | 108.000 | 0.000 | diametral |
| 5 | 2 | H1 to H3 | 144.000 | 103.106 | 4.894 | near opposite |
| 6 | 3 | H1 to H4 | 180.000 | 108.000 | 0.000 | diametral |
| 7 | 3 | H1 to H4 | 154.286 | 105.493 | 2.507 | near opposite |
| 8 | 4 | H1 to H5 | 180.000 | 108.000 | 0.000 | diametral |
| 9 | 4 | H1 to H5 | 160.000 | 106.481 | 1.519 | near opposite |
| 10 | 5 | H1 to H6 | 180.000 | 108.000 | 0.000 | diametral |
| 11 | 5 | H1 to H6 | 163.636 | 106.982 | 1.018 | near opposite |
| 12 | 6 | H1 to H7 | 180.000 | 108.000 | 0.000 | diametral |
| 13 | 6 | H1 to H7 | 166.154 | 107.271 | 0.729 | near opposite |
| 14 | 7 | H1 to H8 | 180.000 | 108.000 | 0.000 | diametral |

Notice that increasing the hole count from eight to nine makes the maximum physical span shorter, even though the number of possible measurements increases. Increasing the count from nine to ten restores the exact diameter pair. Within the odd-count family the shortfall falls progressively as the nearest available centre approaches the diametral line. Across the combined family parity matters more than a simple increasing trend.

Compare the seven-hole and the fourteen-hole coupons. The stations on the seven-hole coupon align with every other station on the fourteen-hole coupon if the origin and phase agree. The fourteen-hole coupon contains an additional opposite station that the seven-hole coupon lacks. This is an effective sketch to explain why doubling the number of positions changes what can be measured directly.

Suppose two adjacent holes on an eight-position part cannot accept plugs because a teaching insert covers them. Draw the original eight positions, cross out the inaccessible ones and enumerate accessible pairs. One or more exact diameter pairs may still be available. Re-entering the part as a regular six-hole ring misrepresents both its step angle and the set of accessible chords.

```figure
type: layers
title: Two ways to reach the far side
caption: The distinction depends on the number of intervals in half a turn.
- Eight stations | Four intervals reach H5 exactly opposite H1
- Seven stations | Three intervals reach H4 short of the diameter
- Second choice | H5 on the seven-hole ring is equally far from H1
```

```figure
type: layers
title: Missing is different from odd
caption: Preserve the drawing station count even when a plug is absent.
- Design count | Defines angular pitch
- Accessible list | Defines which pairs can be read
- Pair selection | Defines the angle in the chord equation
```

## Name the usable pairs on a partially covered plate

The teaching team covers H2 and H6 on the original eight-hole plate. Write down the four exact diameter pairs before removing any from the list. They are H1 with H5, H2 with H6, H3 with H7 and H4 with H8. The cover blocks both ends of one of those pairs and leaves three usable diameter pairs. The number of accessible holes is six, but their angles around the circle are uneven. A regular six-station calculation would use a sixty-degree pitch, which this part never had.

Consider a different cover extending over four consecutive stations H5 through H8. Only H1 through H4 remain available. The longest accessible chord now joins H1 and H4. Its included angle is 135 degrees and the centre chord is approximately 92.388 mm. Adding the 8 mm plug diameter gives 100.388 mm. Someone judging the result by whether it looks close to a round 100 may call it the diameter. Its numerical proximity to the pitch diameter is a coincidence produced by the plug diameter and the selected chord.

The same reasoning applies to a gap that was present in the drawing from the start. A design may specify seven holes at eight equal index positions with one station deliberately absent for keying. It is an incomplete eight-position pattern. A drawing specifying seven equally spaced holes around the full circle describes a different component. A part list giving only the number seven cannot resolve this distinction. The inspection method must follow the angular definition on the approved drawing.

## Use complementary paths to catch bookkeeping errors

For an odd ring, two equally long routes may seem to exist to a single far station. Distinguish separate station pairs from separate ways of counting. On seven positions, H1 to H4 crosses three positive intervals or four negative intervals. These are routes to the same endpoint. H1 to H5 is a different pair whose shorter route crosses three negative intervals. Its ideal chord has the same length but occupies a different position. A local movement at H4 affects only the first of these two far-pair readings if H1 and H5 stay fixed.

List all unordered pairs when designing coverage for an unfamiliar ring. With n labelled stations, there are n times n minus one divided by two distinct pairs, meaning the product n times (n minus one) is halved. On an eight-station ring this gives 28. Eight are one-step chords, eight are two-step, eight are three-step and four are diameters. A list of eight diameter readings that includes H1 to H5 and H5 to H1 has repeated pairs. Reversing the reading can test handling, but it does not increase the number of geometrically distinct pairs.

On a seven-station ring there are 21 pairs. Seven have one step, seven have two and seven have three. Counting the expected number in each family is a good check on a software worksheet. Sorting by distance alone can mix families if a real part has large local errors. Assign the family from the recorded station identifiers first, then analyse measured lengths within that family. This preserves the connection between a suspicious value and the actual pair that produced it.

## State the reach needed for the actual pair

Before booking an instrument, write the expected outside size for the accessible pair rather than the nominal pitch diameter alone. On the eight-station example a diametral outside measurement requires room for 108 mm between contacts and sufficient clearance around the boss. A shorter adjacent pair needs only about 46.268 mm of opening, although its contacts lie at an oblique angle. Checking opening and physical access as separate conditions can prevent a return trip to the bench with an instrument that fits the number on paper but cannot reach the plugs on the part.

## Exercise and worked answer

A nine-position teaching ring has pitch diameter 120 mm and common plug diameter 6 mm. H1 is fixed as the reference. Identify the two widest partner stations, calculate their ideal outside span, and explain what to do if the first partner cannot accept a plug. A second drawing calls for eight holes on nine original index positions with H5 deliberately absent. State how this changes the pairing calculation.

Four steps on the nine-position ring cover 160 degrees. H5 lies four positive intervals from H1 and H6 lies four negative intervals from H1. The centre chord is 120 times sine of 80 degrees, about 118.177 mm. The outside span is therefore 124.177 mm. Subtracting the 6 mm plug diameter alone would recover 118.177 mm, which is short of the 120 mm pitch diameter. Dividing that chord by the sine factor recovers the diameter under the regular-position assumption.

Where H5 cannot accept a plug, H6 still provides the same nominal widest span with H1. Identify the substitution in the inspection record because a local defect at H5 has now gone unobserved. On the second drawing the angular step remains forty degrees despite only eight holes being present. Use the nine-position station map, mark H5 absent by design and measure H1 to H6 if access permits. Labelling it a regular eight-hole ring and using a half-turn calculation would misinterpret a deliberately asymmetric component.
