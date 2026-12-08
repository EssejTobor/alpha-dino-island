---
id: alpha-dino-island-plan
title: Alpha Dino Island build plan
type: plan
status: active
updated: 2026-12-04 9:30 PM EST
summary: Tidegate Estuary connects the coast to Heron Lake. Stage 5 starts with 80 species and the saved stream outing.
---

# Alpha Dino Island plan

**Stage 4 is playable (0.10.1).** All 25 archive models have a place in the portable game. Nine regular residents share the active area, and the five-letter hug can add one visitor. Begin the two new species outings from **Open World**. [Play](index.html) · [Indoraptor](proof/archive-update/indoraptor-sighting.json) · [Tylosaurus](proof/archive-update/tylosaurus-sighting.json)

**Next build.** Stage 5 expands toward 150 species and tests long-distance travel, bounded memory, older saves and physical transfer. Open the seed 42 stream checkpoint in the sub. Keep the shore residents, rescued Falcarius and remotely parked helicopter when extending the generator. [Stream checkpoint](proof/stage-4/stage-4-watershed-world.json) · [Stage 5 brief](build%20docs/STAGE-5-OPEN-WORLD.md)

## Open-world stages

On December 4 Jesse authorized Stage 4 with “we can move on to stage 4.” Each stage hands the next one a playable folder and a known saved world.

| Brief | Finish with |
| --- | --- |
| [1. Persistent beach safari](build%20docs/STAGE-1-BEACH-SAFARI.md) | Seeded land and residents, both letter outcomes, cross-chunk rescue and an offline copied-world test. All 30 animal models are already local. |
| [2. Helicopter exploration](build%20docs/STAGE-2-HELICOPTER.md) | Board, fly across new terrain and press L to land on a verified clearing. |
| [3. First submarine dive](build%20docs/STAGE-3-FIRST-DIVE.md) | Dock to ocean to Mosasaurus and back, with a persistent offshore save. |
| [4. Connected habitats](build%20docs/STAGE-4-CONNECTED-HABITATS.md) | Coast-to-lake travel in three modes, the requested land animals and 80 playable species. |
| [5. Full open world](build%20docs/STAGE-5-OPEN-WORLD.md) | 150 encounterable species, stable long-distance travel, older-world migration and a second-computer release check. |

The [model acquisition guide](build%20docs/MODEL-ACQUISITION.md) lists exact files or listings, source gaps, the three requested land additions and both vehicles. The archive update brings the playable roster to 82. Stage 5 has 68 more places to reach 150. Jesse handles downloads. For parallel implementation, assign one integration owner, give each worker distinct files and record handoffs in the [coordination log](build%20docs/COORDINATION-LOG.md).

## Direction

