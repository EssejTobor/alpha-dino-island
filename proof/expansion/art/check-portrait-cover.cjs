"use strict";
// Reproduce one controlled wildlife crossing, then operate each controller through its real DOM.
// The copies differ only in game.js. The fixture, animals and game simulation are identical.
const assert=require("node:assert/strict");
const fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const {createHash}=require("node:crypto");
const {pathToFileURL}=require("node:url");
const build=path.resolve(__dirname,"../../.."),input=path.resolve(process.argv[2]||build);
const reference=require("./v040-portrait-reference.json"),files=Object.keys(reference.portableFiles);
const previous="d305e6c504466ddffe76cb1ffac50cc29a14178a";
const previousHash="d2af17aca6fffcb0d97d56e0191f7584f475f50badd3db6b2c11e81f7d10e09a";
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");

function installFixture(){
  const I=window.DinoIsland,make=I.makeWildlife,start=I.start,makeInterface=I.makeInterface;
  let wildlife,park,scene,camera,renderer,ui,T,subject,other,crossingStart;
  I.makeInterface=()=>{ui=makeInterface();return ui;};
  I.makeWildlife=(Three,stage,terrain)=>{park=terrain;wildlife=make(Three,stage,terrain);return wildlife;};
  I.start=(Three,render,stage,cam,resolution)=>{
    T=Three;renderer=render;scene=stage;camera=cam;
    return start(Three,render,stage,cam,resolution);
  };
  function prepareActor(actor,key,x,z,yaw){
    scene.remove(actor.group);
    actor.model.dispose();
    const model=I.makeCreature(T,key,.5);
    model.setGroundSampler?.(park.ground);
    Object.assign(actor,{key,model,group:model.group,position:model.group.position,spec:I.species[key],scale:1,
      active:true,state:"idle",speed:0,tick:0,animPhase:.28,yaw,home:{x,z},tutorial:false,goal:null,nextThink:60});
    scene.add(actor.group);actor.position.set(x,park.ground(x,z),z);actor.group.rotation.y=yaw;
    model.animate(0,0,actor.state,actor.animPhase);actor.group.updateMatrixWorld(true);
  }
  function prepare(s){
    const api=window.IslandInspection;api.restart(2197);
    subject=wildlife.actors[4];other=wildlife.actors[5];
    const sx=Math.sin(s.radial),sz=Math.cos(s.radial),target=new T.Vector3();
    for(const a of wildlife.actors){if(a!==subject && a!==other){a.active=false;a.group.visible=false;a.respawnAt=1000;}}
    prepareActor(subject,"deltacrest",s.x,s.z,s.yaw);
    prepareActor(other,"zuul",s.x+sx*s.cover+sz*s.along,s.z+sz*s.cover-sx*s.along,s.radial-Math.PI/2);
    // Both actors take a real simulation step. Zuul crosses Dad's sight line in a walking pose.
    other.state="wander";other.goal={x:other.position.x+Math.sin(other.yaw)*7,z:other.position.z+Math.cos(other.yaw)*7};
    other.speed=other.spec.walkSpeed;
    crossingStart=other.position.clone();
    const px=s.x+sx*s.distance,pz=s.z+sz*s.distance;
    if(!api.place(px,pz))return {invalid:"player footing"};
    for(let f=0;f<5;f++)wildlife.step(.025,.025*(f+1),{x:px,z:pz,yaw:0},10);
    scene.updateMatrixWorld(true);
    wildlife.point(subject,target);
    target.x+=Math.sin(subject.yaw)*s.aim;target.z+=Math.cos(subject.yaw)*s.aim;
    target.y+=.16;
    const dx=target.x-px,dz=target.z-pz,dy=target.y-park.ground(px,pz)-I.settings.eye;
    api.place(px,pz,Math.atan2(-dx,-dz),Math.atan2(dy,Math.hypot(dx,dz)));
    // Inspection placement precedes the next explore-frame HUD pass. Refresh the same live
    // HUD fields without advancing either animal between the matched A/B right clicks.
    ui.field(api.state().player,park.area(px,pz),true);ui.aim(wildlife.target(camera),camera,T);
    renderer.render(scene,camera);
    return {};
  }
  function atShot(){
    const api=window.IslandInspection,state=api.state();
    const pack=a=>({key:a.key,id:a.id,x:a.position.x,y:a.position.y,z:a.position.z,yaw:a.yaw,state:a.state});
    return {from:state.player,view:state.view,aim:api.aim(),subject:pack(subject),other:pack(other),
      crossingDistance:other.position.distanceTo(crossingStart),otherStart:crossingStart.toArray(),area:state.area};
  }
  function coverage(){
    const width=480,height=270;
    const target=new T.WebGLRenderTarget(width,height);
    const white=new T.MeshBasicMaterial({color:0xffffff,fog:false,toneMapped:false});
    const red=new T.MeshBasicMaterial({color:0xff0000,fog:false,toneMapped:false});
    const first=subject.model.mesh,second=other.model.mesh;
    const old=[first.material,second.material,first.layers.mask,second.layers.mask,camera.layers.mask,
      scene.background,renderer.getRenderTarget(),renderer.shadowMap.enabled];
    const mid=subject.position.clone();mid.y+=subject.spec.reachHeight*.65;mid.project(camera);
    const cutoff=(mid.y+1)*height/2;
    try{
      renderer.shadowMap.enabled=false;scene.background=new T.Color(0x000000);
      first.material=white;second.material=red;first.layers.set(24);second.layers.set(25);camera.layers.set(24);
      renderer.setRenderTarget(target);
      function render(){
        renderer.render(scene,camera);const pixels=new Uint8Array(width*height*4);
        renderer.readRenderTargetPixels(target,0,0,width,height,pixels);return pixels;
      }
      const alone=render();camera.layers.enable(25);const together=render();
      let total=0,covered=0,lower=0,lowerCovered=0;
      for(let p=0;p<width*height;p++){
        const i=p*4;
        if(alone[i+1]<128)continue;
        total++;const hidden=together[i]>128&&together[i+1]<32;
        if(hidden)covered++;
        if(Math.floor(p/width)<cutoff){lower++;if(hidden)lowerCovered++;}
      }
      return {total,covered,lower,lowerCovered,lowerOccludedFraction:lowerCovered/Math.max(1,lower),
        wholeOccludedFraction:covered/Math.max(1,total),resolution:[width,height]};
    }finally{
      first.material=old[0];second.material=old[1];first.layers.mask=old[2];second.layers.mask=old[3];
      camera.layers.mask=old[4];scene.background=old[5];renderer.setRenderTarget(old[6]);renderer.shadowMap.enabled=old[7];
      white.dispose();red.dispose();target.dispose();renderer.render(scene,camera);
    }
  }
  window.coverStudy={prepare,atShot,coverage};
}

