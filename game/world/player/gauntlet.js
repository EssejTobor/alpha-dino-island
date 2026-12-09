window.DinoIsland.createGauntlet = function (game) {
  "use strict";
  function rayPulse(target,kind){
    const origin=game.dive.active?game.camera.localToWorld(game.subEmitter.set(.45,-.26,-1.2)):null;
    game.equipment.pulse(target,kind,origin);
  }

  function fire(){
    if(game.r.phase!=="explore" && game.r.phase!=="submarine") return;
    const hit=game.wildlife.target(game.camera,game.dive.active);
    if(game.dive.active && hit?.type==="animal"){
      const actor=hit.object;
      if(actor.resolved || !actor.spec.predator) return;
      game.wildlife.engage(actor);
      game.wildlife.point(actor,game.aPoint);
      game.r.encounter={id:++game.encounterSerial,actor,automatic:false,answer:"",hinted:false,locked:false};
      rayPulse(game.aPoint,"shot");game.equipment.sound("shot");
      game.showMarinePortrait(actor,game.aPoint);
      game.showQuestion();
      return;
    }
    if(hit?.type==="relay") game.beginRelay(hit.object);
    else if(hit?.type==="animal") game.beginAnimal(hit.object);
    else {game.camera.getWorldDirection(game.dir);game.testPoint.copy(game.camera.position).addScaledVector(game.dir,9);rayPulse(game.testPoint,"miss");game.equipment.sound("shot");}
  }
  return {rayPulse, fire};
};
