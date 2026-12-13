---
book: measuring-large-radii-without-a-cmm
chapterSlug: find-the-roll-centres
order: 2
title: "Find the roll centres"
description: "Convert outside or inside spans to a common centre spacing and expose a mixed convention."
draft: false
---

A note in the template box reads “rolls 100 apart”. The drawing shows 110 across the assembly. Both numbers can describe one setup. A third person might reasonably write ninety alongside a sketch of the daylight between the rolls.

## Follow a line through both axes

Place the left outside tangent at coordinate zero. The left centre is at five. The right outside tangent is at 110, so the right centre lies at 105. Moving from one centre to the other covers 100. The midpoint lies at 55 in this coordinate system. Its distance from either centre is fifty.

Call the outside span L and the common roll diameter D. The distance between centres is L minus D. Half of that distance is b. Taking half first also works if you then remove one radius. Removing a whole diameter after halving costs an extra radius. Draw extension lines all the way to the two surfaces to make the error visible.

Starting inside, the near tangencies are ten and 100. Add one diameter to the clear gap for centre spacing. Add two diameters to the gap for the outside span. These are powerful checks when an inherited inspection sheet has a box headed simply “distance”.

## Check whether one diameter belongs in the model

Two unequal rolls on a common plate have centres at different heights. A horizontal measurement can still locate their horizontal separation. The perpendicular bisector of their centre line now leans, and the template centre need not even lie on that bisector because its distances to the two centres differ. Substituting a mean diameter hides both changes.

For the classroom work the rolls are matched, their axes parallel and their cylindrical lands uninterrupted at the selected section. Establish those conditions under the actual inspection arrangement. Record the pair identification, outside measurement and station together. If the rolls move while the template is seated, an earlier measurement of their positions describes yesterday’s triangle.

## A deliberate transcription test

Copy the central record onto a blank sketch. Ask a second reader to rebuild the three spans without seeing the original numbers. If the reconstructed outside and inside differ by twenty, the two conventions agree for this pair. The check says little about whether a contact lies on a chamfer. Keep that as a separate question.

Review the preceding method in [Read the template](/reados/publications/measuring-large-radii-without-a-cmm/read-the-template/).

```figure
type: layers
title: From outside span to half spacing
caption: Convert outside or inside spans to a common centre spacing and expose a mixed convention.
- Locate | Outside span
- Establish | Centre spacing
- Check | Half spacing
```

```figure
type: svg
title: One radius removed
caption: Inferred radius mm against outside l in the one radius removed worksheet. Lines connect simulated observations.
alt: The plotted values range from 274.84108 to 305.35312. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Inferred radius mm</text>
<text class="txs" x="3" y="70">309.0146</text>
<text class="txs" x="3" y="178">271.1796</text>
<text class="txs" x="82" y="193">65.000</text>
<text class="txs" x="388" y="193">155.000</text>
<text class="txs" x="172" y="220">Outside L</text>
<path class="la" d="M90.00 77.45 L99.72 83.67 L109.44 89.36 L119.17 94.57 L128.89 99.38 L138.61 103.81 L148.33 107.92 L167.78 115.29 L187.22 121.72 L206.67 127.38 L226.11 132.40 L245.56 136.88 L265.00 140.90 L284.44 144.54 L303.89 147.84 L323.33 150.85 L342.78 153.61 L362.22 156.15 L381.67 158.49 L391.39 159.60 L401.11 160.66 L410.83 161.68 L420.56 162.67 L430.28 163.63 L440.00 164.55"/>
<circle class="bxa" cx="90.00" cy="77.45" r="3"/>
<circle class="bxa" cx="99.72" cy="83.67" r="3"/>
<circle class="bxa" cx="109.44" cy="89.36" r="3"/>
<circle class="bxa" cx="119.17" cy="94.57" r="3"/>
<circle class="bxa" cx="128.89" cy="99.38" r="3"/>
<circle class="bxa" cx="138.61" cy="103.81" r="3"/>
<circle class="bxa" cx="148.33" cy="107.92" r="3"/>
<circle class="bxa" cx="167.78" cy="115.29" r="3"/>
<circle class="bxa" cx="187.22" cy="121.72" r="3"/>
<circle class="bxa" cx="206.67" cy="127.38" r="3"/>
<circle class="bxa" cx="226.11" cy="132.40" r="3"/>
<circle class="bxa" cx="245.56" cy="136.88" r="3"/>
<circle class="bxa" cx="265.00" cy="140.90" r="3"/>
<circle class="bxa" cx="284.44" cy="144.54" r="3"/>
<circle class="bxa" cx="303.89" cy="147.84" r="3"/>
<circle class="bxa" cx="323.33" cy="150.85" r="3"/>
<circle class="bxa" cx="342.78" cy="153.61" r="3"/>
<circle class="bxa" cx="362.22" cy="156.15" r="3"/>
<circle class="bxa" cx="381.67" cy="158.49" r="3"/>
<circle class="bxa" cx="391.39" cy="159.60" r="3"/>
<circle class="bxa" cx="401.11" cy="160.66" r="3"/>
<circle class="bxa" cx="410.83" cy="161.68" r="3"/>
<circle class="bxa" cx="420.56" cy="162.67" r="3"/>
<circle class="bxa" cx="430.28" cy="163.63" r="3"/>
<circle class="bxa" cx="440.00" cy="164.55" r="3"/>
```

