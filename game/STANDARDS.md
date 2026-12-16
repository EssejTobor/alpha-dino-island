---
id: alpha-dino-island-game-standards
version: "0.6.1"
title: Game standards
type: standard
summary: The standard for everything that ships. How work in game/ is done, what good enough looks like, and how we check it.
created: 2026-12-06 7:56 AM EST
updated: 2026-12-15 11:30 PM EST
tags: [standards, game, gameplay, ui, saved-worlds]
related: [alpha-dino-island-world-standards, alpha-dino-island-engine-standards]
---

# Game standards

`game/` holds the playable game and the guidance for its contributors. A family opens the root `index.html` offline with nothing to install. It has five parts: `world/` (everything that physically exists), `gameplay/` (the rules of play), `ui/` (what is drawn flat on top of the screen), `engine/` (the invisible machinery) and `saved-worlds/` (worlds the family keeps). `world/` and `engine/` have their own standards; this one covers the rest.

## How work is done here

### What the family plays

Every world starts on an ocean beach. A grown-up steers and can say the dinosaur’s name aloud. The child types its first letter. At a relay the child matches the letter on screen. The island, its wildlife and the travel speeds let the family explore together. The whole outing runs from a copied folder by opening the local HTML file, without a server or build step.

A deliberate gauntlet hit on a predator or a fallen herbivore opens the question. Walking near an animal, getting hit or missing a shot keeps the player in the field. A question pauses the world and returning restores the firing view. A correct predator answer charms it and a correct rescue revives the same individual. The question shows the full name and pronunciation immediately. Submitting a letter returns control without a second confirmation. A wrong predator answer costs one heart immediately. A missed rescue leaves the same animal available for another attempt. A streak of five correct letters brings a brief hug from a human-sized Godzilla. The [species folder](world/wildlife/species/godzilla/SPECIES.md) owns the visitor.

### Where changes belong

Each thing's code, numbers and models live in the folder for that thing, as the README's tree describes. A number that tunes something lives with the thing it describes. Nothing produced while working (tests, screenshots, notes) is kept in `game/`; it goes to `agents-workshop/`.

Where meaning and appearance meet, they are kept apart. `gameplay/` decides what something means: what a letter question asks and whether an answer is right (`letters/`), how hearts are lost and regained (`health/`), and how the streak, score, rewards and notebook grow (`progress/`). `ui/` decides how that looks and reads on screen: cards, hearts and score, compass, map, menus, notebook pages, title screen, lettering and colours, one file per screen or card plus shared styles. A physical thing stays in `world/` even when gameplay gives it meaning: the medical supply lies in `world/items/`, the heart it restores is `gameplay/health/`; Godzilla's model and hug are in his species folder, his visit as a reward is `gameplay/progress/`.

A family can keep its exported JSON worlds in `saved-worlds/` or choose another folder. [Saving](engine/saving/world-files.js) handles browser checkpoints and portable files. Every saved world, including any used to test an older version, stays on the machine that owns it. The [0.12.0 plan](../plans/now.md#delete-saved-worlds-inside-the-game) covers deleting worlds from the menu.

## Good enough

- Preserve offline double-click play in Chrome and Edge without installation. [Verification](../handbook/verification.md) governs when to test each browser.
- A copy of the whole folder on another computer opens the same saved world, with everything as it was.
- Every runtime file has a use. Standards, species definitions for contributors, templates, licences and local saves have separate purposes.
- Each part of the game is in the folder the README's tree names for it, and in no other folder.

## How we check

Choose from this and the folder standards according to [what could fail](../handbook/verification.md).

- For startup, double-click `index.html` offline in Chrome and start a new world.
- For cross-computer portability, copy the folder to another computer, open a saved world there, and compare it with the same world on the first computer.
- For delivery, compare the [portable list](../agents-workshop/tools/game-files.cjs) with the entry page, scripts, on-demand art and required credits. Trace apparently unused files through the [project map](../README.md#how-the-repository-is-organized) and tools. A `SPECIES.md` or template can be required even when absent from the playable copy. Resolve purpose and [removal authority](../AGENTS.md#decision-needed-flag) before any deletion.
