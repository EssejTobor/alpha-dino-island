---
id: alpha-dino-island-stage-2
title: Stage 2 · Helicopter exploration
type: specification
status: implemented
created: 2026-12-04 3:09 PM EST
updated: 2026-12-04 4:27 PM EST
summary: Board the existing aircraft, stream terrain at flight speed and land safely with L before returning to walking.
---

# Stage 2 · Take the helicopter beyond camp

The shipped aircraft is Jesse’s supplied AS350 B2. The offline game accepts Stage 1 saves and exports format 2. [Play instructions](../README.md) · [Flight evidence](../proof/stage-2/ordinary-flight.json) · [Stage 3 fixture](../proof/stage-2/stage-2-parked-world.json)

**Starting point.** Stage 1 must supply a stable ground sampler, streamed chunks, a portable save, Return Home, persistent residents and a safe beach pad. Use its migrated save as the first fixture. Dad should board the helicopter, follow an animal from the air, press **L**, step out beside the aircraft and continue on foot. Keep the scripted arrival as a separate intro. This stage can ship using the existing helicopter, rotor assemblies and synthesized sound. The acquisition guide also lists alternate exterior models. [Stage 1](STAGE-1-BEACH-SAFARI.md) · [Aircraft code](../equipment.js) · [Vehicle models](MODEL-ACQUISITION.md#helicopter-and-submarine)

## Build order and controls

1. **Give the aircraft a persistent position.** Today the arrival and landing functions park the mesh at camp. Separate the intro path from the controllable aircraft transform. The player, camera and aircraft must agree about which one owns movement. Suggested states are on foot, boarded, airborne, assisted landing and dismount. Keep the parked aircraft addressable as world data when its chunk sleeps. Add a Board button in reach of a stopped aircraft. On boarding clear held keys and capture the on-foot position. Keep the player out of walking collision, attack and ground encounter handling until dismount. **Pass** by boarding, dismounting and boarding the same parked aircraft without a position jump or phantom step. [Aircraft update](../equipment.js) · [Game phases and input](../game.js)
2. **Fly over the known park.** Mouse steering and hold-left forward should feel familiar. Release forward to stop drift and hover. Space climbs and Shift + Space descends. On foot Shift + left still runs. In a dinosaur question Space still gives Dad’s hint. Proposed first tuning is 18 m/s forward and 5 m/s vertical with an initial ceiling 35 m above local terrain. Keep controls frame-rate independent and clear input on boarding, pause, window blur and resume. Test Low and Standard before settling speed or ceiling. Feed rotor movement and sound from aircraft state. A replacement shell needs separate rotor pivots or an offline preparation step that supplies them.
3. **Prepare terrain ahead of the aircraft.** Schedule full detail near the aircraft, lower detail where Dad scans ahead and collision data where the swept rotor and hull could go next. Include the turning and braking distance when scheduling. Keep the whole detailed neighborhood inside the Stage 1 budget and include every drawn animal in the same cap of 15. Sample along the movement segment on slow frames. If readiness falls behind, slow or hover over known terrain, then resume smoothly. Do a sudden 180-degree turn near a seam. Dad should see continuous ground and the pilot should never end up inside a ridge, tree canopy or unloaded space.
4. **Land on generated clearings.** Give each candidate a stable ID, center, level touchdown patch, rotor clearance and an adjacent foot exit. Use the actual aircraft dimensions with margin. Test the whole footprint against slope, foliage, structures and water. Search from the aircraft outward across the coarse world layout and order by distance with a stable ID tie-break. Verify detail and collision before committing. Pressing **L anywhere airborne** should acquire the nearest safe, reachable site, including a shore site over water. If a site becomes unsuitable, hover and try the next. Reveal the chosen site to Dad, slow, align, descend, stop the rotors and hand him a walkable exit. Repeated L should preserve the same approach. Keep one-click Return Home available if Dad changes his mind.
5. **Save and restore travel.** Persist aircraft pose, parked site, pilot mode and last safe ground separately. An older Stage 1 save supplies a parked helicopter at home by default. Reopening a flight should restore a stable hover once terrain is ready. Reopening an interrupted landing should reassess the site or resume from a safe hover. Return Home cancels the approach and puts Dad on foot with the aircraft parked at the beach. Keep the same world, residents and health.

## Verify before handing off

| Ordinary-input test | Record as passing when |
| --- | --- |
| Fly from the pad, turn back abruptly and cross fresh chunks on Low and Standard | Rotors turn about their shafts, the camera stays level in hover, terrain keeps up and active animals stay at or below 15. |
| Press L above forest, a steep slope and open water | Each approach reaches a safe clearing, keeps its rotor sweep clear and leaves Dad standing beside the aircraft. From water it finds land. |
| Switch tabs while climbing or descending, pause in assisted landing and double-press L | Motion waits for Resume, a fresh input is required, and landing happens only once. |
| Walk away, save, quit, reopen and board the aircraft where it landed | The parked pose and player location survive a copied-folder transfer. Return Home works from flight, approach and walking. |
| Land near a dinosaur and play a normal letter encounter | Boarding and flight never auto-target wildlife. A deliberate hit opens the blank focused prompt, and dismissing it restores walking controls. |

Capture a takeoff-to-landing clip and an overhead screenshot with a recognizable animal. Log the worst hitch and frame intervals from the airborne camera as well as resource counts after repeated loops. Ground-only timings cannot establish flight performance. Retain one portable Stage 2 save with the aircraft away from camp for Stage 3. The per-stage packaging, hardware and evidence checks apply here. [Release checks](STAGE-1-BEACH-SAFARI.md#release-checks-for-all-five-stages) · [Next stage](STAGE-3-FIRST-DIVE.md)
