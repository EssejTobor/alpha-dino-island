---
id: alpha-dino-island-handbook-verification
version: "0.7.0"
title: Verification
type: standard
summary: "How to test plausible failures, protect comparisons and distinguish software behavior from a family’s experience."
created: 2026-12-08 6:39 PM EST
updated: 2026-12-16 12:12 AM EST
tags: [handbook, verification, checks, playtest]
related: [alpha-dino-island-handbook-done]
---

# Verification

Ask how a change could appear to succeed while missing its purpose. Choose a check that would expose that mistake. Keep the starting state, expected result, action, observation and limits together. Record the version, date and conditions that affect the comparison. Use a protected reference when the same mistake could change both sides. See [Audit](audit.md#when-to-seek-review) for when another contributor should investigate.

**Choose by consequence.** Start with the agreed outcome and what must survive. Check the decision and each affected use. Use the least expensive evidence that could expose a real mistake. If a change to the input handling for a letter card also affects closing a menu, check both. A change to the spelling of a word in the guide can usually be settled in the source.

Use the local standards to identify required outcomes. Select checks that bear on those outcomes. Extend the comparison when an earlier failure or a shared dependency exposes a gap. Keep a release check tied to the integrated candidate.

## Who checks what

| Work | Applicable checks |
| --- | --- |
| Discussion or review | Verify claims at their source. Report in chat. |
| Document correction | Read in context and check the affected fact, links and revision. |
| Change to a shared practice | Use the [documentation checks](#documentation-checks) and try an ordinary request that relies on the change. |
| Tool | Repeat with known input and separate output. Confirm originals and earlier results survived. |
| Game change | Check the affected routes and what must stay the same. Use the [offline opening check](#the-game-opens-and-plays) for launch, the letter loop and delivery. |
| Release | Check the integrated copy, versions, credits, documentation, remaining limits and affected routes. The user playtests and accepts the candidate. |

Contributors perform the technical checks. Keep substantial results and test worlds in [local checks](../agents-workshop/STANDARDS.md). Distinguish a simulation, an earlier report, a fresh browser run and a family observation.

## The game opens and plays

Use Chrome for routine browser checks. For a change to one interaction, try it with its immediate dependencies and stop when the result is established. Use another browser for a browser-specific issue, an explicit request or an agreed release requirement. The [game standard](../game/STANDARDS.md#good-enough) identifies supported browsers. Report only the environments actually checked.

With the network unavailable, open `index.html` directly in Chrome. Start a new world, reach a letter question, enter an answer, check the result and return to play without errors. For delivery, repeat from a clean portable copy and check the assets loaded on the affected routes. Name any untested environment.

## Same seed, same world

For a comparison that depends on preserving generation, protect the earlier state before making the change. For the full island comparison, record seed 42 at camp, the helipad and Heron Lake. Compare screenshots and resident identities and positions under matching settings afterwards. Control the viewpoint, elapsed time, browser, viewport and rendering conditions. Explain any difference. If an intentional change moves animals, retain the old comparison and check unchanged terrain and landmarks separately.

For a claim across worlds, include a contrasting and an unfamiliar seed. Record the route, sample size, settings, exceptions and what the measurement misses. Changing one variable at a time helps distinguish an effect of layout from one of visibility.

## Follow the affected routes

| Claim | What would expose a false success? |
| --- | --- |
| Encounters are spread out | Compare actual turns and walks through varied cover. Count simultaneous threats, groups, overlaps and gaps between playable questions. A static line of sight can include a healthy animal with no question. |
| An animal moves convincingly | Watch from safety and on approach. Inspect position, gait, foot contact and clearance during turns. Idle animation can play while the animal stays fixed. |
| A rescue works | Compare the same individual before and after. Check the wrong-answer case, return of control, reward and condition after leaving. A score change proves only part of the result. |
| A save survives | Record the expected individual and progress before saving. Fully restart the browser offline and compare. Try an interrupted write. Check that a failure is visible and the last good checkpoint remains usable. When testing deletion, cancel first, then confirm and reopen. Check a second world and any exported copy. |
| Studio returns the family to play | Enter from the Visitor Center, choose **Back to game**, then **Resume**. Compare the outing, position and progress with the ones you left. Open Studio directly and check that the return control stays hidden. If the browser keeps the tab open, can the grown-up find the way back? |
| The portable copy includes Studio | Trace the exhibit link and the Studio page’s stylesheet and scripts independently of the [file list](../agents-workshop/tools/game-files.cjs). Check those paths and both entry routes in a clean copy. An old copy may still contain a file omitted from the list. |
| An editor predicts play | Compare map and starting scene before movement. An independent known location can expose a shared coordinate error. Check that exploring a test copy leaves family saves unchanged. |
| A change preserves performance | Compare the same route, hardware and quality. Inspect long frames during first visits and growth after repeated crossings as well as average speed. |

Choose cases that apply to the version under test. Examples of future features do not establish that they ship today.

## Family playtest

Choose the question the change depends on. Give the family a starting point and time to play. Let them tell you what happened before explaining what you hoped they would notice. Ask what drew their attention or what they wanted to do next. Leave room for an unexpected answer.

| What do we need to learn? | What would help us tell? |
| --- | --- |
| Did the child find an animal worth stopping for? | Note what they pointed out, whether the grown-up could find it and whether it stayed in reach long enough for them to decide. A count of visible animals covers only the first opportunity. |
| Could they tell what had happened? | Watch what they try when a grazer falls or a hunter stops moving. Ask what made them think they could help, approach or leave. The same pose may suggest different things to the two players. |
| Could the child work out the letter? | Record what the child said, which cues were visible and who entered the answer. A correct keystroke by the grown-up leaves the child’s reasoning open. |
| Was the pace enjoyable? | Watch when they linger, ask to continue or abandon a question. A long stretch spent following a favourite animal can be a success. The same distance spent searching an empty trail can be frustrating. |

Record observations separately from interpretations. Include help given and what remains uncertain. If two outings differ, check what changed in each before assigning a cause. Keep identifying details and playtest material private.

## Documentation checks

For a correction, verify the fact or link in context. For shared guidance, try the task and the checks below that could reveal a mistake.

- Compare the [project map](../README.md#how-the-repository-is-organized) and the folders both ways, accounting for repeated groups. Check approved empty folders for `.gitkeep` and identify the governing standard for each area.
- Check [headers and revisions](documents.md#metadata), unique IDs, related IDs and links to files and headings. Look for obsolete terms and competing versions of the same rule in active guidance. Preserve dated history.
- Check each shared standard’s three sections. Match each consequential condition to a check with an observable result. Check [plans](../plans/STANDARDS.md#how-we-check) against the actual scope and permission.
- Compare the original with the explanation, work steps and acceptance conditions. A reader should still know which change Jesse chose, which was an illustration and which decision remains open.
- Try the reader’s task from its usual entry point. Compare the answer with the source. Include a nearby exception. Repair misleading instructions and rerun the affected check.

## When a check misses something

Find the first point where a contributor could have caught the mistake. If the right guidance was hard to find, improve the route to it. If a term allowed two readings, give a case that separates them. If the explanation was clear but the check allowed a false success, change the check. Try the failed case again and a nearby case that should still pass.

A single slip may need only a correction. For repeated mechanical checks, look for an existing tool before adding one. Judge a process change by whether a later contributor can catch the problem without Jesse having to explain it again.
