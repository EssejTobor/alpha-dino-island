"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const {execFileSync} = require("node:child_process");
const {createHash} = require("node:crypto");
const {root, proof, launch, open} = require("./browser.cjs");
const files = require("./playable-files.cjs");
const baseline = process.argv[2] === "baseline";
const output = path.join(proof,"flow");
const directory = fs.mkdtempSync(path.join(os.tmpdir(),"dino-flow-"));
const checks = [];

function observe() {
  // Read which individual the user sees on the map, and expose the two slot
  // transitions needed to reproduce stale guidance without waiting for a hunt.
  const I = window.DinoIsland;
  const makeWildlife=I.makeWildlife, makeInterface=I.makeInterface, makePark=I.makePark;
  const sample=window.flowSample={mapped:null};
  I.makePark=(...args)=>{
    const park=makePark(...args);
    sample.park=park;
    sample.portraitClear=park.portraitClear;
    return park;
  };
  I.makeWildlife=(...args)=>{
    const wildlife=makeWildlife(...args);
    sample.actors=wildlife.actors;
    sample.choose=wildlife.newSighting;
    return wildlife;
  };
  I.makeInterface=(...args)=>{
    const ui=makeInterface(...args), map=ui.map;
    ui.map=(player,actor,...rest)=>{
      sample.mapped=actor?{id:actor.id,key:actor.key,state:actor.state}:null;
      return map(player,actor,...rest);
    };
    return ui;
  };
}

async function portraitCamera(p) {
  // Find a genuine foliage ray on walkable terrain at a three-quarter angle.
  // At the chosen distance the original framing keeps its firing position.
  const setup=await p.evaluate(()=>{
    const s=flowSample, park=s.park, T=FlightThree;
    for (const seed of [81540,81734,824163]) {
      IslandInspection.restart(seed);
      for (const actor of s.actors.filter(a=>a.active)) {
        const body=actor.position.clone();body.y+=actor.spec.reachHeight*actor.scale;
        const head=actor.model.mesh.skeleton.getBoneByName("skull")?.getWorldPosition(new T.Vector3())||body;
        const ideal=Math.max(3.1,actor.spec.length*.93);
        for (const factor of [.93,1.03,1.15,1.33]) for(let i=0;i<72;i++) {
          const radius=ideal*factor,theta=i*Math.PI/36;
          if(Math.abs(Math.sin(theta-actor.yaw))<.7) continue;
          const x=body.x+Math.sin(theta)*radius,z=body.z+Math.cos(theta)*radius;
          if(!park.walkable(x,z,DinoIsland.settings.playerRadius)) continue;
          const eye=new T.Vector3(x,park.ground(x,z)+DinoIsland.settings.eye,z);
          if(!park.clearSight(eye,body)||!park.clearSight(eye,head))continue;
          if(park.portraitClear(eye,body)&&park.portraitClear(eye,head))continue;
          const pitch=Math.atan2(body.y-eye.y,radius);
          IslandInspection.place(x,z,theta,pitch);
          if(IslandInspection.aim()?.id===actor.id) return {seed,key:actor.key,x,z,yaw:theta,pitch};
        }
      }
    }
    throw Error("Could not find an aimable animal behind foreground geometry");
  });
  const shots=[];
  for(const enhanced of [false,true]) {
    await p.evaluate(({setup,enhanced})=>{
      IslandInspection.restart(setup.seed);
      const s=flowSample;
      s.park.portraitClear=enhanced?s.portraitClear:undefined;
      IslandInspection.place(setup.x,setup.z,setup.yaw,setup.pitch);
    },{setup,enhanced});
    await p.mouse.click(550,320,{button:"right"});
    await p.waitForFunction(()=>document.body.dataset.phase==="question");
    const view=await p.evaluate(()=>{
      const s=flowSample,r=IslandInspection.state();
      const a=s.actors.find(a=>a.id===r.encounter.actor);
      const body=a.position.clone();body.y+=a.spec.reachHeight*a.scale;
      const head=a.model.mesh.skeleton.getBoneByName("skull")?.getWorldPosition(new FlightThree.Vector3())||body;
      const eye=new FlightThree.Vector3(r.view.x,r.view.y,r.view.z);
      return {key:a.key,eye:eye.toArray(),torso:s.portraitClear(eye,body),skull:s.portraitClear(eye,head),
        blank:document.querySelector("#answer").value==="",focus:document.activeElement.id};
    });
    assert.equal(view.key,setup.key);
    await p.screenshot({path:path.join(output,"portrait-"+(enhanced?"after":"before")+".jpg"),quality:86});
    await p.keyboard.press(await p.evaluate(key=>IslandInspection.specs[key].letter,setup.key));
    await p.keyboard.press("Enter");
    await p.locator("#continue").click();
    const restored=await p.evaluate(()=>IslandInspection.state().player);
    assert.ok(Math.abs(Math.atan2(Math.sin(restored.yaw-setup.yaw),Math.cos(restored.yaw-setup.yaw)))<.001);
    assert.ok(Math.abs(restored.pitch-setup.pitch)<.001);
    shots.push(view);
  }
  const result={setup,fallback:shots[0],withFoliage:shots[1]};
  fs.writeFileSync(path.join(output,"portrait.json"),JSON.stringify(result,null,2)+"\n");
  assert.ok(!shots[0].torso||!shots[0].skull,"Fallback must reproduce the obstructed portrait.");
  assert.ok(shots[1].torso&&shots[1].skull&&shots[1].blank&&shots[1].focus==="answer","Both points must be clear after the aimed pulse.");
  console.log("PASS real foliage, restored view and blank focused question",JSON.stringify(result));
}

