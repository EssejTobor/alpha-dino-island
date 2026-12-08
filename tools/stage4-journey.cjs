"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"),os=require("node:os"),path=require("node:path"),crypto=require("node:crypto");
const {launch,open,root}=require("./browser.cjs");
const manifest=require("./playable-files.cjs");
const out=path.join(root,"proof","stage-4"),stage3=path.join(root,"proof","stage-3","stage-3-offshore-world.json");
const fixture=path.join(out,"stage-4-watershed-world.json"),bridgeFixture=path.join(out,"estuary-bridge-world.json");
const job=process.argv[2] || "watershed",browserName=process.env.ISLAND_BROWSER || "msedge";
const source=JSON.parse(fs.readFileSync(stage3));
const contextOptions={hash:"#inspect",viewport:{width:1366,height:768}};
const photos=job==="watershed" || job==="views";
const trace=[];
const state=p=>p.evaluate(()=>IslandInspection.state());
const phase=(p,value)=>p.waitForFunction(v=>document.body.dataset.phase===v,value,{timeout:35000});
const click=(p,id)=>p.locator("#"+id).click({timeout:12000});
const neutral=p=>p.mouse.move(683,384);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const wrap=n=>Math.atan2(Math.sin(n),Math.cos(n));
const axis=v=>Math.abs(v)<.012?0:-Math.sign(v)*(.135+.83*Math.min(1,Math.abs(v)*1.8));
const actorPose=s=>s.phase==="submarine"?s.submarine:s.phase==="piloting"?s.helicopter:s.player;
const picture=(p,name)=>p.screenshot({path:path.join(out,name+".jpg"),quality:90});
const watershed=p=>p.evaluate(()=>IslandInspection.watershed());
function log(s,label){
  const residents=s.actors.filter(a=>a.active!==false);
  assert.ok(residents.length+Number(s.hug)<=15);assert.ok(s.chunks.length<=9);
  trace.push({label,phase:s.phase,pose:actorPose(s),animals:residents.length,chunks:s.chunks.length,
    geometry:s.geometries,textures:s.textures,focus:residents.filter(a=>["sarcosuchus","diplocaulus"].includes(a.key)).map(a=>a.id)});
}
async function steer(p,pose,goal,pitch){
  const yaw=Math.atan2(pose.x-goal.x,pose.z-goal.z);
  await p.mouse.move(683+623*axis(wrap(yaw-pose.yaw)),384+331*axis(pitch-pose.pitch));
  return Math.abs(wrap(yaw-pose.yaw));
}
async function face(p,goal,pitch){
  const start=Date.now();
  while(Date.now()-start<8500){
    const v=actorPose(await state(p)),error=await steer(p,v,goal,pitch);
    if(error<.05 && Math.abs(pitch-v.pitch)<.045){await neutral(p);return;}
    await p.waitForTimeout(45);
  }
  throw Error("Cannot face "+JSON.stringify(goal));
}
async function travel(p,goal,tolerance=1.7,pitch=-.075){
  const first=await state(p),start=Date.now(),mode=first.phase;
  assert.ok(["explore","submarine","piloting"].includes(mode));
  const timeout=20000+distance(actorPose(first),goal)*450;
  let pressing=false,closest=Infinity,moved=Date.now();
  try{
    while(Date.now()-start<timeout){
      const s=await state(p);assert.equal(s.phase,mode);
      const v=actorPose(s),d=distance(v,goal);
      if(d<tolerance){log(s,"reached "+(goal.name || Math.round(goal.x)+","+Math.round(goal.z)));return;}
      if(d<closest-.15){closest=d;moved=Date.now();}
      if(Date.now()-moved>10500)break;
      const turn=await steer(p,v,goal,pitch);
      if(turn<.34 && !pressing){await p.mouse.down();pressing=true;}
      if(turn>.51 && pressing){await p.mouse.up();pressing=false;}
      await p.waitForTimeout(50);
    }
    throw Error("Route blocked in "+mode+" from "+JSON.stringify(actorPose(await state(p)))+" approaching "+JSON.stringify(goal));
  }finally{if(pressing)await p.mouse.up();await neutral(p);}
}
async function depth(p,y){
  const s=await state(p),up=s.submarine.y<y;
  if(Math.abs(s.submarine.y-y)<.14)return;
  if(!up)await p.keyboard.down("Shift");
  await p.keyboard.down("Space");
  try{await p.waitForFunction(({y,up})=>{const h=IslandInspection.state().submarine.y;return up?h>=y:h<=y;},{y,up},{timeout:9000});}
  finally{await p.keyboard.up("Space");if(!up)await p.keyboard.up("Shift");}
}
async function readWorld(p,file){
  await p.locator("#world-file").setInputFiles(file);await phase(p,"submarine");await neutral(p);
}
async function writeWorld(p,file){
  await click(p,"pause");const d=p.waitForEvent("download");await click(p,"export-world");
  await (await d).saveAs(file);await click(p,"resume");await neutral(p);
  return JSON.parse(fs.readFileSync(file));
}
function checkOldWorld(w) {
  assert.equal(w.worldId,source.worldId);assert.equal(w.seed,source.seed);assert.equal(w.mode,"submarine");
  assert.equal(w.formatVersion,4);assert.equal(w.generatorVersion,2);assert.deepEqual(w.helicopter,source.helicopter);
  const rs=w.wildlife.residents,lookup=new Map(rs.map(r=>[r.id,r]));
  assert.equal(lookup.size,rs.length,"unique resident IDs");
  for(const id of ["0,0/1:0","0,2/3:0","0,2/4:0"]){
    const prior=source.wildlife.residents.find(r=>r.id===id),now=lookup.get(id);
    assert.ok(now);assert.equal(now.key,prior.key);assert.equal(now.status,prior.status);
    assert.deepEqual([now.homeX,now.homeZ],[prior.homeX,prior.homeZ]);
  }
}
async function quality(p,q){await click(p,"pause");await p.locator("#quality").selectOption(q);await click(p,"resume");await neutral(p);}
function nearIndex(list,point){return list.reduce((best,v,i)=>distance(v,point)<distance(list[best],point)?i:best,0);}
async function routeTrip(p,temp){
  await readWorld(p,stage3);const s=await state(p),w=await watershed(p);
  assert.deepEqual(s.helicopter,source.helicopter);assert.ok(distance(s.submarine,source.submarine)<.01);
  checkOldWorld(await writeWorld(p,path.join(temp,"migrated.json")));
  if(job==="slow"){
    await quality(p,"low");
    await p.evaluate(()=>{
      let prior=performance.now();const times=window.slowFrames=[];
      function sample(now){if(now>prior)times.push(now-prior);prior=now;if(times.length<200)requestAnimationFrame(sample);}
      requestAnimationFrame(sample);
    });
  }
  const {route,bridge,lake}=w,bridgeIndex=nearIndex(route,bridge);
  await depth(p,-3.8);await travel(p,{x:s.submarine.x,z:route[0].z});
  for(let i=0;i<route.length;i++){
    await travel(p,route[i]);
    if(photos && i===Math.max(0,bridgeIndex-1)){
      const snap=await state(p),croc=snap.actors.find(a=>a.active && a.key==="sarcosuchus");
      if(croc){
        const pitch=Math.atan2(croc.y-snap.view.y,distance(croc,snap.view));
        await face(p,croc,pitch);await picture(p,"sarcosuchus-from-water");
        log(await state(p),"Sarcosuchus below water "+croc.id);
      }
      await face(p,bridge,.20);await picture(p,"bend-from-the-submarine");
    }
  }
  assert.ok(distance((await state(p)).submarine,lake)<15,"reached inland lake");
  if(photos){
    await face(p,bridge,.21);await picture(p,"inland-lake-underwater");
  }
  console.log("Reached lake",JSON.stringify((await state(p)).submarine));
  assert.equal(await p.locator("#dive-course").inputValue(),"lake");
  await p.locator("#dive-course").selectOption("dock");await neutral(p);
  for(let i=route.length-2;i>=0;i--)await travel(p,route[i]);
  console.log("Returned to estuary and sea by ordinary controls");
  // Export at the bridge on a second pass so the recording includes both directions uninterrupted.
  await p.locator("#dive-course").selectOption("lake");await neutral(p);
  for(let i=1;i<=bridgeIndex;i++)await travel(p,route[i]);
  const save=await writeWorld(p,job==="watershed"?bridgeFixture:path.join(temp,"stream.json"));checkOldWorld(save);
  assert.ok(distance(save.submarine,save.helicopter)>20);
  if(job==="watershed"){
    await p.locator("#dive-course").selectOption("dock");await neutral(p);
    for(let i=bridgeIndex-1;i>=0;i--)await travel(p,route[i]);
    await travel(p,{x:23.5,z:route[0].z});await depth(p,-1.4);
    await travel(p,{x:23.5,z:75},1.8);
    await click(p,"dock-sub");await phase(p,"explore");
    const docked=await state(p);assert.deepEqual(docked.helicopter,source.helicopter);
    assert.ok(await p.locator("#board-sub").isVisible());
    log(docked,"safely docked at home");
  }
  const observedFps=job==="slow"?await p.evaluate(()=>1000*window.slowFrames.length/window.slowFrames.reduce((a,b)=>a+b)):null;
  if(observedFps)assert.ok(observedFps<18);
  return {waypoints:route,bridge,lake,savedAt:save.submarine,anchorX:save.watershedX,observedFps,
    travelled:trace.slice(1).reduce((sum,row,i)=>sum+distance(row.pose,trace[i].pose),0),checkpoint:save.checkpoint};
}
async function photographCroc(p,w,name){
  const origin=w.showcase.sarcosuchus;
  const id=Math.floor(origin.x/48)+","+Math.floor(origin.z/48)+"/3:0";
  const cut=Date.now()+32000;
  let last;
  while(Date.now()<cut){
    const s=await state(p),pose=actorPose(s),a=s.actors.find(a=>a.active && a.id===id);
    assert.ok(a && a.key==="sarcosuchus","resident in channel");
    const dx=s.view.x-a.x,dz=s.view.z-a.z;
    const range=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz);
    const pitch=Math.atan2(a.y-s.view.y,range);
    const alignment=Math.abs(dx*Math.sin(a.yaw)+dz*Math.cos(a.yaw))/range;
    last={a,yaw,pitch,range,alignment};
    if(Math.abs(wrap(yaw-pose.yaw))<.06 && Math.abs(pitch-pose.pitch)<.065 && alignment<.70){
      await neutral(p);await picture(p,name);log(s,name+" "+id);return id;
    }
    await steer(p,pose,a,pitch);await p.waitForTimeout(60);
  }
  throw Error("Waiting for a recognizable view "+JSON.stringify(last));
}
async function viewpoints(p){
  await readWorld(p,bridgeFixture);const w=await watershed(p);
  await travel(p,w.route[4],1);await depth(p,-2.1);
  const under=await photographCroc(p,w,"sarcosuchus-from-water");
  await click(p,"field-home");await phase(p,"explore");
  await click(p,"board");await phase(p,"piloting");await p.keyboard.down("Space");
  try{await p.waitForFunction(()=>IslandInspection.state().helicopter.y>24,null,{timeout:12000});}
  finally{await p.keyboard.up("Space");}
  await travel(p,{x:w.bridge.x-18,z:w.bridge.z+14},2.3,-.26);
  await face(p,w.bridge,-.74);await picture(p,"bend-from-the-helicopter");
  await travel(p,w.landing,2);await p.keyboard.press("l");await phase(p,"explore");
  const landing=await state(p);assert.ok(distance(landing.player,w.landing)<18,"landed at lake");
  const pathBack=w.footRoute.slice().reverse();
  const farBank=pathBack.findIndex((v,i)=>i>0 && v.z===w.bridge.z && pathBack[i-1].z===w.bridge.z && (v.x-w.bridge.x)*(pathBack[i-1].x-w.bridge.x)<0);
  assert.ok(farBank>0,"walking route traverses both banks");
  pathBack.splice(farBank,0,w.bridge);
  const near=nearIndex(pathBack,landing.player),crossing=nearIndex(pathBack,w.bridge);
  for(let i=near;i<Math.min(pathBack.length,crossing+2);i++){
    await travel(p,pathBack[i],i===crossing?1:1.6);
    if(i===crossing-1){await face(p,w.bridge,-.105);await picture(p,"bend-from-the-bridge");}
  }
  // Cross the whole bridge before leaving the marked trail to view the croc from the eastern bank.
  const east=pathBack[crossing-1],bank={x:w.bridge.x+13.3,z:w.bridge.z+9};
  await travel(p,w.bridge,1);await travel(p,east,1.4);
  await travel(p,{x:east.x,z:bank.z},.75);await travel(p,bank,.70);
  assert.equal(await photographCroc(p,w,"sarcosuchus-from-shore"),under);
  assert.ok(near<=crossing);return {sharedResident:under,landingSite:landing.helicopter.siteId,landing:landing.player,bridge:w.bridge,visited:trace.length};
}
async function saveInStream(p){
  await readWorld(p,bridgeFixture);const w=await watershed(p);
  const index=nearIndex(w.route,(await state(p)).submarine);
  for(const goal of w.route.slice(index+1)){
    await travel(p,goal);const position=(await state(p)).submarine;
    const water=await p.evaluate(pose=>IslandInspection.waterAt(pose.x,pose.z),position);
    if(water.habitat==="stream"){
      const saved=await writeWorld(p,fixture);checkOldWorld(saved);
      return {habitat:water.habitat,position,checkpoint:saved.checkpoint};
    }
  }
  throw Error("The saved route did not reach Willow Channel");
}
async function transfer(p,temp,ctx,dir){
  await readWorld(p,fixture);const loaded=await state(p),w=await watershed(p);
  checkOldWorld(await writeWorld(p,path.join(temp,"copied-save.json")));
  const index=nearIndex(w.route,loaded.submarine),start=loaded.chunks.map(c=>c.key).join(" ");
  const route=w.route.slice(index+1);
  assert.ok(route.length);
  let reached=false;
  for(const goal of route){
    await face(p,goal,-.10);await p.mouse.down();let last;
    try{
      const begin=Date.now();
      while(Date.now()-begin<35000){
        last=await state(p);
        if(last.chunks.map(c=>c.key).join(" ")!==start){reached=true;break;}
        if(distance(last.submarine,goal)<1.7)break;
        await steer(p,last.submarine,goal,-.10);await p.waitForTimeout(45);
      }
      if(reached){
        // Close the tab with forward held, then reopen the local file in a new tab of the same profile.
        const url=p.url(),closed=p.waitForEvent("close");
        await p.close({runBeforeUnload:true});await closed;
        p=ctx.page=await ctx.context.newPage();
        p.on("request",req=>{
          const loc=req.url();
          if(/^(https?|wss?|ftp):/i.test(loc))ctx.remote.push(loc);
          if(loc.startsWith("file:")){
            const rel=path.relative(dir,require("node:url").fileURLToPath(loc));
            if(rel.startsWith("..")||path.isAbsolute(rel))ctx.errors.push("Outside copied folder: "+loc);
          }
        });
        p.on("pageerror",e=>ctx.errors.push(String(e)));
        p.on("requestfailed",req=>ctx.errors.push(req.url()+" "+JSON.stringify(req.failure())));
        p.on("websocket",socket=>ctx.remote.push(socket.url()));
        p.on("console",msg=>{if(msg.type()==="error")ctx.errors.push(msg.text());});
        await p.goto(url);await phase(p,"title");await click(p,"continue-world");await phase(p,"submarine");
        const recovered=await state(p);assert.ok(distance(recovered.submarine,last.submarine)<2.0,"resume immediately after seam");
        await p.waitForTimeout(300);const steady=await state(p);
        assert.ok(distance(recovered.submarine,steady.submarine)<.03,"held movement cleared");
        const saved=await writeWorld(p,path.join(temp,"recovered.json"));checkOldWorld(saved);
        return {crossedAt:last.submarine,recovered:recovered.submarine,checkpoint:saved.checkpoint,residents:saved.wildlife.residents.length};
      }
    }finally{await p.mouse.up();await neutral(p);}
  }
  throw Error("No tile crossing before lake");
}
function capFrames(){
  // Standard browser input and simulation still run, but allow at most 15 animation callbacks/s.
  const frame=window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame=callback=>{
    let first;
    function wait(now){first??=now;if(now-first>=52)return callback(now);frame(wait);}
    return frame(wait);
  };
}
async function perf(p) {
  await readWorld(p,bridgeFixture);const w=await watershed(p),route=w.route;
  const index=nearIndex(route,(await state(p)).submarine),end=nearIndex(route,w.lake);
  let other=index+1;
  while(other<end && (distance(route[index],route[other])<16 || Math.floor(route[index].z/48)===Math.floor(route[other].z/48)))other++;
  const trials=[];
  for(const detail of ["standard","low"]){
    await quality(p,detail);
    for(let rep=0;rep<2;rep++){
      await p.evaluate(()=>{
        const data={ms:[],seams:[],maxAnimals:0,maxTiles:0,maxCalls:0,maxTriangles:0};
        let prev=performance.now(),lastKey=null;
        const sample=now=>{
          if(!window.dinoTrial)return;
          const s=IslandInspection.state(),key=s.chunks.map(c=>c.key).join(" ");
          if(now>prev)data.ms.push(now-prev);
          if(lastKey!==null && key!==lastKey)data.seams.push(data.ms.length-1);
          prev=now;lastKey=key;
          data.maxAnimals=Math.max(data.maxAnimals,s.actors.filter(a=>a.active!==false).length+Number(s.hug));
          data.maxTiles=Math.max(data.maxTiles,s.chunks.length);
          data.maxCalls=Math.max(data.maxCalls,s.drawCalls);data.maxTriangles=Math.max(data.maxTriangles,s.triangles);
          requestAnimationFrame(sample);
        };
        window.dinoTrial=data;requestAnimationFrame(sample);
      });
      for(let i=index+1;i<=other;i++)await travel(p,route[i]);
      for(let i=other-1;i>=index;i--)await travel(p,route[i]);
      const result=await p.evaluate(()=>{
        const v=window.dinoTrial;window.dinoTrial=null;const s=IslandInspection.state(),sorted=v.ms.slice().sort((a,b)=>a-b);
        return {frames:v.ms.length,meanFps:1000*v.ms.length/v.ms.reduce((a,b)=>a+b),p95Ms:sorted[Math.floor(.95*sorted.length)],
          worstMs:sorted.at(-1),worstBoundaryMs:Math.max(0,...v.seams.flatMap(i=>v.ms.slice(Math.max(0,i-2),i+3))),
          crossings:v.seams.length,maxAnimals:v.maxAnimals,maxTiles:v.maxTiles,maxCalls:v.maxCalls,maxTriangles:v.maxTriangles,
          geometries:s.geometries,textures:s.textures};
      });
      assert.ok(result.frames>=180 && result.crossings>0 && result.maxAnimals<=15 && result.maxTiles<=9);
      trials.push({detail,...result});
    }
  }
  return {trials};
}
async function main(){
  const work=fs.mkdtempSync(path.join(os.tmpdir(),"Dino watershed journey ")),dir=path.join(work,"Game");
  fs.mkdirSync(out,{recursive:true});
  if(browserName==="chrome")fs.cpSync(root,dir,{recursive:true});
  else for(const f of manifest){const to=path.join(dir,f);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(path.join(root,f),to);}
  const b=await launch();let ctx;
  try{
    ctx=await open(b,dir,{...contextOptions,init:job==="slow"?capFrames:undefined,
      recordVideo:job==="watershed"?{dir:work,size:{width:960,height:540}}:undefined});
    let p=ctx.page;await phase(p,"title");const titleMs=Date.now()-ctx.start;
    const result=job==="watershed"||job==="slow"?await routeTrip(p,work):job==="views"?await viewpoints(p):job==="stream"?await saveInStream(p):job==="transfer"?await transfer(p,work,ctx,dir):await perf(p);
    p=ctx.page;
    assert.deepEqual(ctx.errors,[]);assert.deepEqual(ctx.remote,[]);
    const renderer=await p.evaluate(()=>IslandInspection.renderer());
    const fingerprints=Object.fromEntries(manifest.map(f=>[f,crypto.createHash("sha256").update(fs.readFileSync(path.join(dir,f))).digest("hex")]));
    const report={job,browser:await b.version(),quality:job==="slow"?"Low, animation frame callback throttled to 15 fps":undefined,renderer,viewport:p.viewportSize(),titleMs,
      copied:browserName==="chrome"?"whole build folder":"playable files only",fingerprints,...result,trace,errors:ctx.errors,remote:ctx.remote};
    fs.writeFileSync(path.join(out,job+"-"+browserName+".json"),JSON.stringify(report,null,2)+"\n");
    const video=p.video();await ctx.context.close();if(video)await video.saveAs(path.join(out,"coast-to-lake.webm"));
    console.log("PASS "+job+" in "+browserName+"; cold title "+titleMs+" ms; "+trace.length+" waypoints");
  }catch(e){
    if(ctx && !ctx.page.isClosed()){
      const s=await state(ctx.page).catch(()=>null);console.error({phase:s?.phase,pose:s&&actorPose(s),last:trace.slice(-3),errors:ctx.errors});
    }
    throw e;
  }finally{
    if(ctx && !ctx.page.isClosed()){await ctx.context.close();if(ctx.page.video())await ctx.page.video().path();}
    await b.close();
    const actual=fs.realpathSync(work);
    assert.equal(path.dirname(actual),fs.realpathSync(os.tmpdir()));
    assert.ok(path.basename(actual).startsWith("Dino watershed journey "));
    fs.rmSync(actual,{recursive:true,force:true,maxRetries:4,retryDelay:200});
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
