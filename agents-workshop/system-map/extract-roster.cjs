"use strict";
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {root, through, speciesFiles} = require("../tools/game-files.cjs");

// Follow the playable entry's order, including species derived from earlier rigs.
const context = vm.createContext({console});
context.window = context;
for (const file of through("game/world/wildlife/land-models.js")) {
  if (!file.includes("/dependencies/")) vm.runInContext(fs.readFileSync(path.join(root,file),"utf8"),context,{filename:file});
}
const island = context.DinoIsland;
const roster = Object.entries(island.species).map(([key,s]) => {
  const directory = s.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const definition = "game/world/wildlife/species/" + directory + "/species.js";
  if (!speciesFiles.includes(definition)) throw Error("Missing species definition: " + definition);
  return {key, name:s.name, letter:s.letter, predator:!!s.predator, aquatic:!!s.aquatic,
    habitat:s.habitat, interaction:s.interaction, length:+s.length.toFixed(1), walk:+s.walkSpeed.toFixed(1),
    run:+s.runSpeed.toFixed(1), alert:s.alertRange || null, definition};
});
const output = "// Generated from the playable catalogue by extract-roster.cjs.\nwindow.ROSTER=" + JSON.stringify(roster)
  + ";\nwindow.GAME_SETTINGS=" + JSON.stringify(island.settings) + ";\n";
fs.writeFileSync(path.join(__dirname,"roster.js"),output);
console.log(roster.length + " species written.");
