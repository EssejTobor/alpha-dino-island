---
id: alpha-dino-island-plans-animal-development
version: "0.3.0"
title: Animal development
type: plan
summary: Improve the chosen 50 while preserving offline play and the family’s preferred artwork.
created: 2026-12-15 11:34 PM EST
updated: 2026-12-16 12:54 PM EST
related: [alpha-dino-island-plans-now]
---

# Animal development

The child should recognize the animal by its silhouette, see it look around and feel its weight as it moves. Jesse chose the 50 below on December 15. He kept Qianzhousaurus and approved Quetzalcoatlus as number 51 in the wild and in Studio. Preserve the visitor’s reward sequence and the existing land and water encounters.

## Spinosaurus on land and in water

On December 16 Jesse chose Spinosaurus alone for a new visual and behavior pass. He wants recognizable, detailed animals in actual play. The earlier scores below describe an earlier build and cannot establish visual parity with the preferred supplied animals.

Use the [water sculpt](../CREDITS.md) at both distances. Its original pose had a curled tail and asymmetric limbs. The [packer](../agents-workshop/tools/pack-spinosaurus.cjs) fits the art to a shared standing pose. Rebuild only from `spinosaurus Water.glb` in the model archive with Node, meshoptimizer 0.24.0 and ffmpeg. Monster’s separate download is marked CC BY-NC-ND and contributed no art. Players need only the local game files.

The [shoreline controller](../game/world/wildlife/species/spinosaurus/shore.js) keeps the same land slot and home. It chooses a crossing or an out-and-back swim when water is nearby. Check the whole animal on a slope. Following the height under the hips alone let the chest cut through a steep bank. The current rig samples the footprint, lifts the chest and draws the claws back. The field guide keeps the scientific uncertainty about swimming separate from these play choices.

**December 16 verification.** In offline Chrome on seed 42, an isolated Spinosaurus starting 13 m west of the channel at z = −6 crossed water 9.33 m deep and reached the opposite bank. A midstream resident save restored the same ID, position and swimming posture. Both targeting directions, stun, retreat, pursuit of a wader and the ocean boundary passed. Studio loaded six textures, 27 joints and 98,452 close or 17,180 distant triangles. The portable list includes both models.

Local evidence is in `agents-workshop/checks/spino-crossing/`. See `final.cjs`, `checkstudio.cjs` and `final440.jpg`. The steep exit still showed one sampled forelimb point roughly 21 cm inside the slope. Recheck that bank if refining claw contact. This check covered one channel and a controlled resident, without changing spawn frequency. Jesse can judge the appearance in Studio and the wild.

## Working order

1. Edmontosaurus, Parasaurolophus, Corythosaurus, Lambeosaurus, Maiasaura, Apatosaurus, Brachiosaurus, Diplodocus, Jobaria, Nigersaurus.
2. Deinonychus, Dilophosaurus, Herrerasaurus, Qianzhousaurus, Rajasaurus, Utahraptor, Yutyrannus, Falcarius, Oviraptor, Therizinosaurus.
3. Kentrosaurus, Wendiceratops, Xenoceratops, Zuul, Ankylosaurus, Iguanodon, Gallimimus, Pachycephalosaurus, Stegosaurus, Triceratops.
4. Carnotaurus, Tyrannosaurus rex, Velociraptor, Spinosaurus, Giganotosaurus, Distortus rex, Indominus rex, Indoraptor, Godzillasaurus, Mosasaurus.
5. Archelon, Leedsichthys, Ichthyosaurus, Plesiosaurus, Elasmosaurus, Kronosaurus, Tylosaurus, Liopleurodon, Sarcosuchus, Diplocaulus.

## How to judge progress

Compare the actual Close view against the [starting roster](../agents-workshop/docs/Animal%20Model%20Ratings.csv). Preserve supplied geometry, texture maps and effective animation, especially Velociraptor, Tyrannosaurus rex, Triceratops and Brachiosaurus. Keep the protected baseline intact. No Blender. Use Chrome offline. Check the loaded model, eyes, jaw, limbs, moving posture, reaction, ground or water clearance and return to ordinary motion. Watch changes to a shared rig on its other users.

The minimum is 90 points with at least four fifths in each category. Aim for 93 where feasible and 95 on signature animals. Use the same twenty five-point checks as the CSV. Body earns 20, face 15, surface 15, movement 30 and behavior 20. A high score cannot excuse a lost detail, a broken state or visibly sliding feet. Mark missing evidence or shortfalls explicitly. Jesse judges the final look and feel.

## December 16 review

