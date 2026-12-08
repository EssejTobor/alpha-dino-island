"use strict";
// Compare original creature models in the same first-person park, with identical
// world transforms. No steering, damage or wildlife decisions are measured here.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const {execFileSync} = require("node:child_process");
const {root, proof, launch, open} = require("./browser.cjs");

const originals = ["raptor", "rex", "carno", "spino", "trike", "stego", "anky", "brachio"];
// The 0.1.0 baseline these models were compared against. It predates this
// repository; set this to a commit here before rerunning the comparison.
const revision = "a48cf31841f0eb6d72dcd808edf9abc738963c91";
const output = path.join(proof, "original-eight");
const visit = process.argv[2] || "after";
assert.ok(["before", "after", "comparison"].includes(visit), "Choose before, after or comparison.");
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "dino-foot-check-"));
const directory = path.join(scratch, "game");
fs.mkdirSync(output, {recursive: true});

function originalFile(file) {
  return execFileSync("git", ["show", revision + ":" + file],
    {cwd: root, maxBuffer: 8 * 1024 * 1024});
}

function copyComparisonGame() {
  let index = originalFile("index.html").toString();
  const scripts = Array.from(index.matchAll(/<script[^>]+src="([^"]+)"/g), m => m[1]);
  for (const file of ["island.css", ...scripts]) {
    const target = path.join(directory, file);
    fs.mkdirSync(path.dirname(target), {recursive: true});
    const data = visit === "after" && file === "creatures.js" ?
      fs.readFileSync(path.join(root, file)) : originalFile(file);
    fs.writeFileSync(target, data);
  }
  index = index.replace('<script defer src="boot.js">', '<script defer src="sample.js"></script><script defer src="boot.js">');
  fs.writeFileSync(path.join(directory, "index.html"), index);
  fs.writeFileSync(path.join(directory, "sample.js"), "(" + installProbe.toString() + ")();");
}

