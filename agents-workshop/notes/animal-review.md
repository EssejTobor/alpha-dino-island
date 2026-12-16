---
id: alpha-dino-island-animal-review
version: "0.1.0"
title: Animal development checkpoint
type: note
summary: What changed in the working game, the proposed 50 and where to see the comparisons.
created: 2026-12-15 9:56 PM EST
updated: 2026-12-15 9:56 PM EST
tags: [animals, studio, review]
related: [alpha-dino-island-plans-now]
---

# Animal development checkpoint

The user stopped development on December 15 to conserve usage. Keep the current species count. The 50 are a proposal, with 26 letters and 19 game predators. The final selection and acceptance remain open. No animal has passed every requested quality test.

## How to review

Open [Dinosaur Studio](../tools/dinosaur-studio.html) offline. Choose **Priority · 50 real animals**. The star limits results to the initial 28. Choose Close for island artwork. Candidate shows a separate study. Under Model, inspect mesh size, setup time and review notes. Clay removes colour. Ground contact samples the posed surface against a level floor. Use Live pair for synchronized poses or Compare to pin a still.

| Main area of work | Animals in the proposed 50 | What changed and what remains |
| --- | --- | --- |
| 13 supplied land models | Ankylosaurus, Baryonyx, Brachiosaurus, Carnotaurus, Gallimimus, Iguanodon, Pachycephalosaurus, Stegosaurus, Styracosaurus, Titanosaurus, Triceratops, Tyrannosaurus rex, Velociraptor | Kept the supplied close art. Fit movement to the actual feet and improved transitions. Check Styracosaurus on turns and supplied faces up close. |
| 7 original predator models | Deinonychus, Dilophosaurus, Herrerasaurus, Qianzhousaurus, Rajasaurus, Utahraptor, Yutyrannus | Shaped skulls, jaws, eyes and skin. Inspect jaw shape, shoulder joins and feather edges. |
| 16 other original models | Apatosaurus, Corythosaurus, Diplodocus, Edmontosaurus, Falcarius, Jobaria, Kentrosaurus, Lambeosaurus, Maiasaura, Nigersaurus, Oviraptor, Parasaurolophus, Therizinosaurus, Wendiceratops, Xenoceratops, Zuul | Species-specific faces, limb and trunk contours, surface detail and individual variation. Shoulders, cheeks, horns and crests still show some joins. |
| 3 retained models | Allosaurus, Giganotosaurus, Spinosaurus | Kept existing art. Allosaurus served as a movement reference. These received no equivalent individual rebuild. |
| 11 swimmers | Archelon, Diplocaulus, Elasmosaurus, Ichthyosaurus, Kronosaurus, Leedsichthys, Liopleurodon, Mosasaurus, Plesiosaurus, Sarcosuchus, Tylosaurus | Revised swimming, natural drift, steering and detail levels. Kept two supplied close models. A sudden change of route can still produce sliding during a turn. |

The other 29 real residents share educational content and can inherit changes to common rendering and motion. The three fictional residents keep their existing identities. The separate supplied visitor received a pose and timing pass. Its trigger was exercised through five answers with inspection-assisted positioning. A complete unassisted outing and a new flight test remain unverified.

## Findings and limits

Evidence below lives under the local `agents-workshop/checks/` folder. Keep the protected `studio/baseline/` intact.

- Compare `studio/visual-opening/` with `visual-development/fit4/` and `visual-development/other-before/` with `visual-development/other-final/`. The eye corrections for rex and trike in `visual-development/skin-1/` are isolated studies. The game can still show solid black or white eyes. The earlier Studio note was empty when checked. This note leaves it untouched.
- Watch `motion-2026-12-15/comparison/land-motion.mp4` and `marine-render/reel/swimming.mp4`. See `motion-2026-12-15/final-tracks.json` for sampled contacts. All 13 supplied walking tests kept at least one supported foot. Some low Styracosaurus toes still slipped on turns. Uneven terrain and every original rig have not had equivalent checks.
- Edge loaded 83 entries. In `visual-development/studio-a/studio.json`, 70-frame walking samples on a GTX 1660 Ti averaged 16.65 ms for rex and Parasaurolophus at 1440 × 900. Three repeat switch rounds ended at 32 renderer textures, 19 geometries and approximately 68 MB reported JS heap each. These are Studio measurements. Whole-island performance varies.
- Notebook checks used a simulated complete discovery list on separate portable Chrome and Edge copies. All 79 real entries opened in each browser. There are 237 child facts, 79 written pronunciations, 20 variants and 381 source entries. The link audit was a sample. See `notebook-review/`. The previous workshop checker assumes genus and display names are identical. It needs to allow binomials.
- Offline submarine checks in both browsers covered both answers and observation. `visual-development/play-2/pass.json` records two land predator interactions and three rescues in Edge. The world session is still changing the game. No release or redistribution approval is implied.
