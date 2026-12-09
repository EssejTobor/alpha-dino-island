---
id: alpha-dino-island-handbook-verification
version: "0.3.2"
title: Verification
type: standard
summary: How each kind of work is checked, by whom, and what you see when each check passes.
created: 2026-12-08 6:39 PM EST
updated: 2026-12-08 11:22 PM EST
tags: [handbook, verification, checks, playtest]
related: [alpha-dino-island-handbook-done]
---

# Verification

How each kind of work is checked, and by whom. The agent doing the work runs the checks; the user judges whether the game plays right. No check needs tools to be installed. Results go in `agents-workshop/checks/`; playtest notes in `agents-workshop/playtests/`.

## Who checks what

| Check | Who | When |
|---|---|---|
| The game opens and plays | The agent | After every change to the game |
| Same seed, same world | The agent | After every change that should not alter the world |
| Documentation checks | The agent | After any change to documents or folders, and before every release |
| Playtest | The user | Before every release |
| Acceptance of a build | The user | Release |

## The game opens and plays

Turn the network off, double-click `index.html` in Chrome and then in Edge, and start a new world. It passes when the game opens in both, a letter question can be answered, and nothing shows an error.

## Same seed, same world

Before the change, start a new world with seed 42 and take screenshots at camp, at the helipad and at Heron Lake, noting which animals are visible. After the change, do the same. It passes when the screenshots match and the same animals stand in the same places.

## Documentation checks

| # | What to do | It passes when |
|---|---|---|
| 1 | Go through the folder tree in `README.md` and open each folder it names. | Every folder the tree names exists. |
| 2 | Go through every folder in the repository and find it in the tree. | Every folder appears, except repeated folders made one per item: species folders and dated playtest folders. |
| 3 | Open each folder that has a standard: `game/`, `game/world/`, `game/world/places/`, `game/world/wildlife/`, `game/engine/`, `plans/`, `handbook/`, `agents-workshop/`. | Each has a `STANDARDS.md` with the sections "How work is done here", "Good enough" and "How we check". |
| 4 | In each `STANDARDS.md`, match every "Good enough" statement with a line in "How we check". | Every statement has a check saying what to look at or do and what you see. |
| 5 | Open every folder that has no files of its own. | Each holds a `.gitkeep`. |
| 6 | Open every Markdown document except the two instruction files, `AGENTS.md` and its one-line loader `CLAUDE.md`. | Each starts with the metadata header described in `documents.md`, with no `status` field. |
| 7 | List the `id` of every document. | No two documents share an `id`. |
| 8 | Search the repository for retired words: "Blueprint question", "Does not belong here", `design/`, `blueprint/`, `history/`, "build document". | None is found, except in past entries of `CHANGELOG.md` and the coordination log. |
| 9 | Follow every link between documents. | Each opens the file, and the heading, it names. |
| 10 | Read the standards and the handbook for any statement that appears twice. | No statement appears in more than one document. |

If a check fails, fix it in the same piece of work. If the fix would change what a folder is for, it is a **Decision needed-flag** (see `AGENTS.md`).
