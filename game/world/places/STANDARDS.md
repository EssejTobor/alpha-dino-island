---
id: alpha-dino-island-world-places-standards
version: "0.4.0"
title: Places standards
type: standard
summary: The standard every place folder meets. Spots with a purpose, one folder each.
created: 2026-12-06 7:56 AM EST
updated: 2026-12-15 10:46 PM EST
tags: [standards, places]
related: [alpha-dino-island-world-standards]
---

# Places standards

`game/world/places/` holds the spots on the island with a purpose, one folder each: `camp/`, `helipad/`, `visitor-centre/`, `dock/`, `trails/`, `tidegate-bridge/` and `heron-lake/`. The README's tree says what each one is.

## How work is done here

A place folder holds everything about that one place: where it can stand, how it builds itself, its numbers and models, and the character it gives its surroundings, such as camp being calm, with no animals living there and hunters not coming in. Code and model files are named after what they are, for example `camp.js`.

Things that only visit or stand at a place keep their own folders. A parked vehicle belongs to its vehicle folder; the A–Z machine's letter game belongs to `game/gameplay/letters/`, while the machine itself stands in the visitor centre's folder.

## Good enough

- Each place folder holds where the place can stand, how it builds itself, its numbers and models, and its effect on its surroundings.
- Each place appears in every new world, at a spot its folder allows, and in the same spot for the same seed.
- No animal lives inside camp, and hunters do not enter it.
- Adding a place takes one new folder and its line in the README's tree; nothing else changes unless the place deliberately affects it.

## How we check

- For placement changes, check the affected place. If repeatability is at risk, use the [same seed](../../../handbook/verification.md#same-seed-same-world) again.
- Stay in camp and watch: no animal lives there and no hunter comes in.
