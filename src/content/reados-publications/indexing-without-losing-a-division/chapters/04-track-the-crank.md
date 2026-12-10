---
book: indexing-without-losing-a-division
chapterSlug: track-the-crank
order: 4
title: "Track the crank through an interruption"
description: "Use a movement ledger to recover the work station when the visible plate-hole sequence repeats several times per dial."
draft: false
---

At handover the crank pin is in hole six. The dial has a protective screen over its markings and the traveller says “resume after lunch”. Which station is next? The pin returns to hole six every third division. The observation alone cannot tell the incoming operator whether two, five or eight moves have been completed.

This is an illustration. The Banksia ledger records last confirmed work station, starting hole, whole turns, forward spaces, end hole and whether the mark has already been made. After two moves the dial is at S2, thirty degrees from its keyed zero. A third move ends at hole zero and station S3. Returning the crank to a familiar place has advanced the work by another fifteen degrees.

## Separate movement from marking

A pause can occur after the index move and before the mark. Record “S2 located, mark pending” if that is what the evidence shows. “Two done” may instead mean two marks including S0, which would put the most recent marked station at S1. An ambiguous record must be reconciled with an independent observation before an irreversible marking operation.

One class uses paper tokens on a mock dial. The incoming student first points to the last confirmed mark on the paper, then identifies the intended station on a separate angle scale attached to the simulated work. Only then does the student enter the next action. A repeated mark and a missed mark produce different records even when the same number of crank movements appears in the ledger.

```figure
type: svg
title: The crank plate and its fractional movement
caption: Numbering starts at zero. The plate circle and the work circle are different objects.
alt: Equally spaced points around a circular reference.
viewbox: 0 0 530 240
body:
<circle class="lf" cx="150.00" cy="123.00" r="76.00"/>
<circle class="bxa" cx="150.00" cy="123.00" r="3.00"/>
<circle class="bxa" cx="226.00" cy="123.00" r="4.00"/>
<circle class="bx" cx="221.42" cy="97.01" r="4.00"/>
<circle class="bx" cx="208.22" cy="74.15" r="4.00"/>
<circle class="bx" cx="188.00" cy="57.18" r="4.00"/>
<circle class="bx" cx="163.20" cy="48.15" r="4.00"/>
<circle class="bx" cx="136.80" cy="48.15" r="4.00"/>
<circle class="bx" cx="112.00" cy="57.18" r="4.00"/>
<circle class="bx" cx="91.78" cy="74.15" r="4.00"/>
<circle class="bx" cx="78.58" cy="97.01" r="4.00"/>
<circle class="bx" cx="74.00" cy="123.00" r="4.00"/>
<circle class="bx" cx="78.58" cy="148.99" r="4.00"/>
<circle class="bx" cx="91.78" cy="171.85" r="4.00"/>
<circle class="bxa" cx="112.00" cy="188.82" r="4.00"/>
<circle class="bx" cx="136.80" cy="197.85" r="4.00"/>
<circle class="bx" cx="163.20" cy="197.85" r="4.00"/>
<circle class="bx" cx="188.00" cy="188.82" r="4.00"/>
<circle class="bx" cx="208.22" cy="171.85" r="4.00"/>
<circle class="bx" cx="221.42" cy="148.99" r="4.00"/>
<text class="txs" x="235" y="127">0</text>
<text class="txs" x="285" y="74">Crank plate</text>
<text class="txs" x="285" y="105">18 equal spaces</text>
<text class="txs" x="285" y="145">12 spaces = 2/3 turn</text>
```

```figure
type: layers
title: Reconcile an interruption
caption: Use a movement ledger to recover the work station when the visible plate-hole sequence repeats several times per dial.
- Pin | Read the plate position
- Work | Identify the station relative to the key
- Mark | Check whether engraving already occurred
```

## Design a traveller with a recoverable stopping point

A useful traveller records two different events. The first is confirmation that the work is at its intended position. The second is completion of the mark at that position. A power interruption, a shift change or a question about a drawing can fall between the two events. One tick against a station cannot always describe which side of that boundary the job reached.

Consider a paper simulation stopped with the pin at hole twelve and a confirmed line at S3. The pin position could be consistent with S4, S7 or several later stations. A separate keyed observation showing sixty degrees supports S4. If the engraving record for S4 is blank, that suggests an unmarked located station, but absence of a tick is not proof of an absent mark. Inspect the visible line record before authorising another marking action. Keep confirmed evidence separate from inference.

