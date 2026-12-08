"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const os=require("node:os");
const path=require("node:path");
const {root,proof,launch,open,capture}=require("./browser.cjs");
const files=require("./playable-files.cjs");
const mode=process.argv[2]||"journey";
if(process.argv[3]) process.env.PLAYWRIGHT_MODULE=process.argv[3];
const phase=(p,name,timeout=35000)=>p.waitForFunction(n=>document.body.dataset.phase===n,name,{timeout});
const state=p=>p.evaluate(()=>IslandInspection.state());
const center=async p=>{const v=p.viewportSize();await p.mouse.move(v.width/2,v.height/2);};
const shot=async p=>{await center(p);await p.mouse.down({button:"right"});await p.mouse.up({button:"right"});};
const enter=async(p,key)=>{await p.keyboard.press(key);await p.keyboard.press("Enter");};
const wait=(p,ms)=>p.waitForTimeout(ms);
const click=async(p,id)=>p.locator("#"+id).click({timeout:25000});
const report={mode,checks:[]},pages=[];
function passed(name,detail=true){report.checks.push({name,detail});console.log("PASS "+name+" "+JSON.stringify(detail));}
let browser,temp;
async function setup(options={},directory=temp){
  const ctx=await open(browser,directory,options);pages.push(ctx);const p=ctx.page;
  await p.waitForFunction(()=>["title","error"].includes(document.body.dataset.phase),null,{timeout:60000});
  assert.equal(await p.locator("body").getAttribute("data-phase"),"title",ctx.errors.join("\n"));
  report.viewport=p.viewportSize();report.readyMs=Date.now()-ctx.start;report.browser=browser.version();report.platform=os.platform()+" "+os.release();report.entry=ctx.url;
  return p;
}
async function begin(p,skip=true){await click(p,"start");await phase(p,"arrival");if(skip) await click(p,"skip");await phase(p,"explore",45000);await center(p);}
async function grounded(p,seed=824163){await p.evaluate(s=>IslandInspection.restart(s),seed);await center(p);}
async function look(){
  const p=await setup({hash:"#inspect"});await capture(p,"title");
  await begin(p);await grounded(p,81734);
  await capture(p,"camp");await shot(p);await phase(p,"question");await capture(p,"question");
  await enter(p,"v");await phase(p,"result");await wait(p,260);await capture(p,"charm");await click(p,"continue");
  const playerPhotos=[];
  for(const [key,name] of [["raptor",null],["rex","predator"],["trike","herbivore"],["stego",null],["anky",null],["brachio",null],["carno",null],["spino","marsh"]]){
    await grounded(p,81734);await p.evaluate(k=>IslandInspection.face(k),key);await wait(p,80);
    if(name) await capture(p,name);
    playerPhotos.push({key,image:(await p.screenshot({type:"jpeg",quality:86})).toString("base64")});
  }
  for(const [x,z,tx,tz,tilt,name] of [[-16,12,-39,-7,.10,"plaza"],[22,-54,6,-55,.24,"valley"]]){
    const ok=await p.evaluate(([x,z,yaw,pitch])=>IslandInspection.place(x,z,yaw,pitch),[x,z,Math.atan2(x-tx,z-tz),tilt]);assert.ok(ok,name+" viewpoint");
    await wait(p,120);await capture(p,name);
  }
  await grounded(p);await p.evaluate(()=>IslandInspection.face("relay"));await shot(p);await phase(p,"relay");
  await enter(p,"a");await enter(p,"b");await p.locator('#lamps [data-letter="Q"]').click();await capture(p,"relay");await click(p,"leave-relay");
  const sheet=await p.context().newPage();await sheet.setViewportSize({width:1440,height:1620});
  await sheet.setContent('<body style="margin:0;height:100vh;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(4,1fr);background:#172b23;gap:3px"></body>');
  await sheet.evaluate(photos=>{for(const item of photos){const image=document.createElement("img");image.style.cssText="width:100%;height:100%;object-fit:contain;min-width:0;min-height:0";image.src="data:image/jpeg;base64,"+item.image;document.body.append(image);}},playerPhotos);
  await sheet.evaluate(()=>Promise.all(Array.from(document.images,img=>img.decode())));await capture(sheet,"species-player");await sheet.close();
  passed("Eight in-park eye-height creatures, plaza, valley, camp, question, charm, marsh and working relay",{seed:81734,playerViewOrder:playerPhotos.map(p=>p.key)});
}
async function journey(){
  const p=await setup();assert.equal(await p.evaluate(()=>window.IslandInspection),undefined);
  const before=Date.now();
  await click(p,"start");await phase(p,"arrival");await wait(p,4700);await capture(p,"arrival");
  await phase(p,"explore",40000);passed("Actual helicopter flight to grounded exploration",{seconds:(Date.now()-before)/1000});
  await center(p);await p.mouse.down();await wait(p,690);await p.mouse.up();await shot(p);await phase(p,"question");
  assert.equal(await p.locator("#hint-line").isVisible(),false);
  await p.keyboard.press("Space");assert.equal(await p.locator("#hint-line").innerText(),"Velociraptor");
  await p.keyboard.press("z");await p.keyboard.press("Backspace");await p.keyboard.press("v");await click(p,"ok");await phase(p,"result");
  assert.equal(await p.locator("#score").innerText(),"100");await click(p,"continue");await phase(p,"explore");
  await click(p,"pause");await phase(p,"paused");await click(p,"replay");await phase(p,"arrival");await click(p,"skip");await phase(p,"explore");
  assert.equal(await p.locator("#score").innerText(),"0");
  passed("Ordinary local entry, mouse walk, first charm, pause, replay and skip");
}
function frozen(s){
  return {health:s.health,score:s.score,streak:s.streak,time:s.time,protection:s.protection,thinkAt:s.thinkAt,actors:s.actors,supplies:s.supplies,completed:s.completed};
}
async function freeze(){
  const p=await setup({hash:"#inspect"});await begin(p);
  await p.mouse.down();await shot(p);await phase(p,"question");
  await p.mouse.up();
  let before=await state(p);assert.equal(await p.locator("#answer").inputValue(),"");
  await wait(p,30500);assert.deepEqual(frozen(await state(p)),frozen(before));assert.equal(await p.locator("#answer").inputValue(),"");
  passed("Untouched question stays blank and frozen for 30.5 seconds",{time:before.time,animals:before.actors.length,letter:before.encounter.answer});
  await p.keyboard.press("v");
  await p.keyboard.press("Escape");await phase(p,"paused");before=await state(p);await wait(p,30500);
  assert.deepEqual(frozen(await state(p)),frozen(before));await click(p,"resume");await phase(p,"question");assert.equal((await state(p)).encounter.answer,"V");
  passed("30.5 seconds in Pause and intact question on Resume");
  await p.keyboard.press("Enter");await phase(p,"result");await click(p,"continue");
  await p.mouse.up();await center(p);const after=await state(p);await wait(p,230);
  const later=await state(p);assert.equal(later.walking,false);assert.equal(later.player.z,after.player.z);assert.ok(later.time-after.time<.65);
  passed("No catch-up or held walk on return",{elapsedAfterReturn:later.time-after.time});
}
async function controls(){
  const p=await setup({hash:"#inspect"});await begin(p);const v=p.viewportSize();
  let s=await state(p);const initial=s.player;
  await p.mouse.move(v.width*.83,v.height*.5);await wait(p,580);await center(p);s=await state(p);
  assert.ok(Math.abs(s.player.yaw-initial.yaw)>.12);assert.equal(s.player.x,initial.x);assert.equal(s.player.z,initial.z);
  await p.mouse.down();await p.mouse.move(v.width*.38,v.height*.54);await wait(p,750);await p.mouse.up();await center(p);
  const moved=await state(p);assert.ok(Math.hypot(moved.player.x-initial.x,moved.player.z-initial.z)>1);
  await wait(p,220);s=await state(p);assert.equal(s.player.x,moved.player.x);assert.equal(s.player.z,moved.player.z);
  await p.mouse.move(v.width*.75,v.height*.4);await wait(p,170);await p.locator("#mute").hover();s=await state(p);await wait(p,200);
  assert.deepEqual((await state(p)).player,s.player);
  await center(p);await p.mouse.down();await p.locator("#vitals").hover();s=await state(p);await wait(p,220);await p.mouse.up();
  assert.equal(s.walking,false);assert.deepEqual((await state(p)).player,s.player);
  passed("Mouse look at rest, steer and walk, stop on release, neutral over buttons and status panels");
  await grounded(p);await p.mouse.move(v.width*.5,v.height*.28);await wait(p,900);await center(p);
  await p.mouse.down();await wait(p,550);await p.mouse.up();
  const eye=await p.evaluate(()=>{const a=IslandInspection.state().player;return {pitch:a.pitch,height:IslandInspection.ground(a.x,a.z)};});
  assert.ok(eye.pitch>.12);passed("Looking up and walking follow the ground",eye);
  await grounded(p);
  const approach=await p.evaluate(()=>{
    const I=IslandInspection, a=I.state().actors.find(x=>x.key==="carno");
    for(let i=0;i<16;i++){
      const t=i*Math.PI/8,x=a.x+2.2*Math.sin(t),z=a.z+2.2*Math.cos(t);
      const yaw=Math.atan2(a.x-x,a.z-z);
      if(I.sight([x,I.ground(x,z)+1.35,z],[a.x,a.y+I.specs.carno.height,a.z]) && I.place(x,z,yaw,0))
        return {id:a.id,player:I.state().player};
    }
  });
  assert.ok(approach);
  await p.waitForFunction(()=>IslandInspection.state().health===2,null,{timeout:16000});
  s=await state(p);assert.equal(s.phase,"explore");assert.equal(s.encounter,null);
  assert.deepEqual(s.player,approach.player);assert.equal(s.score,0);assert.equal(s.discovered.length,0);
  assert.ok(s.protection>s.time+4.6);await capture(p,"contact-on-trail");
  await wait(p,1100);assert.equal((await state(p)).health,2);
  passed("Predator contact from behind costs one heart, preserves camera and grants recovery without prompting or charming",approach);
  await grounded(p);
  await p.evaluate(()=>IslandInspection.place(0,48,Math.PI,.93));await center(p);
  assert.equal(await p.evaluate(()=>IslandInspection.aim()),null);await shot(p);await wait(p,650);
  s=await state(p);assert.equal(s.phase,"explore");assert.equal(s.encounter,null);assert.equal(s.score,0);assert.equal(s.discovered.length,0);
  passed("A missed pulse leaves exploration and the notebook untouched");
}
function gridReport(){
  const I=IslandInspection,b=window.DinoIsland.parkMap.bounds;
  const minX=Math.floor(b.minX)-1,minZ=Math.floor(b.minZ)-1,w=Math.ceil(b.maxX)-minX+2,h=Math.ceil(b.maxZ)-minZ+2;
  const reachable=new Uint8Array(w*h),queue=new Int32Array(w*h);
  const idx=(x,z)=>(z-minZ)*w+x-minX;
  let end=1;queue[0]=idx(0,48);reachable[queue[0]]=1;
  for(let i=0;i<end;i++){
    const n=queue[i],x=n%w+minX,z=Math.floor(n/w)+minZ;
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const xx=x+dx,zz=z+dz,m=idx(xx,zz);
      if(xx<minX||xx>=minX+w||zz<minZ||zz>=minZ+h||reachable[m]||!I.walkable(xx,zz,.4)) continue;
      reachable[m]=1;queue[end++]=m;
    }
  }
  const can=(x,z)=>Boolean(reachable[idx(Math.round(x),Math.round(z))]);
  const state=I.state(),areas=new Set();
  for(let i=0;i<end;i++){const n=queue[i];areas.add(I.areaAt(n%w+minX,Math.floor(n/w)+minZ));}
  return {connectedSquareMetres:end,areas:[...areas],unreachableAnimals:state.actors.filter(a=>a.active&&!can(a.x,a.z)).map(a=>a.key),
    unreachableHomes:Object.entries(I.habitats).filter(([,sites])=>sites.some(p=>!can(p.x,p.z))).map(([key])=>key),
    unreachableSupplies:state.supplies.filter(p=>!can(p.x,p.z)),shoreBlocked:!I.walkable(0,90,.4),lagoonBlocked:!I.walkable(61,-6,.4),
    groundAtStart:I.ground(0,48)};
}
async function population(){
  const p=await setup({hash:"#inspect"});await begin(p);await grounded(p,81540);
  const initial=await p.evaluate(gridReport);assert.equal(initial.areas.length,6);assert.ok(initial.connectedSquareMetres>=28832);assert.deepEqual(initial.unreachableAnimals,[]);assert.deepEqual(initial.unreachableHomes,[]);assert.deepEqual(initial.unreachableSupplies,[]);assert.ok(initial.shoreBlocked&&initial.lagoonBlocked);
  passed("Connected walking surface, all six areas, species homes, supplies, dry boundaries",initial);
  const layouts=await p.evaluate(()=>{
    const I=IslandInspection;
    function sample(seed){I.restart(seed);const s=I.state();return {active:s.actors.filter(a=>a.active).length,limit:s.populationLimit,shape:JSON.stringify(s.actors.map(a=>[a.key,a.x,a.z,a.yaw])),supplies:s.supplies.map(x=>x.id),geo:s.geometries};}
    return [sample(11),sample(22),sample(33),sample(11),sample(44),sample(55),sample(11)];
  });
  assert.equal(layouts[0].shape,layouts[3].shape);assert.equal(layouts[0].shape,layouts[6].shape);assert.notEqual(layouts[0].shape,layouts[1].shape);
  assert.ok(layouts.every(x=>x.active===x.limit && x.geo===layouts[0].geo));
  passed("Repeatability, alternate seeds, stable ten-slot resource pool",{runs:layouts.length,population:layouts[0].limit,geometries:layouts[0].geo});
  const advanced=await p.evaluate(()=>{
    const I=IslandInspection,states=new Set(),ids=new Set();let min=100,max=0;
    for(let i=0;i<180;i++){const s=I.advance(2);const live=s.actors.filter(a=>a.active);min=Math.min(min,live.length);max=Math.max(max,live.length);for(const a of live){states.add(a.state);ids.add(a.id);}}
    return {simulation:I.state().time,min,max,identities:ids.size,states:[...states]};
  });
  assert.ok(advanced.simulation>359);assert.ok(advanced.min>=6 && advanced.max<=10);assert.ok(advanced.states.includes("flee") && advanced.states.includes("chase") && advanced.states.includes("graze"),JSON.stringify(advanced));
  passed("Six simulated minutes, bounded wildlife and predator–herbivore behavior",advanced);
}
async function fallback(){
  const p=await setup({hash:"#inspect",init:()=>{
    Object.defineProperty(window,"localStorage",{get(){throw new DOMException("Storage disabled","SecurityError");}});
    window.AudioContext=class{constructor(){throw new DOMException("Audio disabled","NotAllowedError");}};window.webkitAudioContext=window.AudioContext;
  }});
  await begin(p);await shot(p);await phase(p,"question");await enter(p,"v");await phase(p,"result");await click(p,"continue");await click(p,"pause");
  assert.equal((await state(p)).best,100);assert.equal(await p.locator("#storage-note").isVisible(),true);
  await click(p,"restart");assert.equal((await state(p)).best,100);passed("Audio and storage denied, local play and session best retained");
  const ctx=await open(browser,temp,{init:()=>{
    const fn=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(kind,...args){return /webgl/.test(kind)?null:fn.call(this,kind,...args);};
  }});pages.push(ctx);ctx.expectedError=true;await phase(ctx.page,"error");assert.match(await ctx.page.locator("#error-message").textContent(),/WebGL 2/);
  const nav=ctx.page.waitForEvent("load");await click(ctx.page,"retry");await nav;await phase(ctx.page,"error");
  passed("Renderer unavailable, visible explanation and working Retry navigation",{expectedBrowserErrors:ctx.errors.length});
}
async function obstacles(){
  const p=await setup({hash:"#inspect"});await begin(p);await grounded(p,81);
  assert.ok(await p.evaluate(()=>IslandInspection.place(-8.15,35,0,0)));await center(p);
  await p.mouse.down();await wait(p,1750);const a=await state(p);await wait(p,520);await p.mouse.up();const b=await state(p);
  assert.ok(a.player.z<34 && a.player.z>31.1);assert.ok(Math.abs(a.player.z-b.player.z)<.06);passed("Held walk stops at the concrete gate post",{fromZ:35,stoppedZ:b.player.z});
  const blocked=await p.evaluate(()=>{
    const I=IslandInspection,actors=I.state().actors.filter(a=>a.active);
    for(const a of actors){
      const sy=a.y+I.specs[a.key].height;
      for(let x=-55;x<-26;x+=.9) for(let z=-17;z<9;z+=.95){
        if(!I.walkable(x,z,.4)) continue;
        const dx=a.x-x,dz=a.z-z,d=Math.hypot(dx,dz);if(d<8||d>24) continue;
        let crosses=false;
        for(let t=.17;t<.88;t+=.08){const u=x+dx*t+41,v=z+dz*t+5;const lx=u*Math.cos(.55)-v*Math.sin(.55),lz=u*Math.sin(.55)+v*Math.cos(.55);if(Math.abs(lx)<6.5 && Math.abs(lz)<2.45) crosses=true;}
        if(!crosses || I.sight([x,I.ground(x,z)+1.35,z],[a.x,sy,a.z])) continue;
        I.place(x,z,Math.atan2(-dx,-dz),Math.atan2(sy-I.ground(x,z)-1.35,d));
        if(!I.aim()) return {key:a.key,distance:d,from:[x,z],to:[a.x,a.z]};
      }
    }
  });
  assert.ok(blocked,"Find a sightline through the solid lodge to an in-range animal");await shot(p);await wait(p,200);assert.equal((await state(p)).phase,"explore");passed("Right-click on a dinosaur occluded by the lodge cannot start a question",blocked);
}
async function performanceTest(){
  const p=await setup({hash:"#inspect"});await begin(p);await grounded(p,81734);
  for(const quality of ["standard","low"]){
    await click(p,"pause");await p.locator("#quality").selectOption(quality);await click(p,"resume");await center(p);
    await p.evaluate(()=>IslandInspection.place(-9,-31,-.29,.12));await wait(p,900);
    const sample=await p.evaluate(async()=>{
      const tech=IslandInspection.renderer(),times=[];
      let prev=await new Promise(requestAnimationFrame);
      while(times.length<181){const now=await new Promise(requestAnimationFrame);times.push(now-prev);prev=now;}
      const sorted=times.slice().sort((a,b)=>a-b),sum=times.reduce((a,b)=>a+b,0),s=IslandInspection.state();
      return {...tech,quality:s.quality,phase:s.phase,frames:times.length,fps:+(1000*times.length/sum).toFixed(1),medianMs:+sorted[90].toFixed(1),p95Ms:+sorted[171].toFixed(1),calls:s.drawCalls,triangles:s.triangles,activeAnimals:s.actors.filter(x=>x.active).length};
    });
    assert.equal(sample.phase,"explore");passed("Busy Fern Valley frame timing, "+quality,sample);
  }
}
async function coveredPortrait(){
  // Force visual cover in the fixture. Walking, targeting and input still use the delivered game.
  const p=await setup({hash:"#inspect",init:()=>{
    const observed=window.portraitTest={draws:0,phases:[],meshCount:0};
    window.DinoIsland=new Proxy({}, {set(game,key,value){
      if(key==="makePark"){
        game[key]=(...args)=>{const park=value(...args);park.portraitClear=()=>false;return park;};
      }else if(key==="start"){
        game[key]=(T,renderer,scene,camera,size)=>{
          const draw=renderer.render.bind(renderer);
          renderer.render=(stage,eye)=>{
            if(eye.layers.mask===2){
              if(observed.draws===0){
                stage.traverse(object=>{if(object.isMesh && eye.layers.test(object.layers)) observed.meshCount++;});
              }
              observed.draws++;
              const phase=document.body.dataset.phase;
              if(!observed.phases.includes(phase)) observed.phases.push(phase);
            }
            return draw(stage,eye);
          };
          return value(T,renderer,scene,camera,size);
        };
      }else game[key]=value;
      return true;
    }});
  }});
  await begin(p);await grounded(p,81734);
  const from=(await state(p)).player;
  assert.equal(await p.evaluate(()=>portraitTest.draws),0);
  await shot(p);await phase(p,"question");await p.waitForFunction(()=>portraitTest.draws>0);
  assert.equal(await p.locator("#answer").inputValue(),"");assert.equal(await p.evaluate(()=>document.activeElement.id),"answer");
  await p.keyboard.press("v");assert.equal(await p.locator("body").getAttribute("data-phase"),"question");
  await click(p,"ok");await phase(p,"result");await wait(p,150);
  await click(p,"continue");await phase(p,"explore");
  const after=await state(p),portrait=await p.evaluate(()=>portraitTest);
  const draws=portrait.draws;await wait(p,160);
  assert.equal(await p.evaluate(()=>portraitTest.draws),draws);
  assert.equal(portrait.meshCount,1);assert.deepEqual(portrait.phases,["question","result"]);
  assert.deepEqual(after.player,from);assert.equal(after.score,100);
  passed("Only the selected animal renders over unavoidable cover after a hit, and normal depth resumes on the trail",portrait);
}
async function portraits(){
  const p=await setup({hash:"#inspect"});await begin(p);await grounded(p,81734);
  const prepared=await p.evaluate(()=>{
    const I=IslandInspection,a=I.state().actors.find(a=>a.key==="parasaurolophus");
    const s=I.specs[a.key];
    for(const d of [13,11,15,9,17,8]){
      for(const bias of [0,.12,-.12,.24,-.24]){
        const t=a.yaw+Math.PI+bias,x=a.x+Math.sin(t)*d,z=a.z+Math.cos(t)*d;
        const y=I.ground(x,z)+1.35,aimHeight=a.y+s.height;
        if(!I.walkable(x,z,.5)||!I.sight([x,y,z],[a.x,aimHeight,a.z])) continue;
        const yaw=Math.atan2(x-a.x,z-a.z),pitch=Math.atan2(aimHeight-y,d);
        if(I.place(x,z,yaw,pitch) && I.aim()?.id===a.id) return {key:a.key,from:I.state().player,sideBefore:Math.abs(Math.sin(t-a.yaw))};
      }
    }
  });assert.ok(prepared,"Clear rear approach to the delta herd");await shot(p);await phase(p,"question");
  const picture=await p.evaluate(()=>{
    const s=IslandInspection.state(),a=s.actors.find(a=>a.id===s.encounter.actor);
    return {key:a.key,sideAfter:Math.abs(Math.sin(Math.atan2(s.view.x-a.x,s.view.z-a.z)-a.yaw)),player:s.player,view:s.view};
  });
  assert.equal(picture.key,prepared.key);assert.ok(picture.sideAfter>.63,JSON.stringify({prepared,picture}));
  assert.equal(picture.player.x,prepared.from.x);assert.equal(picture.player.z,prepared.from.z);
  assert.equal(await p.inputValue("#answer"),"");await capture(p,"delta-rear-approach-question");
  await enter(p,"p");await click(p,"continue");
  const restored=(await state(p)).player;assert.deepEqual(restored,prepared.from);
  passed("Rear-on right-click frames a readable crest and returns Dad to his heading and position",{prepared,picture});
  await coveredPortrait();
}
async function paceTest(){
  const p=await setup({hash:"#inspect"});await begin(p);await grounded(p,81734);
  // Choose a clear fifty-metre traverse, leaving a few metres beyond either end.
  const lane=await p.evaluate(()=>{
    const I=IslandInspection,b=DinoIsland.parkMap.bounds,animals=I.state().actors.filter(a=>a.active);
    let best=null;
    for(let x=Math.ceil(b.minX)+4;x<b.maxX-3;x+=6){
      for(let z=Math.ceil(b.minZ)+4;z<b.maxZ-3;z+=6){
        for(const yaw of [0,Math.PI/2,Math.PI/4,-Math.PI/4]){
          let margin=999,clear=true;
          for(let d=0;d<=54;d+=.65){
            const px=x-Math.sin(yaw)*d,pz=z-Math.cos(yaw)*d;
            if(!I.walkable(px,pz,.7)){clear=false;break;}
            if(Math.floor(d)%6===0) for(const a of animals)
              margin=Math.min(margin,Math.hypot(px-a.x,pz-a.z));
          }
          if(clear && (!best || margin>best.margin)) best={x,z,yaw,margin};
        }
      }
    }
    return best;
  });
  assert.ok(lane,"Reachable clear 50 m traverse");
  const timed=[];
  async function choose(pace){
    await click(p,"pause");await p.locator("#pace").selectOption(pace);await click(p,"resume");await center(p);
    assert.equal((await state(p)).pace,pace);
  }
  for(const [pace,speed,shift] of [["stroll",3.85,null],["expedition",6.5,null],["expedition",6.5*1.55,"ShiftRight"]]){
    await choose(pace);await grounded(p,81734);
    assert.ok(await p.evaluate(l=>IslandInspection.place(l.x,l.z,l.yaw,0),lane));await center(p);
    if(shift) await p.keyboard.down(shift);
    const start=await state(p),startWall=Date.now();await p.mouse.down();
    await p.waitForFunction(l=>{const s=IslandInspection.state();return Math.hypot(s.player.x-l.x,s.player.z-l.z)>=50;},lane,{polling:"raf",timeout:48000});
    await p.mouse.up();const end=await state(p),wall=(Date.now()-startWall)/1000;
    if(shift) await p.keyboard.up(shift);
    const seconds=end.time-start.time,metres=Math.hypot(end.player.x-start.player.x,end.player.z-start.player.z);
    assert.equal(end.phase,"explore");assert.ok(Math.abs(seconds-50/speed)<50/speed*.10);
    timed.push({pace,shift,metres:+metres.toFixed(2),simulationSeconds:+seconds.toFixed(2),wallSeconds:wall});
  }
  passed("Same unobstructed 50 m on Stroll, Expedition and held Shift", {lane,timed});
  await grounded(p);
  await p.keyboard.down("ShiftLeft");const idle=(await state(p)).player;await wait(p,230);
  assert.deepEqual((await state(p)).player,idle);await p.mouse.down();await wait(p,170);
  assert.equal((await state(p)).running,true);await p.keyboard.up("ShiftLeft");await wait(p,110);
  assert.equal((await state(p)).walking,true);assert.equal((await state(p)).running,false);
  await p.keyboard.down("ShiftRight");await p.mouse.move(820,384);await wait(p,220);await center(p);
  const turning=await state(p);assert.equal(turning.running,true);assert.ok(Math.abs(turning.player.yaw-idle.yaw)>.01);
  await p.keyboard.press("Escape");await phase(p,"paused");assert.equal((await state(p)).running,false);
  await p.mouse.up();await click(p,"resume");await center(p);assert.equal((await state(p)).walking,false);
  await p.keyboard.up("ShiftRight");await grounded(p);
  assert.ok(await p.evaluate(()=>IslandInspection.place(-8.15,35,0,0)));await center(p);
  await p.keyboard.down("ShiftLeft");await p.mouse.down();await wait(p,850);
  const wall=await state(p);await wait(p,340);const stopped=await state(p);
  assert.ok(wall.player.z<34 && wall.player.z>31.1);
  assert.ok(Math.abs(wall.player.z-stopped.player.z)<.06);
  await p.mouse.up();assert.equal((await state(p)).running,false);await p.keyboard.up("ShiftLeft");
  await grounded(p);await center(p);await p.keyboard.down("ShiftRight");await p.mouse.down();await shot(p);await phase(p,"question");
  assert.equal((await state(p)).running,false);assert.equal((await state(p)).walking,false);
  await p.mouse.up();await p.keyboard.up("ShiftRight");assert.equal(await p.inputValue("#answer"),"");
  passed("Both Shift keys, steering while running, release to walk, stop at a wall, and input cleared on pause and on a right-click encounter",
    {gateStopZ:stopped.player.z,turnRadians:turning.player.yaw-idle.yaw});
}
async function movie(){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"alpha-dino-film-"));
  try{
    const size={width:1280,height:720},p=await setup({viewport:size,recordVideo:{dir,size}});
    const video=p.video();await wait(p,620);await click(p,"start");await phase(p,"arrival");await phase(p,"explore",40000);await center(p);
    await p.mouse.down();await wait(p,970);await p.mouse.up();await wait(p,240);await shot(p);await phase(p,"question");await wait(p,680);
    await p.keyboard.press("Space");await wait(p,620);await p.keyboard.press("v");await wait(p,310);await p.keyboard.press("Enter");await phase(p,"result");
    await wait(p,1000);await click(p,"continue");await wait(p,500);
    await p.context().close();
    const recorded=await video.path();
    require("node:child_process").execFileSync("ffmpeg",["-hide_banner","-loglevel","error","-y","-i",recorded,"-an","-c:v","libx264","-preset","fast","-crf","25","-pix_fmt","yuv420p","-movflags","+faststart",path.join(proof,"expedition.mp4")],{windowsHide:true});
    passed("Recorded actual helicopter, walking, first question and charm",{file:"expedition.mp4",viewport:size,audio:"silent browser capture"});
  }finally{if(path.dirname(dir)===os.tmpdir() && path.basename(dir).startsWith("alpha-dino-film-")) fs.rmSync(dir,{recursive:true,force:true});}
}
async function blank(){
  const directory=path.join(proof,"stage-1");
  fs.mkdirSync(directory,{recursive:true});
  for(const method of ["Enter","OK"]){
    const p=await setup({hash:"#inspect"},method==="Enter"?root:temp);
    await begin(p);await grounded(p,42);
    const id="0,0/0:0";
    await p.evaluate(id=>IslandInspection.face(id),id);await shot(p);await phase(p,"question");
    const species=await p.evaluate(()=>IslandInspection.specs[IslandInspection.state().encounter.key]);
    const box=p.locator("#answer");
    assert.equal(await box.inputValue(),"");
    assert.equal(await p.evaluate(()=>document.activeElement.id),"answer");
    assert.equal(await p.locator("#answer-label").innerText(),"Type one letter on your keyboard.");
    assert.equal(await p.locator("#hint-line").isVisible(),false);
    assert.ok(!(await p.locator("#encounter").innerText()).includes(species.name));
    await p.screenshot({path:path.join(directory,"blank-"+method+".jpg"),quality:84});
    await p.keyboard.press(species.letter);await phase(p,"question");
    assert.equal(await box.inputValue(),species.letter);
    if(method==="Enter")await p.keyboard.press("Enter");else await click(p,"ok");
    await phase(p,"result");
    assert.equal(await p.locator("#result-name").textContent(),species.name);
    await p.keyboard.press("Enter");await phase(p,"explore");
    passed("Seeded blank prompt and "+method,{seed:42,name:species.name,letter:species.letter});
    await p.context().close();
  }
}
async function chrome(){await blank();}
const actions={look,journey,freeze,controls,population,fallback,obstacles,blank,chrome,portraits,pace:paceTest,performance:performanceTest,movie};
async function main(){
  temp=fs.mkdtempSync(path.join(os.tmpdir(),"alpha-dino-island-"));
  for(const name of files){const dest=path.join(temp,name);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,name),dest);}
  if(mode==="chrome") process.env.ISLAND_BROWSER="chrome";
  browser=await launch();
  await actions[mode]();
  for(const ctx of pages){assert.deepEqual(ctx.remote,[]);if(!ctx.expectedError) assert.deepEqual(ctx.errors,[]);}
  passed("Offline runtime isolation",{contexts:pages.length,remoteRequests:pages.flatMap(x=>x.remote),errors:pages.filter(x=>!x.expectedError).flatMap(x=>x.errors),filesCopied:files.length});
}
main().catch(async error=>{
  report.failure=String(error.stack||error);process.exitCode=1;console.error(report.failure);
  const ctx=pages.at(-1);
  if(ctx){console.error(JSON.stringify({errors:ctx.errors,remote:ctx.remote,phase:await ctx.page.locator("body").getAttribute("data-phase").catch(()=>null)}));}
}).finally(async()=>{
  if(browser) await browser.close();
  const targetProof=["blank","chrome"].includes(mode)?path.join(proof,"stage-1"):proof;
  fs.mkdirSync(targetProof,{recursive:true});fs.writeFileSync(path.join(targetProof,mode+".json"),JSON.stringify(report,null,2)+"\n");
  if(temp && path.dirname(temp)===os.tmpdir() && path.basename(temp).startsWith("alpha-dino-island-")) fs.rmSync(temp,{recursive:true,force:true});
});
