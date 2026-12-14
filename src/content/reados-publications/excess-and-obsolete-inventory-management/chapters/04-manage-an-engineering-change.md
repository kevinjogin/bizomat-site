---
book: excess-and-obsolete-inventory-management
chapterSlug: manage-an-engineering-change
order: 4
title: "Manage an engineering change"
description: "Reconcile old revision stock against approved uses and return rights before declaring any residue obsolete."
draft: false
---

Engineering has approved a different pin for the next product revision. Someone has marked the entire old shelf obsolete. Before arranging any removal, the storekeeper asks which existing builds still use the old pin and how long service intends to support the installed units.

## Draw the change boundary

Obtain the authorised change record. Identify the first serial number, order or effective date to which the new design applies. Check existing work in progress separately. A part that is wrong for a new build may remain the only approved choice for an earlier product.

In this example the old revision has 480 pieces at AUD 25 each. Open builds authorised under the old design need 240. Service has verified a further requirement for 60. These demands apply to distinct units and have been confirmed against the relevant records. Allocate 300 and identify the remaining 180 by lot.

## Test the return agreement

The supplier accepts up to 100 unused pieces in original packs. Verify the packaging and expiry of the return offer. If all hundred qualify, 80 remain for review. At the exercise value this is AUD 2,000. The value of a credit from the supplier depends on the agreement and may differ from the value removed from the shelf.

Make a separate record for a lot with broken packaging. A nominal return limit of 100 means little if only sixty pieces satisfy the conditions. Enter the lower eligible amount and keep the supplier response with the proposal.

## Close each route with evidence

Ask engineering to record whether any alternate approved application exists. A drawing comparison by a storekeeper cannot authorise substitution. Ask service for a review date on its protected quantity. Ask purchasing to check outstanding old revision orders so another delivery does not recreate the problem next week.

A final record can show quantities approved for use, accepted for return and awaiting a disposition decision. Call a residual quantity obsolete only after the responsible people have confirmed there is no retained use. Keep physical segregation and inventory status consistent while the decision is pending.

In these sheets allocated means the smaller of the available quantity and combined approved uses. Returns take only what remains. The final value covers the unresolved pieces alone. If opening stock falls below the approved uses, calculate the uncovered need separately. A zero residual in that situation says little about the ability to support existing customers.

Try checking one row by dividing the final value by the unit cost and adding back the return and allocation.

Review the preceding method in [Calculate excess stock](/reados/publications/excess-and-obsolete-inventory-management/calculate-excess-stock/).

```figure
type: layers
title: From revision balance to residual stock
caption: Reconcile old revision stock against approved uses and return rights before declaring any residue obsolete.
- Record | Revision balance
- Calculate | Approved demand
- Check | Residual stock
```

