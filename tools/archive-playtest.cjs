"use strict";
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const {launch, open, root} = require("./browser.cjs");
const manifest = require("./playable-files.cjs");
const out = path.join(root, "proof", "archive-update", "qa");
const channel = process.env.ISLAND_BROWSER || "msedge";
const pauseUntil = (page, phase) => page.waitForFunction(expected => document.body.dataset.phase === expected, phase);
const center = [683,384];
const picture = (page,name) => page.screenshot({path:path.join(out,name+"-"+channel+".jpg"),quality:90});
const state = page => page.evaluate(() => IslandInspection.state());
function population(s) {
  const regular = s.actors.filter(a=>a.active).length;
  assert.ok(regular <= 9, "Regular population reached "+regular);
  return {regular,visitor:Number(s.hug),total:regular+Number(s.hug)};
}
async function aimFromCamp(page) {
  for (let i=0;i<160;i++) {
    const target = await page.evaluate(() => {
      const s=IslandInspection.state(), a=s.actors.find(a=>a.id==="0,0/0:0");
      if (!a) throw Error("Expected campsite predator");
      const dx=a.x-s.view.x, dz=a.z-s.view.z;
      const yaw=Math.atan2(-dx,-dz)-s.view.yaw;
      return {key:a.key,aim:IslandInspection.aim()?.key,yaw:Math.atan2(Math.sin(yaw),Math.cos(yaw)),
        pitch:Math.atan2(a.y+IslandInspection.specs[a.key].height-s.view.y,Math.hypot(dx,dz))-s.view.pitch};
    });
    if (target.aim===target.key) {
      await page.mouse.move(...center);return target.key;
    }
    const steer=err=>Math.abs(err)<.01?0:-Math.sign(err)*(.16+.8*Math.min(1,Math.abs(err)*2.4));
    await page.mouse.move(center[0]+620*steer(target.yaw),center[1]+330*steer(target.pitch));
    await page.waitForTimeout(40);
  }
  throw Error("Campsite predator never entered reticle");
}
async function encounter(page, useButton) {
  const key=await aimFromCamp(page);
  await page.waitForFunction(k=>window.liveArchive(k),key,{timeout:15000});
  await page.mouse.click(...center,{button:"right"});await pauseUntil(page,"question");
  const input=page.locator("#answer");
  assert.equal(await input.inputValue(),"");
  assert.equal(await page.evaluate(()=>document.activeElement.id),"answer");
  assert.equal((await state(page)).encounter.key,key);
  await picture(page,"blank-"+key);
  const letter=await page.evaluate(k=>IslandInspection.specs[k].letter,key);
  await page.keyboard.press(letter);
  assert.equal(await input.inputValue(),letter);
  assert.equal((await state(page)).phase,"question");
  if (useButton) await page.locator("#ok").click();
  else await page.keyboard.press("Enter");
  await pauseUntil(page,"result");
  assert.match(await page.locator("#result-type").innerText(),/stunned/i);
  await picture(page,"stunned-"+key);
  await page.keyboard.press("Enter");await pauseUntil(page,"explore");
  return {key,letter,submittedModel:await page.evaluate(k=>window.liveArchive(k),key),submission:useButton?"OK":"Enter"};
}
async function studio(page){
  const result=await page.evaluate(async()=>{
    const T=FlightThree,I=DinoIsland;
    const keys=["raptor","rex","trike","stego","brachio","carno","anky","baryonyx","gallimimus","iguanodon","indoraptor","pachycephalosaurus","styracosaurus","titanosaurus"];
    const tiles=document.createElement("div");
    tiles.style.cssText="position:fixed;inset:0;z-index:9999;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(4,1fr);background:#243239";
    document.body.append(tiles);
    const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
    renderer.setSize(340,186);const scene=new T.Scene();scene.background=new T.Color(0xa5b7b1);
    scene.add(new T.HemisphereLight(0xfff7df,0xb8afa5,2));
    const sun=new T.DirectionalLight(0xffead5,2.35);sun.position.set(1,2,2);scene.add(sun);
    const camera=new T.PerspectiveCamera(34,340/186,.01,200),out=[];
    for(const key of keys){
      const m=I.makeCreature(T,key,.5);scene.add(m.group);m.setGroundSampler?.(()=>0);m.setViewDistance(3,"standard");
      for(let i=0;i<150&&!m.mesh.userData.archiveSource;i++)await new Promise(r=>setTimeout(r,35));
      if(!m.mesh.userData.archiveSource)throw Error("Missing live mesh for "+key);
      for(let i=0;i<50&&m.mesh.material.some(material=>material.map&&!material.map.image);i++)await new Promise(r=>setTimeout(r,35));
      if(m.mesh.material.some(t=>t.map&&!t.map.image?.width))throw Error("Skin failed to decode: "+key);
      m.animate(.32,0,"idle",.17);m.group.updateMatrixWorld(true);
      const box=new T.Box3().setFromObject(m.group,true),mid=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
      const r=Math.max(size.y*1.06,size.z*.63,size.x*.66);
      camera.position.copy(mid).addScaledVector(new T.Vector3(.96,.16,.27).normalize(),r*1.95);
      camera.lookAt(mid);renderer.render(scene,camera);
      const tile=document.createElement("canvas");tile.width=340;tile.height=186;tile.style.cssText="width:100%;height:100%;object-fit:contain";tiles.append(tile);
      const g=tile.getContext("2d");g.drawImage(renderer.domElement,0,0);g.fillStyle="#172323";g.font="bold 15px Segoe UI";g.fillText(I.species[key].name,10,22);
      out.push({key,source:m.mesh.userData.archiveSource,triangles:m.mesh.geometry.index.count/3,textures:m.mesh.material.filter(t=>t.map?.image).length});
      scene.remove(m.group);m.dispose();
    }
    renderer.dispose();return out;
  });
  await picture(page,"supplied-land-models");return result;
}
async function main() {
  fs.mkdirSync(out,{recursive:true});
  const copy=fs.mkdtempSync(path.join(os.tmpdir(),"Dino archive QA "));
  const files={};
  let browser;
  try {
    for (const name of manifest) {
      const from=path.join(root,name), dest=path.join(copy,name);
      fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(from,dest);
      files[name]=crypto.createHash("sha256").update(fs.readFileSync(dest)).digest("hex");
    }
    browser=await launch();
    const ctx=await open(browser,copy,{hash:"#inspect"}),page=ctx.page;
    await pauseUntil(page,"title");
    const gpu=await page.evaluate(()=>IslandInspection.renderer());
    await page.evaluate(()=>{
      const previous=DinoIsland.makeCreature, recent=new Map();
      DinoIsland.makeCreature=(...args)=>{
        const model=previous(...args), key=args[1];
        const refs=(recent.get(key)||[]).filter(ref=>ref.deref());
        refs.push(new WeakRef(model));recent.set(key,refs);
        return model;
      };
      window.liveArchive=key=>{
        for(const ref of recent.get(key)||[]){
          const model=ref.deref();
          if(model?.group.parent && model.mesh?.userData.archiveSource)return model.mesh.userData.archiveSource;
        }
        return null;
      };
    });
    const seeds=await page.evaluate(()=>{
      const I=DinoIsland, park={biome:()=>"meadow",walkable:()=>true,isSafe:()=>false};
      const wanted=new Set(["raptor","rex"]),result={};
      for(let n=0;n<1500 && wanted.size;n++){
        const book=I.makeResidentBook(park,n);book.visit({cx:0,cz:0,key:"0,0"});
        const key=book.records.get("0,0/0:0").key;
        if(wanted.delete(key))result[key]=n;
      }
      return result;
    });
    assert.ok(Object.hasOwn(seeds,"raptor")&&Object.keys(seeds).length===2,JSON.stringify(seeds));
    const encounters=[];
    const loadedFiles=()=>ctx.requests.map(url=>decodeURIComponent(url.split("?")[0].replaceAll("\\\\","/")));
    for(const [k,seed] of Object.entries(seeds)){
      await page.evaluate(n=>IslandInspection.restart(n),seed);await pauseUntil(page,"explore");
      await page.mouse.move(...center);const s=await state(page);population(s);
      assert.equal(s.actors.find(a=>a.id==="0,0/0:0").key,k);
      await page.waitForFunction(()=>IslandInspection.state().frames>10);
      encounters.push(await encounter(page,k==="rex"));
      assert.ok(loadedFiles().some(url=>url.endsWith("/archive-assets/"+k+".js")),k+" archive was never requested");
    }
    const rescueSeed=await page.evaluate(()=>{
      const park={biome:()=>"meadow",walkable:()=>true,isSafe:()=>false};
      for(let n=0;n<1500;n++){
        const b=DinoIsland.makeResidentBook(park,n);b.visit({cx:0,cz:0,key:"0,0"});
        if(b.records.get("0,0/1:0").key==="trike")return n;
      }
    });
    assert.ok(Number.isInteger(rescueSeed));
    await page.evaluate(n=>{IslandInspection.restart(n);IslandInspection.face("0,0/1:0");},rescueSeed);
    await page.waitForFunction(()=>window.liveArchive("trike"));
    await page.mouse.click(...center,{button:"right"});await pauseUntil(page,"question");
    assert.equal((await state(page)).encounter.key,"trike");
    assert.equal(await page.locator("#answer").inputValue(),"");
    await picture(page,"fallen-triceratops");
    await page.keyboard.press("T");await page.keyboard.press("Enter");await pauseUntil(page,"result");
    assert.match(await page.locator("#result-type").innerText(),/healed/i);
    await page.keyboard.press("Enter");await pauseUntil(page,"explore");
    encounters.push({key:"trike",letter:"T",submittedModel:await page.evaluate(()=>window.liveArchive("trike")),submission:"Enter",seed:rescueSeed,result:"healed",setup:"Inspection positioned Dad beside the natural fallen grazer."});
    // Count every frame of the relay and visit. Inspector only positions Dad at the relay.
    await page.evaluate(()=>{
      IslandInspection.restart(42);IslandInspection.face("relay");
      window.bonusCounts={frames:0,regular:0,total:0,bonus:0};
      function track(){
        const s=IslandInspection.state(), c=window.bonusCounts, regular=s.actors.filter(a=>a.active).length;
        c.frames++;c.regular=Math.max(c.regular,regular);c.total=Math.max(c.total,regular+Number(s.hug));
        c.bonus=Math.max(c.bonus,Number(s.hug));requestAnimationFrame(track);
      }
      requestAnimationFrame(track);
    });
    await page.mouse.click(...center,{button:"right"});await pauseUntil(page,"relay");
    for(let i=1;i<=5;i++){
      const l=await page.locator("#cell-letter").innerText();
      await page.keyboard.press(l);await page.keyboard.press("Enter");
      assert.equal((await state(page)).streak,i);
    }
    assert.equal((await state(page)).hugPending,true);
    await page.keyboard.press("Enter");await pauseUntil(page,"explore");
    await page.waitForFunction(()=>IslandInspection.state().hug);
    // Include a dense local community if fewer than nine residents live at the camp.
    await page.waitForTimeout(420);await picture(page,"bonus-visit");
    let seen=population(await state(page));
    if(seen.regular<9){
      seen=await page.evaluate(()=>{
        for(let z=-6;z>=-72;z-=7){
          if(!IslandInspection.place(1,z))continue;
          const s=IslandInspection.state(),regular=s.actors.filter(a=>a.active).length;
          if(regular===9 && s.hug)return {regular,visitor:1,total:10};
        }
        throw Error("No dense neighborhood during bonus visit");
      });
    }
    assert.deepEqual(seen,{regular:9,visitor:1,total:10});
    await page.waitForFunction(()=>!IslandInspection.state().hug,null,{timeout:14000});
    const counts=await page.evaluate(()=>window.bonusCounts);
    assert.equal(counts.regular,9);assert.equal(counts.total,10);
    const churn=await page.evaluate(async()=>{
      const samples=[];
      for(const goal of [[0,35],[28,-40],[-45,-100],[80,-100],[160,-100],[10,-42],[0,35]]){
        let placed=false;
        for(let x=0;x<=6&&!placed;x+=2)for(let z=0;z<=8&&!placed;z+=2)placed=IslandInspection.place(goal[0]+x,goal[1]+z);
        if(!placed)continue;
        await new Promise(r=>setTimeout(r,175));
        const s=IslandInspection.state();
        samples.push({x:s.player.x,z:s.player.z,regular:s.actors.filter(a=>a.active).length,geometries:s.geometries,textures:s.textures});
      }
      return samples;
    });
    assert.ok(churn.length>=4 && churn.every(p=>p.regular<=9));
    const art=await studio(page);
    const errors=ctx.errors,remote=ctx.remote;assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
    const report={browser:channel,version:browser.version(),gpu,files,encounters,seeds,seen,counts,churn,art,errors,remote,
      procedure:"Clean manifest-only file URL, network offline. Deterministic natural beach residents, real mouse steering, right click, physical letters and both submit controls. Inspector positions Dad at relay, with real inputs for five correct answers; cap sampled per frame."};
    fs.writeFileSync(path.join(out,"playtest-"+channel+".json"),JSON.stringify(report,null,2));
    console.log(JSON.stringify({encounters,seeds,seen,counts,files:Object.keys(files).length,errors,remote}));
  } finally {
    if(browser)await browser.close();
    fs.rmSync(copy,{recursive:true,force:true});
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
