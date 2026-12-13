---
book: managing-the-maintenance-backlog
chapterSlug: measure-the-ready-backlog
order: 1
title: "Measure the ready backlog"
description: "Turn remaining estimates into weeks of ready work and distinguish cover from clearance time."
draft: false
---

At the Friday planning meeting Priya is asked when the workshop will catch up. The planner says three weeks. The supervisor says twelve. They point to the same three hundred hours on the same report. Priya draws a line through the middle of a blank page and asks each person to show what happens on Monday.

This is an illustration. The workshop maintains a group of packing cells. Most requests arrive as short descriptions. One says a label problem keeps returning. Another refers to a visit already arranged with a contractor. A third is a duplicate of the first, raised by the afternoon shift.

```figure
type: svg
title: Outstanding labour
caption: Illustrative labour hours. Each bar uses the same scale.
alt: Approved hours 300, Ready 240, Blocked 60.
viewbox: 0 0 500 225
body:
<text class="txs" x="10" y="35">Approved hours</text>
<path class="la" d="M180 31h235.00"/>
<text class="txs" x="430" y="35">300</text>
<text class="txs" x="10" y="85">Ready</text>
<path class="la" d="M180 81h188.00"/>
<text class="txs" x="430" y="85">240</text>
<text class="txs" x="10" y="135">Blocked</text>
<path class="la" d="M180 131h47.00"/>
<text class="txs" x="430" y="135">60</text>
```

## Establish what the workshop still owes

Start with approved work and a time of observation. Match duplicates using the equipment identifier, reported symptom and work history. Keep the original reports linked to one authorised order. Two similar symptoms on different cells can require separate work, so a text match alone is poor evidence for deletion.

For each open order ask the tradesperson for remaining labour. A job originally estimated at ten hours may have consumed eight and still require five after inspection. Subtracting actuals from the estimate would show two hours. Keep the original ten for estimating feedback and use five in the current queue.

## Decide which hours could actually start

The reconciled list contains three hundred remaining hours. Sixty wait for access, parts or an approved method. A job waiting on two things still contributes its remaining hours once. Assign a person and a review date to each missing condition. The other 240 hours are ready for this particular trade.

Eighty usable hours each week give three weeks of ready cover. That answers a useful question about the work available if no more becomes ready. The supervisor has seen another sixty hours enter the ready list every week. After one week the balance will be 220. After two it will be two hundred. Each week removes only twenty hours from the opening burden.

## Choose a number for the decision

Use cover to judge whether the next roster has enough executable work. Use net clearance to discuss how long a reduction programme might take. With arrivals equal to capacity, give the manager the expected closing balance and explain why a clearance date cannot be promised. Review both rates after any shutdown or change of product mix.

Check both ready cover and clearance after allowing for new work. See the [BIZOMAT guide](/tools/maintenance-backlog/) for the inputs and use the [calculator](/tools/?tool=maintenance-backlog) to check the applicable step.

```figure
type: layers
title: From open hours to weekly cover
caption: Turn remaining estimates into weeks of ready work and distinguish cover from clearance time.
- Record | Open hours
- Calculate | Blocked portion
- Check | Weekly cover
```

