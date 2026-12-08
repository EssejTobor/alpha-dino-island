"use strict";
const fs=require("node:fs"),path=require("node:path"),os=require("node:os"),assert=require("node:assert/strict");
const {root,launch,open}=require("./browser.cjs");
const manifest=require("./playable-files.cjs");
async function main(){
  const out=path.join(root,"proof","stage-1"),copy=fs.mkdtempSync(path.join(os.tmpdir(),"Beach terrain travel "));
  for(const file of manifest){
    const dest=path.join(copy,file);
    fs.mkdirSync(path.dirname(dest),{recursive:true}); fs.copyFileSync(path.join(root,file),dest);
  }
  const browser=await launch();
  try {
    const ctx=await open(browser,copy,{hash:"#inspect"}),p=ctx.page;
    await p.waitForFunction(()=>document.body.dataset.phase==="title",null,{timeout:45000});
    const report={browser:browser.version(),entry:"fresh manifest-only file copy",viewport:p.viewportSize(),coldTitleMs:Date.now()-ctx.start,
      hardware:await p.evaluate(()=>IslandInspection.renderer()),trials:[],candidates:[]};
    await p.locator("#start").click();await p.waitForTimeout(4600);
    await p.screenshot({path:path.join(out,"terrain-arrival.jpg"),quality:87});
    await p.locator("#skip").click();
    await p.evaluate(()=>IslandInspection.restart(42));
    assert.ok(await p.evaluate(()=>IslandInspection.place(19,61,Math.PI,-.075)));
    await p.waitForTimeout(120);
    await p.screenshot({path:path.join(out,"terrain-berth-ocean.jpg"),quality:87});
    // Compare inland approaches at a chunk boundary. Each candidate has a route ahead for the same walk.
    for(const seed of [1,42,72048,123456,4294967295]){
      for(const z of [4, -43]){
        const start=await p.evaluate(([seed,z])=>{
          IslandInspection.restart(seed);
          const model=DinoIsland.makeSafariTerrain(seed),x=model.routeAt(z);
          if(!IslandInspection.place(x,z))throw Error("candidate place");
          return {x,z,yaw:0};
        },[seed,z]);
        await p.waitForTimeout(100);
        const s=await p.evaluate(()=>IslandInspection.state());
        report.candidates.push({seed,start,triangles:s.triangles,drawCalls:s.drawCalls,active:s.actors.filter(a=>a.active).length});
      }
    }
    const chosen=report.candidates.reduce((a,b)=>a.triangles>=b.triangles?a:b);
    for(const quality of ["standard","low"]){
      await p.evaluate(({seed,start})=>{IslandInspection.restart(seed); IslandInspection.place(start.x,start.z,0,0);},chosen);
      await p.locator("#pause").click();await p.locator("#quality").selectOption(quality);await p.locator("#resume").click();
      await p.mouse.move(683,384);await p.waitForTimeout(400);await p.mouse.down();
      const m=await p.evaluate(()=>new Promise(resolve=>{
        const intervals=[],boundaries=[];
        let last=0,lastZ=null,start=null,peakDraws=0,peakTriangles=0,peakActors=0;
        function tick(now){
          const s=IslandInspection.state(),cz=Math.floor(s.player.z/48);
          if(!start)start=s.player;
          if(last){intervals.push(now-last);if(lastZ!==cz)boundaries.push({now:intervals.length,cz,dt:now-last});}
          lastZ=cz;last=now;peakDraws=Math.max(peakDraws,s.drawCalls);peakTriangles=Math.max(peakTriangles,s.triangles);
          peakActors=Math.max(peakActors,s.actors.filter(a=>a.active).length);
          if(intervals.length<195){requestAnimationFrame(tick);return;}
          const times=intervals.slice(5).sort((a,b)=>a-b);
          for(const change of boundaries){
            const k=change.now;
            change.windowMaxMs=Math.max(...intervals.slice(Math.max(0,k-3),k+3));
          }
          resolve({start,end:s.player,frames:times.length,quality:s.quality,averageFps:1000*times.length/times.reduce((a,b)=>a+b,0),
            p95Ms:times[Math.floor(times.length*.95)],maxMs:times.at(-1),boundaries,peakDraws,peakTriangles,peakActors,
            residentChunks:s.chunks.length,geometries:s.geometries,textures:s.textures,phase:s.phase});
        }
        requestAnimationFrame(tick);
      }));
      await p.mouse.up();
      await p.screenshot({path:path.join(out,"terrain-moving-"+quality+".jpg"),quality:85});
      assert.ok(m.frames>=180 && m.start.z-m.end.z>5 && m.boundaries.length>0 && m.phase==="explore",JSON.stringify(m));
      report.trials.push({seed:chosen.seed,...m});
    }
    assert.deepEqual(ctx.remote,[]);assert.deepEqual(ctx.errors,[]);
    report.errors=ctx.errors;report.remote=ctx.remote;
    fs.writeFileSync(path.join(out,"travel-performance.json"),JSON.stringify(report,null,2)+"\n");
    console.log(JSON.stringify(report));
  }finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
