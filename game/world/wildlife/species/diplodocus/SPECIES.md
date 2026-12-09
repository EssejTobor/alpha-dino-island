---
id: alpha-dino-island-species-diplodocus
version: "0.1.1"
title: Diplodocus
type: reference
summary: Diplodocus in the playable island, including its habitat, movement, interactions and model.
created: 2026-12-08 10:40 PM EST
updated: 2026-12-08 11:22 PM EST
tags: [species]
related: [alpha-dino-island-world-wildlife-standards]
---

# Diplodocus

## Who it is

- Display name: Diplodocus.
- Pronunciation: the current game has no pronunciation entry.
- First letter: D.
- Fossil-based animal.

## Body

- Giant. In its initial model pose it measures 21.76 m long, 4.81 m tall and 2.55 m wide. The species definition uses 21.76 m for length, 3.51 m for targeting height and 1.17 m for collision radius.
- Movement: walks at 1.18 m/s, with a fast speed of 2.12 m/s.
- Diet: Plants.

## Where it lives

- Preferred biomes: ridge. Other land biomes can draw this species from the shared roster.
- Frequency: set by the shared resident placement rules. No per-species rarity rating exists.
- Group size: One animal per resident slot. Species have no separate herd size.

## How it behaves

Grazes, flees and can be found hurt. The [species definition](species.js) supplies its individual traits.

## With the player

Heal it when it is hurt.

## Look

The island’s articulated land rig. The [species definition](species.js) selects the animal’s shape and skin. The game generates the artwork locally.
