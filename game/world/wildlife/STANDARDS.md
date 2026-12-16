---
id: alpha-dino-island-world-wildlife-standards
version: "0.6.0"
title: Wildlife standards
type: standard
summary: The standard for how animals live together, and the standard every species folder meets.
created: 2026-12-06 7:56 AM EST
updated: 2026-12-16 1:52 AM EST
tags: [standards, wildlife, species, habits, herds]
related: [alpha-dino-island-world-standards]
---

# Wildlife standards

`game/world/wildlife/` is how animals live together: groups and herds, where groups settle, how they move across their biome, and the habits many species share (grazing, fleeing, defending, hunting, noticing the player). `species/` inside it holds one folder per animal.

## How work is done here

New worlds use wildlife generator 5. The family wants to choose a path from one land dinosaur to the next. Aim for one to three visible on a full turn, with room to approach. Exclude the coastal flight and swimmers from this count.

- [Locations](population-sites.js) use the seed, paths, ground and neighbouring proposals. The family layout tries a site beside the path beyond the gate and two more at different distances across the meadow. All must start at least 31 m from arrival. At the family setting, at most one of those three can be a predator.
- In open country, keep neighbours close enough along a run that the child can often spot another when they reach the first. Leave more space between runs. For example, the default proposes sites about 61 m apart along a run. Footing, separation and cover can leave gaps. Turning or changing detail never adds or removes residents.
- [Encounters](encounter-catalogue.js) choose danger and condition first. Within each 288 m × 432 m area, prefer an unused compatible initial before drawing a species. Predator-only initials get extra weight on existing predator draws. A first letter cannot turn a grazer into a threat. A repeat across areas is possible.
- [Placement](resident-placement.js) checks body clearance, slope and dry ground. Land habitat tags and art priorities do not affect selection. [Swimmers](swimming.js) need water with room for their swimming loop. Neither land nor water guarantees a species at a landmark.
- The [resident book](resident-book.js) remembers individuals and empty areas. Continue keeps the saved generator, including [version 3](population-v3.js) and the version 4 spacing in [Locations](population-sites.js), even on first visits to unexplored areas. New from seed creates a separate outing with the latest rules.

The [question card](../../ui/question-card.js) shows the full name and pronunciation when it opens. Include each real animal’s field guide in the entry page. Fictional residents supply a pronunciation in their species definition.

Wildlife owns spacing, selection and suitability. Shared habits live here, and species use them by name. Anything true of only one animal lives in that animal's folder.

Every species folder is named after the animal, for example `triceratops/`, `tyrannosaurus-rex/`, `godzilla/`, and holds:
- its name as shown to the player, how to say it, and its first letter;
- its size, length, height and speed;
- its movement environment, size requirements and any group behavior;
- the shared habits it uses and anything only it does, such as Godzilla's hug;
- what the player can do with it: heal it, calm it, or just watch;
- its game-ready model and skins.

`species/_template/` holds `SPECIES.md`, the blank to copy when adding a new animal. Downloaded original models stay outside the repository; only game-ready copies live here, and the credit for each original is in `CREDITS.md` at the root. How many animals are drawn at once is the engine's choice for speed and never decides how many exist.

## Good enough

- Every species folder has each item listed in `_template/SPECIES.md` filled in.
- Nothing about a species is kept outside its folder, except the shared habits it names and its model's credit in `CREDITS.md`.
- Land animals have suitable footing. Swimmers stay in compatible water. Flight has its own route.
- Each available animal question shows the name and how to say it. The [game rules](../../STANDARDS.md#what-the-family-plays) determine when a question is available.
- Changing how many animals are drawn does not change which animals exist or where they are.

## How we check

- Compare each species folder with `_template/SPECIES.md`, item by item.
- Walk from Beach Base to Sunbreak Meadow, turn towards the Visitor Center side, follow the bank and return to the trail. Check for a different land dinosaur in sight while close to the first. A nearby animal hidden behind a hill cannot guide the family.
- Compare the same seeds at arrival, on the inland and lake paths and away from trails. Measure new sightings ahead, repeated initials and empty stretches separately from crowding on a full turn. Check that reducing the roster cannot bring an excluded species back through a landmark.
- For each eligible encounter, check the card against the species definition and report any gap. Try an observation-only animal such as [Plesiosaurus](species/plesiosaurus/SPECIES.md) and verify that watching it opens no question. [Identification of healthy animals](../../../plans/next.md#keep-letters-easy-to-discover) is deferred.
- Change the drawing setting, start the same seed again, and confirm the same animals stand in the same places.
