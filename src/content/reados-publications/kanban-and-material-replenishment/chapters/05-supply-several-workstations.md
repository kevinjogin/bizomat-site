---
book: kanban-and-material-replenishment
chapterSlug: supply-several-workstations
order: 5
title: "Supply several workstations"
description: "Reconcile demand for a shared component across two benches without hiding a local shortage in the total."
draft: false
---

Two benches use the same clip. A morning delivery places 72 pieces at bench A and 24 at bench B. The supervisor expects the combined 96 to cover the next half hour because the total requirement is ninety. Six minutes before the next visit, B runs out.

Bench A consumes two pieces per minute and B consumes one. At minute 24 the first bench still has 24 pieces. Twelve of them are needed for its own remaining six minutes. The other twelve are in the wrong place to help B under the current delivery arrangement.

## Give each bench its own balance

Calculate required pieces for each bench over the interval to its next usable receipt. Compare that figure with the pieces actually available there. Where demand exceeds stock, record the positive shortfall. Where stock exceeds demand, record the remaining pieces separately. Add the shortages only after testing each bench.

A needs sixty and has 72, leaving twelve spare. B needs thirty and has 24, leaving six unserved. Subtracting total demand from total supply gives six spare in aggregate. That net quantity loses the information that one bench stopped.

## Try a different allocation

With 96 pieces available, start by supplying sixty to A and thirty to B. The remaining six could be placed in several ways. Giving four to A and two to B gives each bench two additional minutes. Giving three to each provides one and a half minutes at A and three at B.

The choice depends on the next route, observed variation and the consequence of a missed delivery. The first worksheet uses two piece increments. It assumes loose quantities can be allocated before departure. If the store moves only complete packs, repeat the comparison using the permitted quantities.

## Follow a transfer through the records

An approved transfer might prevent a stop if the shortage is identified early enough. Verify that the receiving bench can use the same revision and that the transfer can arrive before exhaustion. Record the movement at both locations and check what happens to the next replenishment signal.

Amir includes the destination on each request even where the part number is shared. The store can combine picking effort and still preserve the individual delivery commitments. At review he records the number of benches short and the units of missed consumption as well as the total stock. Those measures reveal whether a new allocation resolved the original problem.

Review the preceding method in [Test a two bin system](/reados/publications/kanban-and-material-replenishment/test-a-two-bin-system/).

```figure
type: layers
title: From bench demand to unserved pieces
caption: Reconcile demand for a shared component across two benches without hiding a local shortage in the total.
- Record | Bench demand
- Calculate | Local allocation
- Check | Unserved pieces
```

