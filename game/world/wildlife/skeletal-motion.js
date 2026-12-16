/* Locomotion for the imported, clipless skeletons. All stride distances
   below are normalized park metres; incoming joint axes stay in their bind frame. */
(() => {
  "use strict";
  const I=window.DinoIsland;
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const mix=(a,b,f)=>a+(b-a)*f;
  const angle=v=>Math.atan2(Math.sin(v),Math.cos(v));
  const tau=Math.PI*2;
  const calibratedSoles=new WeakMap();
  function ease(t) {t=clamp(t,0,1);return t*t*(3-2*t);}

  I.makeHybridMotion=function makeHybridMotion(T,key,group,modelRoot) {
    const four=key==="deltacrest";
    const attention=I.landDesigns[key]?.attention;
    const vec=()=>new T.Vector3(),quat=()=>new T.Quaternion();
    const bones=new Map(),skins=[];
    group.updateWorldMatrix(true,true);
    modelRoot.traverse(node=>{
      if(node.isBone) bones.set(node.name.replace(/_\d+$/,""),node);
      if(node.isSkinnedMesh) skins.push(node);
    });
    const groupInverse=group.matrixWorld.clone().invert();
    const groupQ=group.getWorldQuaternion(quat()),groupInvQ=groupQ.clone().invert();
    const point=bone=>bone.getWorldPosition(vec()).applyMatrix4(groupInverse);
    const rotation=bone=>groupInvQ.clone().multiply(bone.getWorldQuaternion(quat()));
    const joints=new Map();
    function joint(name) {
      if(joints.has(name)) return joints.get(name);
      const bone=bones.get(name);
      if(!bone) throw Error("Missing source joint for "+key+": "+name);
      const parentQ=rotation(bone.parent);
      const j={bone,point:point(bone),rest:bone.quaternion.clone(),rotation:rotation(bone),
        parentQ,parentInv:parentQ.clone().invert()};
      joints.set(name,j);return j;
    }
    if(key==="allosaurus"){
      const aliases={def_c_hips_joint:"DEF.SPINE_01",def_c_spine2_joint:"DEF.SPINE_03",
        def_c_neck1_joint:"DEF.NECK_01",def_c_neck3_joint:"DEF.NECK_06",def_c_head_joint:"DEF.HEAD_UP_01",def_c_jaw_joint:"DEF.HEAD_DOWN_01"};
      for(let i=1;i<=9;i++)aliases["def_c_tail"+i+"_joint"]="DEF.TAIL-0"+i;
      for(const side of ["L","R"]){
        for(const [target,source] of Object.entries({legUpr:"LEG_01",legLwr:"LEG_02",foot:"LEG_03",
          armUpr:"ARM-01",armLwr:"ARM-02",hand:"ARM-03",fingerIndex1:"ARM-IND-FING-01",fingerMid1:"ARM-MID-FING-01",fingerPinky1:"ARM-PIN-FING-01"}))
          aliases["def_"+target+"_joint."+side]="DEF."+source+"."+side;
      }
      for(const [alias,name] of Object.entries(aliases))bones.set(alias,bones.get(name));
    }
    const root=joint(four?"Bone_Pelvis":"def_c_hips_joint");
    const spine=joint(four?"Bone_Spine002":"def_c_spine2_joint");
    const neck=joint(four?"Bone_Neck1_Blend":"def_c_neck1_joint");
    const neckTip=four?null:joint("def_c_neck3_joint");
    const head=joint(four?"Bone_Head":"def_c_head_joint");
    const jaw=joint(four?"Bone_Jaw":"def_c_jaw_joint");
    const tail=Array.from({length:four?5:9},(_,i)=>joint(four?"Bone_Tail"+(i+1):"def_c_tail"+(i+1)+"_joint"));
    const limbs=[],arms=[];
    const sides=["L","R"];
    for(const [i,side] of sides.entries()) {
      const limb=name=>joint(four?"Bone_"+side+"_"+name:"def_"+name+"_joint."+side);
      function support(a,b,c,end,front) {
        const upper=limb(a),middle=limb(b),lower=c?limb(c):null,foot=limb(end);
        const tip=lower||foot;
        const first=middle.point.clone().sub(upper.point),second=tip.point.clone().sub(middle.point);
        const line=tip.point.clone().sub(upper.point).normalize();
        const pole=first.clone().addScaledVector(line,-first.dot(line)).normalize();
        const descendants=new Set();
        foot.bone.traverse(n=>descendants.add(n));
        limbs.push({upper,middle,lower,foot,front,descendants,
          len1:first.length(),len2:second.length(),dir1:first.normalize(),dir2:second.normalize(),pole,
          sole:foot.point.clone(),phase:(i*.50+(front?.70:0))%1,
          print:vec(),from:vec(),to:vec(),floorQ:quat(),endWorld:vec(),target:vec()});
      }
      if(four) {
        support("UpLeg","Leg","Tarsal","Foot",false);
        support("Arm01","ForeArm01",null,"Hand01",true);
      } else support("legUpr","legLwr",key==="allosaurus"?null:"horselink","foot",false);
      const digits=four?["Finger02A1","Finger02B1"]:key==="allosaurus"?["fingerIndex1","fingerMid1","fingerPinky1"]:key==="giganotosaurus"?["fingerIndex1","fingerRing1","fingerPinky1"]:["fingerThumb1","fingerIndex1","fingerMid1","fingerPinky1"];
      arms.push({upper:limb(four?"Arm02":"armUpr"),elbow:limb(four?"ForeArm02":"armLwr"),
        wrist:limb(four?"Hand02":"hand"),digits:digits.map(limb)});
    }

    // Ground contact is under the pads or knuckles. Source hand and ankle
    // pivots can be over a metre above those surfaces, especially on Distortus.
    // All instances of one normalized skeleton share the same rest vertices.
    const cached=calibratedSoles.get(skins[0].geometry);
    const reuse=cached?.scale===modelRoot.scale.x;
    for(const l of limbs) l.low=[];
    const vertex=vec();
    for(const skin of reuse?[]:skins) {
      const attr=skin.geometry.attributes;
      const family=skin.skeleton.bones.map(b=>limbs.find(l=>l.descendants.has(b)));
      const toGroup=new T.Matrix4().multiplyMatrices(groupInverse,skin.matrixWorld);
      for(let v=0;v<attr.position.count;v++){
        let best=0,owner;
        for(let k=0;k<4;k++){
          const w=attr.skinWeight.getComponent(v,k);
          if(w>best){best=w;owner=family[attr.skinIndex.getComponent(v,k)];}
        }
        if(!owner || best<.36)continue;
        skin.getVertexPosition(v,vertex).applyMatrix4(toGroup);
        owner.low.push(vertex.clone());
      }
    }
    const hipHeight=Math.max(.5,root.point.y);
    for(const [i,l] of limbs.entries()){
      if(reuse) {
        l.sole.copy(cached.soles[i]);l.underside=cached.pads[i];
      }
      else {
        if(!l.low.length) throw Error("Missing weighted foot surface on "+l.foot.bone.name);
        const floor=l.low.reduce((min,p)=>Math.min(min,p.y),Infinity);
        const pad=l.low.filter(p=>p.y<floor+hipHeight*.026);
        l.sole.set(0,0,0);
        for(const p of pad)l.sole.add(p);
        l.sole.divideScalar(pad.length);l.sole.y=floor;
        // Retain the bottom of small patches across the entire pad and claws.
        // A distal toe can be on a different park triangle from the ankle.
        const cells=new Map(),spacing=hipHeight*.018;
        for(const p of l.low){
          if(p.y-floor>hipHeight*.22)continue;
          const cell=Math.floor(p.x/spacing)+","+Math.floor(p.z/spacing);
          if(!cells.has(cell)||p.y<cells.get(cell).y)cells.set(cell,p);
        }
        l.underside=Array.from(cells.values(),p=>p.clone().sub(l.sole));
      }
      l.offset=l.foot.point.clone().sub(l.sole);
      l.hockOffset=l.lower?l.lower.point.clone().sub(l.foot.point):null;
      delete l.low;delete l.descendants;
    }
    if(!reuse)calibratedSoles.set(skins[0].geometry,{scale:modelRoot.scale.x,
      soles:limbs.map(l=>l.sole.clone()),pads:limbs.map(l=>l.underside)});

    const rootBind=root.bone.position.clone();
    const parentFromGroup=root.bone.parent.matrixWorld.clone().invert().multiply(group.matrixWorld);
    const origin=vec().applyMatrix4(parentFromGroup);
    const W=vec(),V=vec(),A=vec(),axis=vec(),bend=vec(),direction=vec();
    const q=quat(),q2=quat(),q3=quat(),yawQ=quat();
    const euler=new T.Euler(0,0,0,"YXZ");
    function pose(j,pitch,yaw,roll){
      q.setFromEuler(euler.set(pitch,yaw,roll,"YXZ"));
      j.bone.quaternion.copy(j.parentInv).multiply(q).multiply(j.parentQ).multiply(j.rest);
    }
    function translateRoot(dx,dy,dz){
      V.set(dx,dy,dz).applyMatrix4(parentFromGroup).sub(origin);
      root.bone.position.copy(rootBind).add(V);
    }
    function worldRotation(j,absolute){
      j.bone.parent.getWorldQuaternion(q3);
      j.bone.quaternion.copy(q3.invert()).multiply(absolute).normalize();
    }
    function aimSegment(j,restDir,wanted) {
      V.copy(restDir).applyQuaternion(yawQ);
      q.setFromUnitVectors(V,wanted).multiply(yawQ).multiply(j.rotation);
      worldRotation(j,q);
    }
    function solve(l,scale) {
      l.upper.bone.getWorldPosition(A);
      axis.subVectors(l.target,A);
      const d=clamp(axis.length(),Math.abs(l.len1-l.len2)*scale+.00001,(l.len1+l.len2)*scale-.00001);
      axis.normalize();
      const along=((l.len1*l.len1-l.len2*l.len2)*scale*scale+d*d)/(2*d);
      bend.copy(l.pole).applyQuaternion(yawQ);
      bend.addScaledVector(axis,-bend.dot(axis)).normalize();
      bend.multiplyScalar(Math.sqrt(Math.max(0,(l.len1*scale)**2-along**2))).addScaledVector(axis,along);
      aimSegment(l.upper,l.dir1,direction.copy(bend).normalize());
      aimSegment(l.middle,l.dir2,direction.copy(axis).multiplyScalar(d).sub(bend).normalize());
      if(l.lower) worldRotation(l.lower,q2.copy(l.floorQ).multiply(l.lower.rotation));
      worldRotation(l.foot,q2.copy(l.floorQ).multiply(l.foot.rotation));
    }
    const pace=hipHeight*(four?.62:key==="giganotosaurus"?.76:.84);
    const pivot=Math.max(pace*.5,...limbs.map(l=>Math.hypot(l.sole.x,l.sole.z)));
    let ground=null,lastTime=NaN,lastX=NaN,lastZ=0,lastYaw=0,phaseKey=0;
    let gait=0,turn=0,load=0,lower=0,reach=0,opening=0,guard=0,bow=0,prevState="",since=0;
    function animate(time,speed=0,state="idle",phase=0,terrain) {
      const sample=typeof terrain==="function"?terrain:terrain?.ground||ground;
      const x=terrain?.x??group.position.x,z=terrain?.z??group.position.z;
      const y=group.position.y,yaw=terrain?.yaw??group.rotation.y,scale=terrain?.scale??group.scale.x;
      const dt=Number.isFinite(lastTime)?clamp(time-lastTime,0,.12):0;
      const dx=x-lastX,dz=z-lastZ;
      const reset=!Number.isFinite(lastX)||time<lastTime||phase!==phaseKey||Math.hypot(dx,dz)>pace*scale*1.6;
      const stunned=state==="stunned";
      if(stunned&&prevState===state&&!reset)return;
      const vx=reset||!dt?0:dx/dt,vz=reset||!dt?0:dz/dt,spin=reset||!dt?0:clamp(angle(yaw-lastYaw)/dt,-4,4);
      if(reset){gait=(phase/tau+.11)%1;turn=load=reach=opening=lower=guard=bow=0;}
      if(state!==prevState||reset){prevState=state;since=time;}
      lastTime=time;lastX=x;lastZ=z;lastYaw=yaw;phaseKey=phase;
      const cos=Math.cos(yaw),sin=Math.sin(yaw),age=Math.max(0,time-since);
      yawQ.setFromEuler(euler.set(0,yaw,0,"YXZ"));
      const floor=(wx,wz)=>sample?sample(wx,wz):y;
      const travelSpeed=Math.hypot(vx,vz)/scale;
      const preview=!sample && travelSpeed<.001 && speed>0;
      const footSpeed=Math.max(preview?speed/scale:travelSpeed,Math.abs(spin)*pivot);
      const alpha=1-Math.exp(-dt*8);
      turn=mix(turn,spin,alpha);load=mix(load,clamp(footSpeed/(four?1.3:1.5),0,1),alpha);
      gait=(gait+dt*footSpeed/pace)%1;
      const size=hipHeight*scale,span=size*.46;
      const riseZ=(floor(x+sin*span,z+cos*span)-floor(x-sin*span,z-cos*span))/(2*span);
      const riseX=(floor(x+cos*span,z-sin*span)-floor(x-cos*span,z+sin*span))/(2*span);
      const warning=state==="warn",attack=state==="strike"||state==="bite",feeding=state==="feed";
      const stalking=state==="stalk",down=state==="down",attentive=warning||state==="alert"||stalking;
      const pulse=attack?Math.sin(Math.PI*clamp((age+.035)/.46,0,1)):0;
      const recovering=state==="recover"?1-ease(age/.64):0;
      const cycle=Math.sin(gait*tau),breath=Math.sin(time*(four?1.05:1.45)+phase);
      lower=mix(lower,down?(four?.33:.25):warning?.095:stalking?.065:feeding?.08:recovering*.03,alpha);
      guard=mix(guard,warning?1:0,alpha);
      reach=mix(reach,pulse,1-Math.exp(-dt*19));
      const gape=attack?.53*(1-ease(age/.29)):.035+(warning?.31:feeding?.11+.14*(1+Math.sin(time*4)):0);
      opening=mix(opening,gape,1-Math.exp(-dt*15));
      // A successful answer freezes the simulation clock for this hunter.
      // Set the braced feet and slack jaw even when the frame has zero dt.
      if(stunned){
        load=guard=reach=turn=0;
        lower=four?.075:.12;
        bow=four?.11:.21;
        opening=.165;
      }
      const drop=hipHeight*(lower+load*.035);
      let centerY=-drop+hipHeight*(breath*.004+cycle*cycle*.014*load);
      const centerX=cycle*hipHeight*load*(four?.014:.024);
      const centerZ=hipHeight*(reach*(four?.095:.15)-guard*.038);
      translateRoot(centerX,centerY,centerZ);
      pose(root,-Math.atan(riseZ)*.78+(four?.048:.012)+reach*.045,0,
        Math.atan(riseX)*.72+load*cycle*.026-turn*.032+(down?.16:0));
      pose(spine,breath*.011+guard*.035,turn*.03+cycle*load*.013,0);
      const glance=time*(attention?.rate??(four?.62:.88))+phase*.9;
      const search=attention&&!stunned&&!attentive&&!attack&&!feeding?
        (1-load)*ease((Math.sin(glance*.74)-.39)/.53):0;
      const scan=Math.sin(glance+search*.38);
      const bowTarget=down?.29:feeding?.32+.09*Math.sin(time*2.4):stalking?.11:warning?-.075:state==="calm"?.14:0;
      if(!stunned)bow=mix(bow,bowTarget,alpha);
      pose(neck,bow+reach*(four?.24:.14)-recovering*.05,turn*.16+scan*(attentive?.09:.04),0);
      if(neckTip)pose(neckTip,bow*.38+breath*.013,turn*.045,0);
      pose(head,breath*.015+reach*.095+bow*.24-.072*search,
        scan*(attentive?.11:.045)+turn*.09+search*.16*Math.sin(glance*1.7),
        -turn*.035+bow*(stunned?.97:0)+search*(attention?.tilt??0)*Math.sin(glance));
      // A slow inhale, then a short head check and jaw release.
      const scent=attention&&!attentive&&!attack&&!feeding&&!stunned?
        (1-load)*ease((Math.cos(glance+.63)-.17)/.81):0;
      if(scent)head.bone.rotateX(-.051*scent);
      pose(jaw,opening+search*.086*(.5+.5*Math.sin(glance*3.6))+.112*scent,0,0);
      tail.forEach((j,i)=>{
        const travel=i/Math.max(1,tail.length-1);
        pose(j,breath*.008+lower*.045,Math.sin(gait*tau-i*.52)*load*(.029+.038*travel)
          +Math.sin(time*.64+phase-i*.48)*(.016+.026*travel)-turn*(four?.061:.035),0);
      });
      arms.forEach((arm,i)=>{
        const side=i?-1:1,wave=Math.sin(gait*tau+i*Math.PI);
        const tw=wave*load*(four?.13:.24),grip=guard*.70+reach*.91+.16*(1+Math.sin(time*1.19+i));
        pose(arm.upper,-tw-reach*(four?.22:.53)-(attention?.armLift??0),side*(reach*.13+guard*.07),side*reach*.08);
        pose(arm.elbow,tw*.56+reach*.12+(four?.03:.09)*breath,0,side*.03*wave);
        pose(arm.wrist,-grip*.105,side*(grip*.10+Math.sin(time*.97+i)*.055),side*tw*.25);
        arm.digits.forEach((digit,j)=>pose(digit,.18*grip+(j*.014)*breath,side*.03*grip,0));
      });

      // Lift a foot to a predicted landing. Plant in world coordinates while
      // the shoulders and pelvis continue turning and overtaking the contact.
      let neededDrop=0;
      for(const l of limbs){
        const f=(gait+l.phase)%1,duty=four?.65:.60,stance=f<duty,sole=l.sole;
        const homeX=x+scale*(cos*sole.x+sin*sole.z),homeZ=z+scale*(cos*sole.z-sin*sole.x);
        if(reset||stunned){l.print.set(homeX,0,homeZ);l.heading=yaw;l.swing=1;l.stance=stance;}
        const drift=Math.hypot(l.print.x-homeX,l.print.z-homeZ)/scale;
        const settle=footSpeed<.02&&drift>pace*.16&&limbs.every(b=>b.swing>=1);
        // Indominus carries its weight on only two legs. During a rapid pivot
        // the far ankle can exceed its stride before the near claw has landed.
        const canLift=four || limbs.every(other=>other===l||other.swing>=1);
        if(!reset&&canLift&&l.swing>=1&&((l.stance&&!stance)||drift>pace*.54||settle)){
          l.from.copy(l.print);l.fromYaw=l.heading;l.swing=0;
          l.duration=clamp(.38*pace/Math.max(.01,footSpeed),.13,four?.48:.40);
          const lead=l.duration*1.50,theta=yaw+clamp(spin*lead,-.62,.62);
          l.to.set(x+vx*lead+scale*(Math.cos(theta)*sole.x+Math.sin(theta)*sole.z),0,
            z+vz*lead+scale*(Math.cos(theta)*sole.z-Math.sin(theta)*sole.x));
          l.toYaw=theta;
        }
        l.stance=stance;
        const swinging=l.swing<1;
        let lift=0;
        if(swinging){
          l.swing=Math.min(1,l.swing+dt/l.duration);
          const progress=ease(l.swing);
          l.print.lerpVectors(l.from,l.to,progress);l.heading=l.fromYaw+angle(l.toYaw-l.fromYaw)*progress;
          lift=Math.sin(Math.PI*l.swing)*size*(l.front?.060:four?.075:.103);
        }
        // A stationary studio preview may drive the old speed-only API. Move
        // its virtual floor while normal wildlife uses the actual world track.
        if(preview){
          const swing=clamp((f-duty)/(1-duty),0,1);
          const shift=(stance?duty*.5-f:(ease(swing)-.5)*duty)*pace*scale;
          l.print.set(homeX+sin*shift,0,homeZ+cos*shift);
          lift=Math.sin(Math.PI*swing)*size*(four?.075:.103);
          l.heading=yaw;
        }
        if(reset||stunned||swinging||!sample){
          const s=Math.sin(l.heading),c=Math.cos(l.heading),r=size*.13;
          l.print.y=floor(l.print.x,l.print.z);
          const dz=(floor(l.print.x+s*r,l.print.z+c*r)-l.print.y)/r;
          const dx=(floor(l.print.x+c*r,l.print.z-s*r)-l.print.y)/r;
          const pitch=-Math.atan(clamp(dz,-.65,.65))+(swinging?.075*Math.sin(l.swing*tau):0);
          const roll=Math.atan(clamp(dx,-.65,.65)*Math.cos(pitch));
          l.floorQ.setFromEuler(euler.set(pitch,l.heading,roll,"YXZ"));
          // Fit the rigid pad to the highest support beneath its actual
          // footprint. Cache that elevation for the whole planted phase.
          if(sample){
            let supportY=-Infinity;
            for(const p of l.underside){
              W.copy(p).applyQuaternion(l.floorQ).multiplyScalar(scale);
              supportY=Math.max(supportY,floor(l.print.x+W.x,l.print.z+W.z)-W.y);
            }
            l.print.y=supportY+(attention?.sole??0)*scale;
          }
        }
        l.endWorld.copy(l.offset).applyQuaternion(l.floorQ).multiplyScalar(scale).add(l.print);l.endWorld.y+=lift;
        l.target.copy(l.endWorld);
        if(l.hockOffset)l.target.add(W.copy(l.hockOffset).applyQuaternion(l.floorQ).multiplyScalar(scale));
        l.upper.bone.getWorldPosition(A);
        const horizontal=(A.x-l.target.x)**2+(A.z-l.target.z)**2;
        const length=(l.len1+l.len2)*scale*.994;
        neededDrop=Math.max(neededDrop,A.y-l.target.y-Math.sqrt(Math.max(0,length*length-horizontal)));
      }
      centerY-=clamp(neededDrop/scale,0,hipHeight*.25);
      translateRoot(centerX,centerY,centerZ);
      for(const l of limbs)solve(l,scale);
    }
    return {animate,setGroundSampler(fn){ground=fn;lastX=NaN;}};
  };
})();
