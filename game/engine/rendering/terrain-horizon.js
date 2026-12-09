window.DinoIsland.createTerrainHorizon = function (world) {
  "use strict";
  function makeHorizon() {
    const horizonGeometry=new world.T.BufferGeometry(), ringOffsets=[0,6,18,36,60,90,132,186,250];
    const sideSteps=world.intervals*3,ringCount=sideSteps*4,ringVertices=ringOffsets.length*ringCount;
    const ringPositions=new Float32Array(ringVertices*3),ringColors=new Float32Array(ringVertices*3);
    const ringUvs=new Float32Array(ringVertices*2),ringIndices=[];
    for(let row=1;row<ringOffsets.length;row++)for(let i=0;i<ringCount;i++){
      const a=(row-1)*ringCount+i,b=(row-1)*ringCount+(i+1)%ringCount;
      ringIndices.push(a,b,a+ringCount,b,b+ringCount,a+ringCount);
    }
    horizonGeometry.setIndex(ringIndices);
    horizonGeometry.setAttribute("position",new world.T.BufferAttribute(ringPositions,3));
    horizonGeometry.setAttribute("color",new world.T.BufferAttribute(ringColors,3));
    horizonGeometry.setAttribute("uv",new world.T.BufferAttribute(ringUvs,2));
    const horizonLand=new world.T.Mesh(horizonGeometry,world.bedMaterial);
    horizonLand.name="Distant coastline";horizonLand.frustumCulled=false;world.layer.add(horizonLand);
    return {horizonGeometry, ringOffsets, sideSteps, ringCount, ringPositions, ringColors, ringUvs};
  }

  function extendHorizon(cx,cz){
    const x0=(cx+.5)*world.tileSize,z0=(cz+.5)*world.tileSize;
    for(let row=0;row<world.ringOffsets.length;row++){
      const extent=1.5*world.tileSize+world.ringOffsets[row];
      for(let side=0;side<4;side++)for(let j=0;j<world.sideSteps;j++){
        const d=extent*(2*j/world.sideSteps-1);
        const x=x0+[d,extent,-d,-extent][side],z=z0+[-extent,d,extent,-d][side];
        const k=row*world.ringCount+side*world.sideSteps+j,y=world.terrain.height(x,z);
        world.ringPositions.set([x,y,z],k*3);world.ringUvs.set([x*.46,z*.46],k*2);
        world.groundColor(x,z,y);world.ringColors.set([world.tint.r,world.tint.g,world.tint.b],k*3);
      }
    }
    for(const attr of ["position","color","uv"])world.horizonGeometry.attributes[attr].needsUpdate=true;
    world.horizonGeometry.computeVertexNormals();
  }
  return {makeHorizon, extendHorizon};
};
