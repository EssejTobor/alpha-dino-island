---
id: alpha-dino-island-plans-now
version: "0.12.1"
title: Now
type: plan
summary: Review the wildlife calculations, distance display and alphabet variety before the next gameplay change.
created: 2026-12-08 9:20 PM EST
updated: 2026-12-15 11:09 PM EST
tags: [plan, now, letters, pronunciation, saving, wildlife]
related: [alpha-dino-island-plans-standards, alpha-dino-island-plans-next, alpha-dino-island-handbook-verification]
---

# Version 0.12.0

**Review the [wildlife model](#more-dinosaurs-and-more-letters-on-the-same-walk) before changing gameplay.** The family found the six-stage build too sparse and repetitive. The current work covers calculations and a plan. The user wants to review the solution first. [0.11.0](../CHANGELOG.md#0110--2026-12-08) remains the accepted release. Keep the existing geography, models, vehicles, alphabet rules and double-click offline launch.

**Visitor Center exhibit ready for review.** The family needed a way out of [Dinosaur Studio](../README.md#inspect-animals-in-dinosaur-studio) without hunting for the island tab. Walk inside from Beach Base and press **E** or choose **Open Dinosaur Studio**. Choose **Back to game** in Studio, then **Resume** on the island. Check how easily the family finds both the entrance and the exit. Keep the five Studio files in portable copies.

Use [Verification](../handbook/verification.md) to scope new checks. The results below describe earlier work.

**December 15 exit check.** Offline Chrome and Edge passed both entry routes and mouse and keyboard exit in the checkout and a clean portable copy. The same outing resumed in place with progress intact. A subsequent rescue earned 50 points. Opening Studio directly kept the exit hidden. Seed 42 screenshots and residents matched at camp, the helipad and Heron Lake in both browsers. Local checks are in `agents-workshop/checks/studio-return/`.

**Animal assessment ready for review.** Use the [single roster CSV](../agents-workshop/docs/Animal%20Model%20Ratings.csv) for current model ratings. It supersedes the [earlier scoring method](../agents-workshop/docs/Animal%20Quality%20Audit.xlsx). The user chose 50 points for appearance and 50 for movement and behavior. Review short samples as estimates, particularly the visitor’s three ground intervals. The family owns selection separately. Keep animal development paused.

**Selection remains open.** Once the family chooses, use only the land residents in the [walk trial](#try-the-audit-list). Test swimmers separately and preserve the reward trigger. No spawning change is authorized by this assessment. The local evidence and scoring script `rank.mjs` are in `agents-workshop/checks/quality-audit-1215/`.

**Agreed direction, December 15.** A grown-up steers while a child spots dinosaurs and answers letters. Give them frequent, distinct encounters, time to look around and a peaceful return to camp. Start with a world generation editor. Prioritize spacing, recognizable animals, convincing movement and reliable saved worlds. Keep double-clicking `index.html` offline in Chrome and Edge. The December 8 commitments to deletion, pronunciation, inclusive wording and wildlife spacing still stand.

## More dinosaurs and more letters on the same walk

**What the family asked for on December 15.** See roughly twice as many different dinosaurs while exploring. Give every letter a fair chance even when several species share an initial. Repeated A herbivores made exploration feel repetitive. Keep the peaceful arrival, the 31 m minimum at the start and room to look around. Never force a starting encounter. Keep land animals on suitable dry ground and aquatic animals in water. Remove biome preferences when choosing among land species. A future flying population is a separate design decision.

**Why the first review missed it.** A test counted nearby residents and checked for at least one playable encounter. It could pass while a child saw the same letter again and again. The earlier sample of 213 nearby land residents had 30 A and 3 N. These counts include animals hidden by cover. Changing the amount of land loaded cannot settle this question.

**How to judge the next layout.** Take the same walk on the same seeds. Count each individual once when first seen. Separately, stop and turn all the way around to check crowding. Track different letters seen, different letters a child can answer, how far the family travels between opportunities and how often the same species repeats. Compare fresh outings, then verify that a return trip preserves the same individuals. Test flight separately. Time and speed affect encounters per minute.

**Distance display requested.** Use the space game's on-screen distances as the reference. Show metres beside visible animals as the family moves. Keep labels readable, avoid revealing covered animals and hide answers during a question. The proposed first readout measures from the player to the animal. A measurement between two selected animals would answer a different question. Confirm the measurement before changing the interface.

**Working order.** Keep the decision, its reason, the proposed method and the evidence together here. First compare the numbers in a spreadsheet. Then agree on one change, try it in the game and let the family judge the result. A separate session can own the distance display. Keep placement and letter selection together so one person checks the combined outing. Use the [coordination log](../agents-workshop/notes/COORDINATION-LOG.md) to record ownership and shared changes. The user commits. Preserve the [animal development pause](questions.md#choose-the-priority-animals).

### What the walk could feel like

**Recommendation.** Give the family a different letter around each bend. Choose five places where a child could answer a question. Space out the remaining animals so the family can spot them from a distance. Rotate the least used letters that fit each encounter, then rotate the chosen species within that letter. Seven land species start with A and only Nigersaurus starts with N. Adding an eighth A should give the family another way to see A without making N rarer.

**December 15 comparison.** I sampled the working build in offline Chrome on seeds 1–30. I followed the trail 408 m inland from camp, about 427 m including bends, and checked the view in every direction at 69 stops per walk. The trial uses the same terrain, opening sight lines and 82 m visibility check. Each individual counts once per walk.

| What the family could see | Current walk | Trial with room for 12 |
| --- | ---: | ---: |
| Animals per walk | 6.2 | 12.0 |
| Different letters per walk | 4.9 | 12.0 |
| Stops with one or two animals | 85% | 81% |
| Stops with three animals | 4.5% | 15% |
| A and N sightings across 30 walks | 30 and 3 | 14 and 14 |

The trial fits 359 sightings against 187 today. No sampled stop had more than three. Camp had zero or one. The nearest animal at the start was 34.6 m away across the sample. Raising the limit to 13 puts three animals in view at 22% of stops. Try 12 first and judge whether the extra groups of three feel crowded.

**What the numbers leave open.** The game offered 2.2 possible questions per walk. The trial reserves five clear approaches within 27 m. Only playing can establish which questions actually work. The trial places three predators per walk, about the current share. Choosing a letter and then a species with equal chances would make 37% predators. Check how often predators approach the family as well as how many appear.

### Try the audit list

The local workbook is in `agents-workshop/checks/outing-math/outputs/01a27bdf-8165-76a2-8db6-be7a2f624bed/Wildlife.xlsx`. Enter **1** in **Roster → Pick** beside the [priority animals](questions.md#choose-the-priority-animals). With no picks the trial uses all 71 land species. **Review** counts missing letters and unfilled places. **Sites** shows each mismatch. **Walks** changes how many of the proposed places to use.

One land animal per letter leaves 15 choices out of 41. Ten letters have both predators and grazers. A test group covering all 36 combinations plus five swimmers filled every place. The family can choose favourites first. Adjust the encounters to suit those choices. Swimmers need a separate water test.

**Before changing the game.** Review the [walk and distance display](questions.md#review-the-family-walk) and test the actual list. The local files `measure.cjs`, `fit.mjs`, `cast.mjs` and `build.mjs` record the survey and calculations. They fit stationary animals to these walks. The game would need stable placements for each seed regardless of the route taken. Verify new seeds, side trips, body sizes, movement, flight and returning to saved worlds in the playable build before judging the result.

## First milestone — Tune a world and play it

The six stages below describe the December 15 build before the latest family feedback. The [new review](#more-dinosaurs-and-more-letters-on-the-same-walk) supersedes its land habitat preference.

- **What:** A family can arrive peacefully, discover animals on the way to Fern River and beyond, and resume their own outing. December 15 feedback replaces the forced predator and rescue with a procedural opening. Remove all three fixed starting animals. A new seed can start with no sighting. Favour one when suitable. Measure at least 31 m on the ground from arrival to the nearest animal centre, even behind cover.
- **Why:** Trial B still showed five animals after walking 10 m on seed 42. Count distinct visible animals over a full turn, then repeat after walking. One nearby animal should have room to move without a competing encounter.
- **Order and checks:** The six stages below share the existing editor. Keep the accepted game version unchanged during development.
  1. **Separate generation.** Split placement from managing residents in `world/wildlife/`. Same seeds, records, landmarks, pictures, letters and return to play as before.
  2. **Sparse population.** Let most sites stay empty. Coordinate neighbouring choices by seed and location. Remove the tutorial hold and scripted trio. Test 31 m, the first 10 m of walking and a safe wait at camp.
  3. **Procedural encounters.** Weight grazing, travelling, resting, roaming predators and injured grazers by suitability. Verify all five in play, including letter and rescue outcomes.
  4. **Continuity.** Keep the same individuals when crossing borders, changing detail, moving away or returning. Keep simulation, drawing and population decisions separate. Check for sudden arrivals and refills.
  5. **Persistent worlds.** [Save, reopen and delete](#delete-saved-worlds-inside-the-game) independent worlds with portable copies and failure recovery.
  6. **Balance.** Compare repeatable walks, actual turns, waits, threats, body overlap and gaps between letter opportunities. Check flight, landing and diving. The user judges pace, animal readability and fun before accepting any release.
- **Done when:** The opening gives zero or one sighting. Ordinary turns usually reveal one or two animals, sometimes none and at most three unrelated individuals. Returned worlds remember changes. No new healthy-animal interaction without [a separate choice](questions.md#letters-for-healthy-animals).
- **Evidence so far:** Part A established the reference below. The [verification guide](../handbook/verification.md) applies throughout.
- **Stage 1 · 2026-12-15 9:38 PM EST.** Separated the resident book from placement. Seed 42 matched at camp, helipad and lake. Both offline browsers scored a letter and resumed. Edge matched pixels exactly. Chrome varied by at most 7 colour levels on 195 of 518,400 pixels. A separate fixture matched 100 layouts including replacements. Local evidence for these stages lives under `agents-workshop/checks/wildlife-six/`.
- **Stage 2 · 2026-12-15 9:42 PM EST.** Replaced compulsory opening slots with a single optional site. Removed the frozen alert rule. Across seeds 1–30 the static survey estimated zero or one at arrival and after 10 m. Minimum initial centre distance across those seeds plus 42 and 739 was 34.56 m. The first pass put animals behind the gate posts too often. Moving eligible locations toward the opening raised likely starting sightings from 1 to 20 of 30. Forward and reverse records matched. Four of 30 had no estimated playable sighting on the sampled route. Stage 3 addresses that gap. See local stage2b.json.
- **Stage 3 · 2026-12-15 9:44 PM EST.** Five seeded encounter types are playable. The editor adjusts injury, travel and rest odds alongside predator share. In Chrome, forcing each type on seed 42 produced distinct opening states. The hunter moved 2.39 m in 1.5 seconds. Correct H stunned it for 100 points and correct P healed the grazer for 50 in separate tests. All 30 routes offered at least one estimated sighting of a predator or injured animal. That does not guarantee an unobstructed letter target at 27 m. See exercise.cjs and stage3.json.
- **Stage 4 ·  EST.** Active residents now follow position across terrain boundaries. A wider look-up keeps distant animals in view and nearby ones in full simulation. On seed 42 in offline Chrome the same injured animal survived rescue, repeated border crossings, lower quality, leaving the area and returning with its changed position. A separate missed rescue retired without a replacement. Nine detail tiles remained active. Reverse surveys matched across 32 seeds. See continuity2.cjs and stage4.json.
- **Stage 5 · 2026-12-15 9:57 PM EST.** SQLite 3.49.1 is bundled via sql.js 1.13.0. Each outing has its own ID and IndexedDB image. Chrome and Edge both reopened seed 5 after full restarts, including the healed Oviraptor, changed score, supplies, pilot and Atlantic sub. Fresh starts and portable imports got separate IDs. Cancellation, confirmed deletion, late writes and an aborted transaction passed. Blocked storage still allowed export. A 5.2 km synthetic route grew to 556 cells, 130 animals and 48,012 bytes of JSON. Writes completed in 9.5–45.7 ms in this test. This measures elapsed time, not guaranteed frame rate. See saves5b.cjs and storage5b.cjs.
- **Stage 6 · 2026-12-15 10:03 PM EST.** Moved some existing opportunities toward the walking trail. Paired the rolls for trail encounters to break up long runs of healthy sightings. A 408 m survey every 6 m found a target in reach on 30 of 30 seeds, up from 28. First opportunities ranged from 6 to 246 m. Nine moving walks found one to three eligible species each. None recorded intersecting body bounds between animals or player contact at the centre-radius check. This does not certify limb clearance. No attack occurred during 45 seconds at camp on each tested seed. In the combined portable copy, Chrome and Edge both scored O for 50 points on seed 5 and resumed play. Both repeated the offline restart and deletion checks.
- **Flight and return.** As the aircraft climbs, wildlife viewing distance increases from 86 to 122 m. Ground population stays the same. On a 432 m seed 42 flight five distinct animal centres entered the camera view. Samples with a centre in frame rose from 14 to 22 out of 24. Haze or trees can still obscure them. Landing, boarding the submarine, diving and docking passed. The user judges whether the island feels too empty. See flight6.cjs, moving6.cjs, trail6.json and turns6b.cjs.

## World generation editor first

- **What:** Use the [offline editor](../README.md#compare-wildlife-layouts-for-playtesting) to compare named settings on the same terrain. Both use real placement and resident selection. Each survey starts at rest. Test progress stays separate from family saves.
- **Why:** The white frame represents loaded land. The child's experience is the union of sightings over one turn. A count of active animals or clear sight lines only estimates that experience.
- **Done when:** The map and fresh play agree on identities, positions, conditions and active selection. Changing wildlife settings leaves terrain intact.
- **Evidence so far:** [December 15 editor checks](../CHANGELOG.md#world-generation-editor--2026-12-15) matched Chrome and Edge on seeds 42, 20 and 739. The user still found the original and sparse trial crowded. This feedback led to Part B. A now uses the family rules and B starts with wider spacing.

## Animals no longer crowd the player

- **What:** Generate spaced wildlife sites with one stable owner per site, including empty sites. Keep physical suitability checks. The next design removes habitat weighting among land species. The same seed, generation rules and coordinates produce the same original residents regardless of visit order. Preserve marine travel.
- **December 15 build before review:** The seed chooses the offset of a staggered pattern. One in four ordinary cells can offer a site. Each of those sites has a 96% chance to proceed before checking neighbours, water, slope and obstacles. The preferred gap between centres is at least 62 m. The opening instead shares one 85% roll. Its distance and safety checks always apply. An opportunity can be hidden by cover. Landmark animals and water routes have their own rules.
- **Encounters:** The starting odds are 24% predator and 33% injured among grazers. Healthy grazers can travel, rest or graze. Adjacent pairs of trail opportunities sample different halves of the same distribution in seed-chosen order. These are tuning values. Family groups are off. The trial can test groups. Leave the terrain and the number of detailed tiles alone when adjusting wildlife.
- **Why:** Filling local slots ignores neighbouring animals. An animal just across a boundary can affect the same view.
- **Done when:** Test seeds 1–30 at camp and on the trail. Suggested sample of ten stops per seed at 30 m intervals from 90 to 360 m inland. Compare actual turns at Beach Base, the Visitor Center and on the walk. Repeat in reverse and at Low and Standard detail. Report gaps where the child cannot answer.
- **Evidence so far:** The December 15 original had 7.08 estimated sightings on average at those 300 inland stops. After tuning, the same 300 estimates gave 18 empty, 171 singles, 89 pairs and 22 triples. Twenty of 30 seeds had one estimated sighting at camp. None had more than one at camp or after 10 m. Nearest measured start was 34.56 m. Reversing the visits produced identical records. In rendered full turns on Standard and Low, seed 42 showed one dinosaur at camp, 10 m forward and the Visitor Center. Seed 12 showed none there. See stage6.json. These are sample results. A moving animal can change the count.

## Recognizable movement and recovery

- **What:** In `game/world/wildlife/` and `game/world/player/`, account for body length, width and turning room when placing and moving animals. Compare a small hunter, large hunter, horned grazer and long-necked giant using existing art.
- **Why:** The current 1.25 m movement radius cap allows long bodies to overlap. A child also needs to know which animal needs help.
- **Done when:** No walking through bodies, trapping the player or sweeping through the gate in the test route. From near and far, the animal looks alive when idle, moves with planted feet and turns with believable weight. A fallen animal shows life, visibly gets up after rescue and remains recognizable. A stunned predator looks different from an injured grazer. Keep injury recoverable in this milestone.
- **Evidence so far:** December 5 beach playtest pictures show overlap. The current game has a recoverable fallen state and no separate death state. On December 15, testing the actual supplied close models exposed a Triceratops tail below ground during recovery, airborne Brachiosaurus strides and excess toe movement. [The working studies](../agents-workshop/notes/animal-review.md#findings-and-limits) have not passed review. Check the existing special visit privately through ordinary play as a separate sequence.

## Delete saved worlds inside the game

- **What:** Agreed expansion for `game/engine/saving/` and `game/ui/`. Save and resume individual worlds, show and reuse a seed for a fresh comparison, and delete a selected world after confirmation. Retain portable export and reopen.
- **Why:** The seed reconstructs original terrain. It cannot tell the family which animal they helped. The earlier menu could show a checkpoint that failed to reach disk.
- **Implementation:** Bundle SQLite offline and keep each world's database in browser storage through IndexedDB. Store the world identity separately from its seed, generator version and settings. Save changes to residents including departures, player progress, vehicles and changed places. Keep the previous good checkpoint until the new write succeeds. Warn on failure and offer export. Keep existing files untouched and explain incompatible versions. Older saves may be retired under the December 8 decision.
- **Done when:** After fully restarting Chrome offline, the same rescued individual, positions, vehicles and progress return. Reusing the seed makes an independent world. Cancelling deletion changes nothing. Confirming removes only that browser world, even after restart and pending writes. Exported copies survive. Test interrupted writes, unavailable storage, portable reopen and an extended outing for stalls and save growth.
- **Evidence so far:** See Stage 5 above. Format 5 stores generator 3, catalogue 2 and the population settings. Existing files remain untouched and need the game version that created them. The old browser cache remains separate.

**December 15 interface changes.** The hint and retry messages now work for any family. Studio uses **Close-up** for model detail and offers **Clear filters** whenever a filter is active. The home controls say **Return to Beach**. Offline Chrome confirmed that clearing combined filters restored all 83 entries and that **View discoveries** changed to **Hide discoveries** while open, including after changing tracking.

**Remaining release work.** Pronunciation can follow the first playtest. The [later roadmap](next.md) is separate.

## The dinosaur's name and how to say it, shown at once

- **What:** each species folder in `game/world/wildlife/species/` says how its name is pronounced. The letter question card shows the dinosaur's name and how to say it the moment it opens, and the hint button (now labelled "Show hint", opened with Space) is gone. The card is in `game/gameplay/letters/` and `game/ui/`.
- **Why:** the grown-up says the name out loud so the child can find its first letter, which is what the hint button was for. Needing a button press for every dinosaur adds a step to every question, and many names are hard to say without a pronunciation.
- **Done when:** every species folder has its pronunciation, and every letter question opens with the name and pronunciation visible and no hint button.
- **Evidence so far:** On December 15, [Studio](../agents-workshop/tools/dinosaur-studio.html) displayed the species-owned readings and facts for 79 real animals. The three fictional residents still need readings. Coordinate loading and display with the gameplay session. Pronunciation is still absent from the 0.11.0 cards. Start with the [question card](../game/ui/question-card.js) and [species template](../game/world/wildlife/species/_template/SPECIES.md).
