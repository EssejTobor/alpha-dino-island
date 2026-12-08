"use strict";
// Isolated visual motion and size check. Game flow is verified separately.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {pathToFileURL}=require("node:url"),{launch,open,root}=require("./browser.cjs");
(async()=>{
  const out=path.join(root,"proof","stage-1","art");
  fs.mkdirSync(out,{recursive:true});
  const browser=await launch();
  try{
    const context=await browser.newContext({offline:true,viewport:{width:900,height:600}});
    const page=await context.newPage(),errors=[],remote=[];
    page.on("pageerror",e=>errors.push(e.message));
    page.on("console",m=>{if(m.type()==="warning" || m.type()==="error")console.warn(m.text().slice(0,500));});
    page.on("request",r=>{if(/^https?:/.test(r.url()))remote.push(r.url());});
    await page.goto(pathToFileURL(path.join(root,"README.md")).href);
    await page.setContent('<base href="'+pathToFileURL(root+path.sep).href+'"><style>body{margin:0}</style>');
    for(const f of ["vendor/three-r187.classic.js","settings.js","creatures.js","expedition-models.js","expedition-species.js","hybrid-motion.js","safari-models.js"]){
      await page.addScriptTag({url:pathToFileURL(path.join(root,f)).href});
    }
    await page.evaluate(()=>{
      const I=window.DinoIsland,T=window.FlightThree,scene=new T.Scene();
      const renderer=new T.WebGLRenderer({antialias:true});
      renderer.setSize(900,600);document.body.append(renderer.domElement);
      scene.background=new T.Color(0xb8d8dd);
      const camera=new T.PerspectiveCamera(42,1.5,.08,55);
      const light=new T.DirectionalLight(0xffe6bd,2.4);light.position.set(3,6,4);
      scene.add(new T.HemisphereLight(0xe1f0ff,0xb0a17c,2),light);
      const floor=new T.Mesh(new T.PlaneGeometry(80,80),new T.MeshStandardMaterial({color:0x85947a}));
      floor.rotation.x=-Math.PI/2;scene.add(floor);
      const visitor=I.createHugVisitor(T,scene,{ground:()=>0,walkable:()=>true,clearSight:()=>true});
      const player={x:0,z:0,yaw:0};
      window.studio={scene,T,visitor,player,renderer,camera,render(){renderer.render(scene,camera);}};
      visitor.start(player);
    });
    await page.waitForFunction(()=>window.DinoIsland.safariPackages.godzilla);
    const hug=await page.evaluate(()=>{
      const {scene,T,camera,visitor,player,render}=window.studio;
      const repeatedStart=visitor.start(player);
      camera.position.set(2.4,1.6,1.2);camera.lookAt(0,.95,-2);
      visitor.update(0,player);
      const group=scene.getObjectByName("Godzillasaurus hug visitor"),skin=group.getObjectByName("Godzillasaurus");
      const restHeight=skin.geometry.boundingBox.getSize(new T.Vector3()).y*skin.parent.scale.y;
      const startZ=group.position.z;
      for(let i=0;i<84;i++)visitor.update(1/60,player);
      render();
      return {repeatedStart,restHeight,sourceTriangles:skin.geometry.index.count/3,skinJoints:skin.skeleton.bones.length,startZ,hugZ:group.position.z,visible:group.visible};
    });
    await page.waitForTimeout(120);
    await page.evaluate(()=>window.studio.render());
    await page.screenshot({path:path.join(out,"godzilla-hug.jpg")});
    assert(!hug.repeatedStart && hug.visible && Math.abs(hug.restHeight-1.72)<.01 && hug.hugZ>hug.startZ+2);
    await page.evaluate(()=>{
      const {T,visitor,player,scene}=window.studio;
      for(let i=0;i<100;i++)visitor.update(1/60,player);
      const model=window.DinoIsland.makeCreature(T,"giganotosaurus",.5);
      model.setGroundSampler(()=>0);
      window.studio.model=model;scene.add(model.group);
    });
    await page.waitForFunction(()=>window.studio.model.mesh.name==="Giganotosaurus",{},{timeout:12000});
    await page.waitForFunction(()=>window.studio.model.mesh.material.map.image?.width);
    const giga=await page.evaluate(()=>{
      const {T,visitor,model,camera,render}=window.studio;
      for(let i=0;i<30;i++){model.group.position.z=i*.04;model.animate(i/60,2.4,"walk",0);}
      camera.position.set(12,5,8);camera.lookAt(0,2,0);render();
      const skull=model.mesh.skeleton.getBoneByName("skull").getWorldPosition(new T.Vector3()).toArray();
      return {visitorActive:visitor.active,skull,sourceTriangles:model.mesh.geometry.index.count/3,
        skinJoints:model.mesh.skeleton.bones.length,skinWidth:model.mesh.material.map.image.width};
    });
    await page.screenshot({path:path.join(out,"giganotosaurus.jpg")});
    assert(giga.skull.every(Number.isFinite) && giga.sourceTriangles===21504 && !giga.visitorActive);
    assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
    const field=await open(browser,root,{hash:"#inspect"});
    const island=field.page;
    await island.waitForFunction(()=>window.IslandInspection);
    const fieldScreens=[];
    for(const [key,image] of [["giganotosaurus","giganotosaurus-island"],["alphahybrid","indominus-island"],["deltacrest","distortus-island"]]){
      await island.evaluate(key=>{
        const inspect=window.IslandInspection;
        inspect.restart(42);
        const world=inspect.world();
        world.wildlife.residents.find(a=>a.id==="0,0/0:0").key=key;
        inspect.restore(world);
      },key);
      if(key==="giganotosaurus")await island.waitForFunction(()=>window.DinoIsland.safariPackages.giganotosaurus);
      await island.evaluate(()=>window.IslandInspection.face("0,0/0:0"));
      await island.mouse.click(683,384,{button:"right"});
      await island.waitForFunction(()=>window.IslandInspection.state().phase==="question");
      const state=await island.evaluate(()=>{
        const s=window.IslandInspection.state();
        return {seed:s.seed,id:s.encounter.actor,key:s.encounter.key,answer:s.encounter.answer,hint:s.encounter.hinted,
          focused:document.activeElement.id==="answer",renderer:window.IslandInspection.renderer().renderer};
      });
      assert.equal(state.key,key);
      assert.equal(state.answer,"");
      assert.equal(state.hint,false);
      assert.equal(state.focused,true);
      await island.screenshot({path:path.join(out,image+".jpg"),quality:88});
      fieldScreens.push(state);
    }
    assert.deepEqual(field.errors,[]);assert.deepEqual(field.remote,[]);
    fs.writeFileSync(path.join(out,"model-check.json"),JSON.stringify({browser:await browser.version(),viewport:[900,600],hug,giga,errors,remote,
      field:{setup:"Seed 42 first resident replaced through an inspected world record to reproduce each portrait",viewport:[1366,768],fieldScreens,errors:field.errors,remote:field.remote}},null,2));
    console.log(JSON.stringify({hug,giga,errors,remote}));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
