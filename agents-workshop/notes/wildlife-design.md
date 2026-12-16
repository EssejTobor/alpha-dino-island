---
id: alpha-dino-island-wildlife-design
version: "0.1.0"
title: Wildlife and letter discovery
type: note
summary: How to place wildlife so a child has time to spot an animal and choose what to do. Includes measured alternatives and an implementation brief.
created: 2026-12-15 11:35 PM EST
updated: 2026-12-15 11:35 PM EST
tags: [wildlife, design, generation, playtest, letters]
related: [alpha-dino-island-plans-now, alpha-dino-island-plans-questions, alpha-dino-island-world-wildlife-standards]
---

# How a child can choose the next dinosaur

**Design proposal for review, December 15.** Jesse wants a child to spot animals, steer the grown-up toward a favourite and play with the alphabet. No dinosaur belongs to a particular location by name. A quiet arrival, a repeatable world and the freedom to pass by matter. The art shortlist is separate. The earlier spreadsheet fitted animals to one walk. Its twelve sightings and audit list are retired as design targets. No gameplay change is authorized by this note.

**Recommendation.** Keep procedural wildlife. Let the child choose a healthy dinosaur to identify. Try that on today's population first. Then distribute animals so that the family has time to notice and approach them, with some quiet stretches. Compare both changes separately. The family may prefer fewer animal questions even if more are available.

