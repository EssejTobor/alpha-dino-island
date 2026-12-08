"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const crypto = require("node:crypto");
const {launch, open, root} = require("./browser.cjs");
const manifest = require("./playable-files.cjs");
const channel = process.env.ISLAND_BROWSER || "msedge";
const job = process.argv[2] || "outing";
const out = path.join(root, "proof", "stage-3");
const source = JSON.parse(fs.readFileSync(path.join(root, "proof", "stage-2", "stage-2-parked-world.json")));
const dockFoot = {x:19,z:70};
const center = {x:683,y:384};
const state = page => page.evaluate(() => IslandInspection.state());
const phase = (page,value) => page.waitForFunction(v => document.body.dataset.phase === v, value, {timeout:30000});
const click = (page,id) => page.locator("#"+id).click({timeout:10000});
const neutral = page => page.mouse.move(center.x,center.y);
const wrap = angle => Math.atan2(Math.sin(angle),Math.cos(angle));
const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
const gap = (a,b) => Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const axis = error => Math.abs(error)<.015 ? 0 : -Math.sign(error)*(.13+.85*Math.min(1,Math.abs(error)*2));
const screenshot = (page,name) => page.screenshot({path:path.join(out,name+".jpg"),quality:92});
const record = (name,data) => fs.writeFileSync(path.join(out,name+".json"),JSON.stringify(data,null,2)+"\n");
const checks = [];
function pass(name) { checks.push(name); console.log("PASS "+name); }
function migrateCheck(world) {
  assert.equal(world.worldId,source.worldId);
  assert.equal(world.seed,source.seed);
  assert.equal(world.formatVersion,3);
  assert.deepEqual(world.helicopter,source.helicopter);
  assert.equal(world.wildlife.residents.find(a => a.id==="0,0/1:0")?.status,"healed");
}
async function importWorld(page,world,expected) {
  await page.locator("#world-file").setInputFiles({name:"Safari.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(world))});
  await phase(page,expected);
  await neutral(page);
}
async function exportWorld(page,file) {
  await click(page,"pause");
  const download = page.waitForEvent("download");
  await click(page,"export-world");
  await (await download).saveAs(file);
  const world = JSON.parse(fs.readFileSync(file));
  await click(page,"resume");
  await neutral(page);
  return world;
}
async function steering(page,pose,yaw,pitch) {
  await page.mouse.move(center.x+625*axis(wrap(yaw-pose.yaw)),center.y+334*axis(pitch-pose.pitch));
}
async function travel(page,goal,stopping=1.5) {
  const start=Date.now();let held=false;
  try {
    while(Date.now()-start<35000) {
      const s=await state(page), pose=s.phase==="submarine"?s.submarine:s.player;
      assert.ok(["submarine","explore"].includes(s.phase),"movement phase: "+s.phase);
      if(distance(pose,goal)<stopping) return;
      const yaw=Math.atan2(pose.x-goal.x,pose.z-goal.z);
      const move=Math.abs(wrap(yaw-pose.yaw))<.35;
      await steering(page,pose,yaw,-.075);
      if(move && !held){await page.mouse.down();held=true;}
      if(!move && held){await page.mouse.up();held=false;}
      await page.waitForTimeout(48);
    }
    throw Error("Blocked route to "+JSON.stringify(goal)+" at "+JSON.stringify((await state(page)).submarine)+" foot "+JSON.stringify((await state(page)).player));
  } finally {if(held) await page.mouse.up();await neutral(page);}
}
async function depth(page,y,direction,timeout=11000) {
  if(direction<0)await page.keyboard.down("Shift");
  await page.keyboard.down("Space");
  try{
    await page.waitForFunction(({y,d})=>d*(IslandInspection.state().submarine.y-y)>=0,{y,d:direction},{timeout});
  }finally{await page.keyboard.up("Space");if(direction<0)await page.keyboard.up("Shift");}
}
async function see(page,key,requireAim,profile=false) {
  const start=Date.now();
  let last;
  while(Date.now()-start<(profile?52000:22000)) {
    const s=await state(page), animal=s.actors.find(a=>a.key===key && a.active!==false);
    assert.ok(animal,key+" in offshore habitat");
    const p=s.submarine;
    const yaw=Math.atan2(s.view.x-animal.x,s.view.z-animal.z);
    const pitch=Math.atan2(animal.y-s.view.y,Math.max(1,distance(s.view,animal)));
    const hit=await page.evaluate(()=>IslandInspection.aim()?.key);
    last={animal,p,pitch,yaw,hit};
    const centered=Math.abs(wrap(yaw-p.yaw))<.055 && Math.abs(pitch-p.pitch)<.06;
    const sideAngle=Math.abs((Math.sin(animal.yaw)*(animal.x-s.view.x)+Math.cos(animal.yaw)*(animal.z-s.view.z))/Math.max(1,distance(s.view,animal)));
    if(centered && (!profile || sideAngle<.40) && (requireAim ? hit===key : !hit)) {
      await neutral(page);return animal;
    }
    await steering(page,p,yaw,pitch);
    await page.waitForTimeout(40);
  }
  throw Error("Could not sight "+key+": "+JSON.stringify(last));
}
async function question(page,success,submitViaOK) {
  await see(page,"mosasaurus",true,success);
  if(success)await screenshot(page,"mosasaurus-in-water");
  // The target keeps swimming while a screenshot encodes. Reacquire before firing.
  let s;
  for(let shot=0;shot<4;shot++){
    await see(page,"mosasaurus",true);
    s=await state(page);
    await page.mouse.click(center.x,center.y,{button:"right"});
    if((await state(page)).phase==="question")break;
  }
  await phase(page,"question");
  assert.equal(await page.locator("#answer").inputValue(),"");
  assert.equal(await page.evaluate(()=>document.activeElement.id),"answer");
  assert.equal((await state(page)).encounter.hinted,false);
  if(success)await screenshot(page,"blank-underwater-question");
  await page.keyboard.press(success?"m":"x");await phase(page,"question");
  assert.equal((await page.locator("#answer").inputValue()).toUpperCase(),success?"M":"X");
  if(submitViaOK)await click(page,"ok");else await page.keyboard.press("Enter");
  await phase(page,"result");await page.keyboard.press("Enter");await phase(page,"submarine");
  const after=await state(page);assert.ok(gap(s.submarine,after.submarine)<.025);
  assert.ok(Math.abs(wrap(s.submarine.yaw-after.submarine.yaw))<.025);
  assert.ok(gap(s.view,after.view)<.025 && Math.abs(s.view.pitch-after.view.pitch)<.025 && Math.abs(wrap(s.view.yaw-after.view.yaw))<.025,"camera returns to the original cabin sightline");
  if(success){
    assert.ok(after.score>s.score);assert.equal(after.health,s.health);
    const animal=after.actors.find(a=>a.key==="mosasaurus");
    await page.waitForTimeout(330);
    const later=(await state(page)).actors.find(a=>a.id===animal.id);
    assert.ok(later && gap(animal,later)<.04,"success freezes the marine animal");
  }else {
    assert.equal(after.health,s.health-1,"one strike on wrong letter");
    const health=after.health;
    const struck=after.actors.find(a=>a.key==="mosasaurus" && a.resolved);
    assert.ok(struck,"the struck resident becomes unavailable");
    await page.waitForFunction(id=>!IslandInspection.state().actors.some(a=>a.id===id && a.active),struck.id,{timeout:14000});
    assert.equal((await state(page)).health,health);
  }
  pass((success?"Correct":"Wrong")+" marine letter, "+(submitViaOK?"OK":"Enter")+" submit, fresh Enter dismisses");
}
async function dock(page) {
  // Surface offshore to cross over the shallowing shelf on the way home.
  await depth(page,-1.6,1);
  await travel(page,{x:23.5,z:75},2);
  await depth(page,-1.6,1);
  await click(page,"dock-sub");await phase(page,"explore");
  const s=await state(page);
  assert.ok(await page.evaluate(({x,z})=>IslandInspection.walkable(x,z,.35),s.player),"dry dock exit");
  assert.ok(await page.locator("#board-sub").isVisible());
  return s;
}
async function ordinary(page,file) {
  await click(page,"start");await phase(page,"arrival");await click(page,"skip");await phase(page,"explore");
  await travel(page,{x:0,z:55});await travel(page,{x:19,z:57.5},.55);await travel(page,dockFoot,1);
  const dockView=await state(page),yaw=Math.atan2(dockView.player.x-23.5,dockView.player.z-73);
  for(let n=0;n<70;n++){
    const pose=(await state(page)).player;
    if(Math.abs(wrap(yaw-pose.yaw))<.06 && Math.abs(pose.pitch+.53)<.06)break;
    await steering(page,pose,yaw,-.53);await page.waitForTimeout(55);
  }
  await neutral(page);await screenshot(page,"research-sub-at-berth");
  await click(page,"board-sub");await phase(page,"submarine");await neutral(page);
  const berthed=(await state(page)).submarine;
  await travel(page,{x:23.5,z:89});
  await depth(page,-5.2,-1);
  await travel(page,{x:23.5,z:90},.7);
  assert.equal((await state(page)).phase,"submarine");
  // Deliberately aim away from the animals before firing a miss.
  await page.mouse.move(77,360);await page.waitForTimeout(1000);await neutral(page);
  assert.notEqual(await page.evaluate(()=>IslandInspection.aim()?.key),"mosasaurus");
  await page.mouse.click(center.x,center.y,{button:"right"});await phase(page,"submarine");
  await travel(page,{x:8,z:100});
  const observation=await see(page,"plesiosaurus",false);
  await screenshot(page,"plesiosaurus-in-water");
  await page.mouse.click(center.x,center.y,{button:"right"});await phase(page,"submarine");
  await travel(page,{x:10,z:91},.6);
  await question(page,true,false);
  await travel(page,{x:23.5,z:108},1);
  const saved=await exportWorld(page,file);assert.equal(saved.mode,"submarine");
  assert.equal(saved.formatVersion,3);
  const atDock=await dock(page);
  await screenshot(page,"back-at-the-dock");
  pass("Walked, boarded, crossed the shelf, observed both species, saved offshore and docked by normal controls");
  return {berthed,observation,exit:atDock.player,seed:saved.seed,savedPose:saved.submarine};
}
async function transfer(page,file) {
  await importWorld(page,source,"explore");
  const migrated=await exportWorld(page,file);migrateCheck(migrated);
  // Use a labeled copy to isolate the docking regression from a long overland hike.
  const dockStart={...migrated,player:{...migrated.player,...dockFoot},lastSafeFoot:{...migrated.lastSafeFoot,...dockFoot}};
  await importWorld(page,dockStart,"explore");await click(page,"board-sub");await phase(page,"submarine");await neutral(page);
  await travel(page,{x:23.5,z:91});await depth(page,-5,-1);
  await travel(page,{x:23.5,z:99},.8);
  await page.keyboard.down("Shift");await page.keyboard.down("Space");await page.waitForTimeout(250);
  await page.keyboard.press("Escape");await phase(page,"paused");const before=(await state(page)).submarine;
  await page.keyboard.up("Space");await page.keyboard.up("Shift");await click(page,"resume");await page.waitForTimeout(400);
  assert.ok(gap(before,(await state(page)).submarine)<.08,"release held dive on pause");
  const sea=await exportWorld(page,file);migrateCheck(sea);
  if(channel==="msedge")record("stage-3-offshore-world",sea);
  await page.reload();await phase(page,"title");await importWorld(page,sea,"submarine");
  assert.ok(gap(sea.submarine,(await state(page)).submarine)<.1);
  await travel(page,{x:12,z:91},.6);
  await question(page,false,true);
  await dock(page);const docked=await exportWorld(page,file);migrateCheck(docked);assert.equal(docked.mode,"foot");
  pass("Stage 2 remote aircraft and healed Falcarius survived migration, submarine save, reopen and ordinary docking");
  await importWorld(page,sea,"submarine");await click(page,"field-home");await phase(page,"explore");
  const home=await exportWorld(page,file);assert.equal(home.helicopter.siteId,"home");assert.equal(home.player.z,48);
  assert.ok(distance(home.submarine,migrated.submarine)<.01);
  pass("Return Home from offshore parks both vehicles and restores walking");
  const invalid={...sea,submarine:{...sea.submarine,x:0,z:0,y:-4}};
  await importWorld(page,invalid,"submarine");assert.ok(gap((await state(page)).submarine,sea.lastSafeWater)<.1);
  pass("Overlapping pose recovers in valid water");
  return {seed:sea.seed,oldVersion:source.formatVersion,newVersion:sea.formatVersion,offshore:sea.submarine,remoteHelicopter:docked.helicopter,rescue:"0,0/1:0",pauseGap:gap(before,sea.submarine)};
}
async function performanceLoops(page) {
  await click(page,"start");await phase(page,"arrival");await click(page,"skip");await phase(page,"explore");
  await travel(page,{x:0,z:55});await travel(page,{x:19,z:57.5},.55);await travel(page,dockFoot);
  await click(page,"board-sub");await phase(page,"submarine");await neutral(page);
  await travel(page,{x:23.5,z:90});await depth(page,-5,-1);
  const trials=[];
  for (const quality of ["standard","low"]) {
    await click(page,"pause");await page.locator("#quality").selectOption(quality);await click(page,"resume");await neutral(page);
    for (let loop=0;loop<3;loop++) {
      const yawGoal=Math.PI;
      let started=Date.now();
      while(Math.abs(wrap((await state(page)).submarine.yaw-yawGoal))>.015 && Date.now()-started<8000) {
        const s=await state(page);await steering(page,s.submarine,yawGoal,-.1);await page.waitForTimeout(40);
      }
      await neutral(page);await page.mouse.down();
      let result;
      try{
        result=await page.evaluate(()=>new Promise(resolve=>{
          const intervals=[],seams=[];
          let lastTime,lastKey,firstPose,maxDraw=0,maxTriangles=0,maxChunks=0,maxAnimals=0;
          function sample(t) {
            const s=IslandInspection.state(),key=s.chunks.map(c=>c.key).join("|");
            if(lastTime!==undefined)intervals.push(t-lastTime);
            if(lastKey!==undefined && lastKey!==key)seams.push(intervals.length-1);
            if(!firstPose)firstPose=s.submarine;
            lastTime=t;lastKey=key;
            maxDraw=Math.max(maxDraw,s.drawCalls);maxTriangles=Math.max(maxTriangles,s.triangles);
            maxChunks=Math.max(maxChunks,s.chunks.length);maxAnimals=Math.max(maxAnimals,s.actors.filter(a=>a.active!==false).length+Number(s.hug));
            if(intervals.length<192) return requestAnimationFrame(sample);
            const sorted=intervals.slice().sort((a,b)=>a-b);
            resolve({frames:intervals.length,meanFps:1000*intervals.length/intervals.reduce((a,b)=>a+b),p95Ms:sorted[Math.floor(sorted.length*.95)],
              worstMs:sorted.at(-1),worstBoundaryMs:Math.max(0,...seams.flatMap(i=>intervals.slice(Math.max(i-2,0),i+3))),boundaries:seams.length,
              maxDraw,maxTriangles,maxChunks,maxAnimals,textures:s.textures,geometries:s.geometries,from:firstPose,to:s.submarine});
          }
          requestAnimationFrame(sample);
        }));
      } finally{await page.mouse.up();await neutral(page);}
      assert.ok(result.boundaries>0,"crossed at least one underwater tile edge during measurement");
      assert.ok(result.maxChunks<=9 && result.maxAnimals<=15,"active limits");
      await travel(page,{x:23.5,z:90},.8);
      const back=await state(page);
      trials.push({quality,loop:loop+1,...result,returnGeometries:back.geometries,returnTextures:back.textures});
    }
  }
  pass("Six moving shelf crossings, bounded active wildlife and terrain");
  return {trials};
}
async function main() {
  fs.mkdirSync(out,{recursive:true});
  const work=fs.mkdtempSync(path.join(os.tmpdir(),"Alpha Dino Stage Three "));
  const dir=path.join(work,"Copied game");
  if(channel==="chrome")fs.cpSync(root,dir,{recursive:true});
  else for(const f of manifest){const dest=path.join(dir,f);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,f),dest);}
  const b=await launch();
  let c;
  try{
    c=await open(b,dir,{hash:"#inspect",recordVideo:job==="outing"?{dir:work,size:{width:960,height:540}}:undefined,
      init:()=>{const original=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{if(a instanceof Uint32Array && a.length===1){a[0]=42;return a;}return original(a);};}});
    const page=c.page;await phase(page,"title");const titleMs=Date.now()-c.start;
    const data=job==="outing"?await ordinary(page,path.join(work,"world.json")):job==="transfer"?await transfer(page,path.join(work,"world.json")):await performanceLoops(page);
    assert.deepEqual(c.errors,[]);assert.deepEqual(c.remote,[]);
    const gpu=await page.evaluate(()=>IslandInspection.renderer());
    const files=Object.fromEntries(manifest.map(f=>[f,crypto.createHash("sha256").update(fs.readFileSync(path.join(dir,f))).digest("hex")]));
    record(job+"-"+channel,{checks,...data,version:await b.version(),viewport:page.viewportSize(),gpu,titleMs,copy:channel==="chrome"?"whole folder":"manifest only",files,errors:c.errors,remote:c.remote});
    const video=page.video();await c.context.close();if(video)await video.saveAs(path.join(out,"first-submarine-dive.webm"));
  }catch(e){
    if(c&&!c.page.isClosed()){const s=await state(c.page).catch(()=>({}));console.error("Last state",JSON.stringify({phase:s.phase,mode:s.mode,sub:s.submarine,player:s.player,swimmers:s.actors?.filter(a=>a.key==="mosasaurus"||a.key==="plesiosaurus"),errors:c.errors}));}
    throw e;
  }finally{
    if(c && !c.page.isClosed()){await c.context.close();const video=c.page.video();if(video)await video.path();}
    await b.close();const actual=fs.realpathSync(work);assert.equal(path.dirname(actual),fs.realpathSync(os.tmpdir()));
    assert.ok(path.basename(actual).startsWith("Alpha Dino Stage Three "));fs.rmSync(actual,{recursive:true,force:true,maxRetries:5,retryDelay:150});
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});

