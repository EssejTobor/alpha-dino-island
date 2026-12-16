---
id: alpha-dino-island-readme
version: "0.26.0"
title: Alpha Dino Island
type: index
summary: A first-person dinosaur and alphabet game a parent and child play together in the browser, offline. How to get it, how to play it, and how the repository and the game are organized.
created: 2026-12-05 5:50 PM EST
updated: 2026-12-16 2:24 AM EST
tags: [alpha-dino-island, game, dinosaurs, alphabet, structure, standards, plans]
related: [alpha-dino-island-handbook-standards]
---

# Alpha Dino Island

Explore a dinosaur island together. The grown-up steers with the mouse. The child spots animals, listens as you read their names aloud and types the first letter to calm a predator or help an injured plant-eater.

**Version 0.11.0** is the latest [release](CHANGELOG.md#0110--2026-12-08). You’ll need a computer with a mouse and keyboard. Once you’ve downloaded and unzipped the game, it runs offline in your browser without an account or installation.

[Download and open the game](#how-to-get-the-game-on-your-computer) · [How to play](#how-to-play) · [Saved worlds](#saving-your-world) · [Project map](#how-the-repository-is-organized)

## How to get the game on your computer

You do **not** need a GitHub account to download it.

### Step 1 — Download

1. Open the [game’s GitHub page](https://github.com/EssejTobor/alpha-dino-island/tree/main). At the top of the page, look just above the list of folders. Click the green **Code** button on the right.

   ![The Alpha Dino Island page. The green Code button sits above the file list, just to the left of About.](agents-workshop/readme-images/github-code-button.png)

2. In the **Code** menu, choose **Download ZIP**.

   ![The Code menu is open. Download ZIP is at the bottom, below Open with GitHub Desktop.](agents-workshop/readme-images/github-download-zip.png)

3. If a **Save As** window opens, choose **Downloads** and click **Save**. If the file starts downloading right away, wait for it to finish. The file is called `alpha-dino-island-main.zip`.

   ![Windows Save As example. The first arrow points to Downloads and the second points to the Save button beside the filename.](agents-workshop/readme-images/save-zip-to-downloads.png)

   If you can’t find the green button, this link starts the same download. [Download the game ZIP](https://github.com/EssejTobor/alpha-dino-island/archive/refs/heads/main.zip)

### Step 2 — Unzip

**On Windows**

1. Hold the **Windows** key and tap **E**. A File Explorer window opens. Click **Downloads** on the left.
2. Find **alpha-dino-island-main.zip**. Windows may hide the final **.zip**. Click the file once with the **right** mouse button, then click **Extract All…** in the menu.

   ![A Windows right-click menu for the ZIP file. The arrow points to Extract All.](agents-workshop/readme-images/windows-extract-all-menu.png)

3. In the window that opens, leave the folder name as it is and click **Extract**. When it finishes, look for the new **alpha-dino-island-main** folder in Downloads. Windows may already have opened it for you.

   ![Windows extraction window. Your folder name will be different from this example. The arrow points to Extract at the bottom right.](agents-workshop/readme-images/windows-extract-game.png)

**On a Mac**

1. Click **Finder** (the smiling face in the Dock), then click **Downloads** on the left.
2. Double-click **alpha-dino-island-main.zip**. A folder named **alpha-dino-island-main** appears beside it. If you already see that folder, continue to Step 3.

### Step 3 — Play

1. Open the new **alpha-dino-island-main** folder. If the only thing inside is another folder with the same name, open that one too. You’re in the right place when you see a **game** folder and a file called **index.html**.
2. Double-click **`index.html`**. On some computers it shows as **index** with a browser icon.
3. When the island’s title screen opens in your browser, click **New World**.

   <img src="agents-workshop/readme-images/start-new-world.png" width="560" alt="The Alpha Dino Island title screen has a New World button beneath the game title.">

**If it opens in the wrong program**, right-click `index.html` and choose **Open with**, then pick **Google Chrome** or **Microsoft Edge**. The game was tested in those two browsers on Windows. Safari and Firefox have not been tested yet.

**Tip:** add a bookmark while the game is open, so next time you can open it from the bookmark.

## How to play

### Your first encounter

A helicopter brings you to Beach Base. Choose **Skip arrival** to go straight to the beach. Hold the left mouse button to walk through the gate. Move the mouse to turn, then bring it back to the center to keep going straight.

Center the crosshair on a dinosaur to see its name. You can watch a healthy plant-eater without starting a question. If you spot a predator or an injured plant-eater, move closer until the game offers an action, then right-click.

Read the name together. For *Tyrannosaurus rex*, ask “What letter does Tyrannosaurus start with?” Have the child type **T** and press **Enter**. The question closes as soon as you answer.

### Controls

| What you do | What happens |
| --- | --- |
| Move the mouse | Turn to look around. Move back toward the center of the screen to go straight. |
| Hold the **left** mouse button | Walk forward. Let go to stop. |
| Hold **Shift** and the left mouse button | Run. |
| Tap **Space** on foot | Jump. Keep moving to clear a low rock. Wait until you land to jump again. |
| Center the crosshair on an animal | See its name, distance and whether it is dangerous. An amber **Injured · Needs help** label marks a hurt plant-eater. Look up to 30 m away on foot or 150 m from the helicopter. |
| **H** while on foot | Return beside the parked helicopter. Choose **Board helicopter** when you want to fly. |
| **Right-click** within reach of a predator or hurt plant-eater | Open the letter question with the animal’s name and pronunciation. |
| Type a letter **A–Z** | Enter your guess. Type another letter to change it before submitting. |
| **Enter** or **OK** | Submit the answer. After a missed rescue, right-click the animal to try again. |
| **Esc** or **Pause** | Pauses the game and shows the map. |
| House button (**Return to Beach**) | Takes you back to the beach. |

To cross a river, keep walking or running toward the opposite bank. You can also wade across Heron Lake and into the shallows along the beach. Deep ocean water stops you.

Walk around dinosaurs. You stop if you run straight into one and slide along its side if you approach at an angle. When **Right-click to heal** appears, you can start a rescue.

### Letters and discoveries

For a predator, a correct answer freezes it for five seconds and earns 100 points. A wrong answer costs one heart. A successful rescue earns 50 points and restores up to half a heart. Five correct letters in a row bring a surprise visitor.

Open **Pause** and choose **View discoveries** to revisit animals in the field notebook. On foot, choose **Track a new sighting** to look for a species you haven’t found yet.

Right-click an **A–Z machine** to practice matching letters. The machine stays open between answers. Choose **Return to the park** when you’re done.

**Dinosaur Studio** is inside the Visitor Center. From the starting beach, turn left toward the glass building and walk through the lit doorway. Press **E** or click **Open Dinosaur Studio**. Your island pauses while the exhibit opens in another tab. Choose **Back to game** at the top left of Studio, then **Resume** to keep exploring from the same spot.

### Travel by air or water

**Helicopter.** Go to the red-and-white helicopter and choose **Board helicopter**. Hold **Space** to climb, **Shift + Space** to descend and the left mouse button to fly forward. Press **L** over a landing site to land.

**Submarine.** Follow the **Ocean Berth** sign to the end of the wooden dock and choose **Board submarine**. Hold the left mouse button to move, **Shift + Space** to dive and **Space** to rise. Surface beside the beach dock and press **L** to get out.

### Saving your world

Choose **Saved worlds** on the title screen or in **Pause**. The game selects your most recent outing and marks it **Latest**. Choose **Continue** to pick up where you left off with the same animals.

Each world starts with the date and time you last played. Select a world, choose **Rename**, type a name like “Dino Camp” and choose **Save name**. The date stays under the name. Save a blank name to go back to the date alone.

To play again on the same terrain with the latest wildlife, select the world, expand **Start fresh on the same island** and choose **New from seed**. Your original outing stays in the list.

Choose **Delete** and check the name and date before you confirm. This removes only the selected world from this browser. Your downloaded copies stay where you put them. Clearing browser data can remove local worlds. If a file needs an older game version, open it in the version that created it.

To keep a world for good, or move it to another computer, open **Pause** and choose **Save World**. This downloads a small file ending in `.json`. If you chose a save folder, the game writes the copy there. Choose **Open World** and pick that file to open an independent copy.

## Is it safe?

The game runs locally in your browser. It stores settings and saved worlds in that browser. You control where exported copies go. Keep the extracted folder together so the game can find its models, sounds and other files offline.

## Compare wildlife layouts for playtesting

Open [the world editor](game/engine/debug/editor.html) from the extracted folder in Chrome or Edge. Choose **Random seed**. Switch between **A · Family** and **B · Trial** to compare the same terrain under two sets of wildlife rules. A uses the game’s defaults. In B, adjust **Meadow chance** to change how often the game tries to place animals beyond the gate. Ground and spacing can still rule out a spot.

Click open land to estimate what a player could spot in a full turn. The white frame shows the nine detailed terrain tiles. The map estimates sightings using distance and cover. Check the full view in play, then walk 10 m and turn again. **Play from camp** always starts the selected layout at Beach Base. Use **Back to editor** to discard the test and return to the comparison.

For a walk with the family, choose **New World** on the title screen. Pick a direction and look for the next land dinosaur as you approach the first. **Continue** keeps the original wildlife layout of a saved world.

The editor remembers the seed, selected layout and one named trial in this browser when local storage is available. **Reset B** restores the trial defaults. Test play never saves progress. Open [index.html](index.html) for family play.

## Inspect animals in Dinosaur Studio

The Visitor Center opens the same [Dinosaur Studio](agents-workshop/tools/dinosaur-studio.html) you can open directly offline. Choose a species, drag to orbit and scroll to zoom. Choose **Live pair** to compare two animals or two poses, or **Compare** to pin a still frame. **Capture** saves an image. Studio shows the full library, including surprises, and leaves your notebook and saved worlds alone. The [review guide](agents-workshop/notes/animal-review.md#how-to-review) explains the model controls.

## How the repository is organized

Start with the part of the game you want to understand. The tree shows the main folders and selected files. The links below it lead to the rules for each area.

```text
alpha-dino-island/
├── index.html                 Opens the game and loads its scripts and styles in order.
├── README.md                  Family guide and project map.
├── CREDITS.md                 Sources, licences and adaptations for models and sounds.
├── LICENSE                    Licence for the project's own code.
├── CHANGELOG.md               Released versions and dated project changes.
├── AGENTS.md                  Contributor instructions and decision responsibilities.
├── CLAUDE.md                  Loads the contributor instructions for Claude Code.
├── .gitignore                 Keeps local saves, source material and private checks out of Git.
├── .gitattributes             Git file handling and line endings.
│
├── game/
│   ├── world/                 The island and the things that live or move in it.
│   │   ├── chunk-generator.js Connects the parts that build each section of the island.
│   │   ├── terrain/           Land shape, water, sky and ground surfaces.
│   │   ├── places/            Landmarks, paths and the rules for locating them.
│   │   │   ├── camp/          Beach Base and the return point.
│   │   │   ├── helipad/       The helicopter's home pad.
│   │   │   ├── visitor-centre/ Visitor Center and the Studio entrance.
│   │   │   ├── dock/          Submarine berth.
│   │   │   ├── trails/        Paths, signs and boardwalks.
│   │   │   ├── tidegate-bridge/ Bridge across the channel.
│   │   │   └── heron-lake/    Lakeside clearing and landing site.
│   │   ├── plants/            Vegetation, rocks and riverbank scenery.
│   │   ├── items/             Collectible objects such as medical supplies.
│   │   ├── wildlife/          Placement, individual records, movement and shared behaviour.
│   │   │   └── species/       One folder per species, plus the _template/ for new ones.
│   │   ├── vehicles/          Vehicle models, controls and travel rules.
│   │   │   ├── helicopter/
│   │   │   └── submarine/
│   │   └── player/            Movement, player equipment and targeting.
│   ├── gameplay/              What the player's actions mean.
│   │   ├── letters/           Animal questions, letter matching and answer checks.
│   │   ├── health/            Hearts, bites, recovery and the end of an outing.
│   │   └── progress/          Points, streaks, rewards and discovery tracking.
│   ├── ui/                    Cards, menus, field displays, maps, notebook and editor controls.
│   ├── engine/                Services that run the game in the browser.
│   │   ├── core/              Startup, timing and seeded random numbers.
│   │   ├── rendering/         Drawing, detail settings and loading nearby terrain.
│   │   ├── camera/            Viewpoint and framing for encounters.
│   │   ├── input/             Keyboard and mouse input.
│   │   ├── audio/             Sound playback and audio assets.
│   │   ├── saving/            Browser storage, validation and portable world files.
│   │   ├── debug/             World editor entry point and inspection tools.
│   │   └── dependencies/      Three.js, sql.js and their licences.
│   └── saved-worlds/          Optional folder for exported copies. Ships empty.
│
├── handbook/                  Shared design, writing, engineering and review practices.
├── plans/                     Current work, future work, paused ideas and open questions.
├── archive/                   Tools for coordinating edits and recovering plan history.
└── agents-workshop/           Tools and supporting material for making and checking the game.
    ├── tools/                 Dinosaur Studio, asset preparation and portable file lists.
    ├── system-map/            Interactive diagrams and a species roster.
    ├── readme-images/         Screenshots for the installation guide.
    ├── checks/                Shared tests and model source inventory.
    ├── notes/                 Research and the coordination log.
    ├── playtests/             Local playtest material. Ships empty.
    └── docs/                  Local reference material. Ships empty.
```

### Where to start a change

Read [AGENTS.md](AGENTS.md) for contributor instructions and [Now](plans/now.md) for the latest decisions and checks. The [handbook](handbook/STANDARDS.md) covers shared practices. Each folder follows the nearest `STANDARDS.md` above it unless it has its own.

| If you’re working on… | Start here |
| --- | --- |
| What the player sees or earns | [Game, interface and gameplay](game/STANDARDS.md) |
| The island, objects or movement | [World](game/world/STANDARDS.md) and [Places](game/world/places/STANDARDS.md) |
| A species, its behaviour or where it appears | [Wildlife](game/world/wildlife/STANDARDS.md) and the [species template](game/world/wildlife/species/_template/SPECIES.md) |
| Loading, drawing or saving the game | [Engine](game/engine/STANDARDS.md) |
| Studio, model preparation or test material | [Workshop](agents-workshop/STANDARDS.md) |
| A proposal or an earlier decision | [Game design](handbook/game-design.md), [Plans](plans/STANDARDS.md) and [Plan history](archive/STANDARDS.md) |

The [interactive system map](agents-workshop/system-map/index.html#modules) includes an earlier example of wildlife placement. For current spacing rules, see [population sites](game/world/wildlife/population-sites.js). The [world editor](#compare-wildlife-layouts-for-playtesting) lets you compare those rules on the same island.

## How the game is organized

### Follow a rescue

Suppose a child spots an injured plant-eater. The change you want to make determines where to look.

| Question | Where the game decides it |
| --- | --- |
| Can the player reach the animal? | The [player’s targeting code](game/world/player/gauntlet-target.js) checks aim, distance and the line of sight. |
| What name and letter does the child see? | The [species folder](game/world/wildlife/species/) supplies the animal’s identity. The [question card](game/ui/question-card.js) presents it. |
| Did the child answer correctly? | [Encounters](game/gameplay/letters/encounters.js) checks the letter and applies the outcome. |
| What happens to the animal? | [Wildlife reactions](game/world/wildlife/encounter-reactions.js) update the individual animal. |
| How many points does a rescue earn? | [Scoring settings](game/gameplay/progress/scoring-settings.js) set the reward. |

### How the island remembers an outing

A **seed** is the number the game uses to build the island. It generates the terrain in sections called chunks. Adjacent chunks share the same terrain formula so their edges meet. The [renderer](game/engine/rendering/chunk-streaming.js) keeps detailed terrain near the player.

[Wildlife placement](game/world/wildlife/resident-placement.js) checks whether an animal fits at a proposed site. A species describes a kind of animal. A **resident** is one individual the player can encounter. The game keeps a [record of each resident](game/world/wildlife/resident-book.js) even when its model is out of view.

Two outings can use the same seed and have different rescue histories. [Browser storage](game/engine/saving/world-database.js) keeps each outing separately in IndexedDB using SQLite. [Portable files](game/engine/saving/world-files.js) carry an outing between computers. See [Saving your world](#saving-your-world) to choose which copy to open.

## License and credits

[Asset credits](CREDITS.md) list the artists, recording sources, licences and adaptations. The game also includes [Three.js](game/engine/dependencies/THREE-LICENSE.txt) for 3D graphics and [sql.js](game/engine/dependencies/SQL-JS-LICENSE.txt) for offline storage.

This is a non-commercial fan project. Indominus rex, Distortus rex, Indoraptor and Godzilla are characters owned by their respective rights holders. This project is not affiliated with or endorsed by them.

The game's own code is released under the [MIT License](LICENSE): you may use, change and share it, as long as you keep the copyright notice.
