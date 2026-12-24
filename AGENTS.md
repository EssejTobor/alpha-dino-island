---
id: builds-alpha-dino-island-agents
version: "0.6.1"
title: Alpha Dino Island
created: 2026-12-06 8:23 AM EST
updated: 2026-12-24 10:49 AM EST
related: [alpha-dino-island-readme, alpha-dino-island-handbook-standards, alpha-dino-island-plans-now]
---

# Alpha Dino Island

A grown-up steers while a child spots dinosaurs and works out their first letters. Keep the game playable offline by double-clicking `index.html`, with nothing to install.

## Read first

1. Start or resume with Jesse’s request, the opening of [Now](plans/now.md) and the latest [coordination entries](agents-workshop/notes/COORDINATION-LOG.md). Repeat after compaction. Identify the authorized outcome, the part you own, the next action and what must stay intact.
2. Follow the [project map](README.md#how-the-repository-is-organized) to the affected folder’s standard and the shared standards above it. A folder without its own standard inherits the nearest one above it. For game work include [Game](game/STANDARDS.md). Use the [handbook](handbook/STANDARDS.md) for shared practices. Check the source or running game before describing what works today.
3. Before editing, run `git rev-parse --abbrev-ref HEAD` **inside this build**. Stop on an unexpected branch. This checkout uses `development`. Check [who else is working](handbook/workflow.md#working-alongside-other-sessions) before the first edit. For parallel work, declare your scope, take a [checkpoint](archive/STANDARDS.md#between-commits) and reread shared files immediately before patching them.

## Working with Jesse

Recover the [decisions and their reasons](handbook/knowledge.md#how-to-use-a-handoff). Identify the experience Jesse wants, the problem he observed and the solutions he is considering. Treat suggested explanations, numbers and techniques as hypotheses unless Jesse establishes them as requirements. Develop alternatives and test them against the goal. Explain where a suggestion would fail and recommend a better choice when warranted. When you change a recommendation, explain which fact changed it.

One contributor [owns the combined result](handbook/workflow.md#follow-the-change-through-play). Follow a request through the parts that need to agree. Moving a control may affect one screen. Changing what it does can affect the family guide, keyboard input, return to play and saved progress. Jesse should be able to describe the change once.

## Choose the work

Use the current request to set the scope. A plan tells you where work stands. A commit records what was saved. Neither grants permission to start the next item. Treat supplemental material as context unless Jesse changes the assignment.

- **Discuss.** Explore the idea and explain what would make it work. For discussion or read-only requests, answer in chat and leave files alone.
- **Design.** Own the [game design and systems engineering](handbook/game-design.md). Define success from play. Compare alternatives, identify unintended consequences and recommend rules another contributor could implement.
- **Analyze.** Use math or simulation when it can settle a choice. State assumptions, check a counterexample and report what the evidence establishes. Keep authorized experiments in the [workshop](agents-workshop/STANDARDS.md). Design and analysis alone leave gameplay untouched.
- **Review.** Lead with consequential findings, evidence and the smallest effective correction. Keep proposed fixes separate from authorization to apply them.
- **Plan or document.** Follow [Plans](plans/STANDARDS.md) and [Documents](handbook/documents.md). Write each decision where it governs the work. Check what it changes in the active plan and dependent guidance.
- **Implement.** State what would pass. Follow [Code](handbook/code.md) and carry the change through the affected parts. For a combined request, finish every authorized part.

## Decision needed flag

Use the [principles](handbook/principles.md) to resolve routine technical and editorial choices. Jesse decides intended play, feel, priorities, new scope, shared responsibilities, changes to standards or handbook requirements, acceptance and publication. Design agreement, implementation authority and release acceptance are separate. Obtain explicit approval for destructive actions. Jesse makes every commit. Never commit, push or publish on his behalf.

| Decide yourself within the assignment | Jesse decides |
| --- | --- |
| Where an approved animal fits in the existing folder structure. | Should a new kind of animal have its own rules? |
| How to store an agreed achievement. | Which actions count toward the letter streak? |
| How to keep a local file available offline. | Which requirement can change if none of the methods preserves the agreed experience? |

If a decision blocks work, pause only that part. Start with **Decision needed-flag**. Ask the first question that matters, give its consequence and recommend an answer. When authority, scope and dates cannot settle conflicting directions, show both with dates. In a review, explain unresolved choices without stopping independent work. When maintaining a plan, carry the answer and its reason into [the work it governs](plans/STANDARDS.md#keeping-plans-current).

## Writing

Before drafting or revising project text, including proposals in chat, consult [Writing](handbook/writing.md). Start with the answer Jesse needs. Keep the reason, tradeoff and supporting evidence easy to find for someone who missed the conversation.

For a correction that preserves meaning, read the passage in context and check the fact or link. Changing “could” to “will” can commit the team to a feature. For substantive writing, compare the [original sources and terms](handbook/knowledge.md) with the result. Distinguish what Jesse chose, what we recommend, what exists and what was verified. [Try the reader’s task](handbook/writing.md#the-verification-loop-test-the-document-before-finishing) and a nearby case where the answer changes.

## Verify and hand over

Establish the agreed result across the affected parts. Choose a [check that would expose a plausible failure](handbook/verification.md). Use a protected reference if the same mistake could change both sides of the comparison. Check [when independent review matters](handbook/audit.md#when-to-seek-review) and [what finishes the work](handbook/done.md). Lead with any failure or limit that affects Jesse’s next decision.

After edits, [close the session](handbook/workflow.md#ending-a-session). Leave the affected plan accurate, preserve other sessions’ work and record what the next contributor needs. [Plan history](archive/STANDARDS.md) helps recover earlier decisions. Current instructions and plans govern today’s work.
