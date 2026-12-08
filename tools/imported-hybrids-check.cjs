"use strict";
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const {execFileSync} = require("node:child_process");
const {root,proof,launch,open} = require("./browser.cjs");
const manifest = require("./playable-files.cjs");
const output = path.join(proof,"imported-hybrids");
const mode = process.argv[2] || "msedge";
const trials = {
  alphahybrid:{file:"indominus_rex_jurassic_world",name:"Indominus rex",letter:"I",patrol:["rex","giganotosaurus"],head:"def_c_head_joint_073",jaw:"def_c_jaw_joint_076",feet:["def_foot_joint.L_018","def_foot_joint.R_041"]},
  deltacrest:{file:"jwa_distortus_rex",name:"Distortus rex",letter:"D",patrol:["spino","qianzhousaurus"],head:"Bone_Head_023",jaw:"Bone_Jaw_00",feet:["Bone_L_Foot_06","Bone_R_Foot_014","Bone_L_Hand01_043","Bone_R_Hand01_060"],smallArm:"Bone_L_ForeArm02_034",largeArm:"Bone_L_ForeArm01_042"}
};
const sha = data => crypto.createHash("sha256").update(data).digest("hex");
const put = (file,data) => fs.writeFileSync(path.join(output,file),JSON.stringify(data,null,2)+"\n");

function sourceDescription(trial) {
  const bytes=fs.readFileSync(path.join(require("./model-archive.cjs"),trial.file+".glb"));
  const jsonSize=bytes.readUInt32LE(12);
  const source=JSON.parse(bytes.toString("utf8",20,20+jsonSize));
  const bin=bytes.subarray(28+jsonSize);
  const mesh=source.meshes[0], primitive=mesh.primitives[0];
  const accessors={position:"POSITION",normal:"NORMAL",uv:"TEXCOORD_0",skinIndex:"JOINTS_0",skinWeight:"WEIGHTS_0"};
  const streams={};
  function hashAccessor(id){
    const a=source.accessors[id], v=source.bufferViews[a.bufferView];
    const n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type];
    const size={5123:2,5125:4,5126:4}[a.componentType];
    assert.ok(n&&size&&!a.normalized);
    const read={5123:"readUInt16LE",5125:"readUInt32LE",5126:"readFloatLE"}[a.componentType];
    const data=Buffer.alloc(a.count*n*4);
    for(let i=0;i<a.count;i++)for(let j=0;j<n;j++){
      const pos=(v.byteOffset||0)+(a.byteOffset||0)+i*(v.byteStride||n*size)+j*size;
      data.writeFloatLE(bin[read](pos),(i*n+j)*4);
    }
    return {count:a.count,components:n,sha256:sha(data)};
  }
  for(const [name,attribute] of Object.entries(accessors))streams[name]=hashAccessor(primitive.attributes[attribute]);
  streams.index=hashAccessor(primitive.indices);
  const images=source.images.map(image=>{
    const v=source.bufferViews[image.bufferView], start=v.byteOffset||0, data=bin.subarray(start,start+v.byteLength);
    return {sha256:sha(data),width:data.readUInt32BE(16),height:data.readUInt32BE(20)};
  });
  const m=source.materials[primitive.material],imageFor=tex=>images[source.textures[tex.index].source];
  const albedoPNG=path.join(require("./model-archive.cjs"),trial.file,"textures","Indominus_Rex_D_baseColor.png");
  const high=trial.letter==="I"?fs.readFileSync(albedoPNG):null;
  return {file:trial.file+".glb",sha256:sha(bytes),mesh:mesh.name,streams,
    joints:source.skins[0].joints.map(j=>source.nodes[j].name),
    textures:{map:imageFor(m.pbrMetallicRoughness.baseColorTexture),normalMap:m.normalTexture?imageFor(m.normalTexture):null},
    suppliedAlbedo:high?{sha256:sha(high),width:high.readUInt32BE(16),height:high.readUInt32BE(20)}:null};
}

function observe() {
  // Instrument only the development browser. The portable directory is copied
  // byte-for-byte, including its ordinary startup and model selection.
  const probe=window.hybridQA={};
  const raf=window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame=callback=>{
    if(probe.manualFrames&&callback.name==="loop"){probe.frame=callback;return 0;}
    return raf(callback);
  };
  let island;
  function wrap(obj,key,callback) {
    let current;
    Object.defineProperty(obj,key,{configurable:true,enumerable:true,get:()=>current,
      set:fn=>{current=(...args)=>callback(fn,args);}});
  }
  Object.defineProperty(window,"DinoIsland",{configurable:true,enumerable:true,get:()=>island,set:value=>{
    if(island===value)return;
    island=value;
    wrap(island,"makeWildlife",(fn,args)=>(probe.wildlife=fn(...args)));
    wrap(island,"makePark",(fn,args)=>(probe.park=fn(...args)));
    wrap(island,"start",(fn,args)=>{probe.camera=args[3];return fn(...args);});
  }});
}

