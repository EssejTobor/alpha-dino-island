"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {root,launch,open}=require("./browser.cjs");
const out=path.join(root,"proof","archive-models");
const base=JSON.parse(fs.readFileSync(path.join(root,"proof/stage-3/stage-3-offshore-world.json")));
const state=p=>p.evaluate(()=>IslandInspection.state());
const phase=(p,name)=>p.waitForFunction(v=>document.body.dataset.phase===v,name);
async function importWorld(p,s){
  await p.locator("#world-file").setInputFiles({name:"archive-world.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(s))});
  await phase(p,s.mode==="submarine"?"submarine":"explore");await p.mouse.move(683,384);
}
async function main(){
  fs.mkdirSync(out,{recursive:true});const b=await launch();
  try{
    const ctx=await open(b,root,{hash:"#inspect"}),p=ctx.page;
    p.on("pageerror",e=>console.log("browser:",e.message));
    await phase(p,"title");
    await p.evaluate(async()=>{
      for(const asset of Object.values(DinoIsland.oceanArchive)){
        for(const source of asset.textures){const image=new Image();image.src=source;await image.decode();if(!image.naturalWidth)throw Error("Texture failed to decode");}
      }
    });
    const dock={...base,mode:"foot",player:{x:19,z:70,yaw:-2.16,pitch:-.34}};
    await importWorld(p,dock);await p.locator("#sub-hull").selectOption("atlantic");
    await p.mouse.move(683,384);await p.waitForTimeout(1000);await p.screenshot({path:path.join(out,"atlantic-explorer-berth.jpg"),quality:92});
    await p.locator("#board-sub").click();await phase(p,"submarine");await p.mouse.move(683,384);
    await p.mouse.down();await p.waitForTimeout(700);await p.mouse.up();
    const moving=await p.evaluate(()=>IslandInspection.world());assert.equal(moving.submarine.hull,"atlantic");assert(moving.submarine.z>73.2);
    await p.reload();await phase(p,"title");await importWorld(p,moving);assert.equal((await state(p)).subHull,"atlantic");
    await p.keyboard.press("l");await phase(p,"explore");assert.equal((await state(p)).subHull,"atlantic");
    await p.locator("#sub-hull").selectOption("mini");assert.equal((await state(p)).subHull,"mini");
    // Find a naturally selected resident. Move the test camera to that offshore
    // patch by importing only the vehicle pose; the game populates the cell.
    const spawn=await p.evaluate(()=>{
      const mock={waterAt:IslandInspection.waterAt};
      for(let z=2;z<20;z++)for(let x=-12;x<=12;x++){
        const a=DinoIsland.marineSpawn(mock,42,x,z,3,0);
        if(a?.key==="tylosaurus")return a;
      }throw Error("Missing naturally selected Tylosaurus");
    });
    moving.submarine={...moving.submarine,x:spawn.x+9,y:-4.15,z:spawn.z,yaw:Math.PI/2,pitch:.02};
    moving.lastSafeWater={...moving.submarine};
    await p.reload();await phase(p,"title");await importWorld(p,moving);
    let last;const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
    const stick=a=>Math.abs(a)<.006?0:-Math.sign(a)*(.13+Math.min(.85,Math.abs(a)*2));
    for(let i=0;i<220;i++){
      const s=await state(p),v=s.view,a=s.actors.find(a=>a.key==="tylosaurus"&&a.active);
      assert(a,"Natural Tylosaurus failed to appear");
      const yaw=wrap(Math.atan2(v.x-a.x,v.z-a.z)-v.yaw),pitch=Math.atan2(a.y-v.y,Math.hypot(v.z-a.z,v.x-a.x))-v.pitch;
      const hit=await p.evaluate(()=>IslandInspection.aim()?.key);
      if(hit==="tylosaurus"){
        await p.mouse.click(683,384,{button:"right"});break;
      }
      await p.mouse.move(683+610*stick(yaw),384+328*stick(pitch));await p.waitForTimeout(50);
      last={v,a,yaw,pitch,hit};
    }
    console.log("natural cell",spawn,"aim",last?.hit);await phase(p,"question");
    assert.equal((await state(p)).encounter.key,"tylosaurus");
    assert.equal(await p.locator("#answer").inputValue(),"");await p.waitForTimeout(500);
    await p.screenshot({path:path.join(out,"tylosaurus-question.jpg"),quality:92});
    await p.keyboard.press("t");await p.keyboard.press("Enter");await phase(p,"result");
    assert.match(await p.locator("#result-type").innerText(),/stunned/i);await p.keyboard.press("Enter");await phase(p,"submarine");
    assert.deepEqual(ctx.remote,[]);assert.deepEqual(ctx.errors,[]);
    fs.writeFileSync(path.join(out,"ocean-archive.json"),JSON.stringify({browser:b.version(),spawn,submarine:moving.submarine.hull,
      passed:["Selected at dock","Cruised using left mouse","Reopened Atlantic save","Docked with L","Switched back to mini","Encountered a naturally spawned Tylosaurus","Submitted T and stunned"],remote:ctx.remote,errors:ctx.errors},null,2));
  }finally{await b.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});