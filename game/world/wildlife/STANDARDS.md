---
id: alpha-dino-island-world-wildlife-standards
version: "0.4.1"
title: Wildlife standards
type: standard
summary: The standard for how animals live together, and the standard every species folder meets.
created: 2026-12-06 7:56 AM EST
updated: 2026-12-15 11:30 PM EST
tags: [standards, wildlife, species, habits, herds]
related: [alpha-dino-island-world-standards]
---

# Wildlife standards

`game/world/wildlife/` is how animals live together: groups and herds, where groups settle, how they move across their biome, and the habits many species share (grazing, fleeing, defending, hunting, noticing the player). `species/` inside it holds one folder per animal.

## How work is done here

The design below describes what wildlife should support. In 0.11.0, [placement](resident-placement.js) uses individual slots and habitat preferences. Species-specific groups and [spacing changes](../../../plans/now.md#animals-no-longer-crowd-the-player) remain planned. The [question card](../../ui/question-card.js) shows the full name and pronunciation when it opens. Include each real animal’s field guide in the entry page. Fictional residents supply a pronunciation in their species definition.

Wildlife owns placement up to what each biome supports. Shared habits live here, and species use them by name. Anything true of only one animal lives in that animal's folder.

Every species folder is named after the animal, for example `triceratops/`, `tyrannosaurus-rex/`, `godzilla/`, and holds:
- its name as shown to the player, how to say it, and its first letter;
- its size, length, height and speed;
- the biomes it lives in, how often the player comes across it, and its group size;
- the shared habits it uses and anything only it does, such as Godzilla's hug;
- what the player can do with it: heal it, calm it, or just watch;
- its game-ready model and skins.

`species/_template/` holds `SPECIES.md`, the blank to copy when adding a new animal. Downloaded original models stay outside the repository; only game-ready copies live here, and the credit for each original is in `CREDITS.md` at the root. How many animals are drawn at once is the engine's choice for speed and never decides how many exist.

## Good enough

- Every species folder has each item listed in `_template/SPECIES.md` filled in.
- Nothing about a species is kept outside its folder, except the shared habits it names and its model's credit in `CREDITS.md`.
- Each species appears only in the biomes its folder lists, in groups of the size its folder states.
- Each available animal question shows the name and how to say it. The [game rules](../../STANDARDS.md#what-the-family-plays) determine when a question is available.
- Changing how many animals are drawn does not change which animals exist or where they are.

## How we check

- Compare the affected species folder with `_template/SPECIES.md`, item by item.
- Visit affected biomes and compare species and group sizes with their folders. Distinguish a preferred habitat from a hard restriction. Record unmet design conditions separately from unexpected changes to the tested version.
- For each affected eligible encounter, check the card against the species definition and report any gap. Try an observation-only animal such as [Plesiosaurus](species/plesiosaurus/SPECIES.md) and verify that watching it opens no question. [Identification of healthy animals](../../../plans/questions.md#letters-for-healthy-animals) remains undecided.
- When changing how wildlife detail is selected, vary the drawing setting, start the same seed again, and confirm the same animals stand in the same places.
