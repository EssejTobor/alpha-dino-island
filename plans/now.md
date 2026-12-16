---
id: alpha-dino-island-plans-now
version: "0.4.0"
title: Now
type: plan
summary: Proposed editor-first milestone to tune and play the same world, from Beach Base to Fern River and back, with reliable saves.
created: 2026-12-08 9:20 PM EST
updated: 2026-12-15 7:43 PM EST
tags: [plan, now, letters, pronunciation, saving, wildlife]
related: [alpha-dino-island-plans-standards, alpha-dino-island-plans-next, alpha-dino-island-handbook-verification]
---

# Version 0.12.0

**Awaiting approval.** The last accepted game is [0.11.0](../CHANGELOG.md#0110--2026-12-08). This is a plan only. Wait for [agreement on the first milestone](questions.md#approve-the-first-outing) before implementation. Approval to build the milestone is separate from accepting the release.

**Agreed direction, December 15.** A grown-up steers while a child spots dinosaurs and answers letters. Give them frequent, distinct encounters, time to look around and a peaceful return to camp. Start with a world generation editor. Prioritize spacing, recognizable animals, convincing movement and reliable saved worlds. Keep double-clicking `index.html` offline in Chrome and Edge. The December 8 commitments to deletion, pronunciation, inclusive wording and wildlife spacing still stand.

## First milestone — Tune a world and play it

- **What:** Proposed first playtest within this version. Compare two layouts in the editor. Play the selected layout from Beach Base to Fern River and back. Walk out, meet a moving predator, help an injured dinosaur, explore past the river, return home and reopen the world. Keep the existing terrain, vehicles, roster, scoring and letter rules. Keep the editor out of normal family play.
- **Why:** This short outing tests the child's experience, wildlife placement, motion and memory together. Replaying it exposes whether a quieter island still offers enough to do.
- **Proposed order:** First build the editor against the current generator and capture the crowded baseline. Then connect the proposed placement controls and make the opening playable with stable animal identities. Test body clearance and readable poses while tuning placement. Connect saving to those same records and verify the complete outing. Show the walk for early feedback as soon as it plays.
- **Done when:** The five items below pass. In a five-minute family playtest, the child can spot both animals, answer each question without a competing attack, recognize the rescue and find something else to investigate beyond the crossing. The grown-up can stop to talk, return home and resume later. Compare seeds 20 and 42 plus an unfamiliar seed. Check walking, flight, landing and the existing dive still work offline. The user judges pacing and fun.
- **Evidence so far:** No milestone build exists. The [release checks](../handbook/verification.md) still apply. Record an intentional new wildlife baseline separately from unchanged terrain and landmarks.

## World generation editor first

- **What:** The user wants an overhead editor first. Recommended scope for `game/engine/debug/`, `game/ui/` and `agents-workshop/checks/` is a local developer view that opens offline, with no installation. Pick a seed, regenerate, keep a baseline, compare a variant and play either from camp. Return to the same comparison after playing.
- **Why:** A reliable comparison keeps terrain and the starting viewpoint fixed while one rule changes. A separate preview generator could make a convincing map of a world nobody can play.
- **Recommended design:** Use one versioned set of inputs and the same terrain and resident generation for the map, tests and play. Start with seeds 20 and 42 and the current rules as a reference. Show a metre scale, biomes, trails, water, chunk boundaries, protected places, animals, groups and predators. At a selected point, show potential sightings in a full turn separately from animals in interaction range, with simulation and drawing limits marked. Mark estimates clearly.
- **Controls:** As placement rules become available, expose area per animal, minimum separation, predator share and group frequency and size. Distinguish changes that regenerate a fresh world from view settings that leave its residents intact. Keep named settings for repeat tests. Leave terrain sculpting, individual animal editing and advanced behaviour controls for later consideration.
- **Done when:** At the first review, selecting a seed twice produces identical starting residents on map and in play. At milestone review, one click switches between two saved settings for that seed. Changing only spacing leaves terrain fixed. Starting either shows the predicted starting positions and conditions before movement. Previewing, playing and resetting test copies never overwrite a family save. Opening the regular game still goes straight to the title screen.
- **Evidence so far:** The [inspection tools](../game/engine/debug/inspection.js) already expose seed, position, wildlife and sight checks. No editor has been built.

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
- **Evidence so far:** December 5 beach playtest pictures show overlap. The current game has a recoverable fallen state and no separate death state.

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
- **Evidence so far:** Each animal has a species description. Pronunciation is still absent from the 0.11.0 cards. Start with the [question card](../game/ui/question-card.js) and [species template](../game/world/wildlife/species/_template/SPECIES.md).
