"use strict";
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto");
const assert=require("node:assert/strict"),{root,launch}=require("./browser.cjs");
const out=path.join(root,"proof","stage-4");
async function main(){
  const sandbox={window:{}};
  vm.runInNewContext(fs.readFileSync(path.join(root,"safari-terrain.js"),"utf8"),sandbox);
  const I=sandbox.window.DinoIsland;
  const fixture=JSON.parse(fs.readFileSync(path.join(root,"proof","stage-3","stage-3-offshore-world.json")));
  const regions=fixture.wildlife.regions.slice().sort(),samples=[];
  const anchor=I.watershedAnchor(regions),g=I.makeSafariTerrain(fixture.seed,anchor);
  for(const key of regions){
    const [cx,cz]=key.split(",").map(Number);
    for(let i=0;i<=32;i++)for(let j=0;j<=32;j++)samples.push(g.height(cx*48+i*1.5,cz*48+j*1.5));
  }
  const hash=crypto.createHash("sha256").update(Buffer.from(Float64Array.from(samples).buffer)).digest("hex");
  // Captured with the released generator 1 source and the same fixture vertices.
  assert.equal(hash,"cf515a1b10c76fa7f8d9e44c3c57928e6e27ea953f378882c867af74892868e0");
  assert.equal(anchor,168);
  assert.equal(I.watershedAnchor([...regions,"2,0","6,-1"]),456);
  const b=await launch();
  try{
    const context=await b.newContext({offline:true}),page=await context.newPage(),errors=[];
    page.on("pageerror",e=>errors.push(String(e)));
    await page.setContent("<canvas></canvas>");
    for(const f of ["vendor/three-r187.classic.js","settings.js","safari-terrain.js","park.js"])
      await page.addScriptTag({path:path.join(root,f)});
    const results=await page.evaluate(()=>{
      const T=FlightThree,park=DinoIsland.makePark(T,new T.Scene(),42);
      const results=[];
      function check(result,message){if(!result)throw Error(message);}
      for(const seed of [42,1,72048,123456,4294967295]){
        const anchor=seed===123456?456:168;
        park.reset(seed,anchor);
        const w=park.watershed;
        const route=[...w.route],waypoints=w.footRoute;
        const sampler=DinoIsland.makeSafariTerrain(seed,anchor);
        const feederX=anchor-35,feederZ=sampler.riverAt(feederX);
        park.stream(feederX,feederZ);
        const feeder=park.waterAt(feederX,feederZ);
        check(feeder.habitat==="feeder" && !feeder.navigable && park.hullFloor(feederX,feederZ,0)===Infinity,"shallow feeder admitted sub");
        const margins={floor:1e7,depth:1e7};
        let waterSamples=0,walkSamples=0;
        for(let i=1;i<route.length;i++){
          const a=route[i-1],b=route[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
          for(let j=0;j<=Math.ceil(len/.60);j++){
            const t=j/Math.ceil(len/.60),x=a.x+dx*t,z=a.z+dz*t;
            park.stream(x,z);
            for(const offset of [-2,0,2]){
              const px=x+dz/len*offset,pz=z-dx/len*offset,heading=Math.atan2(-dx,-dz);
              const floor=Math.max(park.hullFloor(px,pz,heading),park.hullFloor(px,pz,heading+Math.PI));
              const sample=park.waterAt(px,pz);
              check(sample.navigable && floor<=-4.7,"blocked sub seed "+seed+" at "+[px,pz,floor,sample.habitat]);
              margins.floor=Math.min(margins.floor,-4.7-floor);
              margins.depth=Math.min(margins.depth,sample.depth);
              waterSamples++;
            }
          }
        }
        park.stream(w.landing.x,w.landing.z);
        const site=park.landingSite(w.landing.x,w.landing.z);
        check(site.id===w.landing.id && park.validLanding(site),"lake landing seed "+seed+" "+JSON.stringify(site));
        for(let i=1;i<waypoints.length;i++){
          const a=waypoints[i-1],b=waypoints[i],n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.5);
          for(let j=0;j<=n;j++){
            const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n;
            park.stream(x,z);
            check(park.walkable(x,z,.4),"blocked trail seed "+seed+" segment "+i+" at "+[x,z,park.ground(x,z)]);
            walkSamples++;
          }
        }
        // Load a new generator instance, visit the same shared edges in reverse order,
        // and compare all 33 exact mesh-edge samples in water, including its elevation.
        const seams=[];
        for(const z of [-48,0,48,96]){
          for(const side of [-1,1]){
            park.stream(anchor+side*40,z+side*48);
            const strip=[];
            for(let i=0;i<=32;i++){
              const p=park.waterAt(anchor-24+1.5*i,z);
              strip.push([p.bed,p.surface,p.habitat]);
            }
            if(side===-1)seams.push(strip);
            else check(strip.every((s,i)=>s[2]===seams.at(-1)[i][2] && Math.abs(s[0]-seams.at(-1)[i][0])<.00001 &&
              s[1]===seams.at(-1)[i][1]),"seam order mismatch");
          }
        }
        results.push({seed,anchor,feeder,margins,landing:site.id,waterSamples,walkSamples,edgeSamples:seams.length*33});
      }
      return results;
    });
    assert.deepEqual(errors,[]);fs.mkdirSync(out,{recursive:true});
    fs.writeFileSync(path.join(out,"watershed-clearance.json"),JSON.stringify({browser:b.version(),fixtureSeed:fixture.seed,
      unchangedStage3Vertices:samples.length,unchangedVertexSha256:hash,results,errors},null,2)+"\n");
    console.log(JSON.stringify(results));
  }finally{await b.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});