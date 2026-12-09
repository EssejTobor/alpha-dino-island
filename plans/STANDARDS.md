---
id: alpha-dino-island-plans-standards
version: "0.5.0"
title: Plans standards
type: standard
summary: The standard for plans/, the four documents that hold all unfinished work on the game: now, next, on hold, and questions for the user. What each holds, the parts of every item, and what happens on release.
created: 2026-12-08 5:13 PM EST
updated: 2026-12-08 9:31 PM EST
tags: [standards, plans, now, next, on-hold, questions, release]
related: [alpha-dino-island-plans-now, alpha-dino-island-plans-next, alpha-dino-island-plans-on-hold, alpha-dino-island-plans-questions, alpha-dino-island-handbook-workflow]
---

# Plans standards

`plans/` holds all work on the game that is not finished: what is being built now, what comes next, what is paused, and what is waiting on the user. Finished work is in `CHANGELOG.md`.

## How work is done here

`plans/` holds this standard and four documents:

| Document | What it holds | The parts of each item |
|---|---|---|
| `now.md` | The version of the game being built. Its heading is `# Version <version>`, for example `# Version 0.11.0`. | What · Why · Done when · Evidence so far |
| `next.md` | The work that comes after the version in `now.md`, in the order it will be done. The first item is done first. | What · Why · Done when |
| `on-hold.md` | Work the user has paused. | What · Why it is paused |
| `questions.md` | Each question for the user that the documents can't settle. | Question · What it blocks |

Each item is a heading followed by its parts, each part a bullet starting with its name in bold. Each document opens with a few sentences saying what it holds, and may explain itself further there; `now.md` also says why the version is being built.

What each part holds:
- **What:** the change, and the folders it changes. A change the player can see is described by what the player sees or does afterwards.
- **Why:** the reason for the change. When a cause explains why something must change, the cause is written here in full, as `handbook/writing.md` requires. If the reason has not been given, the part says "not recorded" and `questions.md` asks for it.
- **Done when:** what is true when the item is finished, checkable by looking at the files or playing the game.
- **Evidence so far:** what has been checked, when, and where the result is; or "none yet".
- **Why it is paused:** the reason the user gave. If none has been given, the part says so and `questions.md` asks for it.
- **Question:** the question in plain words, with what the user needs to know to answer it.
- **What it blocks:** the item, by its heading and document, that can't go ahead or can't be completed until the question is answered.

An item that a question blocks also has a part **Blocked by a question**, saying what is undecided and linking to `questions.md`.

How items move:
- **New work.** When the user asks for a change, it goes where the user wants it: into `now.md` if it belongs in the version being built, otherwise into `next.md` at the position the user agrees. A small change is made directly (see below). The agent says where each change went, and the user confirms or moves it.
- **A question.** When the documents can't settle something (**Decision needed-flag**, in `AGENTS.md`), it is written in `questions.md`. When the user answers, the answer is written into the document it affects, and the question is removed from `questions.md`. There is no separate record of decisions.
- **Pausing.** When the user pauses an item, it moves from `now.md` or `next.md` to `on-hold.md`, with the reason. When the user takes it off hold, it moves to `next.md` at the position the user agrees.
- **Release.** When the user accepts the version in `now.md`, its items become that version's entry in `CHANGELOG.md` (how the entry is written is in `handbook/workflow.md`). `now.md` is then rewritten for the next version, with the items the user agrees to take from the top of `next.md`; those items are removed from `next.md`.
- **Small changes.** A fix that doesn't change what the player sees or does is made directly, with no item in these documents, and is recorded in the `CHANGELOG.md` entry of the next release.

Each document covers one subject. When part of one becomes a different subject with its own headings, that part becomes its own document in `plans/`, and the original links to it. Size never causes a split.

Every document here carries `type: plan`. Its metadata `version` is the document's own revision, not the game's; the game's version appears only in the heading of `now.md`.

## Good enough

- `plans/` holds `STANDARDS.md`, `now.md`, `next.md`, `on-hold.md` and `questions.md`, and no other document except one split from these under the one-subject rule above and linked from it.
- The heading of `now.md` names a version that has no entry in `CHANGELOG.md`.
- Every item has the parts the table above lists for its document.
- No item appears in more than one document.
- Every "not recorded" or "not given" reason, and every "Blocked by a question" part, has a matching question in `questions.md`, and every question there names what it blocks.
- No answered question remains in `questions.md`.

## How we check

- List the files in `plans/`: the five above, plus any split document, which the document it came from links to.
- Compare the heading of `now.md` with the headings in `CHANGELOG.md`: the version is not among them.
- Read each item and confirm it has every part its document requires.
- Compare item headings across the four documents: none repeats.
- For each "not recorded", "not given" and "Blocked by a question", find its question in `questions.md`; for each question, follow what it blocks to the item.
- Ask the user, or read the item a question blocks: if the item already states the answer, the question should have been removed.
