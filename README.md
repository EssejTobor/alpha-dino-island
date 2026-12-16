---
id: alpha-dino-island-readme
version: "0.27.1"
title: Alpha Dino Island
type: index
summary: A first-person dinosaur and alphabet game a parent and child play together in the browser, offline. How to get it, how to play it, and how the repository and the game are organized.
created: 2026-12-05 5:50 PM EST
updated: 2026-12-16 12:17 PM EST
tags: [alpha-dino-island, game, dinosaurs, alphabet, structure, standards, plans]
related: [alpha-dino-island-handbook-standards]
---

# Alpha Dino Island

**Alpha Dino Island is a free computer game you play side by side with a young child who’s learning the alphabet.** You steer with the mouse while your child spots dinosaurs and picks where to explore next. You can walk across the island, fly a helicopter or take a submarine out to sea.

When you find a hurt dinosaur or face a predator, the game shows you its name and how to say it. Read the name aloud together and let your child find the first letter on the keyboard. The right letter can help a *Stegosaurus* back to its feet or stop a *Tyrannosaurus rex* in its tracks.

![A Brachiosaurus beside the trail at Beach Base.](agents-workshop/readme-images/beach-brachiosaurus.jpg)

**[Download Alpha Dino Island (ZIP)](https://github.com/EssejTobor/alpha-dino-island/archive/refs/heads/main.zip)** · [See the game](.github/README.md) · [Getting started](#how-to-get-the-game-on-your-computer) · [How to play](#how-to-play) · [Saving your world](#saving-your-world)

The game runs in your web browser, but it does **not** need the internet, an account, or any installation. You download one folder and open one file.

> **This is an early version.** It needs a computer with a **mouse and keyboard**. Phones and tablets are not supported yet.

## How to get the game on your computer

You do **not** need a GitHub account to download it.

Already downloaded the ZIP? Go straight to [Step 2 — Unzip](#step-2--unzip).

### Step 1 — Download

1. Open the [game’s GitHub page](https://github.com/EssejTobor/alpha-dino-island/tree/main). At the top of the page, look just above the list of folders. Click the green **Code** button on the right.

   ![The Alpha Dino Island page. The green Code button sits above the file list, just to the left of About.](agents-workshop/readme-images/github-code-button.png)

2. A menu opens underneath **Code**. Click its last item, **Download ZIP**.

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

The grown-up steers with the mouse. The child answers with the keyboard.

| What you do | What happens |
| --- | --- |
| Move the mouse | Turn to look around. Move back toward the center of the screen to go straight. |
| Hold the **left** mouse button | Walk forward. Let go to stop. |
| Hold **Shift** and the left mouse button | Run. |
| Tap **Space** on foot | Jump. Keep moving to clear a low rock. Wait until you land to jump again. |
| Center the crosshair on an animal | See its name, distance and whether it is dangerous. An amber **Injured · Needs help** label marks a hurt plant-eater. Look up to 30 m away on foot or 150 m from the helicopter. |
| **H** while on foot | Return beside the parked helicopter. Choose **Board helicopter** when you want to fly. |
| **Right-click** on a predator or hurt plant-eater | See the animal’s full name and how to say it. Ask the child which letter comes first. |
| Type a letter **A–Z** | Answers the question. Typing another letter replaces it. |
| **Enter** or the **OK** button | Checks the letter and immediately returns you to the game. After a missed rescue, right-click the same animal to try again. |
| **Esc** or **Pause** | Pauses the game and shows the map. |
| House button (**Return to Beach**) | Takes you back to the beach. |

To cross a river, keep walking or running toward the opposite bank. You can also wade across Heron Lake and into the shallows along the beach. Deep ocean water stops you.

Walk around dinosaurs. You stop if you run straight into one and slide along its side if you approach at an angle. When **Right-click to heal** appears, you can start a rescue.

**Getting started:** a helicopter brings you to a beach. Choose **Skip arrival** to start right away. Look through the gate for your first dinosaur, then follow the trail inland.

**Scoring:** a correct answer for a meat-eater earns 100 points and freezes it for five seconds. A wrong answer lets it take one bite before it runs away. A correct answer for a hurt plant-eater earns 50 points and gives back half a heart. Five correct letters in a row bring a surprise visitor.

**Dinosaur Studio** is inside the Visitor Center. From the starting beach, turn left toward the glass building and walk through the lit doorway. Press **E** or click **Open Dinosaur Studio**. Your island pauses while the exhibit opens in another tab. Choose **Back to game** at the top left of Studio, then **Resume** to keep exploring from the same spot.

**The A–Z machine** near Beach Base offers a separate letter-matching game. Right-click the machine to play.

**Flying the helicopter:** walk to the red-and-white helicopter on the beach and choose **Board helicopter**. Hold **Space** to go up, **Shift + Space** to go down, and the left mouse button to fly forward. Press **L** to land.

**Diving in the submarine:** follow the **Ocean Berth** sign to the end of the wooden dock and choose **Board submarine**. Hold the left mouse button to move, **Shift + Space** to dive and **Space** to rise. Surface beside the beach dock and press **L** to get out.

### Saving your world

Choose **Saved worlds** on the title screen or in **Pause**. The game selects your most recent outing and marks it **Latest**. Choose **Continue** to pick up where you left off with the same animals.

Each world starts with the date and time you last played. Select a world, choose **Rename**, type a name like “Dino Camp” and choose **Save name**. The date stays under the name. Save a blank name to go back to the date alone.

To play again on the same terrain with the latest wildlife, select the world, expand **Start fresh on the same island** and choose **New from seed**. Your original outing stays in the list.

Choose **Delete** and check the name and date before you confirm. This removes only the selected world from this browser. Your downloaded copies stay where you put them. Clearing browser data can remove local worlds. If a file needs an older game version, open it in the version that created it.

To keep a world for good, or move it to another computer, open **Pause** and choose **Save World**. This downloads a small file ending in `.json`. If you chose a save folder, the game writes the copy there. Choose **Open World** and pick that file to open an independent copy.

## Is it safe?

The game is plain web files: HTML, JavaScript and CSS. It runs entirely on your own computer, makes no internet connections, installs nothing, and collects nothing.

## About the project

The last accepted release is [0.11.0](CHANGELOG.md#0110--2026-12-08). The download includes [work in progress for 0.12.0](plans/now.md). See the [roadmap](plans/next.md) for what comes next and the [changelog](CHANGELOG.md) for what changed. To work on the game, start with [AGENTS.md](AGENTS.md).

## Compare wildlife layouts for playtesting

For a temporary test, double-click [the world editor](game/engine/debug/editor.html) in Chrome or Edge. Choose **Random seed**. Switch between **A · Family** and **B · Trial**. A uses the current game. B starts with wider spacing. **Meadow chance** controls whether the game tries to place land animals beyond the gate and on either side. Every dinosaur starts at least 31 m from camp.

Click open land to estimate what a player could spot in a full turn. The white frame shows the nine detailed terrain tiles. The map estimates sightings using distance and cover. Check the full view in play, then walk 10 m and turn again. **Play from camp** always starts the selected layout at Beach Base. Use **Back to editor** to discard the test and return to the comparison.

For a walk with the family, choose **New World** on the title screen. Pick a direction and look for the next land dinosaur as you approach the first. **Continue** keeps the original wildlife layout of a saved world.

The editor remembers the seed, selected layout and one named trial in this browser when local storage is available. **Reset B** restores the trial defaults. Test play never saves progress. Open [index.html](index.html) for family play.

## Inspect animals in Dinosaur Studio

The Visitor Center opens the same [Dinosaur Studio](agents-workshop/tools/dinosaur-studio.html) you can open directly offline. Choose a species, drag to orbit and scroll to zoom. Choose **Live pair** to compare two animals or two poses, or **Compare** to pin a still frame. **Capture** saves an image. Studio shows the full library, including surprises, and leaves your notebook and saved worlds alone. The [review guide](agents-workshop/notes/animal-review.md#how-to-review) explains the model controls.

## How the repository is organized

For contributor work, start at [AGENTS.md](AGENTS.md). Open a new Codex session in the game folder. When entering from the ADF workspace or resuming an older session, read the game’s instructions directly. [Codex discovers instructions](https://developers.openai.com/codex/guides/agents-md/) along the path to its starting directory.

Use [Game design and systems engineering](handbook/game-design.md) to develop a play idea, [Workflow](handbook/workflow.md#working-alongside-other-sessions) to share an assignment and [Plan history](archive/STANDARDS.md) to recover earlier decisions.

Open the [interactive system map](agents-workshop/system-map/index.html#modules) to find the code for a change. Its earlier crowding example follows the size of a patch of land, the animals placed there and the rule that wakes the nearest nine. The roster links each animal to its own folder. The tree describes the intended design. See [population-sites.js](game/world/wildlife/population-sites.js) for current spacing rules and the [0.12.0 changes](plans/now.md) for work still in progress.

```
alpha-dino-island/
│
├── index.html            The file you double-click to play, offline, with nothing to install.
├── README.md             What the game is, how to play it, and how the repository and the game are organized.
├── .github/README.md     The welcome page GitHub shows first, with gameplay pictures and a download link.
├── AGENTS.md             Where to start, what to decide, how to coordinate work and what to hand over.
├── CLAUDE.md             Loads AGENTS.md for Claude Code.
├── CHANGELOG.md          Game releases and separately dated changes to how contributors work.
├── CREDITS.md            Every model made by someone else: its title, author, source, licence, and what
│                         we changed. Ships with the game, as the models' licences require.
├── LICENSE               What others may do with the game's own code.
│
├── archive/              Contributor tools for coordinating shared edits and recovering plan history.
│   ├── session.py        Check for intervening edits and preserve local drafts of the plans.
│   ├── post-commit       Start the plan archive after a local game commit.
│   └── plans.py          Index plan revisions and preserve retired sections.
│
├── handbook/             HOW ALL WORK ON THE GAME IS DONE, for people and agents alike: the workflow from
│   │                     idea to release, what finished looks like, how work is checked, how documents
│   │                     and code are written. Written once for the whole repository, and updated as
│   │                     we find better ways of working.
│   ├── principles.md     How to make decisions when an example doesn't cover the case.
│   ├── game-design.md    How to turn a play goal into a recommendation and test a proposed rule.
│   ├── knowledge.md      How to preserve decisions, evidence and shared meanings across sessions.
│   ├── workflow.md       How work moves from an idea to a release; working with the user and other sessions.
│   ├── done.md           What finished looks like for each kind of work.
│   ├── verification.md   How each kind of work is checked, and by whom.
│   ├── audit.md          When a fresh reviewer can catch an important mistake.
│   ├── documents.md      Document names, metadata, versions, root files, and how standards are written.
│   ├── writing.md        How every document is written.
│   └── code.md           How the game's code is written.
│
├── plans/                Current assignments, decisions and next steps. Accepted releases go in CHANGELOG.md.
│   ├── animal-development.md   Animal work and the checks for each model.
│   ├── now.md            Where to resume, what is authorized, what needs a decision and what has been checked.
│   ├── next.md           The roadmap, including agreed work, recommended order and longer-term possibilities.
│   ├── on-hold.md        Work the user has paused, with the reason when known.
│   └── questions.md      Questions waiting on the user, each with what it blocks.
│
├── game/                 The playable game and its contributor guidance. The portable copy includes runtime files and credits.
│   │
│   ├── world/            EVERYTHING THAT PHYSICALLY EXISTS. Builds itself chunk by chunk from the seed.
│   │   │                 Holds the generator that runs each chunk through the folders below in order.
│   │   │
│   │   ├── terrain/      The land: shape, hills, coast, rivers, lake, water and sky. Decides the biome
│   │   │                 at each spot (beach, meadow, forest, ridge, river, ocean). Wildlife checks
│   │   │                 the ground and water before placing animals.
│   │   │
│   │   ├── places/       Spots with a purpose, one folder each. Each place says where it can stand,
│   │   │   │             builds itself, and sets the character of its surroundings.
│   │   │   ├── camp/            Where every outing starts and ends. Calm: no animals live here.
│   │   │   ├── helipad/         The helicopter pad; the view from it through the gate stays open.
│   │   │   ├── visitor-centre/  Visitor Center gallery, Dinosaur Studio entrance and A–Z machines.
│   │   │   ├── dock/            Where the submarine is boarded and returned.
│   │   │   ├── trails/          Walking trails, signs and boardwalks.
│   │   │   ├── tidegate-bridge/ Where walkers cross the waterway.
│   │   │   └── heron-lake/      The lake and its clearing, with a helicopter landing spot.
│   │   │
│   │   ├── plants/       Trees, bushes, grass and stones. Each kind says which biomes it grows in, how
│   │   │                 thickly, and whether animals eat it or hide in it.
│   │   │
│   │   ├── items/        Things lying in the world that the player can pick up, such as medical supplies.
│   │   │
│   │   ├── wildlife/     Where wildlife can settle, how neighbouring sites share space, which encounter
│   │   │   │             begins there and which individuals remain. Also handles shared habits such as
│   │   │   │             grazing, fleeing, defending and hunting.
│   │   │   │
│   │   │   ├── population-v3.js   Keeps the wildlife rules for saves made with generator 3.
│   │   │   └── species/  ONE FOLDER PER SPECIES: triceratops/, tyrannosaurus-rex/, godzilla/ and so on.
│   │   │       │         Everything about that animal lives in its folder: its name, how to say it and
│   │   │       │         its first letter, body, size, speed, movement environment and group behavior,
│   │   │       │         which shared habits it uses and anything only
│   │   │       │         it does (Godzilla's hug); its game-ready model and skins. The credit for a
│   │   │       │         model made by someone else is in CREDITS.md.
│   │   │       └── _template/  The species folder to copy when adding a new animal.
│   │   │
│   │   ├── vehicles/     One folder per vehicle, each with its model, controls, landing or docking, and
│   │   │   │             where it is parked.
│   │   │   ├── helicopter/
│   │   │   └── submarine/
│   │   │
│   │   └── player/       The player's body in the world: walking, running, looking, the gauntlet they
│   │                     carry and fire, being bitten.
│   │
│   ├── gameplay/         THE RULES OF PLAY. What the game is about, though you can't see it in the world.
│   │   ├── letters/      Letter questions: when one opens, checking the typed letter, and what
│   │   │                 right and wrong answers mean.
│   │   │                 Also the A–Z machine's letter game.
│   │   ├── health/       Hearts, protection after a bite, what a medical supply restores, running out.
│   │   └── progress/     Streak of correct letters, score, rewards such as Godzilla's visit, and the
│   │                     notebook of species found.
│   │
│   ├── ui/               WHAT IS DRAWN FLAT ON TOP OF THE SCREEN: the question card showing the
│   │                     dinosaur's name and how to say it, feedback, hearts and
│   │                     score, compass, map, pause menu, notebook pages, title screen, lettering and colours.
│   │
│   ├── engine/           THE INVISIBLE MACHINERY. Never decides how the game plays; makes it run.
│   │   ├── core/         Starts the game, runs everything many times a second and turns the seed into
│   │   │                 the world's random numbers. The script list is in index.html.
│   │   ├── rendering/    Draws the world: which chunks are kept and drawn in detail, haze, near and far
│   │   │                 versions of models. Wildlife decides which animals are active.
│   │   ├── camera/       Where the view is: walking, cockpits, framing an animal for a question.
│   │   ├── input/        Mouse and keyboard in every mode.
│   │   ├── audio/        Plays the sounds each thing asks for.
│   │   ├── saving/       Stores each outing in a SQLite database in IndexedDB. Opens and deletes saved
│   │   │                 worlds and handles portable copies.
│   │   ├── debug/        The offline world editor and inspection tools for comparing wildlife,
│   │   │                 terrain, safe areas and sight lines.
│   │   └── dependencies/ Code written by others that the game relies on, each beside its licence: the
│   │                     Three.js 3D library and sql.js for offline SQLite.
│   │
│   └── saved-worlds/     Optional folder for exported worlds. Automatic saves stay in the browser.
│                         Family and test saves stay on the machine where they are kept.
│
└── agents-workshop/      WHERE PEOPLE AND AGENTS BUILD, DOCUMENT AND CHECK THE GAME.
    ├── system-map/       The explainer of how the game works: what affects what.
    ├── readme-images/    Public gameplay pictures and the illustrated download and setup steps.
    ├── playtests/        The user's screenshots and notes from playing, one dated folder per playtest, kept
    │                     beside later results so a fix can be compared with what prompted it.
    ├── checks/           Check results and test scripts: screenshots, recordings, results, and the saved
    │                     worlds tests start from. Private evidence remains local.
    │   ├── test-plan-archive.py   Shared tests of plan history and concurrent edits.
    │   └── archive-update/  The public source-inventory.json records the 25 supplied models and their licences.
    ├── tools/            Dinosaur Studio, model preparation and portable game copies.
    ├── notes/            Written here while working: the coordination log between sessions, research.
    └── docs/             References collected from outside, such as licence texts and legal pages.
```


The main folders (`game/`, `game/world/`, `game/world/places/`, `game/world/wildlife/`, `game/engine/`, `plans/`, `archive/`, `handbook/` and `agents-workshop/`) each have a `STANDARDS.md`: the design of that part, saying what it is, how it must work, what good enough looks like, and how we check it. A folder without one follows the nearest standard above it. Original downloaded models stay outside the repository; only game-ready copies are in `game/`.

## How the game is organized

**Each thing carries its own logic.** The folder for a thing holds how it generates itself and how it behaves, as well as its numbers and models.

**When one thing acts on another,** for example the player fires at an animal or an animal bites the player, the one who acts owns the action and the one affected owns its reaction. The player's gauntlet fires; the animal decides how it reacts; gameplay decides what the hit means (a letter question).

**Physical things live in the world; their meaning lives in gameplay.** A medical supply lies on the ground in the world; that it restores a heart is gameplay. The A–Z machine stands at the visitor centre; its letter game is gameplay.

**The world builds itself.** It is generated in chunks, squares of land worked out on demand from the world's seed. For each new chunk:
1. Terrain decides the land's shape and its biome.
2. Places, plants and items use the terrain to find suitable positions.
3. [Wildlife](game/world/wildlife/STANDARDS.md) spaces animals along trails and across open ground. It chooses the kind of encounter, favours different first letters nearby and checks that the animal fits. A forest and a meadow can draw from the same land species.

Neighbouring chunks join up without seams because the land comes from one continuous formula, not pieces stitched together. How many chunks are kept in memory and drawn is a separate question for the engine.

**The world remembers its animals.** The seed and placement rules determine where each animal starts. After that, the game remembers the individual, including movement and rescues. Returning to a place or changing detail keeps the same residents.

## License and credits

3D models by other artists are used under their own licenses, mostly [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Each artist, source and licence is listed in [CREDITS.md](CREDITS.md). Three.js is MIT-licensed: see [game/engine/dependencies/THREE-LICENSE.txt](game/engine/dependencies/THREE-LICENSE.txt).

This is a non-commercial fan project. Indominus rex, Distortus rex, Indoraptor and Godzilla are characters owned by their respective rights holders. This project is not affiliated with or endorsed by them.

The game's own code is released under the [MIT License](LICENSE): you may use, change and share it, as long as you keep the copyright notice.