```figure
type: svg
title: Allocate stock
caption: Unserved pieces against a stock in the allocate stock worksheet. Lines connect simulated observations.
alt: The plotted values range from 0.00000 to 12.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Unserved pieces</text>
<text class="txs" x="3" y="70">13.44</text>
<text class="txs" x="3" y="178">-1.44</text>
<text class="txs" x="82" y="193">48.0</text>
<text class="txs" x="388" y="193">96.0</text>
<text class="txs" x="172" y="220">A stock</text>
<path class="la" d="M90.00 77.45 L104.58 91.97 L119.17 106.48 L133.75 121.00 L148.33 135.52 L162.92 150.03 L177.50 164.55 L192.08 164.55 L206.67 164.55 L221.25 164.55 L235.83 164.55 L250.42 164.55 L265.00 164.55 L279.58 164.55 L294.17 164.55 L308.75 164.55 L323.33 164.55 L337.92 164.55 L352.50 164.55 L367.08 164.55 L381.67 164.55 L396.25 164.55 L410.83 164.55 L425.42 164.55 L440.00 164.55"/>
<circle class="bxa" cx="90.00" cy="77.45" r="3"/>
<circle class="bxa" cx="104.58" cy="91.97" r="3"/>
<circle class="bxa" cx="119.17" cy="106.48" r="3"/>
<circle class="bxa" cx="133.75" cy="121.00" r="3"/>
<circle class="bxa" cx="148.33" cy="135.52" r="3"/>
<circle class="bxa" cx="162.92" cy="150.03" r="3"/>
<circle class="bxa" cx="177.50" cy="164.55" r="3"/>
<circle class="bxa" cx="192.08" cy="164.55" r="3"/>
<circle class="bxa" cx="206.67" cy="164.55" r="3"/>
<circle class="bxa" cx="221.25" cy="164.55" r="3"/>
<circle class="bxa" cx="235.83" cy="164.55" r="3"/>
<circle class="bxa" cx="250.42" cy="164.55" r="3"/>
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

## Record A · Allocate stock

Both benches share 96 pieces. Find every listed allocation that covers both needs. Explain the result at 72 pieces on A even though total supply exceeds total demand.

| A stock | A need | B need | A stock | B stock | A short | B short | Unserved | Spare |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 48 | 60 | 30 | 48 | 96 | 12 | 0 | 12 | 66 |
| 50 | 60 | 30 | 50 | 94 | 10 | 0 | 10 | 64 |
| 52 | 60 | 30 | 52 | 92 | 8 | 0 | 8 | 62 |
| 54 | 60 | 30 | 54 | 90 | 6 | 0 | 6 | 60 |
| 56 | 60 | 30 | 56 | 88 | 4 | 0 | 4 | 58 |
| 58 | 60 | 30 | 58 | 86 | 2 | 0 | 2 | 56 |
| 60 | 60 | 30 | 60 | 84 | 0 | 0 | 0 | 54 |
| 62 | 60 | 30 | 62 | 82 | 0 | 0 | 0 | 54 |
| 64 | 60 | 30 | 64 | 80 | 0 | 0 | 0 | 54 |
| 66 | 60 | 30 | 66 | 78 | 0 | 0 | 0 | 54 |
| 68 | 60 | 30 | 68 | 76 | 0 | 0 | 0 | 54 |
| 70 | 60 | 30 | 70 | 74 | 0 | 0 | 0 | 54 |
| 72 | 60 | 30 | 72 | 72 | 0 | 0 | 0 | 54 |
| 74 | 60 | 30 | 74 | 70 | 0 | 0 | 0 | 54 |
| 76 | 60 | 30 | 76 | 68 | 0 | 0 | 0 | 54 |
| 78 | 60 | 30 | 78 | 66 | 0 | 0 | 0 | 54 |
| 80 | 60 | 30 | 80 | 64 | 0 | 0 | 0 | 54 |
| 82 | 60 | 30 | 82 | 62 | 0 | 0 | 0 | 54 |
| 84 | 60 | 30 | 84 | 60 | 0 | 0 | 0 | 54 |
| 86 | 60 | 30 | 86 | 58 | 0 | 0 | 0 | 54 |
| 88 | 60 | 30 | 88 | 56 | 0 | 0 | 0 | 54 |
| 90 | 60 | 30 | 90 | 54 | 0 | 0 | 0 | 54 |
| 92 | 60 | 30 | 92 | 52 | 0 | 0 | 0 | 54 |
| 94 | 60 | 30 | 94 | 50 | 0 | 0 | 0 | 54 |
| 96 | 60 | 30 | 96 | 48 | 0 | 0 | 0 | 54 |


### Interpretation

A needs at least sixty and B needs thirty. A can therefore receive sixty, 62, 64 or 66 on the two piece grid. At 72 the other bench has 24 and misses six. A has twelve spare. The net surplus of six pieces conceals a shortage where those pieces cannot be used.

## Record B · Bench A usage

Bench A begins with sixty pieces and B with 36. Determine the first A demand that causes a local shortage and the first that exceeds the combined stock. What lies between the two points?

| A need | A need | B need | A stock | B stock | A short | B short | Unserved | Spare |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 48 | 48 | 30 | 60 | 36 | 0 | 0 | 0 | 18 |
| 49 | 49 | 30 | 60 | 36 | 0 | 0 | 0 | 17 |
| 50 | 50 | 30 | 60 | 36 | 0 | 0 | 0 | 16 |
| 51 | 51 | 30 | 60 | 36 | 0 | 0 | 0 | 15 |
| 52 | 52 | 30 | 60 | 36 | 0 | 0 | 0 | 14 |
| 53 | 53 | 30 | 60 | 36 | 0 | 0 | 0 | 13 |
| 54 | 54 | 30 | 60 | 36 | 0 | 0 | 0 | 12 |
| 55 | 55 | 30 | 60 | 36 | 0 | 0 | 0 | 11 |
| 56 | 56 | 30 | 60 | 36 | 0 | 0 | 0 | 10 |
| 57 | 57 | 30 | 60 | 36 | 0 | 0 | 0 | 9 |
| 58 | 58 | 30 | 60 | 36 | 0 | 0 | 0 | 8 |
| 59 | 59 | 30 | 60 | 36 | 0 | 0 | 0 | 7 |
| 60 | 60 | 30 | 60 | 36 | 0 | 0 | 0 | 6 |
| 61 | 61 | 30 | 60 | 36 | 1 | 0 | 1 | 6 |
| 62 | 62 | 30 | 60 | 36 | 2 | 0 | 2 | 6 |
| 63 | 63 | 30 | 60 | 36 | 3 | 0 | 3 | 6 |
| 64 | 64 | 30 | 60 | 36 | 4 | 0 | 4 | 6 |
| 65 | 65 | 30 | 60 | 36 | 5 | 0 | 5 | 6 |
| 66 | 66 | 30 | 60 | 36 | 6 | 0 | 6 | 6 |
| 67 | 67 | 30 | 60 | 36 | 7 | 0 | 7 | 6 |
| 68 | 68 | 30 | 60 | 36 | 8 | 0 | 8 | 6 |
| 69 | 69 | 30 | 60 | 36 | 9 | 0 | 9 | 6 |
| 70 | 70 | 30 | 60 | 36 | 10 | 0 | 10 | 6 |
| 71 | 71 | 30 | 60 | 36 | 11 | 0 | 11 | 6 |
| 72 | 72 | 30 | 60 | 36 | 12 | 0 | 12 | 6 |


### Interpretation

Demand of 61 first leaves A short. Combined stock is insufficient when A needs 67 alongside thirty on B. From 61 through 66 the spare pieces on B could in principle close the gap. Verify the timing and approval of a transfer before counting them as available at A.

## Exercise · Second bench stock

The second bench has only eighteen pieces. How many are needed to remove the shortage? What quantity would provide an additional six minutes at one piece per minute after the planned interval?

| B stock | A need | B need | A stock | B stock | A short | B short | Unserved | Spare |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 12 | 60 | 30 | 60 | 12 | 0 | 18 | 18 | 0 |
| 14 | 60 | 30 | 60 | 14 | 0 | 16 | 16 | 0 |
| 16 | 60 | 30 | 60 | 16 | 0 | 14 | 14 | 0 |
| 18 | 60 | 30 | 60 | 18 | 0 | 12 | 12 | 0 |
| 20 | 60 | 30 | 60 | 20 | 0 | 10 | 10 | 0 |
| 22 | 60 | 30 | 60 | 22 | 0 | 8 | 8 | 0 |
| 24 | 60 | 30 | 60 | 24 | 0 | 6 | 6 | 0 |
| 26 | 60 | 30 | 60 | 26 | 0 | 4 | 4 | 0 |
| 28 | 60 | 30 | 60 | 28 | 0 | 2 | 2 | 0 |
| 30 | 60 | 30 | 60 | 30 | 0 | 0 | 0 | 0 |
| 32 | 60 | 30 | 60 | 32 | 0 | 0 | 0 | 2 |
| 34 | 60 | 30 | 60 | 34 | 0 | 0 | 0 | 4 |
| 36 | 60 | 30 | 60 | 36 | 0 | 0 | 0 | 6 |
| 38 | 60 | 30 | 60 | 38 | 0 | 0 | 0 | 8 |
| 40 | 60 | 30 | 60 | 40 | 0 | 0 | 0 | 10 |
| 42 | 60 | 30 | 60 | 42 | 0 | 0 | 0 | 12 |
| 44 | 60 | 30 | 60 | 44 | 0 | 0 | 0 | 14 |
| 46 | 60 | 30 | 60 | 46 | 0 | 0 | 0 | 16 |
| 48 | 60 | 30 | 60 | 48 | 0 | 0 | 0 | 18 |
| 50 | 60 | 30 | 60 | 50 | 0 | 0 | 0 | 20 |
| 52 | 60 | 30 | 60 | 52 | 0 | 0 | 0 | 22 |
| 54 | 60 | 30 | 60 | 54 | 0 | 0 | 0 | 24 |
| 56 | 60 | 30 | 60 | 56 | 0 | 0 | 0 | 26 |
| 58 | 60 | 30 | 60 | 58 | 0 | 0 | 0 | 28 |
| 60 | 60 | 30 | 60 | 60 | 0 | 0 | 0 | 30 |


### Worked answer

B needs thirty and has eighteen, leaving twelve missing. Six extra minutes require six more pieces, taking the required opening balance to 36. The delivery must therefore provide eighteen pieces above the original eighteen. A is exactly covered in this exercise and has no free quantity to contribute.