```figure
type: svg
title: Fresh work each week
caption: Net hours per week against arrivals in the fresh work each week worksheet. Lines connect simulated observations.
alt: The plotted values range from -16.00000 to 80.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Net hours per week</text>
<text class="txs" x="3" y="70">91.52</text>
<text class="txs" x="3" y="178">-27.52</text>
<text class="txs" x="82" y="193">0.0</text>
<text class="txs" x="388" y="193">96.0</text>
<text class="txs" x="172" y="220">Arrivals</text>
<path class="la" d="M90.00 77.45 L104.58 81.08 L119.17 84.71 L133.75 88.34 L148.33 91.97 L162.92 95.60 L177.50 99.23 L192.08 102.85 L206.67 106.48 L221.25 110.11 L235.83 113.74 L250.42 117.37 L265.00 121.00 L279.58 124.63 L294.17 128.26 L308.75 131.89 L323.33 135.52 L337.92 139.15 L352.50 142.77 L367.08 146.40 L381.67 150.03 L396.25 153.66 L410.83 157.29 L425.42 160.92 L440.00 164.55"/>
<circle class="bxa" cx="90.00" cy="77.45" r="3"/>
<circle class="bxa" cx="104.58" cy="81.08" r="3"/>
<circle class="bxa" cx="119.17" cy="84.71" r="3"/>
<circle class="bxa" cx="133.75" cy="88.34" r="3"/>
<circle class="bxa" cx="148.33" cy="91.97" r="3"/>
<circle class="bxa" cx="162.92" cy="95.60" r="3"/>
<circle class="bxa" cx="177.50" cy="99.23" r="3"/>
<circle class="bxa" cx="192.08" cy="102.85" r="3"/>
<circle class="bxa" cx="206.67" cy="106.48" r="3"/>
<circle class="bxa" cx="221.25" cy="110.11" r="3"/>
<circle class="bxa" cx="235.83" cy="113.74" r="3"/>
<circle class="bxa" cx="250.42" cy="117.37" r="3"/>
<circle class="bxa" cx="265.00" cy="121.00" r="3"/>
<circle class="bxa" cx="279.58" cy="124.63" r="3"/>
<circle class="bxa" cx="294.17" cy="128.26" r="3"/>
<circle class="bxa" cx="308.75" cy="131.89" r="3"/>
<circle class="bxa" cx="323.33" cy="135.52" r="3"/>
<circle class="bxa" cx="337.92" cy="139.15" r="3"/>
<circle class="bxa" cx="352.50" cy="142.77" r="3"/>
<circle class="bxa" cx="367.08" cy="146.40" r="3"/>
<circle class="bxa" cx="381.67" cy="150.03" r="3"/>
<circle class="bxa" cx="396.25" cy="153.66" r="3"/>
<circle class="bxa" cx="410.83" cy="157.29" r="3"/>
<circle class="bxa" cx="425.42" cy="160.92" r="3"/>
<circle class="bxa" cx="440.00" cy="164.55" r="3"/>
```

## Record A · Fresh work each week

Locate the original workshop with sixty hours arriving every week. How long will the ready queue take to clear? Find the first row where the answer ceases to be a finite number and explain the entry marked No.

| Arrivals | Open | Blocked | Ready | Capacity | Cover wk | Net hours | Clear wk | After week |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 300 | 60 | 240 | 80 | 3 | 80 | 3 | 160 |
| 4 | 300 | 60 | 240 | 80 | 3 | 76 | 3.1579 | 164 |
| 8 | 300 | 60 | 240 | 80 | 3 | 72 | 3.3333 | 168 |
| 12 | 300 | 60 | 240 | 80 | 3 | 68 | 3.5294 | 172 |
| 16 | 300 | 60 | 240 | 80 | 3 | 64 | 3.75 | 176 |
| 20 | 300 | 60 | 240 | 80 | 3 | 60 | 4 | 180 |
| 24 | 300 | 60 | 240 | 80 | 3 | 56 | 4.2857 | 184 |
| 28 | 300 | 60 | 240 | 80 | 3 | 52 | 4.6154 | 188 |
| 32 | 300 | 60 | 240 | 80 | 3 | 48 | 5 | 192 |
| 36 | 300 | 60 | 240 | 80 | 3 | 44 | 5.4545 | 196 |
| 40 | 300 | 60 | 240 | 80 | 3 | 40 | 6 | 200 |
| 44 | 300 | 60 | 240 | 80 | 3 | 36 | 6.6667 | 204 |
| 48 | 300 | 60 | 240 | 80 | 3 | 32 | 7.5 | 208 |
| 52 | 300 | 60 | 240 | 80 | 3 | 28 | 8.5714 | 212 |
| 56 | 300 | 60 | 240 | 80 | 3 | 24 | 10 | 216 |
| 60 | 300 | 60 | 240 | 80 | 3 | 20 | 12 | 220 |
| 64 | 300 | 60 | 240 | 80 | 3 | 16 | 15 | 224 |
| 68 | 300 | 60 | 240 | 80 | 3 | 12 | 20 | 228 |
| 72 | 300 | 60 | 240 | 80 | 3 | 8 | 30 | 232 |
| 76 | 300 | 60 | 240 | 80 | 3 | 4 | 60 | 236 |
| 80 | 300 | 60 | 240 | 80 | 3 | 0 | No | 240 |
| 84 | 300 | 60 | 240 | 80 | 3 | -4 | No | 244 |
| 88 | 300 | 60 | 240 | 80 | 3 | -8 | No | 248 |
| 92 | 300 | 60 | 240 | 80 | 3 | -12 | No | 252 |
| 96 | 300 | 60 | 240 | 80 | 3 | -16 | No | 256 |


