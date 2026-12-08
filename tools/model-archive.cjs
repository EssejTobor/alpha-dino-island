"use strict";
// Folder holding the original downloaded model packages (not part of this repository).
module.exports = process.env.DINO_MODEL_ARCHIVE || require("node:path").join(__dirname, "..", "reference-assets");