function installProbe() {
  const game = window.DinoIsland;
  const makePark = game.makePark, makeWildlife = game.makeWildlife, startGame = game.start, makeInterface = game.makeInterface;
  let T, scene, renderer, camera, park, wildlife, model, spec, stage, feet, elapsed, distance, yaw;
  let currentKey, history, sourceScale, ui;
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = callback => callback.name === "loop" ? 0 : raf(callback);
  game.makePark = (...args) => (park = makePark(...args));
  game.makeWildlife = (...args) => (wildlife = makeWildlife(...args));
  game.makeInterface = (...args) => (ui = makeInterface(...args));
  game.start = (...args) => {
    [T, renderer, scene, camera] = args;
    return startGame(...args);
  };

  function pickLocation() {
    const candidates = [[-22,-42],[-12,-40],[-21,2],[18,-3],[14,-49]];
    for (const [cx,cz] of candidates) {
      for (let x=cx-5; x<=cx+5; x+=2) for (let z=cz-4; z<=cz+4; z+=2) {
        const gradient = Math.hypot(park.ground(x+.5,z)-park.ground(x-.5,z),
          park.ground(x,z+.5)-park.ground(x,z-.5));
        if (gradient < .11 || gradient > .35 || !park.walkable(x,z,1.4)) continue;
        if (park.walkable(x+1,z+1,1.4) && park.walkable(x+2.5,z+1,1.4)) return {x,z,gradient};
      }
    }
    throw Error("Could not find sloping walkable ground for comparison.");
  }

  function begin(key) {
    if (model) {scene.remove(model.group); model.dispose();}
    IslandInspection.restart(81734);
    for (const a of wildlife.actors) a.group.visible = false;
    stage = pickLocation();
    currentKey = key;
    spec = game.species[key];
    model = game.makeCreature(T,key,.5);
    model.group.scale.setScalar(1);
    model.group.position.set(stage.x,park.ground(stage.x,stage.z),stage.z);
    model.group.rotation.y = .2;
    model.setGroundSampler?.(park.ground);
    scene.add(model.group);
    elapsed = 0; distance = 0; yaw = .2;
    const radius = Math.max(3.0, spec.length * .91);
    const focus = new T.Vector3(stage.x+1, model.group.position.y+spec.reachHeight*.78, stage.z+.65);
    let placed = false;
    for (const angle of [-.8,-1.65,2.48,1.80,-1.32,1.15,-1.9,3.02,0]) {
      const x=focus.x+Math.sin(angle)*radius, z=focus.z+Math.cos(angle)*radius;
      const eye = new T.Vector3(x,park.ground(x,z)+game.settings.eye,z);
      if (!park.clearSight(eye,focus)) continue;
      const pitch = Math.atan2(focus.y-eye.y,radius);
      if (IslandInspection.place(x,z,angle,pitch)) {placed=true; break;}
    }
    if (!placed) throw Error("No player viewpoint for "+key);
    const player=IslandInspection.state().player;
    ui.field(player,park.area(player.x,player.z),false);
    const mesh = model.mesh, geo = mesh.geometry;
    const skin = geo.getAttribute("skinIndex"), weights = geo.getAttribute("skinWeight");
    const coords = geo.getAttribute("position");
    const bones = mesh.skeleton.bones;
    // Retain sole vertices from each foot, including claws. Signed clearance
    // measures visible skin against the sampled gameplay surface in metres.
    feet = [];
    bones.forEach((bone,boneIndex) => {
      if (bone.name !== "foot") return;
      const vertices = [];
      for (let i=0; i<skin.count; i++) {
        if (skin.getX(i)===boneIndex && weights.getX(i)>.85) vertices.push(i);
      }
      const minY = vertices.reduce((low,i)=>Math.min(low,coords.getY(i)),Infinity);
      const sole = vertices.filter(i=>coords.getY(i)<minY+Math.max(.003,spec.reachHeight*.014));
      if (!sole.length) throw Error("Empty foot mesh for "+key);
      feet.push({bone,sole});
    });
    history = [];
    sourceScale = mesh.scale.x;
    for (let i=0;i<30;i++) {
      model.animate(i/30,0,"alert",.73);
    }
    snapshot("standing");
    render();
    return {key,stage,camera:camera.position.toArray(),feet:feet.length};
  }

  function snapshot(phase) {
    model.group.updateMatrixWorld(true);
    const point = new T.Vector3();
    const measures = feet.map(({bone,sole}) => {
      let clearance=Infinity;
      for (const i of sole) {
        model.mesh.getVertexPosition(i,point);
        point.applyMatrix4(model.mesh.matrixWorld);
        clearance=Math.min(clearance,point.y-park.ground(point.x,point.z));
      }
      bone.getWorldPosition(point);
      return {clearance,x:point.x,z:point.z};
    });
    history.push({phase,measures});
  }

  function step() {
    const dt=1/30, t=elapsed;
    const pivot=t>=1.1 && t<2.9;
    const walking=t<1.1 || t>=2.9 && t<4.15;
    const speed=walking ? Math.min(spec.walkSpeed,1.35) : 0;
    if (pivot) yaw+=Math.PI*.52*dt/1.8;
    const p=model.group.position;
    p.x+=Math.sin(yaw)*speed*dt; p.z+=Math.cos(yaw)*speed*dt;
    p.y=park.ground(p.x,p.z);
    model.group.rotation.y=yaw;
    distance+=speed*dt;
    elapsed+=dt;
    model.animate(1+elapsed,speed,walking?"wander":"alert",.73);
    snapshot(pivot?"pivot":walking?"walk":"stop");
  }

  function render() { renderer.render(scene,camera); }

  function result() {
    const samples=history.slice(1);
    const rounded=x=>Number(x.toFixed(4));
    const q=(sorted,n)=>sorted[Math.floor((sorted.length-1)*n)];
    const standing = history[0].measures.map(f=>rounded(f.clearance));
    const stop = history.at(-1).measures.map(f=>rounded(f.clearance));
    const lowest = samples.filter(s=>s.phase!=="stop").map(s=>Math.abs(Math.min(...s.measures.map(f=>f.clearance)))).sort((a,b)=>a-b);
    const pivotSlips = [];
    for (let i=1;i<history.length;i++) {
      if (history[i].phase!=="pivot" || history[i-1].phase!=="pivot") continue;
      const displacements=history[i].measures.map((f,j)=>{
        const prev=history[i-1].measures[j];
        return Math.hypot(f.x-prev.x,f.z-prev.z);
      });
      pivotSlips.push(Math.min(...displacements));
    }
    pivotSlips.sort((a,b)=>a-b);
    return {key:currentKey,stage,camera:camera.position.toArray(),feet:feet.length,
      standClearanceM:standing,stopClearanceM:stop,medianLowestFootErrorM:rounded(q(lowest,.5)),
      p90LeastMovingFootDuringPivotMPerFrame:rounded(q(pivotSlips,.9)),
      distanceM:rounded(distance),turnDegrees:rounded((yaw-.2)*180/Math.PI),sourceScale};
  }
  window.movementSample={begin,step,render,result};
}

