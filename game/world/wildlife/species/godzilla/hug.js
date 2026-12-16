(() => {
  "use strict";
  const I = window.DinoIsland, instance = I.makeSafariSkin, load = I.loadSafariSkin, packages = I.safariPackages;
  function hugPose(T,rig) {
    const bones=new Map(rig.bones.map(b=>[b.name.replace(/_\d+$/,""),b]));
    const axis=new T.Quaternion(),rotation=new T.Euler(),world=new T.Quaternion();
    const joints=new Map();
    // The exported pads are curved. Resolve the bottom of the moving skin
    // instead of guessing a height from the stride phase or the ankle pivot.
    const toeSurface=[],point=new T.Vector3(),local=new T.Matrix4();
    function floorOffset(){
      const parent=rig.root.parent,mesh=rig.mesh;
      parent.updateWorldMatrix(true,true);
      mesh.updateMatrixWorld(true);
      local.copy(parent.matrixWorld).invert().multiply(mesh.matrixWorld);
      const height=i=>mesh.getVertexPosition(i,point).applyMatrix4(local).y;
      if(!toeSurface.length){
        const n=mesh.geometry.attributes.position.count;
        for(let i=0;i<n;i++)if(height(i)<.22)toeSurface.push(i);
      }
      let floor=Infinity;
      for(const i of toeSurface)floor=Math.min(floor,height(i));
      return Number.isFinite(floor)?-floor:0;
    }
    function pose(name,x,y,z) {
      const b=bones.get(name);
      let j=joints.get(b);
      if(!j) {
        const bp=b.parent.getWorldQuaternion(new T.Quaternion());
        j={rest:b.quaternion.clone(),parent:bp,inverse:bp.clone().invert()};joints.set(b,j);
      }
      axis.setFromEuler(rotation.set(x,y,z,"XYZ"));
      b.quaternion.copy(world.copy(j.inverse).multiply(axis).multiply(j.parent)).multiply(j.rest);
    }
    // Capture all rest frames before posing a parent. Rotations use the source model's Y-up, +Z-forward space.
    const sides=[["l",1],["r",-1]];
    for(const name of ["spine_0","spine_2","neck","neck_2","head","jaw","tail","tail_2","tail_5"])
      pose("bip_"+name,0,0,0);
    for(const [suffix] of sides)for(const name of ["hip","knee","foot","toe","collar","upperarm","lowerarm","hand","lid.T","lid.B"])
      pose("bip_"+name+"_"+suffix,0,0,0);
    const ease=x=>{const a=Math.max(0,Math.min(1,x));return a*a*(3-2*a);};
    // Sample both feet before either is lifted by the first step.
    floorOffset();
    return function(distance,remaining,hold) {
      const step=distance*3.65,run=ease(remaining/.8),open=ease((2.25-remaining)/1.75);
      const settle=ease(hold/.34),release=ease((hold-.76)/.32),reach=settle*(1-release);
      const squeeze=Math.sin(reach*Math.PI*.73),swing=Math.sin(step)*run;
      const glance=Math.sin(step-.46)*run;
      const blink=ease((hold-.22)/.14)*(1-ease((hold-.62)/.16));
      for(const [suffix,sign] of sides){
        // During stance the pad travels back by exactly the distance
        // covered. The other leg folds on its way to the next footprint.
        const turn=Math.PI*2,cycle=(step/turn+(sign>0?0:.5)+.25)%1;
        const u=Math.max(0,(cycle-.5)*2),lift=Math.sin(Math.PI*u)**2*run;
        const swingProgress=ease((u-.13)/.74);
        const stride=turn/3.65;
        const shift=(.25-cycle+swingProgress)*stride*run;
        // Solve the two links in the forward plane of the exported rig.
        const forward=.089+shift,drop=.69-.078*run-.156*lift;
        const length=Math.hypot(forward,drop),thigh=.489,shin=.390;
        const joint=(a,b)=>Math.acos(Math.min(1,(length*length+a*a-b*b)/(2*length*a)));
        const bearing=Math.atan2(forward,drop);
        const hip=.704-bearing-joint(thigh,shin),knee=-.620-bearing+joint(shin,thigh);
        pose("bip_hip_"+suffix,hip-.09*reach,0,0);
        pose("bip_knee_"+suffix,knee-hip+.18*reach,0,0);
        pose("bip_foot_"+suffix,-knee-.09*reach+.19*lift,0,0);
        pose("bip_toe_"+suffix,-.19*lift,0,0);
        pose("bip_collar_"+suffix,0,-sign*.16*reach,0);
        pose("bip_upperarm_"+suffix,-.49-.58*open-.24*reach+sign*.31*swing,
          sign*(.14*open-.27*reach),sign*(.21+.55*open-.44*reach));
        pose("bip_lowerarm_"+suffix,-.30-.09*open-.14*squeeze,-sign*(.10+.65*reach),0);
        pose("bip_hand_"+suffix,.23+.18*reach,-sign*.24*reach,sign*.26*squeeze);
        pose("bip_lid.T_"+suffix,.42*blink,0,0);
        pose("bip_lid.B_"+suffix,-.19*blink,0,0);
      }
      pose("bip_spine_0",.035*run+.025*reach,.107*swing,.055*glance);
      pose("bip_spine_2",-.065*reach,.036*glance,-.047*glance);
      pose("bip_neck",.053+.046*squeeze,-.095*swing,0);
      pose("bip_neck_2",.04-.04*reach,.19*reach,0);
      pose("bip_head",.101-.09*reach+.03*run*Math.sin(2*step),-.041*glance,.23*reach);
      pose("bip_jaw",-.16-.095*open+.04*run*Math.sin(2*step),0,0);
      pose("bip_tail",0,-.13*swing,0);
      pose("bip_tail_2",.046,-.13*glance,0);
      pose("bip_tail_5",0,-.15*Math.sin(step-1.14)*run+.08*reach,0);
      return floorOffset();
    };
  }
  I.makeVisitorPose=hugPose;
  I.createHugVisitor=function(T,scene,park) {
    let group=null,skin=null,animate=null,active=false,waiting=false,clock=0,hug=0,wantsSpawn=false,distanceRun=0;
    function clear(){
      active=false;waiting=false;wantsSpawn=false;clock=0;hug=0;
      if(group)group.visible=false;
    }
    function place(p) {
      if(!group){
        group=new T.Group();group.name="Godzillasaurus hug visitor";
        skin=instance(T,"godzilla",group);animate=hugPose(T,skin);
        scene.add(group);
      }
      let x=p.x,z=p.z;
      const eye=park.ground(x,z)+1.6;
      for(const distance of [5.2,3.7,2.4,1.6]){
        let found=false;
        for(const angle of [0,.32,-.32,.58,-.58]){
          const a=p.yaw+angle,xx=p.x-Math.sin(a)*distance,zz=p.z-Math.cos(a)*distance;
          if(park.walkable(xx,zz,.25)&&park.clearSight({x:p.x,y:eye,z:p.z},{x:xx,y:park.ground(xx,zz)+1.1,z:zz})){
            x=xx;z=zz;found=true;break;
          }
        }
        if(found)break;
      }
      group.visible=true;group.position.set(x,park.ground(x,z),z);
      group.rotation.y=Math.atan2(p.x-x,p.z-z);
      clock=0;hug=0;distanceRun=0;animate(0,Math.hypot(p.x-x,p.z-z)-1.38,0);
    }
    function start() {
      if(active)return false;
      active=true;
      if(packages.godzilla)wantsSpawn=true;
      else {waiting=true;load("godzilla").then(()=>{if(active&&waiting){waiting=false;wantsSpawn=true;}}).catch(e=>{clear();console.warn(e.message);});}
      return true;
    }
    function update(dt,p) {
      if(!active||waiting)return;
      if(wantsSpawn){place(p);wantsSpawn=false;}
      clock+=dt;
      const dx=p.x-group.position.x,dz=p.z-group.position.z,d=Math.hypot(dx,dz);
      const remaining=Math.max(0,d-1.38);
      if(!hug&&remaining>.001&&clock<2.2){
        const step=Math.min(remaining,dt*Math.min(3.2,1+clock*11,.72+remaining*4));
        const x=group.position.x+step*dx/d,z=group.position.z+step*dz/d;
        if(park.walkable(x,z,.2)){
          group.position.set(x,park.ground(x,z),z);
          distanceRun+=step;
        }
        group.rotation.y=Math.atan2(dx,dz);
      }else{
        hug+=dt;
        if(hug>1.08){clear();return;}
      }
      const left=hug?0:Math.max(0,Math.hypot(p.x-group.position.x,p.z-group.position.z)-1.38);
      group.position.y=park.ground(group.position.x,group.position.z)+animate(distanceRun,left,hug);
    }
    return {start,update,clear,get active(){return active;},dispose(){clear();if(skin){skin.dispose();scene.remove(group);}}};
  };
})();
