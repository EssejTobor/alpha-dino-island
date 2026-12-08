# Alpha Dino Island changelog

## 0.10.1 — 2026-12-04

Shipped all 25 supplied archive models. Fourteen land animals gain close-up artwork. Indoraptor and the swimming Tylosaurus bring the catalogue to 82. The Atlantic Explorer can be selected at the berth and its selection travels with the saved world. Earlier saves start with the mini sub. Source GLBs stay on the authoring drive. [Model inventory](proof/archive-update/source-inventory.json) · [Land gallery](proof/archive-update/qa/supplied-land-models-msedge.jpg) · [Asset credits](build%20docs/ASSET-CREDITS.md#archive-update)

Reduced the active wildlife limit to nine ordinary animals, with the tenth place reserved for Godzillasaurus. Tested the bonus after five correct letters, the ordinary predator and rescue questions, all 82 species in seeded generation, and old-world residents. Visual checks led to repairs to texture decoding, Baryonyx orientation and land mesh surfaces. [Edge](proof/archive-update/qa/playtest-msedge.json) · [Chrome](proof/archive-update/qa/playtest-chrome.json) · [Generation and migration](proof/archive-update/wildlife/roster.json) · [Both submarines](proof/archive-models/ocean-archive.json)

## 0.10.0 — 2026-12-04

Connected the ocean, Tidegate Estuary, Willow Channel and Heron Lake. The submarine can follow either the lake or beach dock course. Walkers can cross the waterway on Tidegate Bridge and the helicopter can land at the lake clearing. Format 4 / generator 2 remembers the new watershed location and preserves older terrain and resident identities during migration. [Submarine outing](proof/stage-4/coast-to-lake.webm) · [Bridge on foot](proof/stage-4/bend-from-the-bridge.jpg) · [Terrain checks](proof/stage-4/watershed-clearance.json)

Added all 40 Stage 4 roster entries, bringing the local catalogue to 80. Allosaurus uses a compact adaptation of Noa Seller’s supplied rig for close views. Titanosaurus and Pachycephalosaurus use original island rigs. Sarcosuchus can be stunned in the estuary. The same individual was photographed from the bank and the submarine. [Shore view](proof/stage-4/sarcosuchus-from-shore.jpg) · [Submerged view](proof/stage-4/sarcosuchus-from-water.jpg) Diplocaulus swims through freshwater as an observation animal. Verified M, A, T and P on one normal-control outing and all 80 residents in seeded generation. [Letter outing](proof/stage-4/letters/letter-outing.json) · [Model and habitat tests](proof/stage-4/wildlife/roster.json) · [Allosaurus gait and detail levels](proof/stage-4/art/allosaurus-rig.json) · [Asset credits](build%20docs/ASSET-CREDITS.md#watershed-wildlife)

The normal-control lake round trip passed in offline Edge and in a capped Low-detail Chrome test. A whole-folder copy recovered the stream save after closing the tab during a crossing. Previous land encounters and helicopter save transfers also passed. At 1366 × 768 on the GTX 1660 Ti, Standard averaged 57.1–60.1 fps with one 383 ms first-visit crossing. Each of the four measured loops returned to the same geometry and texture counts. [Route](proof/stage-4/watershed-msedge.json) · [Air and land](proof/stage-4/views-msedge.json) · [Transfer](proof/stage-4/transfer-chrome.json) · [Frame measurements](proof/stage-4/performance-msedge.json) · [Ground regression](proof/stage-4/ground-regression/integration-msedge.json) · [Flight regression](proof/stage-4/flight-regression/transfer-msedge.json)

## 0.9.0 — 2026-12-04

Added the first submarine outing. The supplied two-person research sub boards at the beach dock, dives to the offshore shelf and returns to a dry exit. Mosasaurus responds to a deliberate laser-taser hit and a first-letter answer. Plesiosaurus swims past for observation. Eight new land species bring the roster to 40. All 40 appeared in seeded generation checks. [Dive recording](proof/stage-3/first-submarine-dive.webm) · [Blank underwater question](proof/stage-3/blank-underwater-question.jpg) · [Roster and motion checks](proof/stage-3/wildlife/art-and-roster.json) · [Model credits](build%20docs/ASSET-CREDITS.md#marine-wildlife)

Portable format 3 stores the sub, berth and last safe water pose. Returning to the dock preserves a remotely parked helicopter. Return Home brings both vehicles back to the beach. Verified opening the Stage 2 forest save, diving, reopening offshore and docking with the same helicopter and healed Falcarius. The game still runs directly from a copied folder. [Edge](proof/stage-3/transfer-msedge.json) · [Chrome](proof/stage-3/transfer-chrome.json) · [Stage 4 sample world](proof/stage-3/stage-3-offshore-world.json)

The Standard submarine run averaged 57.1–60.1 fps on the GTX 1660 Ti, with one 183.1 ms frame. All six loops stayed within nine detailed tiles and 14 active animals. The reticle uses lightweight hit volumes during movement and checks the actual animated mesh on a shot. The underwater question frames the animal broadside, then returns Dad to the same cockpit view. [Performance](proof/stage-3/performance-msedge.json) · [Five-seed clearance checks](proof/stage-3/submarine-clearance.json)

## 0.8.0 — 2026-12-04

Added helicopter exploration using the supplied red-and-white AS350, two animated rotors, cockpit instruments and engine sound. The pilot can climb, descend, hover, follow wildlife and request a safe landing with L. Dad steps out beside the parked aircraft and keeps the same safari. During verification, corrected the aircraft texture and added sight blocking through the parked fuselage. [Aircraft photograph](proof/stage-2/supplied-helicopter.jpg) · [Flight recording](proof/stage-2/helicopter-outing.webm) · [Landing checks](proof/stage-2/landing-terrain.json)

Portable format 2 records aircraft position, parked site, pilot mode and last safe foot position. Stage 1 saves start with the aircraft at home. Airborne and interrupted-landing saves reopen in a hover. Verified walking away, saving, reopening at the foot position and reboarding the same aircraft in both browsers. [Edge manifest-only copy](proof/stage-2/transfer-msedge.json) · [Chrome whole-folder copy](proof/stage-2/transfer-chrome.json) · [Stage 3 fixture](proof/stage-2/stage-2-parked-world.json)

Three airborne loops per graphics setting on the GTX 1660 Ti held nine detailed tiles and up to 14 active animals. Standard averaged 58.0–59.4 fps and Low averaged 57.9–59.1 fps. [Flight measurements](proof/stage-2/flight-performance.json)

## 0.7.1 — 2026-12-04

Pointed the inventory, model packers and hybrid source checks at the external model archive. Verified all 25 GLB headers from the archive. The portable game uses its bundled art.

## 0.7.0 — 2026-12-04

Released the seeded beach safari. A new world has a fixed beach base, a walkable river crossing, nine streamed terrain tiles and habitat residents drawn from 30 species. Return Home, Continue, portable JSON import/export and optional folder checkpoints preserve the outing. [Terrain checks](proof/stage-1/terrain.json) · [Save transfer](proof/stage-1/file-checks.json)

The laser taser stuns predators and the healer revives fallen herbivores. Enter submits and the next fresh Enter returns to the trail. A failed predator answer earns one bite on dismissal. A successful rescue restores up to half a heart. Five correct letters in a row bring the supplied Godzillasaurus for a brief hug. Giganotosaurus also uses its supplied model. [Encounter evidence](proof/stage-1/integration-msedge.json) · [Art inventory](proof/stage-1/art/source-inventory.json)

Verified the normal-control outing, five seeds, resident persistence, both hybrids, offline Edge and Chrome, and the playable-file copy on Windows. Standard averaged 59.7 fps at 1366 × 768 on the GTX 1660 Ti. The Low run had a 183 ms chunk crossing hitch. [Family outing](proof/stage-1/family-outing.webm) · [Wildlife checks](proof/stage-1/residents.json) · [Chrome](proof/stage-1/integration-chrome.json) · [Performance](proof/stage-1/travel-performance.json)

## 0.6.6 — 2026-12-04

Documented the five-letter Godzilla hug for Stage 1 and linked the supplied model. The encounter awaits implementation. [Stage 1 brief](build%20docs/STAGE-1-BEACH-SAFARI.md#godzilla-hug-easter-egg)

## 0.6.5 — 2026-12-04

Split the open-world roadmap into five implementation briefs with field tests, save compatibility and handoff evidence. Added a proposed 150-entry acquisition ledger, direct dinosaur and vehicle listings, and no-login alternatives. Checked the current 30 against the existing roster, the stage totals, local links, public model metadata and selected anonymous file headers. Gameplay, downloaded archives and model import remain future work. [Stage index](PLAN.md#open-world-stages) · [Model guide](build%20docs/MODEL-ACQUISITION.md)

## 0.6.4 — 2026-12-04

Retired the shipped expansion checklist and consolidated the plan’s completed test records below. Releases 0.1.0–0.6.0 document the playable changes. The preceding specification, decisions and original reference links are preserved in an earlier revision of the project. The family recognition review and four requested animals carry forward. [Pending work](PLAN.md) · [Historical verification](#historical-verification)

## 0.6.3 — 2026-12-04

Specified keyboard dismissal, carnivore escape, rescue retries, 15-second abandonment and half-heart healing. Revised the persistence test to revisit the living animal after healing. These are Stage 1 requirements pending gameplay verification. [Stage 1](build%20docs/STAGE-1-BEACH-SAFARI.md)

## 0.6.2 — 2026-12-04

Updated Stage 1 with the healer and laser taser, the healed and stunned outcomes, and previously implicit controls, trail, art and encounter requirements. Compared the roadmap with the earlier expansion spec and build plan. Gameplay changes are pending. [Roadmap](PLAN.md#open-world-stages)

## 0.6.1 — 2026-12-04

Documented five playable stages from a persistent beach safari to a 150-species land and aquatic world. Consolidated supporting Markdown under `build docs` and updated documentation and portable-package paths. The game remains the 0.6.0 ten-predator expedition. Documentation and file references were checked. Future gameplay and hardware targets await implementation. [Roadmap](PLAN.md#open-world-stages) · [Next work](PLAN.md)

## 0.6.0 — 2026-12-03

Every expedition starts with Velociraptor, Indominus rex, Distortus rex, Tyrannosaurus rex, Carnotaurus, Spinosaurus, Giganotosaurus, Utahraptor, Yutyrannus and Rajasaurus. Each slot returns as the same species. The notebook and tracker cover these ten. Indominus and Distortus start near the first fork. Verified five fresh seeds and a scored raptor answer in offline Edge. [Active lineup](wildlife.js)

## 0.5.0 — 2026-12-03

Indominus rex and Distortus rex now use the two models Jesse supplied. Their textured meshes and original skeletons are packaged locally. Indominus stalks on two legs and reaches with its claws. Distortus plants its larger front hands while its smaller arms move independently. Each has new turns, warnings, strikes and recovery. Their first-letter questions teach I and D. [Indominus in play](proof/imported-hybrids/msedge-indominus-question.jpg) · [Distortus in play](proof/imported-hybrids/msedge-distortus-question.jpg) · [Trail footage](proof/imported-hybrids/hybrids-on-the-trail.mp4) · [Model credits](build%20docs/ASSET-CREDITS.md#supplied-jurassic-world-models)

The post-hit camera checks the full face against trunks, plants and other animals. It can cut to a clear eye-level viewpoint or display the struck dinosaur over unavoidable cover during the question. Dad returns to the same spot and heading. One 2,469.6 m walk on the final 19-file release filled the 30-animal notebook and returned to camp. Both Edge and Chrome played an isolated copy offline and accepted the first raptor’s V. [All 30 in play](build%20docs/ENCOUNTERS-0.5.0.md) · [Offline verification](proof/expansion/portable.json) · [Camera checks](proof/expansion/regression/portraits.json)

## 0.4.0 — 2026-12-03

Added 20 real dinosaurs, bringing the park to 28 real species and a first-letter encounter for every letter A–Z. Indominus rex teaches I and Distortus rex teaches D. The field notebook records all 30, labels the two fictional animals and can point Dad toward an undiscovered sighting. Only a right-click that hits a dinosaur opens its blank question. [Encounter photographs](build%20docs/ENCOUNTERS-0.4.0.md) · [Creature art and motion](build%20docs/ART-REVIEW.md) · [Blank first encounter](proof/expansion/regression/first-raptor-blank.png)

Floodplain Delta, Redcliff Pass, Sunbreak Clearing and Canopy Trail bring the walkable island to 37,214 m². Trail signs, boardwalks and the pause map connect both return loops. Expedition walking is now 6.5 m/s. Stroll retains 3.85 m/s, and Shift with the left mouse button runs at 1.55 times the selected pace. The question camera checks the animal’s silhouette after a hit and returns Dad to his firing position and heading. The pause menu keeps Resume in view on short windows. [Route measurements](proof/expansion/terrain-area.json) · [Forest circuit](proof/expansion/terrain-walk-forest.json) · [Movement checks](proof/expansion/regression/pace.json) · [Release verification](PLAN.md#verified)

## 0.3.0 — 2026-12-03

Grazers can warn nearby herd mates, and passing animals make room for one another. Predators choose visible prey and take turns attacking the same target. A bite costs Dad a heart in ordinary play. A right-click hit still opens the blank, focused letter question. Seven controlled wildlife checks passed. Offline Edge and Chrome both showed a T. rex hunting a Triceratops. [Wildlife cases](proof/original-eight/coordination.json) · [Edge hunt](proof/flow/original-eight/encounters.json) · [Chrome hunt](proof/flow/original-eight/encounters-chrome.json)

The child can type immediately after Dad clicks the hint, then use Enter to submit and a fresh Enter to continue. The tracker replaces a sighting when its animal falls or leaves. The question camera looks past foreground leaves to keep the dinosaur visible. [Input checks](proof/flow/verified.json) · [T. rex before](proof/flow/portrait-before.jpg) · [After](proof/flow/portrait-after.jpg) · [Offline launches](proof/flow/expansion/portable.json)

## 0.2.2 — 2026-12-03

Set the fictional creatures’ displayed names and answer letters to Indominus rex (I) and Distortus rex (D). Updated expansion expectations and teaching requirements. All 30 registry entries passed a name-to-initial check. [Species registry](expedition-species.js)

## 0.2.1 — 2026-12-03

Made the hybrids’ film likeness a mandatory acceptance criterion, with reference comparison and recognition review. Recorded the four further requested animals and asset needs. [Expansion spec](#historical-verification)

## 0.2.0 — 2026-12-03

Improved the original eight dinosaurs’ footing and turns on uneven ground. Refined the raptor’s plumage and the rex’s face and throat. Carnivores can pursue, threaten and strike other animals, and herbivores can flee, brace or counter. Predator contact can cost the exposed player a heart while play continues. Only a player-fired hit starts a dinosaur question. The graded camera comparison, a seeded hunt and both keyboard submission paths passed in offline Edge. [Matched footage](proof/original-eight/footwork-comparison.mp4) · [Ground contact](proof/original-eight/after.json) · [Encounter evidence](proof/original-eight/encounters.json)

## 0.1.4 — 2026-12-03

Documented a forest extension beyond the mountain pass, with an open clearing, denser jungle, additional reachable habitats and a signed return route. Added completion checks for walking, habitat access and forest performance. [Forest extension](#historical-verification)

## 0.1.3 — 2026-12-03

Recorded the existing-eight priorities for planted feet, turns, predator hunts and player-triggered letter encounters. The two work streams agreed on shared-file ownership, a terrain sampler and attack state names. Added an eye-level island path and Shift + left mouse sprint to the roster backlog. [Expansion spec](#historical-verification) · [Coordination log](build%20docs/COORDINATION-LOG.md)

## 0.1.2 — 2026-12-03

Expanded the approval draft with close-up art direction for Velociraptor and T. rex, movement and encounter examples for all eight current species, and player-height comparisons for future additions. The first two milestones now call for footage of foot contact, weight shifts and species-specific responses. This is a planning revision. [Dinosaur appearance and movement](#historical-verification) · [Build plan](PLAN.md)

## 0.1.1 — 2026-12-03

Added an approval draft for faster travel, two new regions, six initial dinosaur additions, a path to real encounters for all 26 letters and two fictional creatures. It includes reference sources, measurable acceptance tests and separate file assignments for parallel work. Checked the roster counts and local document links. This release changes the build documentation only. Expansion gameplay and family speed preferences await testing. [Expansion spec](#historical-verification) · [Build plan](PLAN.md)

## 0.1.0 — 2026-12-03

Added the portable Three.js game, from helicopter arrival through exploration, letter encounters, the A–Z supply relay, three-heart defeat and immediate replay. Eight jointed species inhabit the four connected park areas. The local renderer, procedural art, synthesized audio and game scripts travel with the entry file. [Open the park](index.html) · [Build plan and verification](PLAN.md)

Enlarged and cleared each dinosaur answer field following Jesse’s playtest note. The visible label asks for one keyboard letter. The child can type immediately, use Dad’s hint on request, and choose Enter or OK to submit. Both paths passed from the first landing-pad encounter. [Blank prompt](proof/first-raptor-blank.png) · [Input check](proof/blank.json)

Verified an offline copy and a controls-only circuit through all four places, ending in game over and a clean restart. Improved the title sightline, creature skin and shadows, small-animal question framing, gauntlet placement and safe-camp labeling after inspecting actual frames. The family playtest and other hardware are pending. [Walking evidence](proof/trail.json) · [Captured expedition](proof/expedition.mp4)

### Historical verification

December 4 documentation check: all 505 local Markdown targets and heading links resolve, all 19 portable manifest entries exist, and the five roadmap stages and final 150-species target are present. The gallery writer passed the Node syntax check. The three root Markdown files are README, PLAN and CHANGELOG. This pass checked documentation and package references only.

**0.6.0 predator expedition, December 3.** Jesse requested the “first and only 10” and asked to leave the notebook in for a quick change. A fresh manifest-only copy loaded offline in Edge. Five seeds started with ten distinct active predators. At camp a right-click opened a blank question, V waited for Enter and the notebook displayed 1 / 10. The following older results describe the previous rosters. The new first-fork route awaits family play. [Roster](wildlife.js)

**Version 0.5.0, complete offline expedition.** In one seeded walk, ordinary mouse and keyboard input identified all 28 real dinosaurs, supplied all 26 initials, and charmed the two supplied film animals. The first Indominus answer A cost one heart and left the notebook unchanged. A later I succeeded. Distortus accepted D. Across 4,438 position samples, the player covered 2,469.6 m, passed 34 checkpoints in six park areas, and returned to the camp pad with 30/30 discoveries, three hearts and 2,700 points. The highest observed population was ten. [All 30 questions and results](build%20docs/ENCOUNTERS-0.5.0.md) · [Expedition data](proof/expansion/expedition.json) · [Completed notebook](proof/expansion/completed-field-notebook.jpg)

Fresh, byte-matched copies of the 19 playable files opened directly from disk in Windows Edge 158.0.4370.61 and Chrome 158.0.8127.108. Each browser made 17 local requests and reported zero remote requests, missing assets or uncaught errors. From navigation to the rendered title, measured at the second animation frame after the title appeared, Edge took 3.985 s and Chrome took 4.048 s. External browser interaction checks finished at 4.682 s and 4.684 s. On the GTX 1660 Ti at 1366 × 768, Standard averaged 60.0–60.1 fps in the delta, pass and canopy over 190 frames per location. The 95th-percentile frame interval was 16.9–17.0 ms. Low averaged 57.1–60.1 fps. [Offline browsers and file hashes](proof/expansion/portable.json) · [Frame measurements](proof/expansion/performance.json) · [Travel and contact](proof/expansion/travel.json)

**Supplied Indominus and Distortus, December 3.** Offline Edge and Chrome loaded the same 19-file release. Each displayed the source meshes, texture maps and original weighted joints. The checks followed the normal patrol order, placed Dad on walkable ground and fired with the right mouse button. Both questions opened blank and focused, kept the name hidden until a hint, and accepted the correct initial with Enter and with OK. A failed for Indominus. With Dad holding fire, each animal could warn, strike and cost one heart while exploration continued. [Edge encounters](proof/imported-hybrids/msedge.json) · [Chrome encounters](proof/imported-hybrids/chrome.json) · [Trail footage](proof/imported-hybrids/hybrids-on-the-trail.mp4)

A test on the actual Delta trail caught a Distortus hind toe sinking about 11 cm, despite passing the smooth-slope test. Sampling the terrain under the pad and claws corrected it. On the same encounter, the planted toe and both supporting knuckles met the ground within 0.1 mm while the other hind foot swung forward. Tests covered six real terrain locations at eight headings apiece, plus walking, pivoting and stopping on a measured slope. [Original failure](proof/imported-hybrids/uneven-ground-before.json) · [Delta ground checks](proof/imported-hybrids/delta-ground-footprints.json)

With both supplied animals in view and ten active in the park, Standard averaged 60.1 fps over 190 frames at 1366 × 768 on the GTX 1660 Ti. The 95th-percentile interval was 16.8 ms. Geometry and texture counts stayed level across four patrol replacement cycles. The comparison uses the same player-height camera and staged starting positions for both model generations. [Before](proof/imported-hybrids/procedural-pair.jpg) · [After](proof/imported-hybrids/imported-pair.jpg) · [Rendering measurements](proof/imported-hybrids/imported-rendering.json)

**First expedition with a dinosaur for every letter.** The 0.4.0 release charmed all 30 on foot, returned with three hearts and 2,850 points, and passed 34 checkpoints over 2,315.1 m. Its photos, all 15 file hashes and separate browser measurements are archived. [0.4.0 photographs](build%20docs/ENCOUNTERS-0.4.0.md) · [Run](proof/expansion/0.4.0/expedition.json) · [Browsers](proof/expansion/0.4.0/portable.json)

The updated terrain has 37,214 connected square metres on the one-metre grid, up from 14,416. All 50 habitat homes and all 1,915 trail samples were reachable. The 720.1 m camp–pass–forest–delta–camp walk used the normal mouse controls, including 386.3 m of Shift running. It returned with three hearts. A separate natural hunt followed Yutyrannus chasing Ornithomimus through Sunbreak Clearing. [Area and trail sampling](proof/expansion/terrain-area.json) · [Forest circuit](proof/expansion/terrain-walk-forest.json) · [Hunt photograph](proof/expansion/terrain-forest-pursuit.png)

On fresh dinosaur questions the native field was empty, had no placeholder and held keyboard focus. V appeared without a click and the score stayed at zero until Enter or OK. A missed pulse and a hands-off bite left the question closed and the notebook untouched. The 26-cell A–Z relay, health, reward streaks and reset passed separately. Native tab switches preserved a question and cleared held movement. [Before V](proof/expansion/regression/first-raptor-blank.png) · [V before submitting](proof/expansion/regression/first-raptor-typed.png) · [Submission checks](proof/expansion/regression/blank.json) · [Contact and misses](proof/expansion/regression/controls.json) · [Rules](proof/expansion/regression/rules.json) · [Native tabs](proof/expansion/regression/native-tabs.json)

The 22 new models passed 374 species-and-state checks. During slope movement at least one supporting foot moved less than 3 mm between frames in 3,653 of 3,718 frames. In a prepared crossing, Zuul covered about 65% of Distortus’s lower silhouette from the old question camera and 4% from the revised one. Returning from the question restored the original position and heading. [Rig checks](proof/expansion/art/model-checks.json) · [Crossing comparison](proof/expansion/art/portrait-crossing.json) · [Revised view](proof/expansion/art/portrait-crossing-current.jpg) · [Film likeness review](build%20docs/ART-REVIEW.md)

Developers can repeat the ordinary expedition with `node tools/expansion-check.cjs trail`. The `portable` and `performance` modes check isolated browser copies and measured viewpoints. The expedition harness uses read-only positions and walkability to navigate by mouse. The focused portrait and numerical terrain checks use prepared views or sampled geometry. [Expedition checks](tools/expansion-check.cjs) · [Mouse navigation](tools/expansion-navigation.cjs)

The 0.4.0 walk exposed a palm across Indominus’s face in Fern Valley. From the same spot, the revised ray detects the trunk at 17.91 m. All 1,600 comparisons of ordinary ground, walking and sight agreed. The camera now checks the full snout and can cut to a clear view after the shot. A controlled case with every view obstructed confirmed that only the struck animal was drawn over cover, only while its question or result was shown, and Dad returned to his original pose. [Matched terrain rays](proof/expansion/terrain-portrait-range.json) · [Site photograph](proof/expansion/terrain-portrait-range-site.jpg) · [Fallback portrait check](proof/expansion/regression/portraits.json)

**Trail encounters and controls, December 3.** Seven repeatable wildlife cases passed, up from one on the earlier wildlife code. On a six-metre shared path, a Triceratops and an Ankylosaurus passed with 2.10 m between their body centres at the closest point. Previously they passed through one another. The fixture also checks sight around cover, herd alarms, replacement animals and two predators approaching Dad. In the running offline game, Edge and Chrome both showed a T. rex striking and feeding on a Triceratops. With Dad holding fire, a separate bite cost one heart and exploration continued. [Controlled cases](proof/original-eight/coordination.json) · [Live Edge hunt](proof/flow/original-eight/encounters.json) · [Live Chrome hunt](proof/flow/original-eight/encounters-chrome.json)

Cold portable copies opened directly in Edge and Chrome. The first raptor field was blank and focused. Typing V left the question open, and Enter and mouse OK each earned one reward. Both browsers passed twelve checks for hint and result focus, pause, relay retries and sighting changes. The two tracker cases staged an animal falling or its slot being reused. The scoring check covered all eight original animals, all 26 relay letters, healing, defeat and replay. From the same firing position, the question camera now shows the T. rex’s head and torso clear of a foreground leaf. [Blank prompt](proof/flow/expansion/msedge-blank-raptor.jpg) · [Portable launches](proof/flow/expansion/portable.json) · [Edge input](proof/flow/verified.json) · [Chrome input](proof/flow/verified-chrome.json) · [Scoring](proof/flow/rules.json) · [T. rex before](proof/flow/portrait-before.jpg) · [After](proof/flow/portrait-after.jpg)

**Original-eight update, December 3.** All eight rigs walked, pivoted and stopped on a 13.6% grade at player height. Across species the median distance from the lowest foot to the ground during movement dropped from 2.25–37.39 cm to 0.03–0.37 cm. Every sampled sole settled within 4.4 mm after the stop. The matched camera and scripted route isolate the rig change. [Before](proof/original-eight/before.json) · [After](proof/original-eight/after.json) · [Watch raptor and rex](proof/original-eight/footwork-comparison.mp4)

In the delivered local game, both Edge and Chrome observed a T. rex strike a Stegosaurus and feed. A separate no-click encounter progressed through stalk, chase, warning and strike, cost one heart and preserved the player's heading and recovery. A missed pulse left exploration active. Right-clicking the first raptor opened a fresh focused box, and V waited for Enter or OK. Both submissions passed in each browser with zero remote requests. Edge also passed the measured 50 m sprint, steering and release checks. [Edge encounters](proof/original-eight/encounters.json) · [Chrome encounters](proof/original-eight/encounters-chrome.json) · [Travel controls](proof/expansion/regression/pace.json)

**First-playable baseline.** The following checks describe the original release before the encounter and roster revisions.

| Check | Actual outcome |
| --- | --- |
| Offline delivery | Installed Windows Edge 158.0.4370.45 opened the delivered file and a fresh directory containing only the 13 portable files. Browser networking was disabled. The complete arrival, walking, charm, pause, skip and replay worked with no attempted remote request, missing asset, sibling read or uncaught error. [Offline journey](proof/journey.json) · [File list](tools/playable-files.cjs) |
| Second browser | Installed Google Chrome 158.0.8127.89 opened a fresh offline copy, landed, presented a focused blank dinosaur field, accepted V, waited for OK, awarded 100 points and returned to exploration. [Chrome check](proof/chrome.json) |
| Blank dinosaur prompt | The first raptor opened with an empty value, no placeholder and keyboard focus. Pressing V displayed V and kept the question open at zero points. Enter and mouse OK each produced one 100-point result in separate runs. Twenty fresh dinosaur panels passed the empty-and-focused check. An untouched question stayed blank for 30.5 seconds. [Two submissions](proof/blank.json) · [Rules](proof/rules.json) · [Freeze check](proof/freeze.json) |
| Ordinary controls | A seeded 344.4 m walk visited all four areas and returned to the physical pad. The runner used mouse and keyboard input throughout, plus read-only observations after seed selection. It completed a relay, retried a herbivore, met approaching predators, lost three hearts and restarted with best score 460. [Walking record](proof/trail.json) |
| Aiming, defense and collision | Moving the mouse turned the view at rest, holding left walked, releasing stopped, and hovering over the toolbar neutralized steering. The camera framed a Carnotaurus approaching from behind before its question opened. The gate post stopped a held walk. The lodge blocked a right-click at an in-range Triceratops. [Controls](proof/controls.json) · [Obstacles](proof/obstacles.json) |
| Scoring | All eight species paid their correct points and all 26 relay cells were completed. Hints, repeat keys, rapid OK/Enter, charmed individuals, repeated cells, three successive bites, capped healing, medical cases at full health, reset and retained best score passed. The five-charm bonus both restored a missing heart and paid 50 points at full health in separate runs. [Rules](proof/rules.json) |
| Population and replay | A one-metre reachability grid from camp covered 14,416 cells, all four places, every habitat home and the sampled medical sites. Seven seeded resets kept the same geometry count. Six accelerated simulation minutes kept six to ten live animals, produced new identities and included feeding. [Population](proof/population.json) |
| Startup fallbacks | Denied audio and browser storage still allowed a scored charm and a retained session best. A deliberately unavailable WebGL context displayed the explanation and Retry reloaded the local entry. [Fallbacks](proof/fallback.json) |
| Focus and pause | A fresh answer remained empty and the simulation snapshot stayed identical after 30.5 seconds. Pause preserved a partly entered answer for another 30.5 seconds. Separate native Edge tab switches during a question and during exploration each held for 30.5 seconds, reported a genuinely hidden document, and required an explicit Resume with no time jump. [Freeze](proof/freeze.json) · [Native tab switches](proof/native-tabs.json) |
| Performance | Edge on Windows 10, GeForce GTX 1660 Ti, 1366 × 768 viewport. The measured cold open reached title in 2.97 s. In Fern Valley, 181 frames averaged 60.1 fps at Standard, with a 16.9 ms 95th-percentile frame interval and ten active animals. Low also averaged 60.1 fps, with a smaller 928 × 522 drawing buffer and shadows disabled. [Frame measurements](proof/performance.json) |
| Appearance and motion | Reviewed all eight animals from the side, at three quarters and from a player-height camera. The inspector placed the camera for the habitat gallery. The silent 1280 × 720 recording shows a normal helicopter arrival, landing, walking, physical-key hint, V, deliberate submission and charm. [Side](proof/species-side.png) · [Three quarters](proof/species-quarter.png) · [In the park](proof/species-player.png) · [Recording](proof/expedition.mp4) |

Actual gameplay captures include the [arrival](proof/arrival.png), [camp](proof/camp.png), [visitor lodge](proof/plaza.png), [close predator](proof/predator.png), [herbivore](proof/herbivore.png), [successful charm](proof/charm.png), [valley and waterfall](proof/valley.png), and [marsh](proof/marsh.png).

For development, the browser checks use an existing Node and Playwright installation. Set `PLAYWRIGHT_MODULE` to its module path if it is outside Node’s normal module search. From the build directory, `node tools/check.cjs blank` checks both first answers, `node tools/check.cjs journey` checks a cold portable copy, and `node tools/rules-check.cjs` and `node tools/trail-check.cjs` cover the rules and walking circuit. `node tools/native-tabs.cjs` drives native Edge tabs in a hidden browser. These tools write evidence under `proof/`. [Browser checks](tools/check.cjs)
