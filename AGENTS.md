---
id: builds-alpha-dino-island-agents
version: "0.2.0"
title: Alpha Dino Island
created: 2026-12-06 8:23 AM EST
updated: 2026-12-08 10:22 PM EST
related: []
---

# Alpha Dino Island

Alpha Dino Island is a first-person dinosaur and alphabet game a parent and child play together in the browser. It opens by double-clicking `index.html`, offline, with nothing to install, and it must stay that way.

## Read first

1. [README.md](README.md): what the game is, and the folder tree saying what goes where.
2. [handbook/](handbook/): Standards for how all the work here is done.
3. The `STANDARDS.md` that covers the folder you're changing: its own, or the nearest one above it. The standards are the game's design: what each part of the game is, how it must work and what good enough looks like, in every version. `game/STANDARDS.md` holds what is true of the whole game.
4. [plans/](plans/): the changes still to be made to that design: what is being built now, what comes next, what is paused, and the questions waiting on the user.

## Always

- Everything you produce while working goes in `agents-workshop/`. Create no new document or folder anywhere else unless a document in `plans/` or a `STANDARDS.md` calls for it. When it does, make sure you adhere to the `handbook/`
- The user makes every commit.

## Decision needed flag

When the documents can't settle something, stop and ask the user in the chat. Never settle it silently. Start the message with **Decision needed-flag**, say which of the situations below it is, what you found in plain words, and what each choice would mean for someone playing. Once the user answers, write their answer into the document it affects, so the same question never comes up twice.

| Situation | Example |
| --- | --- |
| Something has no home, or could go in two places | A new kind of file no `STANDARDS.md` covers |
| Two documents, or a document and the user's words in chat, disagree | A document in `plans/` says one thing and a `STANDARDS.md` another |
| A plan is silent or vague where the work needs a choice | A feature with no way to tell when it works |
| Something can't be built the way it is described | The browser can't do it offline, or it is too slow |
| Adding, removing, renaming or moving a folder, or changing what a folder is for | A new part of the game that needs its own folder |
| A result needs the user's judgment | A build is ready to play |
