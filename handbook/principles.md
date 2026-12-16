---
id: alpha-dino-island-handbook-principles
version: "0.4.0"
title: Principles
type: standard
summary: "How to choose a method and keep responsibilities recognizable across the game."
created: 2026-12-08 6:39 PM EST
updated: 2026-12-16 12:11 AM EST
tags: [handbook, principles, structure, naming]
related: [alpha-dino-island-handbook-standards]
---

# Principles

Jesse should be able to describe a change once. A contributor arriving later should be able to find the decisions behind it, change the parts that need to agree and explain what stayed intact.

## How the repository is organized

- Start with what someone sees or does. The [project map](../README.md#how-the-repository-is-organized) names the things in the game. The folder for a thing holds what is particular to it. Keep shared rules at the level where they apply.
- Distinguish who chooses from who carries out the choice. Wildlife determines how an animal responds to a rescue. Gameplay awards points. The card presents the result. Changing a reward should leave the animal’s movement alone.
- Explain a shared rule once. Link the consequence where someone could miss it. Give every responsibility a recognizable home. If two places claim a decision or neither does, trace actual uses and explain the effect of each possible home. Use the [decision rule](../AGENTS.md#decision-needed-flag) before changing a shared responsibility. There is no miscellaneous folder.

## How things are named

Prefer the established name when it describes the same thing. Try explaining the name to someone who has just played. If “resident” could mean a species or an individual, show the [difference](knowledge.md#terms-and-distinctions) where it matters. Follow [file conventions](documents.md#names).

## How work is directed

Start with what the grown-up and child should be able to do together. Ask what would make the outing worth continuing. A recognizable animal, a safe chance to approach and time to talk can each matter at different points in the same encounter. Find where the experience breaks before choosing a fix.

Match the evidence to the choice. A captured frame can show that a label covers an animal. A moving approach can show how long the family has to respond. Only the family can tell you whether stopping felt worthwhile. When a trial is authorized, make the difference easy for Jesse to try and protect existing outings.

Specify the result, constraints and evidence. Prescribe a technique only when it affects those. If an existing pattern works, reuse it. Explain which need justifies a departure. Use [the decision rule](../AGENTS.md#decision-needed-flag) for questions of intent and authority.

When two methods would work, prefer the one that leaves the next useful choice open. For instance, keep a resident’s identity independent of how much detail the browser can draw. The family can then turn down detail on a slower computer and still find the animal they remember. If an alternative would make a later choice costly or impossible, explain that consequence before committing to it.

A useful correction helps the next contributor avoid the same mistake. Put the reason and the check where someone making a similar change will encounter them.