## Catch a label that survived a redesign

An old form has a sketch of outside jaws, yet its spreadsheet adds a diameter to the typed distance. Test it with a paper example before taking it to the bench. Give it the clear gap of ninety. If the intermediate spacing reads 100, the formula expects an inside observation despite the sketch. If it reads eighty, the formula expects an outside observation. Put the intermediate spacing where a second reader can see it. In the comparison records each wrong reduction keeps the measured roll diameter for the height calculation. Only the spacing convention has been disturbed.

## Record A · Outside used directly

Read across the central row. Where does the extra length enter the triangle?

| Outside L | Roll D | Height | True centres | Used centres | Wrong R | Error |
| --- | --- | --- | --- | --- | --- | --- |
| 65 | 10 | 11.501992 | 55.000000 | 65 | 357.367373 | 99.867373 |
| 67.500000 | 10 | 11.642097 | 57.500000 | 67.500000 | 352.652723 | 95.152723 |
| 70 | 10 | 11.788512 | 60.000000 | 70 | 348.357630 | 90.857630 |
| 72.500000 | 10 | 11.941249 | 62.500000 | 72.500000 | 344.428552 | 86.928552 |
| 75 | 10 | 12.100319 | 65.000000 | 75 | 340.820657 | 83.320657 |
| 77.500000 | 10 | 12.265735 | 67.500000 | 77.500000 | 337.496125 | 79.996125 |
| 80 | 10 | 12.437508 | 70.000000 | 80 | 334.422830 | 76.922830 |
| 85 | 10 | 12.800180 | 75.000000 | 85 | 328.923974 | 71.423974 |
| 90 | 10 | 13.188448 | 80.000000 | 90 | 324.146847 | 66.646847 |
| 95 | 10 | 13.602431 | 85.000000 | 95 | 319.957829 | 62.457829 |
| 100 | 10 | 14.042257 | 90.000000 | 100 | 316.254303 | 58.754303 |
| 105 | 10 | 14.508065 | 95.000000 | 105 | 312.956170 | 55.456170 |
| 110 | 10 | 15.000000 | 100.000000 | 110 | 310.000000 | 52.500000 |
| 115 | 10 | 15.518219 | 105.000000 | 115 | 307.334917 | 49.834917 |
| 120 | 10 | 16.062888 | 110.000000 | 120 | 304.919643 | 47.419643 |
| 125 | 10 | 16.634183 | 115.000000 | 125 | 302.720339 | 45.220339 |
| 130 | 10 | 17.232289 | 120.000000 | 130 | 300.709003 | 43.209003 |
| 135 | 10 | 17.857404 | 125.000000 | 135 | 298.862264 | 41.362264 |
| 140 | 10 | 18.509734 | 130.000000 | 140 | 297.160465 | 39.660465 |
| 142.500000 | 10 | 18.846173 | 132.500000 | 142.500000 | 296.358612 | 38.858612 |
| 145 | 10 | 19.189499 | 135.000000 | 145 | 295.586952 | 38.086952 |
| 147.500000 | 10 | 19.539741 | 137.500000 | 147.500000 | 294.843782 | 37.343782 |
| 150 | 10 | 19.896929 | 140.000000 | 150 | 294.127523 | 36.627523 |
| 152.500000 | 10 | 20.261094 | 142.500000 | 152.500000 | 293.436713 | 35.936713 |
| 155 | 10 | 20.632268 | 145.000000 | 155 | 292.769993 | 35.269993 |


### Interpretation

Treating the full outside span as centre spacing gives a half span of 55. Squaring that length produces 310 for the surface radius. Reconstruct the outside span from the supposed centres to reveal the extra ten.

## Record B · One radius removed

What size error survives when only one end receives a radius correction?

