---
id: alpha-dino-island-engine-standards
version: "0.5.0"
title: Engine standards
type: standard
summary: The standard for the invisible machinery that makes the game run and never decides how it plays.
created: 2026-12-06 7:56 AM EST
updated: 2026-12-15 10:46 PM EST
tags: [standards, engine, rendering, saving, dependencies]
related: [alpha-dino-island-game-standards]
---

# Engine standards

`game/engine/` is the invisible machinery: `core/`, `rendering/`, `camera/`, `input/`, `audio/`, `saving/`, `debug/` and `dependencies/`. It makes the game run and never decides how the game plays; anything that changes what the player experiences belongs in `world/` or `gameplay/`.

## How work is done here

- **Core** starts the game, runs everything many times a second, turns the seed into the world's random numbers, and keeps the list of files the game loads.
- **Rendering** draws the world: which chunks are kept and drawn in detail, haze, and near and far versions of models. How many animals it draws is a limit for speed only; how many exist is decided by the world.
- **Camera** places the view in every mode: walking, cockpits, the arrival flight, and framing an animal for a question.
- **Input** reads the mouse and keyboard in every mode, including typing one letter, and passes them on.
- **Audio** plays the sounds each thing asks for.
- **Saving** writes, opens, checks, moves and deletes saved worlds. Each thing says what it needs remembered; saving stores it.
- **Debug** is a view inside the game, normally off, that shows the machinery at work: chunks, groups, calm zones, what is drawn.
- **Dependencies** holds code written by others, unchanged, each library beside its licence file and named after the library and its version: today, Three.js (`three-r187.classic.js` with `THREE-LICENSE.txt`).

Code is named after what it does.

## Good enough

- Changing any speed, quality or memory setting leaves the same animals in the same places for the same seed, and the rules of play unchanged.
- Every number that changes how the game plays is in `world/` or `gameplay/`, not in `engine/`.
- Every library in `dependencies/` has its licence file beside it, and both are named after the library and its version.
- A saved world reopens with the player, animals, vehicles and progress exactly as they were saved.

## How we check

- For changes to quality controls, vary the setting, start the same seed again, and compare which animals stand where.
- Read changed values in `engine/` and confirm they affect only speed, memory, drawing, sound or controls.
- For changed libraries, look in `dependencies/`: each library has its licence beside it.
- For persistence changes, save a world, close the game, reopen the world, and compare it with how it was left.
