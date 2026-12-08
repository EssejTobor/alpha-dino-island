"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const os=require("node:os");
const path=require("node:path");
const {launch,open,root}=require("./browser.cjs");
const manifest=require("./playable-files.cjs");
const out=path.join(root,"proof","stage-4","ground-regression");
fs.mkdirSync(out,{recursive:true});
const channel=process.env.ISLAND_BROWSER || "msedge";
const dir=fs.mkdtempSync(path.join(os.tmpdir(),"Dino Island portable "));
for(const file of manifest){
  const dest=path.join(dir,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,file),dest);
}
const state=p=>p.evaluate(()=>IslandInspection.state());
const world=p=>p.evaluate(()=>IslandInspection.world());
const phase=(p,value)=>p.waitForFunction(v=>document.body.dataset.phase===v,value,{timeout:18000});
const click=(p,id)=>p.locator("#"+id).click({timeout:10000});
const right=p=>p.mouse.click(683,384,{button:"right"});
const restart=(p,seed)=>p.evaluate(s=>IslandInspection.restart(s),seed);
const face=(p,id)=>p.evaluate(id=>IslandInspection.face(id),id);
const checks=[];
const logs=[];
function pass(label,values){checks.push({label,values});console.log("PASS",label);}
async function shot(p,name){await p.screenshot({path:path.join(out,name+".jpg"),quality:84});}
async function ask(p,id){
  await face(p,id);await right(p);await phase(p,"question");
  assert.equal(await p.locator("#answer").inputValue(),"");assert.equal(await p.evaluate(()=>document.activeElement.id),"answer");
  const s=await state(p);
  assert.equal(s.encounter.actor,id);
  return p.evaluate(()=>IslandInspection.specs[IslandInspection.state().encounter.key].letter);
}
async function submit(p,l,ok=false){
  await p.keyboard.press(l);await phase(p,"question");assert.equal(await p.locator("#answer").inputValue(),l);
  if(ok) await click(p,"ok");else await p.keyboard.press("Enter");
  await phase(p,"result");
}
async function session(b,directory=dir,video=false){
  const ctx=await open(b,directory,{hash:"#inspect",recordVideo:video?{dir:out,size:{width:960,height:540}}:undefined});
  logs.push(ctx);await ctx.page.waitForFunction(()=>["title","error"].includes(document.body.dataset.phase));
  assert.equal(await ctx.page.locator("body").getAttribute("data-phase"),"title",ctx.errors.join("\n"));
  return ctx;
}
async function importWorld(p,data){
  await p.locator("#world-file").setInputFiles({name:"beach.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(data))});
  await phase(p,"explore");
}
const first="0,0/0:0", fallen="0,0/1:0";
async function main(){
  const b=await launch();
  try{
    const ctx=await session(b),p=ctx.page;await shot(p,"beach-title");
    pass("Cold offline title",{ms:Date.now()-ctx.start,browser:channel,renderer:await p.evaluate(()=>IslandInspection.renderer())});
    const seeds=[];
    for(const seed of [1,42,72048,123456,4294967295]){
      await restart(p,seed);const s=await state(p);
      assert.ok(s.actors.some(a=>a.id===first && a.active));assert.ok(s.actors.some(a=>a.id===fallen && a.state==="down"));
      assert.ok(s.actors.filter(a=>a.active).length<=14);
      seeds.push({seed,first:s.actors.find(a=>a.id===first).key,fallen:s.actors.find(a=>a.id===fallen).key,chunks:s.chunks.length});
    }
    pass("Five seeded sightings",seeds);
    await restart(p,42);await shot(p,"camp");
    let letter=await ask(p,first);await shot(p,"blank-prompt");await p.keyboard.press(letter);
    await phase(p,"question");await shot(p,"typed-prompt");
    await p.keyboard.down("Enter");await phase(p,"result");await p.keyboard.down("Enter");await phase(p,"result");await p.keyboard.up("Enter");
    assert.match(await p.locator("#result-type").innerText(),/stunned/i);await p.keyboard.press("Enter");await phase(p,"explore");
    pass("Blank focus, visible unsubmitted letter, held Enter, fresh Enter, predator stun");
    await restart(p,42);
    letter=await ask(p,first);await submit(p,letter==="A"?"Z":"A",true);
    assert.equal((await state(p)).health,3);
    const pending=await world(p);assert.equal(pending.healthUnits,4);
    await p.keyboard.press("Enter");await phase(p,"explore");assert.equal((await state(p)).health,2);
    pass("Wrong predator, OK, deferred bite and checkpoint");
    letter=await ask(p,fallen);
    for(let i=0;i<2;i++){
      await submit(p,letter==="A"?"Z":"A");await click(p,"retry-rescue");await phase(p,"question");
      assert.equal(await p.locator("#answer").inputValue(),"");
    }
    await submit(p,letter,true);await shot(p,"healed");await p.keyboard.press("Enter");await phase(p,"explore");
    assert.equal((await state(p)).health,2.5);
    const healed=await world(p);assert.equal(healed.wildlife.residents.find(a=>a.id===fallen).status,"healed");
    await shot(p,"half-heart");pass("Two failed rescues, success and half-heart HUD",await p.locator("#hearts").getAttribute("aria-label"));
    await click(p,"pause");const dl=p.waitForEvent("download");await click(p,"export-world");
    const savePath=path.join(out,"stage-1-healed-world.json");await (await dl).saveAs(savePath);
    const exported=JSON.parse(fs.readFileSync(savePath));assert.equal(exported.worldId,healed.worldId);
    const moved=dir+" moved";fs.cpSync(dir,moved,{recursive:true});
    const fresh=await session(b,moved);await fresh.page.locator("#world-file").setInputFiles(savePath);await phase(fresh.page,"explore");
    assert.equal((await state(fresh.page)).health,2.5);assert.equal((await world(fresh.page)).wildlife.residents.find(a=>a.id===fallen).status,"healed");
    await click(fresh.page,"field-home");assert.equal((await state(fresh.page)).player.z,48);
    await fresh.page.reload();await phase(fresh.page,"title");await click(fresh.page,"continue-world");await phase(fresh.page,"explore");
    assert.equal((await state(fresh.page)).worldId,healed.worldId);
    pass("Actual download, moved folder, fresh profile, Return Home and Continue",{seed:healed.seed,resident:fallen});
    await fresh.context.close();
    for(const bad of ["{",JSON.stringify({...healed,formatVersion:healed.formatVersion+1}),JSON.stringify({...healed,healthUnits:100})]){
      await p.evaluate(()=>document.getElementById("world-status").textContent="");
      await p.locator("#world-file").setInputFiles({name:"bad.json",mimeType:"application/json",buffer:Buffer.from(bad)});
      await p.waitForFunction(()=>document.getElementById("world-status").textContent.startsWith("Could not open"));
      assert.equal((await state(p)).worldId,healed.worldId);
    }
    await click(p,"resume");
    await p.evaluate(w=>IslandInspection.restore(w),pending);
    assert.equal((await state(p)).health,2);assert.ok(!(await state(p)).encounter);
    assert.equal((await world(p)).healthUnits,4);pass("Reopened pending retaliation applies exactly once");
    // Restore a fresh predator instead of the previously fleeing individual.
    await restart(p,42);const lethal=await world(p);lethal.healthUnits=1;
    await p.evaluate(w=>IslandInspection.restore(w),lethal);
    letter=await ask(p,first);await submit(p,letter==="A"?"B":"A");await p.keyboard.press("Enter");await phase(p,"over");
    await click(p,"again");assert.equal((await state(p)).worldId,lethal.worldId);
    pass("Truncated/newer/invalid file rejection and same-world half-heart defeat");
    await restart(p,42);letter=await ask(p,fallen);await submit(p,letter);await p.keyboard.press("Enter");
    assert.equal((await state(p)).health,3);pass("Full-health rescue capped at three");
    await restart(p,42);
    await face(p,"relay");await right(p);await phase(p,"relay");
    const relay=async(correct)=>{const target=await p.locator("#cell-letter").innerText();await p.keyboard.press(correct?target:target==="A"?"B":"A");await p.keyboard.press("Enter");};
    for(let i=0;i<4;i++) await relay(true);await relay(false);
    assert.equal((await state(p)).streak,0);
    for(let i=0;i<5;i++) await relay(true);
    assert.equal((await state(p)).hugPending,true);assert.equal((await state(p)).hug,false);
    await p.keyboard.press("Enter");await phase(p,"explore");
    await p.waitForFunction(()=>IslandInspection.state().hug);await p.waitForTimeout(420);await shot(p,"godzilla-visit");
    await p.waitForFunction(()=>!IslandInspection.state().hug,null,{timeout:12000});
    await face(p,"relay");await right(p);await phase(p,"relay");await relay(true);await p.keyboard.press("Enter");await phase(p,"explore");
    assert.equal((await state(p)).hugPending,false);assert.equal((await state(p)).hug,false);
    pass("Four then wrong, five correct and one friendly visit after dismissal, sixth stays quiet");
    const perf=[];
    for(const quality of ["standard","low"]){
      await click(p,"pause");await p.locator("#quality").selectOption(quality);await click(p,"resume");
      const stats=await p.evaluate(()=>new Promise(resolve=>{
        const intervals=[];let last=performance.now();
        function sample(now){intervals.push(now-last);last=now;if(intervals.length<185){requestAnimationFrame(sample);return;}
          const times=intervals.slice(5).sort((a,b)=>a-b),s=IslandInspection.state();
          resolve({meanFps:1000*times.length/times.reduce((a,b)=>a+b),p95:times[Math.floor(.95*times.length)],worst:times.at(-1),triangles:s.triangles,draws:s.drawCalls,geometries:s.geometries,textures:s.textures,chunks:s.chunks.length});}
        requestAnimationFrame(sample);
      }));
      perf.push({quality,...stats});
    }
    pass("180-frame rendering samples",perf);
    for(const ctx of logs){assert.deepEqual(ctx.errors,[]);assert.deepEqual(ctx.remote,[]);}
    pass("Zero remote requests and browser errors",{manifest:manifest.length});
  }finally{
    fs.writeFileSync(path.join(out,"integration-"+channel+".json"),JSON.stringify({checks,browserLogs:logs.map(ctx=>({errors:ctx.errors,remote:ctx.remote}))},null,2));
    await b.close();
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});