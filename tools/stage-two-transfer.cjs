"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const {launch,open,root}=require("./browser.cjs");
const manifest=require("./playable-files.cjs");
const channel=process.env.ISLAND_BROWSER || "msedge";
const proof=path.join(root,"proof","stage-4","flight-regression");
fs.mkdirSync(proof,{recursive:true});
const fixture=JSON.parse(fs.readFileSync(path.join(root,"proof","stage-1","stage-1-healed-world.json")));
const survivor=fixture.wildlife.residents.find(a=>a.status==="healed");
const work=fs.mkdtempSync(path.join(os.tmpdir(),"Alpha Dino Stage Two "));
const dir=path.join(work,"Transferred game");
const sessions=[],checks=[];
const click=(p,id)=>p.locator("#"+id).click({timeout:12000});
const state=p=>p.evaluate(()=>IslandInspection.state());
async function phase(p,expected){
  await p.waitForFunction(v=>document.body.dataset.phase===v,expected,{timeout:30000});
}
function passed(name){checks.push(name);console.log("PASS "+name);}
async function importWorld(p,w){
  await p.locator("#world-file").setInputFiles({name:"Beach.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(w))});
  await phase(p,w.mode==="foot"?"explore":"piloting");
}
async function walkTo(p,destination){
  const start=Date.now();
  let forward=false;
  try{
    while(Date.now()-start<13000){
      const s=await state(p);
      const dx=destination.x-s.player.x,dz=destination.z-s.player.z;
      if(Math.hypot(dx,dz)<.85) return;
      const error=Math.atan2(Math.sin(Math.atan2(-dx,-dz)-s.player.yaw),Math.cos(Math.atan2(-dx,-dz)-s.player.yaw));
      const stick=Math.abs(error)<.02?0:-Math.sign(error)*(.105+.895*Math.pow(Math.min(1,Math.abs(error)*2.5/1.73),.8));
      await p.mouse.move(683+645*stick,384);
      if(Math.abs(error)<.20 && !forward){await p.mouse.down();forward=true;}
      await p.waitForTimeout(50);
    }
    throw Error("Could not walk to "+JSON.stringify(destination));
  }finally{await p.mouse.up();await p.mouse.move(683,384);}
}
async function exportWorld(p){
  await click(p,"pause");const downloading=p.waitForEvent("download");await click(p,"export-world");
  const file=path.join(work,"last-export.json");await (await downloading).saveAs(file);
  const data=JSON.parse(fs.readFileSync(file));await click(p,"resume");return data;
}
async function session(b,d){
  const c=await open(b,d,{hash:"#inspect"});sessions.push(c);
  await c.page.waitForFunction(()=>["title","error"].includes(document.body.dataset.phase));
  assert.equal(await c.page.locator("body").getAttribute("data-phase"),"title",c.errors.join("\n"));return c;
}
function compare(w,expected){
  assert.equal(w.worldId,fixture.worldId);assert.equal(w.seed,fixture.seed);
  assert.equal(w.formatVersion,4);assert.equal(w.mode,expected);
  assert.equal(w.healthUnits,fixture.healthUnits);
  assert.ok(w.wildlife.residents.some(a=>a.id===survivor.id && a.key===survivor.key));
}
async function main(){
  if(channel==="chrome")fs.cpSync(root,dir,{recursive:true});
  else for(const f of manifest){const dest=path.join(dir,f);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,f),dest);}
  const b=await launch();
  try{
    const a=await session(b,root),p=a.page;await importWorld(p,fixture);
    const start=await exportWorld(p);compare(start,"foot");
    assert.equal(start.helicopter.x,6);assert.equal(start.helicopter.z,50);
    assert.equal(start.wildlife.residents.find(a=>a.id===survivor.id).status,"healed");
    passed("Stage 1 rescue migrated with aircraft at home");
    await click(p,"field-home");await click(p,"board");await phase(p,"piloting");
    const boarded=await exportWorld(p);compare(boarded,"boarded");
    await p.keyboard.down("Space");
    await p.waitForFunction(()=>IslandInspection.state().helicopter.y>19,null,{timeout:16000});await p.keyboard.up("Space");
    await p.mouse.move(683,384);await p.mouse.down();
    await p.waitForFunction(()=>{const h=IslandInspection.state().helicopter;return Math.hypot(h.x-6,h.z-50)>90;},null,{timeout:30000});
    await p.mouse.up();const airborne=await exportWorld(p);compare(airborne,"airborne");
    await a.context.close();
    const c=await session(b,dir),q=c.page;await importWorld(q,airborne);
    const h=(await state(q)).helicopter;await q.waitForTimeout(250);
    const hover=(await state(q)).helicopter;assert.ok(Math.hypot(h.x-hover.x,h.z-hover.z,h.y-hover.y)<.05);
    assert.deepEqual((await state(q)).lastSafeFoot,airborne.lastSafeFoot);
    passed("Transferred airborne world opened in a stable hover with its last foot pose");
    await q.keyboard.press("l");await q.waitForFunction(()=>IslandInspection.state().mode==="landing");
    const approach=await exportWorld(q);compare(approach,"landing");
    await click(q,"field-home");await importWorld(q,approach);
    const reloaded=await state(q);assert.ok(["landing","airborne"].includes(reloaded.mode));
    if(reloaded.mode==="airborne")await q.keyboard.press("l");
    await phase(q,"explore");const parked=await exportWorld(q);compare(parked,"foot");
    assert.ok(Math.hypot(parked.helicopter.x-6,parked.helicopter.z-50)>20);
    assert.ok(parked.helicopter.siteId);
    assert.ok(Math.hypot(parked.player.x-parked.helicopter.x,parked.player.z-parked.helicopter.z)>1);
    passed("Interrupted approach recovered, landed away from home and dismounted");
    if(channel==="msedge")fs.writeFileSync(path.join(proof,"stage-2-parked-world.json"),JSON.stringify(parked));
    const away=await q.evaluate(()=>{const {player,helicopter}=IslandInspection.state();
      for(let i=0;i<24;i++){const a=i*Math.PI/12,dx=Math.cos(a),dz=Math.sin(a),x=player.x+dx*10,z=player.z+dz*10;
        if(Math.hypot(x-helicopter.x,z-helicopter.z)>10 && Array.from({length:21},(_,n)=>IslandInspection.walkable(player.x+n*.5*dx,player.z+n*.5*dz,.45)).every(Boolean))return {x,z};}
    });assert.ok(away);await walkTo(q,away);assert.equal(await q.locator("#board").isVisible(),false);
    const onFoot=await exportWorld(q);assert.deepEqual(onFoot.helicopter,parked.helicopter);
    await q.reload();await phase(q,"title");await click(q,"continue-world");await phase(q,"explore");
    const again=await state(q);assert.deepEqual(again.helicopter,parked.helicopter);assert.deepEqual(again.player,onFoot.player);
    await walkTo(q,parked.player);
    await click(q,"board");await phase(q,"piloting");await q.keyboard.press("l");await phase(q,"explore");
    passed("Walked away, saved, reopened on foot, walked back, reboarded and dismounted");
    await click(q,"board");await q.keyboard.down("Space");await q.waitForFunction(()=>IslandInspection.state().helicopter.y>14);await q.keyboard.up("Space");
    await q.keyboard.press("l");await click(q,"field-home");const home=await exportWorld(q);compare(home,"foot");
    assert.equal(home.helicopter.z,50);assert.equal(home.player.z,48);
    await importWorld(q,boarded);assert.equal((await state(q)).mode,"boarded");await q.keyboard.press("l");await phase(q,"explore");
    for(const bad of [{...home,formatVersion:home.formatVersion+1},{...home,helicopter:{...home.helicopter,y:null}},{...home,mode:"unknown"}]){
      await click(q,"pause");await q.evaluate(()=>document.getElementById("world-status").textContent="");
      await q.locator("#world-file").setInputFiles({name:"bad.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(bad))});
      await q.waitForFunction(()=>document.querySelector("#world-status").textContent.includes("Could not open"));
      await click(q,"resume");assert.equal((await state(q)).worldId,home.worldId);
    }
    passed("Return Home cancels landing, a boarded save opens seated, invalid files preserve the world");
    for(const c of sessions){assert.deepEqual(c.errors,[]);assert.deepEqual(c.remote,[]);}
    passed("Offline browser isolation");
    fs.writeFileSync(path.join(proof,"transfer-"+channel+".json"),JSON.stringify({browser:b.version(),package:channel==="chrome"?"whole folder":"manifest only",files:manifest.length,checks,seed:parked.seed,resident:survivor.id,checkpoint:parked.checkpoint,site:parked.helicopter,remote:[],errors:[]},null,2));
  }finally{await b.close();const absolute=fs.realpathSync(work);assert.equal(path.dirname(absolute),fs.realpathSync(os.tmpdir()));assert.ok(path.basename(absolute).startsWith("Alpha Dino Stage Two "));fs.rmSync(absolute,{recursive:true,force:true});}
}
main().catch(e=>{console.error(e);process.exitCode=1;});