---
id: alpha-dino-island-handbook-done
version: "0.2.0"
title: Done
type: standard
summary: What finished looks like for each kind of work on the game.
created: 2026-12-08 6:39 PM EST
updated: 2026-12-08 9:32 PM EST
tags: [handbook, done, quality, acceptance]
related: [alpha-dino-island-handbook-verification, alpha-dino-island-handbook-workflow]
---

# Done

What finished looks like for each kind of work. A folder's `STANDARDS.md` says what finished looks like for that part of the game; this document says what it looks like for each kind of work, wherever it happens. How each is checked is in `verification.md`.

| Kind of work | It is done when |
|---|---|
| **A change to the game** | The change does what its item in `plans/now.md` says. The game opens from `index.html` with the network off. The code follows `code.md` and sits in the folder that owns it. Nothing else about how the game plays has changed; the same seed gives the same world unless the change is meant to alter it. |
| **A new or replaced model** | The game-ready copy is in its species or vehicle folder, the original stays outside the repository, and its credit (title, author, source, licence, what we changed) is in `CREDITS.md`. |
| **A document** | It has the metadata header described in `documents.md`, follows `writing.md`, and every link opens what it names. |
| **A change to a standard or to this handbook** | The user agreed to it, its `version` went up, and no other document now contradicts it. |
| **A version** | Every item in `plans/now.md` is done, the checks in `verification.md` pass, the user has played it and accepted it, and the new version is in the `CHANGELOG.md` headings and the text of `README.md`. |
