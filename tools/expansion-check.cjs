"use strict";

// Run with local Playwright: node tools/expansion-check.cjs
// trail | portable | travel | performance | gallery | ready | smoke | freeze
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { root, proof, launch, open } = require("./browser.cjs");
const { observeGrid, TrailGrid, MouseDriver, distance, point, phaseIsEncounter } = require("./expansion-navigation.cjs");
const manifest = require("./playable-files.cjs");
const mode = process.argv[2] || "trail", seed = Number(process.env.ISLAND_TRAIL_SEED || 72048) >>> 0;
const evidence = path.join(proof,"expansion"), viewport = {width:1280,height:720};
const real = [
  "Ankylosaurus","Brachiosaurus","Carnotaurus","Diplodocus","Edmontosaurus","Falcarius","Giganotosaurus",
  "Heterodontosaurus","Iguanodon","Jobaria","Kentrosaurus","Lambeosaurus","Maiasaura","Nigersaurus",
  "Ornithomimus","Parasaurolophus","Qianzhousaurus","Rajasaurus","Spinosaurus","Stegosaurus","Triceratops",
  "Tyrannosaurus rex","Utahraptor","Velociraptor","Wendiceratops","Xenoceratops","Yutyrannus","Zuul"
];
const fictional = ["Indominus rex","Distortus rex"];
const six = ["Arrival Camp","Visitor Plaza","Fern Valley","Predator Marsh","Floodplain Delta","Redcliff Pass"];
const expeditionStops = [
  ["Park gate",0,30],["Visitor Plaza",-31,3],["Western fork",-41,-19],["Plaza boardwalk",-52,-34],
  ["Delta approach",-53,-62],["Reed boardwalk",-47,-88],["Floodplain Delta",-35,-103],
  ["Water tower",-12,-112],["Delta ridge",48,-92],["East ridge",67,-65],["Marsh return",59,-39],
  ["Predator Marsh",45,-12],["Northern trail",29,-35],["Fern Valley",7,-50],["Fern clearing",-20,-47],
  ["Pass approach",-46,-52],["Red-rock trail",-67,-56],["Redcliff arch",-83,-67],
  ["Redcliff Pass",-105,-78],["Pass overlook",-107,-98],["High return",-81,-108],
  ["Delta descent",-57,-113],["Herd clearing",-35,-103]
];
const finalReturn = [["Delta boardwalk",-47,-88],["South trail",-53,-62],["Plaza boardwalk",-52,-34],
  ["Visitor Plaza",-31,3],["Park gate",0,30],["Arrival Camp",0,48]];
const forestLoop = [["Western saddle",-124,-113],["Sunbreak Clearing",-153,-126],
  ["Canopy Trail",-188,-131],["Forest return",-185,-107],["Forest junction",-148,-102]];
const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/-$/,"");
const clamp = (v,lo,hi) => Math.max(lo,Math.min(hi,v));
const phase = (p,name,timeout=24000) => p.waitForFunction(n=>document.body.dataset.phase===n,name,{timeout});
const state = p => p.evaluate(()=>window.IslandInspection.state());
const stats = s => ({score:s.score,health:s.health,charms:s.charms,streak:s.streak});
const put = (file,data) => {fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,JSON.stringify(data,null,2)+"\n");};
const started=Date.now();
let temp, portable, staged, browser, session, stage="Start";
const report={mode,seed,platform:process.platform+" "+os.release(),checks:[]};
function passed(name,detail) {report.checks.push({name,detail});console.log("PASS",name);}

