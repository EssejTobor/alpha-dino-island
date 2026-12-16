---
id: builds-alpha-dino-island-agents
version: "0.4.0"
title: Alpha Dino Island
created: 2026-12-06 8:23 AM EST
updated: 2026-12-15 10:46 PM EST
related: []
---

# Alpha Dino Island

A grown-up steers and a child spots dinosaurs and answers letters. Preserve offline play by double-clicking `index.html` with nothing to install.

## Read first

1. On starting or resuming, read the request and the opening of [Now](plans/now.md). Identify what the user has authorized, what comes next and what must stay intact. A discussion can end in chat. Choosing a design, authorizing implementation, accepting a build and publishing it are separate decisions.
2. Use the [project map](README.md#how-the-repository-is-organized), [game standard](game/STANDARDS.md) and the affected folder standards. A folder inherits the nearest standard above it. Check the running version or source before saying what works today. The map also describes intended behavior.
3. Use the [handbook index](handbook/STANDARDS.md) for the work at hand. Follow a change across every affected part. When sharing work, [check the coordination log](handbook/workflow.md#working-alongside-other-sessions) and reread files immediately before editing.

For a handoff or a planning request, recover [what was decided](handbook/knowledge.md) and follow [Plans](plans/STANDARDS.md). Use [Writing](handbook/writing.md) for project text, including proposals in chat. For implementation, state what would pass before changing behavior, follow [Code](handbook/code.md) and choose the [smallest check](handbook/verification.md) that establishes the result. Treat folder checks and previous runs as options, even when a change crosses folders.

## Decision needed flag

Within authorized work, use the [principles](handbook/principles.md) to choose methods, names and placement. Bring the user choices that change the intended experience, priorities, scope, shared responsibilities or organization. The user approves changes to what standards and the handbook require, judges feel, accepts builds, makes every commit and decides when to publish. Within the authorized work, fix wording and links that preserve meaning without asking again. Changing “may” to “must” changes the rule. Obtain explicit authority for destructive actions.

| A contributor can decide | The user decides |
| --- | --- |
| Use the existing species template for an approved addition. | Should the game introduce flight for animals? |
| Choose how to record an agreed rescue. | Should a fallen animal ever become permanently unavailable? |
| Replace a loading method while preserving offline play. | Which requirement can change if none of the available methods work? |

If a choice is open, explain its effect in a review. When the assignment depends on the answer, pause only the affected work. Start the message with **Decision needed-flag**. Ask the first question the others depend on. Show the consequences for a family or contributor and recommend a choice with reasons. If authority, scope and dates cannot resolve conflicting directions, show both with their dates. Keep the decision and reason where they govern the work when recording is in scope.

## Leave work usable

Keep working materials in the [agents workshop](agents-workshop/STANDARDS.md). Create files or folders elsewhere only where a plan or standard provides for them. Keep family saves and private evidence local.

Use [Done](handbook/done.md) and [Audit](handbook/audit.md) to judge completion. Lead with any failure affecting the next decision. For read-only work, answer in chat. After edits, follow [Workflow](handbook/workflow.md#ending-a-session).
