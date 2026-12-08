"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {open,launch,root}=require("./browser.cjs");
const output=path.join(root,"proof","archive-update");
const base=JSON.parse(fs.readFileSync(path.join(root,"proof","stage-4","stage-4-watershed-world.json")));

async function main(){
  fs.mkdirSync(output,{recursive:true});
  const browser=await launch();
  try{
    const {page,errors,remote}=await open(browser,root,{hash:"#inspect"});
    await page.waitForFunction(()=>document.body.dataset.phase==="title");
    const result=await page.evaluate(world=>{
      const I=DinoIsland,park=I.makePark(FlightThree,new FlightThree.Scene(),world.seed);
      park.reset(world.seed,world.watershedX);
      const book=I.makeResidentBook(park,world.seed,world.wildlife);
      const expected=Object.keys(I.species).filter(k=>I.species[k].enabled);
      const seen=new Map(),cells=new Set();
      function visit(x,z){
        park.stream(x,z);
        for(const c of park.activeChunks()){
          book.visit(c);cells.add(c.key);
          for(const r of book.list(c.key))if(!seen.has(r.key)){
            seen.set(r.key,{id:r.id,x:r.x,z:r.z,name:I.species[r.key].name});
          }
        }
      }
      for(const p of Object.values(park.watershed.showcase))visit(p.x,p.z);
      for(let ring=0;ring<13 && seen.size<expected.length;ring++){
        for(let i=-ring;i<=ring;i++){
          for(const j of new Set([-ring,ring])){
            visit(i*144,j*144);
            visit(j*144,i*144);
          }
        }
      }
      return {expected:expected.length,found:seen.size,cells:cells.size,seed:world.seed,
        missing:expected.filter(k=>!seen.has(k)),firstSightings:Object.fromEntries(seen)};
    },base);
    assert.equal(result.expected,82);
    assert.deepEqual(result.missing,[]);
    for(const key of ["indoraptor","tylosaurus"]){
      const sight=result.firstSightings[key];
      const saved=await page.evaluate(({key,sight,base})=>{
        const q=IslandInspection,save=structuredClone(base);
        // Both examples keep the existing world residents. Approach an actual
        // generated home from a safe nearby spot, then export its checkpoint.
        save.worldId="archive-"+key+"-"+base.seed;
        save.protection=save.time+20;
        if(key==="indoraptor"){
          save.mode="foot";
          let foot=null;
          q.restore(save);
          for(const radius of [8,6,4,2,1]){
            for(let i=0;i<16 && !foot;i++){
              const angle=i*Math.PI/8,x=sight.x+radius*Math.sin(angle),z=sight.z+radius*Math.cos(angle);
              if(q.place(x,z,angle,0)) foot={x,z};
            }
            if(foot)break;
          }
          if(!foot || !q.face(sight.id))throw Error("Indoraptor sighting unavailable");
        }else{
          const sub={x:sight.x,z:sight.z+10,y:q.waterAt(sight.x,sight.z+10).surface-3.55,yaw:0,pitch:0};
          save.submarine={...sub,berthId:"home"};save.lastSafeWater=sub;
          q.restore(save);
        }
        const s=q.state();
        if(!s.actors.some(a=>a.id===sight.id && a.active))throw Error("No active "+key);
        return q.world();
      },{key,sight,base});
      const file=path.join(output,key+"-sighting.json");
      fs.writeFileSync(file,JSON.stringify(saved)+"\n");
      await page.locator("#field-home").click();
      await page.locator("#world-file").setInputFiles(file);
      await page.waitForFunction(k=>IslandInspection.state().worldId==="archive-"+k+"-42" &&
        IslandInspection.state().actors.some(a=>a.active && a.key===k),key);
      const phase=key==="indoraptor"?"explore":"submarine";
      await page.waitForFunction(p=>document.body.dataset.phase===p,phase);
      await page.mouse.move(683,384);await page.waitForTimeout(850);
      const aimed=await page.evaluate(()=>IslandInspection.aim()?.key);
      assert.equal(aimed,key,"Quick start should face its resident");
      await page.mouse.click(683,384,{button:"right"});
      await page.waitForFunction(()=>document.body.dataset.phase==="question");
      assert.equal(await page.locator("#answer").inputValue(),"");
      await page.waitForTimeout(300);
      await page.screenshot({path:path.join(output,key+"-prompt.jpg"),quality:92});
      await page.keyboard.press(key[0]);await page.keyboard.press("Enter");
      await page.waitForFunction(()=>document.body.dataset.phase==="result");
      assert.match(await page.locator("#result-type").innerText(),/stunned/i);
      await page.keyboard.press("Enter");
    }
    assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
    Object.assign(result,{errors,remote,browser:browser.version()});
    fs.writeFileSync(path.join(output,"natural-sightings.json"),JSON.stringify(result,null,2)+"\n");
    console.log(result.found,"natural species across",result.cells,"cells. Both encounter saves open.");
  }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
