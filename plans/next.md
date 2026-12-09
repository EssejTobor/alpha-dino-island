---
id: alpha-dino-island-plans-next
version: "0.2.0"
title: Next
type: plan
summary: The changes to the game that come after the version being built now, in the order they will be done, each with what, why and done when.
created: 2026-12-08 9:20 PM EST
updated: 2026-12-08 11:23 PM EST
tags: [plan, next, models, quetzalcoatlus]
related: [alpha-dino-island-plans-standards, alpha-dino-island-plans-now, alpha-dino-island-plans-questions]
---

# Next

These are the agreed changes after [version 0.12.0](now.md), in order. The user supplies the models and decides the flying reptile’s movement and habitat.

## A real model for every dinosaur

- **What:** every species uses a real model instead of one drawn by the game's code from shapes. The user finds and downloads each model; the original stays outside the repository; the tools in `agents-workshop/tools/` turn it into a game-ready copy in the species folder in `game/world/wildlife/species/`, and its credit goes in `CREDITS.md`. This item can only go as far as the models the user has supplied. `agents-workshop/notes/MODEL-ACQUISITION.md` lists model sources and gaps.
- **Why:** most animals are drawn by the game's own code from shapes, and some are hard to recognize; 25 use models made by artists.
- **Done when:** every species folder holds a game-ready model and skins, no species is drawn from code shapes, and every model has its credit in `CREDITS.md`.

## Add Quetzalcoatlus

- **What:** Quetzalcoatlus joins the island, in a new species folder `game/world/wildlife/species/quetzalcoatlus/` copied from `_template/`. The game has no flying reptile, so there is no model yet; the user finds one.
- **Why:** the user asked for it.
- **Blocked by a question:** how it moves (flying, walking on the ground, or both) and where it lives are agreed with the user first. Flying would be a new habit no animal in the game has. See [questions.md](questions.md).
- **Done when:** Quetzalcoatlus appears in the biomes its folder lists, its question card shows its name, how to say it and the letter Q, and its credit is in `CREDITS.md`.
