---
id: alpha-dino-island-plans-now
version: "0.23.0"
title: Now
type: plan
summary: New worlds use generator 7, with about 10% more land animals, mostly predators and injured animals, and letters that respond to what the family has seen. Untested.
created: 2026-12-08 9:20 PM EST
updated: 2026-12-17 8:59 PM EST
tags: [plan, now, letters, pronunciation, saving, wildlife]
related: [alpha-dino-island-plans-standards, alpha-dino-island-plans-next, alpha-dino-island-handbook-verification]
---

# Version 0.12.0

**Public guide, December 16.** Jesse wanted families to see the game before downloading it. The [GitHub welcome page](../.github/README.md) shows six in-game pictures and links to the existing [illustrated guide](../README.md#how-to-get-the-game-on-your-computer). Keeping the root header intact preserves ADF discovery. Local previews passed at desktop and phone widths. Check the images, download and guide links on GitHub when Jesse publishes to `main`. The interactive system map still describes an earlier placement model. Use [population sites](../game/world/wildlife/population-sites.js) for current rules.

**Try [crossing a river](#crossing-a-river).** Pick an open bank away from a bridge. Walk or run through the water and up the other side. Try a steep bank and judge how the change in camera height feels.

**December 16 distant calls.** Jesse wanted occasional signs of life in the distance. On foot, listen for the deeper alligator and elephant mix or the synthesized Parasaurolophus call after 23–37 seconds, then roughly every 45–90 seconds. These calls can play anywhere and give no clue to a nearby animal’s location. Offline Chrome playback, mute, pause and resume passed. Try a normal walk to judge how well the calls carry over the wind. The local mix recipe and condensed preview are in `agents-workshop/checks/animal-recordings/`.

**Try the [crosshair and helicopter return](#crosshair-and-helicopter-return).** On foot, press **H** to stand beside the parked helicopter. Look at a healthy herbivore, then try spotting animals from above. Jesse will judge readability and range.

**Try [jumping and dinosaur contact](#jumping-and-dinosaur-contact).** Run toward a low rock and tap **Space**. Approach a grazer straight on, then at an angle. Look for the amber injury label and try a rescue.

**Try the [December 17 mix of dinosaurs](#more-dinosaurs-and-more-letters-on-the-same-walk).** Choose **New World** for about 10% more land animals, mostly predators and injured animals, and fewer repeated letters. **Continue** keeps the saved world’s settings. Nobody has played or tested this mix yet. [0.11.0](../CHANGELOG.md#0110--2026-12-08) remains the accepted release.

**Working in parallel.** Check the [latest handoffs](../agents-workshop/notes/COORDINATION-LOG.md) and [shared editing steps](../handbook/workflow.md#working-alongside-other-sessions) before changing shared files. Keep [animal development](animal-development.md) separate from wildlife design. Update the affected plan when a decision changes the next action. Earlier drafts and committed revisions are in [Plan history](../archive/STANDARDS.md).

**Visitor Center exhibit ready for review.** The family needed a way out of [Dinosaur Studio](../README.md#inspect-animals-in-dinosaur-studio) without hunting for the island tab. Walk inside from Beach Base and press **E** or choose **Open Dinosaur Studio**. Choose **Back to game** in Studio, then **Resume** on the island. Check how easily the family finds both the entrance and the exit. Keep the five Studio files in portable copies.

**December 15 exit check.** Offline Chrome and Edge passed both entry routes and mouse and keyboard exit in the checkout and a clean portable copy. The same outing resumed in place with progress intact. A subsequent rescue earned 50 points. Opening Studio directly kept the exit hidden. Seed 42 screenshots and residents matched at camp, the helipad and Heron Lake in both browsers. Local checks are in `agents-workshop/checks/studio-return/`.

**Animal development resumed.** Jesse selected [50 animals](animal-development.md) and a minimum of 90 points per animal. The [roster CSV](../agents-workshop/docs/Animal%20Model%20Ratings.csv) is the starting assessment. Retain Qianzhousaurus and preserve Quetzalcoatlus as the 51st animal on its coastal flight.

**Placement is separate.** The art list sets improvement priorities. The [wildlife review](#more-dinosaurs-and-more-letters-on-the-same-walk) compares land encounters independently. The starting evidence and scoring script `rank.mjs` are in `agents-workshop/checks/quality-audit-1215/`.

**Agreed direction, December 15.** A grown-up steers while a child spots dinosaurs and answers letters. Give them frequent, distinct encounters, time to look around and a peaceful return to camp. Start with a world generation editor. Prioritize spacing, recognizable animals, convincing movement and reliable saved worlds. Keep double-clicking `index.html` offline in Chrome and Edge. The December 8 commitments to deletion, pronunciation, inclusive wording and wildlife spacing still stand.

## More dinosaurs and more letters on the same walk

**December 16 decision.** Jesse played the island and found too few dinosaurs. He asked for more discoveries on and off the trail, different initials nearby, a quiet opening and familiar individuals on return. The earlier [Identify proposal](next.md#keep-letters-easy-to-discover) would increase question opportunities while leaving those empty stretches intact. Jesse chose placement. Identify and its proposed rewards are deferred.

**December 16 playthrough.** Jesse crossed Sunbreak Meadow towards the river and saw little to walk towards. The flying animal overhead does not count. On a full turn the family should usually see one to three land dinosaurs, with another to head towards when they reach the first. The earlier one-sighting goal left the ground around camp too empty.

**December 16 density.** [Generator 6](../game/world/wildlife/STANDARDS.md) doubled the number of possible spots on open land, put sites closer together on trails and brought both side sightings closer to the gate. Jesse found the density right in the world he tried. Keep those settings.

**December 17 decision.** Jesse found too many healthy herbivores: “grazers and stuff should be the rare case.” He asked for about 10% more animals and double the predators. He also wants each letter the family meets to become less likely afterwards. That replaces the December 15 rule that the same seed always produces the same animals, which Jesse rejected. [Generator 7](../game/world/wildlife/STANDARDS.md) does all of this for new worlds. Defaults: 32% predators and 78% injured among the rest, about 15% healthy grazers. Each land animal is marked seen once it is within 80 m in clear view, and the save keeps that mark. A letter becomes rarer each time it is seen and when an unseen animal with that letter already waits within 250 m. Land the family has reached keeps its animals. Older saves keep their generator.

**Not yet checked.** Jesse asked to skip browser verification. Nothing has run generator 7. Things to watch on the first walk: the game loads without errors, the island looks about 10% fuller, healthy grazers are uncommon, and a letter seen early rarely returns. The unfinished check `agents-workshop/checks/family-letters.cjs` was written for these questions and has never completed a run. The world editor still previews unexplored land as if the family had seen nothing.

**December 16 carnivores.** Jesse’s child especially wants to see carnivores. The 8% predator chance left too few. Jesse chose 16% for new worlds. More of the same land encounters can now be predators. Keep predator frequency separate from aggression and camp safety. Jesse will playtest the mix himself.

### Earlier meadow comparison of generators 4 and 5

[Generator 5](../game/world/wildlife/STANDARDS.md) tries for a land animal just off the path through the gate, another across the meadow and a farther one towards the lake path. The seed picks the species and condition. All start at least 31 m away. At most one of the three can be a predator. The predator chance per site fell from 16% to 14%. Out in the open, closer neighbours in one direction and more space in the other let children follow sightings without filling every direction. Existing outings retain their rules.

**Offline Chrome comparison.** The local `agents-workshop/checks/meadow.cjs` compared generators 4 and 5 on 48 matching seeds. The western loop approximates the recorded walk, then continues across Fern River. A possible destination meant a land animal 18–65 m away with a clear sightline for at least one second. These are test distances. Animals remain visible outside them. The survey sampled every 0.2 seconds along fixed lines, including occasional obstacles. It estimates opportunities to spot an animal, without predicting where a child will look.

| Western meadow loop | Previous | New |
| --- | ---: | ---: |
| Time with a possible destination on a full turn | 44% | 70% |
| While within 18 m of one animal, how often was another destination visible? | 9% | 53% |
| Average longest gap without a destination | 12.5 s | 4.3 s |
| Walks with a gap of at least 10 seconds | 28 | 0 |

With a longer sightline of up to 82 m through haze, a full turn revealed one to three land animals for 95% of the meadow loop and four for 4%. The arrival view held one or two on all 48 seeds. Occasional groups of four to six remained possible off trail. The western inland survey showed more than three for 11% of the walk. More animals also brought more danger on the meadow loop. The survey counted 20 predators reacting to the player over 48 walks, up from eight. This includes warnings and pursuit.

**Earlier checks.** The local `meadow-walk.cjs` confirmed the seed 42 views in play. The `meadow-play.cjs` check covered editor parity, seven seeds in reverse loading order at different detail, a rescue through departure, return and reload, and two saves each for generators 3 and 4 against earlier land and water records.

### Earlier comparison of generators 3 and 4

**Previous layout.** [Generator 4](../game/world/wildlife/STANDARDS.md) reserved more locations on permanent paths and across open ground. It drew a role, favoured unused initials nearby, then chose a species. A land biome gives no species a preference. Swimmers get seeded locations with turning room. No species is reserved at the lake or shelf in new worlds. The existing coastal flight and reward visitor remain separate.

**December 16 checks.** In offline Chrome the local `agents-workshop/checks/discovery.cjs` compared build `a7b1e32` with the new rules on 48 matching seeds. The main walk averaged 426 m. We counted each land animal once if it stayed within 45 degrees either side of travel with a clear sightline for two seconds. These simulated walks estimate what a child could notice. They omit actual steering, stops, rendering and the flier.

| Main walk | Generator 3 | Generator 4 |
| --- | ---: | ---: |
| Average distinct animals ahead | 4.15 | 5.98 |
| Average different initials ahead | 3.54 | 5.90 |
| Walks with a repeated initial | 24 | 4 |
| Walks with at least 20 seconds of no animal ahead | 10 | 0 |

More animals appeared ahead on 42 walks. Across the 48 new walks all 26 initials appeared. Sightings ahead also increased on the lake path and both cross-country survey lines. A separate check on 12 fresh seeds averaged 5.67 on the main trail with one repeated-initial walk. The western survey still had gaps of at least 20 seconds on eight of the original 48 seeds.

**Crowding remains possible.** The arrival checks found at most one visible land animal at camp, after 1 m and 10 m, and outside the Visitor Center. Four animals appeared together around the player at some point on four of the 48 main walks. Only seed 2773884972 sustained that view for two seconds. Occasional crowded turns were more common off trail. Residents keep their positions when the player looks away.

**Continuity.** The local `discovery-play.cjs` check used the offline Chrome game to resolve a rescue, leave and return, then reload the saved outing. The same individual remained healed. Reversing the visit order and changing detail gave matching populations on seven seeds. Two version 3 worlds matched the earlier land and water records through unexplored areas. The editor and its playtest agreed. Keep [verification](../handbook/verification.md) focused on the behavior being changed.

**Previous trial.** Seed 2386608055 was a rescue example under generator 4. Use the seed 42 walk above to try the latest placement.

**What Jesse settled on December 15.** Keep the terrain. Give the family a quiet arrival with no animal closer than 31 m, even behind cover. Allow an empty start. Avoid fixed species at every location, including the lake. Select land animals without biome preferences and check that their bodies fit on dry ground. Check swimming and flying separately. Preserve the special visitor’s reward trigger. Aim for varied initials without making predators more common just because fewer species share a letter.

**Why the first check missed the problem.** A sample of 213 nearby land residents included 30 A and 3 N. Some were hidden. A count of nearby animals and one reachable question could pass even if the child spent the walk seeing the same letter. Doubling the population was a suggestion to test. It could also bring back the crowding the family disliked.

**Earlier experiment, December 15.** After comparing layouts on 64 seeds, we tested one proposal on [48 different seeds](../agents-workshop/notes/wildlife-simulation.md#confirmation-on-different-worlds). With the original layout, Identify raised estimated chances to answer from 1.90 to 3.73 per main walk. Changing placement alone raised them to 2.48 and put more different initials ahead. The proposed layout also produced four or more animals in view for two seconds on three walks. Those estimates apply to the earlier proposal. Use the December 16 checks above for the working game.

### Crosshair and helicopter return

**December 16 decision.** Jesse wants children to recognize animals without clicking, including healthy herbivores. Test **30 m on foot** and **150 m from the helicopter** in place of the earlier 50 m suggestion. The center crosshair shows one visible animal’s name, safety and distance to the point under the cursor in metres. Looking away clears the label. Letter questions and notebook credit keep their own rules.

**H on foot** returns the player to the same spot used when stepping out, facing the parked aircraft. Boarding stays a separate choice. The helicopter can load land animals out to 150 m even at low altitude. Cover, haze and the active animal limit can still affect sightings.

**Offline Chrome check.** Edmontosaurus showed as harmless without opening a question. Utahraptor showed in red and H entered a letter during its question. With the aircraft parked at Heron Lake, H returned the player beside it. After boarding and climbing, the centered crosshair showed Yutyrannus at 67 m. Looking away cleared the label. A separate test surface confirmed the two cutoffs and rejection of a blocked sight line. Try the ranges in different terrain and judge whether a child can read the moving label.

<a id="what-the-walk-could-feel-like"></a>
<a id="try-the-audit-list"></a>
### Earlier walk and roster experiment

On December 15, a trial fitted stationary animals to 30 known walks. It allowed 359 sightings against 187 in the working build. The local survey and calculations in `agents-workshop/checks/outing-math/` established what could fit along those paths. They could not tell us what a child would find on a different route through a world generated in advance. The twelve sightings and 41-animal test list from that exercise set no targets for the new design. [Animal development](animal-development.md) proceeds independently.

## First milestone — Tune a world and play it

The six stages below describe the December 15 build before the latest family feedback. The [new review](#more-dinosaurs-and-more-letters-on-the-same-walk) supersedes its opening target, spacing and land habitat preference.

- **What:** A family can arrive peacefully, discover animals on the way to Fern River and beyond, and resume their own outing. December 15 feedback replaces the forced predator and rescue with a procedural opening. Remove all three fixed starting animals. A new seed can start with no sighting. Favour one when suitable. Measure at least 31 m on the ground from arrival to the nearest animal centre, even behind cover.
- **Why:** Trial B still showed five animals after walking 10 m on seed 42. Count distinct visible animals over a full turn, then repeat after walking. One nearby animal should have room to move without a competing encounter.
- **Order and checks:** The six stages below share the existing editor. Keep the accepted game version unchanged during development.
  1. **Separate generation.** Split placement from managing residents in `world/wildlife/`. Same seeds, records, landmarks, pictures, letters and return to play as before.
  2. **Sparse population.** Let most sites stay empty. Coordinate neighbouring choices by seed and location. Remove the tutorial hold and scripted trio. Test 31 m, the first 10 m of walking and a safe wait at camp.
  3. **Procedural encounters.** Weight grazing, travelling, resting, roaming predators and injured grazers by suitability. Verify all five in play, including letter and rescue outcomes.
  4. **Continuity.** Keep the same individuals when crossing borders, changing detail, moving away or returning. Keep simulation, drawing and population decisions separate. Check for sudden arrivals and refills.
  5. **Persistent worlds.** [Save, reopen and delete](#delete-saved-worlds-inside-the-game) independent worlds with portable copies and failure recovery.
  6. **Balance.** Compare repeatable walks, actual turns, waits, threats, body overlap and gaps between letter opportunities. Check flight, landing and diving. The user judges pace, animal readability and fun before accepting any release.
- **Done when:** The opening gives zero or one sighting. Ordinary turns usually reveal one or two animals, sometimes none and at most three unrelated individuals. Returned worlds remember changes. No new healthy-animal interaction without [a separate choice](next.md#keep-letters-easy-to-discover).
- **Evidence so far:** Part A established the reference below. The [verification guide](../handbook/verification.md) applies throughout.
- **Stage 1 · 2026-12-15 9:38 PM EST.** Separated the resident book from placement. Seed 42 matched at camp, helipad and lake. Both offline browsers scored a letter and resumed. Edge matched pixels exactly. Chrome varied by at most 7 colour levels on 195 of 518,400 pixels. A separate fixture matched 100 layouts including replacements. Local evidence for these stages lives under `agents-workshop/checks/wildlife-six/`.
- **Stage 2 · 2026-12-15 9:42 PM EST.** Replaced compulsory opening slots with a single optional site. Removed the frozen alert rule. Across seeds 1–30 the static survey estimated zero or one at arrival and after 10 m. Minimum initial centre distance across those seeds plus 42 and 739 was 34.56 m. The first pass put animals behind the gate posts too often. Moving eligible locations toward the opening raised likely starting sightings from 1 to 20 of 30. Forward and reverse records matched. Four of 30 had no estimated playable sighting on the sampled route. Stage 3 addresses that gap. See local stage2b.json.
- **Stage 3 · 2026-12-15 9:44 PM EST.** Five seeded encounter types are playable. The editor adjusts injury, travel and rest odds alongside predator share. In Chrome, forcing each type on seed 42 produced distinct opening states. The hunter moved 2.39 m in 1.5 seconds. Correct H stunned it for 100 points and correct P healed the grazer for 50 in separate tests. All 30 routes offered at least one estimated sighting of a predator or injured animal. That does not guarantee an unobstructed letter target at 27 m. See exercise.cjs and stage3.json.
- **Stage 4 ·  EST.** Active residents now follow position across terrain boundaries. A wider look-up keeps distant animals in view and nearby ones in full simulation. On seed 42 in offline Chrome the same injured animal survived rescue, repeated border crossings, lower quality, leaving the area and returning with its changed position. A separate missed rescue retired without a replacement. Nine detail tiles remained active. Reverse surveys matched across 32 seeds. See continuity2.cjs and stage4.json.
- **Stage 5 · 2026-12-15 9:57 PM EST.** SQLite 3.49.1 is bundled via sql.js 1.13.0. Each outing has its own ID and IndexedDB image. Chrome and Edge both reopened seed 5 after full restarts, including the healed Oviraptor, changed score, supplies, pilot and Atlantic sub. Fresh starts and portable imports got separate IDs. Cancellation, confirmed deletion, late writes and an aborted transaction passed. Blocked storage still allowed export. A 5.2 km synthetic route grew to 556 cells, 130 animals and 48,012 bytes of JSON. Writes completed in 9.5–45.7 ms in this test. This measures elapsed time, not guaranteed frame rate. See saves5b.cjs and storage5b.cjs.
- **Stage 6 · 2026-12-15 10:03 PM EST.** Moved some existing opportunities toward the walking trail. Paired the rolls for trail encounters to break up long runs of healthy sightings. A 408 m survey every 6 m found a target in reach on 30 of 30 seeds, up from 28. First opportunities ranged from 6 to 246 m. Nine moving walks found one to three eligible species each. None recorded intersecting body bounds between animals or player contact at the centre-radius check. This does not certify limb clearance. No attack occurred during 45 seconds at camp on each tested seed. In the combined portable copy, Chrome and Edge both scored O for 50 points on seed 5 and resumed play. Both repeated the offline restart and deletion checks.
- **Earlier flight and return check.** At the time, climbing increased wildlife viewing distance from 86 to 122 m. Ground population stays the same. On a 432 m seed 42 flight five distinct animal centres entered the camera view. Samples with a centre in frame rose from 14 to 22 out of 24. Haze or trees can still obscure them. Landing, boarding the submarine, diving and docking passed. The user judges whether the island feels too empty. See flight6.cjs, moving6.cjs, trail6.json and turns6b.cjs.

## World generation editor first

- **What:** Use the [offline editor](../README.md#compare-wildlife-layouts-for-playtesting) to compare named settings on the same terrain. Both use real placement and resident selection. Each survey starts at rest. Test progress stays separate from family saves.
- **Why:** The white frame represents loaded land. The child's experience is the union of sightings over one turn. A count of active animals or clear sight lines only estimates that experience.
- **Done when:** The map and fresh play agree on identities, positions, conditions and active selection. Changing wildlife settings leaves terrain intact.
- **Evidence so far:** [December 15 editor checks](../CHANGELOG.md#world-generation-editor--2026-12-15) matched Chrome and Edge on seeds 42, 20 and 739. The user still found the original and sparse trial crowded. This feedback led to Part B. A now uses the family rules and B starts with wider spacing.

## Animals no longer crowd the player

These settings describe the December 15 experiment. See the [meadow walk](#more-dinosaurs-and-more-letters-on-the-same-walk) for the current rules and results.

- **What:** Generate spaced wildlife sites with one stable owner per site, including empty sites. Keep physical suitability checks. The next design removes habitat weighting among land species. The same seed, generation rules and coordinates produce the same original residents regardless of visit order. Preserve marine travel.
- **December 15 build before review:** The seed chooses the offset of a staggered pattern. One in four ordinary cells can offer a site. Each of those sites has a 96% chance to proceed before checking neighbours, water, slope and obstacles. The preferred gap between centres is at least 62 m. The opening instead shares one 85% roll. Its distance and safety checks always apply. An opportunity can be hidden by cover. Landmark animals and water routes have their own rules.
- **Encounters:** The starting odds are 24% predator and 33% injured among grazers. Healthy grazers can travel, rest or graze. Adjacent pairs of trail opportunities sample different halves of the same distribution in seed-chosen order. These are tuning values. Family groups are off. The trial can test groups. Leave the terrain and the number of detailed tiles alone when adjusting wildlife.
- **Why:** Filling local slots ignores neighbouring animals. An animal just across a boundary can affect the same view.
- **Done when:** Test seeds 1–30 at camp and on the trail. Suggested sample of ten stops per seed at 30 m intervals from 90 to 360 m inland. Compare actual turns at Beach Base, the Visitor Center and on the walk. Repeat in reverse and at Low and Standard detail. Report gaps where the child cannot answer.
- **Evidence so far:** The December 15 original had 7.08 estimated sightings on average at those 300 inland stops. After tuning, the same 300 estimates gave 18 empty, 171 singles, 89 pairs and 22 triples. Twenty of 30 seeds had one estimated sighting at camp. None had more than one at camp or after 10 m. Nearest measured start was 34.56 m. Reversing the visits produced identical records. In rendered full turns on Standard and Low, seed 42 showed one dinosaur at camp, 10 m forward and the Visitor Center. Seed 12 showed none there. See stage6.json. These are sample results. A moving animal can change the count.

## Crossing a river

**December 16 playtest.** Jesse wanted to keep exploring without a detour to a bridge. Walkers can now cross inland water, including Heron Lake. The player’s feet stay within 55 cm of the surface even over a deep channel. Beyond the coastline, walking requires a shallow bottom or a deck. The actual riverbed and helicopter exits stay unchanged. Land animals still need dry footing except for [Spinosaurus](animal-development.md#spinosaurus-on-land-and-in-water), which can wade and swim inland. [Water play](on-hold.md#water-play) remains on hold.

**Offline Chrome check.** On seed 42, a player crossed Fern River, Willow Channel, Tidegate Estuary and Heron Lake in both directions, jumped and resumed a save in Willow Channel, and used the bridge near camp. Walking and jumping stopped at the ocean off camp and at the channel mouth. The check exposed a tile edge where the camera lost its height. The terrain sampler now uses the last valid cell there.

**Terrain check.** All 120 sampled paths across Fern River on seeds 1–8 allowed passage with scenery and animals excluded. In play, rocks, trees and dinosaurs can still get in the way.

## Jumping and dinosaur contact

**December 16 playtest.** Jesse wants to clear low rocks while running and feel the weight of a dinosaur when walking into it. Space gives one jump per landing. The initial jump rises about 1.2 m on level ground. An animal’s rounded body boundary turns with it. A direct approach stops the player, a glancing approach slides along the side and an approaching animal stops before entering the player’s space. Try these distances around small and large animals.

**Injury label.** On foot and in the helicopter, the crosshair marks a fallen herbivore in amber with **Injured · Needs help**. On foot **Right-click to heal** appears when a rescue is available. A missed letter leaves the cue in place. A correct one returns the label to **Harmless**. Recognizing injury from the [animal’s movement](#recognizable-movement-and-recovery) remains open.

**Offline Chrome check.** The local check in `agents-workshop/checks/footing.cjs` retried a missed Titanosaurus rescue and earned 50 points. On seed 42 a 0.61 m rock stopped walking and a running jump cleared it. A second press in the air had no effect. A save over the rock reopened on walkable ground. H ended a jump beside the helicopter and Space still worked after boarding.

**Contact check.** A controlled Xenoceratops approach covered walking, running, jumping, sliding, turning away and movement toward a stationary player. The check also used the body dimensions of Velociraptor, Tyrannosaurus rex, Triceratops and Brachiosaurus and checked predator warning distance. Individual limbs and tail tips can still overlap. Animal spacing near gates and the feel of turns still need review.

## Recognizable movement and recovery

- **What:** In `game/world/wildlife/` and `game/world/player/`, account for body length, width and turning room when placing and moving animals. Compare a small hunter, large hunter, horned grazer and long-necked giant using existing art.
- **Why:** The current 1.25 m movement radius cap allows long bodies to overlap. A child also needs to know which animal needs help.
- **Done when:** No walking through bodies, trapping the player or sweeping through the gate in the test route. From near and far, the animal looks alive when idle, moves with planted feet and turns with believable weight. A fallen animal shows life, visibly gets up after rescue and remains recognizable. A stunned predator looks different from an injured grazer. Keep injury recoverable in this milestone.
- **Evidence so far:** December 5 beach playtest pictures show overlap. The current game has a recoverable fallen state and no separate death state. On December 15, testing the actual supplied close models exposed a Triceratops tail below ground during recovery, airborne Brachiosaurus strides and excess toe movement. [The working studies](../agents-workshop/notes/animal-review.md#findings-and-limits) have not passed review. Check the existing special visit privately through ordinary play as a separate sequence.

## Delete saved worlds inside the game

**December 16 · Recognize a saved world.** Jesse wants the family to know which outing they are continuing or deleting. [Saved worlds](../README.md#saving-your-world) selects the latest outing and shows local dates and optional names. Delete repeats the selected label and date. The seed stays under **Start fresh on the same island** for comparisons. Try naming two outings on the same island and checking the confirmation before cancelling.

**Checked offline in Chrome.** A test save without the new fields reopened as “Dino Camp” with its 100 points. Renaming preserved the timestamp. A simulated closing save recovered with the earlier play time. Reusing seed 42 started a separate unnamed world at zero points. Cancelling kept all saves. Confirming removed only the selected world after reload. Its downloaded copy reopened independently with the name and score intact.

- **What:** Agreed expansion for `game/engine/saving/` and `game/ui/`. Save and resume individual worlds, show and reuse a seed for a fresh comparison, and delete a selected world after confirmation. Retain portable export and reopen.
- **Why:** The seed reconstructs original terrain. It cannot tell the family which animal they helped. The earlier menu could show a checkpoint that failed to reach disk.
- **Implementation:** Bundle SQLite offline and keep each world's database in browser storage through IndexedDB. Store the world identity separately from its seed, generator version and settings. Save changes to residents including departures, player progress, vehicles and changed places. Keep the previous good checkpoint until the new write succeeds. Warn on failure and offer export. Keep existing files untouched and explain incompatible versions. Older saves may be retired under the December 8 decision.
- **Done when:** After fully restarting Chrome offline, the same rescued individual, positions, vehicles and progress return. Reusing the seed makes an independent world. Cancelling deletion changes nothing. Confirming removes only that browser world, even after restart and pending writes. Exported copies survive. Test interrupted writes, unavailable storage, portable reopen and an extended outing for stalls and save growth.
- **Evidence so far:** See Stage 5 above. Format 5 stores generator 3, catalogue 2 and the population settings. Existing files remain untouched and need the game version that created them. The old browser cache remains separate.

**December 15 interface changes.** The game uses inclusive wording. Studio uses **Close-up** for model detail and offers **Clear filters** whenever a filter is active. The home controls say **Return to Beach**. Offline Chrome confirmed that clearing combined filters restored all 83 entries and that **View discoveries** changed to **Hide discoveries** while open, including after changing tracking.

**Ready for family review.** Try saying the names aloud and judge whether the brief feedback is clear during play. The [later roadmap](next.md) is separate.

## The dinosaur's name and how to say it, shown at once

**December 15.** The grown-up needs to read the name aloud without opening a hint. The [question card](../game/ui/question-card.js) shows the full name and pronunciation immediately. Submit once with Enter or OK. Both outcomes return to play with brief feedback. A wrong predator answer takes one heart immediately. Right-click a fallen animal again to retry a rescue. The A–Z machine stays separate.

**Checked in offline Chrome.** All 82 resident names and readings fit at 960 × 540. Seed 5 allowed a missed Oviraptor rescue followed by a successful retry for 50 points. On seed 6 a wrong Acrocanthosaurus answer took one heart and a correct answer earned 100 points in separate runs. Both input methods restored the firing direction without a second confirmation.
