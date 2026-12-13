---
book: reducing-machine-changeover-time
chapterSlug: plan-two-independent-paths
order: 4
title: "Plan two independent paths"
description: "Compare a serial baseline with two independent packages and identify when a delayed handover removes the saving."
draft: false
---

Joel has found a day when the entire pack will be ready in advance. The clerk has accepted the later filing. That leaves a forty minute core. Two entries inside it interest him. Mara’s team needs sixteen minutes to complete one package. Another team needs eleven minutes to complete a separate package. Both currently wait for the same opening decision.

Before changing the roster, Joel asks each team to describe what it receives at the start and what it hands over at the end. One missing dependency could turn a convincing sketch into a sequence of people waiting for each other.

```figure
type: svg
title: Two paths meet at minute 24
caption: The opening takes eight minutes. The longer package takes sixteen. Five minutes of closeout follow.
alt: A ends at minute 24. B finishes at 19. The shared close ends at 29.
viewbox: 0 0 500 240
body:
<path class="la" d="M30 115H142V65H366V115H436 M142 115V165H296"/>
<text class="txs" x="44" y="99">Open 8</text>
<text class="txs" x="188" y="48">A takes 16</text>
<text class="txs" x="170" y="190">B takes 11</text>
<text class="txs" x="376" y="96">Close 5</text>
<text class="txs" x="264" y="150">19</text>
<text class="txs" x="375" y="68">24</text>
<text class="txs" x="429" y="140">29</text>
```

## Test the claim of independence

In this illustration the opening takes eight minutes and supplies both teams with their approved information. Each has its own authorised resources and work area. Neither needs a result from the other during its package. The person responsible for the five minute close needs both records before beginning.

If a single reviewer must attend both packages throughout, the proposed arrangement fails this test. If only a brief common review is needed, show it as a shared step in the correct place. Do not hide it inside both durations and assume the same person can meet both commitments. Any change to concurrent work requires site approval before a trial.

## Start a second clock at the fork

The branch clock starts when the common opening ends. With both teams present, A finishes at sixteen and B at eleven on this clock. Add the opening to put those finishes at minutes 24 and nineteen on the cell clock. Closeout can start at 24 and finish at 29.

The serial alternative takes eight plus sixteen plus eleven plus five. Its forty minutes include exactly the same four work elements. The eleven minutes recovered are the time during which B can run alongside A. There is no reduction in either team’s assigned work.

## Read a late arrival correctly

Imagine B is released by another job nine minutes after the fork. The second package finishes at twenty on the branch clock. A has already finished at sixteen. The cell now takes eight plus twenty plus five, or 33 minutes. Four of the original eleven saved minutes have gone.

A frequent error is to add the whole nine minute delay to 29. That overlooks the five minutes that B originally finished ahead. Another error is to count the delay from the beginning of the opening. Ask for the time at which B could first have started and measure the delay from there.

## Decide what the comparison permits

The worksheets hold the original serial plan fixed. A person arriving too late for even the serial slot would also delay that plan if the same person were indispensable. In that case revise both alternatives and compare them again. A negative saving against an on-time baseline is a warning about the proposed promise.

For the next trial Joel records the latest arrival consistent with the target and names the person who checks availability. He also retains the authorised serial schedule. If the second team cannot attend, the planner can give production a credible revised time instead of leaving two open jobs dependent on the same crew.

Compare two independent paths with the serial plan, allowing for a delay on the second path. See the [BIZOMAT guide](/tools/parallel-setup-time/) for the inputs and use the [calculator](/tools/?tool=parallel-setup-time) to check the applicable step.

Review the preceding method in [Move preparation outside the stop](/reados/publications/reducing-machine-changeover-time/move-preparation-outside-the-stop/).

```figure
type: layers
title: From shared opening to common close
caption: Compare a serial baseline with two independent packages and identify when a delayed handover removes the saving.
- Record | Shared opening
- Calculate | Later finish
- Check | Common close
```

