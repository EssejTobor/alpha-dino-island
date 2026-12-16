---
id: alpha-dino-island-handbook-writing
version: "0.2.0"
title: Writing
type: standard
summary: "How to write for families and contributors, explain a choice and test whether a reader can use it."
created: 2026-12-08 6:39 PM EST
updated: 2026-12-15 7:52 PM EST
tags: [handbook, writing, documentation]
related: [alpha-dino-island-handbook-documents]
---

# Writing

Start with what the reader needs to understand, decide, try or verify. A family and a contributor can need different explanations of the same event. Keep the facts consistent.

## Choose the opening

| Reader’s task | Useful first information |
| --- | --- |
| Help an injured animal | What to look for, which control to use and what a successful rescue looks like. |
| Decide on a new opening | What a child can see from the beach, where the first encounter happens and what should remain peaceful. |
| Investigate a stationary predator | Where to stand, which animal to watch, how long to wait and which part of its behavior to observe. |
| Resume a plan or judge a result | The current outcome, next action and any limit that affects the decision. |

Put the answer in the sentence. Link the source for someone who wants to investigate. Use headings people can find again. Give each idea room. Use a table for comparisons and number steps when order matters. Keep exact labels, filenames, seed values, units and conditions when someone needs them. Give distances in metres and dimensions as side × side. Explain unfamiliar terms on first use.

## Keep the reason that changes the choice

“Move the predator farther away” omits the behavior that prompted the request. A contributor could move it successfully and still leave it frozen. A more useful account follows.

> The opening should let the child watch a moving dinosaur from safety. In 0.11.0 the [tutorial](../game/world/wildlife/habits.js) holds the predator still while the player is safe or more than 18 m away. Moving the animal beyond the gate changes its starting point. Check movement while the player waits at camp and check that approaching still leads to an encounter.

Keep the problem, constraint, decision and effect together. Name which part controls a choice, who uses it and which neighboring behavior should remain independent. Explain a failed approach if a reader might otherwise repeat it. Keep the [strength of each claim](knowledge.md#how-to-use-a-handoff) through the opening, examples and checks.

## Make the boundary clear

Say who acts, under what conditions and what they should observe. Include a nearby case with a different outcome. “Delete a world” needs a way to identify which world. Trying two different seeds could conceal a deletion keyed by seed. Two independent worlds from the same seed would expose it.

Describe the intended outcome before giving implementation advice. For results, distinguish the threshold from the observation, include the version and conditions, and say what remains uncertain. A child answering with the first letter highlighted leaves open whether they can identify it by sound.

## Check the writing through use

For a small correction, read the passage in context and verify the affected fact or link. For substantial writing, try the reader’s task without the chat. Can they explain the reason, take the next action and handle a similar case where the answer changes? Compare with the original for omitted limits or invented obligations. If a message explains a consequential point better, improve the document. Recheck the affected example, links and acceptance conditions.
