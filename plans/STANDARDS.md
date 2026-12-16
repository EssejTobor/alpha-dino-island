---
id: alpha-dino-island-plans-standards
version: "0.8.1"
title: Plans standards
type: standard
summary: "How to resume an assignment, preserve choices and close work without losing the reasoning behind it."
created: 2026-12-08 5:13 PM EST
updated: 2026-12-16 12:43 AM EST
tags: [standards, plans, now, next, on-hold, questions, release]
related: [alpha-dino-island-plans-now, alpha-dino-island-plans-next, alpha-dino-island-plans-on-hold, alpha-dino-island-plans-questions, alpha-dino-island-handbook-workflow, alpha-dino-island-plans-animal-development, alpha-dino-island-archive-standards]
---

# Plans standards

A contributor returning without the conversation should be able to name the current assignment, what has been agreed, the next action and anything preventing it.

## How work is done here

| File | Reader’s task |
| --- | --- |
| [Now](now.md) | Resume the current assignment. Open with scope, status, next action, limits and what must stay intact. Identify the target version when relevant and distinguish it from the accepted game. |
| [Next](next.md) | See the roadmap. Distinguish the user’s priorities from a recommended sequence or a longer-term possibility. Link to current work for context. |
| [On hold](on-hold.md) | Locate deferred work and the reason if known. Keep it paused until the user resumes it. |
| [Questions](questions.md) | List only decisions that require Jesse’s judgment and block currently authorized work. |
| [Animal development](animal-development.md) | Resume work on the selected animals and check evidence for each one. Wildlife distribution has its own decisions. |

### Planning with the user

For discussion or a read-only review, answer in chat. When asked to maintain a plan, recover the decisions already in force and update the active proposal as the discussion develops. A direction can be settled while the first build still awaits approval. Keep related choices together while the user judges the experience. If the user also requests implementation, follow [Workflow](../handbook/workflow.md).

When a request develops over several turns, keep one account of the decision in the affected item. Start with the experience Jesse wants and [compare the alternatives](../handbook/game-design.md#design-the-experience) while the choice is open. Distinguish Jesse’s priorities from the order a contributor recommends. If Jesse changes the order, check whether any later task still depends on the old sequence.

Preserve what an example establishes. A family asking for room to look around can suggest a density without fixing it. Preserve the goal and compare the options. Keep provisional numbers visibly provisional wherever they recur, including in acceptance conditions. Leave unrelated ideas at their source.

### Writing an item

Give each item a descriptive heading. Use [Writing](../handbook/writing.md#choose-the-opening) to put the reader’s next decision first. Cover the relevant questions in the form that makes them easiest to answer. A short correction can fit in a sentence.

- **What** changes for the family or contributor? Where does the work belong and what must remain intact?
- **Why** does it matter? Retain the reason that explains the choice or would justify revisiting it. Mark a missing reason as unknown. Ask only if the answer affects a decision.
- **Done when** describes a result someone can observe, a nearby case that must keep working and what the user needs to judge. Name suggested checks separately from agreed requirements.
- **Evidence so far** for active work gives the date, starting conditions, result and limits. Link available checks or state what remains untested. An experiment with a separate loader cannot establish that the distributed game works.
- **Questions.** Name the specific authorized step that cannot proceed, explain why Jesse must decide, recommend an answer and link both ways. Continue independent work. When nothing qualifies, write “There are no outstanding decisions requiring Jesse’s attention.”

Contributors decide routine technical details. Keep design hypotheses with the proposal, experimental values beside the implementation and tests, and future creative choices with the work that would make them relevant. A suggested label range can be tested. A permanent change to what happens to a fallen animal needs Jesse’s judgment when that work becomes active.

Keep the detailed account in one place. Update the opening, order and affected links together when priorities change. Identify where the user’s answer changes the work. Keep the decision and reason there, then retire the answered question. Give each plan `type: plan` and its own document revision.

### Keeping plans current

When a document changes, ask what a contributor starting tomorrow would do differently. Follow the answer in the same assignment.

1. **Record the decision once.** Keep the date, authority, scope and reason beside the rule or proposal. Link the source when available. Keep family observations, proposed solutions, accepted decisions and verified behavior distinct. A corrected example changes only what the correction establishes.
2. **Update the affected item.** Keep the relevant part of [Now](now.md) accurate about the assignment, evidence, limits and next action. Link detailed work from its own plan. For parallel work, preserve each session’s separate outcome. A spelling fix can leave every plan accurate.
3. **Follow the consequences.** Check Next for changed order, Questions for decisions that have been answered, On hold for work resumed or deferred and any affected specialist plan. Update only the entries whose meaning changed. Remove obsolete directions or label them as dated evidence. Follow incoming links before retiring a heading.
4. **Check the handoff.** Read the opening and follow its links without the chat. Would a contributor know whether to discuss, test an idea or change the game? Check that the evidence supports that next action. Use [Workflow](../handbook/workflow.md#working-alongside-other-sessions) to coordinate edits and [Plan history](../archive/STANDARDS.md) to recover earlier wording.

For example, a model passing a visual review changes the animal plan. It changes the population plan only if a separate decision links the two. A new playtest that changes the next wildlife experiment belongs in the wildlife item even if no game code changed.

### Closing an item

Before the item leaves a plan, preserve useful decisions, reasons and checks where a future change could lose them. Carry remaining work and limits forward. Remove the closed entry and repair dependent links. A historical claim stays dated. If the plan incorporated original design material, follow the [audit criteria](../handbook/audit.md#when-to-seek-review) before declaring that work complete. Use [Workflow](../handbook/workflow.md#from-idea-to-release) for accepted releases and completed environment work. A small authorized correction can proceed directly without creating a milestone.

## Good enough

The plans distinguish active, later and paused work from unresolved decisions. An overview can link to an item without maintaining a second assignment. A reader knows what is authorized and what evidence would support completion.

## How we check

Read the opening alone, then compare it with the detailed work and the user’s direction. Check that the accepted version agrees with the changelog. For each question, verify that the work is authorized and blocked, then follow the link to the affected choice and back. Look for answered questions, duplicate instructions and suggestions turned into obligations. Trace a completed item’s lasting lesson to its current home.