async function signature({key,trial,originalAlbedo}) {
  const actor=hybridQA.wildlife.actors.find(a=>a.active&&a.key===key);
  const model=actor?.model||DinoIsland.makeCreature(FlightThree,key,.5),mesh=model.mesh;
  try {
    const renderMeshes=[];
    model.group.traverse(o=>{if(o.isMesh&&o.visible)renderMeshes.push(o);});
    const hex=async data=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",data)),b=>b.toString(16).padStart(2,"0")).join("");
    const streams={};
    for(const name of ["position","normal","uv","skinIndex","skinWeight","index"]){
      const a=name==="index"?mesh.geometry.index:mesh.geometry.getAttribute(name);
      const raw=new Float32Array(a.count*a.itemSize);
      for(let i=0;i<a.count;i++)for(let j=0;j<a.itemSize;j++)raw[i*a.itemSize+j]=a.getComponent(i,j);
      streams[name]={count:a.count,components:a.itemSize,sha256:await hex(raw.buffer)};
    }
    const textures={};
    for(const key of ["map","normalMap"]){
      const texture=mesh.material[key];
      if(!texture){textures[key]=null;continue;}
      const deadline=performance.now()+12000;
      while(!texture.image && performance.now()<deadline)await new Promise(resolve=>setTimeout(resolve,25));
      const img=texture.image;
      if(!img)throw Error(trial.name+" "+key+" failed to decode within 12 s");
      await img.decode?.();
      if(!img.width||!img.height)throw Error(key+" has no loaded pixels");
      const uri=img.currentSrc||img.src;
      if(!/^(data:|blob:)/i.test(uri))throw Error(key+" needs an embedded image source: "+String(uri).slice(0,55));
      const bytes=await (await fetch(uri)).arrayBuffer();
      textures[key]={sha256:await hex(bytes),width:img.width,height:img.height};
      if(originalAlbedo&&key==="map"){
        const source=new Image();source.src="data:image/png;base64,"+originalAlbedo;
        await source.decode();
        function pixels(image){
          const canvas=document.createElement("canvas");canvas.width=canvas.height=256;
          const ctx=canvas.getContext("2d");ctx.imageSmoothingQuality="high";
          ctx.drawImage(image,0,0,256,256);
          return ctx.getImageData(0,0,256,256).data;
        }
        const a=pixels(source), b=pixels(img);
        let error=0;
        for(let i=0;i<a.length;i+=4)for(let channel=0;channel<3;channel++)error+=Math.abs(a[i+channel]-b[i+channel]);
        textures.map.meanRGBDifference256=Number((error/(256*256*3)).toFixed(4));
      }
    }
    const sourceHead=mesh.skeleton.bones.find(b=>b.name===trial.head);
    const skull=mesh.skeleton.getBoneByName("skull");
    const vector=()=>new FlightThree.Vector3();
    return {mesh:mesh.name,renderMeshes:renderMeshes.length,streams,textures,
      joints:mesh.skeleton.bones.map(b=>b.name),sourceHead:sourceHead?.name,
      skullErrorM:sourceHead&&skull?sourceHead.getWorldPosition(vector()).distanceTo(skull.getWorldPosition(vector())):null,
      mapSpace:mesh.material.map?.colorSpace,normalSpace:mesh.material.normalMap?.colorSpace};
  } finally {if(!actor)model.dispose();}
}

