window.DinoIsland.createWorldSession = function (game) {
  "use strict";
  function read(key){try{return localStorage.getItem("alpha-dino-island."+key);}catch{game.storage=false;return null;}}

  function save(key,value){
    if(game.editorMode) return;
    try{localStorage.setItem("alpha-dino-island."+key,String(value));}catch{game.storage=false;}
  }

  function worldMenu(){
    const worlds=game.files.list(), list=game.$("world-list");
    list.replaceChildren(...worlds.map(w=>{
      const option=document.createElement("option");
      option.value=w.worldId;option.textContent="Beach "+w.seed+" · checkpoint "+w.checkpoint;
      return option;
    }));
    list.hidden=game.$("continue-world").hidden=!worlds.length;
  }

  function notice(text){
    game.portableStatus=text;
    game.$("world-status").textContent=text;
    game.$("title-status").textContent=text;
  }

  function checkpoint(writeFolder=true){
    if(game.editorMode){game.nextCheckpoint=Infinity;return null;}
    if(!game.worldId) return null;
    const e=game.r.encounter, view={...game.player};
    if(e && !game.dive.active){view.yaw=e.fromYaw;view.pitch=e.fromPitch;}
    const retaliation=e?.locked && !e.success && e.actor.spec.predator;
    const home={...game.park.start,pitch:0};
    const data={formatVersion:4,generatorVersion:2,catalogueVersion:2,watershedX:game.park.watershed.anchorX,worldId: game.worldId,seed:game.r.seed,
      checkpoint:++game.sequence,time:game.r.time,player:view,lastSafeFoot:{...view},home,
      helicopter:{...game.pilot.aircraft},mode:game.travelMode(),
      submarine:{...game.dive.pose,berthId:"home",...(game.dive.hull==="atlantic"?{hull:"atlantic"}:{})},lastSafeWater:{...game.dive.lastSafe},
      healthUnits:Math.max(0,game.r.health*2-(retaliation?2:0)),protection:Math.max(game.r.protection,e?game.r.time+game.S.recoverySeconds:0),
      streak:game.r.streak,hugPending: game.hugPending,score:game.r.score,encounters:game.r.charms,letters:[...game.r.completed],
      supplies:game.supplies.filter(p=>p.used).map(p=>p.id),wildlife:game.wildlife.serialize()};
    game.storage=game.files.cache(data);
    if(writeFolder && game.files.hasDirectory()) saveToFolder(data);
    game.nextCheckpoint=game.r.time+8;
    return data;
  }

  async function saveToFolder(data){
    try{
      await game.files.write(data);
      if(game.worldId===data.worldId) notice("Folder saved · checkpoint "+data.checkpoint);
    }catch{
      game.files.releaseDirectory();notice("Folder save interrupted. Use Save World to download a copy.");
    }
  }

  function exportWorld(){
    const data=checkpoint(false);
    if(game.files.hasDirectory()) return saveToFolder(data);
    game.files.download(data);notice("Exported checkpoint "+data.checkpoint+". Keep the downloaded JSON in the game folder when copying it.");
  }

  function restore(data){
    game.files.validate(data,w=>game.wildlife.validateSave(w));
    game.reset(data.seed,data.formatVersion===4?data.watershedX:game.I.watershedAnchor(data.wildlife.regions));
    game.worldId=data.worldId;game.sequence=data.checkpoint;
    Object.assign(game.r,{time:data.time,health:data.healthUnits/2,score:data.score,protection:data.protection,
      streak:data.streak,charms:data.encounters,completed:new Set(data.letters)});
    Object.assign(game.player,data.mode==="foot"?data.player:data.lastSafeFoot);
    game.park.stream(game.player.x,game.player.z);
    if(!game.r.health || !game.park.walkable(game.player.x,game.player.z,game.S.playerRadius)){
      Object.assign(game.player,game.park.start,{pitch:-.048});game.park.stream(game.player.x,game.player.z);
      if(!game.r.health) game.r.health=game.S.health;
    }
    game.equipment.unlockAudio();game.equipment.suspend(false);game.equipment.land();
    if(data.formatVersion>=2 && data.healthUnits>0){
      game.park.stream(data.helicopter.x,data.helicopter.z);
      game.pilot.restore(data.helicopter,data.mode==="submarine"?"foot":data.mode);
    }else game.pilot.reset();
    if(data.formatVersion>=3 && data.healthUnits>0) game.dive.restore(data.submarine,data.lastSafeWater,data.mode==="submarine");
    const observer=game.dive.active?game.subObserver():game.pilot.mode==="foot"?game.player:game.airObserver();
    game.park.stream(observer.x,observer.z);
    game.wildlife.reset(data.seed,observer,data.wildlife,data.time);
    game.hugPending=data.hugPending;
    for(const p of game.supplies){p.used=data.supplies.includes(p.id);p.mesh.visible=!p.used;}
    game.park.relays.forEach(p=>game.park.setRelayPower?.(p.id,game.r.completed.size));
    if(game.dive.active) game.dive.placeCamera();else if(game.pilot.mode==="foot") game.placeCamera();
    game.setPhase(game.dive.active?"submarine":game.pilot.mode==="foot"?"explore":"piloting");game.ui.stats(game.r);checkpoint();game.toast("World opened · Beach "+data.seed);
  }
  return {read, save, worldMenu, notice, checkpoint, saveToFolder, exportWorld, restore};
};