[Comparison](#what-the-comparisons-show) · [Independent check](#confirmation-on-different-worlds) · [Interaction](#proposed-family-interaction) · [Implementation](#implementation-brief-for-a-new-world) · [Reproduction](#local-reproduction-and-checks-for-the-implementer)

## What a good outing feels like

At camp, the family has time to get oriented. A distant animal might give the child a reason to head one way. On a trail the grown-up has enough warning to stop or steer. A child can watch, name a healthy animal, ask for a rescue or decide to avoid a predator. After a choice, the family gets the view back. Going around a hill can reveal a surprise. Returning to the same hill should help them find the same animal.

I borrowed two ideas. [Valve’s account of pacing](https://cdn.cloudflare.steamstatic.com/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf#page=78) explains why sustained pressure becomes tiring. Here, separate two demanding encounters with a quieter opportunity. Keep animal identities stable even if a child takes a long time. [Bridson’s work on spatial sampling](https://www.cs.ubc.ca/~rbridson/docs/bridson-siggraph07-poissondisk.pdf) shows how to enforce separation using local neighbours. Here, use a staggered field of candidates with a little random movement so any area can be generated independently.

## What the comparisons show

I compared 64 seeds of the working build against alternative populations on the same terrain. The main walk follows the trail 408 m inland, averaging 427 m with bends. Each row counts distinct individuals once per walk. The last two columns estimate chances to play after noticing the animal.

| Population | Clear in any direction | Ahead for 2 seconds | Different initials ahead | Current actions | With optional identification |
| --- | ---: | ---: | ---: | ---: | ---: |
| Working build | 6.17 | 4.22 | 3.67 | 2.08 | 3.81 |
| Even spacing across the land, 96 m | 8.39 | 3.97 | 3.78 | 1.08 | 2.27 |
| Trails and open land, 96 m | 7.94 | 4.92 | 4.69 | 2.30 | 4.52 |
| Trails and open land, 104 m | 7.69 | 4.98 | 4.78 | 2.36 | 4.59 |
| Same 104 m rule with 38 land species | 7.64 | 4.94 | 4.78 | 2.36 | 4.55 |
| Trails and open land, 112 m | 7.41 | 4.89 | 4.64 | 2.38 | 4.58 |

The model with the most animals in sight offered the fewest usable interactions on the main walk. The family passed many animals too far away or off to the side. The biggest improvement came from giving the child something to do with a healthy animal. Adding identification to the working population accounted for about 69% of the estimated gain from 2.08 to 4.59. Changes in placement alone gained only 0.28 on this measure.

**Why try 104 m?** Four or more animals appeared at about 0.6% of main-trail samples. One or two appeared at 80%. The denser 96 m field gave almost the same number of useful chances with more crowding. At 112 m the western strip lost more sightings. The 104 m choice still has a weakness off trail. On that strip the proposed total was 1.20 versus 1.67 with identification on the old layout. Treat that as a reason to test exploration away from the trail. Do not impose a hard visibility cap that makes an animal vanish.

**Lake.** The current island supplied just two question initials on the lakeside walks. The 104 m model offered all 26 across the same 64 seeds. Seven walks had no sustained target at all under the existing actions. After a forward sighting, current actions fell from 1.98 to 1.31 per lakeside walk. Optional identification brought the proposal to 2.03. The lake can be empty. The path there should still be interesting.

**Roster.** The current 71 land species and the smaller 38 both offered all 26 question initials on the main trail across 64 seeds. The smaller set uses the proposed 37 existing land animals plus Qianzhousaurus. The 11 swimmers, reward visitor and future flier have their own rules. Keep the land Q available. A flying Q only counts as a chance to answer if the child can actually interact with it. Changing which models are preferred need not change population size.

**Finding a favourite.** Brachiosaurus appeared ahead for two seconds on 12 of 64 main walks with the full land roster and 16 with the smaller roster. A catalogue entry alone cannot promise a sighting. A future “Find a favourite” could search the existing world for a reachable living individual and point the family toward it. If the search finds none nearby, say so. Avoid summoning a replacement or silently changing a save.

## Confirmation on different worlds

I then held the 104 m setting fixed for 48 fresh seeds. On the main walk the current game averaged 5.98 sightings in every direction and 4.15 sustained sightings ahead. The proposal averaged 7.83 and 5.02. Different initials ahead rose from 3.54 to 4.79. The family had more distinct initials ahead on 37 of 48 seeds.

| Chances after a forward sighting | Current placement | Proposed placement | Proposed with 38 land species |
| --- | ---: | ---: | ---: |
| Existing rescue and predator actions | 1.90 | 2.48 | 2.48 |
| Also identify healthy animals at 27 m | 3.73 | 4.77 | 4.79 |
| Also identify healthy animals at 40 m | 3.77 | 4.79 | 4.81 |

The 40 m estimate uses straight-line distance to the target whereas the 27 m healthy estimate uses horizontal distance. Both require a clear view. The extra range helped more away from trails, yielding about 0.23 extra opportunities on the western line. Start at 27 m. The biggest measured gain is from making healthy animals meaningful. If the family enjoys just watching them, keep identification optional.

- **Arrival.** Across both proposed rosters on all 48 seeds, no land resident began within 31 m. At most one appeared at camp, after moving 1 m or 10 m inland, and outside the Visitor Center. Both an empty start and a distant sighting occurred.
- **Crowding.** For the full proposed roster, four or more appeared in 0.7% of main-trail samples. That included at least one glimpse on 15 of 48 walks and a continuous two seconds on three. A strict ceiling of three would fail. Inspect those long views before accepting spacing. Do not hide actors on a turn.
- **Pacing.** The proposed main trail had one or two animals around the player 80% of the time. The number showing player-directed pursuit or attack states fell from 0.60 to 0.31 individuals per walk. The lake route still offered fewer rescues or predator interactions, 1.40 versus 1.98. With healthy identification it reached 1.96. In flight, the comparison tracked up to eight simultaneously active land residents. Check the shared budget with swimmers and the visitor before drawing performance conclusions.
- **Limits of the estimate.** A chance can be ignored, overlap another or end before the grown-up responds. No five-answer streak or complete playthrough is implied. The 64 comparison seeds and 48 confirmation seeds are distinct. The different routes through one seed are related observations.

## How to interpret the numbers

A sighting counts when a line from the player's eye to the animal's target point is clear within the editor's half-fog distance, about 81.6 m on foot. A full turn counts individuals in every direction. A forward sighting requires two uninterrupted seconds within 45 degrees of travel on either side. That angle and time are test assumptions. They do not predict where a child actually looks.

For an action, the same animal must then remain selectable for at least one second by the game's aiming rule. A healthy animal under the proposed action needs a clear view within 27 m horizontally for that second. The same animal counts once even if it reappears. Tests use terrain, obstacles, species dimensions, movement, hunting decisions and targeting from the game. The observer advances every 0.2 s. Movement uses two 0.1 s steps. At 6.5 m/s the child travels 13 m during the first two seconds. A few metres of clear view can be the difference between a glimpse and a choice.

**Limits.** This is an offline numerical model run in Chrome, with lightweight actors. It omits rendering, actual steering, turn delays, aim errors, completed answers, score, player damage and later consequences. The family could stop, turn or leave the path. A second person might miss an animal that the model counts. The two cross-country survey lines have roughly 3% obstructed samples. They measure local conditions, not continuous playable routes. Evaluate flight as scouting. A higher view covers more ground. It cannot earn land interactions. Water and land were measured separately, so check their combined load in play.

## Why more animals can make a worse walk

On open ground with density ρ animals per square metre and sight radius R, the expected number around a stationary observer is ρπR². A straight walk of length L sweeps about 2RL more square metres. Doubling density doubles both the expected number around the family and the number they newly encounter. Changing spacing mainly controls clusters. Hills, turns, motion, attention and water change those estimates.

Average crowding equals the sum of the time each animal is visible divided by the total outing time. Keeping crowding constant while doubling sightings requires halving average time in view. A child needs some of that time to call out an animal. The better first lever is the fraction of sightings the family can act on.

The current [site generator](../../game/world/wildlife/population-sites.js) already proposes animals at 96% of eligible sites. Neighbours compete before the final ground check. On 36 exploratory seeds, halving the stride from four to two while keeping the same separation reduced sightings from 6.03 to 4.69. Relaxing the gap to 40 m raised them to 8.86 but produced four or more at 2.9% of trail samples and 11.9% on the western line.

## Proposed family interaction

When a child points out a healthy animal, the grown-up can choose **Identify** while looking at it. Keep the current rescue and predator interactions distinct. Never open a card on proximity or interrupt a flight. Keep the animal in view. Follow the existing pronunciation and letter rules. Let them cancel. No harm, treatment, pursuit or change of animal condition follows from identification.

I recommend the first correct identification per individual count toward the existing letter streak with no rescue points. Let the family review the notebook freely. Repeating a solved identification earns no extra reward. Keep its completion on the individual across departures and saves. A later genuine rescue remains possible. If the animal becomes injured before the action, recheck its state. Preserve the existing rules for predators, relays, water, and the special visitor. This interaction and reward policy need Jesse's approval.

## Implementation brief for a new world

The following values describe the 104 m experiment. Treat them as starting values. Keep the geography, the offline launcher and the identity of every existing resident. Generation answers what lives at a world coordinate. Motion answers where that individual has gone. Drawing and choosing a target read those records. Neither gets a vote on who exists.

### 1. Find space before choosing species

Use independent seeded draws for each purpose. The labels below refer to the existing `siteRandom(seed, x, z, stream)` function in [population-sites.js](../../game/world/wildlife/population-sites.js). No inputs come from the camera, the player's past route, frame time, current notebook, or another save. Generate a whole neighbourhood on demand. Compute proposals that could influence its edges before returning the requested cells.

- **Arrival.** Reserve the first 100 m around camp and 90 m around the Visitor Center test point (−23, 47) from ordinary proposals. Try at most one animal with 80% probability. Draw a bearing within 40.5° of inland and a distance of 38–48 m from (0, 48) on stream 50. If wet, unsafe or blocked, leave it empty. Keep the 31 m minimum on the final position even behind cover. Protect camp during movement. There is no named starter.
- **Places for decisions.** Use permanent paths on the map. At walking speed, 11 seconds between possible discoveries gives about 72 m. Use each path's own seed. The first proposal is 106 m plus a uniform 0–18 m phase from camp. Add 72 m per step and jitter each point by ±5 m. Skip each with 6% probability. Start with a random side. Try the opposite side if needed. Put peaceful animals 10–18 m off the path and predators 16–21 m away. This gives the family a chance to act within the 27 m reach before many predators notice them. The trial measured the inland path by northward progress along `routeAt`. Where it splits, use the middle of the fork for peaceful animals and the outside for predators. On the other path, start at the first crossing of the 100 m circle and measure the remaining distance along `footRoute`. Stop at the end. No lake-specific resident or guaranteed encounter.
- **The rest of the island.** Give the terrain a randomly shifted pattern of staggered rows. For spacing D = 104 m, use row separation D√3/2 and shift alternating rows by D/2. Jitter centres uniformly within a 10 m disc. This makes about 1.07 possible sites per hectare before exclusions. A vacant place is valid. Paths take priority. Reserve 64 m between candidate centres whenever one is a path or arrival site. Field sites inherently start at least 84 m apart. Reject a second site owned by the same 48 m cell.
- **Fit.** Reject water and candidates less than 0.18 m above the water surface. Once assigned a species, reuse the footprint, slope, safe-area and 16 local attempts within 6 m in [resident-placement.js](../../game/world/wildlife/resident-placement.js). A failed fit leaves that reservation empty. At most 12 m of separation can be lost to two adjustments. Neither spacing nor a body count guarantees a visibility limit after movement.

For parity, the prototype uses stream 52 for the phase and 53 for each skip, jitter, side and offset. Draw jitter before checking the skip. The inland path is branch 0 and the other path branch 1. Use 56 for the two field shifts and 57 for each column and row's angle and radius, with radius 10√U for a uniform draw U. The experiment sampled a bounded area. In production derive indices from bounds and add a halo for jitter, the entire letter block and neighbouring reservations. Use a deterministic order at conflicts, arrival first, then path ID and index, then field row and column. Never rely on which tile loaded first.

### 2. Vary the reason to stop

Each pair of potential path locations gets one chance to play and one chance to watch. Randomize which comes first. Draw on stream 54 for each pair, with the first position taking the playable role 86% of the time in the first pair and 60% thereafter. Of every three consecutive pairs, randomly select one to offer a predator on stream 55. The other two offer rescues. A skipped or unsuitable place stays vacant. The role applies to the original opportunity index, so skips never shift later results.

Away from those paths, use one chance in six for a roaming predator, two in six for a rescue and three in six for a healthy sighting. For the latter, try travelling 35% of the time, then resting 28% of the remainder, otherwise grazing. Use stream 51. Keep the current movement rules for the first comparison. Count player-directed stalking and pursuit separately from merely seeing a predator. Do not change aggression to compensate for poor pacing. Start with solo residents. Later a herd can consume one opportunity while all of its members consume viewing space.

### 3. Give letters variety without changing danger

A uniform draw from 71 land species gives A seven times the chance of N. Giving letters equal weight and then choosing uniformly within the initial would produce about 37% predators. That couples the alphabet to the difficulty.

1. Form a stable 6 × 6 block of 48 m cells. Its ID is `floor((cx+3)/6), floor((cz+1)/6)`. The shift keeps both sides of the starting path together. Enumerate all proposed sites in the block. Sort by stream 30, then row and column.
2. For each site, filter the enabled land catalogue by the selected role. Prefer initials unused in this block. If exhausted, reopen the compatible initials. When a role has no species, leave the site empty and flag the configuration. Never substitute a different role silently.
3. On question sites let L count eligible land initials, P count predator-only initials and M count initials shared across roles. The fraction of a shared letter's intended questions that need predators is `clamp((L/3 − P)/M, 0, 1)`. This follows from allocating one third of playable opportunities to predators. Give exclusive initials weight 1. For a shared initial use that fraction in predator encounters and its complement in rescues. For M = 0 skip the division. Flag an impossible target, and if all remaining weights are zero use equal legal weights. Watching uses equal weights. These are approximate preferences. Physical fit, prior draws and visibility change actual exposure.
4. Draw the initial on stream 31 and choose uniformly within the compatible species on 32. Sort letters and species keys first. Mark the letter used even if body fit later fails. There is no land-biome multiplier. A roster change can change future casts in a new world. It cannot move reserved sites or silently rewrite an old save.

In 10,000 synthetic sets of twelve opportunities, independent uniform letter draws repeated an initial in about 95% of sets. With six playable roles including two predators, six healthy sightings and a preference for unused letters, the weighted method produced about 3.5–4.3% of questions per initial. This is a controlled check of letter selection. An actual walk crosses block edges and can miss animals or encounter repeats.

### 4. Remove placement by name everywhere

[Land reservations](../../game/world/wildlife/population-sites.js) and [land placement](../../game/world/wildlife/resident-placement.js) currently reserve three named animals. [Swimming](../../game/world/wildlife/swimming.js) also prescribes two near the waterway, two offshore and species by estuary or stream. Replace all of those placement decisions. Existing clearings and shoreline geometry can stay. No population selector should read `watershed.showcase` or choose a species by a literal key. Test by excluding a species from a new world. It must never appear through a fallback. A species' own motion, size and interaction belong to its definition. The separate reward visitor stays out of ordinary wildlife draws.

For water, model the route the animal swims, including turning room. A first numerical test sampled up to 16 sites in each cell's middle 80%, with 65% eligibility inland and 42% offshore. It required a wet centre and 12 surrounding depth samples, at least 3 m inland or 7 m offshore, a 45 m start exclusion and 32 m between winners. Inland waters shared a compatible pool. Seeded choice among viable swimmers gave zero residents in the lake proper in 278 of 1,000 worlds and one or two in the rest. Both current inland species occurred. All nine open-water species occurred across the offshore sample. Verify continuous swimming clearance, bridges, underwater visibility and the joint model budget before shipping.

A future flier needs clearance through an air volume, perching or landing rules and a way for a child to interact. It can use the same identity, role and letter machinery. It must share the viewing budget with the ground. Adding a flier should not create an extra guaranteed animal at every landmark.

### 5. Preserve the world

Use [resident-book.js](../../game/world/wildlife/resident-book.js) for stable IDs, occupancy, completed sites and movement. Keep an empty generated cell recorded. On a return trip, read the individual and the changed state. Never draw another just because the player turned, changed detail, flew away, loaded a checkpoint or answered a question. Retired land animals stay retired. New marine individuals may only return under an explicit replenishment rule.

The working [file validator](../../game/engine/saving/world-files.js) and [session writer](../../game/engine/saving/world-session.js) currently use generator version 3. Give the new rules a separate version. Bind the world to its generator, catalogue revision, settings and allowed species. Keep the prior generator for unexplored parts of an old save. If unsupported, leave the save untouched and explain which version can open it. Never resume a world with a mixture of rules. Keep offline launch, separate saves of a seed, deletion and export.

### Scope for the next implementation session

1. After approval, prototype healthy identification on the existing island. Keep answers opt-in and verify cancellation, duplicate rewards, an actual rescue, a predator, reopening and the fifth correct answer. No new generator is needed to judge that interaction.
2. Implement the versioned site, role and letter decisions for both land and water in the wildlife layer. Route the real game and editor through the same functions. Preserve the old generator behind the old save version. Compare hashes of sorted residents for reversed load order, revisits, low detail and air arrival. Check every initial with actual eligible targets.
3. Compare the new and old layouts on the same seeds, first with the same interaction rules. Inspect the worst gaps, four-animal views and unusually busy flight paths. Then combine the two changes. Look for a child choosing what to investigate, enough time to respond, a quiet return to camp and reasons to leave the marked trail. Have the family judge those results before acceptance.

Distance labels are a separate request. They can use a visible individual's current position without changing generation, revealing hidden animals or turning observation into an automatic question.

### Local reproduction and checks for the implementer

The analysis lives under `agents-workshop/checks/wildlife-design/` and stays out of the family build. `walks.cjs` launches a private offline Chrome context. It uses the local Playwright dependency in `../outing-math/node_modules/`. It reads the working game through its editor entry point. The new populations are generated from the seed and geography before any walk is sampled. A real implementation should replace the candidate math in the harness with calls to the production generator, retaining the measurement definitions.

| Evidence | How to reproduce in the local check folder |
| --- | --- |
| Main comparison | `node walks.cjs holdworld 16221 64 current,open96,land96,land96s trail,shore,byway,side,cross,air,slow` |
| Wider field spacing | `node walks.cjs holdgap 16221 64 land104,land104s,land112 trail,shore,side,cross,air` |
| Summary | `node compare.cjs holdworld holdgap` writes `observations.csv`. Ignore interaction metrics for air routes. |
| Independent check | `node walks.cjs holdconfirm 803301 48 current,land104,land104s trail,byway,shore,side,cross,slow,air` then `node check.cjs` for `confirmation.csv` |
| Isolated tests | `node letters.cjs` tests roster pressure and `node water.cjs` samples depth and placement without a browser. |

Keep the original evidence before repeating runs. Use the same arguments with unused output names beginning with `hold` to preserve the seed formula. The confirmation reader assumes the original folder name. The suffix `s` selects the smaller land pool in comparison runs only. The raw walking observations contain animal identities, sample numbers, forward-view flags and potential targets. No family saves are needed.

For a quick parity check on the full 104 m model, seed 1907907271 gave empty arrival views and an injured Xenoceratops near (1.61, −63.07). Seed 1041929570 gave a roaming Utahraptor near (25.35, 15.14) and a grazing Ouranosaurus near (10.89, −69.30). These are observed fixtures from the prototype. The production generator must never special-case a fixture.

The user judges the feel of the first outing. Keep the [existing milestone](../../plans/now.md#first-milestone--tune-a-world-and-play-it) as historical context. The earlier spreadsheet and priority-list proposal do not set acceptance criteria for this design.