function motion({key,trial}) {
  const T=FlightThree,model=DinoIsland.makeCreature(T,key,.5),mesh=model.mesh,bones=mesh.skeleton.bones;
  const ground=(x,z)=>x*.10+z*.085;
  const p=model.group.position, v=new T.Vector3(), joint=name=>bones.find(b=>b.name===name);
  const round=x=>Number(x.toFixed(5));
  const q=(values,f)=>values.slice().sort((a,b)=>a-b)[Math.floor((values.length-1)*f)];
  try{
    p.set(10,ground(10,-7),-7);model.group.rotation.y=.25;model.setGroundSampler(ground);
    model.animate(0,0,"idle",.37);model.group.updateMatrixWorld(true);
    const a=mesh.geometry.attributes;
    const support=trial.feet.map(name=>{
      const bone=joint(name),family=new Set();bone.traverse(b=>family.add(b));
      const surface=[];
      for(let i=0;i<a.position.count;i++){
        let w=0;for(let c=0;c<4;c++)if(family.has(bones[a.skinIndex.getComponent(i,c)]))w+=a.skinWeight.getComponent(i,c);
        if(w<.55)continue;
        mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
        surface.push([i,v.y-ground(v.x,v.z)]);
      }
      surface.sort((a,b)=>a[1]-b[1]);if(!surface.length)throw Error("No skinned surface for "+name);
      return {bone,indices:surface.slice(0,Math.max(8,Math.ceil(surface.length*.28))).map(([i])=>i)};
    });
    let time=0,yaw=.25;
    const groundErrors=[],pivotDrift=[],last=new Map(),clearances=[];
    for(let frame=0;frame<228;frame++){
      const dt=1/30, pivot=frame>=63&&frame<111,walk=frame>=24&&frame<63||frame>=111&&frame<148;
      const speed=walk?1.55:0;
      if(pivot)yaw+=Math.PI*.53/48;
      p.x+=Math.sin(yaw)*speed*dt;p.z+=Math.cos(yaw)*speed*dt;p.y=ground(p.x,p.z);
      time+=dt;model.group.rotation.y=yaw;model.animate(time,speed,walk?"wander":"alert",.37);
      model.group.updateMatrixWorld(true);
      clearances.length=0;
      const deltas=[];
      for(const leg of support){
        let min=Infinity;
        for(const i of leg.indices){
          mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
          min=Math.min(min,v.y-ground(v.x,v.z));
        }
        clearances.push(min);
        leg.bone.getWorldPosition(v);
        if(last.has(leg))deltas.push(Math.hypot(v.x-last.get(leg)[0],v.z-last.get(leg)[1]));
        last.set(leg,[v.x,v.z]);
      }
      if(walk||pivot)groundErrors.push(Math.abs(Math.min(...clearances)));
      if(pivot&&deltas.length)pivotDrift.push(Math.min(...deltas));
    }
    const selected={head:joint(trial.head),jaw:joint(trial.jaw)};
    if(trial.largeArm){selected.large=joint(trial.largeArm);selected.small=joint(trial.smallArm);}
    const clips={};
    for(const [state,frames] of [["idle",15],["warn",30],["strike",20],["recover",25],["feed",60]]){
      const rest=Object.fromEntries(Object.entries(selected).map(([k,b])=>[k,b.quaternion.clone()]));
      const ranges=Object.fromEntries(Object.keys(selected).map(k=>[k,0]));
      let armDifference=0;
      for(let f=0;f<frames;f++){
        time+=1/30;model.animate(time,0,state,.37);
        const angles={};
        for(const [k,b] of Object.entries(selected)){
          angles[k]=rest[k].angleTo(b.quaternion)*180/Math.PI;
          ranges[k]=Math.max(ranges[k],angles[k]);
        }
        if(selected.large)armDifference=Math.max(armDifference,Math.abs(angles.large-angles.small));
      }
      clips[state]={deltaDegrees:Object.fromEntries(Object.entries(ranges).map(([k,n])=>[k,round(n)]))};
      if(selected.large)clips[state].differentialArmDegrees=round(armDifference);
    }
    return {fixture:"Source rig at 30 Hz on a 10% X and 8.5% Z plane, 95.4-degree pivot, then 2.67 s at rest. Production animate/ground sampler and weighted foot/knuckle surfaces.",support:trial.feet,verticesMeasured:support.map(l=>l.indices.length),
      medianClosestSoleErrorM:round(q(groundErrors,.5)),p90ClosestSoleErrorM:round(q(groundErrors,.9)),
      p90LeastMovingPivotJointMPerFrame:round(q(pivotDrift,.9)),finalClearancesM:clearances.map(round),clips};
  } finally {model.dispose();}
}

function checkMotion(measurement){
  assert.ok(measurement.finalClearancesM.every(v=>Number.isFinite(v)&&Math.abs(v)<.09),"Some weighted soles remain above or below the slope after settling: "+measurement.finalClearancesM);
  assert.ok(measurement.medianClosestSoleErrorM<.025&&measurement.p90ClosestSoleErrorM<.04&&measurement.p90LeastMovingPivotJointMPerFrame<.025,"Supporting foot slips or floats.");
  for(const state of ["strike","feed"]){
    assert.ok(measurement.clips[state].deltaDegrees.jaw>3,state+" jaw is still");
    assert.ok(measurement.clips[state].deltaDegrees.head>1,state+" skull is still");
  }
  if(measurement.clips.strike.differentialArmDegrees!==undefined)
    assert.ok(measurement.clips.strike.differentialArmDegrees>2,"Large and small arms are locked together in the strike.");
}

