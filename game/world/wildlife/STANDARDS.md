---
id: alpha-dino-island-world-wildlife-standards
version: "0.3.0"
title: Wildlife standards
type: standard
summary: The standard for how animals live together, and the standard every species folder meets.
created: 2026-12-06 7:56 AM EST
updated: 2026-12-08 5:39 PM EST
tags: [standards, wildlife, species, habits, herds]
related: [alpha-dino-island-world-standards]
---

# Wildlife standards

`game/world/wildlife/` is how animals live together: groups and herds, where groups settle, how they move across their biome, and the habits many species share (grazing, fleeing, defending, hunting, noticing the player). `species/` inside it holds one folder per animal.

## How work is done here

Placing animal groups in each new chunk happens here, up to what the chunk's biome supports. Shared habits live here, and species use them by name. Anything true of only one animal lives in that animal's folder.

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
- Each species' question card shows its name and how to say it.
- Changing how many animals are drawn does not change which animals exist or where they are.

## How we check

- Compare each species folder with `_template/SPECIES.md`, item by item.
- In a new world, visit each biome and note which species appear there and in what group sizes; compare with their folders.
- Open a letter question for each species met; the card shows its name and pronunciation.
- Change the drawing setting, start the same seed again, and confirm the same animals stand in the same places.