| Outside L | Roll D | Height | True centres | Used centres | Wrong R | Error |
| --- | --- | --- | --- | --- | --- | --- |
| 65 | 10 | 11.501992 | 55.000000 | 60.000000 | 305.353116 | 47.853116 |
| 67.500000 | 10 | 11.642097 | 57.500000 | 62.500000 | 303.173307 | 45.673307 |
| 70 | 10 | 11.788512 | 60.000000 | 65.000000 | 301.181553 | 43.681553 |
| 72.500000 | 10 | 11.941249 | 62.500000 | 67.500000 | 299.354488 | 41.854488 |
| 75 | 10 | 12.100319 | 65.000000 | 70.000000 | 297.672460 | 40.172460 |
| 77.500000 | 10 | 12.265735 | 67.500000 | 72.500000 | 296.118819 | 38.618819 |
| 80 | 10 | 12.437508 | 70.000000 | 75.000000 | 294.679368 | 37.179368 |
| 85 | 10 | 12.800180 | 75.000000 | 80.000000 | 292.095988 | 34.595988 |
| 90 | 10 | 13.188448 | 80.000000 | 85.000000 | 289.843323 | 32.343323 |
| 95 | 10 | 13.602431 | 85.000000 | 90.000000 | 287.861445 | 30.361445 |
| 100 | 10 | 14.042257 | 90.000000 | 95.000000 | 286.104069 | 28.604069 |
| 105 | 10 | 14.508065 | 95.000000 | 100.000000 | 284.534883 | 27.034883 |
| 110 | 10 | 15.000000 | 100.000000 | 105.000000 | 283.125000 | 25.625000 |
| 115 | 10 | 15.518219 | 105.000000 | 110.000000 | 281.851153 | 24.351153 |
| 120 | 10 | 16.062888 | 110.000000 | 115.000000 | 280.694391 | 23.194391 |
| 125 | 10 | 16.634183 | 115.000000 | 120.000000 | 279.639124 | 22.139124 |
| 130 | 10 | 17.232289 | 120.000000 | 125.000000 | 278.672411 | 21.172411 |
| 135 | 10 | 17.857404 | 125.000000 | 130.000000 | 277.783418 | 20.283418 |
| 140 | 10 | 18.509734 | 130.000000 | 135.000000 | 276.963006 | 19.463006 |
| 142.500000 | 10 | 18.846173 | 132.500000 | 137.500000 | 276.576046 | 19.076046 |
| 145 | 10 | 19.189499 | 135.000000 | 140.000000 | 276.203414 | 18.703414 |
| 147.500000 | 10 | 19.539741 | 137.500000 | 142.500000 | 275.844314 | 18.344314 |
| 150 | 10 | 19.896929 | 140.000000 | 145.000000 | 275.498007 | 17.998007 |
| 152.500000 | 10 | 20.261094 | 142.500000 | 147.500000 | 275.163808 | 17.663808 |
| 155 | 10 | 20.632268 | 145.000000 | 150.000000 | 274.841080 | 17.341080 |


### Interpretation

The calculated centre spacing exceeds the true spacing by five. At 110 the recovered radius rises to 283.125. Mark both outer tangencies before drawing either extension line.

## Record C · Inside mistaken for outside

The inside gap was copied into the outside field. Why is the centre error twice the roll diameter?

| Outside L | Roll D | Height | True centres | Used centres | Wrong R | Error |
| --- | --- | --- | --- | --- | --- | --- |
| 65 | 10 | 11.501992 | 55.000000 | 35 | 107.698940 | -149.801060 |
| 67.500000 | 10 | 11.642097 | 57.500000 | 37.500000 | 112.867862 | -144.632138 |
| 70 | 10 | 11.788512 | 60.000000 | 40 | 117.719031 | -139.780969 |
| 72.500000 | 10 | 11.941249 | 62.500000 | 42.500000 | 122.277808 | -135.222192 |
| 75 | 10 | 12.100319 | 65.000000 | 45 | 126.567539 | -130.932461 |
| 77.500000 | 10 | 12.265735 | 67.500000 | 47.500000 | 130.609596 | -126.890404 |
| 80 | 10 | 12.437508 | 70.000000 | 50 | 134.423471 | -123.076529 |
| 85 | 10 | 12.800180 | 75.000000 | 55 | 141.436042 | -116.063958 |
| 90 | 10 | 13.188448 | 80.000000 | 60 | 147.728723 | -109.771277 |
| 95 | 10 | 13.602431 | 85.000000 | 65 | 153.403619 | -104.096381 |
| 100 | 10 | 14.042257 | 90.000000 | 70 | 158.545384 | -98.954616 |
| 105 | 10 | 14.508065 | 95.000000 | 75 | 163.224511 | -94.275489 |
| 110 | 10 | 15.000000 | 100.000000 | 80 | 167.500000 | -90.000000 |
| 115 | 10 | 15.518219 | 105.000000 | 85 | 171.421507 | -86.078493 |
| 120 | 10 | 16.062888 | 110.000000 | 90 | 175.031056 | -82.468944 |
| 125 | 10 | 16.634183 | 115.000000 | 95 | 178.364407 | -79.135593 |
| 130 | 10 | 17.232289 | 120.000000 | 100 | 181.452155 | -76.047845 |
| 135 | 10 | 17.857404 | 125.000000 | 105 | 184.320610 | -73.179390 |
| 140 | 10 | 18.509734 | 130.000000 | 110 | 186.992507 | -70.507493 |
| 142.500000 | 10 | 18.846173 | 132.500000 | 112.500000 | 188.261018 | -69.238982 |
| 145 | 10 | 19.189499 | 135.000000 | 115 | 189.487586 | -68.012414 |
| 147.500000 | 10 | 19.539741 | 137.500000 | 117.500000 | 190.674286 | -66.825714 |
| 150 | 10 | 19.896929 | 140.000000 | 120 | 191.823062 | -65.676938 |
| 152.500000 | 10 | 20.261094 | 142.500000 | 122.500000 | 192.935735 | -64.564265 |
| 155 | 10 | 20.632268 | 145.000000 | 125 | 194.014013 | -63.485987 |


