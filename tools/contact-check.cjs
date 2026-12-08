"use strict";

// Only the observer's starting position, seed and simulation time use inspection.
// The wildlife, gauntlet, damage, freeze and submission all run through the game.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { launch, open, root, proof } = require("./browser.cjs");

async function verify(browser) {
  const { page, errors, remote } = await open(browser, root, { hash: "#inspect", viewport: { width: 1024, height: 640 } });
  await page.waitForFunction(() => document.body.dataset.phase === "title", null, { timeout: 60000 });
  const state = () => page.evaluate(() => IslandInspection.state());
  const reset = () => page.evaluate(() => IslandInspection.restart(81540));
  const shoot = () => page.mouse.click(512, 320, { button: "right" });
  await reset();

  // Observe natural interactions from camp with no player input. Catch a hit
  // on the same individual and its two participants' actual animation states.
  const hunt = await page.evaluate(() => {
    const world = IslandInspection;
    const events = {};
    let current = world.state();
    let previous = new Map();
    for (let i = 0; i < 2400; i++) {
      current = world.advance(.20);
      for (const a of current.actors.filter(a => a.active)) {
        const old = previous.get(a.id);
        if (a.state === "warn" && a.targetId && a.targetId !== "player") {
          const target = current.actors.find(b => b.id === a.targetId);
          if (target && !world.specs[target.key].predator) events.warning ||= [a.key,target.key];
        }
        if (old && a.wounds > old.wounds && !world.specs[a.key].predator) {
          const hunter = current.actors.find(b => b.state === "strike" && previous.get(b.id)?.targetId === a.id);
          if (hunter) events.hit ||= { predator:hunter.key, prey:a.key, time:current.time, response:a.state };
        }
        if (a.state === "defend") events.defense ||= a.key;
        if (a.state === "flee") events.flight ||= a.key;
        if (a.state === "feed") events.feeding ||= a.key;
      }
      if (current.phase !== "explore" || current.health !== 3) throw Error("Unsolicited camp interaction");
      previous = new Map(current.actors.map(a => [a.id,a]));
      if(events.hit && events.defense && events.flight && events.feeding) break;
    }
    return { ...events, seconds:current.time, seed:current.seed };
  });
  assert.ok(hunt.warning && hunt.hit && hunt.defense && hunt.flight, JSON.stringify(hunt));

  await reset();
  // A miss aimed at open sky must leave the player exploring.
  await page.evaluate(() => IslandInspection.place(0,48,Math.PI,.97));
  assert.equal(await page.evaluate(() => IslandInspection.aim()), null);
  await shoot();
  assert.equal((await state()).phase, "explore");

  const contact = await page.evaluate(() => {
    const world = IslandInspection;
    world.face("rex");
    const before = world.state(), trail = new Set();
    const rex = before.actors.find(a => a.active && a.key === "rex");
    const facingAway = Math.atan2(rex.x-before.player.x,rex.z-before.player.z);
    world.place(before.player.x,before.player.z,facingAway,0);
    let s = world.state();
    for (let i=0; i<180 && s.health===3; i++) {
      s = world.advance(.15);
      if(s.phase!=="explore" || Math.abs(s.player.yaw-facingAway)>.001) throw Error("Automatic encounter or camera turn");
      trail.add(s.actors.find(a => a.id===rex.id)?.state);
    }
    const afterHit=s.health;
    s=world.advance(4);
    return { trail:[...trail], afterHit, duringRecovery:s.health, phase:s.phase };
  });
  assert.deepEqual([contact.afterHit,contact.duringRecovery,contact.phase],[2,2,"explore"],JSON.stringify(contact));
  assert.ok(contact.trail.includes("warn") && contact.trail.includes("strike"), JSON.stringify(contact));

  for (const method of ["Enter","OK"]) {
    await reset();
    await shoot();
    await page.waitForFunction(() => document.body.dataset.phase==="question");
    const box=page.locator("input#answer");
    assert.equal(await box.inputValue(),"");
    assert.ok(await box.evaluate(node => node===document.activeElement));
    await page.keyboard.press("v");
    assert.equal(await box.inputValue(),"V");
    assert.equal((await state()).phase,"question");
    if(method==="Enter") await page.keyboard.press("Enter");
    else await page.locator("#ok").click();
    const s=await state();
    assert.deepEqual([s.phase,s.charms,s.health,s.score],["result",1,3,100]);
  }
  assert.deepEqual(errors,[]);
  assert.deepEqual(remote,[]);
  const evidence={browser:browser.version(),entry:"index.html opened as a local file",hunt,contact,miss:"explore",
    firstRaptor:["Enter","OK"],errors,remote};
  const output=path.join(proof,"original-eight");
  fs.mkdirSync(output,{recursive:true});
  const filename=process.env.ISLAND_BROWSER==="chrome"?"encounters-chrome.json":"encounters.json";
  fs.writeFileSync(path.join(output,filename),JSON.stringify(evidence,null,2)+"\n");
  console.log(JSON.stringify(evidence));
}

(async () => {
  const browser=await launch();
  try { await verify(browser); } finally { await browser.close(); }
})().catch(error => {console.error(error); process.exitCode=1;});
