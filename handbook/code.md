---
id: alpha-dino-island-handbook-code
version: "0.3.0"
title: Code
type: standard
summary: "How to trace a gameplay change, preserve offline access and keep comparisons reproducible."
created: 2026-12-08 6:39 PM EST
updated: 2026-12-15 10:46 PM EST
tags: [handbook, code, javascript, offline, dependencies]
related: [alpha-dino-island-handbook-done, alpha-dino-island-game-standards]
---

# Code

Start with the player’s action and follow it to the part that makes the decision. Use the [game standard](../game/STANDARDS.md) and the nearest folder standard. Before editing a shared value, find what else uses it.

## Preserve offline play

Keep the game in plain HTML, JavaScript and CSS with local assets. Load classic scripts from [index.html](../index.html) in dependency order. A family can double-click the file without installing anything, running a build, connecting to a network, starting a server or making an account. Keep outside code beside its licence in `game/engine/dependencies/`.

Check a new dependency with the offline game loader. Use a clean copy if packaging could omit it. A test that supplies bytes from a tool can prove feasibility while leaving the game’s own loader untested. Follow the [portable file list](../agents-workshop/tools/playable-files.cjs) and any model loaded on approach. Node.js and Playwright may support workshop tools. Neither is required to play.

## Trace the decision and its effects

Keep code and named values with the thing they describe. Give units and meaning. Split unrelated responsibilities. Follow [file naming](documents.md#names). The engine provides rendering, performance, input, sound, camera and storage services. Keep gameplay decisions with the world or gameplay.

| Change | Follow it through |
| --- | --- |
| Move an animal | Check its home, movement goals, body clearance, visible position and interaction target. Verify the old spot no longer offers the action. |
| Change distant detail | Trace which residents are available, which have models and how those models change with distance. Verify identity and condition through looking away, returning and changing quality. |
| Add an approved species | Start from the [template](../game/world/wildlife/species/_template/SPECIES.md). Trace a comparable species through catalogue registration, script order, placement, interaction, art, credit and packaging. Check a repeatable encounter. |
| Change a letter card | Follow the question, keyboard input, hint or retry, answer check and return to the previous view. Check which other interactions share those controls. |

## Preserve a meaningful comparison

Use seeded choices for generated content. For [generation checks](verification.md#same-seed-same-world), match the seed, rules and settings. Keep changed residents distinct from the original layout. Test movement across boundaries and return in a different order if generation depends on which land has loaded.

For reorganization, preserve the observed behavior including known limitations. Account for unexpected differences before evaluating an improvement. For an intentional generation change, name which parts should differ and compare the rest against a protected earlier reference.
