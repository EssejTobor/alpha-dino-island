---
id: alpha-dino-island-handbook-verification
version: "0.5.0"
title: Verification
type: standard
summary: "How to test plausible failures, protect comparisons and distinguish software behavior from a family’s experience."
created: 2026-12-08 6:39 PM EST
updated: 2026-12-15 10:46 PM EST
tags: [handbook, verification, checks, playtest]
related: [alpha-dino-island-handbook-done]
---

# Verification

Check in source when it settles the question. Otherwise try the changed behavior and its immediate dependencies once in Google Chrome, offline for the game. Stop on success. Expand for a failure or a specific remaining risk. Use another browser only by user request, for a browser-specific problem or for an agreed release requirement.

## Who checks what

| Work | Applicable checks |
| --- | --- |
| Discussion or review | Verify claims at their source. Report in chat. |
| Document correction | Read in context and check the affected fact, links and revision. |
| Change to a shared practice | Try an ordinary request against the affected [guidance](#documentation-checks). |
| Tool | Use known input. Protect originals and previous results. |
| Game change | For the Studio exit, enter from the Visitor Center, choose **Back to game**, then **Resume**. Confirm the same outing continues in place. Stop there. |
| Release | Check the integrated copy, versions, credits, documentation, remaining limits and affected routes. The user playtests and accepts the candidate. |

Reserve full comparisons for broad effects, major milestones and releases. Use a protected reference if the same error could affect both sides. A brief result and any material limit usually suffice. Save [local evidence](../agents-workshop/STANDARDS.md) only when needed. Distinguish prior results, simulations, browser checks and family observations.

## The game opens and plays

For launch changes, open `index.html` directly offline and start a world. For the letter loop, answer a question and confirm the result and return to play. Use a clean portable copy when delivery is at risk or under review.

## Same seed, same world

Only compare seeded worlds when generation or repeatability is at risk. Match the seed and settings and compare the affected features. For a broad comparison, seed 42 at camp, the helipad and Heron Lake provides familiar landmarks. Compare resident identities and positions for placement, matched views for visible differences. Explain unexpected changes.

For a claim across worlds, include a contrasting and an unfamiliar seed. Record the route, sample size, settings, exceptions and what the measurement misses. Changing one variable at a time helps distinguish an effect of layout from one of visibility.

## Follow the affected routes

| Claim | What would expose a false success? |
| --- | --- |
| Encounters are spread out | Compare actual turns and walks through varied cover. Count simultaneous threats, groups, overlaps and gaps between playable questions. A static line of sight can include a healthy animal with no question. |
| An animal moves convincingly | Watch from safety and on approach. Inspect position, gait, foot contact and clearance during turns. Idle animation can play while the animal stays fixed. |
| A rescue works | Compare the same individual before and after. Check the wrong-answer case, return of control, reward and condition after leaving. A score change proves only part of the result. |
| A save survives | Record the expected individual and progress before saving. Fully restart the browser offline and compare. Try an interrupted write. Check that a failure is visible and the last good checkpoint remains usable. When testing deletion, cancel first, then confirm and reopen. Check a second world and any exported copy. |
| An editor predicts play | Compare map and starting scene before movement. An independent known location can expose a shared coordinate error. Check that exploring a test copy leaves family saves unchanged. |
| A change preserves performance | Compare the same route, hardware and quality. Inspect long frames during first visits and growth after repeated crossings as well as average speed. |

Choose cases that apply to the version under test. Examples of future features do not establish that they ship today.

## Family playtest

Give the family a starting point and let them try it before explaining the desired reaction. What does the child notice? Can they distinguish a grazer needing help from a stunned hunter? Does the grown-up have time to talk? Record what they did or said, the help given and what remains uncertain. Correct input alone cannot establish learning. Keep identifying details and playtest material private.

## Documentation checks

Select by what changed. A wording fix needs only the affected passage, fact or link.

- Compare the [project map](../README.md#how-the-repository-is-organized) and the folders both ways, accounting for repeated groups. Check approved empty folders for `.gitkeep` and identify the governing standard for each area.
- Check [headers and revisions](documents.md#metadata), unique IDs, related IDs and links to files and headings. Look for obsolete terms and competing versions of the same rule in active guidance. Preserve dated history.
- Check each shared standard’s three sections. Match each consequential condition to a check with an observable result. Check [plans](../plans/STANDARDS.md#how-we-check) against the actual scope and permission.
- Try the reader’s task from its usual entry point. Compare the answer with the source. Include a nearby exception. Repair misleading instructions and rerun the affected check.
