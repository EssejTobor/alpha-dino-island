/* The world steers the parent. Only its child rig banks, pitches and floats. */
(() => {
  "use strict";
  const I=window.DinoIsland,previous=I.makeCreature;
  const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi));

  // Keep the stroke continuous when speed changes. Reset on a timeline seek.
  function swimCycle(T,model,key,frequency){
    const spec=I.species[key],{group}=model,stroke=model.animate;
    const pose=new T.Group();
    pose.name="Swim posture";
    pose.add(...group.children.slice());
    group.add(pose);
    pose.rotation.order="YXZ";
    const shape=I.waterwayBuilds[key]?.shape;
    const paired=["longneck","pliosaur","turtle"].includes(shape);
    // Long bodies lead the bank before the tail swings round. Limit
    // reversal speed even for shorter swimmers with a long jaw.
    const pliosaur=shape==="pliosaur";
    const maxTurn=shape==="croc"?2.55:pliosaur?2.78:Math.min(3.55,2.95+4/spec.length);
    let last,heading,height,x,z,phase,effort,stun,bite,bank,pitch,moving;
    const motion={};
    const finish=I.swimmerEyes[key],signals={blink:{value:0},gaze:{value:0}};
    let local;
    if(finish){
      local=model.mesh.material.map(source=>{
        const copy=source.clone();
        I.finishArchiveSkin(T,copy,finish,signals);
        return copy;
      });
      model.mesh.material=local;
    }
    model.animate=function(t,speed,state,offset=0){
      const dt=t-last,reset=last===undefined || dt<0 || dt>.35;
      const yaw=group.rotation.y,y=group.position.y;
      const still=state==="stunned",snap=state==="bite";
      // The game follows an ellipse. Its ground speed varies even when
      // commanded speed is constant. Studio swims in place at the selected
      // speed, until the caller actually starts moving this resident.
      const travel=reset||dt===0?0:Math.hypot(group.position.x-x,group.position.z-z)/dt;
      if(reset)moving=false;
      if(travel>.001 && travel<2*spec.runSpeed)moving=true;
      const pace=moving && travel<2*spec.runSpeed?travel:speed;
      const effortGoal=still?0:snap?.12:state==="idle"?.29:
        .29+.71*clamp(pace/spec.walkSpeed,0,1)+.38*clamp((pace-spec.walkSpeed)/(spec.runSpeed-spec.walkSpeed),0,1);
      if(reset){
        pose.rotation.y=0;
        effort=effortGoal;stun=Number(still);bite=Number(snap);bank=0;pitch=0;
        phase=offset+t*frequency*(.22+.78*effort)*(1-stun);
      }else if(dt>0){
        // The broad paddles should finish their stroke as the trunk rolls.
        const follow=1-Math.exp(-dt*(pliosaur?2.52:5));
        effort+=(effortGoal-effort)*follow;
        stun+=(Number(still)-stun)*follow;
        bite+=(Number(snap)-bite)*(1-Math.exp(-dt*16));
        phase+=dt*frequency*(.22+.78*effort)*(1-stun);
        // The simulation can reverse in a frame when retreat starts. Turn
        // the visible rig through the shorter arc, then settle into alignment.
        const difference=yaw-heading-pose.rotation.y;
        const gap=Math.atan2(Math.sin(difference),Math.cos(difference));
        const step=clamp(gap*(1-Math.exp(-dt*8)),-maxTurn*dt,maxTurn*dt);
        pose.rotation.y=step-gap;
        const turn=step/dt;
        bank+=(clamp(-turn*.37,-.22,.22)-bank)*follow;
        pitch+=(clamp((height-y)/dt*.32,-.065,.065)-pitch)*follow;
      }
      heading=yaw;height=y;x=group.position.x;z=group.position.z;last=t;
      const swell=t*(.82+.33/Math.sqrt(spec.length))+offset;
      const coast=Math.max(0,Math.sin(.52*swell+.23*Math.sin(swell*1.61)))**4;
      const glide=state==="idle"?.8:paired?.39:.46;
      const drive=effort*(1-glide*coast*clamp(1.37-effort,0,1));
      pose.position.y=spec.length*(.004*Math.sin(swell)-.009*stun);
      pose.rotation.z=bank+(paired?.014:.031)*Math.sin(phase)*drive+.54*stun;
      pose.rotation.x=pitch+.017*Math.sin(swell+.5)+.096*stun-.058*bite;
      if(paired)pose.position.y-=spec.length*.004*Math.sin(phase-.7)*drive;
      const inspect=Math.max(0,Math.sin(.66*swell+.43*Math.cos(.83*swell)))**2;
      motion.look=inspect*Math.tanh(2.5*Math.sin(swell*.95))*(1-stun)*(1-bite);
      motion.drift=(1-clamp(effort,0,1))*(1-stun);
      pose.rotation.z+=motion.drift*.063*Math.sin(.82*swell);
      pose.rotation.x-=motion.drift*.035*inspect;
      if(shape==="croc")pose.position.y-=.068;
      if(key==="tylosaurus"){
        // Pause on an extended power stroke, then roll into the next sweep.
        pose.rotation.z+=.095*motion.look;
        pose.rotation.x-=.04*inspect*(1-stun);
      }
      motion.phase=phase;motion.effort=drive;motion.stun=stun;motion.bite=bite;motion.bank=bank;
      signals.gaze.value=motion.look;
      stroke(t,speed,state,offset,motion);
    };
    const dispose=model.dispose;
    model.dispose=()=>{local?.forEach(m=>m.dispose());group.remove(pose);dispose();};
    return model;
  }

  function safariSwimmer(T,key){
    const group=new T.Group(),skin=I.makeSafariSkin(T,key,group);
    group.name=I.species[key].name;
    const moss=key==="mosasaurus";
    // HUD prediction follows the main moving bones. Actual shots test the
    // complete skinned mesh once per trigger press, including eyes and fins.
    const outline=moss?[
      ["bip_head_06",.59],["bip_neck_05",.75],["bip_spine_2_04",.88],
      ["bip_spine_1_03",.92],["bip_spine_0_02",.83],["bip_pelvis_01",.73],
      ["bip_tail_1_026",.61],["bip_tail_2_027",.44],["bip_tail_3_028",.36],["bip_tail_4_029",.34]
    ]:[["Head",.47],["Spine",.92],["Tail",.5]];
    const volumes=outline.map(([name,radius])=>({bone:skin.mesh.skeleton.getBoneByName(name),radius}));
    const sphere=new T.Sphere(),intersection=new T.Vector3();
    function previewHit(ray,out){
      let distance=Infinity;
      for(const volume of volumes){
        sphere.center.setFromMatrixPosition(volume.bone.matrixWorld);
        sphere.radius=volume.radius*group.scale.x;
        if(!ray.intersectSphere(sphere,intersection))continue;
        const d=intersection.distanceTo(ray.origin);
        if(d<distance){distance=d;out.copy(intersection);}
      }
      return distance;
    }
    // Rotate about swim-space axes transformed once into each joint's bind frame.
    const joints=[],rotation=new T.Quaternion();
    function track(bone,axis,angle){
      const unit=new T.Vector3(Number(axis==="x"),Number(axis==="y"),Number(axis==="z"));
      unit.applyQuaternion(bone.getWorldQuaternion(new T.Quaternion()).invert()).normalize();
      joints.push({bone,unit,angle,rest:bone.quaternion.clone()});
    }
    let tail=0;
    for(const bone of skin.bones){
      const n=bone.name;
      if(!moss){
        // Original Gobkit model, available for comparison in Dinosaur Studio.
        if(/Leg|Hand/.test(n))track(bone,"z",p=>(n.startsWith("Left")?.30:-.30)*Math.sin(p+(n.endsWith("B")?-1.65:0)));
        else if(/Tail|Head|Spine/.test(n))track(bone,"y",p=>(n==="Tail"?.16:n==="Head"?.07:.045)*Math.sin(p+(n==="Tail"?-.9:.4)));
      }else if(/^bip_tail/.test(n)){
        const i=tail++;
        track(bone,"y",(p,m)=>(.071+i*.027)*Math.sin(p-i*.66)*m.effort+m.bank*.18);
      }else if(/bip_spine/.test(n)){
        track(bone,"y",(p,m)=>.018*Math.sin(p+.65)*m.effort-m.bank*.13);
      }else if(/bip_neck/.test(n)){
        track(bone,"y",(p,m)=>-.042*Math.sin(p+.65)*m.effort-m.bank*.2+.09*m.look);
      }else if(/bip_head/.test(n)){
        track(bone,"x",(p,m)=>.016*Math.sin(p*.62)-m.bite*.095);
      }else if(/bip_(upperarm|hip|lowerarm|knee)_/.test(n)){
        const side=n.includes("_l_")?1:-1,distal=/lowerarm|knee/.test(n);
        const delay=(/hip|knee/.test(n)?1.27:0)+(distal?.5:0);
        track(bone,"z",(p,m)=>side*((distal?.073:.15)*Math.sin(p-delay)*m.effort+.078-.17*m.stun)+m.bank*.38);
      }else if(/bip_eye/.test(n)){
        track(bone,"y",(p,m)=>.19*m.look+.028*Math.sin(1.78*p));
      }else if(/bip_jaw/.test(n)){
        // Supplied bind pose has an open mouth. Cruise with the lower jaw raised.
        track(bone,"x",(p,m)=>-.49+.022*Math.sin(p*.58)+.536*m.bite+.11*m.stun);
      }
    }
    function animate(t,speed,state,offset=0,motion){
      const phase=motion?.phase??t*2.5+offset;
      for(const j of joints){
        j.bone.quaternion.copy(j.rest).multiply(rotation.setFromAxisAngle(j.unit,j.angle(phase,motion)));
      }
    }
    return {group,mesh:skin.mesh,animate,previewHit,dispose:skin.dispose};
  }

  I.makeReferencePlesiosaurus=T=>safariSwimmer(T,"plesiosaurus");
  I.makeCreature=function(T,key,variant){
    if(!I.species[key]?.aquatic)return previous(T,key,variant);
    if(key==="tylosaurus"){
      const model=I.makeTylosaurus(T),clip=model.animate;
      model.animate=(t,speed,state,offset,motion)=>clip(motion.phase,speed,"swim",0);
      return swimCycle(T,model,key,1);
    }
    const native=I.makeWaterwayAnimal(T,key,variant);
    return native?swimCycle(T,native,key,I.waterwayBuilds[key].beat):swimCycle(T,safariSwimmer(T,key),key,2.13);
  };
})();
