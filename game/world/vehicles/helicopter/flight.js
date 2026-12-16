window.DinoIsland.createFlight = function (game) {
  "use strict";
  function airObserver(){
    const h=game.pilot.aircraft;
    // A pilot can look across a clearing even just above the ground.
    const extraSight=game.S.wildlifeAirSight-game.S.wildlifeSight;
    return {...h,piloting:true,extraSight};
  }

  function standBesideHelicopter(exit){
    game.resetFooting();
    Object.assign(game.player,exit);
    game.park.stream(exit.x,exit.z);
    game.wildlife.sync(game.player,game.r.time);
    game.r.protection=game.r.time+game.S.recoverySeconds;
    game.placeCamera();game.setPhase("explore");game.checkpoint();
  }

  function returnToHelicopter(){
    if(game.r.phase!=="explore")return;
    const exit=game.pilot.parkedExit();
    if(!exit)return;
    game.wildlife.depart(game.r.time);game.visitor.clear();
    standBesideHelicopter(exit);
  }

  function board(){
    if(game.r.phase!=="explore" || !game.pilot.board(game.player)) return;
    game.wildlife.depart(game.r.time);game.visitor.clear();
    game.equipment.unlockAudio();game.setPhase("piloting");game.checkpoint();
  }

  function requestLanding(){
    if(game.r.phase!=="piloting") return;
    if(game.pilot.land()){game.clearInput();game.checkpoint();}
  }

  function fly(dt){
    const steps=Math.max(1,Math.ceil(dt/.035));
    for(let i=0;i<steps && game.r.phase==="piloting";i++){
      const step=dt/steps;
      game.r.time+=step;
      const exit=game.pilot.step(step,{x:game.input.x,y:game.input.y,forward:game.input.walk,
        vertical:game.liftHeld?(game.shiftKeys.size?-1:1):0,sensitivity: game.sensitivity});
      if(exit){
        standBesideHelicopter(exit);game.toast("On foot · Helicopter parked");break;
      }
      game.wildlife.step(step,game.r.time,airObserver(),Infinity);
    }
    game.park.animate(game.r.time);
    if(game.r.phase!=="piloting") return;
    const h=game.pilot.aircraft, mode=game.pilot.mode;
    const target=game.pilot.site;
    const label=mode==="landing" && target?
      target.name+" · "+Math.round(Math.hypot(h.x-target.x,h.z-target.z))+" m to land":
      mode==="boarded"?"Ready to lift":"In flight";
    if(game.$("air-status").textContent!==label) game.$("air-status").textContent=label;
    game.$("air-height").textContent=Math.max(0,Math.round(h.y-Math.max(0,game.park.ground(h.x,h.z))))+" m";
    const action=mode==="boarded"?"Step out":mode==="landing"?"Landing":"Land";
    if(game.$("land-label").textContent!==action) game.$("land-label").textContent=action;
    game.ui.field(h,game.park.area(h.x,h.z),false);
    if(!game.$("toast").hidden && game.r.time>=game.toastUntil) game.$("toast").hidden=true;
    if(game.r.time>=game.nextCheckpoint) game.checkpoint();
  }
  return {airObserver, returnToHelicopter, board, requestLanding, fly};
};