All 50 reached my working threshold. Of these, 23 landed at exactly 90 after targeted revisions. I stopped revising an animal when it cleared the threshold. A one-point difference is too small to settle a preference. This is the developer’s assessment of short samples. The family has yet to judge the result in play.

Open [Dinosaur Studio](../agents-workshop/tools/dinosaur-studio.html). Try a slow walk, the face view and a reaction. Switch to **Earlier rig** on Iguanodon to compare the supplied mesh with the sculpt now in play. The old mesh had a broken-looking neck seam and indistinct mouth in motion. The replacement shows the cheeks, cropping beak and thumb spikes. The four family favorites still load their supplied meshes and maps.

For Quetzalcoatlus, look up from Beach Base along the coast, or choose **Air** in Studio. The flight uses kenchoo’s animated model from the two supplied files. One animal circles the base, with the starting point set by the seed. It alternates flapping and gliding. Looking toward it with a clear view unlocks its guide. It occupies no land or water slot and asks no letter question. It is outside the 50 scores because the movement tests below measure walking and swimming.

### How to read the scores

The five columns add up to Overall. Appearance and motion each carry half the points. Within each column, a check can earn zero to five points. Four means convincing with a visible limitation. Five means the feature read clearly throughout the sample.

- **Body** covers outline, proportions, joins and limbs. **Face** covers eyes, muzzle and mouth. **Surface** covers detail, markings and material.
- **Movement** covers stride or stroke, clearance, stability, bending, transitions and follow-through. Clearance, stability, bending and transitions use measurements. I judged the rest from the rendered animal and its motion.
- **Behavior** covers ambient movement, how clearly the action reads, individual character and expression. I checked longer idle sequences this time. The baseline capped a short idle sample at three, so differences from that CSV include a change in evidence.
- **Strain** is the peak percentage of sampled mesh area where a triangle edge stretched or compressed by more than 40%. **Step** is the largest vertex movement near the reaction, as a percentage of model span, sampled up to four frames apart at 60 Hz. Both are lower-is-better diagnostics already counted in Movement. The visitor has a short approach and hug instead of an ordinary stride and reaction.

