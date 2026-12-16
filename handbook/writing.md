---
id: alpha-dino-island-handbook-writing
version: "0.3.0"
title: Writing
type: standard
summary: "How to explain a decision to Jesse, preserve its meaning for a contributor and verify that each reader can use the account."
created: 2026-12-08 6:39 PM EST
updated: 2026-12-15 11:52 PM EST
tags: [handbook, writing, documentation]
related: [alpha-dino-island-handbook-documents]
---

# Writing

Write so Jesse can make a decision and someone who missed the conversation can carry it out for the right reason. Both readers need the same explanation. Give them a common starting point, then let each go as deep as the work requires.

For project proposals, including proposals in chat, write as the person responsible for the technical work explaining it to the person responsible for the game. Do the analysis. Explain its consequence in ordinary language. Recommend a course of action and make it easy to challenge. A reader should never have to interpret a table of measurements or read code to discover your recommendation.

## Choose the opening

Before drafting, identify what the reader came to understand, decide, do or verify. Read the request, relevant decisions, corrections and source material. Establish what the family should experience and what someone needs to know to judge it.

| Reader’s task | What belongs first |
| --- | --- |
| Learn to play | What the player sees, which control to use and what happens next. |
| Decide whether to try a design | What happens to the family today, what you recommend changing, why it helps and the most important cost or uncertainty. |
| Review an experiment | What you compared, what changed, what that establishes and what still needs a playtest. |
| Resume a plan | The intended outcome, current position, next action and any decision that prevents it. |
| Implement an agreed change | The behavior to preserve or change, who owns it and how to recognize success. |
| Investigate a fault | A reproducible starting point, the action, the expected behavior and what happened instead. |

For a design review, write the opening so Jesse can stop there and explain the decision to someone else. If he needs to approve something, name exactly what approval covers. If a limitation could reverse the recommendation, put it beside the recommendation.

For example, a report on wildlife might begin this way.

> A child can point out a healthy dinosaur and still have no letter to answer. I recommend trying an optional **Identify** action on the current island first. In the simulation, that gave the child more chances to play than moving the animals did. The family still needs to judge whether stopping to answer feels fun or interrupts the walk.

That gives Jesse a choice. A developer can then follow the evidence to learn how the test counted an opportunity and which animals qualify.

## Give readers a way into the detail

Use a heading someone could find by looking for their question. The first sentence under it should still make sense to someone who followed a direct link. Put the answer in the sentence. Use the link for evidence, instructions or further investigation.

Develop the reasoning in the order a reader needs it. Start with the experience. Explain why the problem occurs, which alternatives matter and how the proposed change affects the experience. Give the evidence and its limits. Put implementation details and instructions for reproducing the work where a contributor can reach them directly.

A short opening can support a substantial document. Keep the detail that explains a decision or lets someone act. Remove abandoned discussion, drafting history and repetition unless an earlier failure explains why a tempting approach would fail again. A separate technical document makes sense when the procedure or evidence needs maintenance independently of the decision. Link both ways and keep each fact in one authoritative place.

Use familiar words. Define unfamiliar terms at first use. Keep the same name for the same thing across the game, plans and handbook. Explain distinctions where they change the answer. A dinosaur can exist in a saved world, be visible from a trail, or be close enough to interact with. Counting one of these cannot establish the other two.

Use prose for reasoning, tables for comparisons, bullets for independent points and numbered steps when order matters. Keep exact controls, filenames, commands, seed values and tolerances where someone needs them. Give distances in metres and dimensions as side × side. Use a diagram when the arrangement matters and give its conclusion in words.

## Keep the reason that changes the choice

For a consequential choice, keep the problem, constraint, recommendation and consequence together. Compare reasonable options against the same goal. Explain why you favour one, what the family gives up and what evidence would change your mind.

Jesse may describe an experience and suggest a fix in the same sentence. Recover the experience first. Treat the suggested method or number as a hypothesis unless he has settled it. Test it, point out a conflict or propose a better way to achieve the goal. Preserve an explicit decision even when you would have chosen differently.

For example, moving a predator farther from camp can preserve a peaceful start and still leave a child staring at a motionless animal. A useful proposal explains why the child needs to see it moving safely. A useful check has the grown-up wait at camp to observe it, then approach to check whether an encounter remains possible.

When you use a source, preserve the relationships that make it useful. A child needs time to recognize an animal, tell the grown-up and wait for a response. More sightings can shorten that time. Explain the sequence before presenting a count. When a reason is unknown, say so. Identify your interpretation and the evidence behind it. Keep quotations exact, mark omissions and distinguish a quotation from a paraphrase or proposed wording.

## Explain how the parts depend on one another

Explain which part makes a choice, which other parts use it, what must change together and what stays independent. Name a failure that would reveal a broken connection.

For example, a pronunciation belongs with the animal. The question card and notebook both present it. A correction needs one source and a check in both places. Changing the layout of the notebook should leave the spoken name and letter answer alone. If either display changes to use a shortened name, the child still needs to recognize which dinosaur the question concerns.

Give each presentation a purpose. A control label helps a grown-up act now. A family guide explains what will happen. A contributor’s note explains which behavior a replacement control must preserve. Check that all three give compatible answers.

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

Report the measured value separately from the threshold, the units and the precision of the measurement. A label rounded to 27 m cannot establish whether an animal was within a 27 m limit. A child answering with the first letter highlighted leaves open whether they can identify it by sound. Use [Verification](verification.md) to choose the smallest check that answers the question.

## Check the writing through use

For a small correction, read the passage in context and verify the affected fact or link. For substantial writing, do the following before handing it over.

1. Read the opening alone. Can Jesse explain the problem, recommendation, consequence, evidence limit and next decision without knowing the implementation?
2. Follow the document as a contributor arriving without the chat. Locate what to do, why, what must survive and how to check it. Try a nearby case where the answer changes.
3. Compare the account with the original request, corrections, observations and [decisions](knowledge.md#how-to-use-a-handoff). Look for missing reasons, stronger claims, examples turned into obligations and authority the user never gave.
4. Check the opening, affected examples, links, plan entries and acceptance conditions together. Preserve dated findings and make clear when they have been superseded. If a chat message explains a consequential point better, improve the document and repeat the affected check.

Keep the active choice and next action in [Plans](../plans/STANDARDS.md). Follow [Documents](documents.md) for identity and revisions and [Audit](audit.md) when independent review would help. The reader needs the resulting explanation and any remaining limitation. Leave the drafting process out of it.
