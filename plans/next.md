---
id: alpha-dino-island-plans-next
version: "0.14.0"
title: Alpha Dino Island development roadmap
type: plan
summary: Six stages for a quiet arrival, varied wildlife and lasting worlds, followed by the longer-term game roadmap.
created: 2026-12-08 9:20 PM EST
updated: 2026-12-16 1:56 AM EST
tags: [plan, next, roadmap, editor, wildlife, models, letters, quetzalcoatlus]
related: [alpha-dino-island-plans-standards, alpha-dino-island-plans-now, alpha-dino-island-plans-questions]
---

# Development roadmap

**Goal.** A child spots a dinosaur, works out its first letter with a grown-up and wants to see what is around the next bend. They can return to the same island tomorrow. The game still opens offline by double-clicking `index.html`.

**Where we are.** [0.11.0](../CHANGELOG.md#0110--2026-12-08) is the last accepted build. Part A supplied the [editor](now.md#world-generation-editor-first). The user authorized all six stages of Part B. [Now](now.md#first-milestone--tune-a-world-and-play-it) tracks progress and evidence.

**December 16 direction.** Jesse wants to [choose a path from one land dinosaur to the next](now.md#more-dinosaurs-and-more-letters-on-the-same-walk). A flying animal overhead can add to the scene. It gives the child no destination on foot. Optional identification stays deferred.

## December 16 playtest requests

The [crosshair and helicopter return](now.md#crosshair-and-helicopter-return) are ready for family review. [Jumping, dinosaur contact and the injury label](now.md#jumping-and-dinosaur-contact) are also ready to try.

### Return to the helicopter and jump

- **H** — Implemented. Return beside the parked helicopter on foot and choose whether to board.
- **Space** — Implemented. Run up to a low rock, press Space and keep moving to clear it.
- **Dinosaur contact** — Implemented for land residents. Going straight into an animal stops you. Approaching at an angle lets you slide past. Jumping keeps the same boundary.

### Recognize dinosaurs by looking at them

Jesse found that healthy herbivores were easy to overlook. When the family cannot click on one, the child has no obvious way to learn its name or tell whether it is harmless.

The [working build](now.md#crosshair-and-helicopter-return) now labels the animal under the crosshair on foot and in flight. Healthy herbivores show as harmless. Carnivores have red labels with a separate indication of danger.

**Injured herbivores.** The amber **Injured · Needs help** label stays through a missed rescue and clears after healing. The second cue remains open. A child should recognize distress and recovery from the [animal’s posture and movement](now.md#recognizable-movement-and-recovery) without reading.

Seeing a name is separate from the proposed [letter question for healthy animals](#keep-letters-easy-to-discover).

## Part B — The family outing

Keep the existing island. Change how wildlife populates it. Most patches of land should stay empty. Judge crowding by counting distinct dinosaurs a player can see in one full turn. Repeat after walking 1 m and 10 m and outside the Visitor Center. A change in how much terrain the browser loads should leave the wildlife population intact.

1. **Separate generation from individual animals.** Preserve the original scene while separating the rules that place animals from the records that remember them.
2. **Give animals room.** Keep every new resident at least 31 m from arrival. Let the seed choose the species and condition. Try for a clear sighting beyond the gate and others the family can discover by turning or walking into the meadow. Keep the camp safe.
3. **Vary encounters.** Keep swimmers in water and land animals on suitable ground. Give every letter a chance across the island. The land biome should have no effect on which species appears. Vary the encounters among grazing, travelling and resting herbivores, roaming predators and injured grazers. A predator can move while camp remains safe.
4. **Keep animals consistent.** Crossing a boundary, changing graphics settings or returning to a clearing should preserve each animal’s identity and condition. A cleared encounter should stay clear long enough to move on.
5. **Remember the outing.** Reopen a world with the same rescued animal. Start a separate world from the same seed. Confirm deletion affects only the selected browser world and leaves exported copies intact.
6. **Balance the walk.** Aim for one to three land dinosaurs in view over a full turn. When the family approaches one, look for another they could head towards. Check the meadow and riverbank as well as the trails. Track threats and letter opportunities separately. The family judges the pace.

## After the outing

The release work below remains planned. The order of later milestones is a recommendation.

| Order | What changes | How we know we can move on |
| --- | --- | --- |
| Finish [0.12.0](now.md) | Show names and pronunciation immediately and use inclusive wording. | The family can play without a hint step and accepts the checked release. |
| 2 · [Animals in motion](#improve-movement-across-the-roster) | Extend convincing movement and readable poses across the existing roster. | The child can distinguish a grazer, a threat and an animal needing help without a label. |
| 3 · [Exploration](#give-each-environment-a-different-pace) | Expand the editor and the variety of terrain, cover and distant sightings. | A herd spotted from the air is still there after landing. Forest and meadow walks feel different. |
| 4 · [Letter play](#keep-letters-easy-to-discover) | Check how often children get to answer and which letters they can find. | Every initial has a playable example. Address long gaps found on family walks. |
| 5 · [Artwork](#a-real-model-for-every-dinosaur) and [Quetzalcoatlus](#add-quetzalcoatlus) | Replace stand-ins as models arrive and preserve the coastal flight. | Each new model passes the movement review and can be found in a repeatable world. |
| Later · [Variety](#extend-the-roster-when-the-existing-animals-play-well) and [simulation](#explore-a-deeper-simulation-later) | Consider more species, coordinated herds and territorial hunters. | Adopt only the additions that make repeat outings more fun. |

**How to use this plan.** The current milestone and release checks live in [now.md](now.md). The sections below describe later work in recommended order. The model replacement goal and Quetzalcoatlus are agreed. About 100 residents including swimmers is a planning target after quality improves. Deeper simulation remains an option. [Paused work](on-hold.md) stays paused. Revisit the order after each family playtest.

**What carries forward.** The editor, tests and game share the same seed, generation rules and starting residents. The save keeps what happened to those individuals. Terrain defines suitable ground, wildlife owns placement and behaviour, and the engine controls how much detail is drawn. Later work can add group decisions or distant movement without changing who lives on the island. Every stage rechecks the opening walk, offline launch, frame times, saved progress and letter opportunities.

## Improve movement across the roster

- **What:** Extend the opening animals’ movement and pose checks to each body type in `game/world/wildlife/`. Keep shared locomotion and reactions separate from species size, gait, preferred ground and model detail. Let a small group move together with individual variation and give hunters a readable warning and a limited pursuit.
- **Why:** Children should recognize what an animal is doing without reading instructions. A large animal needs room to turn even when its detailed model is out of view.
- **Done when:** In a repeatable viewing scene compare standing, walking on slopes, turning, fleeing, warning, stunning, injury and recovery where applicable. Check silhouette, texture, foot contact, body spacing and continuity as detail changes. Review representative animals with the user before rolling changes across each body type. The [proposed review sequence](../agents-workshop/notes/dinosaur-studio.md#recommended-sessions) starts with existing regressions, then one rescue.

## Give each environment a different pace

- **What:** Extend the same editor to vary the scale of biomes, vegetation and viewing distances. In `game/world/terrain/` and `game/world/plants/`, use connected areas of elevation, water and cover to shape broad clearings, forest edges and ridges. Preserve the familiar starting route. In `game/engine/rendering/`, draw distant terrain and simplified wildlife from the same world records.
- **Why:** A family should be able to see a herd across open land and hear a forest animal before seeing it. Many current biomes are narrow relative to the proposed spacing. December 15 sampling across 30 seeds gave median straight stretches of 54 m in meadow and 70 m in forest. Those are sampled crossings, not whole biome sizes.
- **Done when:** The editor compares visibility and time between encounters separately by biome. Walk and fly across boundaries without seams, duplicate herds or a change of identity on landing. Compare frame times, memory and pauses on repeated crossings at Low and Standard quality against the first milestone. Preserve a reproducible reference for each generation version.

## Keep letters easy to discover

- **What:** Check encounter variety, notebook discovery and all 26 initials in `game/gameplay/` and `game/ui/`. Keep the current letter rules while checking discovery.
- **Why:** The current roster covers the alphabet on land. A visible healthy grazer currently offers no letter question. Counting sightings alone can hide long gaps between chances to play.
- **Deferred.** If optional Identify returns, consider whether a first correct identification counts toward the streak and how saves prevent repeated credit. [Earlier proposal](../agents-workshop/notes/wildlife-simulation.md#proposed-family-interaction)
- **Done when:** Record a reachable encounter for each initial, compare time between playable questions on ordinary routes and check that pronunciation, streaks, rewards and the notebook reflect the agreed interactions.

## A real model for every dinosaur

- **What:** Protect the strongest supplied artwork and movement. Improve existing models or develop original art where it can meet the same standard. Compare [appearance and movement independently](../agents-workshop/notes/dinosaur-studio.md#how-to-judge-a-single-animal) on the same game animal before replacing any close model. Use the [acquisition guide](../agents-workshop/notes/MODEL-ACQUISITION.md). Keep originals outside the repository. Use `agents-workshop/tools/` to prepare each copy for its species folder in `game/world/wildlife/species/` and record its credit in [CREDITS.md](../CREDITS.md).
- **Why:** Some stand-ins are hard to recognize. The accepted build uses 25 supplied models. Review artwork as it arrives so a missing model does not delay unrelated playtests.
- **Done when:** Every species has a credited game-ready model and skins. Check the same animal at distance, close up and on its question card for a consistent silhouette and pose.

## Add Quetzalcoatlus

The [animal development work](animal-development.md) added coastal flight and Studio viewing. Keep the flight separate from land and water placement. Family acceptance remains open.

## Extend the roster when the existing animals play well

- **What:** Use roughly 100 residents including swimmers as a planning target after improving the existing roster. Review each candidate for distinctive appearance, movement, habitat, teaching value and availability of usable artwork in `game/world/wildlife/species/`.
- **Why:** Variety matters more than hitting a particular count. The [150-species expansion](on-hold.md#the-150-species-push) remains paused.
- **Done when:** Each accepted addition is recognizable, credited and findable in a repeatable world. Recheck encounter spacing and alphabet coverage after each batch.

## Explore a deeper simulation later

- **What:** Future option for `game/world/wildlife/`. Use persistent membership and home ranges for shared grazing, travelling, protecting an injured member and regrouping. Try territory, hunger and hunting decisions separately. Consider migration and population changes only after simpler behaviours work.
- **Why:** These behaviours could sustain longer exploration. Children can enjoy the game sooner with expressive movement and simple predictable encounters.
- **Done when:** Compare each behaviour on the same routes with it enabled and disabled. Keep it only if it adds recognizable activity while preserving family pacing, safe places and resident continuity after saving. If this work resumes, consider whether fallen animals always remain rescuable or can die permanently.