| Species | Overall | Body /20 | Face /15 | Surface /15 | Movement /30 | Behavior /20 | Strain % | Step % |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Velociraptor | 97 | 20 | 15 | 15 | 27 | 20 | 8.79 | 3.23 |
| Giganotosaurus | 96 | 20 | 15 | 15 | 27 | 19 | 9.16 | 1.59 |
| Tyrannosaurus rex | 96 | 20 | 15 | 15 | 26 | 20 | 6.39 | 3.70 |
| Utahraptor | 96 | 19 | 14 | 14 | 29 | 20 | 0.00 | 3.13 |
| Archelon | 95 | 19 | 14 | 14 | 29 | 19 | 0.06 | 1.93 |
| Leedsichthys | 95 | 20 | 15 | 14 | 28 | 18 | 0.84 | 0.90 |
| Pachycephalosaurus | 95 | 20 | 15 | 15 | 26 | 19 | 7.57 | 3.86 |
| Distortus rex | 94 | 20 | 14 | 15 | 27 | 18 | 2.06 | 2.70 |
| Ichthyosaurus | 94 | 20 | 14 | 14 | 28 | 18 | 0.00 | 1.87 |
| Triceratops | 94 | 20 | 15 | 14 | 25 | 20 | 9.71 | 5.42 |
| Yutyrannus | 94 | 18 | 14 | 14 | 28 | 20 | 0.43 | 3.38 |
| Carnotaurus | 93 | 20 | 15 | 14 | 26 | 18 | 6.39 | 3.55 |
| Deinonychus | 93 | 18 | 14 | 13 | 29 | 19 | 0.11 | 3.11 |
| Parasaurolophus | 93 | 18 | 15 | 14 | 26 | 20 | 5.19 | 4.91 |
| Qianzhousaurus | 93 | 18 | 14 | 13 | 28 | 20 | 0.70 | 3.88 |
| Dilophosaurus | 92 | 17 | 14 | 14 | 27 | 20 | 1.21 | 3.78 |
| Edmontosaurus | 92 | 17 | 15 | 13 | 27 | 20 | 4.89 | 3.84 |
| Godzillasaurus | 92 | 20 | 14 | 14 | 25 | 19 | 3.05 | 8.21 |
| Zuul | 92 | 18 | 14 | 14 | 27 | 19 | 1.97 | 4.71 |
| Elasmosaurus | 91 | 18 | 13 | 13 | 28 | 19 | 0.00 | 1.27 |
| Falcarius | 91 | 16 | 14 | 14 | 27 | 20 | 1.44 | 2.74 |
| Iguanodon | 91 | 17 | 14 | 13 | 27 | 20 | 3.61 | 4.34 |
| Lambeosaurus | 91 | 17 | 14 | 14 | 26 | 20 | 5.65 | 3.90 |
| Plesiosaurus | 91 | 18 | 13 | 13 | 28 | 19 | 0.03 | 1.60 |
| Rajasaurus | 91 | 16 | 14 | 14 | 27 | 20 | 1.29 | 3.40 |
| Stegosaurus | 91 | 20 | 13 | 13 | 26 | 19 | 5.48 | 4.27 |
| Therizinosaurus | 91 | 17 | 14 | 13 | 27 | 20 | 1.55 | 4.44 |
| Ankylosaurus | 90 | 20 | 13 | 14 | 25 | 18 | 8.32 | 4.09 |
| Apatosaurus | 90 | 16 | 13 | 14 | 27 | 20 | 7.09 | 1.80 |
| Brachiosaurus | 90 | 19 | 13 | 13 | 26 | 19 | 8.87 | 2.39 |
| Corythosaurus | 90 | 17 | 14 | 14 | 26 | 19 | 6.52 | 4.26 |
| Diplocaulus | 90 | 17 | 12 | 14 | 27 | 20 | 0.00 | 2.03 |
| Diplodocus | 90 | 18 | 13 | 14 | 26 | 19 | 5.81 | 2.44 |
| Gallimimus | 90 | 19 | 14 | 12 | 25 | 20 | 13.75 | 3.13 |
| Herrerasaurus | 90 | 16 | 13 | 14 | 28 | 19 | 0.12 | 3.67 |
| Indominus rex | 90 | 19 | 14 | 13 | 25 | 19 | 6.27 | 2.17 |
| Indoraptor | 90 | 19 | 13 | 13 | 26 | 19 | 6.75 | 4.24 |
| Jobaria | 90 | 16 | 13 | 14 | 27 | 20 | 6.70 | 1.17 |
| Kentrosaurus | 90 | 18 | 13 | 14 | 26 | 19 | 2.85 | 2.04 |
| Kronosaurus | 90 | 16 | 13 | 13 | 28 | 20 | 0.25 | 3.86 |
| Liopleurodon | 90 | 16 | 13 | 13 | 28 | 20 | 0.23 | 4.11 |
| Maiasaura | 90 | 16 | 14 | 14 | 26 | 20 | 5.42 | 4.71 |
| Mosasaurus | 90 | 17 | 13 | 13 | 28 | 19 | 0.96 | 2.81 |
| Nigersaurus | 90 | 17 | 14 | 14 | 26 | 19 | 5.89 | 4.51 |
| Oviraptor | 90 | 17 | 14 | 14 | 26 | 19 | 1.53 | 5.86 |
| Sarcosuchus | 90 | 19 | 13 | 14 | 25 | 19 | 0.11 | 3.79 |
| Spinosaurus | 90 | 18 | 12 | 13 | 28 | 19 | 0.63 | 3.67 |
| Tylosaurus | 90 | 17 | 13 | 14 | 28 | 18 | 0.31 | 2.70 |
| Wendiceratops | 90 | 17 | 14 | 14 | 25 | 20 | 5.53 | 7.16 |
| Xenoceratops | 90 | 17 | 14 | 14 | 25 | 20 | 5.77 | 5.18 |

### What was checked

Chrome ran offline from the checkout. All 50 loaded in the Studio, moved, reacted and resumed. The close checks waited for supplied art and textures. The four favored species kept their supplied models. The visitor now solves both legs against distance traveled. Land predators ease into a held pose over 0.46 seconds while the actor stays in place. The T. rex transition measured 3.7% of span, down from 17.03%. The final swimmer run kept all 11 between surface and bed. Sarcosuchus had the smallest surface gap at about 8 cm. The wild flight, guide discovery and Studio flight modes passed on the local build. All required paths were present in the portable file list.

Local measurements, comparisons and checks are under `agents-workshop/checks/finish50/` on this machine. Start with `confirmed.json`, `observations.json`, `angles.json` and `updated.mjs`. The flat-floor measures cover the roster. Slope and turn checks cover selected animals, with earlier samples retained where available. No claim covers every terrain, seed or camera angle. The next useful family check is Gallimimus bending during a reaction, Brachiosaurus at speed, and the visitor’s last step into the hug. No spawning priority or release decision follows from these scores.