### Interpretation

Three weeks of cover describes 240 hours divided by eighty. Only twenty hours each week are available to reduce that total after arrivals. Twelve weeks are therefore required. At eighty incoming hours every available hour is replaced and 240 hours remain. No means the queue cannot clear under those conditions.

## Record B · More jobs blocked

Compare sixty blocked hours with one hundred blocked hours. Why might a smaller ready queue worry the workshop manager? State what must be checked before reporting an improvement.

| Blocked | Open | Blocked | Ready | Capacity | Cover wk | Net hours | Clear wk | After week |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 12 | 300 | 12 | 288 | 80 | 3.6 | 20 | 14.4 | 268 |
| 16 | 300 | 16 | 284 | 80 | 3.55 | 20 | 14.2 | 264 |
| 20 | 300 | 20 | 280 | 80 | 3.5 | 20 | 14 | 260 |
| 24 | 300 | 24 | 276 | 80 | 3.45 | 20 | 13.8 | 256 |
| 28 | 300 | 28 | 272 | 80 | 3.4 | 20 | 13.6 | 252 |
| 32 | 300 | 32 | 268 | 80 | 3.35 | 20 | 13.4 | 248 |
| 36 | 300 | 36 | 264 | 80 | 3.3 | 20 | 13.2 | 244 |
| 40 | 300 | 40 | 260 | 80 | 3.25 | 20 | 13 | 240 |
| 44 | 300 | 44 | 256 | 80 | 3.2 | 20 | 12.8 | 236 |
| 48 | 300 | 48 | 252 | 80 | 3.15 | 20 | 12.6 | 232 |
| 52 | 300 | 52 | 248 | 80 | 3.1 | 20 | 12.4 | 228 |
| 56 | 300 | 56 | 244 | 80 | 3.05 | 20 | 12.2 | 224 |
| 60 | 300 | 60 | 240 | 80 | 3 | 20 | 12 | 220 |
| 64 | 300 | 64 | 236 | 80 | 2.95 | 20 | 11.8 | 216 |
| 68 | 300 | 68 | 232 | 80 | 2.9 | 20 | 11.6 | 212 |
| 72 | 300 | 72 | 228 | 80 | 2.85 | 20 | 11.4 | 208 |
| 76 | 300 | 76 | 224 | 80 | 2.8 | 20 | 11.2 | 204 |
| 80 | 300 | 80 | 220 | 80 | 2.75 | 20 | 11 | 200 |
| 84 | 300 | 84 | 216 | 80 | 2.7 | 20 | 10.8 | 196 |
| 88 | 300 | 88 | 212 | 80 | 2.65 | 20 | 10.6 | 192 |
| 92 | 300 | 92 | 208 | 80 | 2.6 | 20 | 10.4 | 188 |
| 96 | 300 | 96 | 204 | 80 | 2.55 | 20 | 10.2 | 184 |
| 100 | 300 | 100 | 200 | 80 | 2.5 | 20 | 10 | 180 |
| 104 | 300 | 104 | 196 | 80 | 2.45 | 20 | 9.8 | 176 |
| 108 | 300 | 108 | 192 | 80 | 2.4 | 20 | 9.6 | 172 |


