"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {launch,open,root}=require("./browser.cjs");
const out=path.join(root,"proof","stage-2");
fs.mkdirSync(out,{recursive:true});
async function main(){
  const b=await launch();
  try{
    // Capture the existing scene from the normal equipment factory for rig measurements.
    const c=await open(b,root,{hash:"#inspect",init:()=>{
      let value;
      Object.defineProperty(window,"DinoIsland",{configurable:true,get:()=>value,set(i){
        value=i;Object.defineProperty(i,"makeEquipment",{configurable:true,set(f){
          Object.defineProperty(i,"makeEquipment",{value:(...args)=>{window.aircraftRig=args;return f(...args);},writable:true});
        }});
        Object.defineProperty(window,"DinoIsland",{configurable:true,writable:true,value:i});
      }});
    }}),p=c.page;
    const state=()=>p.evaluate(()=>IslandInspection.state());
    await p.waitForFunction(()=>document.body.dataset.phase==="title");
    await p.locator("#start").click();await p.locator("#skip").click();
    await p.evaluate(async()=>{const image=new Image();image.src=DinoIsland.as350.color;await image.decode();if(image.width!==1024)throw Error("Aircraft paint failed to decode");});
    const rig=await p.evaluate(()=>{
      const [T,scene,,park]=aircraftRig,air=scene.getObjectByName("AS350 B2 coastal survey helicopter");
      const main=air.getObjectByName("Main rotor"),tail=air.getObjectByName("Tail rotor");
      function measure(g){
        air.updateWorldMatrix(true,true);const b=new T.Box3().setFromObject(g,true);
        return {worldCenter:g.getWorldPosition(new T.Vector3()).toArray(),min:b.min.toArray(),max:b.max.toArray()};
      }
      const metrics={air:measure(air),main:measure(main),tail:measure(tail),mainAngle:main.rotation.y,tailAngle:tail.rotation.x};
      for(const [x,z] of [[-3,57],[-5,54],[15,54],[17,56]]){
        const yaw=Math.atan2(x-6,z-50),distance=Math.hypot(x-6,z-50);
        const pitch=Math.atan2(park.ground(6,50)+1.65-(park.ground(x,z)+DinoIsland.settings.eye),distance);
        if(IslandInspection.place(x,z,yaw,pitch))break;
      }
      return metrics;
    });
    await p.screenshot({path:path.join(out,"supplied-helicopter.jpg"),quality:91});
    await p.evaluate(()=>IslandInspection.place(0,48));await p.locator("#board").click();
    await p.waitForFunction(()=>IslandInspection.state().mode==="boarded");
    await p.keyboard.press("l");await p.waitForFunction(()=>IslandInspection.state().mode==="foot");
    await p.locator("#board").click();
    const base=(await state()).helicopter;
    await p.keyboard.down("Space");await p.waitForTimeout(2200);await p.keyboard.up("Space");
    await p.waitForFunction(()=>IslandInspection.state().mode==="airborne");
    const hover=(await state()).helicopter;
    const rotations=await p.evaluate(()=>{
      const group=aircraftRig[1].getObjectByName("AS350 B2 coastal survey helicopter");
      return {main:group.getObjectByName("Main rotor").rotation.y,tail:group.getObjectByName("Tail rotor").rotation.x};
    });
    assert.ok(hover.y>base.y+2 && rotations.main!==rig.mainAngle && rotations.tail!==rig.tailAngle);
    await p.mouse.move(683,384);
    await p.screenshot({path:path.join(out,"pilot-deck.jpg"),quality:91});
    await p.waitForTimeout(450);assert.equal((await state()).helicopter.y,hover.y);
    await p.keyboard.press("l");await p.waitForFunction(()=>IslandInspection.state().mode==="foot");
    assert.equal((await state()).helicopter.siteId,"home");
    assert.deepEqual(c.errors,[]);assert.deepEqual(c.remote,[]);
    fs.writeFileSync(path.join(out,"aircraft-rig.json"),JSON.stringify({rig,base,hover,rotations,remote:c.remote,errors:c.errors},null,2));
    console.log("PASS supplied AS350 rig, dismount and reboard, level hover, signed rotor axes, offline landing");
  }finally{await b.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});