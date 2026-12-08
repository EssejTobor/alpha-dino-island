"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const {pathToFileURL}=require("node:url");
const {launch,root}=require("./browser.cjs");
const out=path.join(root,"proof","stage-1");

async function main(){
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),"island-terrain-"));
  for(const file of ["vendor/three-r187.classic.js","safari-terrain.js","park.js"])
    fs.copyFileSync(path.join(root,file),path.join(directory,path.basename(file)));
  fs.writeFileSync(path.join(directory,"index.html"),'<!doctype html><style>*{margin:0}canvas{display:block}</style><script src="three-r187.classic.js"></script><script src="safari-terrain.js"></script><script src="park.js"></script><body></body>');
  const browser=await launch();
  try {
    const context=await browser.newContext({viewport:{width:1366,height:768},offline:true});
    const page=await context.newPage();const errors=[];
    page.on("pageerror",error=>errors.push(String(error)));
    await page.goto(pathToFileURL(path.join(directory,"index.html")).href);
    await page.evaluate(()=>{
      const THREE=window.FlightThree,scene=new THREE.Scene(),renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
      renderer.setSize(1366,768);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
      const cam=new THREE.PerspectiveCamera(68,1366/768,.05,1000);scene.add(cam);
      document.body.appendChild(renderer.domElement);
      const park=DinoIsland.makePark(THREE,scene,42);
      function look(x,z,tx,tz){
        park.stream(x,z);
        cam.position.set(x,park.ground(x,z)+1.65,z);
        cam.lookAt(tx,park.ground(tx,tz)+1.45,tz);park.animate(1.2);
        renderer.render(scene,cam);
      }
      window.terrainTest={scene,renderer,cam,park,look};
    });
    const checks=await page.evaluate(()=>{
      const {scene,renderer,park,look}=terrainTest;
      function require(value,what){if(!value)throw Error(what);}
      function snapshot(key){
        const group=scene.getObjectByName("Safari tile "+key);
        let signature=0;
        for(const item of group.children){
          const floats=item.instanceMatrix?.array ?? item.geometry.attributes.position.array;
          const values=new Uint32Array(floats.buffer,floats.byteOffset,floats.length);
          for(const v of values)signature=Math.imul(signature^v,16777619);
        }
        return signature;
      }
      const measurements=[];
      for(const seed of [1,42,72048,123456,4294967295]){
        park.reset(seed);park.stream(0,-10);
        const signature=snapshot("0,-1");
        require(park.activeChunks().length===9,"bounded tiles");
        require(park.isSafe(0,48)&&!park.isSafe(0,35),"safe boundary");
        require(!park.walkable(11,38,.4),"fixed palm collision");
        require(!park.walkable(1,78,.4),"ocean");
        require(!park.walkable(10,DinoIsland.makeSafariTerrain(seed).riverAt(10),.4),"river");
        require(park.walkable(19,70,.4),"berth boarding");
        for(const [x,z] of [[0,35],[3,17],[-9,20]]){
          require(park.walkable(x,z,.68),"reserved sighting "+x+","+z);
          require(park.clearSight({x:0,z:48,y:park.ground(0,48)+1.65},{x,z,y:park.ground(x,z)+1.4}),"sighting clear "+x+","+z);
        }
        for(let z=48;z>=-145;z-=.5){
          const x=park.routeAt(z);park.stream(x,z);
          require(park.walkable(x,z,.4),"northbound trail blocked at "+[seed,x,z]);
        }
        const river=park.ground(0,-16);
        for(let z=-145;z<=48;z+=.5){const x=park.routeAt(z);park.stream(x,z);require(park.walkable(x,z,.4),"return trail "+[seed,x,z]);}
        park.stream(0,-10);require(snapshot("0,-1")===signature,"order-dependent tile "+seed);
        const seamMesh=(key)=>scene.getObjectByName("Ground "+key).geometry;
        const west=seamMesh("-1,-1"),east=seamMesh("0,-1");
        for(const name of ["position","normal","color","uv"]){
          const a=west.getAttribute(name),b=east.getAttribute(name);
          for(let i=0;i<33;i++)for(let j=0;j<a.itemSize;j++)
            require(a.array[(i*33+32)*a.itemSize+j]===b.array[i*33*b.itemSize+j],"discontinuous "+name);
        }
        const geometryCounts=[];
        for(let lap=0;lap<3;lap++){
          for(const z of [-10,-55,-106,-152,-106,-55,-10])look(park.routeAt(z),z,park.routeAt(z-6),z-6);
          geometryCounts.push(renderer.info.memory.geometries);
        }
        require(geometryCounts[1]===geometryCounts[2],"resource growth between laps");
        measurements.push({seed,signature,riverDeckHeight:river,geometryCounts,terrain:park.terrainStats()});
      }
      require(new Set(measurements.map(m=>m.signature)).size===5,"duplicate seed terrains");
      return measurements;
    });
    await page.evaluate(()=>{terrainTest.park.reset(42);terrainTest.look(0,48,0,18);});
    fs.mkdirSync(out,{recursive:true});
    await page.screenshot({path:path.join(out,"terrain-beach-base.jpg"),quality:85});
    await page.evaluate(()=>terrainTest.look(0,-3.5,0,-24));
    await page.screenshot({path:path.join(out,"terrain-boardwalk.jpg"),quality:85});
    assert.deepEqual(errors,[]);
    const report={build:"Stage 1",view:"standalone park, player eye height, shared game terrain scripts",
      browser:browser.version(),viewport:[1366,768],network:"offline",errors,checks};
    fs.writeFileSync(path.join(out,"terrain.json"),JSON.stringify(report,null,2)+"\n");
    console.log(JSON.stringify(report));
  }finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
