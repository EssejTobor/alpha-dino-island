"use strict";

// Developer check. The inspection API chooses a seed or a viewpoint. All
// challenges, damage, rewards, submissions, and exits use game controls.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { launch, open, root, proof } = require("./browser.cjs");
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const species = {
  raptor: ["Velociraptor", "V", 100], rex: ["Tyrannosaurus rex", "T", 100],
  carno: ["Carnotaurus", "C", 100], spino: ["Spinosaurus", "S", 100],
  trike: ["Triceratops", "T", 50], stego: ["Stegosaurus", "S", 50],
  anky: ["Ankylosaurus", "A", 50], brachio: ["Brachiosaurus", "B", 50]
};
const report = { checks: [], views: [], blankFocusedEncounters: 0, failures: [] };
let browser, run, page, stage;

function checked(description, detail) {
  report.checks.push({ description, detail });
  console.log("PASS", description);
}
const state = () => page.evaluate(() => window.IslandInspection.state());
const phase = name => page.waitForFunction(value => document.body.dataset.phase === value, name, { timeout: 16000 });
const value = id => page.locator("#" + id).textContent();
const answerBox = () => page.locator("input#answer");
async function blankDinosaurEntry(key) {
  const input = answerBox();
  assert.equal(await input.inputValue(), "");
  assert.equal((await input.getAttribute("placeholder")) || "", "");
  assert.ok(await input.evaluate(node => document.activeElement === node), "Answer field automatically focused");
  assert.ok(await page.locator("#answer-label").isVisible(), "Answer field label is visible");
  assert.equal(await page.locator("#hint-line").isVisible(), false, "Dinosaur name remains hidden");
  const visible = await page.locator("#encounter").innerText();
  assert.ok(!visible.toLowerCase().includes(species[key][0].toLowerCase()), "Prompt must hide the species name");
  assert.ok(!new RegExp("\\b" + species[key][1] + "\\b").test(visible), "Prompt must hide the starting letter");
}
async function click(id) { await page.locator("#" + id).click(); }
async function face(id) {
  const result = await page.evaluate(target => window.IslandInspection.face(target), id);
  assert.ok(result, "No visible approach to " + id);
}
async function fire() {
  const { width, height } = page.viewportSize();
  await page.mouse.click(width / 2, height / 2, { button: "right" });
}
async function fresh(seed) {
  await page.evaluate(s => window.IslandInspection.restart(s), seed);
  await phase("explore");
  const s = await state();
  assert.deepEqual([s.health, s.score, s.streak, s.charms, s.completed.length], [3, 0, 0, 0, 0]);
}
async function reveal(key) {
  await page.keyboard.press("Space");
  assert.equal(await value("hint-line"), species[key][0]);
  assert.equal(await page.locator("#hint-line strong").textContent(), species[key][1]);
  assert.equal(await answerBox().inputValue(), "");
}
async function question(key, useView = true, withHint = true) {
  stage = "Opening a " + key + " encounter";
  if (useView) await face(key);
  await fire(); await phase("question");
  await blankDinosaurEntry(key);
  report.blankFocusedEncounters++;
  if (withHint) await reveal(key);
}
async function answer(letter, method = "enter") {
  await answerBox().focus();
  await page.keyboard.press(letter);
  assert.equal(await answerBox().inputValue(), letter.toUpperCase());
  if (method === "ok") await click("ok");
  else await page.keyboard.press("Enter");
}
async function continueRun() {
  await click("continue");
  await phase("explore");
}
async function success(key, options = {}) {
  const [name, letter, points] = species[key];
  if (!options.open) await question(key);
  const before = await state();
  const five = before.streak + 1 === 5, bonus = five && before.health === 3 ? 50 : 0;
  stage = "Charming " + name;
  await answer(options.lower === false ? letter : letter.toLowerCase(), options.method);
  await phase("result");
  const after = await state();
  assert.equal(await value("result-name"), name);
  assert.deepEqual(
    [after.score, after.charms, after.health, after.streak],
    [before.score + points + bonus, before.charms + 1, Math.min(3, before.health + Number(five)), five ? 0 : before.streak + 1]
  );
  const animal = after.actors.find(a => a.key === key && a.charmed && a.active);
  assert.ok(animal, name + " remains in the park as a charmed individual");
  report.views.push({ key, name, letter, id: animal.id, earned: after.score - before.score, health: after.health, streak: after.streak });
  await continueRun();
  return animal.id;
}
async function bite(key, duplicate = false) {
  await question(key);
  stage = "Resolving a failed " + key + " encounter";
  const before = await state();
  if (duplicate) {
    await page.keyboard.press("z");
    const box = await page.locator("#ok").boundingBox();
    await page.keyboard.down("Enter"); await page.keyboard.down("Enter");
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2, { clickCount: 2, delay: 8 });
    await page.keyboard.up("Enter");
  } else await answer("z", "ok");
  if (before.health === 1) await phase("over"); else await phase("result");
  const after = await state();
  assert.deepEqual([after.health, after.score, after.charms, after.streak], [before.health - 1, before.score, before.charms, 0]);
  if (before.health !== 1) {
    assert.equal(await value("result-name"), species[key][0]);
    await continueRun();
    const resumed = await state();
    assert.ok(resumed.protection > 0, "Failure grants a recovery interval");
  }
  return after.health;
}

