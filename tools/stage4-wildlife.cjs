"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {pathToFileURL}=require("node:url");
const {launch,root}=require("./browser.cjs");
const out=path.join(root,"proof","archive-update","wildlife");
async function main(){
  fs.mkdirSync(out,{recursive:true});
  const browser=await launch();
  try{
    const ctx=await browser.newContext({offline:true,viewport:{width:1024,height:680}});
    const page=await ctx.newPage(),errors=[],remote=[];
    page.on("pageerror",e=>errors.push(e.message));page.on("request",r=>{if(/^https?:/.test(r.url()))remote.push(r.url());});
    await page.goto(pathToFileURL(path.join(root,"README.md")).href);
    await page.setContent('<style>body{margin:0}</style>');
    const scripts=[...fs.readFileSync(path.join(root,"index.html"),"utf8").matchAll(/<script defer src="([^"]+)"/g)]
      .map(m=>m[1]).filter(s=>s!=="game.js" && s!=="boot.js");
    for(const file of scripts)await page.addScriptTag({url:pathToFileURL(path.join(root,file)).href});
    const fixture=JSON.parse(fs.readFileSync(path.join(root,"proof","stage-3","stage-3-offshore-world.json")));
    const report=await page.evaluate(f=>{
      const I=DinoIsland,T=FlightThree,park=I.makePark(T,new T.Scene(),f.seed);
      park.reset(f.seed,I.watershedAnchor(f.wildlife.regions));
      const book=I.makeResidentBook(park,f.seed,f.wildlife),before=JSON.stringify(f.wildlife.residents);
      const found=new Set(Array.from(book.records.values(),r=>r.key));
      const showcases={},used=new Set(),samples=[];
      function visit(x,z){
        park.stream(x,z);
        for(const c of park.activeChunks()){
          book.visit(c);used.add(c.key);
          for(const r of book.list(c.key))found.add(r.key);
        }
      }
      for(const [key,p] of Object.entries(park.watershed.showcase)){
        visit(p.x,p.z);
        const r=Array.from(book.records.values()).find(a=>a.key===key && a.homeX===p.x && a.homeZ===p.z);
        if(!r)throw Error("missing showcase "+key);
        showcases[key]={id:r.id,status:r.status,x:r.homeX,z:r.homeZ,depth:park.waterAt(p.x,p.z).depth};
      }
      const expected=Object.keys(I.species).filter(k=>I.species[k].enabled);
      for(let row=0;row<20 && found.size<expected.length;row++){
        for(let j=0;j<=32 && found.size<expected.length;j++){
          const x=(j-16)*144,z=(row%3===0?3+row:-row-2)*48;
          visit(x,z);
        }
      }
      const retained=JSON.stringify(f.wildlife.residents.map(r=>book.records.get(r.id)))===before;
      const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1024/680,.03,85);
      const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
      renderer.setSize(1024,680);document.body.append(renderer.domElement);
      scene.background=new T.Color(0x648c91);
      const sun=new T.DirectionalLight(0xffe4b8,2.2);sun.position.set(3,6,5);scene.add(sun,new T.HemisphereLight(0xeeffff,0x9b8570,2));
      let maxIdle=0,maxIdleBytes=0;
      for(const [name] of [...I.watershedLand,...I.watershedSwimmers,["Indoraptor"]]){
        const k=name.toLowerCase(),s=I.species[k],m=I.makeCreature(T,k,.55);
        if(!m.mesh.skeleton.getBoneByName("skull"))throw Error("Missing skull "+k);
        m.setGroundSampler?.(()=>0);m.animate(.3,.6,s.aquatic?"swim":"wander",.1);m.group.updateMatrixWorld(true);
        const box=new T.Box3().setFromObject(m.group,true);
        if(!box.min.toArray().concat(box.max.toArray()).every(Number.isFinite))throw Error("invalid mesh "+k);
        samples.push({k,triangles:m.mesh.geometry.index.count/3,bounds:box.getSize(new T.Vector3()).toArray()});
        m.dispose();const c=I.expeditionCacheStats();maxIdle=Math.max(maxIdle,c.idle);maxIdleBytes=Math.max(maxIdleBytes,c.idleBytes);
      }
      const v=new T.Vector3(),weights=Object.fromEntries(I.watershedSwimmers.map(([k])=>[k.toLowerCase(),{minBed:Infinity,minSurface:Infinity}]));
      for(const r of book.records.values()){
        if(!weights[r.key])continue;
        const n=weights[r.key];if(n.done)continue;
        const spec=I.species[r.key],model=I.makeCreature(T,r.key,.5);
        const group=model.group,a={record:{...r},spec,group,model,position:group.position,yaw:r.yaw,key:r.key,scale:1,tick:0,animPhase:0};
        park.stream(r.homeX,r.homeZ);I.wakeSwimmer(park,a);
        for(let frame=0;frame<180;frame++){
          I.swim(park,a,.16,frame*.16,{x:0,y:0,z:0});
          group.updateMatrixWorld(true);
          for(let i=0;i<model.mesh.geometry.attributes.position.count;i+=17){
            model.mesh.localToWorld(model.mesh.getVertexPosition(i,v));
            const water=park.waterAt(v.x,v.z);
            n.minBed=Math.min(n.minBed,v.y-water.bed);n.minSurface=Math.min(n.minSurface,water.surface-v.y);
          }
        }
        model.dispose();n.done=true;
      }
      const waterInteractions={};
      const actorScene=new T.Scene(),live=I.makeWildlife(T,actorScene,park);
      for(const key of ["sarcosuchus","diplocaulus"]){
        const at=park.watershed.showcase[key];park.stream(at.x,at.z);
        const observer={x:at.x,y:park.waterAt(at.x,at.z).surface-1,z:at.z+5,yaw:0,piloting:true,diving:true};
        live.reset(f.seed,observer,f.wildlife);
        const a=live.actors.find(a=>a.key===key && a.id===showcases[key].id);
        if(!a)throw Error("Missing active resident "+key);
        for(let i=0;i<24;i++)live.step(1/60,10+i/60,observer,Infinity);
        camera.position.copy(a.position);camera.position.z+=4;
        camera.lookAt(a.position);camera.updateMatrixWorld(true);actorScene.updateMatrixWorld(true);
        const exact=live.target(camera,true),hover=live.target(camera,true,true);
        waterInteractions[key]={id:a.id,exact:exact?.object.id || null,hover:hover?.object.id || null,observed:live.discovered.has(key)};
      }
      window.waterShot=(key)=>{
        for(const obj of [...scene.children])if(obj.userData.photo){scene.remove(obj);obj.userData.photo.dispose();}
        const m=I.makeCreature(T,key,.5);m.group.userData.photo=m;scene.add(m.group);m.animate(1,.8,"swim",0);
        m.group.updateMatrixWorld(true);const l=I.species[key].length;
        camera.position.set(l*1.40,l*(key==="diplocaulus"?.94:.51),l*.47);camera.lookAt(0,0,0);renderer.render(scene,camera);
      };
      return {expected:expected.length,generated:found.size,missing:expected.filter(k=>!found.has(k)),sampledChunks:used.size,retained,
        valid:I.validateResidents(book.encode([])),showcases,waterInteractions,samples,weights,maxIdle,maxIdleBytes,cache:I.expeditionCacheStats()};
    },fixture);
    for(const k of ["sarcosuchus","diplocaulus"]){await page.evaluate(k=>waterShot(k),k);await page.screenshot({path:path.join(out,k+".jpg"),quality:90});}
    Object.assign(report,{browser:browser.version(),errors,remote});
    fs.writeFileSync(path.join(out,"roster.json"),JSON.stringify(report,null,2)+"\n");
    const {sarcosuchus,diplocaulus}=report.waterInteractions;
    assert.equal(sarcosuchus.exact,sarcosuchus.id);assert.equal(sarcosuchus.hover,sarcosuchus.id);
    assert.equal(diplocaulus.exact,null);assert.equal(diplocaulus.hover,null);assert.equal(diplocaulus.observed,true);
    assert.equal(report.expected,82);assert.equal(report.generated,report.expected);
    assert.ok(report.retained && report.valid);assert.equal(report.samples.length,42);
    assert.ok(report.maxIdle<=report.cache.idleLimit && report.maxIdleBytes<=report.cache.byteLimit);
    for(const [k,water] of Object.entries(report.weights)){
      assert.ok(water.minBed>=-.03 && water.minSurface>=-.03,k+" water clearance "+JSON.stringify(water));
    }
    assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);console.log("PASS",report.generated,"species,",report.sampledChunks,"streamed chunks,",report.samples.length,"new rigs,",report.cache);
  }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