Jesse asked on December 3, “I must be able to double-click index.html and play with no internet, server, installation, terminal command, or build step.” The game is for a young child who recognizes dinosaurs and is beginning to learn the keyboard, playing with a parent. Dad can supply the spoken name. A dinosaur encounter asks for the name’s first letter. At a relay, the child matches a displayed letter. [Current play instructions](README.md#how-to-play)

On December 3, after playing, Jesse asked for “a lot more dinosaurs, a lot more island, and a lot more speed of movement” so the parent can drive and the child can type. After reviewing the spec, he approved the full expansion. [Expansion spec](CHANGELOG.md#historical-verification) · [Approval and assignments](build%20docs/COORDINATION-LOG.md)

On December 4 Jesse asked for “at least a 4- or 5-stage build where the final stage is the complete open world with 150 dinosaur species” and said “we always start on some sort of ocean beach.” The design can grow beyond a static site. The controlling delivery requirement is copying the folder between computers and playing without installing dependencies. A bundled offline browser entry remains the preferred first path. [Stages and delivery choices](#open-world-stages)

On December 4 Jesse requested a Godzilla Easter egg after “5 correct letters in a row.” Stage 1 includes a brief, human-sized visitor who runs up for a hug and disappears. [Encounter and playtest](build%20docs/STAGE-1-BEACH-SAFARI.md#godzilla-hug-easter-egg)

The original GLBs live outside the game folder, and the authoring tools share one archive setting. [Model intake](build%20docs/MODEL-ACQUISITION.md)

## Verified

The archive pass adapted 14 land creatures, one marine reptile and the alternate submarine. Land meshes use the animals’ existing movement and letter interactions. Close-range models load on demand with simpler silhouettes farther away. A seed 42 outing verified all 82 species across 441 cells and produced two portable sightings. Copied-folder tests cover near and far model switching, both answer submissions, a fallen Triceratops and exactly ten animals during the bonus. Both hull choices use the established submarine controls and waterways. Physical testing on a lower-powered laptop remains open. [Inventory](proof/archive-update/source-inventory.json) · [Natural sightings](proof/archive-update/natural-sightings.json) · [Land gallery](proof/archive-update/qa/supplied-land-models-msedge.jpg) · [Edge](proof/archive-update/qa/playtest-msedge.json) · [Chrome](proof/archive-update/qa/playtest-chrome.json) · [Atlantic Explorer](proof/archive-models/ocean-archive.json)

Version 0.10.0 adds one seeded watershed per world. On migration its inlet occupies an unvisited coastal band. All 22,869 terrain vertices sampled from explored Stage 3 cells matched. The family route answered M offshore, returned home and walked the trail to stun Allosaurus, heal Titanosaurus and heal Pachycephalosaurus. The full 80-species roster appeared across 437 terrain cells. [Terrain and clearance](proof/stage-4/watershed-clearance.json) · [Letters](proof/stage-4/letters/letter-outing.json) · [Roster](proof/stage-4/wildlife/roster.json)

The ordinary submarine outing reached both marine species and returned to the dock. Five seeds passed hull, bank and seabed clearance tests. Version 3 saves remember the sub and preserve the Stage 2 remote helicopter and rescue. Earlier ground and flight controls passed their regression checks. [Dive](proof/stage-3/outing-msedge.json) · [Clearances](proof/stage-3/submarine-clearance.json) · [Migrated save](proof/stage-3/transfer-chrome.json) · [Ground](proof/stage-3/ground-regression/integration-msedge.json) · [Flight](proof/stage-3/flight-regression/transfer-msedge.json)

The Stage 2 flight used normal mouse and keyboard controls for boarding, hovering above wildlife, crossing new terrain, assisted landing, dismount and a deliberate dinosaur question. Site checks exercised forest, slope and offshore approaches. Actual tab switches paused climbs and descents until Resume. [Outing](proof/stage-2/ordinary-flight.json) · [Landing sites](proof/stage-2/terrain-landings.json) · [Tab switches](proof/stage-2/pilot-tab-switch.json) · [Edge transfer](proof/stage-2/transfer-msedge.json) · [Chrome transfer](proof/stage-2/transfer-chrome.json) · [Ground encounters on the flight release](proof/stage-2/ground-regression/integration-chrome.json)

The family route used the real mouse and keyboard to stun the first predator, heal Falcarius, run inland beyond its loaded region, cross back and Return Home. Separate checks covered five seeds, natural hunts, the 15-animal limit, both keyboard submission paths, retries, half hearts, Godzilla, and the same rescued individual in a fresh browser profile. [Walking trace](proof/stage-1/family-outing.json) · [Residents](proof/stage-1/residents.json) · [Edge](proof/stage-1/integration-msedge.json) · [Chrome](proof/stage-1/integration-chrome.json) · [File transfer and failure checks](proof/stage-1/file-checks.json) · [Pace, blur and UI checks](proof/stage-1/ui-check.json)

The art inventory records 25 supplied GLBs. Nine now ship as prepared local artwork, including the submarine, the two offshore reptiles and Allosaurus. The other eight Stage 3 species use island-built land rigs. [Inspected packages](proof/stage-4/art/source-inventory.json) · [Credits](build%20docs/ASSET-CREDITS.md)

Six moving shelf crossings on the GTX 1660 Ti at 1366 × 768 measured 57.1–60.1 fps on Standard and 59.7–60.1 fps on Low. The cold title opened in 3.86 seconds. The 95th-percentile frame interval was at most 17.0 ms, with one 183.1 ms frame on the first Standard trip. The worst measured tile crossing was 33.4 ms. Each return had 105 geometries and 52 textures. The timing run preceded the final question-camera adjustment. [Submerged frame measurements](proof/stage-3/performance-msedge.json)

The submarine reached the lake and returned through Tidegate Estuary under ordinary mouse and keyboard control in Edge and in Chrome at a capped frame rate. The flight and walk reached the same bridge. Closing the tab while crossing a stream tile and choosing Continue reopened the moving world safely. The stream fixture retains the helicopter at `clearing/0/-1` and healed Falcarius `0,0/1:0`. The normal and capped submarine recordings preceded only a validation change that ignores unknown fields in older saves. The copied-folder transfer and frame measurements used the final playable files. [Sea journey](proof/stage-4/watershed-msedge.json) · [Capped Chrome](proof/stage-4/slow-chrome.json) · [Air and foot](proof/stage-4/views-msedge.json) · [Transfer](proof/stage-4/transfer-chrome.json)

## Unverified and next work

The Stage 4 performance run opened the title in 3.91 s at 1366 × 768 on the GTX 1660 Ti. Standard averaged 57.1–60.1 fps and Low 59.3–60.1. The 95th-percentile frame interval stayed within 17 ms. The first Standard crossing hitched for 383 ms. On the repeat it took at most 17 ms. All four returns settled at 97 geometries and 41 textures with at most nine tiles and 14 animals during these trials. Profile first visits as Stage 5 expands the roster. Physical transfer to another computer and integrated graphics still need a hardware test. [Measurements](proof/stage-4/performance-msedge.json)

The GTX 1660 Ti airborne trials averaged about 58–59 fps at 1366 × 768. The 95th-percentile frame interval was 16.8 ms and the worst boundary frame was about 50 ms. Nine detailed terrain tiles stayed resident. Lower-powered hardware and transfers between physical computers remain unverified. Family playtesting can settle flight speed and cockpit readability. [Airborne trials](proof/stage-2/flight-performance.json)

## Expansion roster

The next roster batch has 70 proposed additions. Detailed future depictions of Titanosaurus and Pachycephalosaurus remain open. Numbers and full-word spelling are deferred. [Asset sources and gaps](build%20docs/MODEL-ACQUISITION.md)
