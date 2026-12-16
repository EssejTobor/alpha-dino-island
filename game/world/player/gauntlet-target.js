window.DinoIsland.createGauntletTarget = function (wildlife) {
  "use strict";
  function point(a,out) {
    const height=a.spec.aquatic?0:(a.spec.reachHeight+1.48*(a.shore?.swim||0))*a.scale*(a.state==="down"?.60:1);
    return out.set(a.position.x,a.position.y+height,a.position.z);
  }

  function submergedTarget(camera,preview) {
    wildlife.waterRay.set(camera.position,wildlife.ray);
    wildlife.waterRay.far=wildlife.S.reach;
    let nearest=null;
    for(const a of wildlife.actors){
      if(!a.active || (!a.spec.aquatic && !a.shore?.swim))continue;
      // Cheap broad phase before raycasting the animated skin and flippers.
      if(wildlife.waterRay.ray.distanceSqToPoint(a.position)>(a.spec.length*.64)**2 ||
        camera.position.distanceTo(a.position)>wildlife.S.reach+a.spec.length*.6)continue;
      const mesh=a.model.mesh;
      if(a.shore)a.group.updateMatrixWorld(true);
      else a.group.updateWorldMatrix(true,true);
      const hit=preview?{distance:a.model.previewHit(wildlife.waterRay.ray,wildlife.previewPoint),point:wildlife.previewPoint}:
        wildlife.waterRay.intersectObject(mesh,false)[0];
      if(hit && hit.distance<=wildlife.S.reach && (!nearest || hit.distance<nearest.distance) && wildlife.park.waterClear(camera.position,hit.point)){
        wildlife.waterHit.copy(hit.point);nearest={type:"animal",object:a,point:wildlife.waterHit,distance:hit.distance};
      }
    }
    // Watching a Plesiosaurus can also screen an animal swimming behind it.
    return nearest?.object.spec.interaction==="stun" && !nearest.object.resolved?nearest:null;
  }

  function target(camera,diving=false,preview=false) {
    camera.getWorldDirection(wildlife.ray);
    if(diving)return submergedTarget(camera,preview);
    const pos=camera.position;
    let best=null,bestDepth=Infinity,bestError=Infinity;
    function consider(type,object,x,y,z,width,height,range) {
      wildlife.sample.set(x,y,z);wildlife.v.copy(wildlife.sample).sub(pos);
      const depth=wildlife.v.dot(wildlife.ray);
      if(depth<=.15 || depth>range || depth>bestDepth+2) return;
      const lateral=Math.hypot(wildlife.v.x-wildlife.ray.x*depth,wildlife.v.z-wildlife.ray.z*depth);
      const vertical=Math.abs(wildlife.v.y-wildlife.ray.y*depth);
      const assist=depth*wildlife.S.assistAngle;
      const miss=Math.hypot(lateral/(width+assist),vertical/(height+assist));
      if(miss>1 || (best && depth>bestDepth-2 && miss>=bestError)) return;
      if(!wildlife.park.clearSight(pos,wildlife.sample)) return;
      best={type,object};bestDepth=depth;bestError=miss;wildlife.bestPoint.copy(wildlife.sample);
    }
    for(const a of wildlife.actors){
      if(!a.active || a.spec.aquatic || a.resolved || (!a.spec.predator && a.state!=="down")) continue;
      const s=a.spec, p=a.position, y=p.y+s.reachHeight*a.scale*(a.state==="down"?.60:1);
      for(const k of [0,.23,-.22]){
        const along=s.length*a.scale*k;
        consider("animal",a,p.x+Math.sin(a.yaw)*along,y+Math.max(0,k)*s.reachHeight*.4,p.z+Math.cos(a.yaw)*along,s.radius*.84,Math.max(.25,s.reachHeight*.35),wildlife.S.reach);
      }
      if(a.shore){
        // The sail and muzzle remain visible when the torso is submerged.
        const dx=Math.sin(a.yaw)*a.scale,dz=Math.cos(a.yaw)*a.scale;
        consider("animal",a,p.x+dx,y+1.57*a.scale,p.z+dz,s.radius,.99*a.scale,wildlife.S.reach);
        consider("animal",a,p.x+5.25*dx,y+(.75+.49*a.shore.swim)*a.scale,p.z+5.25*dz,.65,.58,wildlife.S.reach);
      }
      if(a.key==="brachio") consider("animal",a,p.x+Math.sin(a.yaw)*s.length*.19,y+s.reachHeight*.92,p.z+Math.cos(a.yaw)*s.length*.19,s.radius*.55,s.reachHeight*.56,wildlife.S.reach);
    }
    for(const r of wildlife.park.relays) consider("relay",r,r.x,wildlife.park.ground(r.x,r.z)+r.height,r.z,.66,.85,wildlife.S.relayReach);
    if(best){best.point=wildlife.bestPoint;best.distance=bestDepth;}
    return best;
  }
  return {point, target};
};
