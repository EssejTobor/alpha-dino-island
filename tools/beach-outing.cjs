"use strict";
const assert=require("node:assert/strict"), fs=require("node:fs"),path=require("node:path");
const {launch,open,root}=require("./browser.cjs");
const out=path.join(root,"proof","stage-1");fs.mkdirSync(out,{recursive:true});
const first="0,0/0:0",fallen="0,0/1:0";
const state=p=>p.evaluate(()=>IslandInspection.state());
const waitPhase=(p,v)=>p.waitForFunction(n=>document.body.dataset.phase===n,v);
const click=(p,id)=>p.locator("#"+id).click();
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const wrap=v=>Math.atan2(Math.sin(v),Math.cos(v));
async function steer(p,yaw,pitch,s){
  const dx=wrap(yaw-s.player.yaw),dy=pitch-s.player.pitch;
  function stick(error,rate){return Math.abs(error)<.004?0:-Math.sign(error)*(.105+.895*Math.pow(clamp(Math.abs(error)*5/rate,0,1),.8));}
  await p.mouse.move(683+652*stick(dx,1.73),384+360*stick(dy,.94));
}
async function aim(p,id){
  for(let i=0;i<110;i++){
    const s=await state(p),a=s.actors.find(a=>a.active && a.id===id);
    assert.ok(a,"Visible resident "+id);
    const dx=a.x-s.player.x,dz=a.z-s.player.z;
    const targetY=await p.evaluate(key=>IslandInspection.specs[key].height,a.key);
    const pitch=Math.atan2(a.y+(a.state==="down"?.60:1)*targetY-s.view.y,Math.hypot(dx,dz));
    if(await p.evaluate(id=>IslandInspection.aim()?.id===id,id)){await p.mouse.click(683,384,{button:"right"});await waitPhase(p,"question");return;}
    await steer(p,Math.atan2(-dx,-dz),pitch,s);await delay(45);
  }
  const s=await state(p);throw Error("Could not aim "+JSON.stringify({id,seed:s.seed,player:s.player,steering:s.steering,a:s.actors.find(a=>a.id===id),hit:await p.evaluate(()=>IslandInspection.aim()),view:s.view}));
}
const trace=[];
async function walk(p,x,z,run){
  const start=Date.now();
  if(run) await p.keyboard.down("Shift");
  await p.mouse.down();
  try{
    while(Date.now()-start<28000){
      const s=await state(p);assert.equal(s.phase,"explore");
      const dx=x-s.player.x,dz=z-s.player.z;trace.push({x:s.player.x,z:s.player.z,chunks:s.chunks.map(c=>c.key),active:s.actors.filter(a=>a.active).length,running:s.running});
      if(Math.hypot(dx,dz)<1.5) return;
      await steer(p,Math.atan2(-dx,-dz),-.065,s);await delay(45);
    }
    throw Error("Walking stalled near "+JSON.stringify(trace.at(-1)));
  }finally{await p.mouse.up();if(run)await p.keyboard.up("Shift");await p.mouse.move(683,384);}
}
async function main(){
  const b=await launch();let ctx,video;
  try{
    ctx=await open(b,root,{hash:"#inspect",recordVideo:{dir:out,size:{width:960,height:540}},
      init:()=>{const native=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=v=>{if(v instanceof Uint32Array && v.length===1){v[0]=42;return v;}return native(v);};}
    });
    const p=ctx.page;video=p.video();
    await waitPhase(p,"title");await click(p,"start");await waitPhase(p,"arrival");await delay(1200);await click(p,"skip");await waitPhase(p,"explore");
    async function solve(id){
      await aim(p,id);
      const letter=await p.evaluate(()=>IslandInspection.specs[IslandInspection.state().encounter.key].letter);
      await p.keyboard.press(letter);await delay(300);await p.keyboard.press("Enter");await waitPhase(p,"result");await delay(420);await p.keyboard.press("Enter");await waitPhase(p,"explore");
    }
    await solve(first);await walk(p,.5,38,false);await solve(fallen);
    await p.evaluate(()=>{window.routeFrames=[];let last=performance.now(),cell="";function frame(t){const s=IslandInspection.state(),now=s.chunks[0]?.key;if(s.phase==="explore")routeFrames.push({ms:t-last,seam:cell!==now,draws:s.drawCalls,triangles:s.triangles,geometries:s.geometries,textures:s.textures});cell=now;last=t;requestAnimationFrame(frame);}requestAnimationFrame(frame);});
    for(const z of [22,5,-8,-23,-36,-53,-63]) await walk(p,0,z,true);
    assert.ok(!(await state(p)).chunks.some(c=>c.key==="0,0"));
    await p.screenshot({path:path.join(out,"river-trail.jpg"),quality:85});
    for(const z of [-35,-19,-5,12]) await walk(p,0,z,true);
    const returned=await p.evaluate(id=>IslandInspection.world().wildlife.residents.find(a=>a.id===id),fallen);
    assert.equal(returned.status,"healed");
    await click(p,"field-home");const home=await state(p);assert.equal(home.player.z,48);
    const intervals=await p.evaluate(()=>routeFrames);
    const sorted=intervals.map(f=>f.ms).sort((a,b)=>a-b);
    assert.deepEqual(ctx.remote,[]);assert.deepEqual(ctx.errors,[]);
    fs.writeFileSync(path.join(out,"family-outing.json"),JSON.stringify({seed:42,controls:"New World, Skip arrival, mouse steering and walking, Shift run, right-click, letter, Enter, Return Home. Inspection read telemetry only; the seed source was fixed.",returned,
      frames:sorted.length,averageFps:1000*sorted.length/sorted.reduce((a,b)=>a+b),p95:sorted[Math.floor(sorted.length*.95)],worst:sorted.at(-1),seams:intervals.filter(f=>f.seam),trace,activeHigh:Math.max(...trace.map(v=>v.active)),home:home.player},null,2));
    console.log("PASS filmed family outing");
  }finally{
    if(ctx) await ctx.context.close();
    if(video){const raw=await video.path();fs.renameSync(raw,path.join(out,"family-outing.webm"));}
    await b.close();
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});