window.DinoIsland.createHullClearance = function (world) {
  "use strict";
  function subBlocks(from,to) {
    const shell=world.submarineShell;
    if(!shell?.visible)return false;
    const p=shell.position,reach=2.65;
    if(Math.max(from.x,to.x)<p.x-reach || Math.min(from.x,to.x)>p.x+reach ||
       Math.max(from.z,to.z)<p.z-reach || Math.min(from.z,to.z)>p.z+reach ||
       Math.max(from.y,to.y)<p.y-1.14 || Math.min(from.y,to.y)>p.y+1.23)return false;
    world.aircraftRay.ray.origin.copy(from);
    const ray=world.aircraftRay.ray.direction.subVectors(to,from),distance=ray.length();
    if(distance<.03)return false;
    ray.multiplyScalar(1/distance);world.aircraftRay.near=.012;world.aircraftRay.far=distance-.012;
    shell.updateWorldMatrix(true,true);world.aircraftHits.length=0;
    world.aircraftRay.intersectObject(shell,true,world.aircraftHits);
    return world.aircraftHits.length>0;
  }

  function waterAt(x,z) {
    const bed=world.soilHeight(x,z),surface=world.terrain.surface(x,z),depth=Math.max(0,surface-bed);
    const habitat=depth>.09?world.terrain.habitat(x,z):"land";
    return {bed,surface,depth,habitat,navigable:habitat!=="feeder" && depth>=2.7};
  }

  function hullFloor(x,z,yaw) {
    let floor=-Infinity;
    const dx=Math.sin(yaw),dz=Math.cos(yaw);
    for (const along of [-1.33,0,1.33]) {
      const cx=x+dx*along, cz=z+dz*along, radius=along===0?1.33:.99;
      for(const [u,v] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[.71,.71],[-.71,.71],[.71,-.71],[-.71,-.71]]) {
        floor=Math.max(floor,world.soilHeight(cx+u*radius,cz+v*radius));
      }
      if(world.terrain.habitat(cx,cz)==="feeder" && world.terrain.surface(cx,cz)-world.soilHeight(cx,cz)<2.7)return Infinity;
      if (Math.abs(cx-19)<1.7+radius && cz>=59-radius && cz<=73+radius) return Infinity;
      const bin=world.solidCells?.get(world.cellKey(Math.floor(cx/12),Math.floor(cz/12)));
      if (bin) for(const ob of bin.obstacles) {
        if(Math.hypot(cx-ob.x,cz-ob.z)<radius+ob.r) floor=Math.max(floor,ob.top);
      }
    }
    return floor+1.16;
  }
  return {subBlocks, waterAt, hullFloor};
};
