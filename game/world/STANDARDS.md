---
id: alpha-dino-island-world-standards
version: "0.4.0"
title: World standards
type: standard
summary: The standard for everything that physically exists in the game, and how the world builds itself from the seed.
created: 2026-12-06 7:56 AM EST
updated: 2026-12-15 10:46 PM EST
tags: [standards, world, chunks, generation, terrain, biomes]
related: [alpha-dino-island-game-standards, alpha-dino-island-world-places-standards, alpha-dino-island-world-wildlife-standards]
---

# World standards

`game/world/` is everything that physically exists: `terrain/`, `places/`, `plants/`, `items/`, `wildlife/`, `vehicles/` and `player/`. The world builds itself in chunks, squares of land worked out on demand from the world's seed. `places/` and `wildlife/` have their own standards.

## How work is done here

The chunk generator lives in this folder. For each new chunk it asks, in order: terrain for the land's shape and biome, then places, plants, items and wildlife to fill in what that biome allows. Each of those carries its own generator and behaviour inside its folder.

- **Terrain** is the land, water and sky. It decides the biome at every spot (beach, meadow, forest, ridge, river, ocean), how much plant and animal life each biome supports, and what is solid, what can be walked on and what blocks the view. It does not decide which species live in a biome; each species says that itself.
- **Plants** are trees, bushes, grass and stones, one file or folder per kind. Each kind says which biomes it grows in, how thickly, and whether animals eat it or hide in it.
- **Items** are things lying in the world that the player can pick up, one file or folder per kind. Each says where it appears and how it looks; what picking it up does is gameplay.
- **Vehicles** have one folder each (`helicopter/`, `submarine/`) with the model, controls, landing or docking, and where it is parked. Where a vehicle may land or dock is decided by places and terrain. Water play is set aside for now.
- **The player** is the player's body: walking, running, looking, the gauntlet they carry and fire, and what physically happens when they are bitten. Hearts and score are gameplay; the view and the controls are the engine.

Neighbouring chunks join without seams because the land comes from one continuous formula. Which chunks are kept in memory and drawn is the engine's job, not the world's.

## Good enough

- Starting a new world twice with the same seed gives the same terrain, places, plants, items and animals, in the same spots.
- Walking across the edge between two chunks shows no gap, step or seam in the ground.
- Each kind of thing in the world has its generator, behaviour, numbers and models in its own folder and in no other folder.

## How we check

- When generation could change, [compare the affected features](../../handbook/verification.md#same-seed-same-world) in two worlds with the same seed.
- With the debug view showing chunk edges, walk across several edges and look for seams.
- Search the game's code for a thing's name. Every place it is defined is inside that thing's folder.