A photograph of the crank pin can be useful when its hole circle, starting reference and direction are identifiable. It still shows a position within one crank revolution. It cannot reveal how many complete revolutions preceded it. Photographing the independently referenced work position supplies a different piece of information. Two photographs of the pin do not supply the missing work observation.

## Recover a sequence using modular arithmetic

For an eighteen-hole circle add twelve to the current label and reduce modulo eighteen. The sequence repeats after three moves because three times twelve is thirty-six, an exact multiple of eighteen. During those moves the integer component adds three whole turns and the fractional components add two. Five crank turns on a forty to one head produce one eighth of a work revolution, or forty-five degrees.

At a pause, use this short repeat as a quick challenge. If someone identifies the current work station from the hole alone, ask for a second station with the same hole. Adding three gives one whenever it lies within the work schedule. Once that ambiguity is visible on paper, it becomes easier to justify a separate column for work station even to an experienced operator who normally remembers the sequence.

The same logic gives a useful check for other circles. On the fifteen-hole alternative the fractional move is ten spaces. Three moves use thirty spaces and again return the pin to its starting label. The raw hole numbers differ between the two ledgers while the work positions agree. A mid-job plate change therefore invalidates a literal prediction of destination labels from the old circle even if the recalculated work movement is exact.

## Make uncertainty visible in the handover

One classroom traveller uses a short sentence at each exceptional stop. It names the last independently verified station, reports whether its line is visible and records the unresolved observation. For example, the operator can state that the keyed scale confirms ninety degrees, the pin is seated at its expected label and the marking state at S6 is awaiting inspection. That sentence gives the incoming reader a definite task.

Sometimes no independent work reference can be recovered without disturbing the setup. The correct ledger entry then preserves the ambiguity. On a paper dial this may mean restarting the simulation with a new sheet. On a production component a responsible person must decide how the existing piece may be inspected or recovered. Guessing the most likely hole sequence can compound a recoverable interruption into an irreversible duplicate mark.

A second reader can test the completeness of the handover without seeing the original job. Give that reader the ledger with one line deliberately obscured. Ask them to identify the set of possible work states, the observation that separates them and the marking action that must wait. A card that produces a confident but unique answer from insufficient evidence needs revision. The desirable result is a reliable distinction between known, inferable and still ambiguous.

As a final check, compare the expected station, observed pin and independently observed work angle after resuming the simulation. If the evidence disagrees, preserve the mismatch. Rewriting the old row to match the newest observation erases the clue that could identify a missed turn, a transposed label or an incorrect starting reference.

Include the direction of travel as seen from the specified face. A correct hole label reached by an unintended route is insufficient evidence of the commanded angular movement.


## Trial A · Recover an interrupted traveller

The last signed position in this portion of the D24 traveller is station 0. The head has a stationary eighteen-hole circle and was initially pinned at zero. Each full division requires one whole turn followed by twelve forward spaces. Reconstruct the expected pin station and work angle for each row. The rightmost column predicts the pin destination for the following move, independently of whether the current mark is already engraved.

| Work station | Current pin hole | Keyed angle degrees | Identity to reconcile | Next pin hole |
| --- | --- | --- | --- | --- |
| 0 | 0 | 0.000 | Confirm mark S0 | 12 |
| 1 | 12 | 15.000 | Confirm mark S1 | 6 |
| 2 | 6 | 30.000 | Confirm mark S2 | 0 |
| 3 | 0 | 45.000 | Confirm mark S3 | 12 |
| 4 | 12 | 60.000 | Confirm mark S4 | 6 |
| 5 | 6 | 75.000 | Confirm mark S5 | 0 |
| 6 | 0 | 90.000 | Confirm mark S6 | 12 |
| 7 | 12 | 105.000 | Confirm mark S7 | 6 |


### Interpretation

The opening observed pin should be in hole 0. Three moves later it returns there although the work has moved forty-five degrees. If the pin is found at hole 6, both positions 2 and 5 fit within this short record. Their expected work positions differ by forty-five degrees. Identify an independent angular observation or legible completed mark tied to the key. Without that evidence record the interruption and hold the irreversible action.

## Trial B · Recover an interrupted traveller