### Interpretation

Ready work falls from 240 hours to two hundred. At eighty hours a week the cover falls from three weeks to two and a half. The team still owes three hundred hours in total. Locate the forty hours now waiting on a prerequisite and report the owner and expected release date before attributing the change to productivity.

## Exercise · Extra trade cover

The manager wants the ready queue cleared within eight weeks while sixty hours become ready each week. Find the minimum listed capacity. Why would adding eight hours to the original roster be insufficient even if all eight were usable?

| Capacity | Open | Blocked | Ready | Capacity | Cover wk | Net hours | Clear wk | After week |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 64 | 300 | 60 | 240 | 64 | 3.75 | 4 | 60 | 236 |
| 66 | 300 | 60 | 240 | 66 | 3.6364 | 6 | 40 | 234 |
| 68 | 300 | 60 | 240 | 68 | 3.5294 | 8 | 30 | 232 |
| 70 | 300 | 60 | 240 | 70 | 3.4286 | 10 | 24 | 230 |
| 72 | 300 | 60 | 240 | 72 | 3.3333 | 12 | 20 | 228 |
| 74 | 300 | 60 | 240 | 74 | 3.2432 | 14 | 17.1429 | 226 |
| 76 | 300 | 60 | 240 | 76 | 3.1579 | 16 | 15 | 224 |
| 78 | 300 | 60 | 240 | 78 | 3.0769 | 18 | 13.3333 | 222 |
| 80 | 300 | 60 | 240 | 80 | 3 | 20 | 12 | 220 |
| 82 | 300 | 60 | 240 | 82 | 2.9268 | 22 | 10.9091 | 218 |
| 84 | 300 | 60 | 240 | 84 | 2.8571 | 24 | 10 | 216 |
| 86 | 300 | 60 | 240 | 86 | 2.7907 | 26 | 9.2308 | 214 |
| 88 | 300 | 60 | 240 | 88 | 2.7273 | 28 | 8.5714 | 212 |
| 90 | 300 | 60 | 240 | 90 | 2.6667 | 30 | 8 | 210 |
| 92 | 300 | 60 | 240 | 92 | 2.6087 | 32 | 7.5 | 208 |
| 94 | 300 | 60 | 240 | 94 | 2.5532 | 34 | 7.0588 | 206 |
| 96 | 300 | 60 | 240 | 96 | 2.5 | 36 | 6.6667 | 204 |
| 98 | 300 | 60 | 240 | 98 | 2.449 | 38 | 6.3158 | 202 |
| 100 | 300 | 60 | 240 | 100 | 2.4 | 40 | 6 | 200 |
| 102 | 300 | 60 | 240 | 102 | 2.3529 | 42 | 5.7143 | 198 |
| 104 | 300 | 60 | 240 | 104 | 2.3077 | 44 | 5.4545 | 196 |
| 106 | 300 | 60 | 240 | 106 | 2.2642 | 46 | 5.2174 | 194 |
| 108 | 300 | 60 | 240 | 108 | 2.2222 | 48 | 5 | 192 |
| 110 | 300 | 60 | 240 | 110 | 2.1818 | 50 | 4.8 | 190 |
| 112 | 300 | 60 | 240 | 112 | 2.1429 | 52 | 4.6154 | 188 |


### Worked answer

The team needs thirty hours a week for the opening queue and sixty for arrivals. Ninety hours is the first sufficient capacity. At 88 the team reduces the queue by 28 each week. Eight weeks remove 224 hours and leave sixteen. A roster change must deliver usable hours in the required trade.
