---
id: alpha-dino-island-handbook-knowledge
version: "0.4.0"
title: Knowledge
type: standard
summary: "How to recover the meaning of a request, preserve decisions and tell apart things that are easily confused."
created: 2026-12-15 7:52 PM EST
updated: 2026-12-24 10:49 AM EST
tags: [handbook, knowledge]
related: [alpha-dino-island-handbook-standards]
---

# Knowledge

People often describe a problem and suggest a fix in the same breath. Record both and keep them apart. The problem tells the next contributor what any solution has to achieve. The fix is one way to get there, unless the person has settled on it.

Suppose a player says, “Loading takes forever. Maybe make the textures smaller.” If the wait comes from reading the save file, smaller textures make the game look worse and load no faster. A contributor who knows only “shrink the textures” can’t notice that.

## How to use a handoff

Read the whole request, including annotations, pictures, qualifications and later corrections. Recover earlier decisions from the affected plan and standard. Follow [the decision rule](../AGENTS.md#decision-needed-flag) if the sources still leave a choice that matters now.

For each connected change, separate what the user chose from possible methods, current behavior and results. Preserve the date, scope and supplied reason for a consequential decision. A later change to one priority can leave the rest intact. Quoting a suggestion, adding it to a plan or committing the file leaves it a suggestion. If the reason is missing, say so. Identify any inference and its basis.

A single account can answer several questions with different degrees of certainty. Suppose a teammate says, “New players give up during the tutorial. We tried letting them skip it, and more of them reached level two that week.”

| Question | What the account supports |
| --- | --- |
| What outcome matters? | New players should keep playing. The teammate hasn’t said why they give up. |
| Why look beyond the obvious measure? | Skipping the tutorial gets a player to level two sooner. The count could rise even if they then quit because they never learned the controls. That is our inference. The teammate didn’t say it. |
| What did the trial establish? | More new players reached level two during one week. Something else about that week could explain it. |
| What remains to decide or test? | Did the players who skipped keep playing? Will the skip option stay? The teammate described a trial and hasn’t announced a decision. |

Work through one connected change at a time. A single paragraph can settle a purpose, suggest a method, illustrate the wording and leave another choice open. Keep the purpose beside the work it explains. Carry the suggested method and wording as options. Identify which part actually depends on the open choice. Check what a later contributor would think your wording rules out.

**Check both directions.** From the original, find each material decision, limit and reason in the resulting work. From the work, trace each requirement, example and claim of success back to its source. Look especially at acceptance conditions where a suggestion could become mandatory. Carry corrections through the dependent instructions and checks. For a request that includes implementation, follow the change through to [the finished work](workflow.md#from-idea-to-release).

When incorporating a substantial original design, use the [integration audit](audit.md#integration-audit). Keep originals available until an [authorized move](../archive/STANDARDS.md#original-handoffs).

### What the original establishes

Ask what the source was meant to settle. A list of favourite levels can tell an artist which ones to polish first. It says nothing about the order to play them in. A mockup approved for the layout of a settings screen can contain made-up default values. Keep the approved layout. Get the defaults from the person or system responsible for them.

When a correction arrives, find the next place someone could still act on the old advice. Check the summary, open question, example and test as well as the detailed instruction. If the team drops an old file format, a test that still expects it to open will send the next programmer to put it back. Keep the old result dated and change what the next check asks.

When substantial original material exists only in chat and later work depends on the exact wording, keep the relevant passage with its date and context in an authorized [workshop note](../agents-workshop/STANDARDS.md). Respect privacy. A routine correction needs only the corrected account. For unfinished integration, leave a link to the source, the last point checked and the remaining question in [Now](../plans/now.md).

## Where knowledge belongs

| If the next contributor needs… | Keep it here |
| --- | --- |
| The purpose and a way into the project | [README](../README.md) |
| Authority and working practices | [AGENTS.md](../AGENTS.md) and the [handbook](STANDARDS.md) |
| Lasting behavior, its reason and a check | The standard shared by the affected parts. Keep what is true of only one thing [with that thing](../game/world/wildlife/STANDARDS.md). |
| An active choice, promising alternative, later work or a question | [Plans](../plans/STANDARDS.md). Keep a possibility with the investigation that raised it until it matters to a decision. |
| Evidence, original examples or measurements | [Workshop](../agents-workshop/STANDARDS.md). Keep private material local. Summarize conditions and limits for readers without the files. |
| What changed and when | [Changelog](../CHANGELOG.md) |

Before adding a lesson to the handbook, try the reasoning on a different project. If it still holds, state the principle in the guide for that subject with an example that would make sense there. If it depends on a fact about this project, keep it with the part of the project it describes.

Link to a source when available. For an authorized change based on a decision made only in conversation, preserve the substance and reason in the affected work. Keep exact wording when the words themselves matter. Leave out unrelated discussion and private details. Before closing a plan item, move any lasting lesson to the place where a future edit could undo it.

## Terms and distinctions

Two people can use the same word, mean different things and never notice. When that would change the work, give a case where the meanings come apart. Keep a project’s own terms with the work they describe. This game’s terms are in [Game](../game/STANDARDS.md#terms). The distinctions below turn up in many projects.

| Distinction | A case that separates them |
| --- | --- |
| A type, one instance and a group | Two enemies can share a type and patrol together. Damaging one leaves the other unhurt. The type’s name can’t tell you which one was hit. |
| What exists and what someone notices | An error message can be on screen while the user looks somewhere else. A log showing that it appeared can’t tell you whether anyone read it. |
| A shared start and a separate history | Two saves can begin from the same level file. Deleting one should leave the other’s progress intact. |
| A condition now and a permanent one | A server that doesn’t respond may be restarting or shut down for good. One failed request can’t tell you which. |
