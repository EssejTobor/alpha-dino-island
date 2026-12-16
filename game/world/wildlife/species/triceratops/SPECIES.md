---
id: alpha-dino-island-species-triceratops
version: "0.2.1"
title: Triceratops
type: reference
summary: Triceratops in the playable island, including its habitat, movement, interactions and model.
created: 2026-12-08 10:40 PM EST
updated: 2026-12-15 8:53 PM EST
tags: [species]
related: [alpha-dino-island-world-wildlife-standards]
---

# Triceratops

## Who it is

- Display name: Triceratops.
- The [field guide](field-guide.js) gives a pronunciation, facts to read aloud and sources. Dinosaur Studio shows this guide separately from the game measurements below.
- First letter: T.
- Fossil-based animal.

## Body

- Large. In its initial model pose it measures 6.99 m long, 3.08 m tall and 2.33 m wide. The species definition uses 7.3 m for length, 1.8 m for targeting height and 1.12 m for collision radius.
- Movement: walks at 0.83 m/s, with a fast speed of 2.47 m/s.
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
