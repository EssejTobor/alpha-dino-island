---
id: alpha-dino-island-handbook-writing
version: "0.4.0"
title: Writing
type: standard
summary: "How to explain a decision to Jesse, preserve its meaning for a contributor and verify that each reader can use the account."
created: 2026-12-08 6:39 PM EST
updated: 2026-12-16 12:14 AM EST
tags: [handbook, writing, documentation]
related: [alpha-dino-island-handbook-documents]
---

# Writing

Write so Jesse can make a decision and someone who missed the conversation can carry it out for the right reason. Both readers need the same explanation. Give them a common starting point, then let each go as deep as the work requires.

For project proposals, including proposals in chat, write as the person responsible for the technical work explaining it to the person responsible for the game. Do the analysis. Explain its consequence in ordinary language. Recommend a course of action and make it easy to challenge. A reader should never have to interpret a table of measurements or read code to discover your recommendation.

## Choose the opening

Before drafting, decide what the reader should be able to understand, choose, do or check. Read the request, corrections and [governing sources](knowledge.md#how-to-use-a-handoff). If two readings would lead to different work, look for the decision that settles it. Bring Jesse only the [choice that still needs his judgment](../AGENTS.md#decision-needed-flag).

“Write up the Studio exit” can mean several things. The opening should answer the question the reader actually has.

| Reader’s task | A useful opening |
| --- | --- |
| Get back to play | If you opened Studio from the Visitor Center, choose **Back to game**, then **Resume** on the island. |
| Judge a proposed change | If the browser keeps Studio open, the grown-up has to remember which tab to find after dismissing a message. I’d keep the directions beside **Back to game** until they leave. That costs space on a small screen. |
| Investigate a failure | Enter Studio from the Visitor Center. Choose **Back to game**, then **Resume**. Compare the outing and position with the ones you left. Open Studio directly and check that the return button stays hidden. |

The middle row illustrates a proposal. The [Studio code](../agents-workshop/tools/dinosaur-studio.js) currently uses an alert if the tab stays open. The family would need to try the alternative to judge whether the extra directions help.

For a design review, lead with what happens to the family today, what you recommend, why and the strongest drawback. State what the evidence can establish and exactly what approval would cover. Jesse should be able to stop there and explain the choice to someone else.

For a plan, give the outcome, current position, next action and anything preventing it. For a standard, explain which decisions belong together and why. For a review, lead with the finding that most affects the next decision. Say what you examined, what went wrong, who it affects and what would settle it. If nothing material failed, say what the check covered and where it stopped.

## Give readers a way into the detail

Use a heading someone could find by looking for their question. The first sentence under it should still make sense to someone who followed a direct link. Put the answer in the sentence. Use the link for evidence, instructions or further investigation.

Develop the reasoning in the order a reader needs it. Start with the experience. Explain why the problem occurs, which alternatives matter and how the proposed change affects the experience. Give the evidence and its limits. Put implementation details and instructions for reproducing the work where a contributor can reach them directly.

A short opening can support a substantial document. Keep the detail that explains a decision or lets someone act. Remove abandoned discussion, drafting history and repetition unless an earlier failure explains why a tempting approach would fail again. A separate technical document makes sense when the procedure or evidence needs maintenance independently of the decision. Link both ways and keep each fact in one authoritative place.

Use familiar words. Define unfamiliar terms at first use. Keep the same name for the same thing across the game, plans and handbook. Use [shared terms](knowledge.md#terms-and-distinctions) when a distinction recurs. Explain distinctions where they change the answer. A dinosaur can exist in a saved world, be visible from a trail, or be close enough to interact with. Counting one of these cannot establish the other two.

Use prose for reasoning, tables for comparisons, bullets for independent points and numbered steps when order matters. Keep exact controls, filenames, commands, seed values and tolerances where someone needs them. Give distances in metres and dimensions as side × side. Use a diagram when the arrangement matters and give its conclusion in words.

## Keep the reason that changes the choice

For a consequential choice, keep the problem, constraint, recommendation and consequence together. Compare reasonable options against the same goal. Explain why you favour one, what the family gives up and what evidence would change your mind.

Jesse may describe an experience and suggest a fix in the same sentence. Recover the experience first. Treat the suggested method or number as a hypothesis unless he has settled it. Test it, point out a conflict or propose a better way to achieve the goal. Preserve an explicit decision even when you would have chosen differently.

“Make it easier to get back” gives a contributor a direction. Here is an example of how to explain the reason to someone designing a replacement.

> The grown-up opened Studio to show the child a dinosaur. When they finished, they had to find the island among the browser tabs. Opening the island again could start a different outing. Whatever control we use, the family needs to recognize the way back and continue the outing they left.

The last sentence explains what should survive a change of controls. A [check of the return](verification.md#follow-the-affected-routes) can establish continuity. To learn whether the control is easy to find, let the family try it without pointing it out.

When you use a source, preserve the relationships that make it useful. A child needs time to recognize an animal, tell the grown-up and wait for a response. A fast pass might show several animals without leaving time to stop. Explain the sequence before presenting a count. When a reason is unknown, say so. Identify your interpretation and the evidence behind it. Keep quotations exact, mark omissions and distinguish a quotation from a paraphrase or proposed wording.

## Explain how the parts depend on one another

Explain which part makes a choice, which other parts use it, what must change together and what stays independent. Name a failure that would reveal a broken connection.

For example, a pronunciation belongs with the animal. The question card and notebook both present it. A correction needs one source and a check in both places. Changing the layout of the notebook should leave the spoken name and letter answer alone. If either display changes to use a shortened name, the child still needs to recognize which dinosaur the question concerns.

### When the same idea appears in several places

Give each presentation a purpose. A control label helps a grown-up act now. A family guide explains what will happen. A contributor’s note explains which behavior a replacement control must preserve. Check that all three give compatible answers. Someone following a direct link may have missed an earlier explanation. Give them the context they need where they arrive.

When connecting two subjects, say what the reader learns from seeing them together. A pronunciation on a question card helps the grown-up read a name aloud. Seeing it again in the notebook lets the family practise without waiting for another encounter. That relationship should survive a change in where the notebook opens.

## Make the boundary clear

Say who acts, under what conditions, what they should observe and which exception changes the outcome. Specify a method when it protects an agreed constraint, determines the result or lets someone repeat a check. Leave routine choices to the contributor.

For example, two saved outings can share a seed. To test deletion, create two outings from the same seed, rescue a dinosaur in only one, delete the other and reopen the survivor. Its rescue must remain. Two different seeds could conceal a deletion that wrongly treats a seed as the identity of a save.

Keep claims at the strength their sources support.

| Claim | What to establish |
| --- | --- |
| Decision | Who chose it, when, the reason given and what the choice covers. |
| Proposal | What would change and whose judgment or approval is still needed. |
| Assumption | What the reasoning relies on and how a different value might change it. |
| Implementation | Which version or identifiable working state contains the behavior. |
| Observation | What happened, under which conditions and when. |
| Inference | What the evidence suggests, its limits and what would settle the uncertainty. |

Use ordinary sentences when the distinction is already clear. Keep it intact in headings, summaries and chat. A simulation can estimate opportunities to answer. Only observing a family can tell us which ones a child noticed or enjoyed.

If sources disagree, compare their dates, subject, authority and scope. A plan and a released game can describe different states. Follow the [decision rule](../AGENTS.md#decision-needed-flag) for a conflict that remains. State what the unresolved choice blocks and what can proceed.

## Make the result independently checkable

Describe a plausible failure that could pass the obvious check. Give the starting conditions, action and observable result that expose it. Use the approved reference or earlier state when something must remain unchanged. If the same mistake could change both the result and its expected value, take the expectation from an independent source.

For example, the game and world editor can agree perfectly while both placing the same species at every lake. Test the rule against a new world in which that species is ineligible. Its appearance would expose the exception even if both screens agree.

Report the measured value separately from the threshold, the units and the precision of the measurement. Suppose a proposed action works up to and including 27 m and the display rounds to the nearest metre. At 27.0 m and 27.4 m both labels would read “27 m”. Only the first should offer the action. Those are predictions. To report a result, check the actual distance, label and action together.

A child answering with the first letter highlighted leaves open whether they can identify it by sound. Use [Verification](verification.md) to choose the smallest check that answers the question.

## Keep the explanation current

When a decision changes, update the passage that will guide someone’s next action. Trace its effect on examples, instructions and acceptance conditions. Preserve dated findings and say when a new version or a different question limits their use. Keep agreed future work in [Plans](../plans/STANDARDS.md) until it takes effect.

If a reader could follow a summary and do the wrong thing, correct the summary. A qualification hidden in a technical note cannot rescue an inaccurate opening.

## Check the writing through use

For a small correction, read the passage in context and verify the affected fact or link. For substantial writing, do the following before handing it over.

1. Read the opening alone. Can the intended reader answer the question they came with? For a proposal, can Jesse explain the choice, consequence, evidence limit and next decision?
2. Follow the document as a contributor arriving without the chat. Locate what to do, why, what must survive and how to check it. Try a nearby case where the answer changes.
3. Compare the account with the original request, corrections, observations and [decisions](knowledge.md#how-to-use-a-handoff). Look for missing reasons, stronger claims, examples turned into obligations and authority the user never gave.
4. Follow the links from the usual starting point and check the [document conventions](documents.md). If a chat message explains a consequential point better, improve the document and repeat the affected check.

Use [Audit](audit.md#when-to-seek-review) to decide when someone else should try the task. The reader needs the resulting explanation and any remaining limitation. Leave the drafting process out of it.
