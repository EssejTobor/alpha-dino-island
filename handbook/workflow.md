---
id: alpha-dino-island-handbook-workflow
version: "0.8.0"
title: Workflow
type: standard
summary: "How to follow a request across the project, coordinate sessions and hand over a checked result."
created: 2026-12-08 6:39 PM EST
updated: 2026-12-15 11:55 PM EST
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
| Design an experience | Use [Game design and systems engineering](game-design.md) to recommend how play should work and identify the tradeoffs. |
| Analyze an idea | Compare predictions with an independent example or measurement. Explain the consequence, limits and what would change the recommendation. |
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

The contributor responsible for an outcome checks the combined result. Two sessions can use the same file when they own different sections. The [coordination log](../agents-workshop/notes/COORDINATION-LOG.md) says who is changing what. The [plans](../plans/STANDARDS.md) say what to do next.

1. **Find the owners.** Read the latest log entries and the affected plan on starting, resuming, after compaction and before touching a shared dependency. Check the [open local sessions](../archive/STANDARDS.md#between-commits). If both sessions need the same passage, keep one writer on it. The other records evidence or a handoff and continues independent work.
2. **Declare your part.** For parallel edits, start a [checkpoint](../archive/STANDARDS.md#between-commits) with a short topic and the shared documents. Append a dated log entry with that topic, the outcome, the files or sections you own and who checks the combined change. Record a change of ownership promptly. Use a short addendum to correct an earlier entry. Leave prior entries intact.
3. **Protect the other work.** Check for changes before a shared edit. Reread the live file immediately before editing and patch only the intended passage. If a file changed, compare both intentions, keep the newer work and refresh the checkpoint after review. A commit can include another session’s edits. Check the current text even when Git shows a clean file.
4. **Check the result together.** Reread the affected passages and links after editing. Update [the plans affected by the decision](../plans/STANDARDS.md#keeping-plans-current). If the meaning still conflicts, follow the [decision rule](../AGENTS.md#decision-needed-flag). Keep a move, rename, removal or changed dependency visible to anyone relying on it.

For example, the animal session can update one model’s readiness while the design session studies how often the family sees it. Each owns its own conclusion. If both need the opening of Now, one contributor merges the two links and checks that neither implies approval of the other.

## Ending a session

For discussion or read-only work, answer in chat. After edits, follow the affected result from the request to its source, plan and next action. Update document revisions. Record completed working-environment changes separately by date in the [changelog](../CHANGELOG.md). Leave the game version alone for those changes.

For shared work, append a dated handoff naming the topic, result, check, remaining limit and next owner. Link the plan or decision. Check once more for intervening edits, then [refresh and finish](../archive/STANDARDS.md#between-commits) your topic. Name the plan you updated, or explain why it remains accurate. A local checkpoint does not replace the handoff that future contributors need.

Tell Jesse first about any failure affecting his next decision. Say what changed, what the checks establish, what remains untested and what needs his judgment.