function prepare() {
  temp=fs.mkdtempSync(path.join(os.tmpdir(),"adi-expansion-check-"));
  portable=path.join(temp,"portable expedition"); staged=path.join(temp,"captures");
  fs.mkdirSync(staged);
  if(mode==="gallery") return;
  fs.mkdirSync(portable);
  const source=process.env.ISLAND_PORTABLE_SOURCE ? path.resolve(process.env.ISLAND_PORTABLE_SOURCE) : root;
  const reference=process.env.ISLAND_PORTABLE_REFERENCE
    ? JSON.parse(fs.readFileSync(path.resolve(process.env.ISLAND_PORTABLE_REFERENCE),"utf8")).portableFiles : null;
  const hashes={};
  for(const relative of reference ? Object.keys(reference) : manifest) {
    const src=path.resolve(source,relative), dest=path.resolve(portable,relative);
    assert.ok(!path.isAbsolute(relative) && !path.relative(source,src).startsWith("..") && !path.relative(portable,dest).startsWith(".."));
    fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(src,dest);
    hashes[relative]=crypto.createHash("sha256").update(fs.readFileSync(dest)).digest("hex");
    if(reference) assert.equal(hashes[relative],reference[relative],"Archived portable file changed: "+relative);
  }
  if(process.env.ISLAND_EXPECT_HASHES) {
    report.expectedSha256Prefixes={};
    for(const item of process.env.ISLAND_EXPECT_HASHES.split(",")) {
      const [file,prefix]=item.trim().split("=");
      assert.ok(Object.hasOwn(hashes,file) && /^[a-f0-9]{12,64}$/i.test(prefix),"Invalid runtime hash pin "+item);
      assert.ok(hashes[file].startsWith(prefix.toLowerCase()),"Portable copy differs from the approved "+file+" revision");
      report.expectedSha256Prefixes[file]=prefix.toLowerCase();
    }
  }
  if(process.env.ISLAND_EXPECT_PACKAGE_SIZE) assert.equal(Object.keys(hashes).length,Number(process.env.ISLAND_EXPECT_PACKAGE_SIZE));
  report.portableFiles=hashes;console.log("Private playable",portable);
}
function cleanup() {
  if(!temp || !fs.existsSync(temp)) return;
  const target=path.resolve(temp), parent=path.resolve(os.tmpdir());
  const stat=fs.lstatSync(target);
  assert.equal(path.dirname(target).toLowerCase(),parent.toLowerCase());
  assert.match(path.basename(target),/^adi-expansion-check-[A-Za-z0-9]{6}$/);
  assert.ok(stat.isDirectory() && !stat.isSymbolicLink());
  fs.rmSync(target,{recursive:true,force:true});
}
async function fresh(engine,options={},directory=portable) {
  if(browser) await browser.close();
  process.env.ISLAND_BROWSER=engine;process.env.ISLAND_HEADED="0";
  browser=await launch();session=await open(browser,directory,{...options,init:()=>{
    // Record title visibility on the page's navigation clock, before the test
    // driver has polled for the first time. This observer changes no game state.
    window.__expansionTitleTiming=new Promise(resolve=>{
      const observer=new MutationObserver(()=>{
        if(document.body?.dataset.phase!=="title") return;
        observer.disconnect();
        const titleShownMs=Math.round(performance.now());
        requestAnimationFrame(()=>requestAnimationFrame(frame=>resolve({titleShownMs,afterTitleFrameMs:Math.round(frame)})));
      });
      observer.observe(document,{subtree:true,attributes:true,attributeFilter:["data-phase"]});
    });
  }});
  session.page.setDefaultTimeout(18000);
  await session.page.waitForFunction(()=>["title","error"].includes(document.body.dataset.phase),null,{timeout:35000});
  if(await session.page.locator("body").getAttribute("data-phase")==="error") {
    throw Error(session.errors.join("\n") || await session.page.locator("#error-message").textContent());
  }
  session.readyMs=Date.now()-session.start;
  session.titleTiming=await session.page.evaluate(()=>window.__expansionTitleTiming);
  return session.page;
}
async function begin(p) {
  await p.locator("#start").click();await phase(p,"arrival");await p.locator("#skip").click();await phase(p,"explore");
}
async function capture(p,relative) {
  const file=path.join(staged,relative);fs.mkdirSync(path.dirname(file),{recursive:true});
  await p.screenshot({path:file,type:"jpeg",quality:86,timeout:30000});return relative.replaceAll("\\","/");
}
function isolate() {
  assert.deepEqual(session.remote,[],"Attempted remote request");assert.deepEqual(session.errors,[],"Browser or resource error");
  return {localRequests:session.requests.length,remote:session.remote,errors:session.errors};
}
async function blank(p) {
  const b=await p.locator("#answer").evaluate(n=>({tag:n.tagName,focused:n===document.activeElement,
    value:n.value,placeholder:n.getAttribute("placeholder")||""}));
  assert.deepEqual(b,{tag:"INPUT",focused:true,value:"",placeholder:""});
  assert.ok(await p.locator("#answer-label").isVisible());assert.equal(await p.locator("#hint-line").isVisible(),false);
  return b;
}
async function leaveResult(p,method) {
  if(method==="keyboard") {
    await p.waitForFunction(()=>!document.querySelector("#continue").disabled && document.activeElement.id==="continue");
    await p.keyboard.press("Enter");
  } else await p.locator("#continue").click();
  await phase(p,"explore");
}
async function readiness(p,strict=true) {
  const data=await p.evaluate(()=>{const I=window.IslandInspection;return {specs:I.specs,habitats:I.habitats,
    map:window.DinoIsland.parkMap?.bounds||null,pace:I.state().pace,renderer:I.renderer()};});
  if(strict) {
    assert.deepEqual(Object.values(data.specs).filter(s=>!s.fictional).map(s=>s.name).sort(),[...real].sort());
    assert.deepEqual(Object.values(data.specs).filter(s=>s.fictional).map(s=>s.name).sort(),[...fictional].sort());
    assert.deepEqual([...new Set(real.map(s=>s[0]))].sort(),[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"]);
    assert.ok(await p.locator("#pace").count(),"Parent pace selector");
  }
  return data;
}

async function singleExpedition(smoke=false) {
  const p=await fresh("msedge",{hash:"#inspect",viewport});report.readyMs=session.readyMs;report.titleTiming=session.titleTiming;report.browser=browser.version();
  const meta=await readiness(p,!smoke), specs=meta.specs;
  report.renderer=meta.renderer;report.viewport=viewport;
  await begin(p);
  // Seed selection precedes the first movement. The remaining inspection calls only read.
  await p.evaluate(value=>{
    window.IslandInspection.restart(value);
    window.__expansionHits=[];
    document.addEventListener("mousedown",event=>{
      if(event.button!==2 || !event.isTrusted || event.target.id!=="view") return;
      const d=window.IslandInspection;window.__expansionHits.push({aim:d.aim(),time:d.state().time});
    },true);
  },seed);
  const driver=new MouseDriver(p,report);let s=await driver.sample();
  assert.equal(s.seed,seed);assert.deepEqual([s.player.x,s.player.z],[0,48]);
  const grid=await p.evaluate(observeGrid);driver.grid=new TrailGrid(grid);
  if(!smoke) {assert.equal(grid.clipped,false);assert.ok(grid.connectedSquareMetres>=28832);assert.deepEqual(Object.keys(grid.regions).sort(),[...six].sort());}
  report.reachability={oneMetreCells:grid.connectedSquareMetres,areas:grid.regions,invalidHomes:grid.invalidHomes,clipped:grid.clipped};
  report.images=[];report.checkpoints=[];report.repeatEncounters=0;
  const found=new Set(), preShots=new Map(), cooldown=new Map();
  let encounterNumber=0, consumedShot=0, lastLog=0, lastDiscovery=Date.now(), currentGoal=null;
  const missed=new Map();
  driver.onObservation=snapshot=>{
    if(session.errors.length) throw Error(session.errors.join("\n"));
    if(Date.now()-lastLog<5500) return;
    lastLog=Date.now();
    const info={stage,wanted:currentGoal,found:[...found],player:snapshot.player,
      phase:snapshot.phase,time:snapshot.time,health:snapshot.health,aim:snapshot.aim,held:snapshot.walking,
      actors:snapshot.actors.map(a=>({key:a.key,id:a.id,...point(a),visible:a.visible,state:a.state,resolved:a.resolved}))};
    put(path.join(temp,"observation.json"),info);
    if(found.size && Date.now()-lastDiscovery>180000) throw Error("No new discovery for three minutes: "+JSON.stringify(info));
  };
  async function outdoor(cue,a) {
    if(smoke || preShots.has(a.key) || found.has(a.key)) return;
    const file="encounters/"+slug(specs[a.key].name)+"-trail.jpg";
    await capture(p,file);
    preShots.set(a.key,{file,time:cue.time,actor:a.id,state:a.state,range:+distance(cue.player,a).toFixed(1)});
  }
  async function answer() {
    await driver.hold(false);await phase(p,"question");
    const before=await driver.sample(), e=before.encounter, spec=specs[e.key];
    assert.ok(spec);assert.ok(before.actors.some(a=>a.id===e.actor),"Question animal must remain in the population");
    assert.equal(e.hinted,false);assert.ok(!e.automatic,"A question opened without a deliberate right-click");
    const shots=await p.evaluate(()=>({total:window.__expansionHits.length,last:window.__expansionHits.at(-1)}));
    assert.ok(shots.total>consumedShot);assert.equal(shots.last.aim?.id,e.actor);consumedShot=shots.total;
    const field=await blank(p);
    const prompt=await p.locator("#encounter").innerText();
    assert.ok(!prompt.toLowerCase().includes(spec.name.toLowerCase()),"Name visible before any hint");
    const first=!found.has(e.key), submit=encounterNumber++%2?"OK":"Enter", letter=spec.name[0].toUpperCase();
    assert.equal(letter,spec.letter);
    const tag=slug(spec.name), entry={name:spec.name,key:e.key,letter,fictional:!!spec.fictional,
      encounter:e.id,actor:e.actor,trustedRightClick:consumedShot,area:before.area,position:point(before.player),blank:field,submit};
    if(!smoke && spec.name==="Indominus rex" && !report.rejectedIndominusA && before.health>=2) {
      await p.keyboard.press("a");assert.equal(await p.locator("#answer").inputValue(),"A");
      await p.keyboard.press("Enter");await phase(p,"result");
      const bitten=await state(p);
      assert.equal(bitten.charms,before.charms);assert.equal(bitten.score,before.score);
      assert.equal(bitten.health,before.health-1);assert.ok(!bitten.actors.find(a=>a.id===e.actor).charmed);
      assert.match(await p.locator("#result-detail").textContent(),/starts with I\./);
      report.rejectedIndominusA={letter:"A",before:stats(before),after:stats(bitten),
        area:before.area,actor:e.actor,trustedRightClick:consumedShot,
        result:await capture(p,"encounters/indominus-rex-wrong-a.jpg")};
      console.log("REJECTED A",spec.name,before.area);
      await leaveResult(p,"keyboard");await driver.center();
      report.rejectedIndominusA.returnToTrail="keyboard";
      preShots.delete(e.key);
      return;
    }
    if(first && !smoke) {
      entry.question=await capture(p,"encounters/"+tag+"-question.jpg");
      const t=preShots.get(e.key);if(t) entry.trail=t;
    }
    await p.keyboard.press(letter.toLowerCase());
    assert.equal(await p.locator("#answer").inputValue(),letter);
    assert.equal((await state(p)).phase,"question");
    if(submit==="Enter") await p.keyboard.press("Enter");else await p.locator("#ok").click();
    await phase(p,"result");
    const result=await driver.sample();
    assert.equal(await p.locator("#result-name").textContent(),spec.name);
    assert.equal(result.charms,before.charms+1);assert.ok(result.health>=before.health);
    assert.ok(result.actors.some(a=>a.id===e.actor && a.charmed));
    if(spec.fictional) assert.match(await p.locator("#result").innerText(),/fictional/i);
    if(first && !smoke) {
      await p.waitForTimeout(230);
      entry.result=await capture(p,"encounters/"+tag+"-result.jpg");
    }
    entry.points=result.score-before.score;entry.score=result.score;entry.simulationSeconds=+result.time.toFixed(2);
    if(first) {report.images.push(entry);found.add(e.key);lastDiscovery=Date.now();console.log("CHARMED",found.size,spec.name,before.area);}
    else report.repeatEncounters++;
    entry.returnToTrail=spec.name==="Indominus rex"?"keyboard":spec.name==="Distortus rex"?"mouse":submit==="Enter"?"keyboard":"mouse";
    await leaveResult(p,entry.returnToTrail);await driver.center();
    const returned=await driver.sample();
    assert.ok(distance(returned.player,before.player)<0.05,"Continue moved the player");
    if(first && !smoke) put(path.join(temp,"trail-progress.json"),{found:[...found],latest:entry,position:point(returned.player),areas:report.areas});
  }
  async function attempt(a) {
    const fired=await driver.lock(a.id,outdoor);
    if(fired){await answer();return true;}
    missed.set(a.id,(missed.get(a.id)||0)+1);cooldown.set(a.id,Date.now()+4500);return false;
  }
  async function react(snapshot) {
    assert.ok(!phaseIsEncounter(snapshot),"Question opened between right-clicks at "+JSON.stringify(point(snapshot.player)));
    if(snapshot.phase!=="explore") return false;
    const animals=snapshot.actors.filter(a=>!a.resolved && a.visible && (cooldown.get(a.id)||0)<Date.now() &&
      ((!found.has(a.key) && distance(a,snapshot.player)<clamp((specs[a.key].length||5)*0.92,9.5,18)) ||
      (specs[a.key].predator && distance(a,snapshot.player)<12)));
    animals.sort((a,b)=>distance(a,snapshot.player)-distance(b,snapshot.player));
    return animals[0] ? attempt(animals[0]) : false;
  }
  async function approach(a) {
    return p.evaluate(({id,tries})=>{
      const I=window.IslandInspection,s=I.state(),a=s.actors.find(o=>o.id===id && o.active);
      if(!a) return null;
      const spec=I.specs[a.key],r=Math.max(5.8,Math.min(17.5,spec.length*0.95));
      const target=[a.x,a.y+spec.height,a.z];
      const views=[];
      for(const radius of [r,r*.80,r*1.18]) for(let k=0;k<20;k++) {
        const theta=a.yaw+k*Math.PI/10;
        const x=a.x+Math.sin(theta)*radius,z=a.z+Math.cos(theta)*radius;
        if(!I.walkable(x,z,.68))continue;
        if(!I.sight([x,I.ground(x,z)+1.35,z],target))continue;
        const travel=Math.hypot(x-s.player.x,z-s.player.z);
        // The side of the animal gives its profile space, and keeps the camera
        // outside the torso even for very tall, slow-moving species.
        const rearPenalty=Math.max(0,-Math.cos(theta-a.yaw))**3*5;
        const frontPenalty=Math.max(0,Math.cos(theta-a.yaw))**4*2.2;
        views.push({x,z,rank:travel+rearPenalty+frontPenalty});
      }
      views.sort((x,y)=>x.rank-y.rank);
      return views[Math.min(views.length-1,(tries%5)*3)] || null;
    },{id:a.id,tries:missed.get(a.id)||0});
  }
  async function checkpoint(name,x,z) {
    stage="Walking to "+name;const goal={x,z};currentGoal={name,x,z};let tries=0;
    while(++tries<36) {
      const status=await driver.go(goal,react);
      if(status==="arrived") break;
      assert.ok(Date.now()-started<30*60*1000,"Expedition time budget");
    }
    s=await driver.sample();assert.ok(distance(s.player,goal)<8,"Failed to reach "+name);
    report.checkpoints.push({name,area:s.area,position:point(s.player),simSeconds:+s.time.toFixed(2)});
    console.log("WALKED",name,found.size);
  }
  await driver.shoot();await answer();
  if(smoke) {await checkpoint("North gate",0,30);await checkpoint("Plaza fork",-4,16);return;}
  await p.locator("#map-button").click();await phase(p,"paused");
  const tracker=p.locator("#track-sighting");
  assert.ok(await tracker.isVisible(),"Parent field guide is available");
  await tracker.click();
  if((await state(p)).phase==="paused") await p.locator("#resume").click();
  await phase(p,"explore");
  for(const stop of expeditionStops) {
    await checkpoint(...stop);
    if(stop[0]==="Pass overlook" && meta.habitats.forestCanopy) {
      for(const forestStop of forestLoop) await checkpoint(...forestStop);
    }
  }
  let sweep=0;
  const sweeps=[[-12,-112],[-93,-83],[-23,-12],[44,3],[5,-51],[-41,-34]];
  const expected=Object.keys(specs).length;
  while(found.size<expected) {
    assert.ok(Date.now()-started<30*60*1000,"Thirty-minute normal-input walking budget; found "+found.size);
    stage="Finding remaining animals ("+found.size+"/"+expected+")";
    s=await driver.sample();
    if(await react(s)) continue;
    const candidates=s.actors.filter(a=>!a.resolved && (cooldown.get(a.id)||0)<Date.now());
    candidates.sort((a,b)=>Number(found.has(a.key))-Number(found.has(b.key)) || distance(s.player,a)-distance(s.player,b));
    const next=candidates[0];
    if(!next) {
      const [x,z]=sweeps[sweep++%sweeps.length];
      await driver.go({x,z},react,5.5);continue;
    }
    currentGoal={id:next.id,key:next.key,...point(next)};
    const range=distance(s.player,next);
    if(next.visible && range>=3.6 && range<22 && await attempt(next)) continue;
    const look=await approach(next);
    if(!look) {cooldown.set(next.id,Date.now()+9000);continue;}
    const status=await driver.go(look,react,6.0);
    if(status==="arrived" && !found.has(next.key)) {
      const arrived=await driver.sample(), actor=arrived.actors.find(a=>a.id===next.id && !a.resolved);
      if(actor && actor.visible) await attempt(actor);
      else {missed.set(next.id,(missed.get(next.id)||0)+1);cooldown.set(next.id,Date.now()+3000);}
    }
  }
  for(const stop of finalReturn) await checkpoint(...stop);
  s=await driver.sample();
  assert.equal(s.area,"Arrival Camp");assert.deepEqual([...new Set(report.areas.map(a=>a.name))].sort(),[...six].sort());
  assert.deepEqual(report.images.filter(a=>!a.fictional).map(a=>a.name).sort(),[...real].sort());
  assert.deepEqual(report.images.filter(a=>a.fictional).map(a=>a.name).sort(),[...fictional].sort());
  assert.deepEqual([...new Set(report.images.filter(a=>!a.fictional).map(a=>a.letter))].sort(),[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"]);
  assert.equal(grid.invalidHomes.length,0);
  assert.deepEqual([...s.discovered].sort(),[...found].sort());
  assert.ok(report.rejectedIndominusA,"The old A answer must fail for Indominus rex");
  await p.locator("#map-button").click();await phase(p,"paused");await p.locator("#open-notebook").click();
  assert.ok(await p.locator("#notebook-pages").isVisible());
  const namesFrom=async id=>(await p.locator(id).textContent()).split(" · ").sort();
  assert.deepEqual(await namesFrom("#real-list"),[...real].sort());
  assert.deepEqual(await namesFrom("#fiction-list"),[...fictional].sort());
  assert.equal(await p.locator("#discovery-count").textContent(),"30 / 30 discovered");
  report.notebook={discovered:s.discovered.length,real:real.length,fictional:fictional.length,
    capture:await capture(p,"completed-field-notebook.jpg")};
  await p.locator("#resume").click();await phase(p,"explore");
  report.final=stats(s);report.simulationSeconds=+s.time.toFixed(2);
  report.states=[...driver.seenStates].sort();report.metresWalked=+report.metresWalked.toFixed(1);
  for(const m of Object.values(report.wildlifeMotion)) for(const k of ["maxSpeed","maxGrade","walkingMetres"]) m[k]=+m[k].toFixed(3);
  passed("All 28 real dinosaurs and two labeled fictional animals in one ordinary-input expedition",
    {real:28,fictional:2,realLetters:"ABCDEFGHIJKLMNOPQRSTUVWXYZ",maximumLive:report.maximumActiveAnimals});
  passed("Six signed areas and a return to the physical camp pad",{arrived:point(s.player),checkpoints:report.checkpoints.length});
  const imageRoot="../proof/expansion/";
  const rows=["# Encounters on the expanded island","",
    "This automated playthrough steered and walked with ordinary mouse input in offline Windows Edge. Every picture comes from the same seeded expedition. The question captures show the blank field before typing. The result captures show the name after a letter key and Enter or OK.","",
    "| Letter | Animal | Kind | Place | Player view | Answer result |","| --- | --- | --- | --- | --- | --- |"];
  for(const a of [...report.images].sort((a,b)=>a.name.localeCompare(b.name))) rows.push(
    "| "+a.letter+" | "+a.name+" | "+(a.fictional?"Fictional":"Real dinosaur")+" | "+a.area+" | [Blank question]("+imageRoot+a.question+")"+(a.trail?" · [Approach]("+imageRoot+a.trail.file+")":"")+" | [Correct answer]("+imageRoot+a.result+") |");
  rows.push("","The completed field notebook records all 30. On an earlier sighting in this expedition, entering A for Indominus rex cost one heart. Its later I answer earned the charm. [Field notebook]("+imageRoot+report.notebook.capture+") · [Rejected A]("+imageRoot+report.rejectedIndominusA.result+")");
  fs.writeFileSync(path.join(staged,"encounters.md"),rows.join("\n")+"\n");
}

async function portableLaunches() {
  report.contexts=[];
  for(const [engine,submit] of [["msedge","Enter"],["chrome","OK"]]) {
    stage="Cold direct-file launch in "+engine;
    const directory=path.join(temp,engine+" cold copy");fs.cpSync(portable,directory,{recursive:true});
    const p=await fresh(engine,{viewport:{width:1366,height:768}},directory);
    const time=session.readyMs, version=browser.version();await begin(p);
    const size=p.viewportSize(), cx=size.width/2, cy=size.height/2;
    await p.mouse.click(cx,cy,{button:"right"});await phase(p,"question");const field=await blank(p);
    await capture(p,engine+"-blank-raptor.jpg");
    await p.keyboard.press("v");
    assert.equal(await p.locator("#answer").inputValue(),"V");
    assert.equal(await p.locator("body").getAttribute("data-phase"),"question");
    await capture(p,engine+"-typed-raptor.jpg");
    if(submit==="Enter") await p.keyboard.press("Enter");else await p.locator("#ok").click();
    await phase(p,"result");assert.equal(await p.locator("#result-name").textContent(),"Velociraptor");
    const returnToTrail=submit==="Enter"?"keyboard":"mouse";
    await leaveResult(p,returnToTrail);
    assert.equal(await p.locator("#score").textContent(),"100");
    await p.mouse.move(cx,cy);await p.mouse.down();await p.waitForTimeout(370);await p.mouse.up();
    const outcome={engine,version,entry:session.url,titleMs:time,titleTiming:session.titleTiming,newProfile:true,field,submit,returnToTrail,score:100,...isolate()};
    report.contexts.push(outcome);passed(engine+" cold portable copy, first answer and return to the trail",outcome);
  }
}

async function setOption(p,id,value) {
  await p.locator("#pause").click();await phase(p,"paused");
  await p.locator("#"+id).selectOption(value);
  await p.locator("#resume").click();await phase(p,"explore");
  const v=p.viewportSize();await p.mouse.move(v.width/2,v.height/2);
}
async function reset(p,seedValue=seed) {
  await p.evaluate(v=>window.IslandInspection.restart(v),seedValue);await phase(p,"explore");
}
async function travelChecks() {
  const p=await fresh("msedge",{hash:"#inspect",viewport});
  report.browser=browser.version();await readiness(p);await begin(p);
  await setOption(p,"quality","low");report.quality="low";
  report.setup="Each pace starts from the same prepared camera position and uses a real held left mouse button. Collision and predator contact use separate prepared starting positions.";
  const lane={x:-30,z:-104,yaw:-Math.PI/2};
  report.lane={...lane,metres:50};
  const laneOK=await p.evaluate(l=>{const d=window.IslandInspection;for(let i=0;i<=104;i++)if(!d.walkable(l.x+i/2,l.z,.55))return false;return true;},lane);
  assert.ok(laneOK,"Survey levee must be clear for both paces");
  report.measurements=[];
  for(const [pace,expected] of [["expedition",6.5],["stroll",3.85]]) {
    stage="Measuring 50 m at "+pace;
    await reset(p);await setOption(p,"pace",pace);
    assert.ok(await p.evaluate(l=>window.IslandInspection.place(l.x,l.z,l.yaw,0),lane));
    const initial=await state(p);assert.equal(initial.pace,pace);assert.equal(initial.walkSpeed,expected);
    await p.evaluate(x=>{
      window.__expTravel=new Promise((resolve,reject)=>{
        const d=window.IslandInspection, start=performance.now();let prev,first;
        function observe(now) {
          const s=d.state(), current={x:s.player.x-x,time:s.time,wall:now};
          if(s.phase!=="explore") {reject(Error("Measurement interrupted by "+s.phase));return;}
          if(now-start>26000) {reject(Error("50 m not crossed, reached "+current.x));return;}
          function at(mark) {
            const f=(mark-prev.x)/(current.x-prev.x);
            return {time:prev.time+(current.time-prev.time)*f,wall:prev.wall+(current.wall-prev.wall)*f};
          }
          if(prev && !first && prev.x<.45 && current.x>=.45) first=at(.45);
          if(prev && first && current.x>=50.45) {
            const last=at(50.45);resolve({simulationSeconds:last.time-first.time,wallSeconds:(last.wall-first.wall)/1000,endX:s.player.x,z:s.player.z});return;
          }
          prev=current;requestAnimationFrame(observe);
        }
        requestAnimationFrame(observe);
      });
      window.__expTravel.catch(()=>{});
    },lane.x);
    const v=p.viewportSize();await p.mouse.move(v.width/2,v.height/2);await p.mouse.down();
    let run;
    try {run=await p.evaluate(()=>window.__expTravel);}
    finally {await p.mouse.up();}
    const release=await state(p);await p.waitForTimeout(390);const stopped=await state(p);
    assert.ok(distance(release.player,stopped.player)<0.001);assert.equal(stopped.walking,false);
    assert.ok(Math.abs(run.simulationSeconds-50/expected)<50/expected*.1);assert.ok(Math.abs(run.wallSeconds-50/expected)<50/expected*.1);
    assert.ok(Math.abs(run.z-lane.z)<0.02);
    report.measurements.push({pace,speed:expected,...run,stopDrift:distance(release.player,stopped.player)});
  }
  await reset(p);await setOption(p,"pace","expedition");
  assert.ok(await p.evaluate(()=>window.IslandInspection.place(-8.15,35,0,0)));
  const v=p.viewportSize();await p.mouse.move(v.width/2,v.height/2);await p.mouse.down();
  await p.waitForTimeout(1350);const blocked=await state(p);await p.waitForTimeout(360);await p.mouse.up();
  const after=await state(p);assert.ok(blocked.player.z<33.7 && blocked.player.z>31);
  assert.ok(distance(after.player,blocked.player)<.05);
  report.wall={from:{x:-8.15,z:35},stopped:point(after.player),drift:distance(after.player,blocked.player)};
  await reset(p);await p.mouse.move(v.width/2,v.height/2);await p.mouse.down({button:"left"});
  await p.mouse.down({button:"right"});await p.mouse.up({button:"right"});await phase(p,"question");
  await blank(p);await p.keyboard.press("v");await p.keyboard.press("Enter");await phase(p,"result");
  await p.waitForFunction(()=>!document.querySelector("#continue").disabled);
  await p.keyboard.press("Tab");await p.keyboard.press("Enter");await phase(p,"explore");
  const returned=await state(p);await p.waitForTimeout(360);const still=await state(p);
  assert.equal(still.walking,false);assert.ok(distance(returned.player,still.player)<.01);
  await p.mouse.up({button:"left"});await p.mouse.down({button:"left"});await p.waitForTimeout(450);await p.mouse.up({button:"left"});
  const pressed=await state(p);assert.ok(distance(pressed.player,still.player)>1);
  report.freshPress={heldAcrossQuestionDrift:distance(returned.player,still.player),freshPressMetres:distance(pressed.player,still.player)};
  await reset(p);
  const contact=await p.evaluate(()=>{
    const I=window.IslandInspection;const state=I.state();
    const candidates=state.actors.filter(a=>a.active && I.specs[a.key].predator && a.key!=="raptor");
    for(const a of candidates) for(let k=0;k<16;k++) {
      const t=k*Math.PI/8, x=a.x+2.8*Math.sin(t), z=a.z+2.8*Math.cos(t);
      const ground=I.ground(x,z);
      if(I.areaAt(x,z)==="Arrival Camp" || !I.sight([x,ground+1.35,z],[a.x,a.y+Math.min(2,I.specs[a.key].height),a.z])) continue;
      if(!I.place(x,z,Math.atan2(a.x-x,a.z-z),0)) continue;
      window.__expContact={phases:[],states:[],health:[]};
      const observation=window.__expContact;
      observation.listener=new MutationObserver(()=>observation.phases.push(document.body.dataset.phase));
      observation.listener.observe(document.body,{attributeFilter:["data-phase"],attributes:true});
      return {key:a.key,id:a.id,x,z,initialHealth:state.health};
    }
    return null;
  });
  assert.ok(contact,"Find an approachable predator for the no-click contact test");
  const bite=await p.evaluate(async start=>{
    const I=window.IslandInspection;const o=window.__expContact;
    const limit=performance.now()+20000;
    let biteTime=null;
    while(performance.now()<limit) {
      await new Promise(requestAnimationFrame);
      const s=I.state(), a=s.actors.find(a=>a.id===start.id);
      if(a && !o.states.includes(a.state)) o.states.push(a.state);
      if(o.health.at(-1)!==s.health) o.health.push(s.health);
      if(s.health<start.initialHealth && biteTime===null) biteTime=s.time;
      if(biteTime!==null && s.time>biteTime+1.1) break;
      if(s.phase==="question" || s.phase==="frame") break;
    }
    const s=I.state();o.listener.disconnect();
    return {phases:o.phases,states:o.states,health:o.health,biteTime,phase:s.phase,recoveryRemaining:s.protection-s.time};
  },contact);
  assert.ok(bite.biteTime!==null,"Contact must cause one bite without a right-click");
  assert.deepEqual(bite.health.slice(-1),[2]);assert.ok(bite.recoveryRemaining>0);
  assert.ok(!bite.phases.some(n=>n==="question"||n==="frame"));assert.equal(bite.phase,"explore");
  report.noClickContact={start:contact,...bite};
  passed("Both 50 m paces, immediate stop and solid gate post",report.measurements);
  passed("A nearby predator makes contact without opening a question",report.noClickContact);
}

async function performanceChecks() {
  const p=await fresh("msedge",{hash:"#inspect",viewport:{width:1366,height:768}});
  report.browser=browser.version();report.readyMs=session.readyMs;report.titleTiming=session.titleTiming;report.viewport=p.viewportSize();
  await readiness(p);await begin(p);await reset(p);
  report.setup="Prepared player-height viewpoints. Each location had three camera directions sampled at Standard. The largest visible triangle count set its measurement view.";
  report.samples=[];report.candidates=[];
  const candidates={
    "Floodplain Delta":[[-47,-94,-28,-108],[-24,-98,-12,-114],[43,-92,51,-84]],
    "Redcliff Pass":[[-96,-81,-78,-92],[-103,-89,-85,-73],[-70,-76,-85,-91]]
  };
  if(await p.evaluate(()=>!!window.IslandInspection.habitats.forestCanopy)) {
    candidates["Canopy Trail"]=[[-170,-130,-187,-132],[-188,-131,-198,-121],[-185,-107,-174,-122]];
  }
  async function installView(view,area) {
    return p.evaluate(({view,area})=>{
      const I=window.IslandInspection,[cx,cz,tx,tz]=view;
      const target=[tx,I.ground(tx,tz)+1.9,tz];
      for(const d of [0,1,2,3,5]) for(let k=0;k<12;k++) {
        const a=k*Math.PI/6, x=cx+d*Math.cos(a),z=cz+d*Math.sin(a);
        if(I.areaAt(x,z)!==area || !I.walkable(x,z,.4)) continue;
        const y=I.ground(x,z)+1.35, dx=tx-x, dz=tz-z;
        if(I.place(x,z,Math.atan2(-dx,-dz),Math.atan2(target[1]-y,Math.hypot(dx,dz)))) return {x,z,target};
      }
      return null;
    },{view,area});
  }
  for(const [location,views] of Object.entries(candidates)) {
    const area=location==="Canopy Trail"?"Redcliff Pass":location;
    await setOption(p,"quality","standard");
    const samples=[];
    for(const view of views) {
      const at=await installView(view,area);if(!at) continue;
      await p.waitForTimeout(280);
      const s=await state(p);samples.push({area,location,view,at,triangles:s.triangles,drawCalls:s.drawCalls});
    }
    assert.ok(samples.length,"Find a prepared player-height view in "+area);
    report.candidates.push(...samples);
    samples.sort((a,b)=>b.triangles-a.triangles || b.drawCalls-a.drawCalls);
    const chosen=samples[0];
    for(const quality of ["standard","low"]) {
      stage="Timing "+location+" on "+quality;
      await reset(p);await setOption(p,"quality",quality);
      assert.ok(await installView(chosen.view,area));await p.waitForTimeout(900);
      const data=await p.evaluate(async()=>{
        const d=window.IslandInspection, times=[], phases=new Set();
        let last=await new Promise(requestAnimationFrame), calls=0, triangles=0;
        while(times.length<190){
          const now=await new Promise(requestAnimationFrame);times.push(now-last);last=now;
          const s=d.state();phases.add(s.phase);calls=Math.max(calls,s.drawCalls);triangles=Math.max(triangles,s.triangles);
        }
        const sorted=times.slice().sort((a,b)=>a-b),sum=times.reduce((a,b)=>a+b,0),s=d.state();
        return {...d.renderer(),frames:times.length,phases:[...phases],fps:+(times.length*1000/sum).toFixed(1),
          medianMs:+sorted[Math.floor(times.length/2)].toFixed(1),p95Ms:+sorted[Math.ceil(times.length*.95)-1].toFixed(1),
          maxMs:+sorted.at(-1).toFixed(1),drawCalls:calls,triangles,activeAnimals:s.actors.filter(a=>a.active).length,
          nearby:s.actors.filter(a=>a.active&&Math.hypot(a.x-s.player.x,a.z-s.player.z)<=45).map(a=>a.key)};
      });
      assert.deepEqual(data.phases,["explore"]);
      const result={area,location,quality,view:chosen.at,...data,metFrameTargets:data.fps>=50 && data.p95Ms<=25};
      result.viewImage=await capture(p,"performance-"+slug(location)+"-"+quality+".jpg");
      report.samples.push(result);console.log("FRAME",location,quality,result.fps,result.p95Ms);
    }
  }
  report.metColdTarget=report.readyMs<=5000;
  report.metStandardTargets=report.samples.filter(s=>s.quality==="standard").every(s=>s.metFrameTargets);
  passed("Sampled 190 frames per quality in each expanded habitat",{standardTargetMet:report.metStandardTargets,coldTargetMet:report.metColdTarget});
}

async function gallery() {
  const run=JSON.parse(fs.readFileSync(path.join(evidence,"expedition.json"),"utf8"));
  const photos=[...run.images].sort((a,b)=>a.name.localeCompare(b.name));
  assert.equal(photos.length,30);
  report.portableFiles=run.portableFiles;report.gallerySources=[];
  process.env.ISLAND_BROWSER="msedge";process.env.ISLAND_HEADED="0";
  browser=await launch();
  const context=await browser.newContext({offline:true,viewport:{width:1200,height:1050},deviceScaleFactor:1});
  const sheet=await context.newPage();
  session={page:sheet,errors:[],requests:[],remote:[]};
  sheet.on("pageerror",error=>session.errors.push(String(error)));
  sheet.on("request",request=>{
    session.requests.push(request.resourceType());
    if(/^(?:http|ws|ftp)/i.test(request.url())) session.remote.push(request.url());
  });
  await sheet.setContent('<style>*{box-sizing:border-box}body{margin:0;background:#192821;color:#f3eedb;font:600 17px Bahnschrift,Arial,sans-serif}main{display:grid;grid-template-columns:repeat(3,1fr);gap:3px}figure{margin:0;background:#1f342b}canvas{width:100%;display:block}figcaption{height:36px;padding:8px 10px}.fiction{color:#e4c178;margin-left:.6em;font-size:13px}</style><main></main>');
  for(let start=0;start<30;start+=15) {
    const group=photos.slice(start,start+15).map(a=>{
      const bite=process.env.ISLAND_GALLERY_BITE_VIEW==="1" && a.name==="Indominus rex";
      const source=bite ? run.rejectedIndominusA.result : a.question;
      report.gallerySources.push({name:a.name,source,phase:bite?"bite result":"blank question"});
      return {name:a.name,fictional:a.fictional,bite,wide:["Brachiosaurus","Diplodocus","Jobaria"].includes(a.name),
        src:"data:image/jpeg;base64,"+fs.readFileSync(path.join(evidence,source)).toString("base64")};
    });
    await sheet.evaluate(async cards=>{
      const main=document.querySelector("main");main.replaceChildren();
      for(const card of cards) {
        const img=new Image();img.src=card.src;await img.decode();
        const canvas=document.createElement("canvas");canvas.width=600;
        canvas.height=330;
        // Keep the tall head and full tail of the three sauropods in the frame.
        // Every original, uncropped question remains linked in the encounter table.
        const w=img.width*(card.wide ? .94 : .66), h=w*canvas.height/canvas.width;
        const x=img.width*(card.wide ? .04 : .32), y=img.height*(card.wide ? .045 : .17);
        canvas.getContext("2d").drawImage(img,x,y,w,h,0,0,canvas.width,canvas.height);
        const fig=document.createElement("figure"), cap=document.createElement("figcaption");
        cap.textContent=card.name;
        if(card.fictional){const f=document.createElement("span");f.className="fiction";f.textContent=card.bite?"Fictional · bite result":"Fictional";cap.append(f);}
        fig.append(canvas,cap);main.append(fig);
      }
    },group);
    await sheet.locator("main").screenshot({path:path.join(staged,"roster-"+(start?2:1)+".jpg"),type:"jpeg",quality:91});
  }
  await sheet.close();passed("Two contact sheets from the same 30-animal expedition",{source:"build docs/ENCOUNTERS-0.5.0.md",total:30});
}

(async()=>{
  try {
    prepare();
    if(mode==="freeze") {
      const reference=path.join(temp,"reference.json");
      put(reference,{portableFiles:report.portableFiles,expectedSha256Prefixes:report.expectedSha256Prefixes});
      console.log("Reference for later copies",reference);
      // Retain this read-only source while the sibling checks open independent profiles.
      temp=null;return;
    }
    if(mode==="trail" || mode==="smoke") await singleExpedition(mode==="smoke");
    else if(mode==="portable") await portableLaunches();
    else if(mode==="travel") await travelChecks();
    else if(mode==="performance") await performanceChecks();
    else if(mode==="gallery") await gallery();
    else if(mode==="ready") {
      const p=await fresh("msedge",{hash:"#inspect",viewport}), data=await readiness(p,false);
      console.log(JSON.stringify({three:data.renderer.three,names:Object.values(data.specs).map(x=>x.name),bounds:data.map,readyMs:session.readyMs,titleTiming:session.titleTiming}));
    } else throw Error("Unknown expansion check "+mode);
    report.isolation=isolate();report.wallSeconds=+((Date.now()-started)/1000).toFixed(1);
    report.finished=new Date().toISOString();report.passed=true;
    if(!["smoke","ready"].includes(mode)) {
      const name=mode==="trail"?"expedition":mode;
      put(path.join(staged,name+".json"),report);
      fs.mkdirSync(evidence,{recursive:true});
      for(const file of fs.readdirSync(staged)) {
        const destination=file==="encounters.md" ? path.join(root,"build docs","ENCOUNTERS-0.5.0.md") : path.join(evidence,file);
        fs.cpSync(path.join(staged,file),destination,{recursive:true});
      }
    }
    console.log("PASS",mode,report.wallSeconds+" seconds");
  } catch(e) {
    report.failure={stage,message:e.message,stack:e.stack,errors:session?.errors,remote:session?.remote};
    if(temp) put(path.join(temp,"failure.json"),report);
    console.error("FAIL",stage,e,"Private attempt",temp);process.exitCode=1;
  } finally {
    if(browser) await browser.close();
    if(!process.exitCode) cleanup();
  }
})();
