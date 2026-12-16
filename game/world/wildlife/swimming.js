(() => {
  "use strict";
  const I=window.DinoIsland;
  // Dedicated slots allow previously visited offshore cells to acquire their
  // water residents while keeping every saved land individual's ID intact.
  I.marineSpawn=function(park,seed,cx,cz,slot,serial){
    if(!park.waterAt || slot<3 || slot>4)return null;
    if(park.watershed && slot===3){
      for(const key of ["sarcosuchus","diplocaulus"]){
        const p=park.watershed.showcase[key];
        if(Math.floor(p.x/I.chunkSize)===cx && Math.floor(p.z/I.chunkSize)===cz && park.waterAt(p.x,p.z).depth>1.1)
          return {key,x:p.x,z:p.z,swimPhase:0};
      }
    }
    const shelf=cx===0 && cz===2;
    const rng=I.random((seed^Math.imul(cx,2246822519)^Math.imul(cz,3266489917)^Math.imul(slot,6673)^serial)>>>0);
    if(!shelf && slot===4)return null;
    const x=shelf?(slot===3?22:13):cx*I.chunkSize+14+rng()*20;
    const z=shelf?(slot===3?99:111):cz*I.chunkSize+17+rng()*16;
    const water=park.waterAt(x,z),habitat=water.habitat || "marine";
    if(["lake","estuary","stream"].includes(habitat)){
      if(water.depth<3)return null;
      const key=habitat==="estuary"?"sarcosuchus":"diplocaulus";
      return {x,z,key,swimPhase:rng()*Math.PI*2};
    }
    if(cz<2 || habitat!=="marine" || water.depth<7 || !shelf && rng()>.42)return null;
    const ocean=Object.keys(I.species).filter(k=>I.species[k].aquatic && I.species[k].habitat==="ocean");
    const key=shelf?(slot===3?"mosasaurus":"plesiosaurus"):ocean[Math.floor(rng()*ocean.length)];
    return {x,z,key,swimPhase:shelf?(slot===3?0:1):rng()*Math.PI*2};
  };
  function swimPose(a){
    const r=a.record,p=r.swimPhase,mosa=r.key==="mosasaurus";
    const inland=a.spec.habitat!=="ocean";
    const w=inland?Math.min(2.8,a.spec.length*.48):mosa?5.6:4.2;
    const h=inland?Math.min(1.25,a.spec.length*.38):mosa?2.2:2.8;
    return {x:r.homeX+Math.sin(p)*w,z:r.homeZ+Math.cos(p)*h,
      yaw:Math.atan2(w*Math.cos(p),-h*Math.sin(p))};
  }
  function swimHeight(park,a,x,z,yaw){
    const half=a.spec.length*a.scale*.51,dx=Math.sin(yaw)*half,dz=Math.cos(yaw)*half;
    const waters=[park.waterAt(x,z),park.waterAt(x+dx,z+dz),park.waterAt(x-dx,z-dz)];
    const inland=a.spec.habitat!=="ocean",margin=inland?a.spec.radius+.12:Math.max(1.7,a.spec.radius*1.5);
    const floor=Math.max(...waters.map(w=>w.bed))+margin;
    const surface=Math.min(...waters.map(w=>w.surface));
    const ceiling=surface-(inland?margin:1.9);
    if(floor>ceiling)return null;
    const depth=inland?margin+.10:a.key==="mosasaurus"?4.57:3.22;
    return Math.max(floor,Math.min(ceiling,surface-depth+Math.sin(a.record.swimPhase)*(inland?.09:.38)));
  }
  I.wakeSwimmer=function(park,a){
    const {x,z,yaw}=a.record;
    a.position.set(x,swimHeight(park,a,x,z,yaw)??(park.waterAt(x,z).surface-1.9),z);
    a.state=a.resolved?a.state:"swim";
  };
  I.swim=function(park,a,dt,time,player){
    const r=a.record;
    if(r.status==="stunned"){
      if(time<r.end){
        a.tick+=dt;
        a.model.animate(a.tick,0,"stunned",a.animPhase);
        return;
      }
      r.status="retreat";r.end=time+4;
    }
    let x,z,yaw;
    if(r.status==="retreat"){
      if(time>=r.end)return "retire";
      if(time<(a.bitePoseUntil||0)){
        a.state="bite";
        a.tick+=dt;
        a.model.animate(a.tick,0,a.state,a.animPhase);
        return;
      }
      a.state="retreat";a.speed=a.spec.runSpeed;
      yaw=Math.atan2(a.position.x-player.x,a.position.z-player.z);
      x=a.position.x+Math.sin(yaw)*dt*a.speed;z=a.position.z+Math.cos(yaw)*dt*a.speed;
      a.group.scale.setScalar(a.scale*Math.max(.02,Math.min(1,(r.end-time)*1.8)));
    }else{
      r.swimPhase=(r.swimPhase+dt*(a.key==="mosasaurus"?.16:.25))%(Math.PI*2);
      ({x,z,yaw}=swimPose(a));a.speed=a.spec.walkSpeed;
    }
    const y=swimHeight(park,a,x,z,yaw);
    if(y!==null){
      a.position.set(x,y,z);a.group.rotation.y=a.yaw=yaw;
    }
    a.tick+=dt;a.model.animate(a.tick,a.speed,a.state,a.animPhase);
  };
})();