function deltaFootprints() {
  // Pose the supplied skin at its published home sites, including the
  // observed floodplain trail. Only the placement is staged. Surface heights
  // come from the delivered park, including the margins of its raised walks.
  const qa=hybridQA,T=FlightThree,park=qa.park,key="deltacrest";
  const m=DinoIsland.makeCreature(T,key,.5),mesh=m.mesh,bones=mesh.skeleton.bones;
  try{
    const names=["Bone_L_Foot_06","Bone_R_Foot_014","Bone_L_Hand01_043","Bone_R_Hand01_060"];
    const limbs=names.map(name=>{
      const family=new Set();bones.find(b=>b.name===name).traverse(b=>family.add(b));return {name,family,verts:[]};
    });
    const attr=mesh.geometry.attributes;
    for(let i=0;i<attr.position.count;i++){
      let owner=null,best=.48;
      for(let j=0;j<4;j++){
        const w=attr.skinWeight.getComponent(i,j);
        if(w<=best)continue;
        const joint=bones[attr.skinIndex.getComponent(i,j)];
        const leg=limbs.find(l=>l.family.has(joint));
        if(leg){best=w;owner={leg,bone:joint.name};}
      }
      if(owner)owner.leg.verts.push({index:i,bone:owner.bone});
    }
    const sites=[...park.habitats.deltaHerd.map(p=>[p.x,p.z]),[-25.499,-110.708]];
    const v=new T.Vector3(),report=[];
    for(const [x,z] of sites){
      let worst=null,maximumHover=0;
      for(let j=0;j<8;j++){
        const yaw=j*Math.PI*.25;
        m.group.position.set(x,park.ground(x,z),z);m.group.rotation.y=yaw;m.group.scale.setScalar(.9901374);
        m.setGroundSampler(park.ground);
        for(let i=0;i<32;i++)m.animate(i/30,0,"alert",.8673);
        m.group.updateMatrixWorld(true);
        for(const leg of limbs){
          let min=Infinity,lowest;
          for(const sample of leg.verts){
            mesh.getVertexPosition(sample.index,v).applyMatrix4(mesh.matrixWorld);
            const floor=park.ground(v.x,v.z),delta=v.y-floor;
            if(delta<min){min=delta;lowest={...sample,world:v.toArray(),ground:floor,delta};}
          }
          if(!worst||min<worst.delta)worst={...lowest,support:leg.name,yaw};
          maximumHover=Math.max(maximumHover,min);
        }
      }
      report.push({site:[x,z],headings:8,lowest:worst,maximumHover});
    }
    return report;
  }finally{m.dispose();}
}

function compare(got,want,trial){
  assert.equal(got.mesh,want.mesh,"Rendered mesh must come from the supplied primitive.");
  assert.deepEqual(got.streams,want.streams,"Runtime geometry, UVs, weights, indices or joints diverge from "+want.file);
  assert.equal(got.renderMeshes,1,"An extra visible mesh was attached to "+trial.name);
  assert.deepEqual(got.joints,want.joints,"The mesh must retain its supplied skeleton and joint ordering.");
  assert.deepEqual(got.textures.normalMap,want.textures.normalMap,"Runtime normal map differs from the supplied map.");
  if(want.suppliedAlbedo){
    assert.equal(got.textures.map.width,want.suppliedAlbedo.width);assert.equal(got.textures.map.height,want.suppliedAlbedo.height);
    assert.ok(got.textures.map.meanRGBDifference256<4,"Compressed albedo differs from supplied 2048-pixel PNG.");
  }else assert.deepEqual(got.textures.map,want.textures.map,"Runtime albedo differs from embedded GLB albedo.");
  assert.equal(got.sourceHead,trial.head);
  assert.ok(got.skullErrorM!==null&&got.skullErrorM<.15,"The portrait skull is missing or at a different bone.");
  assert.equal(got.mapSpace,"srgb");
}

async function reach(p,key){
  const trial=trials[key], shot=()=>p.mouse.click(600,338,{button:"right"});
  async function face(species) {
    const selected=await p.evaluate(k=>{
      const I=IslandInspection;
      I.face(k);
      if(I.aim()?.key===k)return true;
      const a=hybridQA.wildlife.actors.find(v=>v.active&&v.key===k);
      if(!a)return false;
      const height=a.position.y+a.spec.reachHeight*a.scale;
      for(const radius of [a.spec.length*1.1,a.spec.length*.87,8,12,6,16])for(let j=0;j<48;j++){
        const theta=a.yaw+Math.PI*.38+j*Math.PI/24,x=a.position.x+Math.sin(theta)*radius,z=a.position.z+Math.cos(theta)*radius;
        if(I.place(x,z,theta,Math.atan2(height-I.ground(x,z)-DinoIsland.settings.eye,radius))&&I.aim()?.key===k)return true;
      }
      return false;
    },species);
    assert.ok(selected,"No clear player aim on "+species);
  }
  await p.evaluate(()=>IslandInspection.restart(81540));
  for(const [i,species] of trial.patrol.entries()){
    await face(species);await shot();
    await p.waitForFunction(k=>IslandInspection.state().encounter?.key===k&&document.body.dataset.phase==="question",species);
    const letter=await p.evaluate(k=>IslandInspection.specs[k].letter,species);
    await p.keyboard.press(letter);await p.keyboard.press("Enter");
    await p.locator("#continue").click();
    const next=trial.patrol[i+1]||key;
    const active=await p.evaluate(wanted=>{
      const I=IslandInspection;I.place(0,48,Math.PI,0);
      for(let i=0;i<60;i++){
        const s=I.advance(.75);
        if(s.actors.some(a=>a.active&&a.key===wanted))return true;
      }
      return false;
    },next);
    assert.ok(active,"Patrol did not rotate from "+species+" to "+next);
  }
  await face(key);
}