async function checkInitialInput() {
  stage = "Playable start and input hygiene";
  await click("start"); await phase("arrival"); await click("skip"); await phase("explore");
  const initial = await state();
  assert.deepEqual([initial.health, initial.score, initial.charms, initial.completed.length], [3, 0, 0, 0]);
  await question("raptor", false);
  await page.keyboard.press("Enter");
  await page.keyboard.press("9"); await page.keyboard.press(".");
  await page.keyboard.press("Control+b");
  assert.equal(await answerBox().inputValue(), "");
  await page.keyboard.press("Shift+A");
  assert.equal(await answerBox().inputValue(), "A");
  await page.keyboard.press("q");
  assert.equal(await answerBox().inputValue(), "Q");
  await page.keyboard.press("Delete");
  assert.equal(await answerBox().inputValue(), "");
  await page.keyboard.press("v"); await page.keyboard.press("Backspace");
  assert.equal(await answerBox().inputValue(), "");
  await page.keyboard.press("v");
  await page.locator("#ok").focus(); await page.keyboard.press("Space");
  assert.equal((await state()).phase, "question");
  await page.locator("#hint").focus(); await page.keyboard.press("Enter");
  assert.equal((await state()).phase, "question");
  await page.locator("#pause").focus(); await page.keyboard.press("Enter");
  await phase("paused"); await click("resume"); await phase("question");
  assert.equal(await answerBox().inputValue(), "V");
  const box = await page.locator("#ok").boundingBox();
  await page.locator("#answer").focus();
  await page.keyboard.down("Enter"); await page.keyboard.down("Enter");
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2, { clickCount: 2, delay: 8 });
  await page.keyboard.up("Enter");
  await phase("result");
  assert.equal(await value("result-name"), "Velociraptor");
  const rewarded = await state(), a = rewarded.actors.find(o => o.key === "raptor" && o.charmed);
  assert.deepEqual([rewarded.health, rewarded.score, rewarded.streak, rewarded.charms], [3, 100, 1, 1]);
  assert.ok(a);
  report.views.push({key:"raptor", name:"Velociraptor", letter:"V", id:a.id, earned:100, health:3, streak:1});
  await continueRun();
  assert.ok((await state()).protection > 0, "Success grants a recovery interval");
  await face(a.id); await fire();
  const again = await state();
  assert.deepEqual([again.phase, again.score, again.charms, again.streak], ["explore", 100, 1, 1]);
  checked("Natural pad encounter, editing keys, hint and Pause focus, held Enter and double OK, calm re-shot", { seed: initial.seed, points: again.score, id: a.id });
}

async function relaySession() {
  stage = "A–Z relay practice";
  const before = await state();
  async function enter() { await face("relay"); await fire(); await phase("relay"); }
  async function select(letter) {
    await page.locator('#lamps [data-letter="' + letter + '"]').click();
    assert.equal(await value("cell-letter"), letter);
  }
  await enter();
  assert.equal(await value("cell-letter"), "A");
  await answer("z");
  assert.equal(await value("cell-letter"), "A");
  assert.deepEqual((await state()).completed, []);
  await select("Q"); await answer("q","ok");
  assert.deepEqual((await state()).completed, ["Q"]);
  await click("leave-relay"); await phase("explore");
  await enter();
  const order = [];
  for (const letter of alphabet) {
    if (letter === "Q") continue;
    assert.equal(await value("cell-letter"), letter, "Next unused letter in alphabet order");
    await answer(letter.toLowerCase());
    await page.waitForFunction(key => window.IslandInspection.state().completed.includes(key), letter);
    order.push(letter);
  }
  const full = await state();
  assert.deepEqual([...full.completed].sort(), [...alphabet]);
  assert.equal(await page.locator("#lamps .lit").count(), 26);
  assert.equal(full.score, before.score + 260);
  await select("Q"); await answer("q");
  await select("Q"); await answer("q", "ok");
  const repeat = await state();
  assert.deepEqual([repeat.score, repeat.streak, repeat.health, repeat.charms], [full.score, before.streak, before.health, before.charms]);
  await click("leave-relay"); await phase("explore");
  checked("All 26 physical-key relay matches, parent cell choice, early exit and repeat credit", { order: ["Q", ...order].join(""), points: full.score - before.score, streak: repeat.streak });
}

