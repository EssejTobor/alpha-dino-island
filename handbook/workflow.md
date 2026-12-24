---
id: alpha-dino-island-handbook-workflow
version: "0.10.0"
title: Workflow
type: standard
summary: "How to follow a request across the project, coordinate sessions and hand over a checked result."
created: 2026-12-08 6:39 PM EST
updated: 2026-12-24 10:49 AM EST
tags: [handbook, workflow, plans, release, sessions]
related: [alpha-dino-island-handbook-standards, alpha-dino-island-plans-standards]
---

# Workflow

One contributor owns the combined result. Start with the request and [Now](../plans/now.md). Decide what is authorized, what needs to change and what must keep working.

## Working with the user

The **user** directs the work. The people who use the result may be someone else, and two of them may need different things from it. Say which person you mean when the difference matters. In this game, a grown-up steers and a child finds the letters.

| Request | What to return |
| --- | --- |
| Review or brainstorm | Explain the findings, alternatives and consequences in conversation. |
| Design an experience | Use [Game design and systems engineering](game-design.md) to recommend how it should work for the people using it and identify the tradeoffs. |
| Analyze an idea | Compare predictions with an independent example or measurement. Explain the consequence, limits and what would change the recommendation. |
| Develop or revise the plan | Maintain the [plans](../plans/STANDARDS.md) as decisions settle. Show what remains open and what it affects. |
| Implement a change | Carry it through the affected files and verification. A plan entry alone leaves the request unfinished. |

Read the whole [handoff](knowledge.md#how-to-use-a-handoff) and recover earlier decisions before asking Jesse to repeat them. Use the [decision rule](../AGENTS.md#decision-needed-flag) for a choice the assignment depends on. After an answer, apply it where it changes the work and reconsider which other questions still matter.

## Follow the change through play

The contributor taking the request owns the result across the affected parts, even when others help. A change can work where it was made and break something that depends on it. Start with what the person using the result will notice or be able to do. Follow that through every place that shares the same information, leads to the same destination or remembers what happened. In this game, use the connections below.

| If the request changes… | Follow it through to the result |
| --- | --- |
| What the family can learn | Locate the animal’s name, pronunciation or fact in its source. Check the card, notebook and any other place that uses it. An easier way to read a name should preserve which letter the game accepts. |
| Where the family can go | Follow the route from the player’s starting point through the cue, controls, arrival and return. Check another way in if it shares the same destination. Opening Studio directly and entering from the Visitor Center give the family different ways out. |
| What the player can do | Trace the visible target, the condition that offers an action, input, outcome and return of control. What happens if the player declines, answers incorrectly or moves out of reach? Check the cases the change affects. |
| What the island remembers | Identify the event, the individual and the outing it belongs to. Follow the change through the record, display, departure and reopening. A second way to reach an achievement raises a question about duplicate credit. Find the agreed rule before changing the reward. |

When asked for a design, explain which connections the proposal would change and how to tell whether it worked. When implementation is authorized, carry it through those connections. Start each affected route where the family would enter it. Verify what they can actually do, then identify what only a [family playtest](verification.md#family-playtest) can establish.

## From idea to release

1. **Define success.** Describe where the person using the result starts, what they do and what should happen. Identify one similar case that should behave differently. Capture a reference before changing anything that must be preserved.
2. **Trace the work.** Use the [map](../README.md#how-the-repository-is-organized) and the local standards. Check what the actual files do. Begin a local correction at the error. For a shared decision, follow [everything that depends on it](#follow-the-change-through-play).
3. **Make and check the change.** Follow [Code](code.md) or [Documents](documents.md). Run the applicable [checks](verification.md). Apply the [review criteria](audit.md#when-to-seek-review), resolve consequential failures and repeat the affected checks. Compare the combined result with [Done](done.md).
4. **Get the judgment that matters.** Give the user a short way to try the affected experience and say what remains to judge. Keep playtest evidence local. Carry agreed corrections back into the work.
5. **For a release**, check the integrated candidate and delivery. After Jesse accepts it, record why the version was made, what changed including small fixes, checks and limitations under `## <version> — <YYYY-MM-DD>` in the [changelog](../CHANGELOG.md). Update the game version in README text and the affected standards. [Close the items](../plans/STANDARDS.md#closing-an-item) and advance only the agreed work. Publication requires separate authorization.

## Working alongside other sessions

The contributor responsible for an outcome checks the combined result. Two sessions can use the same file when they own different sections. The [coordination log](../agents-workshop/notes/COORDINATION-LOG.md) says who is changing what. The [plans](../plans/STANDARDS.md) say what to do next.

1. **Find the owners.** Read the latest log entries and the affected plan on starting, resuming, after compaction and before touching a shared dependency. Check the [open local sessions](../archive/STANDARDS.md#between-commits). If both sessions need the same passage, keep one writer on it. The other records evidence or a handoff and continues independent work.
2. **Declare your part.** For parallel edits, start a [checkpoint](../archive/STANDARDS.md#between-commits) with a short topic and the shared documents. Append a dated log entry with that topic, the outcome, the files or sections you own and who checks the combined change. Record a change of ownership promptly. Use a short addendum to correct an earlier entry. Leave prior entries intact.
3. **Protect the other work.** Check for changes before a shared edit. Reread the live file immediately before editing and patch only the intended passage. If a file changed, compare both intentions, preserve compatible edits and refresh the checkpoint after review. A later save can contain an older decision. A commit can include another session’s edits. Check the current text even when Git shows a clean file.
4. **Check the result together.** Reread the affected passages and links after editing. Update [the plans affected by the decision](../plans/STANDARDS.md#keeping-plans-current). If the meaning still conflicts, follow the [decision rule](../AGENTS.md#decision-needed-flag). Keep a move, rename, removal or changed dependency visible to anyone relying on it.

For example, the animal session can update one model’s readiness while the design session studies how often the family sees it. Each owns its own conclusion. If both need the opening of Now, one contributor merges the two links and checks that neither implies approval of the other.

## Ending a session

For discussion or read-only work, answer in chat. After edits, follow the affected result from the request to its source, plan and next action. Update document revisions. Record completed working-environment changes separately by date in the [changelog](../CHANGELOG.md). Leave the game version alone for those changes.

For shared work, append a dated handoff naming the topic, result, check, remaining limit and next owner. Link the plan or decision. Check once more for intervening edits, then [refresh and finish](../archive/STANDARDS.md#between-commits) your topic. Name the plan you updated, or explain why it remains accurate. A local checkpoint does not replace the handoff that future contributors need.

Tell Jesse first about any failure affecting his next decision. Say what changed, what the checks establish, what remains untested and what needs his judgment.
