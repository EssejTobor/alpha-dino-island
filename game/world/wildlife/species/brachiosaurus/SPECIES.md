---
id: alpha-dino-island-species-brachiosaurus
version: "0.2.1"
title: Brachiosaurus
type: reference
summary: Brachiosaurus in the playable island, including its habitat, movement, interactions and model.
created: 2026-12-08 10:40 PM EST
updated: 2026-12-15 8:53 PM EST
tags: [species]
related: [alpha-dino-island-world-wildlife-standards]
---

# Brachiosaurus

## Who it is

- Display name: Brachiosaurus.
- The [field guide](field-guide.js) gives a pronunciation, facts to read aloud and sources. Dinosaur Studio shows this guide separately from the game measurements below.
- First letter: B.
- Fossil-based animal.

## Body

- Giant. In its initial model pose it measures 15.63 m long, 12.14 m tall and 3.3 m wide. The species definition uses 16.1 m for length, 4.25 m for targeting height and 1.58 m for collision radius.
- Movement: walks at 0.83 m/s, with a fast speed of 1.63 m/s.
- Diet: Plants.

## Where it lives

- Preferred biomes: forest, meadow. Other land biomes can draw this species from the shared roster.
- Frequency: set by the shared resident placement rules. No per-species rarity rating exists.
- Group size: One animal per resident slot. Species have no separate herd size.

## How it behaves

Grazes, flees and can be found hurt. The [species definition](species.js) supplies its individual traits.

## With the player

Heal it when it is hurt.

## Look

At close range the game loads the [supplied model](model.js) onto the [island rig](../../original-models.js). The [species definition](species.js) also describes the distant model. Dinosaur Studio can show a separate full-detail candidate for comparison. Keep the supplied close model while reviewing artwork and movement. See [credits](../../../../../CREDITS.md).
