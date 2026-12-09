window.DinoIsland.createClearance = function (world) {
  "use strict";
  function addAirBounds(bounds){
    const minI=Math.floor((bounds.min.x-9)/12), maxI=Math.floor((bounds.max.x+9)/12);
    const minJ=Math.floor((bounds.min.z-9)/12), maxJ=Math.floor((bounds.max.z+9)/12);
    for(let i=minI;i<=maxI;i++)for(let j=minJ;j<=maxJ;j++){
      const key=i+","+j;
      if(!world.airCells.has(key))world.airCells.set(key,[]);
      world.airCells.get(key).push(bounds);
    }
  }

  function overlaps(bounds,x,z,r){
    const dx=Math.max(bounds.min.x-x,0,x-bounds.max.x),dz=Math.max(bounds.min.z-z,0,z-bounds.max.z);
    return dx*dx+dz*dz<=r*r;
  }

  function hullBlocks(from,to){
    if(!world.parkedAircraft || !world.aircraftShell)return false;
    const p=world.parkedAircraft;
    if(Math.max(from.x,to.x)<p.x-8 || Math.min(from.x,to.x)>p.x+8 ||
        Math.max(from.z,to.z)<p.z-8 || Math.min(from.z,to.z)>p.z+8)return false;
    const y=world.aircraftShell.position.y;
    if(Math.max(from.y,to.y)<y || Math.min(from.y,to.y)>y+4)return false;
    world.aircraftRay.ray.origin.copy(from);
    const direction=world.aircraftRay.ray.direction.subVectors(to,from);
    const distance=direction.length();
    if(distance<.01)return false;
    direction.multiplyScalar(1/distance);
    world.aircraftRay.near=.01;world.aircraftRay.far=distance-.01;
    // Direct shell children include the solid cabin, skids and tail boom.
    // Spinning blade groups are intentionally outside this sight test.
    world.aircraftShell.updateWorldMatrix(true,true);world.aircraftHits.length=0;
    world.aircraftRay.intersectObjects(world.aircraftShell.children,false,world.aircraftHits);
    return world.aircraftHits.length>0;
  }

  function flightFloor(x,z){
    // The 3 m inner disc covers the skids/hull. Tail and rotor overhang the
    // center out to 8.8 m with at least 1.2 m underside clearance.
    let floor=Math.max(world.terrain.surface(x,z),world.ground(x,z));
    for(const [c,s] of world.bearings){
      floor=Math.max(floor,world.ground(x+c*2.8,z+s*2.8),world.ground(x+c*5.5,z+s*5.5)-1.2,world.ground(x+c*8.8,z+s*8.8)-1.2);
    }
    const near=world.airCells.get(Math.floor(x/12)+","+Math.floor(z/12));
    if(near)for(const box of near){
      if(box.max.y+.16<=floor || !overlaps(box,x,z,8.8))continue;
      const top=box.max.y+.16-(overlaps(box,x,z,3)?0:1.2);
      floor=Math.max(floor,top);
    }
    return floor;
  }

  function flightStream(x,z,dx=0,dz=0){
    // 12 m of lead plus the always-ready neighbouring tile covers rotor
    // sweep, a reversal and a full second of travel at cruise speed.
    const scale=12/Math.max(1,Math.hypot(dx,dz));
    world.stream(x+dx*scale,z+dz*scale);
  }

  function validLanding(site){
    if(!site || !world.chunks.has(world.terrain.chunkAt(site.x,site.z).key))return false;
    const reference=site.id==="home"?world.homeSite:site.id==="lake-clearing"?world.terrain.watershed.landing:world.terrain.landingPatch(Math.floor(site.x/world.terrain.sector),Math.floor(site.z/world.terrain.sector));
    if(!reference || reference.id!==site.id || reference.x!==site.x || reference.z!==site.z)return false;
    if(flightFloor(site.x,site.z)>site.y+.14 || !world.walkable(site.exit.x,site.exit.z,.4))return false;
    return true;
  }

  function landingSite(x,z,skipId){
    // Enumerate sectors in increasing lower-bound distance. The coast has
    // no land in rows south of zero, even when the aircraft is far offshore.
    const size=world.terrain.sector,seen=new Set(),pending=[];
    let best=skipId==="home"?null:world.homeSite,dist=best?Math.hypot(best.x-x,best.z-z):Infinity;
    const lakeSite=world.terrain.watershed.landing,ld=Math.hypot(lakeSite.x-x,lakeSite.z-z);
    if(lakeSite.id!==skipId && ld<dist){best=lakeSite;dist=ld;}
    function enqueue(cx,cz){
      const id=cx+","+cz;
      if(cz>0 || seen.has(id))return;
      seen.add(id);
      const left=cx*size,top=cz*size;
      const bound=Math.hypot(Math.max(left+21-x,0,x-left-75),Math.max(top+21-z,0,z-top-75));
      if(bound<=dist)pending.push({cx,cz,bound});
    }
    enqueue(Math.floor(x/size),Math.min(0,Math.floor(z/size)));
    while(pending.length){
      pending.sort((a,b)=>b.bound-a.bound);
      const {cx,cz,bound}=pending.pop();
      if(bound>dist)break;
      const pad=world.terrain.landingPatch(cx,cz);
      if(pad && pad.id!==skipId){
        const d=Math.hypot(pad.x-x,pad.z-z);
        if(d<dist || d===dist && pad.id<best.id){best=pad;dist=d;}
      }
      enqueue(cx+1,cz);enqueue(cx-1,cz);enqueue(cx,cz+1);enqueue(cx,cz-1);
    }
    return best;
  }
  return {addAirBounds, hullBlocks, flightFloor, flightStream, validLanding, landingSite};
};