async function run() {
  fs.mkdirSync(output,{recursive:true});
  for (const name of files) {
    const target=path.join(directory,name);
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.copyFileSync(path.join(root,name),target);
  }
  // Replaying the pre-fix comparison uses the controller that produced it.
  // Ordinary verification uses the browser-ready controller in this checkout.
  const controller=path.join(directory,"game.js");
  if(baseline){
    const originalController=execFileSync("git",["cat-file","blob","c368ea1644d6f745bf5c3d820297181190141b96"],{cwd:root});
    fs.writeFileSync(controller,originalController);
  }
  const controllerSha256=createHash("sha256").update(fs.readFileSync(controller)).digest("hex");
  const index=path.join(directory,"index.html");
  const original=fs.readFileSync(index,"utf8");
  assert.ok(original.includes('<script defer src="boot.js">'));
  fs.writeFileSync(index,original.replace('<script defer src="boot.js">','<script defer src="observe.js"></script><script defer src="boot.js">'));
  fs.writeFileSync(path.join(directory,"observe.js"),"("+observe.toString()+")();");
  const browser=await launch();
  try {
    const ctx=await open(browser,directory,{hash:"#inspect",viewport:{width:1100,height:640}});
    const p=ctx.page;
    if(process.argv[2]==="portrait"){
      await p.waitForFunction(()=>document.body.dataset.phase==="title");
      await portraitCamera(p);
      assert.deepEqual(ctx.remote,[]);assert.deepEqual(ctx.errors,[]);
      await ctx.context.close();
      return;
    }
    const phase=name=>p.waitForFunction(s=>document.body.dataset.phase===s,name,{timeout:18000});
    const now=()=>p.evaluate(()=>IslandInspection.state());
    const focus=()=>p.evaluate(()=>document.activeElement.id);
    const click=id=>p.locator("#"+id).click();
    const press=k=>p.keyboard.press(k);
    const fire=()=>p.mouse.click(550,320,{button:"right"});
    const waitContinue=()=>p.waitForFunction(()=>!document.querySelector("#continue").disabled);
    const record=(name,pass,data)=>{checks.push({name,pass,data});console.log(pass?"PASS":"FAIL",name,JSON.stringify(data));};
    async function restart() {
      await p.evaluate(()=>IslandInspection.restart(81540));
      await p.mouse.move(550,320);
      await phase("explore");
    }
    async function question() {
      await restart();await fire();await phase("question");
      assert.equal(await focus(),"answer");assert.equal(await p.locator("#answer").inputValue(),"");
    }
    await phase("title");
    await click("start");await phase("arrival");await click("skip");await phase("explore");

    for (const method of ["Enter","OK"]) {
      await question();await press("v");
      if (method==="OK") {
        const box=await p.locator("#ok").boundingBox();
        await p.mouse.click(box.x+box.width/2,box.y+box.height/2,{clickCount:2,delay:10});
      } else {
        await p.keyboard.down("Enter");await phase("result");await waitContinue();
        await p.keyboard.down("Enter");await p.keyboard.down("Enter");await p.keyboard.up("Enter");
      }
      await phase("result");await waitContinue();
      const result=await now(), resultFocus=await focus();
      assert.equal(result.charms,1);assert.equal(result.score,100);
      await press("Enter");
      const next=await now();
      record(method+" submission earns once and a fresh Enter returns to the trail",
        next.phase==="explore"&&next.charms===1&&next.score===100&&await focus()==="view",
        {resultFocus,phase:next.phase,score:next.score,charms:next.charms});
    }
    for(const hint of ["Space","Dad hint button"]) {
      await question();await press("v");
      if(hint==="Space") await press("Space");else await click("hint");
      const before=await now(), hintFocus=await focus();
      await press("Enter");const after=await now();
      record(hint+" preserves a typed answer and lets the child submit with Enter",before.encounter.hinted&&before.encounter.answer==="V"&&after.phase==="result",
        {hintFocus,phase:after.phase,score:after.score});
    }
    await question();await press("v");await press("Escape");await phase("paused");
    await press("Enter");await phase("question");
    const resumed=await now();
    record("Keyboard pause and resume restore the answer and its focus",resumed.encounter.answer==="V"&&await focus()==="answer",{answer:resumed.encounter.answer,focus:await focus()});
    await press("Enter");await phase("result");await waitContinue();await press("Escape");await phase("paused");
    await press("Enter");await phase("result");await waitContinue();
    await press("Enter");
    record("Keyboard can leave a result after pause and resume",(await now()).phase==="explore",{phase:(await now()).phase});

    await restart();await p.evaluate(()=>IslandInspection.face("relay"));await fire();await phase("relay");
    await press("x");await click("ok");
    const retry=await now(),retryFocus=await focus();
    await press("a");await p.keyboard.down("Enter");await p.keyboard.down("Enter");await p.keyboard.up("Enter");
    const lit=await now();
    record("Relay retry, subsequent typing and held Enter award exactly one lamp",retry.relay.answer===""&&lit.phase==="relay"&&lit.score===10&&lit.relay.target==="B"&&lit.completed.join("")==="A",{retryFocus,completed:lit.completed,target:lit.relay.target});
    await press("b");await click("pause");await phase("paused");await press("Enter");await phase("relay");
    assert.equal(await focus(),"answer");assert.equal((await now()).relay.answer,"B");
    await click("leave-relay");await phase("explore");assert.equal(await focus(),"view");
    record("Relay pause preserves its typed letter and return gives control to the trail",true,{answer:"B"});

    if(!baseline) {
      await question();await press("v");
      await p.evaluate(()=>window.dispatchEvent(new Event("blur")));
      await phase("paused");await click("resume");await phase("question");
      const restored=await now();
      record("A window blur pauses the question and explicit resume restores focus",
        restored.encounter.answer==="V"&&await focus()==="answer",{answer:restored.encounter.answer,fixture:"Window blur event"});
      await click("ok");await phase("result");await waitContinue();await click("continue");await phase("explore");
      const returned=await now();
      record("Mouse OK and Continue return to the trail without walking or firing",
        returned.score===100&&returned.charms===1&&!returned.walking&&!returned.encounter&&await focus()==="view",
        {score:returned.score,charms:returned.charms,walking:returned.walking,focus:await focus()});
    }
    for(const transition of ["down","reused"]) {
      await restart();await press("Escape");await phase("paused");await click("track-sighting");
      const old=await p.evaluate(()=>flowSample.mapped);
      const expected=await p.evaluate(kind=>{
        const f=flowSample, tracked=f.actors.find(a=>a.id===f.mapped.id);
        if(kind==="down") tracked.state="down";
        else {
          tracked.id+="-replacement";
          tracked.position.x+=500;tracked.position.z+=500;
        }
        return f.choose(IslandInspection.state().player)?.id;
      },transition);
      assert.ok(expected&&expected!==old.id);
      await press("Escape");await phase("explore");await press("Escape");await phase("paused");
      const mapped=await p.evaluate(()=>flowSample.mapped);
      record("Sighting refresh after a "+transition+" actor slot",mapped?.id===expected,{old,mapped,expected,fixture:"Slot transition staged in isolated copy; actual game selects and draws map target."});
    }
    assert.deepEqual(ctx.remote,[]);assert.deepEqual(ctx.errors,[]);
    const result={mode:baseline?"baseline":"verified",controllerSha256,browser:browser.version(),checks,remote:ctx.remote,errors:ctx.errors};
    const reportName=result.mode+(process.env.ISLAND_BROWSER==="chrome"?"-chrome":"")+".json";
    fs.writeFileSync(path.join(output,reportName),JSON.stringify(result,null,2)+"\n");
    if(!baseline)assert.ok(checks.every(c=>c.pass),"Flow regressions are recorded in "+reportName);
    await ctx.context.close();
  } finally {
    await browser.close();
    if(path.dirname(path.resolve(directory))===path.resolve(os.tmpdir())&&path.basename(directory).startsWith("dino-flow-")) {
      fs.rmSync(directory,{force:true,recursive:true});
    }
  }
}
run().catch(e=>{console.error(e);process.exitCode=1;});
