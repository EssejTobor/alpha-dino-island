"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),os=require("node:os");
const {launch,open,root}=require("./browser.cjs");
const manifest=require("./playable-files.cjs"),out=path.join(root,"proof","stage-1");
const state=p=>p.evaluate(()=>IslandInspection.state());
const click=(p,id)=>p.locator("#"+id).click();
const phase=(p,name)=>p.waitForFunction(n=>document.body.dataset.phase===n,name,{timeout:12000});
const stationary=(a,b)=>assert.ok(Math.hypot(a.player.x-b.player.x,a.player.z-b.player.z)<.0001);
async function measurePace(p){
  const a=await state(p);await p.waitForTimeout(200);const b=await state(p);
  return Math.hypot(b.player.x-a.player.x,b.player.z-a.player.z)/(b.time-a.time);
}
// Native Edge tabs bypass Playwright's per-page focus emulation.
async function nativeBlur(dir) {
  const {spawn}=require("node:child_process"),{pathToFileURL}=require("node:url");
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),"Island UI native "));
  const exe=path.join(process.env["ProgramFiles(x86)"],"Microsoft/Edge/Application/msedge.exe");
  const edge=spawn(exe,["--headless=new","--remote-debugging-port=0","--user-data-dir="+profile,"--no-first-run","about:blank"],{windowsHide:true,stdio:"ignore"});
  let socket;
  async function until(test,label){
    const deadline=Date.now()+18000;
    while(Date.now()<deadline){const result=await test();if(result)return result;await new Promise(r=>setTimeout(r,100));}
    throw Error("Native Edge timed out at "+label);
  }
  try{
    const port=path.join(profile,"DevToolsActivePort");
    const address=await until(()=>fs.existsSync(port) && fs.readFileSync(port,"utf8").trim().split(/\r?\n/).length===2 && fs.readFileSync(port,"utf8").trim().split(/\r?\n/),"DevTools");
    socket=new WebSocket("ws://127.0.0.1:"+address[0]+address[1]);
    await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
    let seq=0;const pending=new Map();
    socket.onmessage=e=>{const m=JSON.parse(e.data),job=pending.get(m.id);if(job){pending.delete(m.id);if(m.error)job.reject(Error(m.error.message));else job.resolve(m.result);}};
    function send(method,params={},sessionId){
      const id=++seq;return new Promise((resolve,reject)=>{pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params,sessionId}));});
    }
    const target=(await send("Target.getTargets")).targetInfos.find(t=>t.type==="page");
    const sess=(await send("Target.attachToTarget",{targetId:target.targetId,flatten:true})).sessionId;
    const cmd=(method,params)=>send(method,params,sess);
    const read=async expression=>(await cmd("Runtime.evaluate",{expression,returnByValue:true})).result.value;
    await cmd("Page.navigate",{url:pathToFileURL(path.join(dir,"index.html")).href+"#inspect"});
    await until(()=>read('document.body?.dataset.phase==="title"'),"game");
    await read("IslandInspection.restart(42)");
    const [x,y]=await read("[innerWidth/2,innerHeight/2]");
    await cmd("Input.dispatchMouseEvent",{type:"mouseMoved",x,y});
    await cmd("Input.dispatchMouseEvent",{type:"mousePressed",x,y,button:"left",buttons:1,clickCount:1});
    await cmd("Input.dispatchKeyEvent",{type:"rawKeyDown",code:"ShiftLeft",key:"Shift",windowsVirtualKeyCode:16,modifiers:8});
    await until(()=>read("IslandInspection.state().running"),"sprint");
    const other=await send("Target.createTarget",{url:"about:blank",background:false});
    await send("Target.activateTarget",{targetId:other.targetId});
    await until(()=>read('document.hidden && document.body.dataset.phase==="paused"'),"native hidden pause");
    const held=await read('(()=>{const s=IslandInspection.state();return [s.walking,s.running]})()');
    assert.deepEqual(held,[false,false]);
    await send("Target.activateTarget",{targetId:target.targetId});
    await until(()=>read('!document.hidden && document.body.dataset.phase==="paused"'),"return");
    return {nativeTabHidden:true,phaseAfterReturning:"paused",heldWalk:false,heldSprint:false};
  }finally{socket?.close();edge.kill();}
}
async function main(){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"Island UI "));
  for(const file of manifest){
    const dest=path.join(dir,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,file),dest);
  }
  const b=await launch(),checks=[];
  try{
    for(const [width,height] of [[1366,768],[1024,640]]){
      const ctx=await open(b,dir,{hash:"#inspect",viewport:{width,height}}),p=ctx.page;
      const center=()=>p.mouse.move(width/2,height/2);
      await phase(p,"title");await click(p,"start");await phase(p,"arrival");await click(p,"skip");await phase(p,"explore");
      const first=await state(p);
      await click(p,"map-button");await phase(p,"paused");
      assert.ok(await p.locator("#park-map").isVisible());
      await click(p,"open-notebook");assert.ok(await p.locator("#notebook-pages").isVisible());
      assert.ok((await p.locator("#discovery-count").innerText()).includes("30"));
      await click(p,"track-sighting");assert.ok(await p.locator("#notebook-pages").isVisible());assert.equal(await p.locator("#track-sighting").getAttribute("aria-pressed"),"true");
      await click(p,"export-world");
      const layout=await p.evaluate(()=>{
        const ids=["menu","resume","restart","replay","export-world","open-menu","choose-folder","world-status"];
        return Object.fromEntries(ids.filter(id=>!document.getElementById(id).hidden).map(id=>{
          const el=document.getElementById(id),r=el.getBoundingClientRect();
          return [id,{left:r.left,top:r.top,right:r.right,bottom:r.bottom,font:getComputedStyle(el).fontSize,text:el.textContent}];
        }));
      });
      for(const [id,r] of Object.entries(layout)){
        assert.ok(r.left>=0 && r.right<=width+.5 && r.bottom<=height+.5 && r.top>=0,"control outside viewport "+id);
        assert.ok(parseFloat(r.font)>=12,"readability "+id);
      }
      await p.screenshot({path:path.join(out,"ui-menu-"+width+".jpg"),quality:84});
      const pace={};
      for(const [mode,speed] of [["stroll",3.85],["expedition",6.5]]){
        await p.locator("#pace").selectOption(mode);
        await click(p,"home");await phase(p,"explore");await center();await p.mouse.down();
        const walk=await measurePace(p);await p.keyboard.down("Shift");const run=await measurePace(p);
        await p.keyboard.up("Shift");const back=await measurePace(p);await p.mouse.up();
        let a=await state(p);await p.waitForTimeout(150);stationary(a,await state(p));
        for(const [observed,expected] of [[walk,speed],[run,speed*1.55],[back,speed]])
          assert.ok(Math.abs(observed-expected)<.06,JSON.stringify({mode,observed,expected}));
        pace[mode]={walk,run,walkAfterShift:back};await click(p,"map-button");
      }
      await click(p,"home");await center();await p.mouse.down();await p.keyboard.down("Shift");
      await p.waitForFunction(()=>IslandInspection.state().running);
      await p.keyboard.press("Escape");await phase(p,"paused");
      const paused=await state(p);assert.ok(!paused.walking && !paused.running);
      await p.keyboard.press("Escape");await phase(p,"explore");await p.waitForTimeout(220);
      stationary(paused,await state(p));await p.mouse.up();await p.keyboard.up("Shift");
      await center();await p.mouse.down();await p.keyboard.down("Shift");await p.waitForFunction(()=>IslandInspection.state().running);
      await p.evaluate(()=>window.dispatchEvent(new Event("blur")));await phase(p,"paused");const interrupted=await state(p);
      assert.ok(!interrupted.walking && !interrupted.running);
      await p.mouse.up();await p.keyboard.up("Shift");await click(p,"resume");await p.waitForTimeout(120);
      stationary(interrupted,await state(p));
      // Place only the encounter camera so the randomized first animal is reproducible at both viewports.
      await p.evaluate(()=>IslandInspection.face("0,0/0:0"));await center();await p.mouse.down();await p.keyboard.down("Shift");
      await p.mouse.click(width/2,height/2,{button:"right"});await phase(p,"question");
      assert.equal(await p.evaluate(()=>document.activeElement.id),"answer");assert.equal(await p.locator("#answer").inputValue(),"");
      const q=await state(p);assert.ok(!q.walking && !q.running);
      const letter=await p.evaluate(()=>IslandInspection.specs[IslandInspection.state().encounter.key].letter);
      await p.keyboard.press(letter);await p.keyboard.press("Enter");await phase(p,"result");await p.keyboard.press("Enter");
      await phase(p,"explore");const end=await state(p);await p.waitForTimeout(180);stationary(end,await state(p));
      await p.mouse.up();await p.keyboard.up("Shift");
      await click(p,"pause");await click(p,"restart");await phase(p,"explore");
      const second=await state(p);assert.notEqual(first.worldId,second.worldId);assert.equal(second.score,0);
      await click(p,"pause");await click(p,"replay");await phase(p,"title");
      assert.equal(await p.locator("#world-list option").count(),2);
      await p.locator("#world-list").selectOption(first.worldId);await click(p,"continue-world");await phase(p,"explore");
      let restored=await state(p);assert.equal(restored.worldId,first.worldId);assert.equal(restored.score,end.score);
      await click(p,"pause");await click(p,"replay");await phase(p,"title");await p.reload();await phase(p,"title");
      await p.locator("#world-list").selectOption(second.worldId);await click(p,"continue-world");await phase(p,"explore");
      restored=await state(p);assert.equal(restored.worldId,second.worldId);assert.equal(restored.score,0);
      assert.deepEqual(ctx.remote,[]);assert.deepEqual(ctx.errors,[]);
      checks.push({width,height,pace,worlds:[first.worldId,second.worldId],oldWorldScore:end.score,blurEventCleared:true,
        pauseAndEncounterClearedWalking:true,notebookAndMap:true,menu:layout,remote:ctx.remote,errors:ctx.errors});
      await ctx.context.close();
    }
    fs.writeFileSync(path.join(out,"ui-check.json"),JSON.stringify({browser:b.version(),nativeBlur:await nativeBlur(dir),checks},null,2)+"\n");console.log(JSON.stringify(checks));
  }finally{await b.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
