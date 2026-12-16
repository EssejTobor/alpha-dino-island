---
id: alpha-dino-island-plans-now
version: "0.6.0"
title: Now
type: plan
summary: Review the working editor, then tune and save the family outing from Beach Base to Fern River and back.
created: 2026-12-08 9:20 PM EST
updated: 2026-12-15 8:57 PM EST
tags: [plan, now, letters, pronunciation, saving, wildlife]
related: [alpha-dino-island-plans-standards, alpha-dino-island-plans-next, alpha-dino-island-handbook-verification]
---

# Version 0.12.0

**Part A is ready for review.** On December 15 the user chose to execute Part A, then Part B. [Open the editor](../game/engine/debug/editor.html), compare A and B on seed 42 and [review the comparison](questions.md#review-the-editor). Part B is the family outing below. The last accepted release is [0.11.0](../CHANGELOG.md#0110--2026-12-08). The working copy retains the original population rules and family save format. Animal artwork and movement are under separate review.

**Dinosaur Studio is paused for review.** The user confirmed the supplied close views as the visual reference and wants both appearance and movement to hold in play. Read the [proposed assignment and results](../agents-workshop/notes/dinosaur-studio.md) and [review the next step](questions.md#review-the-animal-quality-brief) before resuming work on animals. This does not change the editor or outing sequence.

**Agreed direction, December 15.** A grown-up steers while a child spots dinosaurs and answers letters. Give them frequent, distinct encounters, time to look around and a peaceful return to camp. Start with a world generation editor. Prioritize spacing, recognizable animals, convincing movement and reliable saved worlds. Keep double-clicking `index.html` offline in Chrome and Edge. The December 8 commitments to deletion, pronunciation, inclusive wording and wildlife spacing still stand.

## First milestone — Tune a world and play it

- **What:** First playtest within this version. Compare two layouts in the editor. Play the selected layout from Beach Base to Fern River and back. Walk out, meet a moving predator, help an injured dinosaur, explore past the river, return home and reopen the world. Keep the existing terrain, vehicles, roster, scoring and letter rules. Keep the editor out of normal family play.
- **Why:** This short outing tests the child's experience, wildlife placement, motion and memory together. Replaying it exposes whether a quieter island still offers enough to do.
- **Order:** Part A provides the editor and the crowded reference. In Part B, tune placement and make the opening playable with stable animal identities. Test body clearance and readable poses while tuning placement. Connect saving to those same records and verify the complete outing. Show the walk for early feedback as soon as it plays.
- **Done when:** The five items below pass. In a five-minute family playtest, the child can spot both animals, answer each question without a competing attack, recognize the rescue and find something else to investigate beyond the crossing. The grown-up can stop to talk, return home and resume later. Compare seeds 20 and 42 plus an unfamiliar seed. Check walking, flight, landing and the existing dive still work offline. The user judges pacing and fun.
- **Evidence so far:** The editor comparison is working. The family outing, save changes and family playtest remain ahead. The [release checks](../handbook/verification.md) still apply. Record an intentional new wildlife baseline separately from unchanged terrain and landmarks.

## World generation editor first

- **What:** [Part A](../README.md#compare-wildlife-layouts-for-playtesting) opens offline. Compare A, the original game, with one named trial B on the same seed. Play either from camp and return to the same survey. The browser keeps versioned settings when storage is available. Test progress is temporary.
- **Why:** Use the same terrain, resident generation and activation rules for the map and the game. A separate preview generator could show a world nobody can play. B starts at one ordinary site per four chunks so density is the only change. The earlier trail estimates below suggested this was worth trying.
- **Controls:** Set land area per site, minimum separation of ordinary site centres, predator chance, group chance and maximum group size. Pan, zoom, filter, inspect a resident or survey open land. The white frame covers 144 m × 144 m. The active count, estimated full-turn sightings, 27 m reach and possible letter targets answer different questions.
- **Limits:** Each survey starts with the nine chunks around the selected point at rest. A moving player can meet different animals. A clear line inside the half-contrast distance is an estimate. It cannot establish what a child notices. The opening trio, landmark encounters and swimmers retain their original rules. Experimental groups start together and move individually. Terrain editing, body clearance and lasting changes to wildlife remain separate work.
- **Done when:** Regenerating a seed repeats the comparison. Map and play agree at camp before motion on identity, species, position, condition and active selection. Changing spacing preserves terrain. Returning or restarting leaves family checkpoints intact. The user can compare the two layouts and decide how to tune the walk.
- **Evidence so far:** December 15, offline Chrome and Edge on Windows, from a clean portable copy. Both layouts matched the starting residents on seeds 42, 20 and 739. Estimated sightings at camp changed from 6 to 3, 6 to 3 and 5 to 4 respectively. Seed 42 still shows all three scripted animals in B. The [editor checks](../CHANGELOG.md#world-generation-editor--2026-12-15) cover the original game separately. Local evidence is in `agents-workshop/checks/editor-part-a/`.

## A peaceful arrival and two distinct encounters

- **What:** Agreed in principle for `game/world/places/camp/` and `game/world/wildlife/`. Remove the scripted grazer. The seed picks a predator about 20 m from arrival, beyond the gate. Put the injured animal about 64 m away near Fern River. Measure from the starting player position.
- **Why:** The gate is 18.4 m away. The current predator starts 13 m away. Its [tutorial rule](../game/world/wildlife/habits.js) holds it still while the player is safe or over 18 m away. Moving its starting point alone would keep it frozen.
- **Recommendation:** Let it patrol visibly from landing, with enough clearance for its whole body. Keep camp safe and the gate open. Reserve both encounters against wandering and newly placed animals. Keep the rescue safe from pursuit. Choose dry ground 60–68 m away beside the crossing.
- **Done when:** Across seeds 1–30, both normal and skipped arrival lead to a moving animal beyond the gate. Waiting at camp is safe. The animal stays available without blocking the path. The injured animal can be reached on foot and helped without standing on the bridge. No extra scripted grazer or replacement interrupts either encounter.
- **Evidence so far:** December 15 simulations reproduced the stationary predator for ten seconds on all 30 seeds. A dry candidate passed the initial ground check within 60–68 m on all 30. Model clearance and actual views remain untested.

## Animals no longer crowd the player

- **What:** Agreed goal for `game/world/terrain/`, `game/world/wildlife/` and `game/engine/rendering/`. A full turn on an ordinary trail should usually reveal one or two dinosaurs. A deliberate group is an exception. Forest cover can hide an animal that would be visible across a meadow.
- **Why:** [Placement](../game/world/wildlife/resident-placement.js) tries two land animals per 48 m × 48 m square. The nine loaded squares cover 144 m × 144 m. The [nearest nine](../game/world/wildlife/active-residents.js) can stay active together. Haze only halves contrast at about 82 m. Replacement and pursuit can crowd the same place again.
- **Recommended architecture:** Generate suitable sites from world seed, generation version and coordinates. Give each site one owner and check neighbouring sites across boundaries so visiting in a different order gives the same population. Start with a solitary animal per roughly 83 m × 83 m to 96 m × 96 m of suitable land. Weight random species choices by habitat and available room. Count group members against the local allowance. Leave unsuitable land empty.
- **Continuity:** Each resident keeps an identity, home, position, condition and optional group identity. Changing position across a boundary keeps the identity. Near animals move and react. Distant ones can rest in memory, with simpler models where visible. Drawing distance, simulation range and quality may change independently. Returning, changing quality or looking away must never reroll a resident, undo a rescue or immediately refill a cleared encounter.
- **Done when:** Proposed test across seeds 1–30 at ten inland trail positions each, 30 m apart from 90 m to 360 m inland of the coordinate origin. At least 80% of ordinary stops show one or two potential sightings, at most 10% show none and none show five unrelated animals. Count individuals and groups separately. Check actual full turns, time between playable encounters, simultaneous threats and body overlap on walks through forest, meadow and ridge. Repeat in reverse and at Low and Standard detail. Compare the same initial residents and homes.
- **Evidence so far:** December 15 static line-of-sight estimates within 82 m at those 300 stops averaged 7.08 now, 5.33 at one per square, 1.80 at one per three and 1.31 at one per four. The last two staggered layouts gave one or two sightings at 78% and 86% of stops. Forest accounted for 253 samples. These estimates exclude motion and do not establish what children notice or how often a question is available.

## Recognizable movement and recovery

- **What:** In `game/world/wildlife/` and `game/world/player/`, account for body length, width and turning room when placing and moving animals. Start with the opening pair and compare a small hunter, large hunter, horned grazer and long-necked giant using existing art.
- **Why:** The current 1.25 m movement radius cap allows long bodies to overlap. A child also needs to know which animal needs help.
- **Done when:** No walking through bodies, trapping the player or sweeping through the gate in the test route. From near and far, the animal looks alive when idle, moves with planted feet and turns with believable weight. A fallen animal shows life, visibly gets up after rescue and remains recognizable. A stunned predator looks different from an injured grazer. Keep injury recoverable in this milestone.
- **Evidence so far:** December 5 beach playtest pictures show overlap. The current game has a recoverable fallen state and no separate death state. On December 15, testing the actual supplied close models exposed a Triceratops tail below ground during recovery, airborne Brachiosaurus strides and excess toe movement. [The working studies](../agents-workshop/notes/dinosaur-studio.md#findings-and-limits) have not passed review. Check the existing special visit privately through ordinary play as a separate sequence.

## Delete saved worlds inside the game

- **What:** Agreed expansion for `game/engine/saving/` and `game/ui/`. Save and resume individual worlds, show and reuse a seed for a fresh comparison, and delete a selected world after confirmation. Retain portable export and reopen.
- **Why:** The seed reconstructs original terrain. It cannot tell the family which animal they helped. The current menu can show a checkpoint that failed to reach disk.
- **Recommendation:** Bundle SQLite offline and keep each world's database in browser storage through IndexedDB. Store the world identity separately from its seed, generator version and settings. Save changes to residents including departures, player progress, vehicles and changed places. Keep the previous good checkpoint until the new write succeeds. Warn on failure and offer export. Keep existing files untouched and explain incompatible versions. Older saves may be retired under the December 8 decision.
- **Done when:** After fully restarting both browsers offline, the same rescued individual, positions, vehicles and progress return. Reusing the seed makes an independent world. Cancelling deletion changes nothing. Confirming removes only that browser world, even after restart and pending writes. Exported copies survive. Test interrupted writes, unavailable storage, portable reopen and an extended outing for stalls and save growth.
- **Evidence so far:** On December 15 a simulated failure showed checkpoint 40 in memory but reopened 39. A separate offline SQLite and IndexedDB trial in Chrome and Edge restored animal records and kept one of two worlds after deleting the other and reopening the tab. Browser-private file access failed. Packaging, full restarts and performance remain unverified.

**Remaining release work.** The two agreed items below can follow the first playtest. The [later roadmap](next.md) is separate.

## "Player" instead of "Dad" everywhere

- **What:** every word on screen, every name in the code and every document in the repository says "player" where it now says "Dad". The words on screen are in `game/ui/`; the change also touches every folder whose code or documents say "Dad".
- **Why:** the game is open source and public, so it is for anyone who plays it, not one family.
- **Done when:** a search of the whole repository for "Dad" finds nothing, apart from past entries in `CHANGELOG.md` and the coordination log in `agents-workshop/notes/`, which record what was true then.
- **Evidence so far:** The accepted 0.11.0 build still uses the family-specific label on the hint. The [workflow](../handbook/workflow.md#working-with-the-user) defines the two roles for contributors.

## The dinosaur's name and how to say it, shown at once

- **What:** each species folder in `game/world/wildlife/species/` says how its name is pronounced. The letter question card shows the dinosaur's name and how to say it the moment it opens, and the hint button (now labelled "Dad hint", opened with Space) is gone. The card is in `game/gameplay/letters/` and `game/ui/`.
- **Why:** the grown-up says the name out loud so the child can find its first letter, which is what the hint button was for. Needing a button press for every dinosaur adds a step to every question, and many names are hard to say without a pronunciation.
- **Done when:** every species folder has its pronunciation, and every letter question opens with the name and pronunciation visible and no hint button.
- **Evidence so far:** On December 15, [Studio](../agents-workshop/tools/dinosaur-studio.html) displayed the species-owned readings and facts for 79 real animals. The three fictional residents still need readings. Coordinate loading and display with the gameplay session. Pronunciation is still absent from the 0.11.0 cards. Start with the [question card](../game/ui/question-card.js) and [species template](../game/world/wildlife/species/_template/SPECIES.md).
