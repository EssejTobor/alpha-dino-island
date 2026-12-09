---
id: alpha-dino-island-model-acquisition
version: "0.2.1"
title: Dinosaur and vehicle model acquisition guide
type: reference
summary: Free model links, known acquisition gaps, asset intake and a proposed 150-entry roster, including helicopter and submarine options.
created: 2026-12-04 3:09 PM EST
updated: 2026-12-08 11:22 PM EST
tags: [models, sources, licences]
related: [alpha-dino-island-credits, alpha-dino-island-plans-next]
---

# Which models to get

**Local collection.** The portable game includes adaptations of all 25 supplied models. Both submarines can be selected at the berth. [Current inventory](../checks/archive-update/source-inventory.json) · [Credits and adaptations](../../CREDITS.md#archive-update)

### Sources and alternatives for the first additions

| Animal | Best next action | What comes with it and what to check |
| --- | --- | --- |
| **Mosasaurus · M** | For an animated prototype, inspect [Alexey’s Mosasaurus](https://sketchfab.com/3d-models/mosasaurus-684754a2ad8c46aca0634326b53d1f04). For an author-described sculpt, use [Lukiethewesly13’s Mosasaurus](https://sketchfab.com/3d-models/mosasaurus-fe0c25c4ed4e4d4aa05312121e2f68df). | Sketchfab lists both downloadable under CC BY 4.0. Alexey’s listing reports 18,700 faces and one clip. Verify the clip swims and the creator/texture provenance before adopting it. The 22,964-face class project lists zero clips, so budget for rigging or animation. |
| **Plesiosaurus · P** | [Get the no-login Plesiosaurus GLB](https://gobkit.com/freebies/dino/Plesiosaurus.glb). | Gobkit’s CC0 animated pack. Use for the second, observation-only marine reptile. Preview how its long neck and four flippers move. The clip names alone cannot establish a swim cycle. |
| **Allosaurus · A** | [Get Allosaurus RIGGED by Noa Seller](https://sketchfab.com/3d-models/allosaurus-rigged-a406eb24926646889b91152c99a7342a) with your Sketchfab account. | CC BY 4.0. The artist describes a hand-built Blender rig. The listing reports 173,096 faces and zero clips. Budget for a lower-detail mesh and game movements. |
| **Pachycephalosaurus · P** | [Get the no-login Pachycephalosaurus GLB](https://gobkit.com/freebies/dino/Pachycephalosaurus.glb). Compare [seirogan’s animated Sketchfab version](https://sketchfab.com/3d-models/pachycephalosaurus-animation-740349873ae244ef8a19155b525d9193) if you want more detail. | Gobkit’s CC0 GLB is the faster starting point. The Sketchfab alternate reports one clip and 489,096 faces under CC BY 4.0. Check the dome at the child’s viewing distance before preparing the larger mesh. |
| **Titanosaurus · T** | The supplied model is playable. | The file credits slang107123456789 and the listing credits an additional contributor. [Original listing](https://sketchfab.com/3d-models/titanosaurus-cc65ea57a17e48b790bcd8bda9d0524a) |

Sketchfab requires authentication for its official download flow. Use the normal model page with your existing account. Prefer the GLB, or a glTF archive with textures. Keep the original authoring package when it contains rig controls or animations that the GLB omits. Check whether a model’s embedded textures and upstream source carry their own terms before including it in the copied folder. Some exact-name listings explicitly credit a commercial game. Those need an independent source or an original replacement. Capture the actual author, license link, upstream credits and changes. A CC BY listing requires attribution. The reviewed provider listings and animation counts describe upstream assets as of December 4, 2026. In-game quality, clip suitability and file contents remain to be checked after acquisition. [Sketchfab downloads](https://sketchfab.com/developers/download-api/downloading-models) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [CC0](https://creativecommons.org/publicdomain/zero/1.0/)

## Helicopter and submarine

| Vehicle and priority | Creator / download | Integration decision |
| --- | --- | --- |
| **AS350 B2 helicopter** | The supplied `Helicopter.glb` is the Stage 2 flight model. [Original listing](https://sketchfab.com/3d-models/as350-b2-76cf31c232bf4514ab1794d28a2b0ee1) | The supplied model has 5,739 triangles, three embedded images and separate rotor meshes. Prepared artwork loads from the portable game folder. [Aircraft adaptation](../../game/world/vehicles/helicopter/as350-model.js) · [Credits](../../CREDITS.md) |
| **Rescue helicopter · no-login alternate** | vinish.dev, CC BY 4.0. [Sea Rescue Helicopter GLB](https://vinish-models.pages.dev/helicopters/sea-rescue-helicopter.glb) · [Publisher and rotor notes](https://vinish.dev/free-3d-models/helicopters). | Publisher documents separate rotor nodes. Set pivots, bounding dimensions, camera reference and dismount clearance before replacing the shell. Preserve the original model if the upgrade costs visibility or frame time. |
| **Two-person mini submarine · first choice for Stage 3** | vinish.dev, CC BY 4.0, no login. [Mini submarine GLB](https://vinish-models.pages.dev/submarines-and-submersibles/two-person-mini-submarine.glb) · [Publisher and scale](https://vinish.dev/free-3d-models/submarines-and-submersibles). | Publisher lists 18,144 triangles, two seats, a clear dome and a 4.42 m length. Check the actual bounds and sightline in-engine. It is compact enough to prototype the later stream route. |
| **Submarine · Sketchfab alternatives** | [Spherical Submersible by Lanzaman](https://sketchfab.com/3d-models/spherical-submersible-55ed2cc102d241aa8a6d57c6fedfbbdd) or [Atlantic Explorer by JosephWPugsley](https://sketchfab.com/3d-models/atlantic-explorer-submarinefbx-9e9d1a462983469ebdca2a77f5249b12). | Both list CC BY 4.0 and zero clips. The spherical research craft has 92,736 faces. Atlantic Explorer has 120,384 faces and its author discusses film design inspiration and texture sources. Inspect these if you want a different shape. |
| **Deep-sea research sub · no-login alternate** | vinish.dev, CC BY 4.0. [Research submersible GLB](https://vinish-models.pages.dev/submarines-and-submersibles/deep-sea-research-submersible.glb) · [Publisher](https://vinish.dev/free-3d-models/submarines-and-submersibles). | Publisher lists 18,568 triangles and a 7.56 m length. Its three small viewports and longer hull change the camera placement and minimum channel width. |

The three vinish.dev vehicle GLBs and the Gobkit Plesiosaurus, Pachycephalosaurus and Oviraptor GLBs returned HTTP 200 with a binary glTF content type on anonymous header requests. The Sketchfab checks used public model metadata. No authenticated archive, asset payload or in-engine test was needed for this planning pass.

## Free packs and lightweight alternatives

- **Gobkit.** Ten low-poly animated GLBs under CC0. Nine correspond to entries in this proposed roster, including the three direct dinosaur downloads checked above. The tenth is Pterodactylus. Individual GLBs are available without signing in. [Creator’s manifest](https://gobkit.com/api/free) · [Pack contents and license](https://gobkit.itch.io/gobkit-free-dinosaur-pack) · [Creator’s no-account download page](https://gobkit.com/freebies)
- **Quaternius.** An animated CC0 six-animal pack including Apatosaurus, Parasaurolophus, Stegosaurus, T. rex, Triceratops and Velociraptor. Useful as lightweight animal models or animation reference. Prefer the animated Blender/FBX or available glTF bundle. OBJ omits the rig and clips. [Creator’s pack](https://quaternius.com/packs/animateddinosaurs.html) · [Six models in the creator’s bundle](https://poly.pizza/bundle/SmoLdBLO2K)
- **vinish.dev.** A no-login CC BY 4.0 dinosaur set includes common land species with animated GLBs. It provides another comparison for existing animals and a lightweight option when a Sketchfab mesh is costly. [Dinosaur models and individual credits](https://vinish.dev/free-3d-models/dinosaurs)

## Local intake for Stage 1

The local reference folder contains the original GLBs. The local inventory records each inspected filename, triangle count, skeleton count, animation clip count and attribution embedded in its header. Run the inventory tool after adding files. A clip count alone does not establish that a clip is a usable walk, swim or run. In particular, the supplied Mosasaurus has a skeleton and zero authored clips. The local Tylosaurus has 22 clips. Inspected source inventory (`../checks/stage-1/art/source-inventory.json`) · [Inventory tool](../tools/safari-source-inventory.cjs)

Indoraptor now appears as a forest predator. Tylosaurus can be encountered in deep offshore water. [Current inventory](../checks/archive-update/source-inventory.json)

The five-letter visitor uses Godzillasaurus. Stage 4 brought in Allosaurus and the archive update brought in the other 16 supplied models. [Asset credits](../../CREDITS.md)

## Bringing a package into the game

1. **Receive the source.** Store original packages in `D:\3d assets\alpha-dino-island\reference-assets`. Run the inventory there through the authoring tools. Set `DINO_MODEL_ARCHIVE` to use another location. Inspected models (`../checks/stage-1/art/source-inventory.json`)
2. **Inspect before choosing it.** In a development viewer inspect actual mesh/primitive count, materials, texture sizes and missing externals, skin weights, bone names, clip names and durations, model dimensions and forward/up axes. Compare the silhouette with the intended species or vehicle. Identify static meshes and art that still needs rigging. An uploader can supply motions as a separate source file. A listing’s zero clip count does not prove the mesh has no skeleton.
3. **Adapt one asset at a time.** Use the local factory contract for animals. Provide a posed group, an identifiable head for framing, animation, ground sampling where applicable and disposal. Keep the stable species ID, taught initial and resident identity. The historical hybrid packer assumes a particular single skinned mesh and primitive, and reads specific vertex layouts. Inspect or extend it deliberately for a different package. Preserve authored clips if supplied. For vehicles, map rotor, propeller, hatch and view anchors separately and validate bounds with collision. Convert once on the developer’s machine to a browser-ready offline format. No Node dependencies or asset download in the player. [Hybrid packer](../tools/pack-hybrid-assets.cjs) · [Creature adapter](../../game/world/wildlife/hybrid-models.js) · [Runtime manifest](../tools/playable-files.cjs)
4. **Accept it through play.** Show it at the normal trail, flight or dive distance, then close up. Check deformation at turns, ground contact or swimming, hit position, texture color, local-file loading, frame time and GPU resources after the individual leaves. Put the shipped asset and modifications in the credits only once it actually ships. Update the ledger with verified archive, rig, clips, missing work and evidence. [Asset credits](../../CREDITS.md) · [Stage release checks](../../handbook/verification.md#the-game-opens-and-plays)

## Roster and sourcing ledger

**Scope.** The Stage 4 roster has 82 species. The archive update added Indoraptor and promoted Tylosaurus from the proposed roster. Reaching 150 requires 68 additional distinct species. [Stage index](../../plans/on-hold.md#stage-5-the-full-open-world)

**How to use the table.** “Local” means a model is implemented in this build. “Review” is a real, downloadable candidate with the listed creator and license. It has not been opened, cleared for every upstream component, or tested in the game. “Seek” means this search did not identify a candidate worth recommending. The link in that case is a clearly labeled search for further research. “Hold” marks a specific provenance concern. A future species with no usable model can receive an original model built from the nearest appropriate creature family. Keep it out of the playable count until it can be met in-world. For 90 of the 150 names, this guide has a specific external model or pack beyond search links, excluding the Titanosaurus listing with an upstream credit. All 30 initial species are usable locally. 51 proposed additions still need sourcing or original art.

**What was checked.** On December 4, 2026 public Sketchfab searches sampled up to 48 downloadable results per roster name. We selected whole-animal leads, rejected obvious extracted games, toy scans and wrong namesakes, and checked retained listings individually for a canonical URL, enabled download, creator, face count, clip count and license. Blank descriptions leave authorship research open. Face counts and clip counts are upstream metadata. For approved art, also record the archive’s actual contents. All linked Sketchfab candidates in the tables below carry a CC BY 4.0 listing unless a row states otherwise. “0 clips” means animation work should be budgeted or located in the authoring source. [Sketchfab model data API](https://sketchfab.com/developers/data-api/v3) · [Attribution terms](https://creativecommons.org/licenses/by/4.0/)

### Stage 1 · 30 local species

| Species | Starting point | Specific source or next step |
| --- | --- | --- |
| Ankylosaurus | Local supplied model | [Gobkit · CC0 GLB](https://gobkit.com/freebies/dino/Ankylosaurus.glb) · [pikabobalex](https://sketchfab.com/3d-models/dino-ankylosaurus-55b9adcbcf7846e8a833bfc77eaf3d3f) · 5,562 faces, 0 clips · Artist planned a later rig. |
| Brachiosaurus | Local supplied model | [Zinaida.Kovrova](https://sketchfab.com/3d-models/brachiosaurus-ar-card-751b32784e1a4ddd9c95aa88d7640ab7) · 20,940 faces, 1 clip |
| Carnotaurus | Local supplied model | [Gobkit · CC0 GLB](https://gobkit.com/freebies/dino/Carnotaurus.glb) · [PAndras](https://sketchfab.com/3d-models/carnotaurus-1e9631d0fa534b049b64e6e97f7d307b) · 56,714 faces, 1 clip |
| Diplodocus | Local expansion rig | [mike69420](https://sketchfab.com/3d-models/diplodocus-902a3e4d49724cfeb3ae0f52dd1b974c) · 4,450 faces, 10 clips |
| Edmontosaurus | Local expansion rig | [Danger_Floof](https://sketchfab.com/3d-models/edmontosaurus-11eb8aeaf11245b799bcdc84d1a502b2) · 572 faces, 0 clips |
| Falcarius | Local expansion rig | Keep local art. · [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Falcarius) |
| Giganotosaurus | Local expansion rig | [Gator Enthusiast](https://sketchfab.com/3d-models/giganotosaurus-bcc3810198d249c584fcc72df66ee41f) · 612 faces, 1 clip · Blockbench model. Compare silhouette. |
| Heterodontosaurus | Local expansion rig | Keep local art. · [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Heterodontosaurus) |
| Iguanodon | Local expansion rig | [Digital3dWorld](https://sketchfab.com/3d-models/iguanodon-2dae61d169e346829b85998526091107) · 284,707 faces, 0 clips |
| Jobaria | Local expansion rig | Keep local art. · [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Jobaria) |
| Kentrosaurus | Local expansion rig | [paleo.parallax](https://sketchfab.com/3d-models/kentrosaurus-cf3520a20ab74d7ab7ddb85efb3c8e19) · 2,090 faces, 0 clips |
| Lambeosaurus | Local expansion rig | [budiastuti1271](https://sketchfab.com/3d-models/lambeosaurus-e5ae05eb3dc24fff846c6ab1f4fe1998) · 38,744 faces, 0 clips |
| Maiasaura | Local expansion rig | [Dino Dan](https://sketchfab.com/3d-models/maiasaura-with-rig-3da9f211ae304bd0afd1d15a290eabbd) · 17,948 faces, 0 clips |
| Nigersaurus | Local expansion rig | Keep local art. · [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Nigersaurus) |
| Ornithomimus | Local expansion rig | Keep local art. · [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Ornithomimus) |
| Parasaurolophus | Local expansion rig | [Quaternius · CC0 pack](https://quaternius.com/packs/animateddinosaurs.html) · [ichigo15](https://sketchfab.com/3d-models/parasaurolophus-39aaa00e8c6d46928f8ac1fb6114ca52) · 5,619 faces, 1 clip |
| Qianzhousaurus | Local expansion rig | [Dodogamer](https://sketchfab.com/3d-models/qianzhousaurus-d3ecf0fe1fca4922ba1240a265d20ba8) · 24,946 faces, 0 clips |
| Rajasaurus | Local expansion rig | [Dinosaur cube 3D models](https://sketchfab.com/3d-models/rajasaurus-77fea2dee3644c35835e8c3b0bd75dde) · 4,032 faces, 0 clips |
| Spinosaurus | Local original rig | [Gobkit · CC0 GLB](https://gobkit.com/freebies/dino/Spinosaurus.glb) · [Pedro B. Goulart](https://sketchfab.com/3d-models/spinosaurus-2a325726dd7b4a7c888277f262fd09bc) · 70,018 faces, 0 clips · Creator flags skin weights. |
| Tyrannosaurus rex | Local supplied model | [Gobkit · CC0 GLB](https://gobkit.com/freebies/dino/Trex.glb) · [Quaternius · CC0 pack](https://quaternius.com/packs/animateddinosaurs.html) · [pikabobalex](https://sketchfab.com/3d-models/tyrannosaurus-rex-lowpoly-516dbe9717554e74b0bfcbb77a431b17) · 5,484 faces, 1 clip |
| Utahraptor | Local expansion rig | [Hinkypønk](https://sketchfab.com/3d-models/week-35-low-poly-utahraptor-6ecb3f033b394349b5c6cb725f437a14) · 2,470 faces, 0 clips |
| Velociraptor | Local supplied model | [Quaternius · CC0 pack](https://quaternius.com/packs/animateddinosaurs.html) · [PAndras](https://sketchfab.com/3d-models/velociraptor-0674f72db0e6486286c7fcde84bf5efe) · 28,284 faces, 1 clip · Check feathering and sickle claw. |
| Wendiceratops | Local expansion rig | Keep local art. · [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Wendiceratops) |
| Xenoceratops | Local expansion rig | Keep local art. · [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Xenoceratops) |
| Yutyrannus | Local expansion rig | Keep local art. · [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Yutyrannus) |
| Zuul | Local expansion rig | Keep local art. · [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Zuul) · Namesake mechanical model excluded. |
| Triceratops | Local supplied model | [Gobkit · CC0 GLB](https://gobkit.com/freebies/dino/Triceratops.glb) · [Quaternius · CC0 pack](https://quaternius.com/packs/animateddinosaurs.html) · [Paleo Modelist](https://sketchfab.com/3d-models/triceratops-5e2fa21610ab4cd59abcbcb15007ffd5) · 53,218 faces, 5 clips |
| Stegosaurus | Local supplied model | [Gobkit · CC0 GLB](https://gobkit.com/freebies/dino/Stegosaurus.glb) · [Quaternius · CC0 pack](https://quaternius.com/packs/animateddinosaurs.html) · [Billy Jackman](https://sketchfab.com/3d-models/stegosaurus-low-poly-dinosaur-9776fff241a54639b184d25a2777f63f) · 2,994 faces, 0 clips |
| Indominus rex | Local supplied hybrid | [Already supplied · original listing](https://sketchfab.com/3d-models/indominus-rex-jurassic-world-e6f6a2cb2fc6467d818c5e9c80b63059) |
| Distortus rex | Local supplied hybrid | [Already supplied · original listing](https://sketchfab.com/3d-models/jwa-distortus-rex-b0765015bef1438ab0df81c412b6988a) |

### Stage 3 · 10 playable additions, 40 species total

Mosasaurus and Plesiosaurus use the supplied skinned models. The other eight use original island rigs with species-specific shapes and movement. All ten generated in the roster check. The table preserves candidate art sources for future upgrades. The updated archive inventory also identifies the supplied two-person mini submarine as the playable vehicle. Roster and model checks (`../checks/stage-3/wildlife/art-and-roster.json`) · Archive inventory (`../checks/stage-3/art/source-inventory.json`) · [Playable artwork](../../CREDITS.md#marine-wildlife)

| Species | Starting point | Specific source or next step |
| --- | --- | --- |
| Mosasaurus | Marine reptile · Review | [Lukiethewesly13](https://sketchfab.com/3d-models/mosasaurus-fe0c25c4ed4e4d4aa05312121e2f68df) · 22,964 faces, 0 clips · Class project. Needs a swim cycle. |
| Plesiosaurus | Marine reptile · Review | [Gobkit · CC0 GLB](https://gobkit.com/freebies/dino/Plesiosaurus.glb) |
| Apatosaurus | Land dinosaur · Review | [Quaternius · CC0 pack](https://quaternius.com/packs/animateddinosaurs.html) |
| Oviraptor | Land dinosaur · Review | [Gobkit · CC0 GLB](https://gobkit.com/freebies/dino/Oviraptor.glb) |
| Ceratosaurus | Land dinosaur · Review | [Jonathan. B](https://sketchfab.com/3d-models/ceratosaurus-cbb92b48b6e04e25a0c22c086f5bbd82) · 3,800 faces, 0 clips · Creator reports no UVs, texture or rig. |
| Deinonychus | Land dinosaur · Review | [Alexey](https://sketchfab.com/3d-models/deinonychus-6390911d4563422e86de5e8228fb5612) · 3,826 faces, 12 clips |
| Corythosaurus | Land dinosaur · Review | [nicolacsikora](https://sketchfab.com/3d-models/corythosaurus-bfff5404e6dd40e3af647823fc1b95ef) · 3,284 faces, 0 clips |
| Gallimimus | Land dinosaur · Review | [htqj寒潭秋镜](https://sketchfab.com/3d-models/gallimimus-3694e4706ca844549ce9a6d57c555091) · 43,878 faces, 0 clips |
| Styracosaurus | Land dinosaur · Review | [digdo](https://sketchfab.com/3d-models/styracosaurus-animated-041907c3555f4b56842c5fe7ed045342) · 1,892 faces, 1 clip |
| Baryonyx | Land dinosaur · Review | [Paleo Modelist](https://sketchfab.com/3d-models/baryonyx-09b838e4bad84b33a647c647f42f4acd) · 81,452 faces, 1 clip |

### Stage 4 · 40 playable additions, 80 species total

All 40 entries below are playable. Allosaurus, Titanosaurus and Pachycephalosaurus have supplied artwork. Other entries use island rigs. [Current inventory](../checks/archive-update/source-inventory.json)

| Species | Starting point | Specific source or next step |
| --- | --- | --- |
| Allosaurus | Land dinosaur · Review | [Noa Seller](https://sketchfab.com/3d-models/allosaurus-rigged-a406eb24926646889b91152c99a7342a) · 173,096 faces, 0 clips · Rig advertised. Needs clips and a lighter mesh. |
| Titanosaurus | Local supplied artwork | [Archive credits](../../CREDITS.md#archive-update) |
| Pachycephalosaurus | Land dinosaur · Review | [Gobkit · CC0 GLB](https://gobkit.com/freebies/dino/Pachycephalosaurus.glb) · [seirogan](https://sketchfab.com/3d-models/pachycephalosaurus-animation-740349873ae244ef8a19155b525d9193) · 489,096 faces, 1 clip · Heavy alternate. Start with the direct GLB. |
| Albertosaurus | Land dinosaur · Review | [brandonptw12345](https://sketchfab.com/3d-models/albertosaurus-06ae7e0ca0b642c3b5dc88d9e66c38ab) · 396 faces, 0 clips |
| Acrocanthosaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Acrocanthosaurus) |
| Amargasaurus | Land dinosaur · Review | [MithosKuu](https://sketchfab.com/3d-models/amargasaurus-804092d7891a45d3a0f74535f0d2ea74) · 5,378 faces, 0 clips |
| Therizinosaurus | Land dinosaur · Review | [Paleo Modelist](https://sketchfab.com/3d-models/therizinosaurus-dinosaur-de82fe0d9e3f468b95790c0ef517723e) · 20,072 faces, 4 clips |
| Suchomimus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Suchomimus) |
| Dilophosaurus | Land dinosaur · Review | [Marcel Schanz](https://sketchfab.com/3d-models/dilophosaurus-d09b3aa874db4e1cbf29a14797ca351f) · 61,168 faces, 0 clips · T-pose sculpt with 4K textures. |
| Megalosaurus | Land dinosaur · Review | [Dodogamer](https://sketchfab.com/3d-models/megalosaurus-da48706e71ba46018c9eeace33eedfd7) · 31,626 faces, 0 clips |
| Sarcosuchus | River crocodyliform · Review | [Julian Johnson-Mortimer](https://sketchfab.com/3d-models/sarcosuchus-6cb4e0c2b53447409cc092f9cfa97c51) · 1,427,376 faces, 0 clips · High-detail sculpt. Retopologize and rig before use. |
| Tarbosaurus | Land dinosaur · Review | [PAndras](https://sketchfab.com/3d-models/tarbosaurus-b5d19dde4575476f836d944dc5a15200) · 188,822 faces, 1 clip |
| Diabloceratops | Land dinosaur · Review | [oarfish](https://sketchfab.com/3d-models/diabloceratops-42ce29ef62eb40eaa9bfdc59280001bc) · 71,638 faces, 0 clips |
| Mapusaurus | Land dinosaur · Review | [SocialZhillistine](https://sketchfab.com/3d-models/mapusaurus-87ca0129662949da9a5dd9c31964c3df) · 169,732 faces, 0 clips |
| Torvosaurus | Land dinosaur · Review | [davibastos2345](https://sketchfab.com/3d-models/torvosaurus-3d6eccee6fa74670a0049aa64b511667) · 120,000 faces, 0 clips |
| Herrerasaurus | Land dinosaur · Review | [SocialZhillistine](https://sketchfab.com/3d-models/herrerasaurus-b98b71ef543a4f849a516c4bf9a43677) · 140,458 faces, 0 clips |
| Coelophysis | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Coelophysis) · Museum display surfaced. Seek a whole living animal. |
| Plateosaurus | Land dinosaur · Review | [Allosaurus28YT](https://sketchfab.com/3d-models/plateosaurus-gracilis-3ed357d22e5b4b0c8ecb110d63780de0) · 93,998 faces, 0 clips |
| Camarasaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Camarasaurus) |
| Argentinosaurus | Land dinosaur · Review | [Anees Animates](https://sketchfab.com/3d-models/animated-argentinosaurus-free-e5f130a58bb04eb18520bc25f9f01576) · 79,520 faces, 1 clip |
| Dreadnoughtus | Land dinosaur · Review | [Dodogamer](https://sketchfab.com/3d-models/dreadnoughtus-9450dd31d63244a188363d06786b150a) · 16,482 faces, 0 clips |
| Diplocaulus | Aquatic amphibian · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Diplocaulus) · Game-derived listings surfaced. Seek an original or author one. |
| Shunosaurus | Land dinosaur · Review | [oarfish](https://sketchfab.com/3d-models/shunosaurus-0ae6891850eb45d390f7b174257f86a8) · 33,034 faces, 0 clips |
| Sauropelta | Land dinosaur · Review | [Anees Animates](https://sketchfab.com/3d-models/animated-sauropelta-free-c6373f12f3954facb8d5fe48055c9161) · 82,742 faces, 1 clip |
| Euoplocephalus | Land dinosaur · Review | [budiastuti1271](https://sketchfab.com/3d-models/euoplocephalus-797f66f8ee074e779fbdd47f44fb0699) · 71,688 faces, 0 clips |
| Tuojiangosaurus | Land dinosaur · Review | [budiastuti1271](https://sketchfab.com/3d-models/tuojiangosaurus-478ce65ba1a0432f9d33dcfb9df338d0) · 37,128 faces, 0 clips |
| Miragaia | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Miragaia) |
| Chasmosaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Chasmosaurus) |
| Centrosaurus | Land dinosaur · Review | [Calditojohngabriel2013](https://sketchfab.com/3d-models/centrosaurus-75bc3af3b6cb414e86e4fec3d07e675a) · 1,762 faces, 0 clips |
| Pentaceratops | Land dinosaur · Review | [scribbleDib](https://sketchfab.com/3d-models/low-poly-dinosaur-pentaceratops-07bb4d0cb20d473280e348f18251847b) · 28,816 faces, 0 clips |
| Protoceratops | Land dinosaur · Review | [Dodogamer](https://sketchfab.com/3d-models/protoceratops-7fd825ea2bce431cb7ef8b307f890bbc) · 47,856 faces, 0 clips |
| Psittacosaurus | Land dinosaur · Review | [Allosaurus28YT](https://sketchfab.com/3d-models/psittacosaurus-mongoliensis-630a5074f880473988d65fa9f6d2dbfa) · 182,854 faces, 0 clips |
| Ouranosaurus | Land dinosaur · Review | [U.A.C.WAD](https://sketchfab.com/3d-models/ouranosaurus-24058bacd71b40b9b8073e64fc7b16c9) · 500 faces, 0 clips |
| Muttaburrasaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Muttaburrasaurus) |
| Ichthyosaurus | Marine reptile · Review | [Julian Johnson-Mortimer](https://sketchfab.com/3d-models/ichthyosaurus-ef8609f5efa84984bc1800bdb36aac3c) · 137,487 faces, 0 clips |
| Elasmosaurus | Marine reptile · Review | [mike69420](https://sketchfab.com/3d-models/elasmosaurus-38fac01003404e66963c7dd7269460a9) · 3,008 faces, 0 clips |
| Liopleurodon | Marine reptile · Review | [MUD](https://sketchfab.com/3d-models/liopleurodon-6a384a5a1aac45c3bcf0663fd9bc7bdd) · 4,152 faces, 0 clips |
| Kronosaurus | Marine reptile · Review | [PhantomAnimates](https://sketchfab.com/3d-models/kronosaurus-4ccc1917efb04c8aab37fdf16cd2fa5c) · 1,438 faces, 0 clips |
| Archelon | Marine turtle · Review | [MithosKuu](https://sketchfab.com/3d-models/archelon-668b69536a7444d19e30d17b34b8f5cd) · 1,590 faces, 0 clips |
| Leedsichthys | Marine fish · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Leedsichthys) |

### Proposed Stage 5 candidates

This original 70-name sourcing list includes Tylosaurus, now playable. With Indoraptor also in the game, 68 open places remain.

| Species | Starting point | Specific source or next step |
| --- | --- | --- |
| Carcharodontosaurus | Land dinosaur · Review | [Allosaurus28YT](https://sketchfab.com/3d-models/carcharodontosaurus-saharicus-c7acbfdffdd4431abfe06d18821af594) · 102,262 faces, 0 clips |
| Majungasaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Majungasaurus) |
| Abelisaurus | Land dinosaur · Review | [BlazerWolfy](https://sketchfab.com/3d-models/abelisaurus-111948e4aef44117b9e677c17c044ca9) · 287,532 faces, 0 clips |
| Aucasaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Aucasaurus) |
| Rugops | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Rugops) |
| Ekrixinatosaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Ekrixinatosaurus) |
| Skorpiovenator | Land dinosaur · Review | [scaryface7](https://sketchfab.com/3d-models/skorpiovenator-bustingorryi-dinosaur-rigged-2438b910bb3a4e51bf2770d1e62b751d) · 79,894 faces, 0 clips · Artist credits a separate cavity-map contributor. |
| Monolophosaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Monolophosaurus) |
| Cryolophosaurus | Land dinosaur · Review | [T reey](https://sketchfab.com/3d-models/cryolophosaurus-b0c1c8e642414c4381505b7a556000c4) · 11,056 faces, 1 clip |
| Guanlong | Land dinosaur · Review | [budiastuti1271](https://sketchfab.com/3d-models/guanlong-107a4c71f0c44009b1580a3dc8f4157d) · 25,058 faces, 0 clips |
| Dilong | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Dilong) |
| Daspletosaurus | Land dinosaur · Review | [Allosaurus28YT](https://sketchfab.com/3d-models/daspletosaurus-torosus-8418e73927c44381bab4713a01b1f35f) · 89,102 faces, 0 clips |
| Alioramus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Alioramus) |
| Lythronax | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Lythronax) |
| Teratophoneus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Teratophoneus) |
| Neovenator | Land dinosaur · Review | [U.A.C.WAD](https://sketchfab.com/3d-models/neovenator-7bae804141074716abaa9e6a57febe4a) · 500 faces, 0 clips |
| Concavenator | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Concavenator) |
| Saltasaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Saltasaurus) |
| Eustreptospondylus | Land dinosaur · Review | [PhantomAnimates](https://sketchfab.com/3d-models/eustreptospondylus-low-poly-d0219f90371d4343be22ab87a2c8f074) · 1,886 faces, 0 clips |
| Gorgosaurus | Land dinosaur · Review | [Reiderguy](https://sketchfab.com/3d-models/gorgosaurus-3a8206ffe4024dad9c34a30c3c4afa92) · 276 faces, 6 clips · Very low-detail candidate. |
| Australovenator | Land dinosaur · Review | [SebiRex123](https://sketchfab.com/3d-models/australovenator-wintonensis-9facca79e58c42809c191879f3e64869) · 37,680 faces, 0 clips |
| Megaraptor | Land dinosaur · Review | [Ivaskiv Grigory](https://sketchfab.com/3d-models/megaraptor-fb6eb4d4b8df4459a8b3c4b1623de7d8) · 7,752 faces, 0 clips |
| Irritator | Land dinosaur · Review | [davibastos2345](https://sketchfab.com/3d-models/irritator-challengeri-c91cc188cfa34c3190aa1e94975c704a) · 64,500 faces, 0 clips |
| Ichthyovenator | Land dinosaur · Review | [the real](https://sketchfab.com/3d-models/ichthyovenator-with-rig-and-a-texture-f48ccf3d088444088fecb3ad52285f39) · 21,868 faces, 0 clips |
| Austroraptor | Land dinosaur · Review | [Dodogamer](https://sketchfab.com/3d-models/austroraptor-a103ff6cdfbb47ebb56e7cb05632e1d4) · 15,130 faces, 1 clip |
| Dromaeosaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Dromaeosaurus) |
| Achillobator | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Achillobator) |
| Saurornitholestes | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Saurornitholestes) |
| Bambiraptor | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Bambiraptor) |
| Mononykus | Land dinosaur · Review | [SocialZhillistine](https://sketchfab.com/3d-models/mononykus-1fd89ec55f8544009bf845d133589415) · 49,856 faces, 0 clips |
| Alvarezsaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Alvarezsaurus) |
| Gigantoraptor | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Gigantoraptor) |
| Citipati | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Citipati) |
| Anzu | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Anzu) |
| Caudipteryx | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Caudipteryx) |
| Deinocheirus | Land dinosaur · Review | [Julian Johnson-Mortimer](https://sketchfab.com/3d-models/deinocheirus-893d4de08a9e4788938d370b8ad72c17) · 640,129 faces, 0 clips |
| Struthiomimus | Land dinosaur · Review | [CGC Studio](https://sketchfab.com/3d-models/struthiomimus-5d609a611dd34ac2824b27b02180e2a2) · 47,488 faces, 0 clips |
| Pelecanimimus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Pelecanimimus) |
| Beipiaosaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Beipiaosaurus) |
| Segnosaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Segnosaurus) |
| Nothronychus | Land dinosaur · Review | [Calditojohngabriel2013](https://sketchfab.com/3d-models/nothronychus-19857fec0045405e8f0ad956a4f0e05a) · 484 faces, 13 clips · Very low-detail candidate. |
| Massospondylus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Massospondylus) |
| Riojasaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Riojasaurus) |
| Mamenchisaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Mamenchisaurus) |
| Barosaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Barosaurus) |
| Giraffatitan | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Giraffatitan) |
| Europasaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Europasaurus) |
| Bajadasaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Bajadasaurus) |
| Rebbachisaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Rebbachisaurus) |
| Rapetosaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Rapetosaurus) |
| Patagotitan | Land dinosaur · Review | [SocialZhillistine](https://sketchfab.com/3d-models/patagotitan-5b8704c6512f4829b1c9553f7280d79b) · 20,516 faces, 0 clips |
| Alamosaurus | Land dinosaur · Review | [budiastuti1271](https://sketchfab.com/3d-models/alamosaurus-d3a9bcd0c41047bf902d90c7fbb4976a) · 215,338 faces, 0 clips |
| Dicraeosaurus | Land dinosaur · Review | [MithosKuu](https://sketchfab.com/3d-models/dicraeosaurus-6b54a44b696648fd9594aa569cf1f990) · 3,782 faces, 0 clips |
| Ampelosaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Ampelosaurus) |
| Cedarosaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Cedarosaurus) |
| Scelidosaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Scelidosaurus) |
| Gastonia | Land dinosaur · Review | [budiastuti1271](https://sketchfab.com/3d-models/gastonia-9fcb8c5fad3d4a20972a5d6c1e677286) · 20,094 faces, 0 clips |
| Edmontonia | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Edmontonia) |
| Nodosaurus | Land dinosaur · Review | [U.A.C.WAD](https://sketchfab.com/3d-models/nodosaurus-d59c66ab353942d0a54db1c4439f3be9) · 490 faces, 0 clips |
| Borealopelta | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Borealopelta) |
| Minmi | Land dinosaur · Review | [budiastuti1271](https://sketchfab.com/3d-models/minmi-418905db50be4fecbd21a1807bb91800) · 146,944 faces, 0 clips |
| Huayangosaurus | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Huayangosaurus) |
| Dacentrurus | Land dinosaur · Review | [Allosaurus28YT](https://sketchfab.com/3d-models/dacentrurus-armatus-dbe0a85041f9422e91591db4400899b9) · 116,222 faces, 0 clips |
| Pachyrhinosaurus | Land dinosaur · Review | [badanon1](https://sketchfab.com/3d-models/pachyrhinosaurus-ca69c20ba52245ffb5bfe7f139f282a6) · 5,776 faces, 0 clips |
| Kosmoceratops | Land dinosaur · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Kosmoceratops) |
| Einiosaurus | Land dinosaur · Review | [U.A.C.WAD](https://sketchfab.com/3d-models/einiosaurus-c4fec1f203954e64b579bf419c5b2b56) · 500 faces, 0 clips |
| Hybodus | Prehistoric shark · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Hybodus) |
| Tylosaurus | Already playable in Stage 4 | [Archive credits](../../CREDITS.md#archive-update) |
| Ophthalmosaurus | Marine reptile · Seek | [Further search](https://sketchfab.com/search?type=models&features=downloadable&q=Ophthalmosaurus) |
| Dunkleosteus | Armored fish · Review | [Urbilateria](https://sketchfab.com/3d-models/dunkleosteus-67481ecabaec4575a640404f993d4f1c) · 129,178 faces, 0 clips |
