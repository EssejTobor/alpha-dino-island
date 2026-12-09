---
id: alpha-dino-island-handbook-workflow
version: "0.5.2"
title: Workflow
type: standard
summary: How work moves from an idea to a release, and how the user and agents work together along the way.
created: 2026-12-08 6:39 PM EST
updated: 2026-12-08 11:41 PM EST
tags: [handbook, workflow, plans, release, sessions]
related: [alpha-dino-island-handbook-standards, alpha-dino-island-plans-standards]
---

# Workflow

Every change to the game goes through the same steps, whoever does the work. Where to stop and ask the user at any step is in `AGENTS.md` under **Decision needed-flag**.

## From idea to release

1. **Plan.** The user describes what they want in the chat, often several things at once, mixed with thinking aloud. The agent sorts what was asked for, following `plans/STANDARDS.md`: a small change is made straight away; a change for the version being built goes into `plans/now.md`; a later one goes into `plans/next.md`; something paused goes into `plans/on-hold.md`; anything the agent can't settle goes into `plans/questions.md`. It tells the user in a few plain sentences where each thing went, and the user confirms or moves it. Thinking aloud is not written down as a plan unless the user says so.
2. **Build.** The work is done in `game/`, in the folder that owns the thing, following the `STANDARDS.md` that covers it and `code.md`.
3. **Check.** The agent runs the checks in `verification.md` that apply. Results go in `agents-workshop/checks/`.
4. **Playtest.** The user plays the build. Their screenshots and notes go in a dated folder in `agents-workshop/playtests/`. Anything to change goes back into `plans/now.md`.
5. **Release.** When the user accepts the version:
   - the items in `plans/now.md` become a short entry in `CHANGELOG.md`, headed `## <version> — <YYYY-MM-DD>`: why the version was made, what changed (including the small changes made since the last release), and what was and wasn't checked;
   - each `STANDARDS.md` covering a part the version changed is updated to describe that part as it now is;
   - `plans/now.md` is rewritten for the next version (see `plans/STANDARDS.md`);
   - the version in the text of `README.md` goes up. The user decides when to publish the accepted version.

## Working with the user

In contributor instructions, “user” means the person directing the work. In gameplay instructions, “player” means the person operating the game.

- The user decides what is built, accepts every build, and approves every change to the structure or to this handbook.
- Agents handle routine implementation choices, including fixing moved links and updating document headers. Ask the user when a choice changes where contributors find code, what they receive, or how the game plays. Explain one concrete consequence, recommend a choice and ask one question at a time.
- When telling the user what was done, say what changed, what was checked and how, and what was not checked.

## Working alongside other sessions

When more than one person or agent works on the repository at the same time:
- **Re-read a file immediately before editing it.** Change only the part you mean to change.
- **Record changes others may depend on** in `agents-workshop/notes/COORDINATION-LOG.md`: when you rename, move or remove something, or change its shape. Add a dated entry; never edit or delete earlier entries.
- **Give each helper its own files,** and a brief that states the goal, what finished looks like, and which files it may change. Record what it changed.

## Ending a session

A session ends when the agent stops and hands back to the user. Before it does:
1. Run "The game opens and plays" in `verification.md`. If it fails, say so first.
2. Write any **Decision needed-flag** the user hasn't answered into `plans/questions.md`, with what it blocks (see `plans/STANDARDS.md`).
3. Update the "Evidence so far" of each item worked on in `plans/now.md`, and tell the user which items are now done and which aren't, so the commit message records it.
