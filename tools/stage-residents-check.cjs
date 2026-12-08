"use strict";
// Browser-level registry, encounter and lifecycle checks. Setup uses controlled
// save records to make otherwise rare animal interactions reproducible.
const fs=require("node:fs");
const path=require("node:path");
const assert=require("node:assert/strict");
const {root,launch,open}=require("./browser.cjs");
const evidence=path.join(root,"proof","stage-1");
const seeds=[1,42,72048,123456,4294967295];
const rescueID="0,0/1:0",predatorID="0,0/0:0",grazerID="-1,0/0:0";
async function main(){
  fs.mkdirSync(evidence,{recursive:true});
  const browser=await launch();
  try{
    const {context,page,errors,remote}=await open(browser,root,{hash:"#inspect"});
    await page.waitForFunction(()=>window.IslandInspection,null,{timeout:30000});
    await page.locator("#skip").count().then(async n=>{if(n && await page.locator("#skip").isVisible())await page.locator("#skip").click();});
    const inspect=(fn,arg)=>page.evaluate(fn,arg);
    const report={setup:"Windows local file, offline browser, real generated terrain and shipped wildlife and models. Test setup positions and time advancement are controlled through the inspection entry.",browser:browser.version(),viewport:page.viewportSize()};
    report.renderer=await inspect(()=>IslandInspection.renderer());
    report.seeds=await inspect(seeds=>{
      const i=IslandInspection;
      return seeds.map(seed=>{
        i.restart(seed);
        const {actors,area,player,seed:actualSeed}=i.state();
        const sight=actors.filter(a=>["0,0/0:0","0,0/1:0","-1,0/0:0"].includes(a.id)).map(a=>({id:a.id,key:a.key,state:a.state,
          clear:i.sight([player.x,i.ground(player.x,player.z)+1.35,player.z],[a.x,a.y+i.specs[a.key].height*(a.state==="down"?.6:1),a.z])}));
        return {seed:actualSeed,area,count:actors.length,sight};
      });
    },seeds);
    for(const s of report.seeds){
      assert.equal(s.sight.length,3,JSON.stringify(s));assert(s.count<=14);
      assert(s.sight.every(a=>a.clear),"Opening sightline "+JSON.stringify(s));
    }
    report.visitation=await inspect(()=>{
      const i=IslandInspection;
      const points=[[0,0],[0,-36],[0,-110],[-94,-108],[47,-89]];
      function traverse(order){
        i.restart(42);
        for(const [x,z] of order){
          let moved=false;
          for(let d=0;d<10 && !moved;d++) moved=i.place(x+d,z);
          if(!moved)throw Error("No footing within test region");
        }
        const w=i.world().wildlife;
        return w.residents.map(r=>[r.id,r.key,r.homeX,r.homeZ]).sort((a,b)=>a[0].localeCompare(b[0]));
      }
      const first=traverse(points),second=traverse([...points].reverse());
      return {first:first.length,second:second.length,equal:JSON.stringify(first)===JSON.stringify(second)};
    });
    assert(report.visitation.equal,JSON.stringify(report.visitation));
    async function fixture(entries,{x=0,z=48,yaw=0}={}){
      await inspect(({entries,x,z,yaw})=>{
        const i=IslandInspection;
        i.restart(42);
        const w=i.world(),all=w.wildlife.residents;
        w.time=6;w.protection=0;w.player={x,z,yaw,pitch:-.04};w.healthUnits=6;
        w.wildlife.residents=entries.map(e=>{
          const r=all.find(r=>r.id===e.id);
          if(!r)throw Error("Missing source resident "+e.id);
          Object.assign(r,e,{cell:Math.floor(e.x/48)+","+Math.floor(e.z/48),tutorial:false,attempted:false});
          r.end=r.deadline=0;r.wounds=0;return r;
        });
        i.restore(w);
      },{entries,x,z,yaw});
    }
    const pred={id:predatorID,key:"rex",x:0,z:32,yaw:Math.PI,status:"alive"};
    const herb={id:rescueID,key:"nigersaurus",x:0,z:27.4,yaw:Math.PI,status:"alive"};
    await fixture([{...pred,x:-6,z:20,yaw:Math.PI/2},{...herb,x:-.3,z:20,yaw:Math.PI/2}]);
    report.signedMovement=await inspect(id=>{
      const i=IslandInspection,before=i.world().wildlife.residents.find(r=>r.id===id);
      let after;
      for(let n=0;n<40;n++){
        i.advance(.15);
        const w=i.world();
        const moving=w.wildlife.residents.find(r=>r.id===id);
        if(moving.cell!==before.cell){
          i.restore(w);
          after={id:moving.id,cell:moving.cell,count:i.world().wildlife.residents.filter(r=>r.id===id).length,
            active:i.state().actors.filter(a=>a.id===id).length};
          break;
        }
      }
      return {from:before.cell,after};
    },rescueID);
    assert(report.signedMovement.after?.count===1 && report.signedMovement.after?.active===1,JSON.stringify(report.signedMovement));
    await fixture([pred,herb]);
    report.hunt=await inspect(id=>{
      const i=IslandInspection,states=new Set(),victimStates=new Set();let down;
      for(let sec=0;sec<110;sec+=.2){
        const s=i.advance(.2),hunter=s.actors.find(a=>a.id==="0,0/0:0"),prey=s.actors.find(a=>a.id===id);
        if(hunter) states.add(hunter.state);
        if(prey) victimStates.add(prey.state);
        if(prey?.state==="down"){
          const w=i.world();i.restore(w);
          const restored=i.state().actors.find(a=>a.id===id);
          down={elapsed:Number(sec.toFixed(1)),wounds:prey.wounds,status:restored.status,state:restored.state};break;
        }
      }
      return {states:[...states],victimStates:[...victimStates],down};
    },rescueID);
    assert.equal(report.hunt.down?.status,"down",JSON.stringify(report.hunt));
    await fixture([{...pred,x:4,z:26}],{x:4,z:23.8});
    report.bite=await inspect(()=>{
      const i=IslandInspection,start=i.state(),warn=i.advance(.25),end=i.advance(1.5);
      return {before:start.health,after:end.health,warning:warn.actors[0]?.state,phase:end.phase,
        unchangedCamera:start.player.yaw===end.player.yaw && start.player.pitch===end.player.pitch};
    });
    assert.equal(report.bite.warning,"warn");assert.equal(report.bite.after,report.bite.before-1);
    assert(report.bite.unchangedCamera && report.bite.phase==="explore");
    async function shot(){
      await page.locator("#view").click({position:{x:683,y:384},button:"right",force:true});
    }
    await fixture([{...herb,x:3,z:17}]);
    const face=id=>inspect(id=>IslandInspection.face(id),id);
    await face(rescueID);
    report.healthyAim=await inspect(()=>IslandInspection.aim());
    assert.equal(report.healthyAim,null);await shot();
    assert.equal(await inspect(()=>IslandInspection.state().phase),"explore");
    await inspect(()=>IslandInspection.place(0,48,Math.PI,.95));await shot();
    assert.equal(await inspect(()=>IslandInspection.state().phase),"explore");
    report.harmlessMiss=true;
    const wildlifeRecord=()=>inspect(id=>IslandInspection.world().wildlife.residents.find(r=>r.id===id),rescueID);
    await fixture([{...herb,x:3,z:17,status:"down"}]);
    const phase=phase=>page.waitForFunction(p=>IslandInspection.state().phase===p,phase,{timeout:7000});
    async function beginRescue(){
      await face(rescueID);await shot();await phase("question");
    }
    async function failRescue(){
      await page.keyboard.press("Z");await page.keyboard.press("Enter");await phase("result");
      await page.keyboard.press("Enter");await phase("explore");
    }
    await beginRescue();await failRescue();
    await inspect(()=>IslandInspection.place(0,-38));
    const before=await inspect(()=>{
      const i=IslandInspection;i.advance(11.5);
      const w=i.world();i.restore(w);
      const r=w.wildlife.residents.find(r=>r.id==="0,0/1:0");
      return {deadline:r.deadline,clock:w.time,remains:r.deadline-w.time};
    });
    assert(before.remains>0 && before.remains<4);
    await inspect(()=>IslandInspection.place(3,20));await beginRescue();
    assert.equal((await wildlifeRecord()).deadline,0);
    await failRescue();await inspect(()=>{const i=IslandInspection;i.place(0,-105);i.advance(1);i.restore(i.world());});
    const expiring=await wildlifeRecord();
    await inspect(()=>IslandInspection.advance(15.25));
    const retired=await wildlifeRecord();
    assert(expiring.deadline>0 && retired.status==="retired");
    const returned=await inspect(()=>{const i=IslandInspection;i.place(0,48);i.advance(.25);const w=i.world().wildlife;return {retired:w.residents.filter(r=>r.id==="0,0/1:0" && r.status==="retired").length,
      replacement:w.residents.filter(r=>r.id==="0,0/1:1").map(r=>({id:r.id,key:r.key,waiting:r.waiting})),
      visible:i.state().actors.some(a=>a.id==="0,0/1:0")};});
    assert(returned.retired===1 && !returned.visible && returned.replacement.length===1);
    report.abandonment={beforeReengagement:before,cancelledOnHit:true,secondDeadline:expiring.deadline,returned};
    const siteSeeds=await inspect(()=>{
      const found={},seen=new Set();const I=window.DinoIsland;
      for(let seed=1;seed<=500;seed++){
        const book=I.makeResidentBook({biome:()=>"meadow",walkable:()=>true,isSafe:()=>false},seed);
        book.visit({cx:0,cz:0,key:"0,0"});
        for(const r of book.records.values())seen.add(r.key);
        const key=book.records.get("0,0/0:0").key;
        if((key==="deltacrest" || key==="alphahybrid") && !found[key])found[key]=seed;
      }
      return {found,species:seen.size};
    });
    assert.equal(siteSeeds.species,30);report.seededRoster=siteSeeds;
    for(const [key,seed] of Object.entries(siteSeeds.found)){
      await inspect(seed=>IslandInspection.restart(seed),seed);await face(predatorID);await shot();await phase("question");
      const e=await inspect(()=>IslandInspection.state().encounter);
      assert(e.key===key && !e.hinted && e.answer==="");
      await page.screenshot({path:path.join(evidence,key+"-blank.jpg"),quality:88,timeout:30000});
    }
    report.errors=errors;report.remoteRequests=remote;
    assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
    fs.writeFileSync(path.join(evidence,"residents.json"),JSON.stringify(report,null,2)+"\n");
    console.log("Stage 1 wildlife checks passed. Evidence in "+path.join(evidence,"residents.json"));
    await context.close();
  }finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
