---
id: alpha-dino-island-handbook-code
version: "0.5.0"
title: Code
type: standard
summary: "How to trace a gameplay change, preserve offline access and keep comparisons reproducible."
created: 2026-12-08 6:39 PM EST
updated: 2026-12-16 12:14 AM EST
tags: [handbook, code, javascript, offline, dependencies]
related: [alpha-dino-island-handbook-done, alpha-dino-island-game-standards]
---

# Code

Start with the player’s action and follow it to the part that makes the decision. Use the [game standard](../game/STANDARDS.md) and the nearest folder standard. Before editing a shared value, find what else uses it.

## Preserve offline play

Keep the game in plain HTML, JavaScript and CSS with local assets. Load classic scripts from [index.html](../index.html) in dependency order. A family can double-click the file without installing anything, running a build, connecting to a network, starting a server or making an account. Keep outside code beside its licence in `game/engine/dependencies/`.

Classic scripts share a global scope. Check a new top-level name against the other scripts loaded by that page. When moving a file, follow its references from the game, any separate editor or Studio page, the file list and the tools that use it. Check how a moved tool finds the project root.

Check a new dependency from a clean offline copy. A test that supplies bytes from a tool can prove feasibility while leaving the game’s own loader untested. Compare the files each entry point needs with the [portable file list](../agents-workshop/tools/game-files.cjs), including models loaded on approach. The list reads some paths from the island page and names [Studio files](../agents-workshop/STANDARDS.md#how-work-is-done-here) separately. A script added only to the Studio page can work in the checkout and be missing from the family’s copy. Node.js and Playwright may support workshop tools. Neither is required to play.

## Trace the decision and its effects

Keep code and named values with the thing they describe. Give units and meaning. Split unrelated responsibilities. Follow [file naming](documents.md#names). The engine provides rendering, performance, input, sound, camera and storage services. Keep gameplay decisions with the world or gameplay.

| Change | Follow it through |
| --- | --- |
| Move an animal | Check its home, movement goals, body clearance, visible position and interaction target. Verify the old spot no longer offers the action. |
| Change distant detail | Trace which residents are available, which have models and how those models change with distance. Verify identity and condition through looking away, returning and changing quality. |
| Add an approved species | Start from the [template](../game/world/wildlife/species/_template/SPECIES.md). Trace a comparable species through catalogue registration, script order, placement, interaction, art, credit and packaging. Check a repeatable encounter. |
| Change a letter card | Follow the name and pronunciation through each way to submit an answer. Check the consequence of each outcome and the return to play. A key used to submit must not also trigger a game action. |

For an interface change, follow the affected ways in and out. Check the controls already supported on that route, accessible names, keyboard focus and what remains readable at the smallest supported size. When the player closes an overlay, confirm where input goes next. For a timed action, state which event starts the clock and what ends it. A question can be visible before it can accept an answer.

## Preserve a meaningful comparison

Use seeded choices for generated content. Compare fresh worlds with the same seed, generation rules and settings. Keep changed residents distinct from the original layout. Test movement across boundaries and return in a different order if generation depends on which land has loaded.

For visual comparisons, match the viewpoint, screen proportions and moment in the action. For reorganization, preserve the observed behavior including known limitations. Account for unexpected differences before evaluating an improvement. For an intentional generation change, name which parts should differ and compare the rest against a protected earlier reference.
