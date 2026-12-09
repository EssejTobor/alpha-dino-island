---
id: alpha-dino-island-plans-now
version: "0.3.0"
title: Now
type: plan
summary: The four gameplay changes in progress for 0.12.0, including the saved-world delete action and wildlife spacing.
created: 2026-12-08 9:20 PM EST
updated: 2026-12-08 11:23 PM EST
tags: [plan, now, letters, pronunciation, saving, wildlife]
related: [alpha-dino-island-plans-standards, alpha-dino-island-plans-next, alpha-dino-island-handbook-verification]
---

# Version 0.12.0

The refactor was accepted on December 8 after the user played it. This version takes the four changes agreed for the first release after the refactor. They make the game easier for any family to play, help the grown-up say each dinosaur’s name, let the player remove old worlds and give animals more space around camp. The [0.11.0 entry](../CHANGELOG.md#0110--2026-12-08) records the release and its checks.

## "Player" instead of "Dad" everywhere

- **What:** every word on screen, every name in the code and every document in the repository says "player" where it now says "Dad". The words on screen are in `game/ui/`; the change also touches every folder whose code or documents say "Dad".
- **Why:** the game is open source and public, so it is for anyone who plays it, not one family.
- **Done when:** a search of the whole repository for "Dad" finds nothing, apart from past entries in `CHANGELOG.md` and the coordination log in `agents-workshop/notes/`, which record what was true then.
- **Evidence so far:** The accepted 0.11.0 build still uses the family-specific label on the hint. The [workflow](../handbook/workflow.md#working-with-the-user) defines the two roles for contributors.

## The dinosaur's name and how to say it, shown at once

- **What:** each species folder in `game/world/wildlife/species/` says how its name is pronounced. The letter question card shows the dinosaur's name and how to say it the moment it opens, and the hint button (now labelled "Dad hint", opened with Space) is gone. The card is in `game/gameplay/letters/` and `game/ui/`.
- **Why:** the grown-up says the name out loud so the child can find its first letter, which is what the hint button was for. Needing a button press for every dinosaur adds a step to every question, and many names are hard to say without a pronunciation.
- **Done when:** every species folder has its pronunciation, and every letter question opens with the name and pronunciation visible and no hint button.
- **Evidence so far:** Each animal has a species description. Pronunciation is still absent from the 0.11.0 cards. Start with the [question card](../game/ui/question-card.js) and [species template](../game/world/wildlife/species/_template/SPECIES.md).

## Delete saved worlds inside the game

- **What:** the player can delete a saved world from the game's list of worlds, after a confirmation. The button and confirmation are in `game/ui/`; the deletion is in `game/engine/saving/`.
- **Why:** the user wants to remove worlds they no longer want to play. The current list has no delete action. The user confirmed this on December 8. Older saves may be discarded. A database is a possible later change to storage. Deleting a world from the list does not depend on that choice.
- **Done when:** a deleted world, after the confirmation, no longer appears in the list.
- **Evidence so far:** The 0.11.0 title screen lists and continues saved worlds. [Game menu](../game/ui/game-menu.js) wires the controls, [world session](../game/engine/saving/world-session.js) fills the current list, and [world files](../game/engine/saving/world-files.js) stores browser checkpoints. The save and export round trip passed in both browsers.

## Animals no longer crowd the player

- **What:** how many animals live in a stretch of land is set by its biome (`game/world/terrain/`) and each species' group size. How many are drawn is set by `game/engine/rendering/` for speed only, and never decides how many exist. Patches of land per animal get bigger, not smaller. The owner is `game/world/wildlife/`.
- **Why:** the user found too many dinosaurs crowding the player. The cause, worked out from the game's settings in version 0.10.1 and not measured in play: the land is cut into squares 48 m × 48 m, each given 2 animals wherever it is, so there is one animal for every 34 m × 34 m. The game keeps the nearest 9 animals awake, and about 18 are placed in the 144 m × 144 m around the player, so all 9 places are always filled. Those 9 stand within about 57 m, while the haze only half-hides things at about 82 m, so the player sees all of them. When an animal leaves, a new one replaces it out of sight, so an area never thins out. Nobody chose "9 animals within 57 m"; it came from three settings chosen separately: the square size (for loading land), 2 per square, and the limit of 9 (for speed). The game's explainer in `agents-workshop/system-map/` shows this.
- **Blocked by a question:** how animals are placed is redesigned, not just retuned. Lowering the limit of 9, or making the squares smaller, does not fix it. The new placement is agreed with the user before building. See [questions.md](questions.md).
- **Done when:** walking out from camp, animals appear spread across the land in their groups, not all clustered around the player at once. The user judges this in the playtest.
- **Evidence so far:** The [system map](../agents-workshop/system-map/index.html#modules) and the 0.11.0 seed-42 reference identify the placement, active-animal and visibility rules. The replacement design is waiting on the user.