```figure
type: svg
title: Old revision receipts
caption: Remaining AUD against old units in the old revision receipts worksheet. Lines connect simulated observations.
alt: The plotted values range from 0.00000 to 3500.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Remaining AUD</text>
<text class="txs" x="3" y="70">3920.00</text>
<text class="txs" x="3" y="178">-420.00</text>
<text class="txs" x="82" y="193">300.0</text>
<text class="txs" x="388" y="193">540.0</text>
<text class="txs" x="172" y="220">Old units</text>
<path class="la" d="M90.00 164.55 L104.58 164.55 L119.17 164.55 L133.75 164.55 L148.33 164.55 L162.92 164.55 L177.50 164.55 L192.08 164.55 L206.67 164.55 L221.25 164.55 L235.83 164.55 L250.42 158.33 L265.00 152.11 L279.58 145.88 L294.17 139.66 L308.75 133.44 L323.33 127.22 L337.92 121.00 L352.50 114.78 L367.08 108.56 L381.67 102.34 L396.25 96.12 L410.83 89.89 L425.42 83.67 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="104.58" cy="164.55" r="3"/>
<circle class="bxa" cx="119.17" cy="164.55" r="3"/>
<circle class="bxa" cx="133.75" cy="164.55" r="3"/>
<circle class="bxa" cx="148.33" cy="164.55" r="3"/>
<circle class="bxa" cx="162.92" cy="164.55" r="3"/>
<circle class="bxa" cx="177.50" cy="164.55" r="3"/>
<circle class="bxa" cx="192.08" cy="164.55" r="3"/>
<circle class="bxa" cx="206.67" cy="164.55" r="3"/>
<circle class="bxa" cx="221.25" cy="164.55" r="3"/>
<circle class="bxa" cx="235.83" cy="164.55" r="3"/>
<circle class="bxa" cx="250.42" cy="158.33" r="3"/>
<circle class="bxa" cx="265.00" cy="152.11" r="3"/>
<circle class="bxa" cx="279.58" cy="145.88" r="3"/>
<circle class="bxa" cx="294.17" cy="139.66" r="3"/>
<circle class="bxa" cx="308.75" cy="133.44" r="3"/>
<circle class="bxa" cx="323.33" cy="127.22" r="3"/>
<circle class="bxa" cx="337.92" cy="121.00" r="3"/>
<circle class="bxa" cx="352.50" cy="114.78" r="3"/>
<circle class="bxa" cx="367.08" cy="108.56" r="3"/>
<circle class="bxa" cx="381.67" cy="102.34" r="3"/>
<circle class="bxa" cx="396.25" cy="96.12" r="3"/>
<circle class="bxa" cx="410.83" cy="89.89" r="3"/>
<circle class="bxa" cx="425.42" cy="83.67" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Record A · Old revision receipts

Find the first opening quantity that leaves stock after both authorised uses and a full return. What is its remaining value?

| Trial | Old units | Service | Return cap | Build | AUD each | Allocated | Returned | Left AUD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 300 | 60 | 100 | 240 | 25 | 300 | 0 | 0 |
| 2 | 310 | 60 | 100 | 240 | 25 | 300 | 10 | 0 |
| 3 | 320 | 60 | 100 | 240 | 25 | 300 | 20 | 0 |
| 4 | 330 | 60 | 100 | 240 | 25 | 300 | 30 | 0 |
| 5 | 340 | 60 | 100 | 240 | 25 | 300 | 40 | 0 |
| 6 | 350 | 60 | 100 | 240 | 25 | 300 | 50 | 0 |
| 7 | 360 | 60 | 100 | 240 | 25 | 300 | 60 | 0 |
| 8 | 370 | 60 | 100 | 240 | 25 | 300 | 70 | 0 |
| 9 | 380 | 60 | 100 | 240 | 25 | 300 | 80 | 0 |
| 10 | 390 | 60 | 100 | 240 | 25 | 300 | 90 | 0 |
| 11 | 400 | 60 | 100 | 240 | 25 | 300 | 100 | 0 |
| 12 | 410 | 60 | 100 | 240 | 25 | 300 | 100 | 250 |
| 13 | 420 | 60 | 100 | 240 | 25 | 300 | 100 | 500 |
| 14 | 430 | 60 | 100 | 240 | 25 | 300 | 100 | 750 |
| 15 | 440 | 60 | 100 | 240 | 25 | 300 | 100 | 1000 |
| 16 | 450 | 60 | 100 | 240 | 25 | 300 | 100 | 1250 |
| 17 | 460 | 60 | 100 | 240 | 25 | 300 | 100 | 1500 |
| 18 | 470 | 60 | 100 | 240 | 25 | 300 | 100 | 1750 |
| 19 | 480 | 60 | 100 | 240 | 25 | 300 | 100 | 2000 |
| 20 | 490 | 60 | 100 | 240 | 25 | 300 | 100 | 2250 |
| 21 | 500 | 60 | 100 | 240 | 25 | 300 | 100 | 2500 |
| 22 | 510 | 60 | 100 | 240 | 25 | 300 | 100 | 2750 |
| 23 | 520 | 60 | 100 | 240 | 25 | 300 | 100 | 3000 |
| 24 | 530 | 60 | 100 | 240 | 25 | 300 | 100 | 3250 |
| 25 | 540 | 60 | 100 | 240 | 25 | 300 | 100 | 3500 |


### Interpretation

Build and service together use 300 pieces and a return can take a further 100. Trial 11 closes exactly at 400. Trial 12 has ten additional units at AUD 25 each. Put AUD 250 on the unresolved list and keep the revision visible.

## Record B · A service obligation

Service asks for 100 pieces in place of 60. How much would that change the unresolved balance if the request is approved?

| Trial | Old units | Service | Return cap | Build | AUD each | Allocated | Returned | Left AUD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 480 | 0 | 100 | 240 | 25 | 240 | 100 | 3500 |
| 2 | 480 | 5 | 100 | 240 | 25 | 245 | 100 | 3375 |
| 3 | 480 | 10 | 100 | 240 | 25 | 250 | 100 | 3250 |
| 4 | 480 | 15 | 100 | 240 | 25 | 255 | 100 | 3125 |
| 5 | 480 | 20 | 100 | 240 | 25 | 260 | 100 | 3000 |
| 6 | 480 | 25 | 100 | 240 | 25 | 265 | 100 | 2875 |
| 7 | 480 | 30 | 100 | 240 | 25 | 270 | 100 | 2750 |
| 8 | 480 | 35 | 100 | 240 | 25 | 275 | 100 | 2625 |
| 9 | 480 | 40 | 100 | 240 | 25 | 280 | 100 | 2500 |
| 10 | 480 | 45 | 100 | 240 | 25 | 285 | 100 | 2375 |
| 11 | 480 | 50 | 100 | 240 | 25 | 290 | 100 | 2250 |
| 12 | 480 | 55 | 100 | 240 | 25 | 295 | 100 | 2125 |
| 13 | 480 | 60 | 100 | 240 | 25 | 300 | 100 | 2000 |
| 14 | 480 | 65 | 100 | 240 | 25 | 305 | 100 | 1875 |
| 15 | 480 | 70 | 100 | 240 | 25 | 310 | 100 | 1750 |
| 16 | 480 | 75 | 100 | 240 | 25 | 315 | 100 | 1625 |
| 17 | 480 | 80 | 100 | 240 | 25 | 320 | 100 | 1500 |
| 18 | 480 | 85 | 100 | 240 | 25 | 325 | 100 | 1375 |
| 19 | 480 | 90 | 100 | 240 | 25 | 330 | 100 | 1250 |
| 20 | 480 | 95 | 100 | 240 | 25 | 335 | 100 | 1125 |
| 21 | 480 | 100 | 100 | 240 | 25 | 340 | 100 | 1000 |
| 22 | 480 | 105 | 100 | 240 | 25 | 345 | 100 | 875 |
| 23 | 480 | 110 | 100 | 240 | 25 | 350 | 100 | 750 |
| 24 | 480 | 115 | 100 | 240 | 25 | 355 | 100 | 625 |
| 25 | 480 | 120 | 100 | 240 | 25 | 360 | 100 | 500 |


### Interpretation

Trial 13 leaves 80 pieces worth AUD 2,000. Trial 21 consumes forty more, leaving forty worth AUD 1,000. Ask for the affected equipment list and an agreed review date before protecting the additional service quantity in the system.

## Exercise · A supplier return limit

What minimum displayed return capacity leaves nothing unresolved? What should the buyer check before closing the record?

| Trial | Old units | Service | Return cap | Build | AUD each | Allocated | Returned | Left AUD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 480 | 60 | 0 | 240 | 25 | 300 | 0 | 4500 |
| 2 | 480 | 60 | 10 | 240 | 25 | 300 | 10 | 4250 |
| 3 | 480 | 60 | 20 | 240 | 25 | 300 | 20 | 4000 |
| 4 | 480 | 60 | 30 | 240 | 25 | 300 | 30 | 3750 |
| 5 | 480 | 60 | 40 | 240 | 25 | 300 | 40 | 3500 |
| 6 | 480 | 60 | 50 | 240 | 25 | 300 | 50 | 3250 |
| 7 | 480 | 60 | 60 | 240 | 25 | 300 | 60 | 3000 |
| 8 | 480 | 60 | 70 | 240 | 25 | 300 | 70 | 2750 |
| 9 | 480 | 60 | 80 | 240 | 25 | 300 | 80 | 2500 |
| 10 | 480 | 60 | 90 | 240 | 25 | 300 | 90 | 2250 |
| 11 | 480 | 60 | 100 | 240 | 25 | 300 | 100 | 2000 |
| 12 | 480 | 60 | 110 | 240 | 25 | 300 | 110 | 1750 |
| 13 | 480 | 60 | 120 | 240 | 25 | 300 | 120 | 1500 |
| 14 | 480 | 60 | 130 | 240 | 25 | 300 | 130 | 1250 |
| 15 | 480 | 60 | 140 | 240 | 25 | 300 | 140 | 1000 |
| 16 | 480 | 60 | 150 | 240 | 25 | 300 | 150 | 750 |
| 17 | 480 | 60 | 160 | 240 | 25 | 300 | 160 | 500 |
| 18 | 480 | 60 | 170 | 240 | 25 | 300 | 170 | 250 |
| 19 | 480 | 60 | 180 | 240 | 25 | 300 | 180 | 0 |
| 20 | 480 | 60 | 190 | 240 | 25 | 300 | 180 | 0 |
| 21 | 480 | 60 | 200 | 240 | 25 | 300 | 180 | 0 |
| 22 | 480 | 60 | 210 | 240 | 25 | 300 | 180 | 0 |
| 23 | 480 | 60 | 220 | 240 | 25 | 300 | 180 | 0 |
| 24 | 480 | 60 | 230 | 240 | 25 | 300 | 180 | 0 |
| 25 | 480 | 60 | 240 | 240 | 25 | 300 | 180 | 0 |


### Worked answer

Trial 19 accepts 180, the full remainder after 240 build and 60 service units. Higher limits cannot remove additional stock. Obtain the return authorisation, confirm lot eligibility and keep the credit claim open until the supplier acknowledges what was actually received.
