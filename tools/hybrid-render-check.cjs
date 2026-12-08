"use strict";

// Compare both generations of hybrid art in the same ten-animal park.
// Only the private copy changes. The real renderer, wildlife and game loop run.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { launch, open, root, proof } = require("./browser.cjs");
const files = require("./playable-files.cjs");
const baseline = process.argv.includes("--baseline");
const name = baseline ? "procedural" : "imported";
const destination = path.join(proof, "imported-hybrids");

function observe() {
  const island = window.DinoIsland;
  const createWildlife = island.makeWildlife;
  const start = island.start;
  let wildlife, park, renderer, camera;
  island.makeWildlife = (three, scene, terrain) => {
    park = terrain;
    wildlife = createWildlife(three, scene, terrain);
    return wildlife;
  };
  island.start = (...args) => {
    renderer = args[1];
    camera = args[3];
    return start(...args);
  };

  const species = ["alphahybrid", "deltacrest"];
  const originalOrder = new Map();
  const T = window.FlightThree;
  const point = new T.Vector3();
  let pair = [];
  let viewpoint;
  function stage(showHybrids) {
    for (const key of species) {
      const actor = wildlife.actors.find(a => a.keys.includes(key));
      if (!originalOrder.has(key)) originalOrder.set(key, [...actor.keys]);
      const keys = originalOrder.get(key);
      actor.keys = showHybrids ? [key, ...keys.filter(k => k !== key)] : [...keys];
    }
    IslandInspection.restart(72048);
    if (!showHybrids) return;
    pair = species.map(key => wildlife.actors.find(a => a.active && a.key === key));
    const sites = [[-40, -97], [-30, -97]];
    for (const [i, animal] of pair.entries()) {
      const [x,z] = sites[i];
      animal.position.set(x,park.ground(x,z),z);
      animal.home = {x,z};
      animal.yaw = i ? -.9 : .85;
      animal.group.rotation.y = animal.yaw;
      animal.model.animate(0,0,"idle",animal.animPhase);
    }
    const center = new T.Vector3(-35,park.ground(-35,-97)+2.2,-97);
    if (!viewpoint) {
      const landmarks = [center];
      for (const a of pair) {
        // Use the same registry landmarks for the old and new art so the
        // comparison selects the same camera. Check the heads, limbs and tails.
        for (const [along,high] of [[.39,1.08],[.24,.45],[0,.85],[0,.10],[-.38,.66]]) {
          landmarks.push(new T.Vector3(a.position.x+Math.sin(a.yaw)*a.spec.length*along,
            a.position.y+a.spec.reachHeight*high,a.position.z+Math.cos(a.yaw)*a.spec.length*along));
        }
      }
      let best=-Infinity;
      for (const radius of [18,21,24,26]) for (let i=0;i<32;i++) {
        const yaw=i*Math.PI/16, sx=Math.sin(yaw), cz=Math.cos(yaw);
        const x=center.x+sx*radius, z=center.z+cz*radius;
        const eye=new T.Vector3(x,park.ground(x,z)+island.settings.eye,z);
        if (Math.abs(cz)<.55 || !park.walkable(x,z,.45)) continue;
        const clear=landmarks.filter(p=>park.portraitClear(eye,p)).length;
        const light=-.82*sx+.57*cz;
        const score=clear*4+light+Math.abs(cz)-radius*.025;
        if (score>best) {
          best=score;
          viewpoint=[x,z,yaw,Math.atan2(center.y-eye.y,radius)];
        }
      }
    }
    if (!viewpoint || !IslandInspection.place(...viewpoint)) throw Error("Couldn't frame both floodplain animals.");
  }

  async function sample() {
    const frames = [], seen = [0,0], calls = [], triangles = [];
    const next = () => new Promise(requestAnimationFrame);
    let last = await next();
    for (let i=0;i<190;i++) {
      const stamp = await next();
      frames.push(stamp-last); last=stamp;
      for (const [j,actor] of pair.entries()) {
        wildlife.point(actor,point).project(camera);
        if (actor.active && actor.group.visible && Math.abs(point.x)<1 && Math.abs(point.y)<1 && Math.abs(point.z)<1) seen[j]++;
      }
      calls.push(renderer.info.render.calls); triangles.push(renderer.info.render.triangles);
    }
    const total = frames.reduce((a,b) => a+b, 0);
    const ordered = frames.sort((a,b) => a-b);
    const measured = {
      frames:frames.length, fps:+(1000*frames.length/total).toFixed(1),
      p95Ms:+ordered[Math.ceil(.95*frames.length)-1].toFixed(1),
      maximumDrawCalls:Math.max(...calls), maximumTriangles:Math.max(...triangles),
      framesWithEachBodyInView:seen, actors:wildlife.actors.filter(a=>a.active).length,
      memory:{...renderer.info.memory}, finalPhase:document.body.dataset.phase,
      meshTriangles:pair.map(a=>a.model.mesh.geometry.index.count/3),
      boneCounts:pair.map(a=>a.model.mesh.skeleton.bones.length)
    };
    measured.metFrameTargets = measured.fps>=50 && measured.p95Ms<=25;
    return measured;
  }
  window.hybridRendering = {stage,sample,memory:()=>({...renderer.info.memory})};
}

