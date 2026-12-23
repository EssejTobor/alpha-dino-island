(() => {
  "use strict";
  const I = window.DinoIsland;
  I.trailSpecies=Object.freeze(Object.keys(I.species).filter(k=>I.species[k].enabled));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const turnDelta = a => Math.atan2(Math.sin(a), Math.cos(a));
  I.makeWildlife = (T, scene, park) => {
    const wildlife = {I, clamp, turnDelta, T, scene, park, radius};
    Object.assign(wildlife,
      window.DinoIsland.createActiveResidents(wildlife),
      window.DinoIsland.createHunting(wildlife),
      window.DinoIsland.createHabits(wildlife),
      window.DinoIsland.createMovement(wildlife),
      window.DinoIsland.createEncounterReactions(wildlife),
      window.DinoIsland.createGauntletTarget(wildlife)
    );

    wildlife.S = I.settings;
    wildlife.actors = [];
    wildlife.discovered = new Set();
    const sky=I.createCoastalFlight(T,scene,park,wildlife.discovered);
    const sighting=I.createSighting(wildlife,sky);
    wildlife.capacity = wildlife.S.populationLimit-1; // Reserve the tenth place for the five-letter visitor.
    let thinkAt = 0;
    wildlife.lastCell = "";
    wildlife.probeA = new T.Vector3();
    wildlife.probeB = new T.Vector3();
    wildlife.flat = (p,x,z) => Math.hypot(p.x-x,p.z-z);
    function radius(a) {return clamp(a.spec.radius*.65,.28,1.25);}
    function reset(seed,player,saved=null,time=0,placement=null,version=I.generatorVersion) {
      if(saved && !I.validateResidents(saved)) throw Error("Invalid safari residents");
      for(const a of wildlife.actors){scene.remove(a.group);a.model.dispose();}
      wildlife.actors.length=0;wildlife.discovered.clear();
      for(const key of saved?.discovered || []) wildlife.discovered.add(key);
      wildlife.book=I.makeResidentBook(park,seed,saved,placement,version);wildlife.random=I.random(seed^0xaa7219ef);thinkAt=time;
      wildlife.sync(player,time);
      sky.reset(seed);sky.step(time,player);
    }
    wildlife.defenses = I.defenseBearings;
    function step(dt,time,player,protectedUntil) {
      const think=time>=thinkAt;
      sky.step(time,player);
      wildlife.ageRescues(time,player);
      if(think || wildlife.lastCell!==park.chunkAt(player.x,player.z).key){
        wildlife.sync(player,time);thinkAt=time+.19;
      }
      let attacker=null;
      for(const a of wildlife.actors){
        if(!a.active) continue;
        // Remember land animals the family has had a clear view of. Generator 7
        // makes their letters less likely on land that has not been created yet.
        if(think && !a.spec.aquatic && !a.record.seen &&
          wildlife.flat(a.position,player.x,player.z)<=80 &&
          wildlife.visibleToPlayer(a.position.x,a.position.z,player,a.spec.reachHeight))a.record.seen=true;
        if(a.distant && !a.resolved){
          // Keep a breathing pose at a lower rate. No distant pursuits.
          if(think){
            a.tick+=.19;
            a.model.animate(a.tick,0,a.state==="down"?"down":"idle",a.animPhase);
          }
          continue;
        }
        if(a.spec.aquatic){
          if(I.swim(park,a,dt,time,player)==="retire")wildlife.retire(a);
          else if(think && player.diving && a.spec.interaction==="observe" && !wildlife.discovered.has(a.key)){
            const dx=a.position.x-player.x,dz=a.position.z-player.z,d=Math.hypot(dx,dz);
            if(d<16 && -Math.sin(player.yaw)*dx-Math.cos(player.yaw)*dz>d*.8 &&
              Math.abs(a.position.y-player.y)<5 && park.waterClear(player,a.position))wildlife.discovered.add(a.key);
          }
          continue;
        }
        if(think){
          const candidate=wildlife.decide(a,time,player,protectedUntil);
          if(candidate && (!attacker || wildlife.flat(a.position,player.x,player.z)<wildlife.flat(attacker.position,player.x,player.z))) attacker=a;
        }
        if(!a.active) continue;
        if(a.record.status==="stunned"){
          // Keep the actor clock and position frozen while presenting the stun.
          a.model.animate(a.tick,0,"stunned",a.animPhase,undefined,dt);
          continue;
        }
        if(a.state==="down") a.speed=0;
        else wildlife.locomote(a,dt,player);
        if(a.record.status==="retreat") a.group.scale.setScalar(a.scale*clamp((a.record.end-time)*2,.02,1));
        a.tick+=dt;
        a.model.animate(a.tick,a.shore?.speed??a.speed,a.state,a.animPhase);
      }
      return attacker;
    }
    wildlife.ray = new T.Vector3();
    wildlife.v = new T.Vector3();
    wildlife.sample = new T.Vector3();
    wildlife.bestPoint = new T.Vector3();
    wildlife.waterRay = new T.Raycaster();
    wildlife.waterHit = new T.Vector3();
    wildlife.previewPoint = new T.Vector3();
    function newSighting(player) {
      let best=null,nearest=Infinity;
      for(const a of wildlife.actors){
        if(!a.active || (Boolean(a.spec.aquatic)!==Boolean(player.diving) && !a.shore?.swim) || a.resolved || wildlife.discovered.has(a.key)) continue;
        const d=wildlife.flat(a.position,player.x,player.z);
        if(d<nearest){best=a;nearest=d;}
      }
      return best;
    }
    return {sighting,playerContact:wildlife.playerContact,actors: wildlife.actors,discovered: wildlife.discovered,newSighting,reset,step,resolve: wildlife.resolve,target: wildlife.target,point: wildlife.point,visibleToPlayer: wildlife.visibleToPlayer,sync: wildlife.sync,depart: wildlife.depart,engage: wildlife.engage,
      capacity:wildlife.capacity,validateSave:I.validateResidents,
      serialize(){for(const a of wildlife.actors) wildlife.remember(a);return wildlife.book.encode(wildlife.discovered);},
      clock:()=>thinkAt,
      snapshot:()=>wildlife.actors.map(a=>({id:a.id,key:a.key,active:a.active,distant:a.distant,charmed:a.charmed,resolved:a.resolved,state:a.state,
        x:a.position?.x,y:a.position?.y,z:a.position?.z,yaw:a.yaw,speed:a.speed,tick:a.tick,nextThink:a.nextThink,respawnAt:a.respawnAt,until:a.until,
        ...(a.shore?{waterDepth:a.shore.depth,swimWeight:a.shore.swim}:{}),
        status:a.record.status,deadline:a.record.deadline,attempted:a.record.attempted,cell:a.record.cell,
        targetId:a.attack ? (a.attack.id || "player") : a.prey?.id,wounds:a.wounds}))
    };
  };
})();
