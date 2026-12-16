---
id: alpha-dino-island-handbook-verification
version: "0.4.0"
title: Verification
type: standard
summary: "How to test plausible failures, protect comparisons and distinguish software behavior from a family’s experience."
created: 2026-12-08 6:39 PM EST
updated: 2026-12-15 7:59 PM EST
tags: [handbook, verification, checks, playtest]
related: [alpha-dino-island-handbook-done]
---

# Verification

Ask how a change could appear to succeed while missing its purpose. Choose a check that would expose that mistake. Keep the starting state, expected result, action, observation and limits together. Record the version, date and conditions that affect the comparison. Use a protected reference when the same mistake could change both sides. See [Audit](audit.md) for when another contributor can help.

## Who checks what

| Work | Applicable checks |
| --- | --- |
| Discussion or review | Verify claims at their source. Report in chat. |
| Document correction | Read in context and check the affected fact, links and revision. |
| Change to a shared practice | Use the [documentation checks](#documentation-checks) and try an ordinary request that relies on the change. |
| Tool | Repeat with known input and separate output. Confirm originals and earlier results survived. |
| Game change | Run the [offline opening check](#the-game-opens-and-plays), exercise affected routes and compare what must stay the same. |
| Release | Check the integrated copy, versions, credits, documentation, remaining limits and affected routes. The user playtests and accepts the candidate. |

Contributors perform the technical checks. Keep substantial results and test worlds in [local checks](../agents-workshop/STANDARDS.md). Distinguish a simulation, an earlier report, a fresh browser run and a family observation.

## The game opens and plays

With the network unavailable, open `index.html` directly in Chrome and Edge. Start a new world, reach a letter question, enter an answer, check the result and return to play without errors. For delivery, repeat from a clean portable copy and check the assets loaded on the affected routes. Name any untested environment.

## Same seed, same world

Before a change that should preserve generation, record seed 42 at camp, the helipad and Heron Lake. Compare screenshots and resident identities and positions under matching settings afterwards. Control the viewpoint, elapsed time, browser, viewport and rendering conditions. Explain any difference. If an intentional change moves animals, retain the old comparison and check unchanged terrain and landmarks separately.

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

- Compare the [project map](../README.md#how-the-repository-is-organized) and the folders both ways, accounting for repeated groups. Check approved empty folders for `.gitkeep` and identify the governing standard for each area.
- Check [headers and revisions](documents.md#metadata), unique IDs, related IDs and links to files and headings. Look for obsolete terms and competing versions of the same rule in active guidance. Preserve dated history.
- Check each shared standard’s three sections. Match each consequential condition to a check with an observable result. Check [plans](../plans/STANDARDS.md#how-we-check) against the actual scope and permission.
- Try the reader’s task from its usual entry point. Compare the answer with the source. Include a nearby exception. Repair misleading instructions and rerun the affected check.
