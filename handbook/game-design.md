---
id: alpha-dino-island-handbook-game-design
version: "0.2.0"
title: Game design and systems engineering
type: standard
summary: "How to turn a family play goal into a recommendation, a testable model and an implementation handoff."
created: 2026-12-15 11:52 PM EST
updated: 2026-12-16 12:14 AM EST
tags: [handbook, game-design, engineering, simulation]
related: [alpha-dino-island-handbook-knowledge, alpha-dino-island-handbook-verification, alpha-dino-island-plans-standards]
---

# Game design and systems engineering

Start with a moment the family should enjoy. Explain what the child can notice or decide, what the grown-up can do and what makes them want to continue. One contributor can take both responsibilities below. Bring Jesse a recommendation and the tradeoff that matters to play.

## Design the experience

1. **Describe the play.** Follow the family through a typical outing. Include a quiet stretch, a choice, its consequence and a return. Find where the intended experience breaks. A child can enjoy spotting an animal even if it never prompts a letter question.
2. **Separate the goal from the guess.** Recover [agreed decisions](knowledge.md#how-to-use-a-handoff), observations and open choices. Propose specific requirements from the goal. Label any invented target and explain why it would help. Preserve explicit constraints until Jesse changes them.
3. **Compare approaches.** Include the simplest credible alternative. Predict where each succeeds and fails for the family. For example, increasing the number of animals can increase sightings while leaving long gaps between playable questions. Increasing question frequency can interrupt exploration. Decide which failure matters and what observation could change the recommendation.

### When two fixes solve different problems

Suppose a grown-up keeps missing the chance to help an animal. The child might not recognize that it needs help. Or the child might recognize it immediately while the grown-up struggles to select it. A clearer pose could help the first family. More forgiving controls could help the second, at the risk of selecting a nearby animal by mistake.

Watch where the attempt breaks down before recommending a change. If the child calls out the animal and the grown-up selects its neighbour, study selection. Test a pair close together as well as a lone animal. If the child never notices the animal, a successful selection test leaves the original problem open.

## Engineer the system

Draw the boundary around each decision. Specify inputs, units, outputs and who owns the state. Say what repeats for a seed, what changes during play, what survives a return and which changes should stay independent. Check the current implementation to assess compatibility and effort. Keep historical workarounds out of the requirements unless the reason still holds.

For a placement study, distinguish residents, visible individuals, first sightings and chances to answer. A new camera angle can reveal an existing individual. It should not count as a new resident. A shortlist for improving models says which animals get attention. It supplies no distribution rule without a separate decision.

When numbers drive the choice, do the least analysis that can distinguish the alternatives.

- Define the route, time or distance, sample unit and denominator. Spell out what the model cannot observe. Work through a small case by hand.
- Compare the baseline and alternatives under equivalent conditions. Change one factor at a time when the cause matters. Inspect bad stretches and repeated outcomes alongside averages. A good average can hide whole outings without a useful encounter.
- If you tune on a sample, test on fresh cases. Use an independently calculated example to catch an error shared by the generator and its measurement. Record reproducible inputs, limits and surprising failures with the [evidence](../agents-workshop/STANDARDS.md).
- Check that an improvement survives the relevant edge case. Examples include revisiting a rescued animal, travelling faster, playing offline and reducing visual detail. Separate a prediction, a measured build result and a family judgment.

## Hand off the recommendation

Use [Writing](writing.md#choose-the-opening) to lead with how the outing changes and why. State the strongest drawback and what evidence would reverse the choice. Give the next contributor the proposed rules, ownership, units, failure cases, checks and remaining decisions. Trace the [affected routes](workflow.md#follow-the-change-through-play) so a contributor can explain what a later implementation should preserve. A small repair may need only one worked example.

For an authorized planning assignment, [update the affected plan](../plans/STANDARDS.md#keeping-plans-current) and link the evidence. Keep proposed targets provisional in the checks as well as the text. A design review can end with a recommendation. Implementation begins when authorized. Jesse and the family judge whether the result is enjoyable.