```figure
type: svg
title: Delayed second team
caption: Parallel minutes against delay min in the delayed second team worksheet. Lines connect simulated observations.
alt: The plotted values range from 29.00000 to 48.00000. The full data appear in the matching worksheet below.
viewbox: 0 0 500 240
body:
<path class="lf" d="M90 55V175H449"/>
<text class="txs" x="90" y="34">Parallel minutes</text>
<text class="txs" x="3" y="70">50.28</text>
<text class="txs" x="3" y="178">26.72</text>
<text class="txs" x="82" y="193">0.0</text>
<text class="txs" x="388" y="193">24.0</text>
<text class="txs" x="172" y="220">Delay min</text>
<path class="la" d="M90.00 164.55 L104.58 164.55 L119.17 164.55 L133.75 164.55 L148.33 164.55 L162.92 164.55 L177.50 159.96 L192.08 155.38 L206.67 150.80 L221.25 146.21 L235.83 141.63 L250.42 137.04 L265.00 132.46 L279.58 127.88 L294.17 123.29 L308.75 118.71 L323.33 114.12 L337.92 109.54 L352.50 104.96 L367.08 100.37 L381.67 95.79 L396.25 91.20 L410.83 86.62 L425.42 82.04 L440.00 77.45"/>
<circle class="bxa" cx="90.00" cy="164.55" r="3"/>
<circle class="bxa" cx="104.58" cy="164.55" r="3"/>
<circle class="bxa" cx="119.17" cy="164.55" r="3"/>
<circle class="bxa" cx="133.75" cy="164.55" r="3"/>
<circle class="bxa" cx="148.33" cy="164.55" r="3"/>
<circle class="bxa" cx="162.92" cy="164.55" r="3"/>
<circle class="bxa" cx="177.50" cy="159.96" r="3"/>
<circle class="bxa" cx="192.08" cy="155.38" r="3"/>
<circle class="bxa" cx="206.67" cy="150.80" r="3"/>
<circle class="bxa" cx="221.25" cy="146.21" r="3"/>
<circle class="bxa" cx="235.83" cy="141.63" r="3"/>
<circle class="bxa" cx="250.42" cy="137.04" r="3"/>
<circle class="bxa" cx="265.00" cy="132.46" r="3"/>
<circle class="bxa" cx="279.58" cy="127.88" r="3"/>
<circle class="bxa" cx="294.17" cy="123.29" r="3"/>
<circle class="bxa" cx="308.75" cy="118.71" r="3"/>
<circle class="bxa" cx="323.33" cy="114.12" r="3"/>
<circle class="bxa" cx="337.92" cy="109.54" r="3"/>
<circle class="bxa" cx="352.50" cy="104.96" r="3"/>
<circle class="bxa" cx="367.08" cy="100.37" r="3"/>
<circle class="bxa" cx="381.67" cy="95.79" r="3"/>
<circle class="bxa" cx="396.25" cy="91.20" r="3"/>
<circle class="bxa" cx="410.83" cy="86.62" r="3"/>
<circle class="bxa" cx="425.42" cy="82.04" r="3"/>
<circle class="bxa" cx="440.00" cy="77.45" r="3"/>
```

## Record A · Delayed second team

Find the latest delay that leaves the finish completely unchanged. Then find the latest delay that still meets a thirty minute target. Explain why the two answers differ.

| Delay min | A ends | B ends | Finish gap | Serial | Parallel | Saved | Controls |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 16 | 11 | 5 | 40 | 29 | 11 | A |
| 1 | 16 | 12 | 4 | 40 | 29 | 11 | A |
| 2 | 16 | 13 | 3 | 40 | 29 | 11 | A |
| 3 | 16 | 14 | 2 | 40 | 29 | 11 | A |
| 4 | 16 | 15 | 1 | 40 | 29 | 11 | A |
| 5 | 16 | 16 | 0 | 40 | 29 | 11 | Both |
| 6 | 16 | 17 | 1 | 40 | 30 | 10 | B |
| 7 | 16 | 18 | 2 | 40 | 31 | 9 | B |
| 8 | 16 | 19 | 3 | 40 | 32 | 8 | B |
| 9 | 16 | 20 | 4 | 40 | 33 | 7 | B |
| 10 | 16 | 21 | 5 | 40 | 34 | 6 | B |
| 11 | 16 | 22 | 6 | 40 | 35 | 5 | B |
| 12 | 16 | 23 | 7 | 40 | 36 | 4 | B |
| 13 | 16 | 24 | 8 | 40 | 37 | 3 | B |
| 14 | 16 | 25 | 9 | 40 | 38 | 2 | B |
| 15 | 16 | 26 | 10 | 40 | 39 | 1 | B |
| 16 | 16 | 27 | 11 | 40 | 40 | 0 | B |
| 17 | 16 | 28 | 12 | 40 | 41 | -1 | B |
| 18 | 16 | 29 | 13 | 40 | 42 | -2 | B |
| 19 | 16 | 30 | 14 | 40 | 43 | -3 | B |
| 20 | 16 | 31 | 15 | 40 | 44 | -4 | B |
| 21 | 16 | 32 | 16 | 40 | 45 | -5 | B |
| 22 | 16 | 33 | 17 | 40 | 46 | -6 | B |
| 23 | 16 | 34 | 18 | 40 | 47 | -7 | B |
| 24 | 16 | 35 | 19 | 40 | 48 | -8 | B |


### Interpretation

Path B can start five minutes late and still finish at sixteen on the common path clock. The total stays at 29. At six minutes of delay the finish moves to seventeen and the total reaches thirty. The schedule contains five minutes of path flexibility and one further minute of target allowance.

## Record B · Faster first team

Suppose the first team cuts its package to ten minutes at no extra cost. Does this deliver the full six minutes of improvement with an immediate second start? What happens with five minutes of delay?

