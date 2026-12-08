"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {pathToFileURL}=require("node:url");
const {launch,root}=require("./browser.cjs");
async function check(){
  const dir=path.join(root,"proof","stage-3","wildlife");
  fs.mkdirSync(dir,{recursive:true});
  const browser=await launch();
  try{
    const ctx=await browser.newContext({offline:true,viewport:{width:960,height:600}});
    const page=await ctx.newPage(),errors=[],remote=[];
    page.on("pageerror",e=>errors.push(e.message));
    page.on("request",r=>{if(/^https?:/.test(r.url()))remote.push(r.url());});
    await page.goto(pathToFileURL(path.join(root,"README.md")).href);
    await page.setContent('<style>body{margin:0}</style>');
    for(const file of ["vendor/three-r187.classic.js","settings.js","creatures.js","expedition-models.js","expedition-species.js",
      "safari-models.js","safari-assets/mosasaurus.js","safari-assets/plesiosaurus.js","marine-wildlife.js","safari-residents.js","wildlife.js"]){
      await page.addScriptTag({url:pathToFileURL(path.join(root,file)).href});
    }
    const fixture=JSON.parse(fs.readFileSync(path.join(root,"proof","stage-2","stage-2-parked-world.json")));
    const report=await page.evaluate(fixture=>{
      const T=FlightThree,I=DinoIsland,scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1.6,.05,80);
      const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
      renderer.setSize(960,600);document.body.append(renderer.domElement);
      scene.background=new T.Color(0x497e91);
      const sun=new T.DirectionalLight(0xffefce,2);sun.position.set(3,7,3);
      scene.add(sun,new T.HemisphereLight(0xdbf3ff,0x839ca3,2.1));
      const models={};
      for(const key of ["mosasaurus","plesiosaurus"]){
        const m=I.makeCreature(T,key,.5);models[key]=m;scene.add(m.group);m.group.visible=false;
      }
      const park={waterAt:()=>({surface:-.48,bed:-16,depth:15.52}),waterClear:()=>true,
        biome:()=>"meadow",walkable:()=>true,isSafe:()=>false,ground:()=>-16, clearSight:()=>true,
        chunkAt:()=>({key:"0,2"}),activeChunks:()=>[{cx:0,cz:2,key:"0,2"}],relays:[]};
      const book=I.makeResidentBook(park,42,fixture.wildlife);
      book.visit({cx:0,cz:2,key:"0,2"});
      const allKeys=new Set();
      for(let x=-12;x<=12;x++)for(let z=-10;z<=7;z++)book.visit({cx:x,cz:z,key:x+","+z});
      for(const r of book.records.values())allKeys.add(r.key);
      for(const key of ["apatosaurus","oviraptor","ceratosaurus","deinonychus","corythosaurus","gallimimus","styracosaurus","baryonyx"]){
        const m=I.makeCreature(T,key,.5);m.animate(.3,1,"wander",0);m.dispose();
      }
      const stats={},v=new T.Vector3();
      const testWorld=new T.Scene(),wild=I.makeWildlife(T,testWorld,park);
      const marinePlayer={x:22,y:-5,z:86,yaw:Math.PI,piloting:true,diving:true};
      wild.reset(42,marinePlayer,fixture.wildlife);
      const target=wild.actors.find(a=>a.key==="mosasaurus");
      wild.step(1/60,1/60,marinePlayer,Infinity);
      testWorld.updateMatrixWorld(true);camera.position.set(marinePlayer.x,marinePlayer.y,marinePlayer.z);
      camera.lookAt(wild.point(target,new T.Vector3()));camera.updateMatrixWorld(true);
      const start=performance.now();
      let hits=0;for(let i=0;i<20;i++){if(wild.target(camera,true)?.object===target)hits++;}
      const rayMs=(performance.now()-start)/20;
      let previews=0;
      const previewStart=performance.now();
      for(let i=0;i<300;i++)if(wild.target(camera,true,true)?.object===target)previews++;
      const previewMs=(performance.now()-previewStart)/300;
      for(const [key,m] of Object.entries(models)){
        const mesh=m.mesh,probe=[];
        const pos=mesh.geometry.attributes.position;
        for(let i=0;i<pos.count;i+=13)probe.push(i);
        function sample(t){
          m.animate(t,1,"swim",0);m.group.updateMatrixWorld(true);mesh.skeleton.update();
          return probe.map(i=>mesh.localToWorld(mesh.getVertexPosition(i,new T.Vector3())));
        }
        const zero=sample(0),one=sample(.62);
        const maxMotion=Math.max(...zero.map((p,i)=>p.distanceTo(one[i])));
        const bbox=new T.Box3().setFromPoints(one).getSize(v).toArray();
        stats[key]={triangles:mesh.geometry.index.count/3,joints:mesh.skeleton.bones.length,
          maxVertexShiftMetres:maxMotion,dimensions:bbox,head:mesh.skeleton.getBoneByName("skull").getWorldPosition(new T.Vector3()).toArray()};
      }
      window.stage3Studio={models,renderer,scene,camera,park,T};
      return {setup:"Controlled offshore cell and isolated skinned artwork in an offline browser.",stats,rayMs,hits,previewMs,previews,rosterSize:Object.keys(I.species).filter(k=>I.species[k].enabled).length,
        generated:allKeys.size,missing:Array.from(Object.keys(I.species)).filter(k=>I.species[k].enabled&&!allKeys.has(k)),migration:I.validateResidents(book.encode([])),
        migrationRescue:book.records.get("0,0/1:0").status,
        migratedShelf:[book.records.get("0,2/3:0").key,book.records.get("0,2/4:0").key]};
    },fixture);
    assert.equal(report.rosterSize,40);assert.equal(report.generated,40);assert.equal(report.hits,20);assert.equal(report.previews,300);assert(report.migration);assert.equal(report.migrationRescue,"healed");
    await page.waitForFunction(()=>Object.values(stage3Studio.models).every(m=>[m.mesh.material].flat().every(mat=>mat.map.image?.width>0)));
    for(const key of Object.keys(report.stats)){
      assert(report.stats[key].maxVertexShiftMetres>.08);
      await page.evaluate(key=>{
        const {models,camera,renderer,scene}=stage3Studio;
        for(const [k,m] of Object.entries(models))m.group.visible=k===key;
        const distance=key==="mosasaurus"?13.3:7.6;
        camera.position.set(distance,1.5,distance*.45);camera.lookAt(0,.18,0);
        renderer.render(scene,camera);
      },key);
      await page.screenshot({path:path.join(dir,key+".jpg"),quality:89});
    }
    report.browser=browser.version();report.errors=errors;report.remote=remote;
    assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
    fs.writeFileSync(path.join(dir,"art-and-roster.json"),JSON.stringify(report,null,2)+"\n");
    console.log(report);
  }finally{await browser.close();}
}
check().catch(e=>{console.error(e);process.exitCode=1;});