### Interpretation

The gap already excludes two radii. The outside calculation removes two more. At 110 the gap is ninety and the falsely inferred centres are eighty apart.

## Exercise · Stale roll card

A new pair measures twelve. Only the spacing calculation retained the old ten. Identify which result at 110 would change if you repaired that entry.

| Outside L | Roll D | Height | True centres | Used centres | Wrong R | Error |
| --- | --- | --- | --- | --- | --- | --- |
| 65 | 12 | 13.400020 | 53.000000 | 55 | 276.785439 | 19.285439 |
| 67.500000 | 12 | 13.535628 | 55.500000 | 57.500000 | 275.896388 | 18.396388 |
| 70 | 12 | 13.677563 | 58.000000 | 60 | 275.085032 | 17.585032 |
| 72.500000 | 12 | 13.825837 | 60.500000 | 62.500000 | 274.341588 | 16.841588 |
| 75 | 12 | 13.980462 | 63.000000 | 65 | 273.657849 | 16.157849 |
| 77.500000 | 12 | 14.141448 | 65.500000 | 67.500000 | 273.026878 | 15.526878 |
| 80 | 12 | 14.308808 | 68.000000 | 70 | 272.442773 | 14.942773 |
| 85 | 12 | 14.662704 | 73.000000 | 75 | 271.395650 | 13.895650 |
| 90 | 12 | 15.042257 | 78.000000 | 80 | 270.483781 | 12.983781 |
| 95 | 12 | 15.447586 | 83.000000 | 85 | 269.682437 | 12.182437 |
| 100 | 12 | 15.878818 | 88.000000 | 90 | 268.972569 | 11.472569 |
| 105 | 12 | 16.336087 | 93.000000 | 95 | 268.339266 | 10.839266 |
| 110 | 12 | 16.819539 | 98.000000 | 100 | 267.770693 | 10.270693 |
| 115 | 12 | 17.329327 | 103.000000 | 105 | 267.257329 | 9.757329 |
| 120 | 12 | 17.865617 | 108.000000 | 110 | 266.791435 | 9.291435 |
| 125 | 12 | 18.428582 | 113.000000 | 115 | 266.366652 | 8.866652 |
| 130 | 12 | 19.018406 | 118.000000 | 120 | 265.977709 | 8.477709 |
| 135 | 12 | 19.635283 | 123.000000 | 125 | 265.620196 | 8.120196 |
| 140 | 12 | 20.279421 | 128.000000 | 130 | 265.290400 | 7.790400 |
| 142.500000 | 12 | 20.611780 | 130.500000 | 132.500000 | 265.134891 | 7.634891 |
| 145 | 12 | 20.951036 | 133.000000 | 135 | 264.985167 | 7.485167 |
| 147.500000 | 12 | 21.297218 | 135.500000 | 137.500000 | 264.840905 | 7.340905 |
| 150 | 12 | 21.650357 | 138.000000 | 140 | 264.701806 | 7.201806 |
| 152.500000 | 12 | 22.010482 | 140.500000 | 142.500000 | 264.567592 | 7.067592 |
| 155 | 12 | 22.377624 | 143.000000 | 145 | 264.438004 | 6.938004 |


### Worked answer

The actual spacing is 98. The copied formula produces 100 and the apparent radius becomes 267.771. Restore 98 while retaining the measured height and the twelve millimetre diameter elsewhere. The radius returns to 257.5.