function portable(parent,revision){
  const folder=path.join(parent,revision);fs.mkdirSync(folder);
  for(const file of files){const dest=path.join(folder,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(input,file),dest);}
  const controller=path.join(folder,"game.js");
  if(revision==="previous"){
    // This excerpt preserves the exact prior controller for a later offline rerun, including
    // after Git's unreferenced blobs expire. Verify all reconstructed bytes before loading it.
    const source=fs.readFileSync(controller,"utf8").replace(/\r\n/g,"\n");
    const prior=fs.readFileSync(path.join(__dirname,"prior-portrait-function.txt"),"utf8").replace(/\r\n/g,"\n");
    const before=source.indexOf("    function portraitVisibility("),after=source.indexOf("    function firstUnused(");
    assert.ok(before>0&&after>before);
    const baseline=source.slice(0,before)+prior+source.slice(after);assert.equal(hash(baseline),previousHash);
    fs.writeFileSync(controller,baseline);
  }
  const entry=path.join(folder,"index.html"),html=fs.readFileSync(entry,"utf8"),boot='<script defer src="boot.js"></script>';
  assert.ok(html.includes(boot));fs.writeFileSync(entry,html.replace(boot,'<script defer src="crossing.js"></script>\n  '+boot));
  fs.writeFileSync(path.join(folder,"crossing.js"),'('+installFixture.toString()+')();');
  return {folder,controllerSha256:hash(fs.readFileSync(controller))};
}
async function open(browser,parent,revision){
  const info=portable(parent,revision),context=await browser.newContext({offline:true,viewport:{width:1280,height:720},deviceScaleFactor:1});
  const page=await context.newPage(),errors=[],remote=[];
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});page.on("pageerror",e=>errors.push(String(e)));
  page.on("request",r=>{if(/^(https?|wss?):/i.test(r.url()))remote.push(r.url());});
  await page.clock.install({time:new Date("2026-12-03T12:00:00Z")});
  await page.clock.pauseAt(new Date("2026-12-03T12:00:10Z"));
  await page.goto(pathToFileURL(path.join(info.folder,"index.html")).href+"#inspect");
  assert.ok(await page.evaluate(()=>!!window.IslandInspection));
  return {...info,context,page,errors,remote,revision};
}
async function advance(page){await page.clock.fastForward(520);await page.clock.fastForward(520);}
async function clickButton(page,selector){
  const point=await page.locator(selector).evaluate(el=>{const b=el.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2];});
  await page.mouse.click(...point);
}
async function play(run,config,submitWith){
  const {page,revision}=run;
  const setup=await page.evaluate(s=>window.coverStudy.prepare(s),config);
  if(setup.invalid)return null;
  await page.mouse.move(640,360);
  const prepared=await page.evaluate(()=>window.coverStudy.atShot());
  if(prepared.aim?.key!=="deltacrest")return null;
  const initial=await page.screenshot({type:"jpeg",quality:90});
  await page.mouse.click(640,360,{button:"right"});await advance(page);
  const question=await page.evaluate(()=>{const s=IslandInspection.state();return {phase:s.phase,view:s.view,player:s.player,encounter:s.encounter,focused:document.activeElement.id,field:document.getElementById("answer").value};});
  assert.equal(question.phase,"question");assert.equal(question.encounter.key,"deltacrest");assert.equal(question.field,"");assert.equal(question.focused,"answer");
  const portrait=await page.screenshot({type:"jpeg",quality:90});
  const coverage=await page.evaluate(()=>window.coverStudy.coverage());
  await page.keyboard.press("d");
  const control=submitWith||(revision==="current"?"Enter":"OK");
  if(control==="Enter")await page.keyboard.press("Enter");else await clickButton(page,"#ok");
  await advance(page);
  assert.equal(await page.evaluate(()=>IslandInspection.state().phase),"result");
  await clickButton(page,"#continue");
  await page.clock.runFor(32);
  const returned=await page.evaluate(()=>{const s=IslandInspection.state();return {phase:s.phase,view:s.view,player:s.player,score:s.score,charms:s.charms};});
  assert.equal(returned.phase,"explore");assert.equal(returned.score,100);assert.equal(returned.charms,1);
  assert.deepEqual(returned.player,prepared.from);assert.deepEqual(returned.view,prepared.view);
  const returnImage=await page.screenshot({type:"jpeg",quality:90});
  return {prepared,question,coverage,control,returned,portrait,initial,returnImage};
}
async function main(){
  const changed=files.filter(file=>!fs.existsSync(path.join(input,file))||hash(fs.readFileSync(path.join(input,file)))!==reference.portableFiles[file]);
  if(changed.length){
    console.log("Reference only: this package differs from the recorded 0.4.0 procedural release in "+changed.join(", ")+".");
    console.log("The 0.4.0 comparison and its screenshots are preserved in portrait-crossing.json. Pass a matching portable folder to rerun it.");
    return;
  }
  const {chromium}=require(process.env.PLAYWRIGHT_MODULE||"playwright");
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),"alpha-portrait-crossing-"));
  const browser=await chromium.launch({channel:"msedge",headless:true});
  try{
    const old=await open(browser,temp,"previous"),current=await open(browser,temp,"current");
    const homes=[[-30,-97],[-37,-115],[-26,-111],[-40,-97],[-19,-110]];
    let best=null;
    search:for(const [x,z] of homes)for(const radial of [1.15,1.55,1.88,-1.3,2.16])for(const along of [.7,1.45,-.5]){
      const config={x,z,radial,along,cover:5.6,yaw:0,distance:14,aim:2.45};
      const a=await play(old,config);if(!a||a.coverage.lowerOccludedFraction<.08)continue;
      const b=await play(current,config);if(!b)continue;
      const improvement=a.coverage.lowerOccludedFraction-b.coverage.lowerOccludedFraction;
      if(!best||improvement>best.improvement)best={a,b,config,improvement};
      console.log(JSON.stringify({config,previous:a.coverage.lowerOccludedFraction,current:b.coverage.lowerOccludedFraction,improvement}));
      if(improvement>.19&&b.coverage.lowerOccludedFraction<.09)break search;
    }
    assert.ok(best&&best.improvement>.07,"A camera move did not clear enough lower-body pixels");
    const {a,b,config,improvement}=best;
    const withOk=await play(current,config,"OK");assert.ok(withOk);
    for(const run of [old,current]){assert.deepEqual(run.errors,[]);assert.deepEqual(run.remote,[]);}
    assert.deepEqual(a.prepared.from,b.prepared.from);
    for(const key of ["subject","other"]){const {id:oldId,...before}=a.prepared[key],{id:newId,...after}=b.prepared[key];assert.deepEqual(before,after);}
    const details=({prepared,question,coverage,control,returned})=>({prepared,question,coverage,control,returned});
    const record={release:reference.release,browser:browser.version(),entry:"file:// private portable copies, offline",seed:2197,config,portableManifest:"v040-portrait-reference.json",
      previousGameBlob:previous,previousSha256:old.controllerSha256,currentSha256:current.controllerSha256,
      fixture:"Only the copies receive a deterministic two-actor crossing and read-only matte measurement. game.js is untouched in each copy. Both take real wildlife steps and receive physical right clicks.",
      metric:"The renderer drew Distortus alone, then both animals, with their posed meshes depth-tested. Lower pixels are those below the projected point 65% of the way from the ground to torso height. The counts exclude terrain and HUD.",
      improvement,previous:details(a),current:details(b),currentOkRepeat:details(withOk),errors:[],remoteRequests:[]};
    const save=(name,buf)=>fs.writeFileSync(path.join(__dirname,name),buf);
    save("portrait-crossing-trail.jpg",b.initial);save("portrait-crossing-prior.jpg",a.portrait);save("portrait-crossing-current.jpg",b.portrait);save("portrait-crossing-return.jpg",b.returnImage);
    save("portrait-crossing.json",JSON.stringify(record,null,2)+"\n");
    console.log("Saved the two question views, trail position and measurements.");
  }finally{
    await browser.close();
    assert.equal(path.dirname(path.resolve(temp)),path.resolve(os.tmpdir()));assert.ok(path.basename(temp).startsWith("alpha-portrait-crossing-"));
    fs.rmSync(temp,{recursive:true,force:true});
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
