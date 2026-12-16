window.DinoIsland.createInspection = function (game) {
  "use strict";
  function installInspection() {
    if(location.hash==="#inspect" || game.editorMode){
      function state(){
        return {phase:game.r.phase,prior:game.r.prior,mode:game.travelMode(),submarine:{...game.dive.pose},subHull:game.dive.hull,diveBerth:{...game.dive.berth},lastSafeWater:{...game.dive.lastSafe},helicopter:{...game.pilot.aircraft},lastSafeFoot:{...game.player},landingSite:game.pilot.site,view:{x:game.camera.position.x,y:game.camera.position.y,z:game.camera.position.z,yaw:game.camera.rotation.y,pitch:game.camera.rotation.x},seed:game.r.seed,discovered:[...game.wildlife.discovered],pace: game.pace,walkSpeed:game.walkSpeed(),running:game.input.walk && game.shiftKeys.size>0,time:game.r.time,protection:game.r.protection,health:game.r.health,score:game.r.score,best: game.best,streak:game.r.streak,charms:game.r.charms,completed:[...game.r.completed],player:{...game.player},walking:game.input.walk,steering:[game.input.x,game.input.y],area:game.park.area(game.player.x,game.player.z),encounter:game.r.encounter?{id:game.r.encounter.id,actor:game.r.encounter.actor.id,key:game.r.encounter.actor.key,automatic:game.r.encounter.automatic,answer:game.r.encounter.answer,hinted:game.r.encounter.hinted}:null,relay:game.r.relay?{id:game.r.relay.station.id,target:game.r.relay.target,answer:game.r.relay.answer}:null,actors:game.wildlife.snapshot(),thinkAt:game.wildlife.clock(),supplies:game.supplies.map(({id,x,z,used})=>({id,x,z,used})),worldId: game.worldId,checkpoint:game.sequence,chunks:game.park.activeChunks(),hug:game.visitor.active,hugPending: game.hugPending,textures:game.renderer.info.memory.textures,populationLimit:game.S.populationLimit,drawCalls:game.renderer.info.render.calls,triangles:game.renderer.info.render.triangles,geometries:game.renderer.info.memory.geometries,frames:game.rafCount,quality: game.quality,storage: game.storage,muted: game.muted,arrival:game.r.arrival};
      }
      function place(x,z,yaw=0,pitch=0){
        if(!game.park.walkable(x,z,game.S.playerRadius)) return false;
        Object.assign(game.player,{x,z,yaw,pitch});game.park.stream(x,z);game.wildlife.sync(game.player,game.r.time);game.clearInput();game.placeCamera();return true;
      }
      function face(key){
        if(key==="relay"){
          const station=game.park.relays[0];
          place(game.park.start.x,game.park.start.z);game.testPoint.set(station.x,game.park.ground(station.x,station.z)+station.height,station.z);game.facePoint(game.testPoint);return station.id;
        }
        const a=game.wildlife.actors.find(a=>a.active && (a.id===key || (a.key===key && !a.resolved))) || game.wildlife.actors.find(a=>a.active && a.key===key);
        if(!a) return null;
        const p=game.positionForActor(a,Math.max(5.3,a.spec.length*.86));
        place(p.x,p.z);game.facePoint(game.wildlife.point(a,game.lookPoint));return a.id;
      }
      window.IslandInspection=Object.freeze({state,place,face,world:()=>game.checkpoint(false),restore: game.restore,restart:seed=>game.start(false,seed),
        walkable:game.park.walkable,ground:game.park.ground,sight:(a,b)=>game.park.clearSight(new game.T.Vector3(...a),new game.T.Vector3(...b)),
        habitats:game.park.habitats,relays:game.park.relays,specs:Object.fromEntries(Object.entries(game.I.species).map(([key,s])=>[key,{name:s.name,letter:s.letter,height:s.reachHeight,length:s.length,fictional:!!s.fictional,predator:s.predator}])),
        watershed:()=>game.park.watershed,waterAt:game.park.waterAt,aim:()=>{const hit=game.wildlife.target(game.camera,game.dive.active);return hit?{type:hit.type,id:hit.object.id,key:hit.object.key}:null;},
        areaAt:game.park.area,
        ...(game.editorMode?{survey:game.editor.snapshot,residents:()=>game.wildlife.serialize().residents}:{}),
        advance:seconds=>{const steps=Math.min(12000,Math.ceil(seconds*20));for(let i=0;i<steps && game.r.phase==="explore";i++) game.tick(.05);return state();},
        renderer:()=>{const gl=game.renderer.getContext(),ext=gl.getExtension("WEBGL_debug_renderer_info");return {three:game.T.REVISION,renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),drawingBuffer:[gl.drawingBufferWidth,gl.drawingBufferHeight]};}
      });
    }
  }
  return {installInspection};
};