The last signed position in this portion of the D24 traveller is station 3. The head has a stationary eighteen-hole circle and was initially pinned at zero. Each full division requires one whole turn followed by twelve forward spaces. Reconstruct the expected pin station and work angle for each row. The rightmost column predicts the pin destination for the following move, independently of whether the current mark is already engraved.

| Work station | Current pin hole | Keyed angle degrees | Identity to reconcile | Next pin hole |
| --- | --- | --- | --- | --- |
| 3 | 0 | 45.000 | Confirm mark S3 | 12 |
| 4 | 12 | 60.000 | Confirm mark S4 | 6 |
| 5 | 6 | 75.000 | Confirm mark S5 | 0 |
| 6 | 0 | 90.000 | Confirm mark S6 | 12 |
| 7 | 12 | 105.000 | Confirm mark S7 | 6 |
| 8 | 6 | 120.000 | Confirm mark S8 | 0 |
| 9 | 0 | 135.000 | Confirm mark S9 | 12 |
| 10 | 12 | 150.000 | Confirm mark S10 | 6 |


### Interpretation

The opening observed pin should be in hole 0. Three moves later it returns there although the work has moved forty-five degrees. If the pin is found at hole 6, both positions 5 and 8 fit within this short record. Their expected work positions differ by forty-five degrees. Identify an independent angular observation or legible completed mark tied to the key. Without that evidence record the interruption and hold the irreversible action.

## Trial C · Recover an interrupted traveller

The last signed position in this portion of the D24 traveller is station 8. The head has a stationary eighteen-hole circle and was initially pinned at zero. Each full division requires one whole turn followed by twelve forward spaces. Reconstruct the expected pin station and work angle for each row. The rightmost column predicts the pin destination for the following move, independently of whether the current mark is already engraved.

| Work station | Current pin hole | Keyed angle degrees | Identity to reconcile | Next pin hole |
| --- | --- | --- | --- | --- |
| 8 | 6 | 120.000 | Confirm mark S8 | 0 |
| 9 | 0 | 135.000 | Confirm mark S9 | 12 |
| 10 | 12 | 150.000 | Confirm mark S10 | 6 |
| 11 | 6 | 165.000 | Confirm mark S11 | 0 |
| 12 | 0 | 180.000 | Confirm mark S12 | 12 |
| 13 | 12 | 195.000 | Confirm mark S13 | 6 |
| 14 | 6 | 210.000 | Confirm mark S14 | 0 |
| 15 | 0 | 225.000 | Confirm mark S15 | 12 |


### Interpretation

The opening observed pin should be in hole 6. Three moves later it returns there although the work has moved forty-five degrees. If the pin is found at hole 12, both positions 10 and 13 fit within this short record. Their expected work positions differ by forty-five degrees. Identify an independent angular observation or legible completed mark tied to the key. Without that evidence record the interruption and hold the irreversible action.

## Exercise · Recover an interrupted traveller

The last signed position in this portion of the D24 traveller is station 15. The head has a stationary eighteen-hole circle and was initially pinned at zero. Each full division requires one whole turn followed by twelve forward spaces. Reconstruct the expected pin station and work angle for each row. The rightmost column predicts the pin destination for the following move, independently of whether the current mark is already engraved.

| Work station | Current pin hole | Keyed angle degrees | Identity to reconcile | Next pin hole |
| --- | --- | --- | --- | --- |
| 15 | 0 | 225.000 | Confirm mark S15 | 12 |
| 16 | 12 | 240.000 | Confirm mark S16 | 6 |
| 17 | 6 | 255.000 | Confirm mark S17 | 0 |
| 18 | 0 | 270.000 | Confirm mark S18 | 12 |
| 19 | 12 | 285.000 | Confirm mark S19 | 6 |
| 20 | 6 | 300.000 | Confirm mark S20 | 0 |
| 21 | 0 | 315.000 | Confirm mark S21 | 12 |
| 22 | 12 | 330.000 | Confirm mark S22 | 6 |


### Worked answer

The opening observed pin should be in hole 0. Three moves later it returns there although the work has moved forty-five degrees. If the pin is found at hole 6, both positions 17 and 20 fit within this short record. Their expected work positions differ by forty-five degrees. Identify an independent angular observation or legible completed mark tied to the key. Without that evidence record the interruption and hold the irreversible action.
