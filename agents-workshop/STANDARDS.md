---
id: alpha-dino-island-agents-workshop-standards
version: "0.11.0"
title: Agents workshop standards
type: standard
summary: Where contributors keep tools, private checks and the public images for the family README.
created: 2026-12-06 7:56 AM EST
updated: 2026-12-15 10:51 PM EST
tags: [standards, workshop, agents, checks, playtests, notes, docs]
related: [alpha-dino-island-handbook-verification]
---

# Agents workshop standards

`agents-workshop/` is where people and agents keep what they produce and use while building and checking the game: results, playtests, tools, notes, references and README illustrations. How the work itself is done is in `handbook/`.

## How work is done here

- **`checks/`** holds local scripts and evidence. Prefer a direct [focused check](../handbook/verification.md). Reuse a suitable tool before writing one. Inspect older scripts first. They may copy the game, run a full journey or overwrite earlier results.
- **`playtests/`** holds the user's screenshots and notes from playing, one dated folder per playtest, such as `2026-12-05-beach-crowding/`, kept beside later results so a fix can be compared with what prompted it.
- **`readme-images/`** holds pictures selected for the public family guide. For a click, use the supplied screenshot of the actual screen. Keep enough of the page for a reader to recognize it and point an arrow at the control. Keep private account details, personal paths and unrelated files out of view. Name the picture for the action, such as `github-download-zip.png`, and show it directly below that instruction in the [root README](../README.md#how-to-get-the-game-on-your-computer) with a relative path and descriptive alt text.
- **`tools/`** holds scripts for building the game, named after what they do: packing downloaded models into game-ready copies, copying the game to a folder.
- **`system-map/`** holds the explainer of how the game works (what affects what), its data, and the script that regenerates its roster.
- **`notes/`** holds what is written here while working: `COORDINATION-LOG.md`, where sessions record changes others may depend on, and research notes.
- **`docs/`** holds reference material collected from outside, such as licence texts and legal pages. The repository is public, so only material that may be shared is kept.

Saved worlds, local check scripts, test and playtest screenshots, recordings, measurements and family playtest notes stay on the developer’s machine. Git ignores these files, and the [portable file list](tools/playable-files.cjs) leaves the workshop out of the family’s copy. The [artist and licence inventory](checks/archive-update/source-inventory.json) is public source attribution for the models. It can be read alongside the [credits](../CREDITS.md).

Use the existing categories for new examples of an established kind. If a new responsibility is needed, follow [the decision rule](../AGENTS.md#decision-needed-flag).

## Good enough

- Every file here is in the folder whose description above names its kind.
- Every check result and playtest note shows, by its name or folder, which check or playtest produced it.
- `notes/` holds working notes written here; `docs/` holds only outside material that may be shared publicly.

## How we check

- Check that changed files belong in their folders.
- In the rendered README, check that each walkthrough image opens at the step it illustrates and that the written step makes sense on its own.
- Use the applicable [documentation checks](../handbook/verification.md#documentation-checks).