| Delay min | A ends | B ends | Finish gap | Serial | Parallel | Saved | Controls |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 10 | 11 | 1 | 34 | 24 | 10 | B |
| 1 | 10 | 12 | 2 | 34 | 25 | 9 | B |
| 2 | 10 | 13 | 3 | 34 | 26 | 8 | B |
| 3 | 10 | 14 | 4 | 34 | 27 | 7 | B |
| 4 | 10 | 15 | 5 | 34 | 28 | 6 | B |
| 5 | 10 | 16 | 6 | 34 | 29 | 5 | B |
| 6 | 10 | 17 | 7 | 34 | 30 | 4 | B |
| 7 | 10 | 18 | 8 | 34 | 31 | 3 | B |
| 8 | 10 | 19 | 9 | 34 | 32 | 2 | B |
| 9 | 10 | 20 | 10 | 34 | 33 | 1 | B |
| 10 | 10 | 21 | 11 | 34 | 34 | 0 | B |
| 11 | 10 | 22 | 12 | 34 | 35 | -1 | B |
| 12 | 10 | 23 | 13 | 34 | 36 | -2 | B |
| 13 | 10 | 24 | 14 | 34 | 37 | -3 | B |
| 14 | 10 | 25 | 15 | 34 | 38 | -4 | B |
| 15 | 10 | 26 | 16 | 34 | 39 | -5 | B |
| 16 | 10 | 27 | 17 | 34 | 40 | -6 | B |
| 17 | 10 | 28 | 18 | 34 | 41 | -7 | B |
| 18 | 10 | 29 | 19 | 34 | 42 | -8 | B |
| 19 | 10 | 30 | 20 | 34 | 43 | -9 | B |
| 20 | 10 | 31 | 21 | 34 | 44 | -10 | B |
| 21 | 10 | 32 | 22 | 34 | 45 | -11 | B |
| 22 | 10 | 33 | 23 | 34 | 46 | -12 | B |
| 23 | 10 | 34 | 24 | 34 | 47 | -13 | B |
| 24 | 10 | 35 | 25 | 34 | 48 | -14 | B |


### Interpretation

With no delay the second team takes eleven and sets the new total at 24. Only five minutes are recovered against 29. At five minutes of delay the second path finishes at sixteen and the whole operation still takes 29. The six minute local reduction no longer moves release.

## Exercise · Longer closeout

A common closeout grows by four minutes. Determine the minimum elapsed time and the delay at which the proposed plan first becomes slower than its own serial alternative. Keep the new closeout in both comparisons.

| Delay min | A ends | B ends | Finish gap | Serial | Parallel | Saved | Controls |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 16 | 11 | 5 | 44 | 33 | 11 | A |
| 1 | 16 | 12 | 4 | 44 | 33 | 11 | A |
| 2 | 16 | 13 | 3 | 44 | 33 | 11 | A |
| 3 | 16 | 14 | 2 | 44 | 33 | 11 | A |
| 4 | 16 | 15 | 1 | 44 | 33 | 11 | A |
| 5 | 16 | 16 | 0 | 44 | 33 | 11 | Both |
| 6 | 16 | 17 | 1 | 44 | 34 | 10 | B |
| 7 | 16 | 18 | 2 | 44 | 35 | 9 | B |
| 8 | 16 | 19 | 3 | 44 | 36 | 8 | B |
| 9 | 16 | 20 | 4 | 44 | 37 | 7 | B |
| 10 | 16 | 21 | 5 | 44 | 38 | 6 | B |
| 11 | 16 | 22 | 6 | 44 | 39 | 5 | B |
| 12 | 16 | 23 | 7 | 44 | 40 | 4 | B |
| 13 | 16 | 24 | 8 | 44 | 41 | 3 | B |
| 14 | 16 | 25 | 9 | 44 | 42 | 2 | B |
| 15 | 16 | 26 | 10 | 44 | 43 | 1 | B |
| 16 | 16 | 27 | 11 | 44 | 44 | 0 | B |
| 17 | 16 | 28 | 12 | 44 | 45 | -1 | B |
| 18 | 16 | 29 | 13 | 44 | 46 | -2 | B |
| 19 | 16 | 30 | 14 | 44 | 47 | -3 | B |
| 20 | 16 | 31 | 15 | 44 | 48 | -4 | B |
| 21 | 16 | 32 | 16 | 44 | 49 | -5 | B |
| 22 | 16 | 33 | 17 | 44 | 50 | -6 | B |
| 23 | 16 | 34 | 18 | 44 | 51 | -7 | B |
| 24 | 16 | 35 | 19 | 44 | 52 | -8 | B |


### Worked answer

The minimum becomes 33. With a delay of sixteen path B ends at 27 and the parallel plan takes 44, tying the new serial baseline. A delay of seventeen gives 45 and loses one minute. The shared closeout affects both totals equally, leaving the break-even delay unchanged.