async function challenge(p,key,method,wrong,engine) {
  const trial=trials[key], tag=engine+"-"+(key==="alphahybrid"?"indominus":"distortus");
  await reach(p,key);
  const before=await p.evaluate(()=>IslandInspection.state());
  await p.mouse.click(600,338,{button:"right"});
  await p.waitForFunction(()=>document.body.dataset.phase==="question");
  const data=await p.evaluate(trial=>{
    const r=IslandInspection.state(),actor=hybridQA.wildlife.actors.find(a=>a.id===r.encounter.actor);
    const skull=actor.model.mesh.skeleton.bones.find(b=>b.name===trial.head);
    const head=skull.getWorldPosition(new FlightThree.Vector3());
    const torso=actor.position.clone();torso.y+=actor.spec.reachHeight*actor.scale;
    const camera=hybridQA.camera,eye=camera.position,ndc=head.clone().project(camera);
    const input=document.querySelector("#answer");
    const panel=document.querySelector("#encounter");
    const mesh=actor.model.mesh, bones=mesh.skeleton.bones, attributes=mesh.geometry.attributes;
    const supports=trial.feet.map(name=>{
      const family=new Set();bones.find(b=>b.name===name).traverse(b=>family.add(b));return family;
    });
    const samples=supports.map(()=>[]),v=new FlightThree.Vector3();
    actor.group.updateMatrixWorld(true);
    for(let i=0;i<attributes.position.count;i++){
      let owner=-1,best=.48,strongest=null;
      for(let j=0;j<4;j++){
        const weight=attributes.skinWeight.getComponent(i,j);
        if(weight<=best)continue;
        const limb=supports.findIndex(f=>f.has(bones[attributes.skinIndex.getComponent(i,j)]));
        if(limb>=0){best=weight;owner=limb;strongest=bones[attributes.skinIndex.getComponent(i,j)].name;}
      }
      if(owner<0)continue;
      mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
      const terrain=hybridQA.park.ground(v.x,v.z);
      samples[owner].push({vertex:i,bone:strongest,weight:Number(best.toFixed(3)),world:v.toArray(),terrain,delta:v.y-terrain});
    }
    const supportDetails=samples.map(rows=>{
      rows.sort((a,b)=>a.delta-b.delta);
      return {sampled:rows.length,below5cm:rows.filter(r=>r.delta<-.05).length,below2cm:rows.filter(r=>r.delta<-.02).length,
        p05:rows[Math.floor(rows.length*.05)].delta,p10:rows[Math.floor(rows.length*.10)].delta,lowest:rows.slice(0,3)};
    });
    return {species:actor.key,headInFrame:Math.abs(ndc.x)<1&&Math.abs(ndc.y)<1&&ndc.z<1&&ndc.z>0,
      headClear:hybridQA.park.portraitClear(eye,head),torsoClear:hybridQA.park.portraitClear(eye,torso),
      eye:eye.toArray(),ndc:ndc.toArray(),focused:document.activeElement===input,blank:input.value==="",
      nameHidden:!panel.innerText.includes(trial.name)&&document.querySelector("#hint-line").hidden,automatic:r.encounter.automatic,
      frozenSoleClearancesM:supportDetails.map(c=>Number(c.lowest[0].delta.toFixed(4))),supportDetails,
      actorPose:{seed:r.seed,id:actor.id,state:actor.state,tick:actor.tick,speed:actor.speed,phase:actor.animPhase,
        position:actor.position.toArray(),yaw:actor.yaw,scale:actor.scale,ground:hybridQA.park.ground(actor.position.x,actor.position.z)}};
  },trial);
  assert.equal(data.species,key);assert.ok(data.headInFrame&&data.blank&&data.focused&&data.nameHidden&&!data.automatic);
  assert.ok(data.headClear&&data.torsoClear,"Foreground scenery covers the portrait: "+JSON.stringify(data));
  if(key==="deltacrest"&&process.argv.some(flag=>["--terrain","--record-terrain"].includes(flag)))
    put("terrain-diagnostic-"+engine+".json",data);
  assert.ok(Math.min(...data.frozenSoleClearancesM.map(Math.abs))<.12,"No supporting foot is close to the real terrain: "+JSON.stringify(data));
  assert.ok(data.frozenSoleClearancesM.every(v=>v>-.045),"Foot penetrates the real terrain: "+JSON.stringify(data.frozenSoleClearancesM));
  if(!wrong)await p.screenshot({path:path.join(output,tag+"-question.jpg"),quality:87});
  if(!wrong){
    await p.keyboard.press("Space");
    assert.equal(await p.locator("#hint-line").innerText(),trial.name);
    assert.equal(await p.locator("#hint-line strong").innerText(),trial.letter);
    assert.equal(await p.locator("#answer").inputValue(),"");
    assert.ok(await p.locator("#answer").evaluate(e=>e===document.activeElement));
  }
  await p.keyboard.press(wrong?"a":trial.letter.toLowerCase());
  assert.equal(await p.locator("#answer").inputValue(),wrong?"A":trial.letter);
  assert.equal(await p.locator("body").getAttribute("data-phase"),"question");
  if(method==="Enter")await p.keyboard.press("Enter");else await p.locator("#ok").click();
  await p.waitForFunction(()=>document.body.dataset.phase==="result");
  const result=await p.evaluate(()=>({s:IslandInspection.state(),name:document.querySelector("#result-name").innerText}));
  assert.equal(result.name,trial.name);
  assert.equal(result.s.health,before.health-(wrong?1:0));assert.equal(result.s.score,before.score+(wrong?0:100));
  if(!wrong)await p.screenshot({path:path.join(output,tag+"-result.jpg"),quality:87});
  await p.locator("#continue").click();
  return {...data,method,hintTested:!wrong,typed:wrong?"A":trial.letter,resultName:result.name,scoreDelta:result.s.score-before.score,heartDelta:result.s.health-before.health};
}

