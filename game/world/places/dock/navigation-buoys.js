window.DinoIsland.createNavigationBuoys = function (world) {
  "use strict";
  function markWaterCourse(w, owns) {
    // Port/starboard pairs are visible above the surface and from the cockpit.
    for(let i=1;i<w.route.length-1;i+=2){
      const p=w.route[i];
      for(const side of [-1,1]){
        const x=p.x+side*(p.z>43?8:5.5),z=p.z;
        if(!owns({x,z}))continue;
        const y=world.terrain.surface(x,z),bed=world.soilHeight(x,z),color=side===1?"#e4914c":"#56b69d";
        world.part(world.solidGeo.cylinder,world.surface,color,x,y+.08,z,.48,.31,.48);
        world.rod([x,y+.10,z],[x,y+1.58,z],.095,"#e3d9a7");
        world.part(world.solidGeo.cylinder,world.lamp,color,x,y+1.28,z,.18,.34,.18);
        world.rod([x,bed,z],[x,y-.12,z],.028,"#7f8975");
        for(let n=0;n<3;n++)world.part(world.solidGeo.cylinder,world.surface,color,x,y-1.2-n,z,.12,.14,.12);
      }
    }
  }
  return {markWaterCourse};
};