async function rosterAndBonus() {
  await question("trike", true, false);
  await answer("z");
  const retried = await state();
  assert.deepEqual([retried.phase, retried.health, retried.score, retried.streak], ["question", 3, 100, 0]);
  await blankDinosaurEntry("trike");
  assert.equal(retried.encounter.hinted, false);
  await reveal("trike");
  await success("trike", { open: true, method: "ok" });
  checked("Herbivore error clears and refocuses the field, leaves the name and initial hidden, and accepts a retry", { health: retried.health, hintBeforeDadRequestedIt: retried.encounter.hinted });
  for (const key of ["stego", "rex", "carno"]) await success(key);
  await relaySession();
  const beforeFive = await state();
  assert.equal(beforeFive.streak, 4);
  await success("spino", { method: "ok" });
  const five = await state();
  assert.deepEqual([five.health, five.streak, five.score - beforeFive.score], [3, 0, 150]);
  await success("anky"); await success("brachio");
  const eight = await state();
  assert.deepEqual([eight.charms, eight.score, eight.health], [8, 910, 3]);
  checked("Eight distinct species, matching names and initials, exact charm points and full-health bonus", { charms: eight.charms, scoreIncludingRelay: eight.score, fullHealthBonus: 50 });
}

async function suppliesAndHealing() {
  await fresh(2048);
  const first = (await state()).supplies.find(s => !s.used);
  assert.ok(first);
  const standAtSupply = () => page.evaluate(p => window.IslandInspection.place(p.x, p.z, 0), first);
  await standAtSupply();
  const time = (await state()).time;
  await page.waitForFunction(t => window.IslandInspection.state().time > t + 0.15, time);
  assert.equal((await state()).supplies.find(s => s.id === first.id).used, false);
  await bite("raptor");
  await standAtSupply();
  await page.waitForFunction(id => window.IslandInspection.state().supplies.find(s => s.id === id)?.used, first.id);
  const healed = await state();
  assert.equal(healed.health, 3);
  await bite("carno"); await standAtSupply();
  const then = (await state()).time;
  await page.waitForFunction(t => window.IslandInspection.state().time > t + 0.15, then);
  assert.equal((await state()).health, 2);
  checked("Medical supply stays at full health, heals once when injured, and cannot be reused", { pickup: first.id });
  await fresh(2050);
  await bite("raptor");
  for (const key of ["trike", "anky", "carno", "spino"]) await success(key);
  const four = await state();
  assert.deepEqual([four.health, four.streak], [2, 4]);
  await success("brachio");
  const five = await state();
  assert.deepEqual([five.health, five.streak, five.score - four.score], [3, 0, 50]);
  checked("Five consecutive dinosaur successes restore exactly one heart", { afterFour: four.health, afterFive: five.health, streak: five.streak });
}

async function failureAndRestart() {
  await fresh(2063);
  const values = [];
  values.push(await bite("raptor", true));
  values.push(await bite("rex"));
  values.push(await bite("carno"));
  assert.deepEqual(values, [2, 1, 0]);
  const best = Number(await value("final-best"));
  assert.ok(best >= 910);
  assert.equal(Number(await value("final-score")), 0);
  await click("again"); await phase("explore");
  const again = await state();
  assert.deepEqual([again.score, again.health, again.charms, again.streak, again.completed.length], [0, 3, 0, 0, 0]);
  await question("trike"); await click("leave-animal"); await phase("explore");
  assert.equal((await state()).score, 0);
  checked("Three failed predators produce one game over, retained best and an immediate clean restart", { hearts: values, best, restartedSeed: again.seed });
}

(async () => {
  try {
    browser = await launch();
    run = await open(browser, root, { hash: "#inspect", viewport: { width: 1024, height: 640 } });
    page = run.page; page.setDefaultTimeout(12000);
    report.browser = browser.version(); report.entry = run.url; report.viewport = page.viewportSize(); report.platform = process.platform;
    await phase("title");
    await checkInitialInput();
    await rosterAndBonus();
    await suppliesAndHealing();
    await failureAndRestart();
    assert.deepEqual(run.errors, []); assert.deepEqual(run.remote, []);
    checked("No runtime errors or attempted remote requests during the rules playthrough", { localRequests: run.requests.length });
  } catch (error) {
    report.failures.push({ stage, message: error.message, stack: error.stack, phase: page ? await page.locator("body").getAttribute("data-phase").catch(() => null) : null });
    console.error(stage, error); process.exitCode = 1;
  } finally {
    report.finished = new Date().toISOString(); report.errors = run?.errors; report.remoteRequests = run?.remote;
    fs.mkdirSync(proof, { recursive: true });
    fs.writeFileSync(path.join(proof, "rules.json"), JSON.stringify(report, null, 2) + "\n");
    if (browser) await browser.close();
  }
})();
