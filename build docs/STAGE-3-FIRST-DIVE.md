---
id: alpha-dino-island-stage-3
title: Stage 3 · The first submarine dive
type: specification
status: implemented
created: 2026-12-04 3:09 PM EST
updated: 2026-12-04 5:04 PM EST
summary: Build the home berth, crewed submarine, offshore swim habitat and first playable Mosasaurus encounter.
---

# Stage 3 · The first submarine dive

**Released in 0.9.0.** [Play instructions](../README.md#how-to-play) · [Release history](../CHANGELOG.md) · [Offshore handoff save](../proof/stage-3/stage-3-offshore-world.json)

**Original brief.** Start on the home beach, board a small crewed submarine at the reserved berth, descend past the shelf, spot Mosasaurus, try its letter question, surface and dock. The planned roster checkpoint is 40 total, ten beyond the initial 30. Mosasaurus is a marine reptile. Add a visually distinct swimming animal that the child can simply watch. Plesiosaurus is the proposed first observation animal. The rest of this batch can use existing land or water behaviors. [Suggested batch and model links](MODEL-ACQUISITION.md) · [Stage 2 starting point](STAGE-2-HELICOPTER.md)

Start the migration check with the [Stage 2 forest landing](../proof/stage-2/stage-2-parked-world.json). It contains seed 42, the helicopter at `clearing/0/-1`, and healed Falcarius `0,0/1:0`. An ordinary submarine docking must preserve that parking site. Return Home deliberately reunites both vehicles at the beach.

## Work from the dock outward

1. **Build a usable dock first.** The home already owns a repeatable sheltered site. The no-login two-person mini submarine is the first art candidate. Extend the berth with a dry, walkable boarding point next to water deep enough for the hull and propeller. Place the submarine alongside it at the surface. A stored vehicle transform owns both the visible shell and camera anchor. A compact research sub with a wide window, lights and a readable bow fits the outing. Size collision, berth depth and turning radius from the chosen hull. A simple local hull can stand in until the preferred art is ready. **Pass** when Dad can walk from the helicopter to Board, see underwater from a seated camera and dismount on the dock without moving the helicopter. [Vehicle options](MODEL-ACQUISITION.md#helicopter-and-submarine) · [Existing equipment and audio](../equipment.js)
2. **Make water a volume.** Sample surface, bed, depth, banks and solid obstructions in the same world coordinate system used on foot and in flight. Generate an offshore route from berth to shelf to deeper water, with neighboring chunks sharing their edges. Give submarine and marine animals enough width and vertical clearance to turn. Render surface and submerged views from the same waterline. Use a short transition band to prevent rapid flickering at the surface. Add depth cues and forward lighting so a dark animal’s profile reads against open water. **Pass** when the hull can follow the bed without clipping, surface without jumping, and cross an underwater seam in both directions.
3. **Give the submarine its own movement state.** Use mouse steering, hold-left forward, Space to ascend, Shift + Space to dive and release to stop. Proposed starting speed is 5 m/s forward, 2 m/s vertical. Limit pitch, depth and acceleration to keep the child’s view stable. Test a swept hull against bed, bank, structures and surface every step. Keep walking disabled while boarded. Provide a Dock action near the berth that aligns and parks the sub, checks the exit, then restores foot controls. Away from the dock, surface and hover or use Return Home. Preserve aircraft control meanings in their own mode.
4. **Add marine residents and targeting.** Start with a single recognizable Mosasaurus and a second animal using a different silhouette and swim cycle. Assign depth and clearance preferences so the tail and fins stay in water. The whole shoreline shares one 15-animal budget across water and land. A submarine-fired, deliberate right-click hit may open the Mosasaurus’s blank M question. The observation animal can swim past without an interruption. Give underwater portraits a clear line of sight through water and prevent shots through the hull, seabed or shore. Restore the exact submarine view after dismissal. A successful taser freezes the target’s movement. A wrong answer resolves one strike and escape under the Stage 1 health rules. The research sub supplies the ray while the on-foot arm is hidden.
5. **Extend the checkpoint.** Add the submarine pose, mode, berth and last safe underwater position. An older save places it at the home berth without changing the seed, old residents or parked aircraft. Validate depth on load after terrain is ready. Use the last safe aquatic pose or berth if the restored hull would overlap land. Return Home checkpoints the outing, parks the sub at the berth and aircraft at the pad, and restores walking on the beach. The normal Dock action leaves the aircraft at its previous site.

## Art and tests

Prefer a textured, skinned Mosasaurus with a verified swimming clip. Inspect the actual archive for skeleton, clip names, tail deformation, textures and scale. A listing reporting one clip still needs a visual test for swimming. Add a swim cycle if the model has none. For the observation animal, a low-detail rig is acceptable if its fins, neck and body are recognizable in the water. Record which creator assets actually ship and what changed. [Model intake instructions](MODEL-ACQUISITION.md#bringing-a-package-into-the-game) · [Asset credits](ASSET-CREDITS.md)

| Test | Passing observation |
| --- | --- |
| Unassisted dock → shelf → unfamiliar water → surface → dock | No gaps at seams or repeated surface flicker. The sub stops before rocks and shallow banks. Dad can leave on dry ground. |
| Look at both species from far away, approach, miss, then hit Mosasaurus | No automatic question. M is typed into a previously blank box. Enter/OK work and a fresh Enter closes both correct and wrong results. |
| Pause while diving, reopen an offshore save, and use Return Home underwater | No held dive resumes unaided. The sub and Dad resume in valid water or recover to the berth. Both vehicles are accessible at home. |
| Reopen the Stage 2 fixture, then travel along a busy shore | The parked helicopter and earlier rescued animal survive the upgrade. Surface and submerged animals together stay within 15 and following the same loop releases far resources. |

Capture one unbroken dive with the animal at ordinary viewing distance, plus one underwater prompt before typing and one safe re-entry to the dock. Use the shared offline and performance checks from Stage 1. Leave a save on the offshore side of the shelf with known wildlife for the waterways milestone. [Release checks](STAGE-1-BEACH-SAFARI.md#release-checks-for-all-five-stages) · [Next stage](STAGE-4-CONNECTED-HABITATS.md)