async function approachingPlayer(p,key){
  await reach(p,key);
  const result=await p.evaluate(key=>{
    const s=hybridQA,I=IslandInspection,T=FlightThree;
    const actor=s.wildlife.actors.find(a=>a.active&&a.key===key),startHealth=I.state().health;
    const eye=new T.Vector3(),torso=actor.position.clone();torso.y+=actor.spec.reachHeight*actor.scale;
    const radius=Math.min(actor.spec.alertRange*.52,8);
    let placed=false;
    for(let i=0;i<50;i++){
      const theta=actor.yaw+.5+i*Math.PI/25,x=actor.position.x+Math.sin(theta)*radius,z=actor.position.z+Math.cos(theta)*radius;
      eye.set(x,I.ground(x,z)+DinoIsland.settings.eye,z);
      if(s.park.isSafe(x,z)||!s.park.clearSight(eye,torso))continue;
      if(I.place(x,z,theta,Math.atan2(torso.y-eye.y,radius))){placed=true;break;}
    }
    if(!placed)throw Error("Cannot place player in visible approach lane for "+key);
    const states=[],phases=new Set(),first=actor.yaw;
    let yaw=first,rate=0,travel=0,maxTravel=0,prev=actor.position.clone(),sawContact=false;
    const jaw=actor.model.mesh.skeleton.getBoneByName(key==="alphahybrid"?"def_c_jaw_joint_076":"Bone_Jaw_00");
    const jawStart=jaw.quaternion.clone();let jawDegrees=0;
    for(let i=0;i<360;i++){
      const frame=I.advance(.05);phases.add(frame.phase);
      if(states.at(-1)!==actor.state)states.push(actor.state);
      const delta=Math.atan2(Math.sin(actor.yaw-yaw),Math.cos(actor.yaw-yaw));
      rate=Math.max(Math.abs(delta)/.05,rate);yaw=actor.yaw;
      travel+=actor.position.distanceTo(prev);prev.copy(actor.position);maxTravel=Math.max(maxTravel,travel);
      jawDegrees=Math.max(jawDegrees,jaw.quaternion.angleTo(jawStart)*180/Math.PI);
      if(frame.health<startHealth){sawContact=actor.state==="strike";break;}
    }
    const final=I.state();
    return {fixture:"Production wildlife hunted the positioned player. No mouse pulse, forced actor state or scripted damage.",states,phases:[...phases],startHealth,health:final.health,automaticQuestion:!!final.encounter,actorStruck:sawContact,
      maxTurnRadPerSecond:rate,turnRateLimit:actor.spec.turnRate,travelM:maxTravel,jawDegrees};
  },key);
  assert.ok(result.actorStruck&&result.states.includes("warn")&&result.states.includes("strike"),JSON.stringify(result));
  assert.deepEqual(result.phases,["explore"]);assert.equal(result.health,result.startHealth-1);assert.equal(result.automaticQuestion,false);
  assert.ok(result.maxTurnRadPerSecond<=result.turnRateLimit+.001);assert.ok(result.jawDegrees>1);
  return result;
}

