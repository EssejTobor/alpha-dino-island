"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {open,launch,root}=require("./browser.cjs");
const out=path.join(root,"proof","stage-4","letters");
const state=p=>p.evaluate(()=>IslandInspection.state());
const phase=(p,v)=>p.waitForFunction(s=>document.body.dataset.phase===s,v);
const centered=p=>p.mouse.move(683,384);
const keys=["mosasaurus","allosaurus","titanosaurus","pachycephalosaurus"];
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
const stick=x=>Math.abs(x)<.012?0:-Math.sign(x)*(.14+.83*Math.min(1,Math.abs(x)*1.95));
const picture=(p,n)=>p.screenshot({path:path.join(out,n+".jpg"),quality:90});
async function approach(page,goal,key){
  const start=Date.now();let forward=false,photo=false,last;
  try{
    while(Date.now()-start<65000){
      const s=await state(page),sea=s.mode==="submarine",v=s.view,actor=key && s.actors.find(a=>a.active && a.key===key && !a.resolved);
      assert.ok(["explore","submarine"].includes(s.phase),"Expected travel during "+key+", got "+s.phase);
      const target=actor||goal,dx=target.x-v.x,dz=target.z-v.z,d=Math.hypot(dx,dz);
      const height=actor && !sea?(await page.evaluate(k=>IslandInspection.specs[k].height,key))*(actor.state==="down"?.60:1):0;
      const pitch=actor?Math.atan2(actor.y+height-v.y,d):-.07;
      const turn=wrap(Math.atan2(-dx,-dz)-v.yaw);
      const hit=key && await page.evaluate(()=>IslandInspection.aim()?.key);
      if(key==="allosaurus" && actor && !photo && d>22 && d<42 && Math.abs(turn)<.13){
        await picture(page,"allosaurus-distant-low");photo=true;
      }
      if(hit===key && key && d<27){
        if(forward){await page.mouse.up();forward=false;}await centered(page);
        await page.mouse.click(683,384,{button:"right"});
        if((await state(page)).encounter?.key===key)return;
      }
      if(!key && d<1.7)return;
      await page.mouse.move(683+620*stick(turn),384+335*stick(pitch-v.pitch));
      const move=(d>(key?7:1.5)) && Math.abs(turn)<.36;
      if(move && !forward){await page.mouse.down();forward=true;}
      if(!move && forward){await page.mouse.up();forward=false;}
      last={v,d,actor,goal,hit};await page.waitForTimeout(46);
    }
    throw Error("Blocked approach "+key+" "+JSON.stringify(last));
  }finally{await page.mouse.up();await centered(page);}
}
async function main(){
  fs.mkdirSync(out,{recursive:true});const b=await launch(),results=[];
  try{
    const ctx=await open(b,root,{hash:"#inspect"}),p=ctx.page;
    p.on("pageerror",e=>console.error(e.message));
    await phase(p,"title");
    await p.locator("#world-file").setInputFiles(path.join(root,"proof","stage-3","stage-3-offshore-world.json"));
    await phase(p,"submarine");await p.locator("#pause").click();await p.locator("#quality").selectOption("low");await p.locator("#resume").click();
    const w=await p.evaluate(()=>IslandInspection.watershed());
    for(const key of keys){
      if(key==="allosaurus"){
        await p.locator("#field-home").click();await phase(p,"explore");
        for(const pt of w.footRoute.slice(1,4))await approach(p,pt);
        await approach(p,{x:w.anchorX-61,z:45});
      }else if(key==="titanosaurus"){
        for(const pt of w.footRoute.slice(4,8))await approach(p,pt);
      }else if(key==="pachycephalosaurus"){
        await approach(p,w.footRoute.at(-2));await approach(p,w.landing.exit);
      }
      await approach(p,w.showcase[key]||{x:22,z:99},key);await phase(p,"question");
      assert.equal(await p.locator("#answer").inputValue(),"");assert.equal(await p.evaluate(()=>document.activeElement.id),"answer");
      const s=await state(p);assert.equal(s.encounter.key,key);
      await picture(p,key+"-question");await p.keyboard.press(key[0]);await phase(p,"question");
      if(key==="titanosaurus")await p.locator("#ok").click();else await p.keyboard.press("Enter");
      await phase(p,"result");await picture(p,key+"-result");
      const result=await p.locator("#result-type").innerText();
      assert.match(result,key==="titanosaurus"||key==="pachycephalosaurus"?/healed/i:/stunned/i);
      results.push({key,id:s.encounter.actor,letter:key[0].toUpperCase(),result});console.log("PASS",key);
      await p.keyboard.press("Enter");await phase(p,key==="mosasaurus"?"submarine":"explore");
    }
    assert.deepEqual(ctx.errors,[]);assert.deepEqual(ctx.remote,[]);
    fs.writeFileSync(path.join(out,"letter-outing.json"),JSON.stringify({results,setup:"Imported Stage 3 offshore save, Low graphics, M offshore, Return Home then ordinary mouse travel across the watershed and physical keyboard or OK.",remote:ctx.remote,errors:ctx.errors},null,2));
  }finally{await b.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
