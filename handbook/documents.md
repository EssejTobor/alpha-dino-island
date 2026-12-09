---
id: alpha-dino-island-handbook-documents
version: "0.4.3"
title: Documents
type: standard
summary: How every document in the repository is named, labelled with metadata and versioned, which files sit at the root, and how folder standards are written.
created: 2026-12-08 6:39 PM EST
updated: 2026-12-08 11:22 PM EST
tags: [handbook, documentation, metadata, naming, versions, standards]
related: [alpha-dino-island-handbook-writing, alpha-dino-island-handbook-verification]
---

# Documents

How every document in the repository is named, labelled and versioned, and how folder standards are written. How to write the text itself is in `writing.md`; how documents are checked is in `verification.md`. These rules are self-contained: anyone can follow them without knowing where the game was first developed.

## Metadata

Every Markdown document starts with this header. The two instruction files are exceptions. Agents read `AGENTS.md` directly, and `CLAUDE.md` consists of the single line `@AGENTS.md`.

```yaml
---
id: alpha-dino-island-plans-next
version: "0.1.0"
title: Next
type: plan
summary: The changes to the game that come after the version being built now, in order.
created: 2026-12-06 9:15 AM EST
updated: 2026-12-06 9:15 AM EST
tags: [plan, next]
related: [alpha-dino-island-plans-standards]
---
```

| Field | What it holds |
|---|---|
| `id` | A unique, permanent name in lowercase with hyphens, starting with `alpha-dino-island-`. It never changes, even when the title does. |
| `version` | Every document has one. Three numbers in quotes, for example `"0.1.0"`. Raise it whenever the document changes in substance. It is the document's own revision, never the game's version, even in a document about the game: the game's version is written in the text of `README.md`, in the headings of `CHANGELOG.md` and in the heading of `plans/now.md`. See [Versions](#versions). |
| `title` | The document's name as a reader would search for it. |
| `type` | What kind of document it is: `index`, `standard`, `plan`, `changelog`, `credits`, `playtest`, `check`, `note`, `reference` or `template`. |
| `summary` | One or two sentences saying what the document is, as a search result would show it. |
| `created` | When it was first written. Set once. |
| `updated` | When it last changed in substance. |
| `tags` | Lowercase words someone might search for. |
| `related` | The `id`s of closely connected documents. |

Write dates as `YYYY-MM-DD h:MM AM/PM TZ`, for example `2026-12-06 9:15 AM EST`, taken from the computer's clock.

Code files and model files do not carry this header. They are described by the `STANDARDS.md` of the folder they live in.

## Names

- **Name the thing what it is, or use the name the games industry already uses.** Test a name by describing it: if the first word of the description is a better name, use that word.
- **Folders:** lowercase words joined by hyphens, for example `visitor-centre`, `tyrannosaurus-rex`.
- **Standard documents:** capital letters, always the same name for the same job:
  - `README.md`: what something is and how to use it;
  - `STANDARDS.md`: what belongs in a folder;
  - `CHANGELOG.md`: finished changes;
  - `AGENTS.md`: how to work on the game, for agents and people alike;
  - `CREDITS.md`: credits for work made by others.
- **Other documents and code files:** lowercase words joined by hyphens, for example `camp.js`, `chunk-generator.js`. The documents in `plans/` are named in `plans/STANDARDS.md`.
- **A document covers one subject.** When part of it becomes a different subject with its own headings, that part becomes its own document, and the original links to it. Size never causes a split.

## The files at the repository's root

| File | Holds |
|---|---|
| `README.md` | What the game is, the game's version (in its text), how to open and play it, and how the repository and the game are organized. Read by anyone, including the public. `type: index`. |
| `CHANGELOG.md` | Finished changes, newest first, one entry per version. |
| `AGENTS.md` | What every agent reads first, and nothing else: the read order, the two rules every session follows (everything produced goes in `agents-workshop/`; the user makes every commit), and when to stop and ask the user (**Decision needed-flag**). |
| `CLAUDE.md` | One line, `@AGENTS.md`, so Claude Code loads `AGENTS.md`. |
| `CREDITS.md` | Every model made by someone else: title, author, source, licence and what we changed. Ships with the game. `type: credits`. |
| `LICENSE` | What others may do with the game's own code (MIT). Licences for others' work sit with that work. |
| `.gitignore`, `.gitattributes` | What git leaves out of the public repository (test results, recordings, downloaded source models), and how it stores line endings. |

How all work is done is in `handbook/`. All unfinished work is in `plans/`: what is being built now, what comes next, what is on hold, and questions for the user (see `plans/STANDARDS.md`). Finished changes are in `CHANGELOG.md`. A document that no longer describes the game or how work is done is deleted, not kept elsewhere; anything in it that is still relevant is first written into the current document where it belongs. Git keeps every earlier version.

## Versions

Versions are three numbers, `MAJOR.MINOR.PATCH`. The same scheme applies to the game and to every document:
- **Major** (`1.4.2` → `2.0.0`): what it is or how it is used changed; old saves, habits or references may not carry over.
- **Minor** (`0.10.1` → `0.11.0`): something new or noticeably different.
- **Patch** (`0.11.0` → `0.11.1`): a fix or cleanup that doesn't change how it is used.

Below `1.0.0` it is still taking shape; `1.0.0` marks the point the user considers it settled. New documents start at `0.1.0`.

## Folder standards

A folder standard is the design and organizational standard for one part of the repository. It says what that part is, how it must work, and what finished work in it must be like, in every version, so that two people checking the same work against it reach the same verdict without asking anyone. `game/STANDARDS.md` holds what is true of the whole game, such as how it is played and how it is opened. A change to what a standard describes is planned in `plans/`, and when it ships, the standard is updated to describe the game as it now is. Each standard opens with what the folder is for, then has three sections:
- **How work is done here:** what is kept there, how that part works, and how it is laid out and named.
- **Good enough:** statements that are true of the finished work, each one checkable by looking at the files or playing the game.
- **How we check:** for each statement, what to look at or do, and what you see when it holds.

Rules for writing one:
- Every sentence either states something finished work must be true of, or says where something goes. A sentence that does neither is removed.
- If two standards contain the same statement, it stays in the standard of the folder that contains both and is removed from the other.
- A folder has its own standard only if it has at least one statement no standard above it makes. These folders have one: `game/`, `game/world/`, `game/world/places/`, `game/world/wildlife/`, `game/engine/`, `plans/`, `handbook/` and `agents-workshop/`. Any other folder follows the nearest standard above it, and the README's tree describes it.
- A standard names another folder only to say where something goes instead, and only where something has been put in the wrong place or someone has had to ask.
- A folder that holds no files yet keeps an empty `.gitkeep`, so git keeps the folder.

Read the standard that covers a folder before changing anything in it. If a folder's job changes, change the standard that covers it in the same piece of work, and only with the user's agreement. Anything the standards can't settle is a **Decision needed-flag** (see `AGENTS.md`).