async function film(p,folder) {
  const clips=[];
  for(const [key,trial] of Object.entries(trials)){
    await reach(p,key);
    await p.evaluate(()=>{hybridQA.manualFrames=true;});
    await p.waitForFunction(()=>typeof hybridQA.frame==="function",null,{polling:25});
    const started=await p.evaluate(key=>{
      const qa=hybridQA,I=IslandInspection,park=qa.park;
      const actor=qa.wildlife.actors.find(a=>a.active&&a.key===key);
      const radius=Math.min(actor.spec.alertRange*.82,Math.max(9,actor.spec.length*1.25)),eye=new FlightThree.Vector3();
      const head=actor.model.mesh.skeleton.getBoneByName("skull").getWorldPosition(new FlightThree.Vector3());
      const torso=actor.position.clone();torso.y+=actor.spec.reachHeight*actor.scale;
      const focal=torso.clone().lerp(head,.25);
      for(const offset of [0,.28,-.28,.55,-.55,1,-1,1.6,-1.6,2.2,-2.2,3]){
        const theta=-.97+offset,x=actor.position.x+Math.sin(theta)*radius,z=actor.position.z+Math.cos(theta)*radius;
        if(!park.walkable(x,z,.4)||park.isSafe(x,z))continue;
        eye.set(x,park.ground(x,z)+DinoIsland.settings.eye,z);
        if(!park.portraitClear(eye,torso)||!park.portraitClear(eye,head))continue;
        if(!I.place(x,z,Math.atan2(x-focal.x,z-focal.z),Math.atan2(focal.y-eye.y,Math.hypot(x-focal.x,z-focal.z))))continue;
        qa.subject=actor;qa.clock=performance.now();
        return {id:actor.id,eye:eye.toArray(),from:actor.position.toArray(),radius};
      }
      throw Error("No unobstructed player camera for "+key);
    },key);
    const frames=path.join(folder,key);fs.mkdirSync(frames);
    const states=[],phaseSet=new Set();
    for(let i=0;i<90;i++){
      const shot=await p.evaluate(()=>{
        const qa=hybridQA, I=IslandInspection,actor=qa.subject;
        for(let j=0;j<2;j++){
          const st=I.state(),player=st.player;
          const head=actor.model.mesh.skeleton.getBoneByName("skull").getWorldPosition(new FlightThree.Vector3());
          const subject=actor.position.clone();
          subject.y+=actor.spec.reachHeight*actor.scale;subject.lerp(head,.32);
          const dx=player.x-subject.x,dz=player.z-subject.z;
          const aimYaw=Math.atan2(dx,dz),diff=aimYaw-player.yaw;
          const yaw=player.yaw+Math.atan2(Math.sin(diff),Math.cos(diff))*.095;
          const pitch=Math.atan2(subject.y-qa.park.ground(player.x,player.z)-DinoIsland.settings.eye,Math.hypot(dx,dz));
          I.place(player.x,player.z,yaw,player.pitch+(pitch-player.pitch)*.11);
          qa.clock+=1000/30;qa.frame(qa.clock);
        }
        return {state:actor.state,phase:I.state().phase};
      });
      if(states.at(-1)!==shot.state)states.push(shot.state);phaseSet.add(shot.phase);
      await p.screenshot({path:path.join(frames,String(i).padStart(3,"0")+".jpg"),type:"jpeg",quality:88,timeout:35000});
    }
    const ended=await p.evaluate(()=>{
      const qa=hybridQA,actor=qa.subject;
      const result={to:actor.position.toArray(),health:IslandInspection.state().health};
      qa.manualFrames=false;requestAnimationFrame(qa.frame);delete qa.frame;
      return result;
    });
    assert.deepEqual([...phaseSet],["explore"]);assert.ok(states.includes("chase")||states.includes("stalk"),"Real pursuit required: "+states.join(","));
    clips.push({name:trial.name,started,ended,states,requestedStates:[],driver:"Camera placed on a walkable sun-facing trail. Actual wildlife and game render at paced 30 Hz, camera follows from eye height, 15 fps capture."});
    console.log("Filmed",trial.name,states);
  }
  const parts=Object.keys(trials).flatMap(key=>["-framerate","15","-i",path.join(folder,key,"%03d.jpg")]);
  execFileSync("ffmpeg",["-hide_banner","-loglevel","error","-y",...parts,"-filter_complex","[0:v][1:v]concat=n=2:v=1:a=0[v]",
    "-map","[v]","-an","-c:v","libx264","-crf","20","-pix_fmt","yuv420p","-movflags","+faststart",path.join(output,"hybrids-on-the-trail.mp4")],{windowsHide:true});
  put("motion-footage.json",clips);
}

