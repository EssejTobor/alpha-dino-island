"use strict";

// Walk the signed park loop with normal mouse and keyboard input.
// Inspection reads supply positions, walkability, and compass/reticle feedback.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { launch, open, root, proof } = require("./browser.cjs");
const viewport = { width: 1024, height: 640 };
const predator = new Set(["raptor", "rex", "spino", "carno"]);
const stops = [
  ["North gate", 0, 30], ["Plaza fork", -4, 16], ["Visitor Plaza", -31, 3],
  ["West trail", -34, -20], ["Fern clearing", -20, -47], ["Fern Valley", 7, -50],
  ["Northern fork", 29, -35], ["Predator Marsh", 45, -12], ["Marsh dock", 47, 8],
  ["Service road", 30, 20], ["North gate", 0, 30], ["Arrival Camp", 0, 48]
];
const report = { areas: [], checkpoints: [], encounters: [], relay: [], bites: [], samples: 0, walkedMetres: 0 };
const point = p => ({ x: Math.round(p.x * 10) / 10, z: Math.round(p.z * 10) / 10 });
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const angle = a => Math.atan2(Math.sin(a), Math.cos(a));
let browser, run, page, grid, specs, relays, maxWall, previous, held = false, hunt = false, herb = false, stage = "Start";
let lastArea = null;
const waitPhase = name => page.waitForFunction(p => document.body.dataset.phase === p, name, { timeout: 12000 });
async function sample(record = true) {
  const s = await page.evaluate(() => {
    const d = window.IslandInspection, s = d.state();
    const from = [s.player.x, d.ground(s.player.x, s.player.z) + 1.35, s.player.z];
    return { ...s, eye: from[1], aim: d.aim(), actors: s.actors.map(a => ({ ...a,
      visible: a.active && d.sight(from, [a.x, a.y + d.specs[a.key].height, a.z]) })) };
  });
  if (record) {
    if (previous) {
      const step = distance(previous.player, s.player);
      assert.ok(step <= Math.max(0.06, (s.time - previous.time) * s.walkSpeed + 0.05), "Unexpected player displacement");
      report.walkedMetres += step;
    }
    previous = s;
    report.samples++;
    if (s.phase === "explore" && s.area !== lastArea) {
      lastArea = s.area;
      report.areas.push({ area: s.area, time: Number(s.time.toFixed(1)), ...point(s.player) });
    }
  }
  return s;
}
async function hold(value) {
  if (held === value) return;
  if (value) await page.mouse.down({ button: "left" });
  else await page.mouse.up({ button: "left" });
  held = value;
}
async function center() { await page.mouse.move(viewport.width / 2, viewport.height / 2); }
async function fire() {
  await hold(false); await center();
  await page.mouse.down({ button: "right" }); await page.mouse.up({ button: "right" });
}
function control(error, rate) {
  if (Math.abs(error) < 0.012) return 0;
  const strength = Math.min(0.95, Math.abs(error) * 3.6 / rate);
  return -Math.sign(error) * (0.105 + 0.895 * strength ** 0.8);
}
async function steer(player, yaw, pitch, walk) {
  const error = angle(yaw - player.yaw);
  const horizontal = control(error, 1.73), vertical = control(pitch - player.pitch, 0.94);
  await page.mouse.move(Math.round(viewport.width / 2 * (1 + horizontal)),
    Math.round(viewport.height / 2 * (1 + clamp(vertical, -0.58, 0.65))));
  await hold(walk && Math.abs(error) < 0.69);
}
function seeChallenge(s) { return s.phase === "frame" || s.phase === "question"; }
async function resolve() {
  await hold(false);
  await waitPhase("question");
  const s = await sample(), { id, key, automatic } = s.encounter;
  const carnivore = predator.has(key);
  const entry = page.locator("input#answer");
  assert.equal(await entry.inputValue(), "");
  assert.ok(await entry.evaluate(node => document.activeElement === node));
  assert.equal(await page.locator("#hint-line").isVisible(), false);
  assert.equal(automatic, false, "Only a right-click hit opens a letter encounter");
  if (!carnivore && !herb) {
    await page.keyboard.press("z"); await page.keyboard.press("Enter");
    const retry = await sample();
    assert.equal(retry.phase, "question"); assert.equal(retry.health, s.health);
    assert.equal(await entry.inputValue(), "");
    assert.equal(await page.locator("#hint-line").isVisible(), false);
    report.herbivoreRetry = { name: specs[key].name, healthBefore: s.health, healthAfter: retry.health, hintRevealedOnError: false };
  }
  await page.keyboard.press("Space");
  const name = await page.locator("#hint-line").textContent();
  assert.equal(name, specs[key].name);
  const wrong = hunt && carnivore;
  await page.keyboard.press(wrong ? "z" : name[0].toLowerCase());
  await page.keyboard.press("Enter"); await waitPhase("result");
  const after = await sample();
  if (wrong) { assert.equal(after.health, s.health - 1); report.bites.push(after.health); }
  else { assert.equal(after.charms, s.charms + 1); if (!carnivore) herb = true; }
  report.encounters.push({ id, name, automatic, answer: wrong ? "Z" : name[0], health: after.health, score: after.score, area: s.area, ...point(s.player) });
  console.log("ENCOUNTER", name, wrong ? "bite" : "charm", s.area);
  if (!after.health) { await waitPhase("over"); return; }
  await page.locator("#continue").click(); await waitPhase("explore"); await center();
}
async function aimAndShoot(id, type) {
  await hold(false);
  const until = Date.now() + 8500;
  while (Date.now() < until) {
    const s = await sample();
    if (seeChallenge(s)) { await resolve(); return true; }
    if (s.phase !== "explore") return false;
    const item = type === "relay" ? relays.find(p => p.id === id) : s.actors.find(a => a.id === id && a.active && !a.resolved);
    if (!item) break;
    if (s.aim?.id === id && s.aim.type === type) {
      await fire();
      if (type === "relay") await waitPhase("relay"); else await resolve();
      return true;
    }
    const dx = item.x - s.player.x, dz = item.z - s.player.z;
    if (Math.hypot(dx, dz) > (type === "relay" ? 10.4 : 26.4)) break;
    const y = type === "relay" ? item.y : item.y + specs[item.key].height;
    await steer(s.player, Math.atan2(-dx, -dz), Math.atan2(y - s.eye, Math.hypot(dx, dz)), false);
    await page.waitForTimeout(75);
  }
  await center(); return false;
}
async function setupNavigation() {
  const config = await page.evaluate(() => {
    const d = window.IslandInspection;
    const originX = -68, originZ = -76, width = 132, rows = [];
    for (let z = 0; z < 143; z++) {
      let row = "";
      for (let x = 0; x < width; x++) row += d.walkable(x + originX, z + originZ, 0.88) ? "." : "#";
      rows.push(row);
    }
    return { originX, originZ, width, rows, specs: d.specs,
      relays: d.relays.map(p => ({ ...p, y: d.ground(p.x, p.z) + p.height })) };
  });
  grid = config; specs = config.specs; relays = config.relays;
}
function plan(start, goal, supplies) {
  const { width: w, rows, originX, originZ } = grid;
  const size = w * rows.length;
  const pos = i => ({ x: originX + i % w, z: originZ + Math.floor(i / w) });
  const index = p => (Math.round(p.z) - originZ) * w + Math.round(p.x) - originX;
  const valid = p => {
    const row = rows[Math.round(p.z) - originZ], col = Math.round(p.x) - originX;
    return row?.[col] === "." && !supplies.some(s => distance(p, s) < 2.55);
  };
  function near(p) {
    if (valid(p)) return index(p);
    for (let rad = 1; rad < 10; rad++) {
      let best, bestDistance = Infinity;
      for (let z = -rad; z <= rad; z++) for (let x = -rad; x <= rad; x++) {
        const q = {x: Math.round(p.x) + x, z: Math.round(p.z) + z}, d = distance(p, q);
        if (valid(q) && d < bestDistance) { best = q; bestDistance = d; }
      }
      if (best) return index(best);
    }
    throw Error("No accessible walking position near " + JSON.stringify(point(p)));
  }
  const a = near(start), b = near(goal);
  const parent = new Int32Array(size).fill(-2), queue = new Int32Array(size);
  let head = 0, tail = 1; queue[0] = a; parent[a] = -1;
  while (head < tail && parent[b] === -2) {
    const i = queue[head++], p = pos(i);
    for (const [dx, dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]) {
      const next = { x: p.x + dx, z: p.z + dz }, n = index(next);
      if (n < 0 || n >= size || parent[n] !== -2 || !valid(next)) continue;
      if (dx && dz && (!valid({x: p.x + dx, z: p.z}) || !valid({x: p.x, z: p.z + dz}))) continue;
      parent[n] = i; queue[tail++] = n;
    }
  }
  assert.notEqual(parent[b], -2, "No navigable route to " + JSON.stringify(point(goal)));
  const path = [];
  for (let i = b; i >= 0; i = parent[i]) path.push(pos(i));
  path.reverse();
  const lineClear = (from, to) => {
    const n = Math.ceil(distance(from, to) / 0.45);
    for (let k = 1; k <= n; k++) if (!valid({ x: from.x + (to.x - from.x) * k/n, z: from.z + (to.z - from.z) * k/n })) return false;
    return true;
  };
  const waypoints = []; let from = start;
  for (let i = 0; i < path.length;) {
    let furthest = i;
    for (let j = i + 1; j < path.length && lineClear(from, path[j]); j++) furthest = j;
    from = path[furthest]; waypoints.push(from); i = furthest + 1;
  }
  return waypoints;
}

