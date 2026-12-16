"use strict";
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const scripts = Array.from(html.matchAll(/<script defer src="([^"]+)"><\/script>/g), m => m[1]);
const stylesheets = Array.from(html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g), m => m[1]);
const boot = "game/engine/core/boot.js";
const runtimeScripts = scripts.filter(file => file !== boot);
const speciesFiles = scripts.filter(file => file.endsWith("/species.js"));
const fieldGuides = speciesFiles.map(file => file.replace(/species\.js$/, "field-guide.js"))
  .filter(file => fs.existsSync(path.join(root,file)));

const speciesArt = {};
for (const file of speciesFiles) {
  const text = fs.readFileSync(path.join(root, file), "utf8");
  const match = text.match(/speciesArt\.(\w+)\s*=\s*"([^"]+)"/);
  if (match) speciesArt[match[1]] = match[2];
}

// Art studies can choose the procedural rigs before the detailed models are installed.
function through(lastScript) {
  const index = runtimeScripts.indexOf(lastScript);
  if (index < 0) throw Error("Missing game script: " + lastScript);
  return runtimeScripts.slice(0, index + 1);
}
// The Visitor Center opens the same offline Studio as the standalone link.
const studioFiles=["dinosaur-studio.html","dinosaur-studio.css","dinosaur-studio.js","studio-roster.js","studio-stage.js"]
  .map(name=>"agents-workshop/tools/"+name);
const portableFiles = [...new Set([
  ...studioFiles,
  "index.html", "game/engine/debug/editor.html", ...stylesheets, ...scripts, ...Object.values(speciesArt), ...fieldGuides,
  "game/engine/dependencies/THREE-LICENSE.txt", "game/engine/dependencies/SQL-JS-LICENSE.txt", "CREDITS.md", "LICENSE"
])];

module.exports = {root, boot, scripts, runtimeScripts, through, speciesFiles, speciesArt, fieldGuides, portableFiles};
