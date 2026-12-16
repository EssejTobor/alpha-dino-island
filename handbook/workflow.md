---
id: alpha-dino-island-handbook-workflow
version: "0.6.0"
title: Workflow
type: standard
summary: "How to follow a request across the project, coordinate sessions and hand over a checked result."
created: 2026-12-08 6:39 PM EST
updated: 2026-12-15 7:53 PM EST
tags: [handbook, workflow, plans, release, sessions]
related: [alpha-dino-island-handbook-standards, alpha-dino-island-plans-standards]
---

# Workflow

One contributor owns the combined result. Start with the request and [Now](../plans/now.md). Decide what is authorized, what needs to change and what must keep working.

## Working with the user

In contributor instructions, the **user** directs the work. In the game, the **player** operates the controls. Distinguish the grown-up’s task from the child’s when the difference matters.

| Request | What to return |
| --- | --- |
| Review or brainstorm | Explain the findings, alternatives and consequences in conversation. |
| Develop or revise the plan | Maintain the [plans](../plans/STANDARDS.md) as decisions settle. Show what remains open and what it affects. |
| Implement a change | Carry it through the affected files and verification. A plan entry alone leaves the request unfinished. |

Read a [handoff](knowledge.md#how-to-use-a-handoff) in full. Use the [decision rule](../AGENTS.md#decision-needed-flag) for unresolved choices. After an answer, check which other questions still matter.

## From idea to release

1. **Define success.** Describe the family’s or contributor’s starting point, action and expected result. Identify one similar case that should behave differently. Capture a reference before changing anything that must be preserved.
2. **Trace the work.** Find the decision in the actual implementation. Follow its effects across the [map](../README.md#how-the-repository-is-organized). For a rescue, trace the animal, letter result, reward and return to exploration. If the change affects what should persist, follow that same individual through saving and reopening.
3. **Make and check the change.** Follow [Code](code.md) or [Documents](documents.md). Run the applicable [checks](verification.md), consider [independent review](audit.md) and resolve consequential failures. Recheck the combined result against [Done](done.md).
4. **Get the judgment that matters.** Give the user a short way to try the affected experience and say what remains to judge. Keep playtest evidence local. Carry agreed corrections back into the work.
5. **Release after acceptance.** Record why the version was made, what changed including small fixes, checks and limitations under `## <version> — <YYYY-MM-DD>` in the [changelog](../CHANGELOG.md). Update the game version in README text and the affected standards. [Close the items](../plans/STANDARDS.md#closing-an-item) and advance only the agreed work. Publication requires separate authorization.

## Working alongside other sessions

Agree on ownership, separate files and who checks the combined result. Read the [coordination log](../agents-workshop/notes/COORDINATION-LOG.md) on starting, resuming, after context compaction and before touching a shared dependency. Reread each file immediately before editing it. Preserve concurrent work. Append a dated entry for a move, rename, removal or change another contributor relies on. Name the affected files and consequence. Keep earlier entries intact.

## Ending a session

For discussion or read-only work, report in conversation. After edits, keep the active assignment, result, limits and next action accurate in [Now](../plans/now.md) wherever affected. Link detailed evidence from the relevant item. Keep unanswered decisions with the work they block. Update related guidance and revisions.

Record completed working-environment changes separately by date in the changelog. They leave the game version alone. Lead the handoff with any failure affecting the next decision. Say what changed, what the checks establish, what remains untested and what needs the user’s judgment.