async function walk(goal, options = {}) {
  const first = await sample();
  const path = plan(first.player, goal, hunt ? first.supplies.filter(s => !s.used) : []);
  let i = 0, lastMoved = Date.now(), lastPlace = first.player, nextLook = 0;
  while (i < path.length) {
    assert.ok(Date.now() < maxWall, "Journey exceeded its allotted wall clock");
    const s = await sample();
    if (s.phase === "over") return;
    if (seeChallenge(s)) { await resolve(); lastMoved = Date.now(); continue; }
    if (s.phase !== "explore") throw Error("Unexpected " + s.phase + " while walking");
    if (Date.now() > nextLook && !herb && s.area !== "Arrival Camp") {
      const candidate = s.actors.filter(a => !predator.has(a.key) && a.visible && !a.resolved && distance(a, s.player) < 20)
        .sort((a, b) => distance(s.player, a) - distance(s.player, b))[0];
      nextLook = Date.now() + 2500;
      if (candidate) { await aimAndShoot(candidate.id, "animal"); lastMoved = Date.now(); continue; }
    }
    if (hunt) {
      const target = s.actors.filter(a => predator.has(a.key) && a.visible && !a.resolved && distance(a, s.player) < 22)
        .sort((a, b) => distance(s.player, a) - distance(s.player, b))[0];
      if (target && Date.now() > nextLook) {
        nextLook = Date.now() + 2500;
        if (await aimAndShoot(target.id, "animal")) { await hold(false); return; }
        lastMoved = Date.now();
      }
    }
    if (distance(s.player, path[i]) < 1.0) { i++; continue; }
    if (distance(s.player, lastPlace) > 0.28) { lastPlace = s.player; lastMoved = Date.now(); }
    if (Date.now() - lastMoved > 9000) throw Error("No progress walking from " + JSON.stringify(point(s.player)) + " toward " + JSON.stringify(path[i]));
    await steer(s.player, Math.atan2(s.player.x - path[i].x, s.player.z - path[i].z), 0, true);
    await page.waitForTimeout(110);
    if (options.deadline && Date.now() >= options.deadline) break;
  }
  await hold(false); await center();
}
async function runTrail() {
  await page.locator("#start").click(); await waitPhase("arrival");
  await page.locator("#skip").click(); await waitPhase("explore");
  if (process.env.ISLAND_TRAIL_SEED) {
    const seed = Number(process.env.ISLAND_TRAIL_SEED) >>> 0;
    await page.evaluate(v => window.IslandInspection.restart(v), seed);
    report.requestedSeed = seed;
  }
  await setupNavigation();
  let s = await sample(); report.seed = s.seed;
  const first = s.actors.find(a => a.key === "raptor" && Math.abs(a.x) < 0.001 && Math.abs(a.z - 38) < 0.001);
  assert.ok(first, "Tutorial raptor at the first clearing"); assert.ok(await aimAndShoot(first.id, "animal"));
  assert.ok(await aimAndShoot("camp-relay", "relay"));
  const letter = await page.locator("#cell-letter").textContent();
  await page.keyboard.press(letter.toLowerCase()); await page.keyboard.press("Enter");
  assert.ok((await sample()).completed.includes(letter)); report.relay.push(letter);
  await page.locator("#leave-relay").click(); await waitPhase("explore");
  for (const [name, x, z] of stops) {
    stage = "Walking to " + name;
    await walk({ x, z }); s = await sample();
    report.checkpoints.push({ place: name, area: s.area, ...point(s.player), health: s.health, score: s.score, time: Number(s.time.toFixed(1)) });
    console.log("WALKED", name, JSON.stringify(point(s.player)));
  }
  assert.deepEqual([...new Set(report.areas.map(v => v.area))].sort(), ["Arrival Camp", "Fern Valley", "Predator Marsh", "Visitor Plaza"]);
  assert.ok(herb, "The walking route must include a herbivore encounter");
  assert.equal(s.health, 3); hunt = true; stage = "Walking to three predator encounters";
  while (s.phase !== "over") {
    assert.ok(Date.now() < maxWall, "Predator search exceeded time budget");
    if (seeChallenge(s)) { await resolve(); s = await sample(); continue; }
    const nearest = s.actors.filter(a => a.active && !a.resolved && predator.has(a.key))
      .sort((a, b) => distance(s.player, a) - distance(s.player, b))[0];
    if (nearest) {
      if (nearest.visible && distance(s.player, nearest) < 24 && await aimAndShoot(nearest.id, "animal")) {
        s = await sample(); continue;
      }
      await walk(nearest, { deadline: Date.now() + 3800 });
    } else await walk({x: -19, z: -11}, { deadline: Date.now() + 3500 });
    s = await sample();
  }
  assert.deepEqual(report.bites, [2,1,0]);
  report.final = { score: s.score, best: s.best, charms: s.charms, health: s.health, simulationSeconds: Number(s.time.toFixed(2)) };
  await page.locator("#again").click(); await waitPhase("explore");
  const next = await sample(false);
  assert.deepEqual([next.score, next.health, next.charms, next.completed.length], [0,3,0,0]);
  report.restart = { area: next.area, score: next.score, health: next.health, best: next.best };
}

(async () => {
  const start = Date.now(); maxWall = start + 9 * 60 * 1000;
  try {
    browser = await launch(); run = await open(browser, root, {hash:"#inspect", viewport}); page = run.page;
    report.entry = run.url; report.browser = browser.version(); report.viewport = viewport;
    await runTrail();
    assert.deepEqual(run.errors, []); assert.deepEqual(run.remote, []);
    report.passed = true;
  } catch (e) {
    report.passed = false; report.failure = { stage, error: e.message, position: previous && point(previous.player), phase: previous?.phase };
    console.error("FAIL", stage, e);
    process.exitCode = 1;
  } finally {
    report.walkedMetres = Number(report.walkedMetres.toFixed(1)); report.wallSeconds = Number(((Date.now() - start)/1000).toFixed(1));
    report.finished = new Date().toISOString(); report.errors = run?.errors; report.remoteRequests = run?.remote;
    fs.mkdirSync(proof, {recursive:true}); fs.writeFileSync(path.join(proof,"trail.json"), JSON.stringify(report,null,2)+"\n");
    if (browser) await browser.close();
  }
})();
