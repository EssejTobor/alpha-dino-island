(() => {
  "use strict";
  const I = window.DinoIsland, instance = I.makeSafariSkin, load = I.loadSafariSkin, packages = I.safariPackages;
  function hugPose(T,rig) {
    const bones=new Map(rig.bones.map(b=>[b.name.replace(/_\d+$/,""),b]));
    const axis=new T.Quaternion(),rotation=new T.Euler(),world=new T.Quaternion();
    const joints=new Map();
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
    for(const name of ["hip_l","hip_r","knee_l","knee_r","upperarm_l","upperarm_r","lowerarm_l","lowerarm_r","head","tail","tail_2"]){
      pose("bip_"+name,0,0,0);
    }
    return function(t,reach) {
      const swing=Math.sin(t*11)*(1-reach);
      for(const [suffix,sign] of [["l",1],["r",-1]]){
        pose("bip_hip_"+suffix,-.36*sign*swing,0,0);
        pose("bip_knee_"+suffix,.33*Math.max(0,sign*swing),0,0);
        pose("bip_upperarm_"+suffix,-.91-.46*reach,0,sign*(.49-.16*reach));
        pose("bip_lowerarm_"+suffix,-.28,-sign*(.06+.56*reach),0);
      }
      pose("bip_head",.03*Math.sin(t*8)-.08*reach,0,.025*Math.sin(t*5));
      pose("bip_tail",0,.09*Math.sin(t*6),0);
      pose("bip_tail_2",.05,.11*Math.sin(t*6-.7),0);
    };
  }
  I.createHugVisitor=function(T,scene,park) {
    let group=null,skin=null,animate=null,active=false,waiting=false,clock=0,hug=0,wantsSpawn=false;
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
      clock=0;hug=0;animate(0,0);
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
      if(!hug&&d>1.38&&clock<2.2){
        const step=Math.min(d-1.38,dt*3.2);
        const x=group.position.x+step*dx/d,z=group.position.z+step*dz/d;
        if(park.walkable(x,z,.2))group.position.set(x,park.ground(x,z)+.032*Math.abs(Math.sin(clock*11)),z);
        group.rotation.y=Math.atan2(dx,dz);
      }else{
        hug+=dt;
        if(hug>.52){clear();return;}
      }
      animate(clock,Math.min(1,hug/.26));
    }
    return {start,update,clear,get active(){return active;},dispose(){clear();if(skin){skin.dispose();scene.remove(group);}}};
  };
})();