async function run() {
  fs.mkdirSync(output,{recursive:true});
  const sources=Object.fromEntries(Object.entries(trials).map(([key,t])=>[key,sourceDescription(t)]));
  if(mode==="source"){put("source.json",sources);return;}
  assert.ok(["msedge","chrome","routing"].includes(mode));
  process.env.ISLAND_BROWSER=mode==="routing"?"msedge":mode;
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"dino-import-check-")), hashes={};
  const staged=process.argv.includes("--staged");
  const additions=["hybrid-assets/indominus.js","hybrid-assets/distortus.js","hybrid-motion.js","hybrid-models.js"];
  const files=staged?[...new Set([...manifest,...additions])]:manifest;
  for(const file of files) {
    const target=path.join(dir,file);fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.copyFileSync(path.join(root,file),target);hashes[file]=sha(fs.readFileSync(target));
  }
  if(staged){
    const file=path.join(dir,"index.html"),before=fs.readFileSync(file,"utf8");
    if(!before.includes("hybrid-models.js")){
      const marker='<script defer src="expedition-species.js"></script>';
      assert.ok(before.includes(marker));
      fs.writeFileSync(file,before.replace(marker,[marker,...additions.map(s=>'<script defer src="'+s+'"></script>')].join("\n")));
      hashes["index.html"]=sha(fs.readFileSync(file));
    }
  }
  const browser=await launch();
  try {
    const ctx=await open(browser,dir,{viewport:{width:1200,height:676},hash:"#inspect",init:observe});
    const p=ctx.page;
    await p.waitForFunction(()=>["title","error"].includes(document.body.dataset.phase),null,{timeout:60000});
    assert.equal(await p.locator("body").getAttribute("data-phase"),"title",ctx.errors.join("\n"));
    const report={browser:browser.version(),channel:mode,staged,hashes,models:{},challenges:[]};
    if(process.argv.includes("--footprints")){
      const locations=await p.evaluate(deltaFootprints);
      put("delta-ground-footprints.json",{game:hashes["game.js"],park:hashes["park.js"],motion:hashes["hybrid-motion.js"],locations,
        method:"Weighted skin at five published Delta herd sites and one observed approach, eight headings each, actual park ground and production animation after one second at rest."});
      assert.ok(locations.every(s=>s.lowest.delta>-.045&&s.maximumHover<.08),JSON.stringify(locations));
      assert.deepEqual(ctx.errors,[]);assert.deepEqual(ctx.remote,[]);await ctx.context.close();return;
    }
    if(process.argv.includes("--film-only")){
      await film(p,dir);assert.deepEqual(ctx.errors,[]);assert.deepEqual(ctx.remote,[]);
      await ctx.context.close();return;
    }
    if(process.argv.includes("--terrain")){
      await challenge(p,"deltacrest","Enter",false,mode);
      assert.deepEqual(ctx.errors,[]);assert.deepEqual(ctx.remote,[]);await ctx.context.close();return;
    }
    if(mode==="routing"){
      for(const key of Object.keys(trials)){await reach(p,key);console.log("In range of",key,await p.evaluate(()=>IslandInspection.aim()));}
      await ctx.context.close();return;
    }
    for(const [key,trial] of Object.entries(trials)){
      console.log("Checking source identity",trial.name);
      const originalAlbedo=key==="alphahybrid"?fs.readFileSync(path.join(require("./model-archive.cjs"),trial.file,"textures","Indominus_Rex_D_baseColor.png")).toString("base64"):null;
      const identity=await p.evaluate(signature,{key,trial,originalAlbedo});compare(identity,sources[key],trial);
      const movement=await p.evaluate(motion,{key,trial});
      report.models[key]={identity,movement};
      checkMotion(movement);
    }
    for(const [key,trial] of Object.entries(trials)){
      console.log("Checking encounter",trial.name);
      const method=(key==="alphahybrid")===(mode==="msedge")?"Enter":"OK";
      report.challenges.push(await challenge(p,key,method,false,mode));
      report.models[key].unclickedContact=await approachingPlayer(p,key);
    }
    report.challenges.push(await challenge(p,"alphahybrid","Enter",true,mode));
    if(process.argv.includes("--film"))await film(p,dir);
    assert.deepEqual(ctx.remote,[]);assert.deepEqual(ctx.errors,[]);
    Object.assign(report,{remote:ctx.remote,errors:ctx.errors});
    put(mode+(staged?"-staged":"")+".json",report);
    await ctx.context.close();
  } finally {
    await browser.close();
    if(path.dirname(path.resolve(dir))===path.resolve(os.tmpdir())&&path.basename(dir).startsWith("dino-import-check-"))fs.rmSync(dir,{force:true,recursive:true});
  }
}
run().catch(error=>{console.error(error);process.exitCode=1;});
