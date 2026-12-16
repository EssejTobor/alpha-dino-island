(() => {
  "use strict";
  const I=window.DinoIsland;
  // Test the body at its home and around the actual swimming loop. The
  // species is chosen from the animals that can turn in this patch of water.
  function fits(park,key,x,z){
    const a={key,spec:I.species[key],scale:1.03,record:{homeX:x,homeZ:z,swimPhase:0}};
    if(swimHeight(park,a,x,z,Math.PI/2)===null)return false;
    for(let i=0;i<16;i++){
      a.record.swimPhase=i*Math.PI/8;
      const p=swimPose(a);
      if(swimHeight(park,a,p.x,p.z,p.yaw)===null)return false;
    }
    return true;
  }

  I.makeWaterPopulation=(park,seed)=>{
    const sites=new Map(), size=I.chunkSize;
    const swimmers=Object.keys(I.species).filter(k=>I.species[k].enabled && I.species[k].aquatic).sort();
    const ocean=swimmers.filter(k=>I.species[k].habitat==="ocean");
    const inland=swimmers.filter(k=>I.species[k].habitat!=="ocean");
    function propose(cx,cz){
      const id=cx+","+cz;
      if(sites.has(id))return sites.get(id);
      const r=I.siteRandom(seed,cx,cz,61), chance=r(), rank=r();
      let site=null;
      // Only the watershed and coast have navigable water.
      if(chance<.72 && cz>=-2 && (cz>=1 || Math.abs((cx+.5)*size-park.watershed.anchorX)<70)){
        for(let i=0;i<16;i++){
          const x=(cx+.1+.8*r())*size,z=(cz+.1+.8*r())*size;
          if(Math.hypot(x-park.start.x,z-park.start.z)<46)continue;
          const water=park.waterAt(x,z), marine=water.habitat==="marine";
          if(marine ? chance>=.42 || water.depth<7 :
            !["lake","estuary","stream"].includes(water.habitat) || water.depth<3)continue;
          const pool=(marine?ocean:inland).filter(k=>fits(park,k,x,z));
          if(pool.length){site={x,z,pool,rank};break;}
        }
      }
      sites.set(id,site);
      return site;
    }
    return (cx,cz,slot,serial)=>{
      if(slot!==3)return null;
      const p=propose(cx,cz);
      if(!p)return null;
      for(let i=cx-1;i<=cx+1;i++)for(let j=cz-1;j<=cz+1;j++){
        const q=propose(i,j);
        if(q && q.rank>p.rank && Math.hypot(q.x-p.x,q.z-p.z)<32)return null;
      }
      const draw=I.siteRandom(seed,cx,cz,62+serial);
      return {x:p.x,z:p.z,key:p.pool[Math.floor(draw()*p.pool.length)],swimPhase:draw()*Math.PI*2};
    };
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
