---
id: alpha-dino-island-handbook-code
version: "0.1.0"
title: Code
type: standard
summary: How the game's code is written, so it keeps running offline from a double-click and stays easy to find and change.
created: 2026-12-08 6:39 PM EST
updated: 2026-12-08 6:39 PM EST
tags: [handbook, code, javascript, offline, dependencies]
related: [alpha-dino-island-handbook-done, alpha-dino-island-game-standards]
---

# Code

The game's code meets these conditions. Each comes from how the game must work for a family: opened by double-clicking `index.html`, offline, with nothing to install.

- **It runs from a double-click.** The game is plain HTML, JavaScript and CSS, loaded by `index.html` as classic scripts. There is no build step: edit a file, reload the page, and see the change.
- **It needs nothing outside the folder.** No internet connection, server, account, installation or package manager. Code written by others is kept as a local file in `game/engine/dependencies/`, beside its licence.
- **It lives with the thing it serves.** Each piece of code sits in the folder for the thing it describes, as the folder standards say. A file that does the work of two folders is split between them.
- **Numbers live with what they describe.** A number that tunes something (a speed, a herd size, how much life a meadow holds) sits with that thing, named after what it means, not written into the logic in several places.
- **The engine never decides how the game plays.** Code in `game/engine/` affects only speed, memory, drawing, sound, controls and saving.
- **Files are named after what they do,** in lowercase words joined by hyphens, for example `chunk-generator.js`.
- **The game is the same for the same seed.** Anything placed in the world comes from the world's seed, so a world can be rebuilt and compared.

Development tools in `agents-workshop/tools/` are not part of the game and may use Node.js and Playwright; the game itself never depends on them.
