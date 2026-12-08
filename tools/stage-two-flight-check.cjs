"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const os=require("node:os");
const path=require("node:path");
const {launch,open,root}=require("./browser.cjs");
const manifest=require("./playable-files.cjs");
const out=path.join(root,"proof","stage-2");
const suite=process.argv[2]||"all";
const center={x:683,y:384};
const state=p=>p.evaluate(()=>IslandInspection.state());
const phase=(p,v)=>p.waitForFunction(n=>document.body.dataset.phase===n,v,{timeout:20000});
const click=(p,id)=>p.locator("#"+id).click({timeout:10000});
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const diff3=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const syncMouse=p=>p.mouse.move(center.x,center.y);
const snap=(p,name)=>p.screenshot({path:path.join(out,name+".jpg"),quality:90});
const write=(name,v)=>fs.writeFileSync(path.join(out,name+".json"),JSON.stringify(v,null,2)+"\n");
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const marker="Dino flight QA ";
const ctxs=[];
function copyGame(){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),marker));
  for(const f of manifest){
    const target=path.join(dir,f);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(path.join(root,f),target);
  }
  return dir;
}
async function session(b,dir,video=false){
  const ctx=await open(b,dir,{hash:"#inspect",recordVideo:video?{dir:out,size:{width:960,height:540}}:undefined,
    init:()=>{const original=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{if(a instanceof Uint32Array && a.length===1){a[0]=42;return a;}return original(a);};}
  });
  ctxs.push(ctx);
  const p=ctx.page;
  await p.waitForFunction(()=>["error","title"].includes(document.body.dataset.phase),null,{timeout:45000});
  assert.equal(await p.locator("body").getAttribute("data-phase"),"title",JSON.stringify(ctx.errors));
  ctx.titleMs=Date.now()-ctx.start;
  return ctx;
}
async function fresh(p){
  await click(p,"start");await phase(p,"arrival");await click(p,"skip");await phase(p,"explore");await syncMouse(p);
}
async function board(p){
  await click(p,"board");await phase(p,"piloting");await syncMouse(p);
}
async function climb(p,height){
  await p.keyboard.down("Space");
  try{await p.waitForFunction(y=>{const s=IslandInspection.state();return s.mode==="airborne"&&s.helicopter.y>=y;},height,{timeout:20000});}
  finally{await p.keyboard.up("Space");}
  return (await state(p)).helicopter;
}
function stick(e){
  return Math.abs(e)<.012?0:-Math.sign(e)*(.16+.83*Math.min(1,Math.abs(e)*1.8));
}
async function steer(p,yaw,pitch,s){
  const v=s.mode==="foot" || s.phase==="explore"?s.player:s.helicopter;
  await p.mouse.move(center.x+center.x*.92*stick(wrap(yaw-v.yaw)),center.y+center.y*.86*stick(pitch-v.pitch));
}
async function look(p,point,pitch,timeout=8000){
  const start=Date.now();let error;
  do{
    const s=await state(p),a=s.phase==="piloting"?s.helicopter:s.player;
    const dx=point.x-a.x,dz=point.z-a.z;
    const yaw=Math.atan2(-dx,-dz);
    error=[Math.abs(wrap(yaw-a.yaw)),Math.abs(pitch-a.pitch)];
    if(error[0]<.065 && error[1]<.075){await syncMouse(p);return;}
    await steer(p,yaw,pitch,s);await pause(45);
  }while(Date.now()-start<timeout);
  throw Error("Steering failed "+JSON.stringify({point,pitch,error,state:(await state(p)).helicopter}));
}
async function fly(p,x,z){
  const point={x,z};
  await look(p,point,-.14);
  await p.mouse.down();
  try{
    const start=Date.now();
    while(Date.now()-start<23000){
      const s=await state(p),a=s.helicopter;assert.equal(s.mode,"airborne");
      if(dist(a,point)<2.1)return;
      await steer(p,Math.atan2(a.x-x,a.z-z),-.14,s);await pause(48);
    }
    throw Error("Cannot reach "+JSON.stringify(point)+" from "+JSON.stringify((await state(p)).helicopter));
  }finally{await p.mouse.up();await syncMouse(p);}
}
async function walkTo(p,x,z){
  const point={x,z};if(dist((await state(p)).player,point)<.8)return;
  await look(p,point,-.07);const start=Date.now();
  await p.mouse.down();
  try{
    while(Date.now()-start<12000){
      const s=await state(p);
      if(dist(s.player,point)<.8)return;
      await steer(p,Math.atan2(s.player.x-x,s.player.z-z),-.07,s);await pause(45);
    }
    throw Error("Foot route blocked en route to "+JSON.stringify(point)+" from "+JSON.stringify((await state(p)).player));
  }finally{await p.mouse.up();await syncMouse(p);}
}
async function cameraLetter(p,id){
  const start=Date.now();
  while(Date.now()-start<6500){
    const s=await state(p),a=s.actors.find(a=>a.id===id && a.active);
    assert.ok(a,"resident visible on foot");
    const height=(a.state==="down"?.60:1)*await p.evaluate(key=>IslandInspection.specs[key].height,a.key);
    if(await p.evaluate(id=>IslandInspection.aim()?.id===id,id)){
      await syncMouse(p);await snap(p,"clear-sighting-after-landing");
      await p.mouse.click(center.x,center.y,{button:"right"});await phase(p,"question");return;
    }
    const dx=a.x-s.player.x,dz=a.z-s.player.z;
    await steer(p,Math.atan2(-dx,-dz),Math.atan2(a.y+height-s.view.y,Math.hypot(dx,dz)),s);await pause(50);
  }
  throw Error("No clear shot on "+id+" from "+JSON.stringify((await state(p)).player));
}
async function outing(b,dir){
  const ctx=await session(b,dir,true),p=ctx.page,video=p.video();
  try{
    await fresh(p);const start=await state(p);
    await board(p);await p.keyboard.press("l");await phase(p,"explore");await board(p);
    await climb(p,11);const a=(await state(p)).actors.find(a=>a.id==="0,0/0:0");
    const h=await state(p);const dy=a.y+2.8-h.view.y,d=Math.hypot(a.x-h.view.x,a.z-h.view.z);
    await look(p,a,Math.max(-.65,Math.atan2(dy,d)));await p.waitForTimeout(150);
    await snap(p,"animal-from-air");await p.mouse.click(center.x,center.y,{button:"right"});
    assert.equal((await state(p)).phase,"piloting");
    await climb(p,24);await fly(p,6,-6);await fly(p,6,49);
    await p.keyboard.press("l");await phase(p,"explore");
    const parked=await state(p);assert.equal(parked.health,start.health);
    await walkTo(p,0,34);
    const feet=await state(p);assert.ok(dist(feet.player,parked.player)>8,"Walking resumes beyond the landing site");
    await cameraLetter(p,"0,0/1:0");
    assert.equal(await p.locator("#answer").inputValue(),"");assert.equal(await p.evaluate(()=>document.activeElement.id),"answer");
    await snap(p,"blank-after-landing");
    const letter=await p.evaluate(()=>IslandInspection.specs[IslandInspection.state().encounter.key].letter);
    await p.keyboard.press(letter);await phase(p,"question");await p.keyboard.press("Enter");await phase(p,"result");
    await p.keyboard.press("Enter");await phase(p,"explore");
    await snap(p,"touchdown-on-foot");await walkTo(p,0,48);await board(p);await p.keyboard.press("l");await phase(p,"explore");
    assert.deepEqual(ctx.errors,[]);assert.deepEqual(ctx.remote,[]);
    write("ordinary-flight",{seed:start.seed,initialPlayer:start.player,firstSighting:a.key,controls:"New World, skip arrival, Board, L dismount, Board, Space climb, mouse steering, left-button flight, L landing, left-button walk, right-click encounter, physical letter and Enter, Board again. Only the initial seed source was fixed.",parked:parked.helicopter,walked:dist(feet.player,parked.player),immediateLetter:letter,remote:ctx.remote,errors:ctx.errors});
    console.log("PASS ordinary pilot outing");
  }finally{await ctx.context.close();const raw=await video.path();fs.renameSync(raw,path.join(out,"helicopter-outing.webm"));}
}
async function siteCases(b,dir){
  const ctx=await session(b,dir),p=ctx.page;await fresh(p);const rows=[];
  for(const kind of ["forest","slope","ocean"]){
    await click(p,"field-home");await board(p);await climb(p,30);
    const point=await p.evaluate(kind=>{
      const terrain=DinoIsland.makeSafariTerrain(42);
      if(kind==="ocean")return {x:26,z:116};
      let best=null;
      for(let z=-60;z<=25;z+=3)for(let x=-55;x<58;x+=3){
        const biome=terrain.biome(x,z);
        if(kind==="forest" && (biome!=="forest" || z> -23)) continue;
        if(kind==="slope" && biome==="river")continue;
        const slope=Math.hypot(terrain.soil(x+1,z)-terrain.soil(x-1,z),terrain.soil(x,z+1)-terrain.soil(x,z-1))/2;
        const rank=kind==="forest"?terrain.cover(x,z):slope;
        if(!best||rank>best.rank)best={x,z,rank,biome,slope};
      }
      return best;
    },kind);
    await fly(p,point.x,point.z);const from=await state(p);
    await p.keyboard.press("l");const chosen=await state(p);
    assert.equal(chosen.mode,"landing");
    await p.keyboard.press("l");const repeated=await state(p);assert.deepEqual(repeated.landingSite,chosen.landingSite);
    if(kind==="forest"){
      await p.keyboard.press("Escape");await phase(p,"paused");const pausePose=(await state(p)).helicopter;
      await p.waitForTimeout(200);assert.equal(diff3(pausePose,(await state(p)).helicopter),0);
      await click(p,"resume");
    }
    await phase(p,"explore");const end=await state(p);
    assert.ok(await p.evaluate(({x,z})=>IslandInspection.walkable(x,z,.4),end.player),"safe foot exit");
    assert.ok(await p.locator("#board").isVisible(),"within boarding range");
    rows.push({kind,point,from:from.helicopter,site:chosen.landingSite,end:end.helicopter,foot:end.player});
  }
  await ctx.context.close();write("terrain-landings",rows);console.log("PASS forest/slope/water landings");
}
async function perfCase(b,dir){
  const ctx=await session(b,dir),p=ctx.page;await fresh(p);const reports=[];
  for(const quality of ["standard","low"]){
    await click(p,"pause");await p.locator("#quality").selectOption(quality);await click(p,"resume");
    await click(p,"field-home");await board(p);await climb(p,30);
    await fly(p,0,-37);
    const cycles=[];
    for(let i=0;i<3;i++){
      await look(p,{x:0,z:-230},-.25);
      await syncMouse(p);await p.mouse.down();
      const m=await p.evaluate(()=>new Promise(resolve=>{
        const samples=[],boundaries=[];let first,prev,lastCell=null,draws=0,tris=0,chunks=0,actors=0;
        function tick(t){
          const s=IslandInspection.state(),c=s.chunks.map(c=>c.key).join("|");
          if(!first)first=s.helicopter;
          if(prev!==undefined)samples.push(t-prev);
          if(lastCell!==null && c!==lastCell)boundaries.push(samples.length);
          lastCell=c;prev=t;draws=Math.max(draws,s.drawCalls);tris=Math.max(tris,s.triangles);
          chunks=Math.max(chunks,s.chunks.length);actors=Math.max(actors,s.actors.filter(a=>a.active).length+Number(s.hug));
          if(samples.length<192){requestAnimationFrame(tick);return;}
          const sorted=samples.slice().sort((a,b)=>a-b);
          resolve({frames:samples.length,averageFps:1000*samples.length/samples.reduce((a,b)=>a+b),p95Ms:sorted[Math.floor(.95*sorted.length)],worstMs:sorted.at(-1),
            seamCount:boundaries.length,worstBoundaryMs:Math.max(0,...boundaries.flatMap(idx=>samples.slice(Math.max(0,idx-3),idx+3))),draws,triangles:tris,
            chunks,actors,start:first,end:s.helicopter,geometries:s.geometries,textures:s.textures});
        }
        requestAnimationFrame(tick);
      }));
      await p.mouse.up();await syncMouse(p);assert.ok(m.seamCount>0 && m.chunks<=9 && m.actors<=15);
      const hov=(await state(p)).helicopter;await p.waitForTimeout(165);assert.ok(diff3(hov,(await state(p)).helicopter)<.04);
      await fly(p,0,-37);await p.waitForTimeout(100);
      const end=await state(p);cycles.push({...m,returnGeometries:end.geometries,returnTextures:end.textures});
    }
    reports.push({quality,cycles});
    await snap(p,"flight-"+quality);
  }
  assert.deepEqual(ctx.errors,[]);assert.deepEqual(ctx.remote,[]);
  write("flight-performance",{browser:await b.version(),viewport:p.viewportSize(),coldTitleMs:ctx.titleMs,gpu:await p.evaluate(()=>IslandInspection.renderer()),trials:reports,remote:ctx.remote,errors:ctx.errors});
  console.log("PASS three cross-boundary loops on each detail setting");
  await ctx.context.close();
}
async function tabCase(b,dir){
  const ctx=await session(b,dir),p=ctx.page;await fresh(p);await board(p);
  const cdp=await ctx.context.newCDPSession(p);
  await cdp.send("Emulation.setFocusEmulationEnabled",{enabled:false});
  const origin=(await cdp.send("Target.getTargetInfo")).targetInfo;
  await cdp.send("Target.activateTarget",{targetId:origin.targetId});
  await climb(p,14);
  const cases=[];
  for(const descend of [false,true]){
    if(descend)await p.keyboard.down("Shift");
    await p.keyboard.down("Space");await p.mouse.down();await p.waitForTimeout(350);
    const other=await cdp.send("Target.createTarget",{url:"about:blank",browserContextId:origin.browserContextId,background:false});
    await cdp.send("Target.activateTarget",other);await phase(p,"paused");const paused=await state(p);
    const focus=await p.evaluate(()=>document.hasFocus());
    const hidden=await p.evaluate(()=>document.hidden);
    assert.ok(!focus||hidden,"native tab change interrupted focus");
    await p.waitForTimeout(160);assert.equal(diff3(paused.helicopter,(await state(p)).helicopter),0);
    await cdp.send("Target.activateTarget",{targetId:origin.targetId});await phase(p,"paused");
    await p.keyboard.up("Space");await p.mouse.up();if(descend)await p.keyboard.up("Shift");
    await click(p,"resume");await phase(p,"piloting");await p.waitForTimeout(200);
    const recovered=await state(p);assert.ok(diff3(paused.helicopter,recovered.helicopter)<.05);
    cases.push({direction:descend?"descend":"climb",focus,hidden,paused:paused.helicopter,resumed:recovered.helicopter});
    await cdp.send("Target.closeTarget",other);
  }
  assert.deepEqual(ctx.errors,[]);assert.deepEqual(ctx.remote,[]);write("pilot-tab-switch",cases);await ctx.context.close();console.log("PASS actual Edge tab switching while climbing and descending");
}
async function main(){
  const dir=copyGame();fs.mkdirSync(out,{recursive:true});
  const b=await launch();
  try{
    if(["all","outing"].includes(suite))await outing(b,dir);
    if(["all","tabs"].includes(suite))await tabCase(b,dir);
    if(["all","sites"].includes(suite))await siteCases(b,dir);
    if(["all","performance"].includes(suite))await perfCase(b,dir);
  }catch(e){
    const p=ctxs.at(-1)?.page;if(p&&!p.isClosed()){console.error("Last state",await state(p).then(s=>JSON.stringify({mode:s.mode,phase:s.phase,heli:s.helicopter,player:s.player,site:s.landingSite})).catch(()=>null));}
    throw e;
  }finally{
    await b.close();
    const actual=fs.realpathSync(dir);
    assert.equal(path.dirname(actual),fs.realpathSync(os.tmpdir()));assert.ok(path.basename(actual).startsWith(marker));fs.rmSync(actual,{recursive:true,force:true});
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
