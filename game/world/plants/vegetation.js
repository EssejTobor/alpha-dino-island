window.DinoIsland.createVegetation = function (world) {
  "use strict";
  function decorate(tile) {
    world.buildWatershed(tile);
    world.rand=world.random(world.terrain.decorationSeed(tile.cx,tile.cz));
    const baseX=tile.cx*world.tileSize,baseZ=tile.cz*world.tileSize;
    // This separate stream leaves the onshore decoration sequence stable for older worlds.
    const marineRandom = world.random(world.terrain.decorationSeed(tile.cx,tile.cz) ^ 0x2de5c9);
    if (baseZ+world.tileSize>69) for (let n=0;n<38;n++) {
      const x=baseX+marineRandom()*world.tileSize,z=baseZ+marineRandom()*world.tileSize;
      const bed=world.soilHeight(x,z);
      if (z<world.terrain.coastAt(x)+6 || bed>-3.1 || Math.hypot(x-22,z-73)<8) continue;
      const h=.52+marineRandom()*1.5, turn=marineRandom()*world.TAU;
      if (n%4===0) {
        const r=.8+marineRandom()*1.25;
        world.part(world.solidGeo.rock,world.mineral,"#8e9784",x,bed+.15,z,r,h*.67,r*.8,.12,turn,-.08);
        world.circle(x,z,r*1.15,bed-.2,bed+.18+h*.78);
        // Colonies of tube sponges create a different silhouette from the tall ribbon kelp.
        for(let j=0;j<5;j++) {
          const a=turn+j*2.4, w=.12+marineRandom()*.15, ht=.24+marineRandom()*.40;
          const px=x+.48*r*Math.sin(a),pz=z+.48*r*Math.cos(a),py=bed+h*.48;
          world.part(world.solidGeo.trunk,world.surface,j%2?"#bf795e":"#d59a64",px,py+ht*.45,pz,w,ht,w,0,turn,.12);
          world.part(world.solidGeo.cylinder,world.surface,"#523e33",px-ht*.055,py+ht*.96,pz,w*.59,.014,w*.59,0,turn,.12);
        }
      } else {
        for(let j=0;j<4;j++){
          const a=turn+j*1.8,s=h*(.65+.5*marineRandom());
          world.part(world.banana,world.leaf,j%2?"#778e49":"#99a458",x+.18*Math.sin(a),bed-.04,z+.18*Math.cos(a),
            .19*s,s*.85,.18*s,.32*Math.cos(a),a,.28*Math.sin(a));
        }
      }
    }
    const pads=[];
    for(let sz=Math.floor((baseZ-25)/world.terrain.sector);sz<=Math.floor((baseZ+world.tileSize+25)/world.terrain.sector);sz++)
      for(let sx=Math.floor((baseX-25)/world.terrain.sector);sx<=Math.floor((baseX+world.tileSize+25)/world.terrain.sector);sx++){
        const pad=world.terrain.landingPatch(sx,sz);if(pad)pads.push(pad);
      }
    for(let n=0;n<125;n++){
      const x=baseX+world.range(.1,world.tileSize-.1),z=baseZ+world.range(.1,world.tileSize-.1);
      const y=world.soilHeight(x,z), tree=n<26, trail=world.terrain.oldTrail(x,z);
      if(trail<(tree?5:3.6) || Math.abs(z-world.terrain.riverAt(x))<3 || y<-.22)continue;
      if(world.sightingLane(x,z) || (z>24 && z<63 && x>-44 && x<31) || (Math.abs(x-19)<4 && z>58 && z<77))continue;
      if(world.supplies.some(p=>Math.hypot(x-p.x,z-p.z)<2.3) || world.relays.some(p=>Math.hypot(x-p.x,z-p.z)<2.3))continue;
      const density=world.terrain.cover(x,z);
      if(tree && (world.rand()> .13 + density*.72 || y<.26))continue;
      // Keep the decoration RNG sequence stable outside the reserved flight footprint.
      const w=world.terrain.watershed;
      world.omitPlant=world.terrain.footDistance(x,z)<(tree?5.2:3.4) || Math.hypot(x-w.landing.x,z-w.landing.z)<(tree?25:15) ||
        [w.showcase.allosaurus,w.showcase.pachycephalosaurus,w.showcase.titanosaurus].some(p=>Math.hypot(x-p.x,z-p.z)<7) ||
        pads.some(pad=>Math.hypot(x-pad.x,z-pad.z)<(tree?25:15));
      world.capturePlant=!world.omitPlant;world.plantBounds.makeEmpty();
      if(tree){
        const ht=world.range(4.9,9.5)*(1+.24*density);
        if(world.terrain.coastAt(x)-z<17 || (density<.52 && world.rand()<.36)) world.palm(x,z,ht);
        else if(density>.63 && n%3===0)world.canopyTree(x,z,ht*1.33);
        else world.broadTree(x,z,ht);
      } else if(n%9===0){
        world.stone(x,z,world.range(.45,1.65));
      } else {
        const sz=world.range(.45,1.2),wet=Math.abs(z-world.terrain.riverAt(x))<7;
        const geom=wet?world.reeds:(n%4===0?world.fern:(n%11===0?world.banana:world.grass));
        world.part(geom,world.leaf,world.choose(world.fernColors),x,y-.02,z,sz,sz,sz,0,world.range(0,world.TAU),0,n%4!==0&&!wet);
      }
      if(!world.plantBounds.isEmpty())tile.air.push(world.plantBounds.clone());
      world.capturePlant=false;world.omitPlant=false;
    }
  }
  return {decorate};
};
