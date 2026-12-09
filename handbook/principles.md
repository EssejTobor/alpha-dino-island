---
id: alpha-dino-island-handbook-principles
version: "0.1.2"
title: Principles
type: standard
summary: The principles the repository's structure and all work on the game follow.
created: 2026-12-08 6:39 PM EST
updated: 2026-12-08 10:23 PM EST
tags: [handbook, principles, structure, naming]
related: [alpha-dino-island-handbook-standards]
---

# Principles

These principles shape the repository and the work in it. A folder's standard, a plan or a piece of code that conflicts with one of them is wrong, or the principle needs changing with the user.

## How the repository is organized

- **The structure reflects what things are.** Folders are organized by what exists in the game and what it does, not by programming technique. A name and a location should tell a newcomer what something is, so they can work out parts of the system nobody has explained.
- **Knowledge sits at the level where it is true.** What holds for the whole repository is in the README, `AGENTS.md` and this handbook. What holds for one part of the game is in that part's `STANDARDS.md`. A reader can understand the whole first and take in detail only where they are working.
- **Ambiguity shows itself.** Everything has exactly one place, and the place says what it is. If something could go in two places, or in none, the structure is unclear; that is a **Decision needed-flag** (see `AGENTS.md`), not something to settle alone.
- **A thing's location does not limit what it connects to.** Each thing has one home, but anything may use or refer to it. The folder tree says where things belong; links and references say what informs what.
- **No miscellaneous folders.**
- **The structure changes only with the user.**

## How things are named

- **Name the thing what it is, or use the name the industry already uses.** Test a name by describing it: if the first word of the description is a better name, use that word.
- **Prefer the standard way.** Where game, software or web development already has an established approach or name, use it rather than inventing one.

## How work is directed

- **Be clear about purpose and about what counts as good evidence; leave the method free.** Plans and standards say what matters and what finished looks like. How to get there is the worker's judgment, unless a standard says otherwise.
- **Plain words.** Describe the game by what the player sees and does. Give distances in metres and areas as side × side, for example 34 m × 34 m.
