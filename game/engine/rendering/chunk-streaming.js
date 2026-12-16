window.DinoIsland.createChunkStreaming = function (world) {
  "use strict";
  function loadTile(cx,cz){
    const key=cx+","+cz,tile={cx,cz,key,air:[],group:new world.T.Group(),heights:new Float32Array((world.intervals+1)**2)};
    tile.group.name="Safari tile "+key;
    tile.bed=world.makeBed(tile);world.chunks.set(key,tile);world.staticLayer.add(tile.group);
    const os=world.obstacles.length,bs=world.boxes.length,ps=world.portraitBatches.length,ds=world.detailedBatches.length;
    world.layer=tile.group;world.tileSigns=tile.signs=[];world.decorate(tile);world.tileSigns=null;world.finishBatches();world.layer=world.staticLayer;
    tile.obstacles=world.obstacles.splice(os);tile.boxes=world.boxes.splice(bs);tile.portraits=world.portraitBatches.splice(ps);
    tile.details=world.detailedBatches.splice(ds);tile.details.forEach(mesh=>mesh.visible=!world.qualityLow);
    world.shadeSpots.length=0;
  }

  function evict(tile){
    world.staticLayer.remove(tile.group);
    tile.bed.dispose();
    for(const mat of tile.signs){mat.map.dispose();mat.dispose();}
    tile.group.traverse(mesh=>{if(mesh.isInstancedMesh)mesh.dispose();});
    world.chunks.delete(tile.key);
  }

  // A distant wildlife site needs the same permanent obstacles from either
  // direction. Sample just its owning tile, without moving the player's window.
  // Only obstacle records survive the query. No distant meshes are rendered.
  const siteCache=new Map();
  let terrain;
  function siteSolids(c){
    if(terrain!==world.terrain){siteCache.clear();terrain=world.terrain;}
    if(siteCache.has(c.key))return siteCache.get(c.key);
    const temporary=!world.chunks.has(c.key);
    if(temporary)loadTile(c.cx,c.cz);
    const tile=world.chunks.get(c.key);
    const result={boxes:world.homeBoxes.concat(tile.boxes),obstacles:world.homeObstacles.concat(tile.obstacles)};
    if(temporary)evict(tile);
    if(siteCache.size>=32)siteCache.delete(siteCache.keys().next().value);
    siteCache.set(c.key,result);
    return result;
  }

  function stream(x,z) {
    const {cx,cz,key}=world.terrain.chunkAt(x,z);
    if(key===world.centerKey)return;
    const wanted=new Set();
    for(let j=cz-1;j<=cz+1;j++)for(let i=cx-1;i<=cx+1;i++)wanted.add(i+","+j);
    for(const tile of world.chunks.values())if(!wanted.has(tile.key))evict(tile);
    for(let j=cz-1;j<=cz+1;j++)for(let i=cx-1;i<=cx+1;i++)if(!world.chunks.has(i+","+j))loadTile(i,j);
    world.boxes.length=0;world.obstacles.length=0;world.portraitBatches.length=0;
    world.boxes.push(...world.homeBoxes);world.obstacles.push(...world.homeObstacles);world.portraitBatches.push(...world.homePortrait);
    for(const tile of world.chunks.values()){
      world.boxes.push(...tile.boxes);world.obstacles.push(...tile.obstacles);world.portraitBatches.push(...tile.portraits);
    }
    world.portraitCells=null;
    world.airCells.clear();for(const box of world.homeAir)world.addAirBounds(box);
    for(const tile of world.chunks.values())for(const box of tile.air)world.addAirBounds(box);
    world.indexSolids();world.updateMap(cx,cz);world.extendHorizon(cx,cz);world.centerKey=key;

    world.sea.position.x=cx*world.tileSize;world.sea.position.z=cz*world.tileSize;
    world.home.visible=Math.abs(x)<154&&Math.abs(z-25)<155;
  }

  function setQuality(quality) {
    const low = quality === "low" || quality === "Low" || quality === "economy";
    world.qualityLow=low;for(const tile of world.chunks.values())for(const mesh of tile.details)mesh.visible=!low;
    for (const mesh of world.detailedBatches) mesh.visible = !low;
    for (const mist of world.dynamicGroups) mist.mesh.visible = !low || mist.phase < 4;
  }
  return {evict, stream, setQuality, siteSolids};
};
