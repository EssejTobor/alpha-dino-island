"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto");
const build=path.resolve(__dirname,"../../.."),context=vm.createContext({console,performance});
context.window=context;context.self=context;
for(const file of ["vendor/three-r187.classic.js","creatures.js","expedition-models.js","expedition-species.js"]){
  vm.runInContext(fs.readFileSync(path.join(build,file),"utf8"),context,{filename:file});
}
const T=context.FlightThree,I=context.DinoIsland,all=Object.entries(I.species),entries=all.slice(8,30);
const slope=(x,z)=>.15*x+.11*z+.035*Math.sin(z*.31);
const states=["idle","graze","wander","alert","stalk","chase","warn","strike","recover","flee","defend","flinch","feed","calm","bite","retreat","down"];
const round=n=>Math.round(n*1000000)/1000000;
function finite(values,label){for(const n of values)assert.ok(Number.isFinite(n),label);}
function poseJaw(model,state,seconds){
  model.group.rotation.y=0;model.group.position.set(0,0,0);model.setGroundSampler(()=>0);
  const jaw=model.mesh.skeleton.bones.find(b=>b.name==="lower jaw");
  model.animate(0,0,state,.31);
  for(let j=1;j<=Math.round(seconds*120);j++)model.animate(j/120,0,state,.31);
  return round(jaw.rotation.x);
}
function check(key,entry){
  const m=I.makeCreature(T,key,.46),copy=I.makeCreature(T,key,.46),geo=m.mesh.geometry;
  assert.equal(geo,copy.mesh.geometry);assert.notEqual(m.mesh.skeleton,copy.mesh.skeleton);
  assert.equal(m.group.children.length,1);assert.equal(geo.groups.length,0);copy.dispose();
  for(const name of ["position","normal","color","uv","skinWeight"])finite(geo.attributes[name].array,key+" "+name);
  for(let i=0;i<geo.attributes.skinWeight.count;i++){
    const a=geo.attributes.skinWeight;assert.ok(Math.abs(a.getX(i)+a.getY(i)-1)<1e-6,key+" skin weights");
  }
  assert.equal(entry.letter,entry.name[0]);
  const bones=m.mesh.skeleton.bones,pelvis=bones.find(b=>b.name==="ribcage"),feet=bones.filter(b=>b.name==="foot");
  const lastFeet=feet.map(()=>new T.Vector3()),point=new T.Vector3();
  m.group.scale.setScalar(.91);m.setGroundSampler(slope);
  let x=0,z=0,yaw=0,planted=0,testFrames=0;
  for(let j=0;j<360;j++){
    const speed=j<130?entry.walkSpeed:0;
    if(j>=70&&j<180)yaw+=.009;
    x+=Math.sin(yaw)*speed/60;z+=Math.cos(yaw)*speed/60;
    m.group.position.set(x,slope(x,z),z);m.group.rotation.y=yaw;
    m.animate(j/60,speed,j<180?"wander":"idle",.31);m.group.updateMatrixWorld(true);
    let shortShift=false;
    for(let i=0;i<feet.length;i++){
      feet[i].getWorldPosition(point);if(point.distanceTo(lastFeet[i])<.003)shortShift=true;
      lastFeet[i].copy(point);
    }
    if(j>10&&j<180){testFrames++;if(shortShift)planted++;}
  }
  assert.ok(planted/testFrames>=.85,key+" world-space contact");
  let t=6.02;
  for(const state of states)for(let j=0;j<30;j++){
    m.animate(t,0,state,.31);t+=1/60;m.group.updateMatrixWorld(true);
    for(const b of bones)finite(b.matrixWorld.elements,key+" "+state+" "+b.name);
  }
  const grade=(x,z)=>.11*x+.18*z;m.group.position.set(3,grade(3,4),4);
  m.group.rotation.y=0;m.setGroundSampler(grade);
  let first=0,drift=0;
  for(let j=0;j<420;j++){
    m.animate(j/60,0,"idle");if(!j)first=pelvis.rotation.x;drift=Math.max(drift,Math.abs(first-pelvis.rotation.x));
  }
  assert.ok(Math.abs(first)<.4&&drift<1e-6,key+" stationary slope pitch");
  const result={key,name:entry.name,initial:entry.letter,fictional:!!entry.fictional,triangles:geo.index.count/3,
    bones:bones.length,groundedLimbs:feet.length,independentForearms:bones.filter(b=>b.name==="wrist").length,
    singleSkinnedMesh:true,minRestVertexY:round(geo.boundingBox.min.y),plantedFrames:planted,movingFrames:testFrames,
    stationarySlopePitch:round(first),stationaryPitchDrift:round(drift)};
  if(entry.predator){
    result.jawRadians={idle:poseJaw(m,"idle",.33),warn:poseJaw(m,"warn",.41),strike:poseJaw(m,"strike",.19),
      recover:poseJaw(m,"recover",.46),bite:poseJaw(m,"bite",.19)};
    assert.ok(result.jawRadians.warn>result.jawRadians.idle+.08,key+" visible warning");
    assert.ok(result.jawRadians.strike>result.jawRadians.warn+.12,key+" distinct strike");
    assert.ok(result.jawRadians.recover<result.jawRadians.warn,key+" recovery");
  }
  m.dispose();return result;
}
assert.equal(entries.length,22);
const checks=entries.map(([key,entry])=>check(key,entry)),sum=key=>checks.reduce((acc,c)=>acc+c[key],0);
const originalRoster=all.slice(0,30),real=originalRoster.filter(([,s])=>!s.fictional);
assert.equal(real.length,28);assert.equal(new Set(real.map(([,s])=>s.letter)).size,26);
assert.equal(I.species.alphahybrid.name,"Indominus rex");assert.equal(I.species.alphahybrid.letter,"I");
assert.equal(I.species.deltacrest.name,"Distortus rex");assert.equal(I.species.deltacrest.letter,"D");
assert.equal(checks.find(c=>c.key==="deltacrest").groundedLimbs,4);
assert.equal(checks.find(c=>c.key==="deltacrest").independentForearms,2);
const hashes=Object.fromEntries(["expedition-models.js","expedition-species.js"].map(file=>[file,
  crypto.createHash("sha256").update(fs.readFileSync(path.join(build,file))).digest("hex")]));
const result={renderer:"bundled three-r187.classic.js",scope:"22 expedition models and the original eight",sha256:hashes,
  realDinosaurs:real.length,realInitials:[...new Set(real.map(([,s])=>s.letter))].sort().join(""),
  fictional:checks.filter(c=>c.fictional).map(c=>({name:c.name,initial:c.initial})),states,stateChecks:states.length*checks.length,
  simulationFps:60,movingFootCheck:{surface:"0.15x + 0.11z + 0.035 sin(0.31z)",turnRadiansPerFrame:.009,
    thresholdMeters:.003,frames:sum("movingFrames"),atLeastOnePlantedFoot:sum("plantedFrames"),
    fraction:round(sum("plantedFrames")/sum("movingFrames"))},
  stationaryCheck:{surface:"0.11x + 0.18z",framesPerAnimal:420,maxDriftRadians:Math.max(...checks.map(c=>c.stationaryPitchDrift))},
  checks};
process.stdout.write(JSON.stringify(result,null,2)+"\n");
