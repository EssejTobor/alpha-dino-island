window.DinoIsland.createGameLoop = function (game) {
  "use strict";
  function frame(dt,visualDt){
    game.phaseClock+=dt;
    if(game.r.phase==="title"){
      for(const a of game.wildlife.actors) if(a.active) a.model.animate(game.phaseClock*.7,0,a.spec.predator?"alert":"graze",a.animPhase);
      game.park.animate(game.phaseClock*.2);
    }else if(game.r.phase==="arrival"){
      game.r.arrival+=dt;game.equipment.arrival(Math.min(game.S.arrivalSeconds,game.r.arrival));game.park.animate(game.r.arrival*.55);
      for(const a of game.wildlife.actors) if(a.active) a.model.animate(game.r.arrival,0,a.state,a.animPhase);
      game.$("flight-leg").textContent=game.r.arrival<6?"Coastal approach":game.r.arrival<12?"Over the park":"Landing at Arrival Camp";
      game.$("flight-progress").style.width=Math.min(100,100*game.r.arrival/game.S.arrivalSeconds)+"%";
      if(game.r.arrival>=game.S.arrivalSeconds) game.land();
    }else if(game.r.phase==="submarine"){
      game.cruise(Math.min(dt,.12));
    }else if(game.r.phase==="piloting"){
      game.fly(Math.min(dt,.12));
    }else if(game.r.phase==="explore"){
      let walking=false;
      const simDt=Math.min(dt,.12),steps=Math.max(1,Math.ceil(simDt/.035));
      for(let i=0;i<steps && game.r.phase==="explore";i++) walking=game.tick(simDt/steps)>.0001||walking;
      game.park.animate(game.r.time);
      if(game.r.phase==="explore"){
        const hit=game.wildlife.target(game.camera);
        game.$("board").hidden=!game.pilot.canBoard(game.player);
        game.$("open-studio").hidden=!game.park.inStudioGallery(game.player);
        const atBerth=game.dive.canBoard(game.player);
        game.$("board-sub").hidden=game.$("sub-berth-actions").hidden=!atBerth;
        if(atBerth && game.$("sub-hull").value!==game.dive.hull)game.$("sub-hull").value=game.dive.hull;
        game.ui.field(game.player,game.park.area(game.player.x,game.player.z),game.r.time<24 && game.walked<18);game.ui.aim(hit,game.camera,game.T);
        if(game.r.time>=game.nextBearing){
          game.ui.bearing(game.player,game.sighting(),game.trackSightings,game.wildlife.discovered.size===Object.keys(game.I.species).length);
          game.nextBearing=game.r.time+.16;
        }
        if(!game.$("toast").hidden && game.r.time>=game.toastUntil) game.$("toast").hidden=true;
        game.equipment.update(visualDt,game.r.time,{walking:walking&&!game.isAirborne(),aimed:!!hit,phase:"explore"});
      }
    }else if(game.r.phase==="frame"){
      const e=game.r.encounter,t=game.clamp(game.phaseClock/e.frameTime,0,1);
      const u=e.cutToView?Number(t>=1):t*t*(3-2*t);
      game.player.yaw=e.fromYaw+e.turn*u;game.player.pitch=e.fromPitch+(e.pitch-e.fromPitch)*u;game.placeCamera();
      const x=game.player.x+(e.frameX-game.player.x)*u,z=game.player.z+(e.frameZ-game.player.z)*u;
      const lift=game.footHeight()-game.park.playerGround(game.player.x,game.player.z);
      game.camera.position.set(x,game.park.playerGround(x,z)+game.S.eye+lift*(1-u),z);game.camera.updateMatrixWorld();
      game.equipment.update(visualDt,game.r.time,{walking:false,aimed:true,phase:"frame"});
      if(t>=1) game.showQuestion();
    }else if(game.r.phase==="question" || game.r.phase==="relay"){
      game.equipment.update(visualDt,game.r.time,{walking:false,aimed:false,phase:game.r.phase});
    }
  }

  function loop(now){
    const dt=Math.max(0,(now-game.last)/1000);game.last=now;game.rafCount++;
    if(document.body.dataset.phase==="error") return;
    if(game.r.phase==="editor"){requestAnimationFrame(loop);return;}
    if(!document.hidden && game.r.phase!=="paused" && game.r.phase!=="over") frame(Math.min(dt,.5),Math.min(dt,.12));
    game.renderView();
    // The rendered skeleton and camera matrices now match the crosshair.
    if(game.r.phase==="explore" || game.r.phase==="piloting"){
      const range=game.r.phase==="piloting"?game.S.wildlifeAirSight:game.S.labelRange;
      game.ui.sighting(game.wildlife.sighting(game.camera,range));
    }
    requestAnimationFrame(loop);
  }
  return {loop};
};
