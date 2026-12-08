# Alpha Dino Island

A first-person dinosaur adventure for a parent and a young child to play together. You explore an island on foot, by helicopter and by submarine. When you meet a dinosaur, the child types the first letter of its name — **T** for *Tyrannosaurus*, **S** for *Stegosaurus* — and learns the alphabet along the way.

The game runs in your web browser, but it does **not** need the internet, an account, or any installation. You download one folder and open one file.

> **This is an early version (0.10.1).** It's playable, but some things may not work right yet. It needs a computer with a **mouse and keyboard**. Phones and tablets are not supported yet.

---

## How to get the game on your computer

You do **not** need a GitHub account to download it.

### Step 1 — Download

1. At the top of this page, click the green **`<> Code`** button.
2. In the menu that opens, click **Download ZIP**.
3. Your browser saves a file called something like `alpha-dino-island-main.zip`, usually in your **Downloads** folder. It's about 35 MB.

### Step 2 — Unzip

A ZIP file is a packed folder. You need to unpack it first.

- **Windows:** open your Downloads folder, right-click the ZIP file, choose **Extract All…**, then click **Extract**.
- **Mac:** open your Downloads folder and double-click the ZIP file. A normal folder appears next to it.

You can move the unpacked folder anywhere you like, such as your Desktop or Documents. Keep everything inside it together.

### Step 3 — Play

1. Open the unpacked folder.
2. Double-click the file named **`index.html`**. (On some computers it shows as just **index**, with a browser icon.)
3. The game opens in your web browser. Click **New World** to start.

**If it opens in the wrong program**, right-click `index.html` and choose **Open with**, then pick **Google Chrome** or **Microsoft Edge**. The game was tested in those two browsers on Windows. Safari and Firefox have not been tested yet.

**Tip:** add a bookmark while the game is open, so next time you can open it from the bookmark.

---

## How to play

The grown-up steers with the mouse. The child answers with the keyboard.

| What you do | What happens |
| --- | --- |
| Move the mouse | Turn to look around. Move back toward the center of the screen to go straight. |
| Hold the **left** mouse button | Walk forward. Let go to stop. |
| Hold **Shift** and the left mouse button | Run. |
| **Right-click** on a dinosaur | Opens its letter question. Meat-eaters get stunned; hurt plant-eaters get healed. |
| Type a letter **A–Z** | Answers the question. Typing another letter replaces it. |
| **Enter** or the **OK** button | Checks the answer. Press Enter again to keep exploring. |
| **Space**, or the **Dad hint** button | Shows the dinosaur's name, so the grown-up can say it out loud. |
| **Esc** or **Pause** | Pauses the game and shows the map. |
| House button | Takes you back to the beach. |

**Getting started:** a helicopter brings you to a beach. Choose **Skip arrival** to start right away. Look through the gate for your first dinosaur, then follow the trail inland.

**Scoring:** a correct answer for a meat-eater earns 100 points and freezes it for five seconds. A wrong answer lets it take one bite before it runs away. A correct answer for a hurt plant-eater earns 50 points and gives back half a heart. Five correct letters in a row bring a surprise visitor.

**The A–Z machine:** at the visitor center, right-click the **A–Z** machine for a letter-matching game.

**Flying the helicopter:** walk to the red-and-white helicopter on the beach and choose **Board helicopter**. Hold **Space** to go up, **Shift + Space** to go down, and the left mouse button to fly forward. Press **L** to land.

**Diving in the submarine:** follow the **Ocean Berth** sign to the end of the wooden dock and choose **Board submarine**. Hold the left mouse button to move, **Shift + Space** to dive and **Space** to rise. Press **L** by the dock to get out.

### Saving your world

The game saves your progress in the browser automatically, and **Continue** on the title screen picks up where you left off.

To keep a world for good, or move it to another computer, open **Pause** and choose **Save World**. This downloads a small file ending in `.json`. Later, choose **Open World** on the title screen and pick that file.

---

## Is it safe?

The game is plain web files: HTML, JavaScript and CSS. It runs entirely on your own computer, makes no internet connections, installs nothing, and collects nothing.

---

## For developers

The game is a set of classic scripts loaded by `index.html`, with a local copy of [Three.js](https://threejs.org/) in `vendor/`. There is no build step: edit a file and reload the page. `tools/playable-files.cjs` lists every file the game needs to run.

| File | What it controls |
| --- | --- |
| `settings.js` | Health, scoring, streak length, movement, reach, population and graphics limits |
| `creatures.js` | The original eight animals: skeletons, skin and movement |
| `expedition-species.js`, `watershed-species.js`, `expedition-models.js` | The expanded roster, encounter settings and built-in land models |
| `hybrid-assets/`, `hybrid-models.js`, `hybrid-motion.js` | The two supplied film-creature models and their movement |
| `archive-land.js`, `archive-assets/`, `safari-models.js`, `safari-assets/` | The other supplied dinosaur models |
| `wildlife.js` | Animal behavior: wandering, stalking, grazing, hunting and repopulation |
| `park.js`, `safari-terrain.js` | Terrain, lighting, landmarks, paths, collision and line of sight |
| `pilot.js`, `aircraft-assets/` | Helicopter controls, landing and parking |
| `dive.js`, `submarine-model.js`, `ocean-archive.js`, `ocean-assets/`, `marine-wildlife.js`, `waterway-models.js` | Submarines and water animals |
| `equipment.js` | Helicopter, camera, gauntlet, particles and synthesized sound |
| `game.js` | Game state, inputs, letter checking, rewards and recovery |
| `interface.js`, `index.html`, `island.css` | Questions, on-screen display, map and controls |
| `world-files.js`, `safari-residents.js` | Saving, loading and resident animals |
| `boot.js` | Starting the renderer |

The scripts in `tools/` are development checks and model converters. They need [Node.js](https://nodejs.org/) and [Playwright](https://playwright.dev/). For example, `node tools/rules-check.cjs` checks the scoring rules. Some checks expect saved test worlds and screenshots under `proof/`, which are not included in this repository.

Development history: [PLAN.md](PLAN.md) (plan and verification), [CHANGELOG.md](CHANGELOG.md) (release notes) and [build docs](build%20docs/) (stage briefs, model research and work log). Links in those files to screenshots, videos and test results under `proof/` point to development records that are not included here.

---

## License and credits

3D models by other artists are used under their own licenses, mostly [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Each artist, source and licence is listed in [build docs/ASSET-CREDITS.md](build%20docs/ASSET-CREDITS.md). Three.js is MIT-licensed: see [vendor/THREE-LICENSE.txt](vendor/THREE-LICENSE.txt).

This is a non-commercial fan project. Indominus rex, Distortus rex, Indoraptor and Godzilla are characters owned by their respective rights holders. This project is not affiliated with or endorsed by them.

The game's own code is released under the MIT License: you may use, change and share it, as long as you keep the copyright notice.