async function run() {
  fs.mkdirSync(destination, {recursive:true});
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "adi-hybrid-render-"));
  let browser;
  try {
    const hashes = {};
    for (const file of files) {
      const bytes = fs.readFileSync(path.join(root,file));
      hashes[file] = createHash("sha256").update(bytes).digest("hex");
      const target = path.join(temp,file);
      fs.mkdirSync(path.dirname(target),{recursive:true});
      fs.writeFileSync(target,bytes);
    }
    const entry = path.join(temp,"index.html");
    let html = fs.readFileSync(entry,"utf8");
    if (baseline) html = html.replace(/^.*<script defer src="hybrid[-/].*?<\/script>.*$/gm,"");
    const boot = '<script defer src="boot.js">';
    assert.ok(html.includes(boot));
    fs.writeFileSync(entry,html.replace(boot,'<script defer src="observe.js"></script>'+boot));
    fs.writeFileSync(path.join(temp,"observe.js"),"("+observe.toString()+")();");
    browser = await launch();
    const {page,errors,remote} = await open(browser,temp,{hash:"#inspect",viewport:{width:1366,height:768}});
    await page.waitForFunction(()=>document.body.dataset.phase==="title",null,{timeout:60000});
    const result = {art:name, browser:browser.version(), sourceFiles:hashes, setup:
      "Two patrols start as the hybrids on their Floodplain Delta trail, filmed from a walkable player-height position. All ten use production movement. Each quality sample is 190 rendered animation frames.",
      adapter:await page.evaluate(()=>IslandInspection.renderer()), samples:{}, reuse:[]};
    for (const quality of ["standard","low"]) {
      await page.evaluate(()=>hybridRendering.stage(true));
      await page.locator("#pause").click();
      await page.locator("#quality").selectOption(quality);
      await page.locator("#resume").click();
      await page.waitForTimeout(600);
      if (quality==="standard") {
        result.playerView=name+"-pair.jpg";
        await page.screenshot({path:path.join(destination,result.playerView),type:"jpeg",quality:88});
      }
      const sample = await page.evaluate(()=>hybridRendering.sample());
      assert.equal(sample.finalPhase,"explore");
      assert.equal(sample.actors,10);
      assert.ok(sample.framesWithEachBodyInView.every(n=>n>=170),JSON.stringify(sample));
      if (!baseline) assert.deepEqual(sample.meshTriangles,[25644,10614]);
      result.samples[quality] = sample;
      console.log(name,quality,sample.fps+" fps","p95",sample.p95Ms+" ms");
    }
    for (let cycle=0;cycle<4;cycle++) {
      for (const imported of [false,true]) {
        await page.evaluate(value=>hybridRendering.stage(value),imported);
        await page.waitForTimeout(300);
      }
      result.reuse.push(await page.evaluate(()=>hybridRendering.memory()));
    }
    const stable = result.reuse.slice(1);
    assert.ok(stable.every(s=>s.geometries===stable[0].geometries && s.textures===stable[0].textures),
      "GPU allocations did not settle after repeated hybrid patrol replacements: "+JSON.stringify(result.reuse));
    assert.deepEqual(errors,[]); assert.deepEqual(remote,[]);
    Object.assign(result,{remote,errors});
    fs.writeFileSync(path.join(destination,name+"-rendering.json"),JSON.stringify(result,null,2)+"\n");
  } finally {
    if (browser) await browser.close();
    if (path.dirname(temp)===path.resolve(os.tmpdir()) && path.basename(temp).startsWith("adi-hybrid-render-")) {
      fs.rmSync(temp,{recursive:true,force:true});
    }
  }
}
run().catch(error=>{console.error(error);process.exitCode=1;});
