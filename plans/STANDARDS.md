---
id: alpha-dino-island-plans-standards
version: "0.6.0"
title: Plans standards
type: standard
summary: "How to resume an assignment, preserve choices and close work without losing the reasoning behind it."
created: 2026-12-08 5:13 PM EST
updated: 2026-12-15 7:54 PM EST
tags: [standards, plans, now, next, on-hold, questions, release]
related: [alpha-dino-island-plans-now, alpha-dino-island-plans-next, alpha-dino-island-plans-on-hold, alpha-dino-island-plans-questions, alpha-dino-island-handbook-workflow]
---

# Plans standards

A contributor returning without the conversation should be able to name the current assignment, what has been agreed, the next action and anything preventing it.

## How work is done here

| File | Reader’s task |
| --- | --- |
| [Now](now.md) | Resume the current assignment. Open with scope, status, next action, limits and what must stay intact. Identify the target version when relevant and distinguish it from the accepted game. |
| [Next](next.md) | See the roadmap. Distinguish the user’s priorities from a recommended sequence or a longer-term possibility. Link to current work for context. |
| [On hold](on-hold.md) | Locate deferred work and the reason if known. Keep it paused until the user resumes it. |
| [Questions](questions.md) | Resolve choices the user needs to make. Identify what each affects, what can proceed and when a later choice becomes relevant. |

### Planning with the user

For discussion or a read-only review, answer in chat. When asked to maintain a plan, recover the decisions already in force and update the active proposal as the discussion develops. A direction can be settled while the first build still awaits approval. Keep related choices together while the user judges the experience. If the user also requests implementation, follow [Workflow](../handbook/workflow.md).

Preserve what an example establishes. A family asking for room to look around can suggest a density without fixing it. Preserve the goal and compare the options. Keep provisional numbers visibly provisional wherever they recur, including in acceptance conditions. Leave unrelated ideas at their source.

### Writing an item

Give each item a descriptive heading. Use prose, a table or bullets to make the relevant answers easy to find.

- **What** changes for the family or contributor? Where does the work belong and what must remain intact?
- **Why** does it matter? Retain the reason that explains the choice or would justify revisiting it. Mark a missing reason as unknown. Ask only if the answer affects a decision.
- **Done when** describes a result someone can observe, a nearby case that must keep working and what the user needs to judge. Name suggested checks separately from agreed requirements.
- **Evidence so far** for active work gives the date, starting conditions, result and limits. Link available checks or state what remains untested. An experiment with a separate loader cannot establish that the distributed game works.
- **Question** and **What it blocks** explain an unresolved choice and its consequence. Link the affected work and point back from it. For an option, give the condition that would make the choice relevant.

Keep the detailed account in one place. Update the opening, order and affected links together when priorities change. Identify where the user’s answer changes the work. Keep the decision and reason there, then retire the answered question. Give each plan `type: plan` and its own document revision.

### Closing an item

Before the item leaves a plan, preserve useful decisions, reasons and checks where a future change could lose them. Carry remaining work and limits forward. Remove the closed entry and repair dependent links. A historical claim stays dated. Use [Workflow](../handbook/workflow.md#from-idea-to-release) for accepted releases and completed environment work. A small authorized correction can proceed directly without creating a milestone.

## Good enough

The four plans distinguish active, later and paused work from unresolved decisions. An overview can link to an item without maintaining a second assignment. A reader knows what is authorized and what evidence would support completion.

## How we check

Read the opening alone, then compare it with the detailed work and the user’s direction. Check that the accepted version agrees with the changelog. Follow a question to the affected choice and back. Look for answered questions, duplicate instructions and suggestions turned into obligations. Trace a completed item’s lasting lesson to its current home.
