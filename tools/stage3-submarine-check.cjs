"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {root,launch}=require("./browser.cjs");
const dir=path.join(root,"proof","stage-3");
async function main(){
  const b=await launch();
  try{
    const context=await b.newContext({offline:true,viewport:{width:1366,height:768}});
    const page=await context.newPage(),errors=[];
    page.on("pageerror",e=>errors.push(String(e)));
    page.on("console",msg=>{if(msg.type()==="error")errors.push(msg.text());});
    await page.setContent('<style>* {margin:0;display:block;} head {display:none}</style>');
    for(const f of ["vendor/three-r187.classic.js","settings.js","safari-terrain.js","park.js","submarine-model.js","dive.js"])
      await page.addScriptTag({path:path.join(root,f)});
    const report=await page.evaluate(()=>{
      const T=FlightThree,I=DinoIsland,scene=new T.Scene();
      const camera=new T.PerspectiveCamera(63,1366/768,.055,760);scene.add(camera);
      const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(1366,768);
      document.body.append(renderer.domElement);
      const park=I.makePark(T,scene,42),dive=I.makeDive(T,scene,camera,park);
      const draw=()=>{park.animate(2);renderer.render(scene,camera);};
      function check(v,msg){if(!v)throw Error(msg);}
      const checks=[];
      for(const seed of [42,1,72048,123456,4294967295]){
        park.reset(seed);dive.reset();
        check(park.walkable(19,70) && dive.canBoard({x:19,z:70}),"dock entrance");
        const left=new T.Vector3(21.4,-.51,72.7),right=new T.Vector3(26.4,-.51,72.7);
        check(!park.clearSight(left,right) && !park.portraitClear(left,right),"parked hull rays");
        check(dive.board({x:19,z:70}),"boarding");
        check(park.waterClear(left,right),"own hull blocks outgoing shot");
        check(!park.waterClear(new T.Vector3(17.2,-.8,70.5),new T.Vector3(23,-.8,70.5)),"berth structure rays");
        const floor=park.hullFloor(dive.pose.x,dive.pose.z,dive.pose.yaw);
        check(floor<=dive.pose.y,"berth bottom at seed "+seed+" "+floor);
        for(let i=0;i<220;i++)dive.step(.05,{forward:true,vertical:i<80?-1:0});
        check(dive.pose.z>120,"no offshore crossing "+JSON.stringify(dive.pose));
        const saved={...dive.pose},world=I.makeSafariTerrain(seed),seam=world.soil(23.5,96);
        check(Math.abs(park.waterAt(23.5,96).bed-seam)<.002,"seam height");
        dive.restore({...saved,z:-530},saved,true);
        check(dive.pose.z===saved.z,"valid fallback lost");
        dive.restore({...saved,z:-530},{...saved,z:-600},true);
        check(dive.canDock(),"berth recovery");
        const exit=dive.dock();check(exit && park.walkable(exit.x,exit.z),"dry dismount");
        dive.restore({...saved,yaw:0},saved,true);
        for(let i=0;i<330;i++)dive.step(.05,{forward:true,vertical:0});
        check(dive.pose.z>76 && dive.pose.z<112,"bank did not stop hull");
        const blockingFloor=park.hullFloor(dive.pose.x,dive.pose.z,dive.pose.yaw);
        check(blockingFloor<=dive.pose.y+.002,"hull clipped when blocked");
        check(!park.waterClear({x:23,y:-5,z:100},{x:23,y:-6,z:66}),"sight through bed");
        check(park.activeChunks().length===9,"streamed tile budget");
        checks.push({seed,dockFloor:floor,offshore:saved,shoalStop:{...dive.pose},blockingFloor,seam});
      }
      park.reset(42);dive.reset();camera.position.set(19.6,3.19,71.0);camera.lookAt(23.5,-.62,73.25);draw();
      window.subDiveArt=()=>{dive.restore({x:23,y:-8,z:114,yaw:Math.PI,pitch:-.24},null,true);draw();};
      const bounds=new T.Box3().setFromObject(scene.getObjectByName("Two-person research submersible"),true);
      return {checks,bounds:{min:bounds.min.toArray(),max:bounds.max.toArray()}};
    });
    fs.mkdirSync(dir,{recursive:true});
    await page.screenshot({path:path.join(dir,"supplied-submarine.jpg"),quality:91});
    await page.evaluate(()=>subDiveArt());
    await page.screenshot({path:path.join(dir,"submarine-deck.jpg"),quality:91});
    assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(dir,"submarine-clearance.json"),JSON.stringify({browser:b.version(),...report,errors},null,2)+"\n");
    console.log("Passed berth, sweep, seam, offshore, bank, fallback and dry docking for five seeds.");
  }finally{await b.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
