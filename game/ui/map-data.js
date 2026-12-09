window.DinoIsland.createMapData = function (world) {
  "use strict";
  function updateMap(cx,cz){
    const left=(cx-1)*world.tileSize,right=(cx+2)*world.tileSize,north=(cz-1)*world.tileSize,south=(cz+2)*world.tileSize;
    Object.assign(world.map.bounds,{minX:left,maxX:right,minZ:north,maxZ:south});
    const shore=[[left,north],[right,north]];
    for(let x=right;x>=left;x-=2)shore.push([x,world.clamp(world.terrain.coastAt(x),north,south)]);
    world.map.shorelines=[shore];world.map.trails=[[],[]];
    for(let z=north;z<=Math.min(60,south);z+=2){
      const x=world.terrain.routeAt(z);world.map.trails[0].push([x,z]);world.map.trails[1].push([x+world.terrain.forkWidth(z),z]);
    }
    const w=world.terrain.watershed;
    world.map.waterways=[{points:w.route.map(p=>[p.x,p.z]),width:14}];
    world.map.lakes=[{...w.lake,rx:23,rz:20}];
    world.map.trails.push(w.footRoute.map(p=>[p.x,p.z]));
    world.map.regions=[...world.allPlaces,{name:"Tidegate",...w.bridge},{name:"Heron Lake",...w.lake}].filter(p=>p.x>left+4&&p.x<right-4&&p.z>north+4&&p.z<south-4);
    world.map.landmarks=world.map.regions;
  }
  return {updateMap};
};
