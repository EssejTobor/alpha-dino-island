window.DinoIsland.createRiverbank = function (world) {
  "use strict";
  function plantBanks(tile, w, b) {
    // Reeds, lilies and rounded submerged stones mark slow freshwater along the banks.
    const baseX=tile.cx*world.tileSize,baseZ=tile.cz*world.tileSize;
    if(baseX+world.tileSize>w.anchorX-55 && baseX<w.anchorX+55 && baseZ<58 && baseZ+world.tileSize>-82){
      const rng=world.random(world.terrain.decorationSeed(tile.cx,tile.cz)^0x74b82f);
      for(let j=0;j<140;j++){
        const x=baseX+world.tileSize*rng(),z=baseZ+world.tileSize*rng(),y=world.terrain.surface(x,z),bed=world.soilHeight(x,z);
        const depth=y-bed;
        if(depth<-.35 || depth>3.8 || Math.abs(z-b.z)<3.6 && Math.abs(x-b.x)<23)continue;
        const az=rng()*world.TAU,h=.75+.66*rng();
        if(depth<1.30) {
          world.part(world.reeds,world.leaf,"#899747",x,bed,z,h,h+Math.max(0,depth)*.54,h,0,az,0);
          if(depth>.10 && depth<1.05){
            for(let k=0;k<4;k++){
              const px=x+.64*rng()-.32,pz=z+.64*rng()-.32,r=.15+.22*rng();
              world.part(world.solidGeo.cylinder,world.surface,k%2?"#879e64":"#69905b",px,y+.017+.004*k,pz,r,.014,r*.86,0,rng()*world.TAU);
            }
          }
        }else {
          const r=.35+.80*rng();
          world.part(world.solidGeo.rock,world.mineral,"#969479",x,bed,z,r,r*.55,r*.84,.12,az);
          world.part(world.reeds,world.leaf,"#82975e",x+.4,bed,z+.28,h*.49,h*.52,h*.49,0,az);
          world.circle(x,z,r*.85,bed-.10,bed+r*.52,true,true);
        }
      }
    }
  }
  return {plantBanks};
};
