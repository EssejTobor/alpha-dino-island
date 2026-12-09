---
id: alpha-dino-island-handbook-standards
version: "0.1.0"
title: Handbook standards
type: standard
summary: The standard for the handbook, the one place that says how all work on Alpha Dino Island is done and how that changes as we learn.
created: 2026-12-08 6:39 PM EST
updated: 2026-12-08 6:39 PM EST
tags: [standards, handbook, workflow]
related: [alpha-dino-island-agents-workshop-standards]
---

# Handbook standards

`handbook/` says how all work on Alpha Dino Island is done, for people and agents alike. It is written once, for the whole repository. When we learn a better way of working, it is written here, so every later session works the new way.

## How work is done here

The handbook has one document per question about how work is done:

| Document | The question it answers |
|---|---|
| `principles.md` | What principles everything here follows? |
| `workflow.md` | How does work move from an idea to a release, and how do the user and agents work together? |
| `done.md` | What does finished look like for each kind of work? |
| `verification.md` | How is each kind of work checked, and by whom? |
| `documents.md` | How are documents named, labelled and versioned, and how are folder standards written? |
| `writing.md` | How is every document written? |
| `code.md` | How is the game's code written? |

What a particular folder is for, and what finished work in it looks like, is in that folder's `STANDARDS.md`. The handbook says how those standards are written (`documents.md`), not what they say. Where to stop and ask the user is in `AGENTS.md`, because every agent reads it first.

## Good enough

- Each question about how work is done is answered in exactly one handbook document.
- No handbook document repeats what a folder's `STANDARDS.md` or `AGENTS.md` says; it links to it.
- Every change to a handbook document raises its `version`.

## How we check

- Read the table above against the files in `handbook/`: one document per row, nothing extra.
- Search the handbook for statements that also appear in a `STANDARDS.md` or `AGENTS.md`; there are none.
