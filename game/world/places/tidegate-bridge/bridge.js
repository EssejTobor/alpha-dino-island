window.DinoIsland.createBridge = function (world) {
  "use strict";
  function bridgeDeck(){
    const p=world.terrain.watershed.bridge;
    return {...world.segment(p.x-21,p.z,p.x+21,p.z),width:4.6,y:2.6};
  }

  function buildBridge(tile, w, b, owns) {
    if(owns(b)){
      const y=world.tideBridge.y,half=2.30;
      world.box(b.x,y-.14,b.z,42,.28,4.60,"#ac9980",0,0,0,world.deckWood);
      for(const side of [-1,1]){
        const z=b.z+side*half;
        for(const dx of [-19,19]){
          const bottom=world.soilHeight(b.x+dx,z)-.24;
          world.box(b.x+dx,(bottom+y)/2,z,1.1,y-bottom,1.25,"#908b76",0,0,0,world.mineral);
        }
        // Ochre bowstring trusses leave the navigable opening completely clear.
        let last=[b.x-21,y+.48,z];
        for(let j=1;j<=12;j++){
          const t=j/12,x=b.x-21+42*t, arch=y+.48+3.1*Math.sin(t*Math.PI);
          world.rod(last,[x,arch,z],.16,"#b7673b");
          world.rod([last[0],y+.18,z],[x,arch,z],.074,"#cf8550");
          world.rod([x,y+.12,z],[x,arch,z],.075,"#d09d6c");
          last=[x,arch,z];
        }
        world.box(b.x,y+.64,z,42,.12,.16,"#ebbc7e");
        world.box(b.x,y-.24,z,42,.54,.28,"#795640");
        world.block(b.x,z,42,.19,y-.50,y+1.05);
      }
      tile.air.push(new world.T.Box3(new world.T.Vector3(b.x-21,y-.5,b.z-2.5),new world.T.Vector3(b.x+21,y+3.8,b.z+2.5)));
    }
    if(owns(w.footRoute[5]))world.trailSign(w.footRoute[5].x+2,32,-1.16,"TIDEGATE BRIDGE","HERON LAKE  →");
  }
  return {bridgeDeck, buildBridge};
};