async function run() {
  if (visit==="comparison") {
    const before=JSON.parse(fs.readFileSync(path.join(output,"before.json")));
    const after=JSON.parse(fs.readFileSync(path.join(output,"after.json")));
    assert.deepEqual(before.measurements.map(({key,stage,camera})=>[key,stage,camera]),
      after.measurements.map(({key,stage,camera})=>[key,stage,camera]));
    const names=["Velociraptor","Tyrannosaurus rex"];
    const intervals=[["0:00:00.00","0:00:06.40"],["0:00:06.40","0:00:12.80"]];
    const labels=["[Script Info]","ScriptType: v4.00+","PlayResX: 1920","PlayResY: 584",
      "[V4+ Styles]","Format: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, Bold, Alignment, MarginL, MarginR, MarginV",
      "Style: Label,Arial,26,&H00FFFFFF,&H00000000,-1,8,0,0,0","[Events]",
      "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"];
    for (let i=0;i<names.length;i++) for (const [x,version] of [[480,"Before"],[1440,"After"]]) {
      labels.push("Dialogue: 0,"+intervals[i].join(",")+",Label,,0,0,0,,{\\pos("+x+",6)}"+version+"   |   "+names[i]);
    }
    fs.writeFileSync(path.join(scratch,"labels.ass"),labels.join("\n")+"\n");
    const inputs=["before-raptor","after-raptor","before-rex","after-rex"].flatMap(s=>["-i",path.join(output,s+".mp4")]);
    const filters="[0:v][1:v]hstack[a];[2:v][3:v]hstack[b];[a][b]concat=n=2:v=1:a=0,pad=iw:ih+44:0:44,ass=labels.ass[out]";
    execFileSync("ffmpeg",["-hide_banner","-loglevel","error","-y",...inputs,"-filter_complex",filters,
      "-map","[out]","-an","-c:v","libx264","-crf","20","-pix_fmt","yuv420p","-movflags","+faststart",
      path.join(output,"footwork-comparison.mp4")],{cwd:scratch,windowsHide:true});
    fs.unlinkSync(path.join(scratch,"labels.ass"));
    fs.rmdirSync(scratch);
    return;
  }
  copyComparisonGame();
  const browser=await launch();
  try {
    const ctx=await open(browser,directory,{hash:"#inspect",viewport:{width:960,height:540}});
    const page=ctx.page;
    await page.waitForFunction(()=>document.body.dataset.phase==="title",null,{polling:100,timeout:60000});
    const measurements=[];
    for (const key of originals) {
      const info=await page.evaluate(key=>movementSample.begin(key),key);
      const film=key==="raptor" || key==="rex";
      const frameDir=path.join(scratch,key);
      if (film) fs.mkdirSync(frameDir);
      for(let frame=0;frame<96;frame++){
        await page.evaluate(film=>{
          movementSample.step();movementSample.step();
          if(film) movementSample.render();
        },film);
        if(film) await page.screenshot({path:path.join(frameDir,String(frame).padStart(3,"0")+".jpg"),quality:85});
      }
      if(film) {
        execFileSync("ffmpeg",["-hide_banner","-loglevel","error","-y","-framerate","15","-i",path.join(frameDir,"%03d.jpg"),
          "-an","-c:v","libx264","-crf","21","-pix_fmt","yuv420p","-movflags","+faststart",path.join(output,visit+"-"+key+".mp4")],
          {windowsHide:true});
      }
      const measured=await page.evaluate(()=>movementSample.result());
      assert.equal(measured.feet,["raptor","rex","carno","spino"].includes(key)?2:4);
      assert.ok(measured.distanceM>1 && measured.turnDegrees>90);
      assert.ok(Object.values(measured).filter(v=>typeof v==="number").every(Number.isFinite));
      if (visit==="after") {
        assert.ok(measured.medianLowestFootErrorM<.025,key+" supporting sole clearance");
        assert.ok(measured.p90LeastMovingFootDuringPivotMPerFrame<.001,key+" pivot anchor");
        assert.ok(measured.stopClearanceM.every(v=>Math.abs(v)<.025),key+" stationary feet");
      }
      measurements.push(measured);
      console.log(key,JSON.stringify({stage:info.stage,medianLowestFootErrorM:measured.medianLowestFootErrorM}));
    }
    assert.deepEqual(ctx.errors,[]);assert.deepEqual(ctx.remote,[]);
    fs.writeFileSync(path.join(output,visit+".json"),JSON.stringify({revision,visit,browser:browser.version(),rateHz:30,frames:192,
      method:"Identical scripted 94-degree pivot, walk and 2.25-second halt in the original park at player eye height. Only creatures.js differs between captures. Median lowest-foot error uses moving and pivoting frames. Final standing clearance is listed for each sampled skinned sole in metres. Clips run at 15 fps.",remote:ctx.remote,errors:ctx.errors,measurements},null,2)+"\n");
    await ctx.context.close();
  } finally {
    await browser.close();
    if (path.dirname(path.resolve(scratch))===path.resolve(os.tmpdir()) && path.basename(scratch).startsWith("dino-foot-check-")) {
      fs.rmSync(scratch,{recursive:true,force:true});
    }
  }
}
run().catch(error=>{console.error(error);process.exitCode=1;});
