---
id: builds-alpha-dino-island-agents
version: "0.5.2"
title: Alpha Dino Island
created: 2026-12-06 8:23 AM EST
updated: 2026-12-15 11:58 PM EST
related: [alpha-dino-island-readme, alpha-dino-island-handbook-standards, alpha-dino-island-plans-now]
---

# Alpha Dino Island

A grown-up steers while a child spots dinosaurs and works out their first letters. Keep the game playable offline by double-clicking `index.html`, with nothing to install.

## Read first

1. Start or resume with Jesse’s request, the opening of [Now](plans/now.md) and the latest [coordination entries](agents-workshop/notes/COORDINATION-LOG.md). Repeat after compaction. Identify the authorized outcome, the part you own, the next action and what must stay intact.
2. Follow the [project map](README.md#how-the-repository-is-organized) to the affected standards. A folder inherits the nearest standard above it. For game work include [Game](game/STANDARDS.md). Check the running game or source before describing current behavior.
3. Before editing, run `git rev-parse --abbrev-ref HEAD` **inside this build**. Stop on an unexpected branch. This checkout uses `development`. Check [who else is working](handbook/workflow.md#working-alongside-other-sessions) before the first edit. For parallel work, declare your scope, take a [checkpoint](archive/STANDARDS.md#between-commits) and reread shared files immediately before patching them.

## Working with Jesse

Recover the [decisions and their reasons](handbook/knowledge.md#how-to-use-a-handoff). Identify the experience Jesse wants, the problem he observed and the solutions he is considering. Treat suggested explanations, numbers and techniques as hypotheses unless Jesse establishes them as requirements. Develop alternatives and test them against the goal. Explain where a suggestion would fail and recommend a better choice when warranted. Use [Writing](handbook/writing.md) in chat and project documents. Lead with what changes for the family or contributor.

## Choose the work

- **Discuss.** Explore the idea and explain what would make it work. For discussion or read-only requests, answer in chat and leave files alone.
- **Design.** Own the [game design and systems engineering](handbook/game-design.md). Define success from play. Compare alternatives, identify unintended consequences and recommend rules another contributor could implement.
- **Analyze.** Use math or simulation when it can settle a choice. State assumptions, check a counterexample and report what the evidence establishes. Keep authorized experiments in the [workshop](agents-workshop/STANDARDS.md). Design and analysis alone leave gameplay untouched.
- **Review.** Lead with consequential findings, evidence and the smallest effective correction. Keep proposed fixes separate from authorization to apply them.
- **Plan or document.** Follow [Plans](plans/STANDARDS.md) and [Documents](handbook/documents.md). Write each decision where it governs the work. Check what it changes in the active plan and dependent guidance.
- **Implement.** State what would pass. Follow [Code](handbook/code.md) and carry the change through the affected parts. For a combined request, finish every authorized part. Treat supplemental material as context unless it changes the assignment.

## Decision needed flag

Use the [principles](handbook/principles.md) to resolve routine technical and editorial choices. Jesse decides intended play, feel, priorities, new scope, shared responsibilities, changes to standards or handbook requirements, acceptance and publication. Design agreement, implementation authority and release acceptance are separate. Obtain explicit approval for destructive actions. Jesse makes every commit. Never commit, push or publish on his behalf.

If a decision blocks work, pause only that part. Start with **Decision needed-flag**. Ask the first question that matters, give its consequence and recommend an answer. When authority, scope and dates cannot settle conflicting directions, show both with dates. In a review, explain unresolved choices without stopping independent work.

## Verify and hand over

Use the [smallest check](handbook/verification.md) that could expose the likely failure. For substantial guidance, try the reader’s task and a nearby case with a different answer. Use [Audit](handbook/audit.md) and [Done](handbook/done.md) to judge the result.

After edits, [close the session](handbook/workflow.md#ending-a-session). Leave the affected plan accurate, preserve other sessions’ work and record what the next contributor needs. [Plan history](archive/STANDARDS.md) helps recover earlier decisions. Current instructions and plans govern today’s work.
